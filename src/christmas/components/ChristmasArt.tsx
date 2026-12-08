import React from 'react';

export const TartanRibbonBow: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => (
  <svg
    viewBox="0 0 160 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`filter drop-shadow-md select-none pointer-events-none ${className}`}
  >
    <defs>
      <linearGradient id="tartanGreen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1e5128" />
        <stop offset="50%" stopColor="#2e7d32" />
        <stop offset="100%" stopColor="#0f3817" />
      </linearGradient>
      <linearGradient id="tartanRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#c62828" />
        <stop offset="50%" stopColor="#e53935" />
        <stop offset="100%" stopColor="#8e0000" />
      </linearGradient>
      <linearGradient id="goldBell" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fff3b0" />
        <stop offset="50%" stopColor="#f39c12" />
        <stop offset="100%" stopColor="#b7791f" />
      </linearGradient>
    </defs>

    {/* Left Loop */}
    <path
      d="M80 65 C45 25 15 45 30 75 C42 98 75 80 80 72 Z"
      fill="url(#tartanRed)"
      stroke="#f6d365"
      strokeWidth="2.5"
    />
    <path
      d="M32 50 C45 60 60 70 76 72"
      stroke="#1e5128"
      strokeWidth="3.5"
      strokeDasharray="4 2"
    />

    {/* Right Loop */}
    <path
      d="M80 65 C115 25 145 45 130 75 C118 98 85 80 80 72 Z"
      fill="url(#tartanRed)"
      stroke="#f6d365"
      strokeWidth="2.5"
    />
    <path
      d="M128 50 C115 60 100 70 84 72"
      stroke="#1e5128"
      strokeWidth="3.5"
      strokeDasharray="4 2"
    />

    {/* Tails */}
    <path
      d="M74 76 C55 105 40 135 32 148 L50 144 L68 152 C72 130 76 100 78 80 Z"
      fill="url(#tartanRed)"
      stroke="#f6d365"
      strokeWidth="2"
    />
    <path
      d="M86 76 C105 105 120 135 128 148 L110 144 L92 152 C88 130 84 100 82 80 Z"
      fill="url(#tartanRed)"
      stroke="#f6d365"
      strokeWidth="2"
    />

    {/* Holly Leaves Behind Center */}
    <path
      d="M60 45 C50 35 38 40 40 50 C42 60 55 58 65 52 Z"
      fill="url(#tartanGreen)"
      stroke="#2e7d32"
    />
    <path
      d="M100 45 C110 35 122 40 120 50 C118 60 105 58 95 52 Z"
      fill="url(#tartanGreen)"
      stroke="#2e7d32"
    />

    {/* Center Knot & Bell */}
    <ellipse cx="80" cy="72" rx="14" ry="12" fill="url(#tartanGreen)" stroke="#f6d365" strokeWidth="2.5" />
    <circle cx="75" cy="88" r="9" fill="url(#goldBell)" stroke="#fff" strokeWidth="1" />
    <circle cx="85" cy="88" r="9" fill="url(#goldBell)" stroke="#fff" strokeWidth="1" />
    <circle cx="75" cy="94" r="1.5" fill="#422006" />
    <circle cx="85" cy="94" r="1.5" fill="#422006" />
  </svg>
);

export const PeppermintVinyl: React.FC<{
  spinning?: boolean;
  className?: string;
}> = ({ spinning = false, className = 'w-48 h-48' }) => (
  <div
    className={`relative rounded-full aspect-square shadow-[0_20px_50px_rgba(0,0,0,0.65)] border-4 border-amber-300/80 select-none ${className} ${
      spinning ? 'animate-[spin_4s_linear_infinite]' : ''
    }`}
    style={{
      background: 'conic-gradient(from 0deg, #111111 0deg, #222222 45deg, #111111 90deg, #222222 135deg, #111111 180deg, #222222 225deg, #111111 270deg, #222222 315deg, #111111 360deg)'
    }}
  >
    <svg viewBox="0 0 240 240" className="w-full h-full rounded-full">
      <defs>
        <radialGradient id="candyRedGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="70%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#9f1239" />
        </radialGradient>
        <radialGradient id="goldHub" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="60%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#ca8a04" />
        </radialGradient>
        <radialGradient id="vinylBlack" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1a1a1a" />
          <stop offset="70%" stopColor="#0d0d0d" />
          <stop offset="100%" stopColor="#000000" />
        </radialGradient>
      </defs>

      {/* Outer Vinyl Grooves */}
      <circle cx="120" cy="120" r="116" fill="none" stroke="#2a2a2a" strokeWidth="1.5" />
      <circle cx="120" cy="120" r="110" fill="none" stroke="#222" strokeWidth="1" />
      <circle cx="120" cy="120" r="104" fill="none" stroke="#2a2a2a" strokeWidth="1.5" />
      <circle cx="120" cy="120" r="98" fill="none" stroke="#1f1f1f" strokeWidth="1" />
      <circle cx="120" cy="120" r="92" fill="none" stroke="#262626" strokeWidth="1.5" />
      <circle cx="120" cy="120" r="86" fill="none" stroke="#1a1a1a" strokeWidth="1" />
      <circle cx="120" cy="120" r="80" fill="none" stroke="#2c2c2c" strokeWidth="1.5" />

      {/* Peppermint Candy Center Disc */}
      <circle cx="120" cy="120" r="74" fill="url(#vinylBlack)" stroke="#333" strokeWidth="1" />
      
      {/* 8 Peppermint Red & White Swirls */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, idx) => (
        <path
          key={idx}
          d="M120 120 Q155 140 190 185 A74 74 0 0 0 210 120 Z"
          fill="url(#candyRedGrad)"
          transform={`rotate(${angle} 120 120)`}
          opacity="0.95"
        />
      ))}

      {/* Inner Golden Rim & Hub */}
      <circle cx="120" cy="120" r="32" fill="url(#goldHub)" stroke="#fff" strokeWidth="2.5" />
      <circle cx="120" cy="120" r="26" fill="#991b1b" stroke="#fef08a" strokeWidth="1.5" />
      
      {/* Center spindle hole */}
      <circle cx="120" cy="120" r="8" fill="#111" stroke="#fef08a" strokeWidth="2" />
      <circle cx="120" cy="120" r="3" fill="#ffffff" />

      {/* Glossy Glass Reflection Overlay */}
      <path
        d="M60 60 Q120 40 180 60 Q140 100 120 120 Q100 100 60 60 Z"
        fill="#ffffff"
        opacity="0.18"
        filter="blur(3px)"
      />
    </svg>
  </div>
);

const CassetteReel: React.FC<{ spinning: boolean; reverse?: boolean; tapeScale?: number }> = ({
  spinning,
  reverse = false,
  tapeScale = 1
}) => (
  <div className="relative w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 flex items-center justify-center">
    {/* Magnetic Tape Coil */}
    <div
      className="absolute inset-0 rounded-full border border-stone-700/80 shadow-inner"
      style={{
        transform: `scale(${tapeScale})`,
        background:
          'repeating-radial-gradient(circle at center, #1b0f0a 0px, #1b0f0a 2px, #2b1811 3px, #140b07 4px)'
      }}
    />
    {/* Spinning Inner Spool Hub with 6 Teeth */}
    <svg
      viewBox="0 0 64 64"
      className={`relative z-10 w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 drop-shadow-sm ${
        spinning
          ? reverse
            ? 'animate-[spin_2.4s_linear_infinite_reverse]'
            : 'animate-[spin_2.4s_linear_infinite]'
          : ''
      }`}
    >
      {/* Outer white/ivory spool ring */}
      <circle cx="32" cy="32" r="28" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="21" fill="#29150f" />
      {/* 6 inner sprocket teeth */}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 32 32)`}>
          <rect x="29.5" y="12" width="5" height="8" rx="1.2" fill="#fffaf0" />
          <line x1="32" y1="5" x2="32" y2="10" stroke="#991b1b" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      {/* Center cap */}
      <circle cx="32" cy="32" r="9" fill="#991b1b" stroke="#fef3c7" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="3.5" fill="#1c1917" />
    </svg>
  </div>
);

export const ChristmasCassetteTape: React.FC<{
  spinning?: boolean;
  title?: string;
  artist?: string;
  className?: string;
}> = ({
  spinning = false,
  title = 'All I Want for Christmas Is You',
  artist = 'Holiday Mix',
  className = ''
}) => (
  <div
    className={`relative w-[272px] xs:w-[308px] sm:w-[356px] aspect-[1.58/1] rounded-2xl p-2.5 xs:p-3 sm:p-3.5 select-none shadow-[0_22px_50px_rgba(0,0,0,0.65)] border-2 border-amber-200/35 flex flex-col justify-between overflow-hidden ${className}`}
    style={{
      background:
        'linear-gradient(145deg, #3b0710 0%, #580b18 45%, #2b050b 100%)'
    }}
  >
    {/* Subtle brushed acrylic sheen */}
    <div
      className="pointer-events-none absolute inset-0 opacity-20"
      style={{
        background:
          'linear-gradient(125deg, rgba(255,255,255,0.35) 0%, transparent 38%, transparent 62%, rgba(255,255,255,0.12) 100%)'
      }}
    />

    {/* 4 Metallic Corner Screws */}
    {[
      'top-2 left-2',
      'top-2 right-2',
      'bottom-2 left-2',
      'bottom-2 right-2'
    ].map((pos, idx) => (
      <div
        key={idx}
        className={`absolute ${pos} w-2.5 h-2.5 rounded-full bg-gradient-to-br from-amber-100 to-amber-500 border border-amber-900/60 shadow-xs flex items-center justify-center z-20`}
      >
        <div className="w-1.5 h-[1px] bg-stone-800/70 rotate-45" />
      </div>
    ))}

    {/* Main Cream Festive Cassette Label Sticker */}
    <div className="relative z-10 flex-1 bg-[#fffaf0] rounded-xl border border-[#e6d5b8] shadow-inner px-3 pt-2 pb-2.5 sm:px-4 sm:pt-2.5 flex flex-col justify-between overflow-hidden">
      {/* Top Holiday Stripe Ribbon */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-[#991b1b] text-[#fffaf0] text-[8px] sm:text-[9px] font-black tracking-wider">
              SIDE A
            </span>
            <span className="text-[9px] sm:text-[10px] font-bold tracking-widest uppercase text-[#166534]">
              HOLIDAY TAPE 🎄
            </span>
          </div>
          <span className="text-[8px] sm:text-[9px] font-mono font-bold text-[#92400e]">
            C-90 ♥
          </span>
        </div>

        {/* Classic Red/Green Thin Divider Lines */}
        <div className="h-[3px] w-full rounded-full overflow-hidden flex">
          <div className="flex-1 bg-[#991b1b]" />
          <div className="flex-1 bg-[#15803d]" />
          <div className="flex-1 bg-[#d97706]" />
        </div>
      </div>

      {/* Song Title Handwritten-style Label */}
      <div className="text-center px-2 py-0.5">
        <p
          className="text-xs sm:text-sm font-bold text-[#451a03] truncate leading-tight"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          {title}
        </p>
        <p className="text-[9px] sm:text-[10px] text-[#991b1b]/80 font-medium truncate">
          {artist}
        </p>
      </div>

      {/* Central Smoked Tape Viewing Window with Two Spinning Reels */}
      <div className="relative mx-auto w-[88%] h-[62px] xs:h-[70px] sm:h-[78px] rounded-xl bg-[#160b09] border-2 border-[#d6c2a1] shadow-[inset_0_4px_12px_rgba(0,0,0,0.85)] flex items-center justify-between px-2.5 xs:px-3.5 sm:px-4 overflow-hidden">
        {/* Magnetic Tape Ribbon Running Underneath */}
        <div className="absolute bottom-2 inset-x-6 h-1.5 bg-[#2d1a14] border-y border-amber-900/30 opacity-90" />

        {/* Left Spinning Reel */}
        <CassetteReel spinning={spinning} tapeScale={1.06} />

        {/* Center Viewing Window Bridge & Scale Markings */}
        <div className="flex flex-col items-center justify-center gap-1 z-10 px-1">
          <div className="flex items-center gap-0.5 opacity-60">
            <span className="w-1 h-2 bg-amber-200/70 rounded-full" />
            <span className="w-1 h-3 bg-amber-200 rounded-full" />
            <span className="w-1 h-2 bg-amber-200/70 rounded-full" />
          </div>
          <span
            className={`text-[8px] sm:text-[9px] font-mono font-bold tracking-widest ${
              spinning ? 'text-amber-300 animate-pulse' : 'text-stone-400'
            }`}
          >
            {spinning ? '▶ PLAY' : '❚❚ PAUSE'}
          </span>
        </div>

        {/* Right Spinning Reel */}
        <CassetteReel spinning={spinning} tapeScale={0.94} />

        {/* Acrylic Window Glass Glare */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background:
              'linear-gradient(115deg, rgba(255,255,255,0.45) 0%, transparent 45%, rgba(255,255,255,0.1) 100%)'
          }}
        />
      </div>
    </div>

    {/* Iconic Cassette Bottom Trapezoid Bridge & Capstan Pin Holes */}
    <div className="relative z-10 mt-2 mx-auto w-[72%] h-5 sm:h-6 rounded-t-lg bg-[#250409] border-t border-x border-amber-200/25 shadow-inner flex items-center justify-around px-4">
      <div className="w-2 h-2 rounded-full bg-[#0c0204] border border-amber-200/25" />
      <div className="w-2.5 h-2 rounded-xs bg-[#0c0204] border border-amber-200/25" />
      <div className="w-1.5 h-1.5 rounded-full bg-amber-300/70" />
      <div className="w-2.5 h-2 rounded-xs bg-[#0c0204] border border-amber-200/25" />
      <div className="w-2 h-2 rounded-full bg-[#0c0204] border border-amber-200/25" />
    </div>
  </div>
);

export const GingerbreadMan: React.FC<{ className?: string }> = ({ className = 'w-20 h-24' }) => (
  <svg
    viewBox="0 0 100 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`filter drop-shadow-md select-none ${className}`}
  >
    <defs>
      <linearGradient id="cookieBrown" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#d97706" />
        <stop offset="50%" stopColor="#b45309" />
        <stop offset="100%" stopColor="#78350f" />
      </linearGradient>
    </defs>
    {/* Body & limbs */}
    <path
      d="M50 28 C60 28 66 20 66 14 C66 6 58 2 50 2 C42 2 34 6 34 14 C34 20 40 28 50 28 Z"
      fill="url(#cookieBrown)"
    />
    <path
      d="M38 28 L14 42 C9 45 8 52 12 56 C16 60 23 59 27 54 L38 42 L38 78 L20 110 C16 117 25 122 30 116 L46 88 L54 88 L70 116 C75 122 84 117 80 110 L62 78 L62 42 L73 54 C77 59 84 60 88 56 C92 52 91 45 86 42 L62 28 Z"
      fill="url(#cookieBrown)"
    />
    {/* Face */}
    <circle cx="44" cy="12" r="2" fill="#3e1f0e" />
    <circle cx="56" cy="12" r="2" fill="#3e1f0e" />
    <circle cx="41" cy="16" r="3" fill="#f43f5e" opacity="0.6" />
    <circle cx="59" cy="16" r="3" fill="#f43f5e" opacity="0.6" />
    <path d="M45 18 Q50 22 55 18" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
    {/* Red Bow tie */}
    <path d="M43 28 L50 31 L57 28 L57 34 L50 31 L43 34 Z" fill="#e11d48" />
    <circle cx="50" cy="31" r="2" fill="#fbbf24" />
    {/* Gumdrop buttons */}
    <circle cx="50" cy="44" r="3" fill="#ef4444" stroke="#fff" strokeWidth="0.8" />
    <circle cx="50" cy="56" r="3" fill="#10b981" stroke="#fff" strokeWidth="0.8" />
    <circle cx="50" cy="68" r="3" fill="#3b82f6" stroke="#fff" strokeWidth="0.8" />
    {/* White icing squiggles on wrists & ankles */}
    <path d="M15 48 Q20 52 23 46" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M85 48 Q80 52 77 46" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M22 108 Q26 112 30 106" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M78 108 Q74 112 70 106" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const GoldenTreeStar: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`filter drop-shadow-[0_0_16px_rgba(250,204,21,0.9)] select-none ${className}`}
  >
    <defs>
      <linearGradient id="starGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="35%" stopColor="#fef08a" />
        <stop offset="70%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#ca8a04" />
      </linearGradient>
    </defs>
    <polygon
      points="50,5 64,36 98,38 72,60 80,94 50,75 20,94 28,60 2,38 36,36"
      fill="url(#starGold)"
      stroke="#ffffff"
      strokeWidth="2"
    />
    <circle cx="50" cy="50" r="10" fill="#fff" opacity="0.6" filter="blur(4px)" />
  </svg>
);

export const WaxSealStamp: React.FC<{
  text?: string;
  className?: string;
}> = ({ text = 'XMAS', className = 'w-14 h-14' }) => (
  <div
    className={`relative rounded-full flex items-center justify-center select-none shadow-[0_6px_14px_rgba(0,0,0,0.35)] border border-amber-300/40 ${className}`}
    style={{
      background: 'radial-gradient(circle at 35% 35%, #059669 0%, #065f46 65%, #064e3b 100%)'
    }}
  >
    <div className="w-[84%] h-[84%] rounded-full border-2 border-emerald-300/40 flex flex-col items-center justify-center p-1 text-center shadow-inner">
      <span className="text-[10px] sm:text-xs font-black tracking-widest text-emerald-100 uppercase drop-shadow-sm font-serif">
        {text}
      </span>
      <span className="text-[8px] text-amber-200">★ ★ ★</span>
    </div>
  </div>
);

export const HollyBerries: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`filter drop-shadow-sm select-none ${className}`}
  >
    {/* Left Leaf */}
    <path
      d="M50 50 C30 30 15 45 10 30 C20 20 15 5 35 15 C45 10 50 25 50 50 Z"
      fill="#166534"
      stroke="#14532d"
      strokeWidth="1.5"
    />
    {/* Right Leaf */}
    <path
      d="M50 50 C70 30 85 45 90 30 C80 20 85 5 65 15 C55 10 50 25 50 50 Z"
      fill="#166534"
      stroke="#14532d"
      strokeWidth="1.5"
    />
    {/* 3 Red Berries */}
    <circle cx="44" cy="54" r="11" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
    <circle cx="40" cy="50" r="3.5" fill="#fecaca" />
    <circle cx="58" cy="56" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1" />
    <circle cx="54" cy="52" r="3.5" fill="#fecaca" />
    <circle cx="50" cy="68" r="11" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1" />
    <circle cx="46" cy="64" r="3.5" fill="#fecaca" />
  </svg>
);

export const FestiveDivider: React.FC<{
  title?: string;
  icon?: string;
  className?: string;
}> = ({ title, icon = '🎄', className = '' }) => (
  <div className={`w-full max-w-md mx-auto my-6 sm:my-10 flex items-center justify-center gap-3 px-4 ${className}`}>
    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-300/40 to-amber-200/80" />
    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/35 backdrop-blur-xs border border-white/15 text-xs text-amber-200 font-serif shadow-xs">
      <span>{icon}</span>
      {title && <span className="font-bold tracking-wider text-[11px] uppercase">{title}</span>}
      <span className="text-amber-300/70">✦</span>
    </div>
    <div className="flex-1 h-px bg-gradient-to-l from-transparent via-amber-300/40 to-amber-200/80" />
  </div>
);
