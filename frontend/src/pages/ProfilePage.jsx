import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { UserCheck, Save, CheckCircle, AlertCircle } from 'lucide-react';

const ProfilePage = () => {
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    phone: '',
    location: '',
    headline: '',
    education: '',
    skills: '',
    experience: '',
    projects: '',
    certifications: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/profile');
      if (res.data) {
        setProfile(res.data);
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      await api.put('/profile', profile);
      setMessage('Profile information updated successfully!');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update candidate profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading Profile Details...</div>;
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <UserCheck size={28} color="var(--primary)" /> Candidate Profile
        </h1>
        <p className="page-subtitle">Manage your personal credentials, education, skills, and projects</p>
      </div>

      {message && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.12)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          color: '#34D399',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <CheckCircle size={18} /> {message}
        </div>
      )}

      {error && (
        <div style={{
          background: 'rgba(244, 63, 94, 0.12)',
          border: '1px solid rgba(244, 63, 94, 0.3)',
          color: '#FB7185',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '2rem' }}>
        
        {/* Personal Details */}
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--primary)' }}>Personal Information</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" name="full_name" className="form-control" value={profile.full_name || ''} onChange={handleChange} required />
          </div>
          
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" name="email" className="form-control" value={profile.email || ''} disabled style={{ opacity: 0.7 }} />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input type="text" name="phone" className="form-control" placeholder="+1 (555) 000-0000" value={profile.phone || ''} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label className="form-label">Location</label>
            <input type="text" name="location" className="form-control" placeholder="San Francisco, CA" value={profile.location || ''} onChange={handleChange} />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: '0.5rem' }}>
          <label className="form-label">Professional Headline</label>
          <input type="text" name="headline" className="form-control" placeholder="Full-Stack Software Engineer | React, Node.js, Python & SQL" value={profile.headline || ''} onChange={handleChange} />
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.75rem 0' }} />

        {/* Credentials & Experience */}
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--primary)' }}>Technical Profile & Credentials</h3>

        <div className="form-group">
          <label className="form-label">Core Skills (Comma separated)</label>
          <textarea name="skills" className="form-control" rows={3} placeholder="JavaScript, React.js, Node.js, Express.js, Python, REST APIs, MySQL, Git" value={profile.skills || ''} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label className="form-label">Education Background</label>
          <textarea name="education" className="form-control" rows={3} placeholder="B.S. in Computer Science - UC Berkeley (2023)" value={profile.education || ''} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label className="form-label">Work Experience Summary</label>
          <textarea name="experience" className="form-control" rows={4} placeholder="Full Stack Developer at TechVentures (2023-Present) - Developed REST APIs and React frontends..." value={profile.experience || ''} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label className="form-label">Projects & Portfolio</label>
          <textarea name="projects" className="form-control" rows={3} placeholder="AI Resume Matcher Application - Full-stack React & FastAPI RAG service..." value={profile.projects || ''} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label className="form-label">Certifications</label>
          <textarea name="certifications" className="form-control" rows={2} placeholder="AWS Certified Cloud Practitioner, Meta Front-End Developer Certificate" value={profile.certifications || ''} onChange={handleChange} />
        </div>

        <button type="submit" className="btn-primary" style={{ marginTop: '1rem', width: '100%', justifyContent: 'center', padding: '0.85rem' }} disabled={saving}>
          <Save size={18} /> {saving ? 'Saving Changes...' : 'Save Candidate Profile'}
        </button>
      </form>
    </div>
  );
};

export default ProfilePage;
