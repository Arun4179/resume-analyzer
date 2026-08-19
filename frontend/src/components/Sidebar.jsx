import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileUp, Briefcase, Zap, UserCheck } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Resumes', path: '/resumes', icon: FileUp },
    { label: 'Job Search', path: '/jobs', icon: Briefcase },
    { label: 'Match Analyzer', path: '/matching', icon: Zap },
    { label: 'My Profile', path: '/profile', icon: UserCheck }
  ];

  return (
    <aside style={{
      width: '240px',
      background: 'rgba(15, 23, 42, 0.6)',
      borderRight: '1px solid var(--border-color)',
      padding: '1.5rem 1rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem'
    }}>
      <div style={{ padding: '0 0.75rem 1rem 0.75rem', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-subtle)', letterSpacing: '0.05em' }}>
        Main Navigation
      </div>

      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600,
              fontSize: '0.9rem',
              textDecoration: 'none',
              color: isActive ? '#ffffff' : 'var(--text-muted)',
              background: isActive ? 'linear-gradient(90deg, rgba(99, 102, 241, 0.25), rgba(99, 102, 241, 0.05))' : 'transparent',
              borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
              transition: 'all 0.2s ease'
            })}
          >
            <Icon size={18} />
            {item.label}
          </NavLink>
        );
      })}

      <div style={{ marginTop: 'auto', padding: '1rem', background: 'rgba(99, 102, 241, 0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>AI RAG Match Engine</div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          OpenAI vector embeddings & semantic retrieval active.
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
