import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

const SkillBadge = ({ skill, matched = true }) => {
  return (
    <span className={matched ? 'badge badge-matched' : 'badge badge-missing'}>
      {matched ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
      {skill}
    </span>
  );
};

export default SkillBadge;
