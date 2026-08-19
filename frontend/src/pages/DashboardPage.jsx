import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import ScoreGauge from '../components/ScoreGauge';
import SkillBadge from '../components/SkillBadge';
import { FileText, Zap, Award, BookOpen, ArrowUpRight, Plus, Briefcase } from 'lucide-react';

const DashboardPage = () => {
  const { user } = useContext(AuthContext);
  const [resumes, setResumes] = useState([]);
  const [matchHistory, setMatchHistory] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [resumesRes, historyRes, jobsRes] = await Promise.all([
        api.get('/resumes'),
        api.get('/matching/history'),
        api.get('/jobs')
      ]);

      setResumes(resumesRes.data || []);
      setMatchHistory(historyRes.data || []);
      setJobs(jobsRes.data || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const highestScore = matchHistory.length > 0
    ? Math.max(...matchHistory.map(m => m.matchScore))
    : 0;

  const latestMatch = matchHistory.length > 0 ? matchHistory[0] : null;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Welcome back, {user?.full_name || 'Candidate'}</h1>
          <p className="page-subtitle">Track your resume optimizations, job matching history, and AI skill recommendations</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/resumes" className="btn-secondary">
            <Plus size={16} /> Upload Resume
          </Link>
          <Link to="/matching" className="btn-primary">
            <Zap size={16} /> Run Match Analysis
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.12)', color: 'var(--primary)' }}>
            <FileText size={28} />
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{resumes.length}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Uploaded Resumes</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.12)', color: 'var(--accent-cyan)' }}>
            <Zap size={28} />
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{matchHistory.length}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Jobs Analyzed</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.12)', color: 'var(--accent-emerald)' }}>
            <Award size={28} />
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{highestScore}%</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Highest Match Score</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.12)', color: 'var(--accent-amber)' }}>
            <BookOpen size={28} />
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>Docker, K8s</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Top Missing Skill Gap</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Match & Recommended Jobs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
        
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Latest Match Card */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Latest AI Match Result</h2>
              {latestMatch && (
                <Link to={`/matching/results/${latestMatch.id}`} style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  View Full Breakdown <ArrowUpRight size={14} />
                </Link>
              )}
            </div>

            {latestMatch ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                <ScoreGauge score={latestMatch.matchScore} size={120} />
                <div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{latestMatch.jobTitle}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{latestMatch.jobCompany}</div>
                  
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                    <span className="badge badge-info">{latestMatch.experienceMatch} Experience Match</span>
                    <span className="badge badge-matched">{latestMatch.matchedSkillsCount} Skills Matched</span>
                    <span className="badge badge-missing">{latestMatch.missingSkillsCount} Skills Missing</span>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <p>No job matches run yet.</p>
                <Link to="/matching" className="btn-primary" style={{ marginTop: '1rem' }}>
                  Analyze Your First Match
                </Link>
              </div>
            )}
          </div>

          {/* Recent Match History Table */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem' }}>Recent Match History</h2>
            
            {matchHistory.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                      <th style={{ padding: '0.75rem 0' }}>Target Role</th>
                      <th style={{ padding: '0.75rem' }}>Resume</th>
                      <th style={{ padding: '0.75rem' }}>Score</th>
                      <th style={{ padding: '0.75rem' }}>Date</th>
                      <th style={{ padding: '0.75rem 0', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matchHistory.slice(0, 5).map((match) => (
                      <tr key={match.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                        <td style={{ padding: '0.85rem 0', fontWeight: 600 }}>{match.jobTitle}</td>
                        <td style={{ padding: '0.85rem', color: 'var(--text-muted)' }}>{match.resumeName}</td>
                        <td style={{ padding: '0.85rem' }}>
                          <span style={{
                            fontWeight: 700,
                            color: match.matchScore >= 80 ? '#10B981' : (match.matchScore >= 60 ? '#F59E0B' : '#F43F5E')
                          }}>
                            {match.matchScore}%
                          </span>
                        </td>
                        <td style={{ padding: '0.85rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          {new Date(match.createdAt).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '0.85rem 0', textAlign: 'right' }}>
                          <Link to={`/matching/results/${match.id}`} className="btn-secondary" style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}>
                            View Report
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No recent matches found.</p>
            )}
          </div>

        </div>

        {/* Right Column: Recommended Job Postings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Briefcase size={18} color="var(--primary)" /> Top Job Openings
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {jobs.slice(0, 3).map((job) => (
                <div key={job.id} style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-color)'
                }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{job.title}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{job.company} • {job.location}</div>
                  
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', margin: '0.65rem 0' }}>
                    {(job.skills || []).slice(0, 3).map(s => (
                      <span key={s} className="badge badge-info" style={{ fontSize: '0.7rem' }}>{s}</span>
                    ))}
                  </div>

                  <Link to="/matching" state={{ selectedJobId: job.id }} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.45rem', fontSize: '0.8rem' }}>
                    <Zap size={13} /> Match Resume
                  </Link>
                </div>
              ))}
            </div>

            <Link to="/jobs" style={{ display: 'block', textAlign: 'center', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600, marginTop: '1rem' }}>
              Browse All Job Description Catalog →
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
