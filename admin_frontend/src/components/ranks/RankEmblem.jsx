import React from 'react';

const THEMES = {
  Bronze: {
    outer: '#D97736',
    inner: '#F3B47E',
    ring: '#B45309',
    ribbonLeft: '#C25E24',
    ribbonRight: '#9A4313',
    centerType: 'star',
    centerFill: '#7C2D12',
  },
  Silver: {
    outer: '#94A3B8',
    inner: '#E2E8F0',
    ring: '#64748B',
    ribbonLeft: '#64748B',
    ribbonRight: '#475569',
    centerType: 'star',
    centerFill: '#475569',
  },
  Gold: {
    outer: '#EAB308',
    inner: '#FEF08A',
    ring: '#CA8A04',
    ribbonLeft: '#D97706',
    ribbonRight: '#B45309',
    centerType: 'star',
    centerFill: '#A16207',
  },
  Platinum: {
    outer: '#8B5CF6',
    inner: '#DDD6FE',
    ring: '#6D28D9',
    ribbonLeft: '#7C3AED',
    ribbonRight: '#5B21B6',
    centerType: 'star',
    centerFill: '#5B21B6',
  },
  Diamond: {
    outer: '#0EA5E9',
    inner: '#BAE6FD',
    ring: '#0284C7',
    ribbonLeft: '#0284C7',
    ribbonRight: '#0369A1',
    centerType: 'diamond',
    centerFill: '#0369A1',
  },
};

export default function RankEmblem({ theme = 'Bronze', size = 40 }) {
  const cfg = THEMES[theme] || THEMES.Bronze;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 drop-shadow-xs"
      aria-label={`${theme} Badge`}
    >
      {/* Left & Right Ribbons */}
      <path d="M16 29L12 44L18.5 40.5L22 44L23 30Z" fill={cfg.ribbonLeft} />
      <path d="M32 29L36 44L29.5 40.5L26 44L25 30Z" fill={cfg.ribbonRight} />

      {/* Outer Scalloped Seal */}
      <circle cx="24" cy="20" r="15" fill={cfg.outer} />
      <circle cx="24" cy="20" r="12.5" fill={cfg.inner} stroke={cfg.ring} strokeWidth="1.5" />
      <circle cx="24" cy="20" r="9.5" fill={cfg.outer} opacity="0.22" />

      {cfg.centerType === 'diamond' ? (
        <path
          d="M19.5 15.5H28.5L31.5 19.5L24 27L16.5 19.5L19.5 15.5Z"
          fill="#FFFFFF"
          stroke={cfg.centerFill}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M24 13L26.2 17.5L31.2 18.2L27.6 21.7L28.4 26.6L24 24.3L19.6 26.6L20.4 21.7L16.8 18.2L21.8 17.5L24 13Z"
          fill={cfg.centerFill}
          stroke="#FFFFFF"
          strokeOpacity="0.65"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
