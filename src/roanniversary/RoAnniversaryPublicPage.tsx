import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  Heart,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import {
  DEFAULT_RO_ANNIVERSARY_SITE,
  RO_ANNIVERSARY_ASSETS,
  buildRoThemeVars,
  extractYouTubeId
} from './defaultData';
import { resolveRoAnniversarySite, resolveRoMediaUrl } from './roAnniversaryFirebase';
import { resolveAudioUrl } from '../utils/audioUpload';
import { RoAnniversarySite } from './types';
import { RoPhoto } from './components/RoPhoto';

type RoStage = 0 | 1 | 2 | 3 | 4;

/** Sculpted crimson-rose wax seal SVG for Page 2 envelope */
function RoseWaxSeal({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="waxBase" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#e25884" />
          <stop offset="48%" stopColor="#ad204f" />
          <stop offset="85%" stopColor="#7a0e32" />
          <stop offset="100%" stopColor="#560721" />
        </radialGradient>
        <radialGradient id="waxInner" cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#f082a5" />
          <stop offset="55%" stopColor="#b92556" />
          <stop offset="100%" stopColor="#6c0b2b" />
        </radialGradient>
      </defs>
      {/* Organic uneven wax rim */}
      <path
        d="M50 5 C65 4 79 11 88 23 C96 34 97 51 92 65 C87 79 75 91 60 94 C45 97 29 93 18 82 C7 72 4 56 7 41 C10 25 22 12 37 7 C41 6 46 5 50 5 Z"
        fill="url(#waxBase)"
        stroke="#51061e"
        strokeWidth="1.5"
      />
      {/* Raised circular ridge */}
      <circle cx="50" cy="50" r="35" fill="url(#waxInner)" stroke="#f6a8c0" strokeWidth="1.4" strokeOpacity="0.45" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#5c0823" strokeWidth="1.5" strokeOpacity="0.65" />
      {/* Embossed rose petals */}
      <g fill="none" stroke="#ffd8e4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M50 38 C56 38 60 43 59 49 C58 55 52 59 46 58 C40 57 36 51 38 45 C40 39 47 36 53 39" strokeWidth="2.3" opacity="0.92" />
        <path d="M50 44 C53 44 55 47 54 50 C53 53 49 54 46 52 C44 50 45 46 48 45" strokeWidth="2" opacity="0.95" />
        <path d="M35 42 C30 48 31 60 39 65 C48 70 61 68 67 59 C72 50 69 37 60 32 C51 28 40 31 35 39" strokeWidth="2" opacity="0.82" />
        <path d="M40 30 C48 25 60 27 67 34" strokeWidth="1.6" opacity="0.65" />
        <path d="M32 58 C36 67 48 73 60 70" strokeWidth="1.6" opacity="0.65" />
      </g>
    </svg>
  );
}

/** Satin red ribbon bow SVG for right-middle scrapbook Polaroid */
function CrimsonRibbonBow({ className = 'w-14 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 76" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ribbonRed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d82038" />
          <stop offset="50%" stopColor="#990d20" />
          <stop offset="100%" stopColor="#5e0512" />
        </linearGradient>
      </defs>
      {/* Flowing tails */}
      <path d="M54 34 L34 70 L46 64 L58 38 Z" fill="#820a1a" />
      <path d="M66 34 L86 70 L74 64 L62 38 Z" fill="#700816" />
      {/* Left loop */}
      <path
        d="M57 32 C42 10 14 10 12 28 C10 43 32 48 56 36 Z"
        fill="url(#ribbonRed)"
        stroke="#ff9fb0"
        strokeWidth="1"
        strokeOpacity="0.35"
      />
      {/* Right loop */}
      <path
        d="M63 32 C78 10 106 10 108 28 C110 43 88 48 64 36 Z"
        fill="url(#ribbonRed)"
        stroke="#ff9fb0"
        strokeWidth="1"
        strokeOpacity="0.35"
      />
      {/* Center knot */}
      <ellipse cx="60" cy="34" rx="9" ry="8" fill="#b4152a" stroke="#5e0512" strokeWidth="1.2" />
    </svg>
  );
}

/** Delicate white lace doily SVG peeking behind bottom-left red Polaroid */
function LaceDoily({ className = 'w-24 h-24' }: { className?: string }) {
  const petals = Array.from({ length: 16 });
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <g fill="rgba(255,255,255,0.92)" stroke="rgba(215,190,195,0.55)" strokeWidth="0.9">
        {petals.map((_, i) => (
          <ellipse
            key={i}
            cx="60"
            cy="14"
            rx="9"
            ry="12"
            transform={`rotate(${i * 22.5} 60 60)`}
          />
        ))}
      </g>
      <circle cx="60" cy="60" r="42" fill="rgba(255,255,255,0.95)" stroke="rgba(220,200,205,0.5)" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="60" cy="60" r="28" fill="none" stroke="rgba(210,185,192,0.5)" strokeWidth="1" strokeDasharray="2 3" />
    </svg>
  );
}

/** Glossy red heart sticker accent */
function RedHeartSticker({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="heartGloss" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="55%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
      </defs>
      <path
        d="M24 41 C24 41 6 29.5 6 16.8 C6 10.6 10.8 6 16.5 6 C20 6 22.7 7.8 24 10.4 C25.3 7.8 28 6 31.5 6 C37.2 6 42 10.6 42 16.8 C42 29.5 24 41 24 41 Z"
        fill="url(#heartGloss)"
      />
      <ellipse cx="15" cy="14" rx="3.4" ry="2" transform="rotate(-32 15 14)" fill="rgba(255,255,255,0.42)" />
    </svg>
  );
}

/**
 * Renders an ornate swash-initial headline like the screenshot's "Happy / Anniversary":
 * For Latin words, renders the first letter in calligraphic Pinyon Script and the rest in bold Playfair Display.
 * For Myanmar or non-Latin scripts, renders cleanly in Noto Serif Myanmar without breaking ligatures.
 */
function OrnateCoverWord({ text }: { text: string }) {
  const trimmed = (text || '').trim();
  if (!trimmed) return null;

  const isLatinStart = /^[A-Za-z]/.test(trimmed);
  if (!isLatinStart) {
    return (
      <span
        className="block font-myanmar-title font-bold text-white text-[clamp(2.2rem,9vw,4rem)] leading-[1.28] tracking-wide"
        style={{
          textShadow:
            '0 2px 0 rgba(78,4,14,0.85), 0 6px 20px rgba(45,2,8,0.65), 0 0 28px rgba(255,210,220,0.22)'
        }}
      >
        {trimmed}
      </span>
    );
  }

  const firstChar = trimmed.slice(0, 1);
  const rest = trimmed.slice(1);

  return (
    <span
      className="block text-white leading-[1.04] select-none"
      style={{
        textShadow:
          '0 2px 0 rgba(75,4,14,0.9), -1px -1px 0 rgba(75,4,14,0.55), 1px -1px 0 rgba(75,4,14,0.55), 0 8px 22px rgba(40,2,8,0.62)'
      }}
    >
      <span className="font-ro-swash font-normal text-[clamp(4.1rem,15vw,6.8rem)] inline-block -mr-1.5 sm:-mr-2 align-baseline">
        {firstChar}
      </span>
      <span className="font-ro-serif font-bold text-[clamp(2.5rem,9.2vw,4.35rem)] tracking-[-0.015em] align-baseline">
        {rest}
      </span>
    </span>
  );
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

interface DurationYMD {
  years: number;
  months: number;
  days: number;
  valid: boolean;
  formattedStart: string;
}

function calcYearsMonthsDays(dateStr?: string, now: Date = new Date()): DurationYMD {
  if (!dateStr) {
    return { years: 0, months: 0, days: 0, valid: false, formattedStart: '' };
  }
  const match = dateStr.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  const start = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(dateStr);

  if (Number.isNaN(start.getTime())) {
    return { years: 0, months: 0, days: 0, valid: false, formattedStart: '' };
  }

  const formattedStart = start.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());

  if (startDay > today) {
    return { years: 0, months: 0, days: 0, valid: true, formattedStart };
  }

  let years = today.getFullYear() - startDay.getFullYear();
  let months = today.getMonth() - startDay.getMonth();
  let days = today.getDate() - startDay.getDate();

  if (days < 0) {
    const prevMonthDays = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    days += prevMonthDays;
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    valid: true,
    formattedStart
  };
}

export function RoAnniversaryPublicPage() {
  const { siteId } = useParams<{ siteId?: string }>();
  const [site, setSite] = useState<RoAnniversarySite | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [stage, setStage] = useState<RoStage>(0);
  const [envelopeOpening, setEnvelopeOpening] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  // Song page states (YouTube embed activation & uploaded MP3 player)
  const [ytActive, setYtActive] = useState(false);
  const [songAudioSrc, setSongAudioSrc] = useState('');
  const [songPlaying, setSongPlaying] = useState(false);
  const [songProgress, setSongProgress] = useState(0);
  const [songDuration, setSongDuration] = useState(0);
  const songAudioRef = useRef<HTMLAudioElement | null>(null);

  // Optional background audio state
  const [bgAudioSrc, setBgAudioSrc] = useState('');
  const [bgPlaying, setBgPlaying] = useState(false);
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);

  // Live clock tick so Year : Months : Days updates automatically across midnight
  const [nowTick, setNowTick] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setStage(0);
    setEnvelopeOpening(false);
    setYtActive(false);

    resolveRoAnniversarySite(siteId).then(({ site: resolved, notFound: missing }) => {
      if (!active) return;
      setSite(resolved);
      setNotFound(missing);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [siteId]);

  const data = site || DEFAULT_RO_ANNIVERSARY_SITE;

  // Resolve uploaded MP3 song for Page 4
  useEffect(() => {
    let active = true;
    if (!data.songAudioUrl) {
      setSongAudioSrc('');
      return;
    }
    resolveAudioUrl(data.songAudioUrl).then((url) => {
      if (active) setSongAudioSrc(url);
    });
    return () => {
      active = false;
    };
  }, [data.songAudioUrl]);

  // Resolve optional background audio
  useEffect(() => {
    let active = true;
    if (!data.bgMusicUrl) {
      setBgAudioSrc('');
      return;
    }
    resolveAudioUrl(data.bgMusicUrl).then((url) => {
      if (active) setBgAudioSrc(url);
    });
    return () => {
      active = false;
    };
  }, [data.bgMusicUrl]);

  // Pause Page 4 song if navigating away from stage 3
  useEffect(() => {
    if (stage !== 3) {
      setYtActive(false);
      if (songAudioRef.current && !songAudioRef.current.paused) {
        songAudioRef.current.pause();
        setSongPlaying(false);
      }
    }
  }, [stage]);

  // Celebratory confetti on Stage 4 finale
  useEffect(() => {
    if (stage !== 4) return;
    const timer = window.setTimeout(() => {
      confetti({
        particleCount: 65,
        spread: 75,
        origin: { y: 0.62 },
        colors: ['#ffffff', '#fecdd3', '#fb7185', '#e11d48', '#fde68a']
      });
    }, 280);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const startBgMusicIfAvailable = () => {
    if (bgAudioRef.current && bgAudioSrc && !bgPlaying) {
      bgAudioRef.current
        .play()
        .then(() => setBgPlaying(true))
        .catch(() => {});
    }
  };

  const pauseBgMusic = () => {
    if (bgAudioRef.current && !bgAudioRef.current.paused) {
      bgAudioRef.current.pause();
      setBgPlaying(false);
    }
  };

  const toggleBgMusic = () => {
    if (!bgAudioRef.current || !bgAudioSrc) return;
    if (bgPlaying) {
      pauseBgMusic();
    } else {
      bgAudioRef.current
        .play()
        .then(() => setBgPlaying(true))
        .catch(() => {});
    }
  };

  const handleOpenEnvelope = () => {
    if (envelopeOpening) return;
    startBgMusicIfAvailable();
    setEnvelopeOpening(true);
    window.setTimeout(() => {
      setStage(2);
      setEnvelopeOpening(false);
    }, 520);
  };

  const handleOpenLightbox = async (
    rawSrc?: string,
    fallbackSrc: string = RO_ANNIVERSARY_ASSETS.collagePhoto1
  ) => {
    const target = (rawSrc || '').trim();
    if (!target) {
      setLightboxSrc(fallbackSrc);
      return;
    }
    if (target.startsWith('romedia:')) {
      const resolved = await resolveRoMediaUrl(target);
      setLightboxSrc(resolved || fallbackSrc);
    } else {
      setLightboxSrc(target);
    }
  };

  const togglePage4Audio = () => {
    const audio = songAudioRef.current;
    if (!audio || !songAudioSrc) return;
    if (songPlaying) {
      audio.pause();
      setSongPlaying(false);
    } else {
      pauseBgMusic();
      audio
        .play()
        .then(() => setSongPlaying(true))
        .catch(() => {});
    }
  };

  const ytVideoId = extractYouTubeId(data.youtubeUrl);
  const isGinghamStage = stage === 2 || stage === 3;
  const useAudioPlayer = data.songMode === 'audio' && !!songAudioSrc;
  const loveDuration = calcYearsMonthsDays(
    data.anniversaryDate || DEFAULT_RO_ANNIVERSARY_SITE.anniversaryDate,
    nowTick
  );
  const themeVars = buildRoThemeVars(data.foilColor, data.ginghamColor);

  return (
    <div
      style={themeVars as React.CSSProperties}
      className={`relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col justify-between transition-colors duration-500 font-myanmar ${
        isGinghamStage ? 'ro-gingham-bg' : 'ro-crimson-foil'
      }`}
    >
      {/* Optional Hidden Background Audio */}
      {bgAudioSrc && (
        <audio
          ref={bgAudioRef}
          src={bgAudioSrc}
          loop
          preload="metadata"
          onEnded={() => setBgPlaying(false)}
        />
      )}

      {/* Subtle Top Utility Bar (Back, Stage Dots, Optional Music Toggle) */}
      {!loading && !notFound && (
        <header className="relative z-30 w-full max-w-5xl mx-auto px-4 pt-3.5 sm:pt-5 flex items-center justify-between gap-3">
          <div className="min-w-[44px]">
            {stage > 0 && (
              <button
                type="button"
                onClick={() => setStage((s) => Math.max(0, s - 1) as RoStage)}
                className={`min-h-[40px] min-w-[40px] px-3 rounded-full text-xs font-semibold flex items-center gap-1 backdrop-blur-md transition-all cursor-pointer ${
                  isGinghamStage
                    ? 'bg-white/90 hover:bg-white text-[#7f1d1d] shadow-md border border-rose-200/80'
                    : 'bg-black/25 hover:bg-black/40 text-white border border-white/25'
                }`}
                aria-label="ရှေ့စာမျက်နှာသို့"
              >
                <ChevronLeft size={16} />
                <span className="hidden sm:inline">ရှေ့သို့</span>
              </button>
            )}
          </div>

          {/* Interactive 5-Step Story Progress */}
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md ${
              isGinghamStage
                ? 'bg-white/85 shadow-sm border border-rose-200/70'
                : 'bg-black/22 border border-white/15'
            }`}
          >
            {([0, 1, 2, 3, 4] as RoStage[]).map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStage(idx)}
                aria-label={`Page ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  stage === idx
                    ? isGinghamStage
                      ? 'w-6 bg-[var(--ro-gingham-accent)]'
                      : 'w-6 bg-white'
                    : isGinghamStage
                    ? 'w-2 bg-stone-300 hover:bg-stone-400'
                    : 'w-2 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>

          <div className="min-w-[44px] flex justify-end">
            {bgAudioSrc && (
              <button
                type="button"
                onClick={toggleBgMusic}
                className={`min-h-[40px] px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md transition-all cursor-pointer ${
                  isGinghamStage
                    ? 'bg-white/90 hover:bg-white text-[#7f1d1d] shadow-md border border-rose-200/80'
                    : 'bg-black/25 hover:bg-black/40 text-white border border-white/25'
                }`}
                aria-label={bgPlaying ? 'Mute background music' : 'Play background music'}
              >
                {bgPlaying ? <Volume2 size={15} className="animate-pulse" /> : <VolumeX size={15} />}
                <span className="hidden sm:inline">{bgPlaying ? 'Music On' : 'Music Off'}</span>
              </button>
            )}
          </div>
        </header>
      )}

      {/* Main Centered Stage */}
      <main className="relative z-10 flex-1 w-full flex flex-col items-center justify-center px-4 py-4 sm:py-6">
        {loading ? (
          <div className="rounded-3xl bg-white/92 backdrop-blur-md px-8 py-7 text-center shadow-2xl border border-white/60 space-y-3">
            <div className="w-10 h-10 mx-auto rounded-full border-3 border-rose-200 border-t-[#991b1b] animate-spin" />
            <p className="text-sm font-semibold text-[#7f1d1d]">ခဏလေး စောင့်ပေးပါနော်...</p>
          </div>
        ) : notFound ? (
          <div className="w-full max-w-sm rounded-3xl bg-white/95 backdrop-blur-md p-7 sm:p-8 text-center shadow-2xl border border-rose-100 space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-rose-50 flex items-center justify-center text-[#991b1b]">
              <Heart size={30} className="fill-rose-200" />
            </div>
            <h1 className="text-xl font-bold text-stone-900">ဝဘ်ဆိုဒ် ရှာမတွေ့ပါ</h1>
            <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
              လိပ်စာ မှားယွင်းနေခြင်း သို့မဟုတ် ဤ Ro-Anniversary Link ကို မဖန်တီးရသေးခြင်း ဖြစ်နိုင်ပါသည်။
            </p>
            <div className="pt-2 flex flex-col gap-2.5">
              <Link
                to="/ro-anniversary/default"
                className="w-full py-3 rounded-xl bg-[#881337] text-white text-sm font-bold shadow-md hover:bg-[#700f2b] transition-colors"
              >
                Demo ဖွင့်ကြည့်မည် ❤️
              </Link>
              <Link
                to="/cms"
                className="w-full py-2.5 rounded-xl bg-rose-50 text-[#881337] text-xs font-semibold hover:bg-rose-100 transition-colors"
              >
                CMS စီမံခန့်ခွဲမှုသို့ သွားမည်
              </Link>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {/* ==============================================================
                PAGE 1 — CRUMPLED CRIMSON FOIL COVER ("Happy Anniversary")
               ============================================================== */}
            {stage === 0 && (
              <motion.section
                key="ro-stage-0"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -18, scale: 0.97 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-2xl min-h-[76dvh] flex flex-col items-center justify-between py-6 sm:py-10"
              >
                <div className="h-4" />

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.55 }}
                  className="text-center px-3 space-y-1 sm:space-y-2 flex flex-col items-center"
                >
                  <OrnateCoverWord text={data.coverLine1 || 'Happy'} />
                  <OrnateCoverWord text={data.coverLine2 || 'Anniversary'} />
                  {data.coverSubtitle && (
                    <p
                      className="pt-2 text-sm sm:text-base font-medium text-rose-100/95 tracking-wide"
                      style={{ textShadow: '0 2px 10px rgba(40,2,8,0.65)' }}
                    >
                      {data.coverSubtitle}
                    </p>
                  )}

                  {/* Live Relationship Timer (Year : Months : Days) */}
                  {data.showTimer !== false && loveDuration.valid && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.25, duration: 0.5 }}
                      className="mt-6 sm:mt-8 px-5 sm:px-7 py-4 sm:py-5 rounded-2xl bg-black/26 backdrop-blur-md border border-white/25 shadow-[0_14px_34px_rgba(38,2,8,0.42)]"
                    >
                      {data.timerLabel && (
                        <p className="text-[11px] sm:text-xs font-medium text-rose-100/85 tracking-wider mb-2">
                          {data.timerLabel}
                        </p>
                      )}
                      <div className="flex items-start justify-center gap-2.5 sm:gap-4 text-white tabular-nums">
                        <div className="min-w-[54px] sm:min-w-[68px] flex flex-col items-center">
                          <span className="font-ro-serif font-bold text-3xl sm:text-4xl leading-none drop-shadow">
                            {loveDuration.years}
                          </span>
                          <span className="mt-1.5 text-[10px] sm:text-[11px] font-medium text-rose-100/85 tracking-wide">
                            {loveDuration.years === 1 ? 'Year' : 'Years'}
                          </span>
                        </div>

                        <span className="font-ro-serif font-bold text-2xl sm:text-3xl leading-none text-white/75 pt-0.5">
                          :
                        </span>

                        <div className="min-w-[54px] sm:min-w-[68px] flex flex-col items-center">
                          <span className="font-ro-serif font-bold text-3xl sm:text-4xl leading-none drop-shadow">
                            {String(loveDuration.months).padStart(2, '0')}
                          </span>
                          <span className="mt-1.5 text-[10px] sm:text-[11px] font-medium text-rose-100/85 tracking-wide">
                            Months
                          </span>
                        </div>

                        <span className="font-ro-serif font-bold text-2xl sm:text-3xl leading-none text-white/75 pt-0.5">
                          :
                        </span>

                        <div className="min-w-[54px] sm:min-w-[68px] flex flex-col items-center">
                          <span className="font-ro-serif font-bold text-3xl sm:text-4xl leading-none drop-shadow">
                            {String(loveDuration.days).padStart(2, '0')}
                          </span>
                          <span className="mt-1.5 text-[10px] sm:text-[11px] font-medium text-rose-100/85 tracking-wide">
                            Days
                          </span>
                        </div>
                      </div>

                      {loveDuration.formattedStart && (
                        <p className="mt-2.5 text-[11px] text-rose-100/75 font-medium">
                          Since {loveDuration.formattedStart}
                        </p>
                      )}
                    </motion.div>
                  )}
                </motion.div>

                {/* Bottom-Right White Paper Sticker Button matching Screenshot 1 */}
                <div className="w-full max-w-md sm:max-w-lg flex justify-end px-2 sm:px-4 pt-6">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      startBgMusicIfAvailable();
                      setStage(1);
                    }}
                    className="ro-paper-btn min-h-[44px] min-w-[116px] px-6 py-2.5 rounded-lg text-sm sm:text-base font-semibold tracking-wide cursor-pointer"
                  >
                    <span className="underline underline-offset-4 decoration-[#7f1d1d]/60">
                      {data.coverButtonText || 'နောက်သို့'}
                    </span>
                  </motion.button>
                </div>
              </motion.section>
            )}

            {/* ==============================================================
                PAGE 2 — SEALED ROSE WAX ENVELOPE
               ============================================================== */}
            {stage === 1 && (
              <motion.section
                key="ro-stage-1"
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.96 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-md sm:max-w-lg flex flex-col items-center justify-center text-center gap-6 sm:gap-7 py-6"
              >
                <p
                  className="text-white text-lg sm:text-2xl font-bold leading-relaxed px-2"
                  style={{
                    textShadow: '0 2px 8px rgba(45,2,8,0.85), 0 0 18px rgba(70,4,14,0.6)'
                  }}
                >
                  {data.envelopePrompt || 'စာအိတ်လေးကိုဖွင့်ဖတ်ပေးပါနော်'}
                </p>

                {/* Interactive Ivory Envelope with Rose Wax Seal */}
                <motion.button
                  type="button"
                  onClick={handleOpenEnvelope}
                  whileHover={{ y: -4, rotate: -0.8 }}
                  whileTap={{ scale: 0.97 }}
                  className="relative w-[290px] sm:w-[360px] md:w-[400px] aspect-[1.48/1] bg-[#f4f7fa] rounded-md shadow-[0_22px_48px_rgba(32,2,8,0.55),0_4px_12px_rgba(0,0,0,0.2)] overflow-hidden cursor-pointer group focus:outline-none focus-visible:ring-4 focus-visible:ring-white/80"
                  aria-label="Open love letter envelope"
                >
                  {/* Subtle ivory paper gradient */}
                  <div className="absolute inset-0 bg-gradient-to-b from-[#fafcfd] via-[#f1f5f9] to-[#e7eef5]" />

                  {/* Bottom envelope fold lines */}
                  <svg
                    viewBox="0 0 400 270"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    preserveAspectRatio="none"
                  >
                    <polygon points="0,270 200,132 400,270" fill="#eef3f8" stroke="#dbe4ee" strokeWidth="1.4" />
                    <polygon points="0,0 165,135 0,270" fill="#f5f8fb" stroke="#e2e8f0" strokeWidth="1" />
                    <polygon points="400,0 235,135 400,270" fill="#f2f6fa" stroke="#e2e8f0" strokeWidth="1" />
                  </svg>

                  {/* Top triangular flap that opens when clicked */}
                  <motion.div
                    animate={
                      envelopeOpening
                        ? { rotateX: -165, opacity: 0.4 }
                        : { rotateX: 0, opacity: 1 }
                    }
                    transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: 'top center' }}
                    className="absolute inset-x-0 top-0 h-[62%] pointer-events-none"
                  >
                    <svg viewBox="0 0 400 168" className="w-full h-full drop-shadow-[0_4px_6px_rgba(15,23,42,0.12)]" preserveAspectRatio="none">
                      <polygon points="0,0 400,0 200,152" fill="#f9fbfd" stroke="#d9e2ec" strokeWidth="1.5" />
                    </svg>
                  </motion.div>

                  {/* Center Sculpted Rose Wax Seal */}
                  <motion.div
                    animate={
                      envelopeOpening
                        ? { scale: 1.35, opacity: 0 }
                        : { scale: [1, 1.04, 1] }
                    }
                    transition={
                      envelopeOpening
                        ? { duration: 0.32 }
                        : { repeat: Infinity, duration: 2.8, ease: 'easeInOut' }
                    }
                    className="absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_6px_10px_rgba(55,3,15,0.42)]"
                  >
                    <RoseWaxSeal className="w-14 h-14 sm:w-16 sm:h-16" />
                  </motion.div>
                </motion.button>

                {/* Crisp White Button under Envelope matching Screenshot 2 */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleOpenEnvelope}
                  className="ro-paper-btn min-h-[44px] px-7 py-2.5 rounded-lg text-sm sm:text-base font-bold cursor-pointer"
                >
                  <span className="underline underline-offset-4 decoration-[#7f1d1d]/75">
                    {data.envelopeButtonText || 'ဖွင့်ဖို့နှိပ်ပါ'}
                  </span>
                </motion.button>
              </motion.section>
            )}

            {/* ==============================================================
                PAGE 3 — RED & WHITE GINGHAM SCRAPBOOK LOVE LETTER
               ============================================================== */}
            {stage === 2 && (
              <motion.section
                key="ro-stage-2"
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -18, scale: 0.97 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[430px] sm:max-w-[560px] md:max-w-[650px] py-4 sm:py-6 flex flex-col items-center"
              >
                {/* Scrapbook Composition Container */}
                <div className="relative w-full pt-8 pb-12 px-2 sm:px-8">
                  {/* White Love-Letter Paper Sheet */}
                  <div className="relative z-10 mx-auto w-[84%] sm:w-[76%] bg-[#fffefe] shadow-[0_14px_34px_rgba(38,8,18,0.22)] border border-stone-200/70 px-6 py-7 sm:px-9 sm:py-9 md:px-11 md:py-10 rounded-[3px] min-h-[340px] sm:min-h-[390px]">
                    {/* Top padding bump on small mobile so top-left stamp never covers opening words */}
                    <p
                      className="text-[12.5px] sm:text-[14.5px] md:text-[15.5px] leading-[1.92] sm:leading-[2] font-medium whitespace-pre-line break-words pl-7 sm:pl-9 pr-4 sm:pr-6"
                      style={{ color: 'var(--ro-gingham-ink, #7c1623)' }}
                    >
                      {data.letterText}
                    </p>
                  </div>

                  {/* 1. TOP-LEFT SCALLOPED POSTAGE-STAMP PHOTO + RED HEART */}
                  <motion.div
                    initial={{ opacity: 0, rotate: -14, scale: 0.88 }}
                    animate={{ opacity: 1, rotate: -8, scale: 1 }}
                    transition={{ delay: 0.14, duration: 0.45 }}
                    onClick={() => handleOpenLightbox(data.collagePhoto1, RO_ANNIVERSARY_ASSETS.collagePhoto1)}
                    className="absolute z-20 top-0 left-0 sm:left-2 w-[92px] sm:w-[122px] md:w-[136px] cursor-pointer group"
                    title="ပုံအကြီးကြည့်ရန် နှိပ်ပါ"
                  >
                    <div className="ro-stamp-frame transition-transform duration-200 group-hover:scale-105">
                      <div className="aspect-[4/4.8] w-full overflow-hidden bg-rose-50">
                        <RoPhoto
                          src={data.collagePhoto1}
                          fallbackSrc={RO_ANNIVERSARY_ASSETS.collagePhoto1}
                          alt="Couple memory 1"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <RedHeartSticker className="w-7 h-7 sm:w-9 sm:h-9 absolute -top-2 -right-3 drop-shadow-md pointer-events-none" />
                  </motion.div>

                  {/* 2. BOTTOM-LEFT RED-FRAME POLAROID + WHITE LACE DOILY */}
                  <motion.div
                    initial={{ opacity: 0, rotate: -18, scale: 0.88 }}
                    animate={{ opacity: 1, rotate: -11, scale: 1 }}
                    transition={{ delay: 0.22, duration: 0.45 }}
                    onClick={() => handleOpenLightbox(data.collagePhoto2, RO_ANNIVERSARY_ASSETS.collagePhoto2)}
                    className="absolute z-20 bottom-3 left-0 sm:left-1 w-[108px] sm:w-[138px] md:w-[154px] cursor-pointer group"
                    title="ပုံအကြီးကြည့်ရန် နှိပ်ပါ"
                  >
                    {/* Lace doily peeking from upper-right behind Polaroid */}
                    <LaceDoily className="w-20 h-20 sm:w-28 sm:h-28 absolute -top-7 left-3 pointer-events-none opacity-95" />
                    <div
                      className="relative p-1.5 pb-5 sm:p-2 sm:pb-6 shadow-[0_12px_24px_rgba(38,8,18,0.34)] rounded-[2px] transition-transform duration-200 group-hover:scale-105"
                      style={{ backgroundColor: 'var(--ro-gingham-accent, #a91622)' }}
                    >
                      <div className="aspect-[4/4.3] w-full overflow-hidden bg-rose-100">
                        <RoPhoto
                          src={data.collagePhoto2}
                          fallbackSrc={RO_ANNIVERSARY_ASSETS.collagePhoto2}
                          alt="Couple memory 2"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </motion.div>

                  {/* 3. RIGHT-MIDDLE WHITE POLAROID + CRIMSON SATIN BOW */}
                  <motion.div
                    initial={{ opacity: 0, rotate: 16, scale: 0.88 }}
                    animate={{ opacity: 1, rotate: 9, scale: 1 }}
                    transition={{ delay: 0.28, duration: 0.45 }}
                    onClick={() => handleOpenLightbox(data.collagePhoto3, RO_ANNIVERSARY_ASSETS.collagePhoto3)}
                    className="absolute z-20 top-[42%] -translate-y-1/2 right-0 sm:right-1 w-[82px] sm:w-[114px] md:w-[128px] cursor-pointer group"
                    title="ပုံအကြီးကြည့်ရန် နှိပ်ပါ"
                  >
                    <CrimsonRibbonBow className="w-11 h-7 sm:w-14 sm:h-9 absolute -top-4 left-1/2 -translate-x-1/2 z-30 drop-shadow-md pointer-events-none" />
                    <div className="bg-white p-1.5 pb-4 sm:p-2 sm:pb-5 shadow-[0_12px_24px_rgba(68,8,18,0.3)] rounded-[2px] border border-stone-100 transition-transform duration-200 group-hover:scale-105">
                      <div className="aspect-square w-full overflow-hidden bg-rose-50">
                        <RoPhoto
                          src={data.collagePhoto3}
                          fallbackSrc={RO_ANNIVERSARY_ASSETS.collagePhoto3}
                          alt="Couple memory 3"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </motion.div>

                  {/* 4. BOTTOM-RIGHT PEEKING WHITE POLAROID + TINY RED HEART */}
                  <motion.div
                    initial={{ opacity: 0, rotate: 14, scale: 0.88 }}
                    animate={{ opacity: 1, rotate: 8, scale: 1 }}
                    transition={{ delay: 0.34, duration: 0.45 }}
                    onClick={() => handleOpenLightbox(data.collagePhoto4, RO_ANNIVERSARY_ASSETS.collagePhoto4)}
                    className="absolute z-20 bottom-0 right-2 sm:right-6 w-[84px] sm:w-[112px] md:w-[124px] cursor-pointer group"
                    title="ပုံအကြီးကြည့်ရန် နှိပ်ပါ"
                  >
                    <RedHeartSticker className="w-5 h-5 sm:w-6 sm:h-6 absolute -top-3 -left-3 z-30 drop-shadow pointer-events-none" />
                    <div className="bg-white p-1.5 pb-4 sm:p-2 sm:pb-5 shadow-[0_10px_22px_rgba(68,8,18,0.28)] rounded-[2px] border border-stone-100 transition-transform duration-200 group-hover:scale-105">
                      <div className="aspect-square w-full overflow-hidden bg-rose-50">
                        <RoPhoto
                          src={data.collagePhoto4}
                          fallbackSrc={RO_ANNIVERSARY_ASSETS.collagePhoto4}
                          alt="Couple memory 4"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Bottom-Right White Sticker Next Button */}
                <div className="w-full flex justify-end px-2 sm:px-8 pt-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setStage(3)}
                    className="ro-paper-btn min-h-[44px] min-w-[112px] px-6 py-2.5 rounded-lg text-sm sm:text-base font-bold cursor-pointer"
                  >
                    <span className="underline underline-offset-4 decoration-[#7f1d1d]/75">
                      {data.letterButtonText || 'နောက်သို့'}
                    </span>
                  </motion.button>
                </div>
              </motion.section>
            )}

            {/* ==============================================================
                PAGE 4 — "This song reminds of us..." MUSIC CARD ON GINGHAM
               ============================================================== */}
            {stage === 3 && (
              <motion.section
                key="ro-stage-3"
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -18, scale: 0.96 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[420px] sm:max-w-[540px] flex flex-col items-center gap-5 sm:gap-6 py-6"
              >
                <h2
                  className="text-center text-white text-xl sm:text-3xl font-bold tracking-tight px-2"
                  style={{
                    textShadow:
                      '0 2px 0 rgba(120,14,24,0.88), -1px -1px 0 rgba(120,14,24,0.65), 1px -1px 0 rgba(120,14,24,0.65), 0 6px 18px rgba(70,5,12,0.55)'
                  }}
                >
                  {data.songHeading || 'This song reminds of us...'}
                </h2>

                {/* Player Card: YouTube Embed OR Uploaded Audio File */}
                <div className="w-full rounded-xl overflow-hidden shadow-[0_18px_40px_rgba(68,8,18,0.34)] bg-[#141418] border border-white/25">
                  {useAudioPlayer ? (
                    <div className="relative w-full aspect-[16/10] sm:aspect-video flex flex-col justify-between p-5 sm:p-6 overflow-hidden">
                      {/* Blurred Cover Art Backdrop */}
                      <div className="absolute inset-0">
                        <RoPhoto
                          src={data.songCoverImage}
                          fallbackSrc={RO_ANNIVERSARY_ASSETS.songCover}
                          alt={data.songTitle || 'Song Cover'}
                          className="w-full h-full object-cover scale-105 opacity-55"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/65" />
                      </div>

                      {/* Top Song Title Header */}
                      <div className="relative z-10 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden border border-white/40 shrink-0 shadow-md">
                          <RoPhoto
                            src={data.songCoverImage}
                            fallbackSrc={RO_ANNIVERSARY_ASSETS.songCover}
                            alt="Cover"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="text-white text-sm sm:text-base font-bold truncate">
                            {data.songTitle || 'Our Special Song'}
                          </p>
                          <p className="text-white/75 text-xs truncate">
                            {data.songArtist || 'Dedicated to You'}
                          </p>
                        </div>
                      </div>

                      {/* Center Play/Pause Button */}
                      <div className="relative z-10 flex items-center justify-center my-2">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.94 }}
                          onClick={togglePage4Audio}
                          className="w-16 h-16 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white shadow-[0_10px_28px_rgba(225,29,72,0.55)] flex items-center justify-center cursor-pointer"
                          aria-label={songPlaying ? 'Pause song' : 'Play song'}
                        >
                          {songPlaying ? (
                            <Pause size={26} fill="currentColor" />
                          ) : (
                            <Play size={26} fill="currentColor" className="ml-1" />
                          )}
                        </motion.button>
                      </div>

                      {/* Bottom Progress Scrubber */}
                      <div className="relative z-10 space-y-1.5">
                        <input
                          type="range"
                          min={0}
                          max={songDuration || 100}
                          value={songProgress}
                          onChange={(e) => {
                            const next = Number(e.target.value);
                            setSongProgress(next);
                            if (songAudioRef.current) {
                              songAudioRef.current.currentTime = next;
                            }
                          }}
                          className="w-full accent-[#ff2b5e] h-1.5 rounded-full cursor-pointer"
                        />
                        <div className="flex items-center justify-between text-[11px] font-mono text-white/80 tabular-nums">
                          <span>{formatTime(songProgress)}</span>
                          <span>{formatTime(songDuration)}</span>
                        </div>
                      </div>

                      <audio
                        ref={songAudioRef}
                        src={songAudioSrc}
                        preload="metadata"
                        onLoadedMetadata={(e) => setSongDuration(e.currentTarget.duration || 0)}
                        onTimeUpdate={(e) => setSongProgress(e.currentTarget.currentTime || 0)}
                        onEnded={() => setSongPlaying(false)}
                      />
                    </div>
                  ) : ytVideoId ? (
                    <div className="relative w-full aspect-video bg-black">
                      {ytActive ? (
                        <iframe
                          src={`https://www.youtube.com/embed/${ytVideoId}?autoplay=1&rel=0`}
                          title={data.songTitle || 'Dedicated Song'}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            pauseBgMusic();
                            setYtActive(true);
                          }}
                          className="relative w-full h-full block group cursor-pointer text-left"
                          aria-label="Play YouTube song"
                        >
                          <img
                            src={`https://i.ytimg.com/vi/${ytVideoId}/hqdefault.jpg`}
                            alt={data.songTitle || 'YouTube Video'}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/15 to-black/45" />

                          {/* Top YouTube-style Title Overlay matching Screenshot 4 */}
                          <div className="absolute top-3 left-3 right-3 flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-rose-900/90 border border-white/40 flex items-center justify-center text-white shrink-0">
                              <Music size={16} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-white text-xs sm:text-sm font-bold truncate drop-shadow">
                                {data.songTitle || 'Our Anniversary Song'}
                              </p>
                              {data.songArtist && (
                                <p className="text-white/80 text-[11px] truncate drop-shadow">
                                  {data.songArtist}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Classic Red YouTube Play Pill */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-[66px] h-[46px] rounded-2xl bg-[#ff0000]/95 group-hover:bg-[#ff0000] group-hover:scale-110 transition-all shadow-xl flex items-center justify-center">
                              <Play size={22} fill="#ffffff" className="text-white ml-1" />
                            </div>
                          </div>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="aspect-video w-full bg-gradient-to-br from-[#5e0818] to-[#26030a] flex flex-col items-center justify-center text-center p-6 text-rose-100 gap-2">
                      <Music size={34} className="text-rose-300" />
                      <p className="text-sm font-bold">{data.songTitle || 'Our Special Song'}</p>
                      <p className="text-xs text-rose-200/80">
                        CMS ထဲမှ YouTube Link သို့မဟုတ် MP3 သီချင်း ထည့်သွင်းနိုင်ပါသည်။
                      </p>
                    </div>
                  )}
                </div>

                {/* Bottom-Right White Sticker Next Button */}
                <div className="w-full flex justify-end pt-1">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setStage(4)}
                    className="ro-paper-btn min-h-[44px] min-w-[112px] px-6 py-2.5 rounded-lg text-sm sm:text-base font-bold cursor-pointer"
                  >
                    <span className="underline underline-offset-4 decoration-[#7f1d1d]/75">
                      {data.songButtonText || 'နောက်သို့'}
                    </span>
                  </motion.button>
                </div>
              </motion.section>
            )}

            {/* ==============================================================
                PAGE 5 — FINAL KEEPSAKE POLAROID ("I love you so much")
               ============================================================== */}
            {stage === 4 && (
              <motion.section
                key="ro-stage-4"
                initial={{ opacity: 0, scale: 0.92, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[400px] sm:max-w-[460px] flex flex-col items-center text-center gap-6 sm:gap-7 py-5"
              >
                <motion.h2
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 }}
                  className="text-white text-2xl sm:text-3xl font-bold tracking-tight"
                  style={{
                    textShadow: '0 2px 10px rgba(42,2,8,0.8), 0 0 18px rgba(85,8,22,0.55)'
                  }}
                >
                  {data.finalTopText || 'I love you so much'}
                </motion.h2>

                {/* Vintage Spiral-Punched Paper + Heart Washi Tape + Polaroid Photo */}
                <motion.div
                  initial={{ rotate: -8, scale: 0.92 }}
                  animate={{ rotate: -3.5, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  onClick={() => handleOpenLightbox(data.finalPhoto, RO_ANNIVERSARY_ASSETS.finalPhoto)}
                  className="relative w-[275px] sm:w-[325px] bg-[#f8fafc] pt-5 px-4 pb-8 sm:pt-6 sm:px-5 sm:pb-10 shadow-[0_24px_55px_rgba(32,2,8,0.58),0_4px_14px_rgba(0,0,0,0.2)] rounded-[3px] cursor-pointer group"
                  title="ပုံအကြီးကြည့်ရန် နှိပ်ပါ"
                >
                  {/* Spiral notebook punched holes along top edge (matching Screenshot 5) */}
                  <div className="absolute top-2 left-3 right-3 flex items-center justify-between pointer-events-none">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <span
                        key={i}
                        className="w-2.5 h-2.5 rounded-full shadow-inner"
                        style={{ backgroundColor: 'var(--ro-foil-mid-dark, #6d0a19)' }}
                      />
                    ))}
                  </div>

                  {/* Heart-Patterned Washi Tape Strip at Top Center */}
                  <div
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 shadow-md rotate-[1.5deg] flex items-center gap-1.5 border-x-2 border-dashed border-white/40"
                    style={{ backgroundColor: 'var(--ro-gingham-accent, #d4425c)' }}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} className="text-white text-[11px] leading-none">
                        ♥
                      </span>
                    ))}
                  </div>

                  {/* Inner White Polaroid Frame */}
                  <div className="mt-2 bg-white p-2.5 pb-9 sm:p-3 sm:pb-11 shadow-[0_4px_14px_rgba(15,23,42,0.12)] border border-stone-200/80">
                    <div className="aspect-square w-full overflow-hidden bg-stone-900">
                      <RoPhoto
                        src={data.finalPhoto}
                        fallbackSrc={RO_ANNIVERSARY_ASSETS.finalPhoto}
                        alt={data.finalTopText || 'Our Keepsake Photo'}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  </div>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="text-white text-base sm:text-xl font-bold leading-relaxed -rotate-2 px-3"
                  style={{
                    textShadow: '0 2px 10px rgba(42,2,8,0.88), 0 0 16px rgba(68,4,14,0.6)'
                  }}
                >
                  {data.finalBottomText || 'နှစ်တွေအကြာကြီး အတူတူရှိသွားကြရအောင်...'}
                </motion.p>

                {/* Subtle Replay Action */}
                <button
                  type="button"
                  onClick={() => setStage(0)}
                  className="mt-2 min-h-[42px] px-5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-md text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer"
                >
                  <RotateCcw size={14} />
                  <span>{data.replayButtonText || 'အစမှပြန်ကြည့်မည်'}</span>
                </button>
              </motion.section>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Bottom Spacer */}
      <footer className="relative z-10 h-4 sm:h-6 pointer-events-none" />

      {/* Photo Lightbox Viewer */}
      <AnimatePresence>
        {lightboxSrc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxSrc(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close photo"
            >
              <X size={22} />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              src={lightboxSrc}
              alt="Memory photo preview"
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-[85dvh] rounded-2xl shadow-2xl object-contain border-4 border-white"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
