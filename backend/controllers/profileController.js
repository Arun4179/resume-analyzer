const db = require('../config/db');

async function getProfile(req, res, next) {
  try {
    const userId = req.user.id;
    const [profiles] = await db.query('SELECT * FROM candidate_profiles WHERE user_id = ?', [userId]);

    if (!profiles || profiles.length === 0) {
      return res.status(404).json({ error: 'Candidate profile not found.' });
    }

    const profile = profiles[0];
    
    // Fetch candidate skills
    const [skills] = await db.query('SELECT * FROM candidate_skills WHERE candidate_id = ?', [profile.id]);
    profile.skills_list = skills || [];

    return res.json(profile);
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const userId = req.user.id;
    const {
      full_name,
      phone,
      location,
      headline,
      education,
      skills,
      experience,
      projects,
      certifications
    } = req.body;

    const [profiles] = await db.query('SELECT id FROM candidate_profiles WHERE user_id = ?', [userId]);
    if (!profiles || profiles.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const profileId = profiles[0].id;

    await db.query(
      `UPDATE candidate_profiles SET 
        full_name = COALESCE(?, full_name),
        phone = COALESCE(?, phone),
        location = COALESCE(?, location),
        headline = COALESCE(?, headline),
        education = COALESCE(?, education),
        skills = COALESCE(?, skills),
        experience = COALESCE(?, experience),
        projects = COALESCE(?, projects),
        certifications = COALESCE(?, certifications),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [full_name, phone, location, headline, education, skills, experience, projects, certifications, profileId]
    );

    // Also update full_name in users table if changed
    if (full_name) {
      await db.query('UPDATE users SET full_name = ? WHERE id = ?', [full_name, userId]);
    }

    const [updatedProfiles] = await db.query('SELECT * FROM candidate_profiles WHERE id = ?', [profileId]);
    return res.json({
      message: 'Profile updated successfully',
      profile: updatedProfiles[0]
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile
};
