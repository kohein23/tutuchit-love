import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HappyBirthdayMedia } from './HappyBirthdayMedia';

interface HappyBirthdayCakeProps {
  lit: boolean;
  blowIntensity?: number; // 0..1 live breath strength from microphone
  customStickerUrl?: string;
}

export const HappyBirthdayCake: React.FC<HappyBirthdayCakeProps> = ({
  lit,
  blowIntensity = 0,
  customStickerUrl
}) => {
  if (customStickerUrl && customStickerUrl.trim()) {
    return (
      <div className="relative w-52 h-52 mx-auto flex flex-col items-center justify-center pointer-events-none select-none">
        {/* Interactive candle flame indicator when custom sticker is used */}
        <div className="relative flex flex-col items-center">
          <AnimatePresence>
            {lit && (
              <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{
                  opacity: Math.max(0.45, 1 - blowIntensity * 0.45),
                  scale: [1, 1.12, 0.96, 1],
                  rotate: blowIntensity * 24,
                  skewX: blowIntensity * 14
                }}
                exit={{ opacity: 0, scale: 0.3, y: -12 }}
                transition={{
                  opacity: { duration: 0.1 },
                  rotate: { duration: 0.08 },
                  scale: { repeat: Infinity, duration: 0.9, ease: 'easeInOut' }
                }}
                className="mb-1 flex items-center justify-center origin-bottom"
              >
                <div className="w-6 h-8 rounded-full bg-amber-300/60 blur-md absolute" />
                <span className="relative text-2xl drop-shadow-[0_0_10px_rgba(251,191,36,0.9)]">
                  🕯️
                </span>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="w-40 h-40 rounded-2xl overflow-hidden bg-rose-50/60 border border-rose-100 p-2 flex items-center justify-center shadow-sm">
            <HappyBirthdayMedia
              src={customStickerUrl}
              alt="Birthday Cake"
              className="w-full h-full object-contain"
              emojiClassName="text-7xl leading-none"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-[240px] sm:w-[265px] mx-auto pt-4 pb-2 flex flex-col items-center pointer-events-none select-none">
      {/* Warm Candle Halo Glow */}
      <AnimatePresence>
        {lit && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: [0.55, 0.85, 0.6], scale: [0.96, 1.08, 0.98] }}
            exit={{ opacity: 0, scale: 0.4 }}
            transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
            className="pointer-events-none absolute top-0 w-24 h-24 rounded-full bg-amber-300/45 blur-xl"
          />
        )}
      </AnimatePresence>

      <svg viewBox="0 0 260 225" className="w-full h-auto drop-shadow-[0_10px_20px_rgba(244,63,94,0.12)] overflow-visible">
        <defs>
          <linearGradient id="hbStandTop" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="50%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="hbPinkTier" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffd1dc" />
            <stop offset="100%" stopColor="#fdb8c9" />
          </linearGradient>
          <linearGradient id="hbCreamTier" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff9db" />
            <stop offset="50%" stopColor="#ffe5ec" />
            <stop offset="100%" stopColor="#fff3b0" />
          </linearGradient>
          <pattern id="hbCandleStripes" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect width="4" height="8" fill="#fb7185" />
            <rect x="4" width="4" height="8" fill="#ffffff" />
          </pattern>
        </defs>

        {/* Flame or Smoke */}
        {lit ? (
          <g
            style={{
              transformOrigin: '130px 43px',
              transform: `rotate(${(blowIntensity * 26).toFixed(1)}deg) scaleY(${(
                1 - blowIntensity * 0.26
              ).toFixed(2)}) scaleX(${(1 - blowIntensity * 0.12).toFixed(2)})`,
              opacity: Math.max(0.4, 1 - blowIntensity * 0.45),
              transition: 'transform 70ms ease-out, opacity 70ms ease-out'
            }}
          >
            {/* Outer warm glow */}
            <circle cx="130" cy="30" r="18" fill="#fde047" opacity="0.35">
              <animate attributeName="r" values="16;20;16" dur="1.1s" repeatCount="indefinite" />
            </circle>
            {/* Outer Orange-Yellow Flame */}
            <path
              d="M130 12 C139 24 140 38 130 43 C120 38 121 24 130 12 Z"
              fill="#f59e0b"
            >
              <animateTransform
                attributeName="transform"
                type="scale"
                additive="sum"
                values="1 1;1.04 1.08;0.97 0.96;1 1"
                dur="0.85s"
                repeatCount="indefinite"
              />
            </path>
            {/* Inner Bright White-Yellow Core */}
            <path d="M130 22 C134 28 134 36 130 39 C126 36 126 28 130 22 Z" fill="#fef9c3" />
          </g>
        ) : (
          <g opacity="0.7">
            <path
              d="M130 44 Q124 32 132 20 Q138 12 128 4"
              stroke="#94a3b8"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            >
              <animate attributeName="opacity" values="0.8;0.1;0.8" dur="2.2s" repeatCount="indefinite" />
            </path>
            <circle cx="126" cy="18" r="3" fill="#cbd5e1" opacity="0.7" />
            <circle cx="135" cy="10" r="2.2" fill="#e2e8f0" opacity="0.6" />
          </g>
        )}

        {/* Candle Wick */}
        <line x1="130" y1="43" x2="130" y2="51" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />

        {/* Striped Pink Candle Body */}
        <rect
          x="123"
          y="51"
          width="14"
          height="36"
          rx="3"
          fill="url(#hbCandleStripes)"
          stroke="#f43f5e"
          strokeWidth="1"
        />

        {/* Top Strawberries on Top Tier */}
        {[92, 130, 168].map((cx, i) => (
          <g key={i} transform={`translate(${cx}, 80)`}>
            {/* Green Leaves */}
            <path d="M-5 -5 L0 -1 L5 -5 L2 -8 L-2 -8 Z" fill="#22c55e" />
            {/* Berry */}
            <path
              d="M-6 -4 C-7 3 -3 9 0 9 C3 9 7 3 6 -4 Z"
              fill="#ef4444"
              stroke="#dc2626"
              strokeWidth="0.8"
            />
            <circle cx="-2" cy="1" r="0.7" fill="#fef08a" />
            <circle cx="2" cy="3" r="0.7" fill="#fef08a" />
            <circle cx="0" cy="-1" r="0.7" fill="#fef08a" />
          </g>
        ))}

        {/* TIER 3 (Top Pastel Pink Tier) */}
        <rect
          x="74"
          y="87"
          width="112"
          height="32"
          rx="9"
          fill="url(#hbPinkTier)"
          stroke="#f472b6"
          strokeWidth="1.4"
        />
        {/* Creamy scalloped icing dots on Tier 3 */}
        {[92, 117, 143, 168].map((cx, idx) => (
          <path
            key={idx}
            d={`M${cx - 6} 102 Q${cx} 110 ${cx + 6} 102 Z`}
            fill="#ffffff"
            opacity="0.95"
          />
        ))}

        {/* TIER 2 (Middle Cream & Lemon Layer Cake) */}
        <rect
          x="56"
          y="119"
          width="148"
          height="34"
          rx="6"
          fill="#fffbeb"
          stroke="#fbbf24"
          strokeWidth="1.2"
        />
        {/* Striped Cake Layers inside Tier 2 */}
        <rect x="57" y="128" width="146" height="8" fill="#ffe4e6" />
        <rect x="57" y="141" width="146" height="8" fill="#fef08a" opacity="0.7" />

        {/* TIER 1 (Bottom Wide Pink Tier) */}
        <rect
          x="38"
          y="153"
          width="184"
          height="38"
          rx="9"
          fill="url(#hbPinkTier)"
          stroke="#f472b6"
          strokeWidth="1.5"
        />

        {/* Decorative mini flowers & cupcakes on Bottom Tier */}
        <text x="58" y="177" fontSize="13" textAnchor="middle">🌸</text>
        <text x="94" y="177" fontSize="13" textAnchor="middle">🧁</text>
        <text x="130" y="177" fontSize="13" textAnchor="middle">🌸</text>
        <text x="166" y="177" fontSize="13" textAnchor="middle">🧁</text>
        <text x="202" y="177" fontSize="13" textAnchor="middle">🌸</text>

        {/* Silver Cake Pedestal Stand */}
        <rect x="94" y="201" width="72" height="12" rx="4" fill="#cbd5e1" />
        <rect x="18" y="191" width="224" height="11" rx="5.5" fill="url(#hbStandTop)" stroke="#cbd5e1" strokeWidth="1.2" />
      </svg>
    </div>
  );
};
