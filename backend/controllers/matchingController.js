const db = require('../config/db');
const { analyzeResumeAndJob } = require('../services/aiClientService');

async function analyzeMatch(req, res, next) {
  try {
    const userId = req.user.id;
    const { resume_id, job_id, custom_job_description, custom_job_title } = req.body;

    let resumeText = '';
    let jobDescription = '';
    let selectedJobId = job_id || null;
    let selectedResumeId = resume_id || null;

    // 1. Fetch Resume Text
    if (selectedResumeId) {
      const [resumes] = await db.query('SELECT * FROM resumes WHERE id = ? AND user_id = ?', [selectedResumeId, userId]);
      if (!resumes || resumes.length === 0) {
        return res.status(404).json({ error: 'Selected resume not found for this candidate.' });
      }
      resumeText = resumes[0].parsed_text;
    } else if (req.body.resume_text) {
      resumeText = req.body.resume_text;
    } else {
      // Fetch user's latest uploaded resume
      const [latestResumes] = await db.query(
        'SELECT * FROM resumes WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
        [userId]
      );
      if (!latestResumes || latestResumes.length === 0) {
        return res.status(400).json({ error: 'No resume found. Please upload a resume first.' });
      }
      selectedResumeId = latestResumes[0].id;
      resumeText = latestResumes[0].parsed_text;
    }

    // 2. Fetch or prepare Job Description
    if (selectedJobId) {
      const [jobs] = await db.query('SELECT * FROM jobs WHERE id = ?', [selectedJobId]);
      if (!jobs || jobs.length === 0) {
        return res.status(404).json({ error: 'Selected job description not found.' });
      }
      jobDescription = `${jobs[0].title} - ${jobs[0].company}\n\n${jobs[0].description}\n\nRequirements:\n${jobs[0].requirements || ''}`;
    } else if (custom_job_description) {
      jobDescription = custom_job_description;

      // Create a transient/custom job record so foreign keys match
      const [newJob] = await db.query(
        'INSERT INTO jobs (title, company, location, description) VALUES (?, ?, ?, ?)',
        [custom_job_title || 'Custom Job Description', 'Custom Employer', 'Remote', custom_job_description]
      );
      selectedJobId = newJob.insertId;
    } else {
      return res.status(400).json({ error: 'Please select a job posting or provide a custom job description.' });
    }

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({ error: 'Resume text is empty.' });
    }

    if (!jobDescription || jobDescription.trim().length === 0) {
      return res.status(400).json({ error: 'Job description text is empty.' });
    }

    // 3. Call AI Service (Python FastAPI RAG engine)
    const aiResult = await analyzeResumeAndJob(resumeText, jobDescription, { userId });

    // 4. Save Match Result to Database
    const [matchResult] = await db.query(
      `INSERT INTO match_results 
        (resume_id, job_id, match_score, experience_match, education_match, summary, matched_skills_json, missing_skills_json, rag_context_used)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        selectedResumeId,
        selectedJobId,
        aiResult.matchScore || 0,
        aiResult.experienceMatch || 'Moderate',
        aiResult.educationMatch || 'Strong',
        aiResult.summary || '',
        JSON.stringify(aiResult.matchedSkills || []),
        JSON.stringify(aiResult.missingSkills || []),
        JSON.stringify(aiResult.ragContextUsed || {})
      ]
    );

    const matchId = matchResult.insertId;

    // 5. Save Recommendations
    if (aiResult.recommendations && Array.isArray(aiResult.recommendations)) {
      for (const recText of aiResult.recommendations) {
        await db.query(
          'INSERT INTO recommendations (match_id, recommendation_text, category, priority) VALUES (?, ?, ?, ?)',
          [matchId, recText, 'Skill Gap & Career Advice', 'High']
        );
      }
    }

    return res.status(201).json({
      matchId,
      matchScore: aiResult.matchScore,
      matchedSkills: aiResult.matchedSkills,
      missingSkills: aiResult.missingSkills,
      experienceMatch: aiResult.experienceMatch,
      educationMatch: aiResult.educationMatch,
      recommendations: aiResult.recommendations,
      summary: aiResult.summary,
      ragContextUsed: aiResult.ragContextUsed
    });

  } catch (err) {
    next(err);
  }
}

async function getMatchResultById(req, res, next) {
  try {
    const { id } = req.params;
    const [results] = await db.query(
      `SELECT mr.*, j.title as job_title, j.company as job_company, r.original_filename as resume_name 
       FROM match_results mr
       JOIN jobs j ON mr.job_id = j.id
       JOIN resumes r ON mr.resume_id = r.id
       WHERE mr.id = ?`,
      [id]
    );

    if (!results || results.length === 0) {
      return res.status(404).json({ error: 'Match result not found.' });
    }

    const match = results[0];
    const [recs] = await db.query('SELECT recommendation_text, category, priority FROM recommendations WHERE match_id = ?', [id]);

    let matchedSkills = [];
    let missingSkills = [];
    try {
      matchedSkills = typeof match.matched_skills_json === 'string' ? JSON.parse(match.matched_skills_json) : match.matched_skills_json;
      missingSkills = typeof match.missing_skills_json === 'string' ? JSON.parse(match.missing_skills_json) : match.missing_skills_json;
    } catch (e) {}

    return res.json({
      id: match.id,
      matchScore: match.match_score,
      experienceMatch: match.experience_match,
      educationMatch: match.education_match,
      summary: match.summary,
      matchedSkills: matchedSkills || [],
      missingSkills: missingSkills || [],
      recommendations: (recs || []).map(r => r.recommendation_text),
      jobTitle: match.job_title,
      jobCompany: match.job_company,
      resumeName: match.resume_name,
      createdAt: match.created_at
    });
  } catch (err) {
    next(err);
  }
}

async function getUserMatchHistory(req, res, next) {
  try {
    const userId = req.user.id;
    const [results] = await db.query(
      `SELECT mr.id, mr.match_score, mr.experience_match, mr.created_at, 
              j.title as job_title, j.company as job_company, r.original_filename as resume_name,
              mr.matched_skills_json, mr.missing_skills_json
       FROM match_results mr
       JOIN resumes r ON mr.resume_id = r.id
       JOIN jobs j ON mr.job_id = j.id
       WHERE r.user_id = ?
       ORDER BY mr.created_at DESC`,
      [userId]
    );

    const formatted = (results || []).map(row => {
      let matched = [];
      let missing = [];
      try {
        matched = typeof row.matched_skills_json === 'string' ? JSON.parse(row.matched_skills_json) : row.matched_skills_json;
        missing = typeof row.missing_skills_json === 'string' ? JSON.parse(row.missing_skills_json) : row.missing_skills_json;
      } catch (e) {}

      return {
        id: row.id,
        matchScore: row.match_score,
        experienceMatch: row.experience_match,
        jobTitle: row.job_title,
        jobCompany: row.job_company,
        resumeName: row.resume_name,
        matchedSkillsCount: (matched || []).length,
        missingSkillsCount: (missing || []).length,
        createdAt: row.created_at
      };
    });

    return res.json(formatted);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  analyzeMatch,
  getMatchResultById,
  getUserMatchHistory
};
