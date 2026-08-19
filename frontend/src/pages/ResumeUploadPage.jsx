import React, { useState, useEffect } from 'react';
import api from '../services/api';
import SkillBadge from '../components/SkillBadge';
import { FileUp, UploadCloud, CheckCircle, AlertCircle, FileText, Code } from 'lucide-react';

const ResumeUploadPage = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await api.get('/resumes');
      setResumes(res.data || []);
      if (res.data && res.data.length > 0) {
        // Fetch full details of latest resume
        fetchResumeDetails(res.data[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch user resumes:', err);
    }
  };

  const fetchResumeDetails = async (id) => {
    try {
      const res = await api.get(`/resumes/${id}`);
      setSelectedResume(res.data);
    } catch (err) {
      console.error('Failed to fetch resume details:', err);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a PDF or DOCX file to upload.');
      return;
    }

    setUploading(true);
    setMessage('');
    setError('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage('Resume uploaded and text extracted successfully!');
      setFile(null);
      fetchResumes();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process and extract text from resume.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <FileUp size={28} color="var(--primary)" /> Resume Document Parser
        </h1>
        <p className="page-subtitle">Upload PDF or DOCX resumes for instant skill extraction & text chunk indexing</p>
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
        {/* Left Column: Upload Dropzone & File List */}
        <div>
          <form onSubmit={handleUpload} className="glass-card" style={{ padding: '2rem', textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{
              border: '2px dashed var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              padding: '2.5rem 1.5rem',
              background: 'rgba(15, 23, 42, 0.4)',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }} onClick={() => document.getElementById('resume-input').click()}>
              <UploadCloud size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Choose or Drag Resume File</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                Supports PDF, DOCX, DOC, TXT (Max size 10MB)
              </p>
              
              <input
                id="resume-input"
                type="file"
                accept=".pdf,.docx,.doc,.txt"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              {file && (
                <div style={{
                  marginTop: '1.25rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(99, 102, 241, 0.15)',
                  color: 'var(--primary)',
                  fontWeight: 600,
                  fontSize: '0.9rem'
                }}>
                  <FileText size={16} /> {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </div>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: '1.25rem', padding: '0.8rem' }}
              disabled={!file || uploading}
            >
              {uploading ? 'Extracting Text & Skills...' : 'Upload & Parse Resume'}
            </button>
          </form>

          {/* List of Uploaded Resumes */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Uploaded Resumes ({resumes.length})</h3>
            
            {resumes.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {resumes.map(r => (
                  <div
                    key={r.id}
                    onClick={() => fetchResumeDetails(r.id)}
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      background: selectedResume?.id === r.id ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                      border: selectedResume?.id === r.id ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <FileText size={20} color="var(--primary)" />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{r.original_filename}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {(r.file_size / 1024).toFixed(1)} KB • Uploaded {new Date(r.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <span className="badge badge-info" style={{ fontSize: '0.75rem' }}>Active</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No resumes uploaded yet.</p>
            )}
          </div>
        </div>

        {/* Right Column: Parsed Resume Details Viewer */}
        <div>
          {selectedResume ? (
            <div className="glass-card" style={{ padding: '1.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code size={18} color="var(--accent-cyan)" /> Parsed Resume Breakdown
              </h3>

              {/* Extracted Skills Badges */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  Auto-Detected Technical Skills ({(selectedResume.parsed_skills || []).length})
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {(selectedResume.parsed_skills || []).map(skill => (
                    <SkillBadge key={skill} skill={skill} matched={true} />
                  ))}
                </div>
              </div>

              {/* Extracted Education */}
              {selectedResume.parsed_education && selectedResume.parsed_education.length > 0 && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                    Education Parsed
                  </div>
                  {selectedResume.parsed_education.map((edu, idx) => (
                    <div key={idx} style={{ fontSize: '0.85rem', color: 'var(--text-main)', padding: '0.25rem 0' }}>• {edu}</div>
                  ))}
                </div>
              )}

              {/* Extracted Experience */}
              {selectedResume.parsed_experience && selectedResume.parsed_experience.length > 0 && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                    Key Experience Highlights
                  </div>
                  {selectedResume.parsed_experience.map((exp, idx) => (
                    <div key={idx} style={{ fontSize: '0.85rem', color: 'var(--text-main)', padding: '0.25rem 0' }}>• {exp}</div>
                  ))}
                </div>
              )}

              {/* Raw Parsed Text Snippet */}
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                  Extracted Plain Text Preview
                </div>
                <div style={{
                  maxHeight: '260px',
                  overflowY: 'auto',
                  background: 'rgba(15, 23, 42, 0.8)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  fontFamily: 'monospace',
                  fontSize: '0.8rem',
                  color: 'var(--text-muted)',
                  whiteSpace: 'pre-wrap',
                  border: '1px solid var(--border-color)'
                }}>
                  {selectedResume.parsed_text}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Select an uploaded resume to view parsed details and technical skill extractions.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ResumeUploadPage;
