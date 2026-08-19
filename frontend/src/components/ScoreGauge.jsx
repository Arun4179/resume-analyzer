import React from 'react';

const ScoreGauge = ({ score = 0, size = 150 }) => {
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let color = '#F59E0B'; // Amber
  if (score >= 80) color = '#10B981'; // Emerald
  else if (score < 60) color = '#F43F5E'; // Rose

  return (
    <div className="score-circle-wrapper" style={{ width: size, height: size }}>
      <svg className="score-circle-svg" width={size} height={size}>
        <circle
          className="score-circle-bg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          className="score-circle-val"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            filter: `drop-shadow(0 0 8px ${color}66)`
          }}
        />
      </svg>
      <div className="score-circle-text">
        <div className="score-number" style={{ color }}>{score}%</div>
        <div className="score-label">Match Score</div>
      </div>
    </div>
  );
};

export default ScoreGauge;
