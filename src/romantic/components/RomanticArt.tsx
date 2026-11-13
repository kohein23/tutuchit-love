import React from 'react';
import { PolaroidDoodle } from '../../types/romantic';

export function BlueRibbonBow({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
      {/* Left & right ribbon tails */}
      <path
        d="M54 50 L24 88 L42 82 L50 92 L60 54 Z"
        fill="#60a5fa"
        stroke="#2563eb"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M66 50 L96 88 L78 82 L70 92 L60 54 Z"
        fill="#3b82f6"
        stroke="#2563eb"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Left loop */}
      <path
        d="M58 46 C34 16 10 22 14 44 C18 62 42 58 58 48 Z"
        fill="#93c5fd"
        stroke="#2563eb"
        strokeWidth="2.2"
      />
      <path
        d="M52 46 C35 28 22 33 24 44 C26 53 40 51 52 47 Z"
        fill="#dbeafe"
        opacity="0.7"
      />
      {/* Right loop */}
      <path
        d="M62 46 C86 16 110 22 106 44 C102 62 78 58 62 48 Z"
        fill="#60a5fa"
        stroke="#2563eb"
        strokeWidth="2.2"
      />
      <path
        d="M68 46 C85 28 98 33 96 44 C94 53 80 51 68 47 Z"
        fill="#bfdbfe"
        opacity="0.7"
      />
      {/* Center knot */}
      <rect
        x="51"
        y="37"
        width="18"
        height="18"
        rx="7"
        fill="#3b82f6"
        stroke="#1d4ed8"
        strokeWidth="2.2"
      />
      <circle cx="57" cy="43" r="2.5" fill="#eff6ff" opacity="0.8" />
    </svg>
  );
}

export function CuteTeddyBear({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 128" className={className} fill="none" aria-hidden="true">
      {/* Ears */}
      <circle cx="32" cy="36" r="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.2" />
      <circle cx="32" cy="36" r="7.5" fill="#fbcfe8" />
      <circle cx="88" cy="36" r="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.2" />
      <circle cx="88" cy="36" r="7.5" fill="#fbcfe8" />

      {/* Tiny Sky Blue Hat */}
      <path d="M44 22 L48 6 L72 6 L76 22 Z" fill="#60a5fa" stroke="#2563eb" strokeWidth="2" />
      <ellipse cx="60" cy="22" rx="22" ry="5" fill="#93c5fd" stroke="#2563eb" strokeWidth="2" />

      {/* Body */}
      <ellipse cx="60" cy="92" rx="27" ry="23" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2.2" />
      <ellipse cx="60" cy="94" rx="16" ry="14" fill="#fff1f2" />

      {/* Feet */}
      <ellipse cx="38" cy="111" rx="11" ry="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      <circle cx="38" cy="111" r="4" fill="#fbcfe8" />
      <ellipse cx="82" cy="111" rx="11" ry="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      <circle cx="82" cy="111" r="4" fill="#fbcfe8" />

      {/* Head */}
      <ellipse cx="60" cy="54" rx="32" ry="27" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2.2" />
      {/* Snout */}
      <ellipse cx="60" cy="61" rx="12" ry="9" fill="#fdf2f8" />
      <ellipse cx="60" cy="57" rx="4.5" ry="3.2" fill="#334155" />
      <path d="M56 63 Q60 67 64 63" stroke="#334155" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Eyes & Rosy Cheeks */}
      <circle cx="46" cy="50" r="3.6" fill="#1e293b" />
      <circle cx="45" cy="48.8" r="1.3" fill="#ffffff" />
      <circle cx="74" cy="50" r="3.6" fill="#1e293b" />
      <circle cx="73" cy="48.8" r="1.3" fill="#ffffff" />
      <ellipse cx="37" cy="58" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.75" />
      <ellipse cx="83" cy="58" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.75" />

      {/* Arms holding mini blue gift with heart */}
      <ellipse cx="35" cy="86" rx="9" ry="6.5" transform="rotate(-20 35 86)" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      <ellipse cx="85" cy="86" rx="9" ry="6.5" transform="rotate(20 85 86)" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      <rect x="49" y="80" width="22" height="20" rx="5" fill="#60a5fa" stroke="#2563eb" strokeWidth="1.8" />
      <path
        d="M60 87 C60 83 54 81.5 52.5 85.2 C51.5 88.2 55.5 92 60 95.5 C64.5 92 68.5 88.2 67.5 85.2 C66 81.5 60 83 60 87 Z"
        fill="#f43f5e"
      />
    </svg>
  );
}

export function GoldenSatinBow({ className = 'w-28 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 90" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="goldBow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
      </defs>
      <path d="M62 48 L35 84 L52 78 L64 52 Z" fill="url(#goldBow)" stroke="#a16207" strokeWidth="2" />
      <path d="M78 48 L105 84 L88 78 L76 52 Z" fill="url(#goldBow)" stroke="#a16207" strokeWidth="2" />
      <path
        d="M68 44 C38 8 8 18 14 42 C20 62 48 56 68 46 Z"
        fill="url(#goldBow)"
        stroke="#a16207"
        strokeWidth="2.2"
      />
      <path
        d="M72 44 C102 8 132 18 126 42 C120 62 92 56 72 46 Z"
        fill="url(#goldBow)"
        stroke="#a16207"
        strokeWidth="2.2"
      />
      <rect x="59" y="34" width="22" height="20" rx="8" fill="#eab308" stroke="#a16207" strokeWidth="2.2" />
      <ellipse cx="67" cy="40" rx="4" ry="2.2" fill="#fef9c3" opacity="0.85" />
    </svg>
  );
}

export function CornerDoodle({
  doodle,
  className = 'w-11 h-11'
}: {
  doodle: PolaroidDoodle;
  className?: string;
}) {
  if (doodle === 'bear') {
    return <CuteTeddyBear className={className} />;
  }
  if (doodle === 'bow') {
    return <BlueRibbonBow className={className} />;
  }
  if (doodle === 'kiss') {
    return (
      <svg viewBox="0 0 80 60" className={className} fill="none" aria-hidden="true">
        <path
          d="M12 31 C20 18 32 18 40 24 C48 18 60 18 68 31 C56 29 46 31 40 29 C34 31 24 29 12 31 Z"
          fill="#e11d48"
        />
        <path
          d="M14 33 C25 46 55 46 66 33 C55 37 45 36 40 35 C35 36 25 37 14 33 Z"
          fill="#f43f5e"
        />
      </svg>
    );
  }
  if (doodle === 'sparkle') {
    return (
      <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
        <path
          d="M40 8 L46 32 L70 38 L46 44 L40 68 L34 44 L10 38 L34 32 Z"
          fill="#facc15"
          stroke="#eab308"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="63" cy="18" r="4" fill="#fb7185" />
        <circle cx="18" cy="60" r="3" fill="#fda4af" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
      <path
        d="M40 24 C40 12 20 8 15 21 C10 33 23 47 40 61 C57 47 70 33 65 21 C60 8 40 12 40 24 Z"
        fill="#f43f5e"
        stroke="#be123c"
        strokeWidth="2.5"
      />
      <path d="M24 20 Q27 16 32 17" stroke="#ffe4e6" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
