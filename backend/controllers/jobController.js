const db = require('../config/db');

async function createJob(req, res, next) {
  try {
    const {
      title,
      company,
      location,
      job_type,
      experience_level,
      salary_range,
      description,
      requirements,
      required_skills
    } = req.body;

    if (!title || !company || !description) {
      return res.status(400).json({ error: 'Job title, company, and job description are required fields.' });
    }

    const [result] = await db.query(
      `INSERT INTO jobs 
        (title, company, location, job_type, experience_level, salary_range, description, requirements)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        company.trim(),
        location ? location.trim() : 'Remote',
        job_type || 'Full-Time',
        experience_level || 'Mid-Level',
        salary_range || null,
        description.trim(),
        requirements || null
      ]
    );

    const jobId = result.insertId;

    // Add skills to job_skills table
    if (required_skills && Array.isArray(required_skills)) {
      for (const skill of required_skills) {
        await db.query(
          'INSERT INTO job_skills (job_id, skill_name, is_required) VALUES (?, ?, 1)',
          [jobId, skill.trim()]
        );
      }
    }

    return res.status(201).json({
      message: 'Job posting created successfully',
      jobId
    });
  } catch (err) {
    next(err);
  }
}

async function getJobs(req, res, next) {
  try {
    const [jobs] = await db.query('SELECT * FROM jobs ORDER BY created_at DESC');

    const result = [];
    for (const job of (jobs || [])) {
      const [skills] = await db.query('SELECT skill_name FROM job_skills WHERE job_id = ?', [job.id]);
      result.push({
        ...job,
        skills: (skills || []).map(s => s.skill_name)
      });
    }

    return res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getJobById(req, res, next) {
  try {
    const { id } = req.params;
    const [jobs] = await db.query('SELECT * FROM jobs WHERE id = ?', [id]);

    if (!jobs || jobs.length === 0) {
      return res.status(404).json({ error: 'Job posting not found.' });
    }

    const job = jobs[0];
    const [skills] = await db.query('SELECT skill_name, is_required FROM job_skills WHERE job_id = ?', [job.id]);
    job.skills = (skills || []).map(s => s.skill_name);

    return res.json(job);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createJob,
  getJobs,
  getJobById
};
