import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Zap, FileText, Briefcase, Sparkles, AlertCircle } from 'lucide-react';

const MatchingPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [selectedJobId, setSelectedJobId] = useState(location.state?.selectedJobId || '');
  const [mode, setMode] = useState('database'); // 'database' or 'custom'
  
  const [customTitle, setCustomTitle] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOptions();
  }, []);

  const fetchOptions = async () => {
    try {
      const [resumesRes, jobsRes] = await Promise.all([
        api.get('/resumes'),
        api.get('/jobs')
      ]);

      setResumes(resumesRes.data || []);
      setJobs(jobsRes.data || []);

      if (resumesRes.data && resumesRes.data.length > 0 && !selectedResumeId) {
        setSelectedResumeId(resumesRes.data[0].id);
      }
      if (jobsRes.data && jobsRes.data.length > 0 && !selectedJobId) {
        setSelectedJobId(jobsRes.data[0].id);
      }
    } catch (err) {
      console.error('Failed to load matching options:', err);
    }
  };

  const handleRunMatch = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedResumeId) {
      setError('Please upload or select a resume document first.');
      return;
    }

    if (mode === 'database' && !selectedJobId) {
      setError('Please select a target job posting from the database.');
      return;
    }

    if (mode === 'custom' && !customDescription.trim()) {
      setError('Please paste a job description text to compare against.');
      return;
    }

    setAnalyzing(true);

    try {
      const payload = {
        resume_id: parseInt(selectedResumeId),
        ...(mode === 'database' 
          ? { job_id: parseInt(selectedJobId) } 
          : { custom_job_title: customTitle || 'Custom Job Description', custom_job_description: customDescription }
        )
      };

      const res = await api.post('/matching/analyze', payload);
      navigate(`/matching/results/${res.data.matchId}`);
    } catch (err) {
      setError(err.response?.data?.error || 'AI RAG analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <Zap size={28} color="var(--primary)" /> AI Resume & Job Matcher
        </h1>
        <p className="page-subtitle">RAG Pipeline embeddings search matching candidate resume against target role specs</p>
      </div>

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

      <form onSubmit={handleRunMatch} className="glass-card" style={{ padding: '2.25rem' }}>
        
        {/* Step 1: Select Candidate Resume */}
        <div style={{ marginBottom: '2rem' }}>
          <label className="form-label" style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} /> Step 1: Select Candidate Resume
          </label>

          {resumes.length > 0 ? (
            <select
              className="form-control"
              style={{ marginTop: '0.5rem', fontSize: '0.95rem' }}
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
            >
              {resumes.map(r => (
                <option key={r.id} value={r.id}>
                  {r.original_filename} (Uploaded {new Date(r.created_at).toLocaleDateString()})
                </option>
              ))}
            </select>
          ) : (
            <div style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: 'var(--radius-md)', marginTop: '0.5rem', color: '#FBBF24', fontSize: '0.875rem' }}>
              No resumes uploaded yet. Please upload a resume first.
            </div>
          )}
        </div>

        {/* Step 2: Choose Job Source */}
        <div style={{ marginBottom: '2rem' }}>
          <label className="form-label" style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Briefcase size={18} /> Step 2: Target Job Description Source
          </label>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', marginBottom: '1.25rem' }}>
            <button
              type="button"
              className={mode === 'database' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setMode('database')}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              Select Job from Database
            </button>
            <button
              type="button"
              className={mode === 'custom' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setMode('custom')}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              Paste Custom Job Description
            </button>
          </div>

          {mode === 'database' ? (
            <select
              className="form-control"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              {jobs.map(j => (
                <option key={j.id} value={j.id}>
                  {j.title} - {j.company} ({j.location})
                </option>
              ))}
            </select>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Job Title (e.g. Senior Full-Stack Engineer)"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
              />
              <textarea
                className="form-control"
                rows={6}
                placeholder="Paste the full target job description and requirements text here..."
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* Action Trigger */}
        <button
          type="submit"
          className="btn-primary"
          style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: '1rem' }}
          disabled={analyzing}
        >
          {analyzing ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={18} className="animate-spin" /> Running Python OpenAI RAG Pipeline...
            </span>
          ) : (
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Zap size={18} /> Analyze Skill Match & Generate Career Recommendations
            </span>
          )}
        </button>
      </form>
    </div>
  );
};

export default MatchingPage;
