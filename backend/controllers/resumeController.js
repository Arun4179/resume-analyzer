const db = require('../config/db');
const { extractTextFromFile, parseResumeDetails } = require('../services/pdfParser');

async function uploadResume(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a PDF or DOCX resume file to upload.' });
    }

    const userId = req.user.id;
    const file = req.file;

    // 1. Extract text from uploaded document
    const extractedText = await extractTextFromFile(file.path, file.mimetype);

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({ error: 'Failed to extract text from resume file. The file may be empty or encrypted.' });
    }

    // 2. Parse details (skills, education, experience, etc.)
    const parsed = parseResumeDetails(extractedText);

    // 3. Save to database
    const [result] = await db.query(
      `INSERT INTO resumes 
        (user_id, filename, original_filename, file_path, file_size, mime_type, parsed_text, parsed_skills, parsed_education, parsed_experience, parsed_projects, parsed_certifications)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        file.filename,
        file.originalname,
        file.path,
        file.size,
        file.mimetype,
        extractedText,
        JSON.stringify(parsed.skills),
        JSON.stringify(parsed.education),
        JSON.stringify(parsed.experience),
        JSON.stringify(parsed.projects),
        JSON.stringify(parsed.certifications)
      ]
    );

    const resumeId = result.insertId;

    return res.status(201).json({
      message: 'Resume uploaded and analyzed successfully',
      resume: {
        id: resumeId,
        filename: file.filename,
        original_filename: file.originalname,
        file_size: file.size,
        parsed_skills: parsed.skills,
        parsed_education: parsed.education,
        parsed_experience: parsed.experience,
        parsed_text_snippet: extractedText.substring(0, 300) + '...'
      }
    });
  } catch (err) {
    next(err);
  }
}

async function getResumeById(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [resumes] = await db.query('SELECT * FROM resumes WHERE id = ? AND user_id = ?', [id, userId]);

    if (!resumes || resumes.length === 0) {
      return res.status(404).json({ error: 'Resume record not found.' });
    }

    const resume = resumes[0];
    try {
      if (typeof resume.parsed_skills === 'string') resume.parsed_skills = JSON.parse(resume.parsed_skills);
      if (typeof resume.parsed_education === 'string') resume.parsed_education = JSON.parse(resume.parsed_education);
      if (typeof resume.parsed_experience === 'string') resume.parsed_experience = JSON.parse(resume.parsed_experience);
      if (typeof resume.parsed_projects === 'string') resume.parsed_projects = JSON.parse(resume.parsed_projects);
      if (typeof resume.parsed_certifications === 'string') resume.parsed_certifications = JSON.parse(resume.parsed_certifications);
    } catch (e) {}

    return res.json(resume);
  } catch (err) {
    next(err);
  }
}

async function getUserResumes(req, res, next) {
  try {
    const userId = req.user.id;
    const [resumes] = await db.query(
      'SELECT id, filename, original_filename, file_size, mime_type, parsed_skills, created_at FROM resumes WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    const formatted = (resumes || []).map(r => {
      let skills = [];
      try {
        skills = typeof r.parsed_skills === 'string' ? JSON.parse(r.parsed_skills) : (r.parsed_skills || []);
      } catch (e) {}
      return { ...r, parsed_skills: skills };
    });

    return res.json(formatted);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  uploadResume,
  getResumeById,
  getUserResumes
};
