import React from 'react';
import { getScoreBand } from '../data/roles.ts';

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export const ScoreRing: React.FC<ScoreRingProps> = ({
  score,
  size = 112,
  strokeWidth = 9,
  label,
}) => {
  const safeScore = Math.max(0, Math.min(100, Math.round(score)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (safeScore / 100) * circumference;
  const band = getScoreBand(safeScore);

  const strokeColor =
    safeScore >= 80
      ? '#059669'
      : safeScore >= 60
        ? '#4F46E5'
        : safeScore >= 40
          ? '#D97706'
          : '#DC2626';

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Score ${safeScore} out of 100, rated ${band.label}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 400ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums leading-none">
            {safeScore}
          </span>
          <span className="text-[11px] font-medium text-slate-500 mt-1 tabular-nums">
            / 100
          </span>
        </div>
      </div>
      <span className={`text-xs font-semibold ${band.textClass}`}>
        {label || band.label}
      </span>
    </div>
  );
};
