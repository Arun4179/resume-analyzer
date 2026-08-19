import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import ScoreGauge from '../components/ScoreGauge';
import SkillBadge from '../components/SkillBadge';
import { Sparkles, CheckCircle2, XCircle, Award, BookOpen, ArrowLeft, Briefcase, FileText } from 'lucide-react';

const MatchResultDashboard = () => {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResult();
  }, [id]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/matching/${id}`);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load match analysis results.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <Sparkles size={32} color="var(--primary)" style={{ animation: 'spin 2s linear infinite', marginBottom: '1rem' }} />
        <h2>Loading AI Match Report...</h2>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <h2 style={{ color: '#FB7185', marginBottom: '1rem' }}>{error || 'Match Result Not Found'}</h2>
        <Link to="/matching" className="btn-primary">Back to Match Analyzer</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <Link to="/matching" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <ArrowLeft size={16} /> Back to Match Analyzer
        </Link>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Analysis ID #{result.id} • {new Date(result.createdAt).toLocaleString()}
        </div>
      </div>

      {/* Header Banner */}
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(6, 182, 212, 0.08))' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase' }}>
              <Sparkles size={16} /> AI RAG Candidate Evaluation Report
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.25rem' }}>{result.jobTitle}</h1>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.25rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Briefcase size={15} /> {result.jobCompany}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><FileText size={15} /> Resume: {result.resumeName}</span>
            </div>
          </div>

          <ScoreGauge score={result.matchScore} size={130} />
        </div>
      </div>

      {/* Grid Layout: Analysis Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        
        {/* Matched Skills */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <CheckCircle2 size={22} color="#34D399" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Matched Technical Skills ({result.matchedSkills.length})</h2>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {result.matchedSkills.length > 0 ? (
              result.matchedSkills.map(skill => (
                <SkillBadge key={skill} skill={skill} matched={true} />
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No direct skill matches identified.</p>
            )}
          </div>
        </div>

        {/* Missing Skills & Gaps */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <XCircle size={22} color="#FB7185" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Missing Skill Gaps ({result.missingSkills.length})</h2>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {result.missingSkills.length > 0 ? (
              result.missingSkills.map(skill => (
                <SkillBadge key={skill} skill={skill} matched={false} />
              ))
            ) : (
              <p style={{ color: '#34D399', fontSize: '0.875rem' }}>Full skill match coverage! No major missing skills.</p>
            )}
          </div>
        </div>

      </div>

      {/* Experience & Education Compatibility Badges */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-cyan)' }}>
            <Award size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>EXPERIENCE COMPATIBILITY</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>{result.experienceMatch} Match</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
            <BookOpen size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>EDUCATION ALIGNMENT</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>{result.educationMatch} Alignment</div>
          </div>
        </div>
      </div>

      {/* AI Executive Summary Card */}
      <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={18} color="var(--accent-amber)" /> AI Executive Summary Evaluation
        </h2>
        <p style={{ color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: 1.7 }}>
          {result.summary}
        </p>
      </div>

      {/* AI Personal Career Recommendations */}
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--primary)' }}>
          Personalized Skill-Gap Action Plan & Recommendations
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {(result.recommendations || []).map((rec, idx) => (
            <div key={idx} style={{
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 255, 255, 0.03)',
              borderLeft: '4px solid var(--primary)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem'
            }}>
              <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.95rem' }}>{idx + 1}.</span>
              <div style={{ fontSize: '0.925rem', color: 'var(--text-main)' }}>{rec}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MatchResultDashboard;
