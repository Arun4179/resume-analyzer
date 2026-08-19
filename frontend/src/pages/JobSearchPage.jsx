import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import SkillBadge from '../components/SkillBadge';
import { Briefcase, Search, Plus, Zap, MapPin, DollarSign, Building } from 'lucide-react';

const JobSearchPage = () => {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // New Job Form State
  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: '',
    job_type: 'Full-Time',
    experience_level: 'Mid-Level',
    salary_range: '',
    description: '',
    requirements: '',
    skills_input: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs');
      setJobs(res.data || []);
    } catch (err) {
      console.error('Failed to fetch jobs catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      const required_skills = newJob.skills_input.split(',').map(s => s.trim()).filter(Boolean);
      await api.post('/jobs', { ...newJob, required_skills });
      setShowAddModal(false);
      setNewJob({
        title: '', company: '', location: '', job_type: 'Full-Time',
        experience_level: 'Mid-Level', salary_range: '', description: '',
        requirements: '', skills_input: ''
      });
      fetchJobs();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to post new job.');
    }
  };

  const filteredJobs = jobs.filter(j => 
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.company.toLowerCase().includes(search.toLowerCase()) ||
    (j.skills || []).some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Briefcase size={28} color="var(--primary)" /> Target Job Catalog
          </h1>
          <p className="page-subtitle">Select or enter job descriptions to run AI RAG skill matching</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary">
          <Plus size={16} /> Post Job Posting
        </button>
      </div>

      {/* Search Input */}
      <div className="glass-card" style={{ padding: '1rem 1.25rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Search size={20} color="var(--text-muted)" />
        <input
          type="text"
          className="form-control"
          style={{ border: 'none', background: 'transparent', padding: '0.25rem', fontSize: '1rem' }}
          placeholder="Filter jobs by title, company, or technical skills (e.g. React, Python, Docker)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Jobs Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
        {filteredJobs.map((job) => (
          <div key={job.id} className="glass-card glass-card-interactive" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{job.title}</h3>
                  <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.15rem' }}>
                    <Building size={14} /> {job.company}
                  </div>
                </div>
                <span className="badge badge-info">{job.job_type}</span>
              </div>

              <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.825rem', marginBottom: '1rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MapPin size={13} /> {job.location}</span>
                {job.salary_range && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><DollarSign size={13} /> {job.salary_range}</span>}
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineClamp: 3, WebkitLineClamp: 3, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '1.25rem' }}>
                {job.description}
              </p>

              {/* Skills Badges */}
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                {(job.skills || []).map(skill => (
                  <SkillBadge key={skill} skill={skill} matched={true} />
                ))}
              </div>
            </div>

            <button
              onClick={() => navigate('/matching', { state: { selectedJobId: job.id } })}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '0.7rem' }}
            >
              <Zap size={16} /> Run Resume Match
            </button>
          </div>
        ))}
      </div>

      {/* Post Job Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem'
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '600px', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem' }}>Post New Job Description</h2>

            <form onSubmit={handleCreateJob}>
              <div className="form-group">
                <label className="form-label">Job Title</label>
                <input type="text" className="form-control" placeholder="Senior DevOps Engineer" value={newJob.title} onChange={e => setNewJob({...newJob, title: e.target.value})} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input type="text" className="form-control" placeholder="CloudTech Inc" value={newJob.company} onChange={e => setNewJob({...newJob, company: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input type="text" className="form-control" placeholder="Remote / New York, NY" value={newJob.location} onChange={e => setNewJob({...newJob, location: e.target.value})} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Required Skills (Comma-separated)</label>
                <input type="text" className="form-control" placeholder="Docker, Kubernetes, AWS, Terraform, CI/CD, Python" value={newJob.skills_input} onChange={e => setNewJob({...newJob, skills_input: e.target.value})} />
              </div>

              <div className="form-group">
                <label className="form-label">Full Job Description</label>
                <textarea className="form-control" rows={4} placeholder="Detailed role responsibilities..." value={newJob.description} onChange={e => setNewJob({...newJob, description: e.target.value})} required />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Job Posting</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobSearchPage;
