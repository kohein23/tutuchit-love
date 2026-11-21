import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Heart, Music, Sparkles, VolumeX } from 'lucide-react';
import { DearCrushSite } from './types';
import { DEAR_CRUSH_ASSETS, DEFAULT_DEAR_CRUSH_SITE } from './defaultData';
import { resolveDearCrushSite } from './dearCrushFirebase';
import { DearCrushMedia } from './components/DearCrushMedia';

type CrushStage = 'intro' | 'question' | 'accepted';

interface FloatingHeartItem {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  sway: string;
  color: string;
}

const HEART_COLORS = ['#fb7185', '#f43f5e', '#f9a8d4', '#fda4af', '#ec4899'];

function buildFloatingHearts(count: number): FloatingHeartItem[] {
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    left: `${(i * 19 + 4) % 94 + 2}%`,
    size: 13 + ((i * 7) % 16),
    duration: 9 + ((i * 3) % 7),
    delay: -((i * 1.4) % 11),
    opacity: 0.24 + ((i * 5) % 4) * 0.08,
    sway: `${(i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 8)}px`,
    color: HEART_COLORS[i % HEART_COLORS.length]
  }));
}

/** Lightweight Web Audio controller (pop, dodge boing, celebration chord, music-box loop) */
class CrushAudioEngine {
  private ctx: AudioContext | null = null;
  private loopTimer: number | null = null;
  private isPlaying = false;
  private step = 0;

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPop() {
    this.playTone(587.33, 0.12, 'sine', 0.09, 0);
    this.playTone(783.99, 0.16, 'triangle', 0.07, 0.06);
  }

  playDodge() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  playCelebration() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.42, 'triangle', 0.09, idx * 0.085);
    });
  }

  startMusic(onState?: (playing: boolean) => void) {
    if (this.isPlaying) return;
    this.ensureCtx();
    this.isPlaying = true;
    onState?.(true);

    // Sweet dreamy pentatonic music-box notes
    const melody = [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33];
    const playStep = () => {
      if (!this.isPlaying) return;
      const freq = melody[this.step % melody.length];
      this.playTone(freq, 0.55, 'sine', 0.035, 0);
      this.step += 1;
    };

    playStep();
    this.loopTimer = window.setInterval(playStep, 620);
  }

  stopMusic(onState?: (playing: boolean) => void) {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    onState?.(false);
  }
}

/** Small circular TuTuChit badge emblem at the top of the screen */
function TuTuChitBadge({ badgeLogoUrl }: { badgeLogoUrl?: string }) {
  if (badgeLogoUrl) {
    return (
      <div className="w-10 h-10 rounded-full bg-white shadow-md border-2 border-white overflow-hidden flex items-center justify-center">
        <DearCrushMedia
          src={badgeLogoUrl}
          fallbackSrc={DEAR_CRUSH_ASSETS.happyPanda}
          alt="TuTuChit"
          className="w-full h-full object-cover"
          emojiClassName="text-xl leading-none select-none"
        />
      </div>
    );
  }

  return (
    <div
      className="w-10 h-10 rounded-full bg-white shadow-[0_6px_18px_rgba(244,63,94,0.18)] border border-rose-100 flex items-center justify-center select-none"
      title="TuTuChit"
    >
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-100 via-pink-50 to-sky-100 flex flex-col items-center justify-center leading-none">
        <span className="text-[11px]">👩‍❤️‍👨</span>
        <span className="text-[6.5px] font-bold text-[#e11d48] tracking-tighter -mt-0.5">တူတူချစ်</span>
      </div>
    </div>
  );
}

export function DearCrushPublicPage() {
  const { siteId } = useParams<{ siteId?: string }>();
  const [site, setSite] = useState<DearCrushSite | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [stage, setStage] = useState<CrushStage>('intro');
  const [musicPlaying, setMusicPlaying] = useState(false);

  // Dodge state for the unclickable "No" button
  const [hasDodged, setHasDodged] = useState(false);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [noPos, setNoPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [tauntIndex, setTauntIndex] = useState(0);

  const noBtnRef = useRef<HTMLButtonElement | null>(null);
  const yesBtnRef = useRef<HTMLButtonElement | null>(null);
  const audioRef = useRef<CrushAudioEngine | null>(null);
  const lastDodgeTimeRef = useRef<number>(0);

  if (!audioRef.current) {
    audioRef.current = new CrushAudioEngine();
  }

  const hearts = useMemo(() => buildFloatingHearts(stage === 'accepted' ? 24 : 16), [stage]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setStage('intro');
    setHasDodged(false);
    setDodgeCount(0);
    setTauntIndex(0);

    resolveDearCrushSite(siteId).then(({ site: resolved, notFound: isMissing }) => {
      if (!active) return;
      setSite(resolved);
      setNotFound(isMissing);
      setLoading(false);
    });

    return () => {
      active = false;
      audioRef.current?.stopMusic();
    };
  }, [siteId]);

  const activeData = site || DEFAULT_DEAR_CRUSH_SITE;

  // Keep fixed No button inside safe bounds if viewport resizes / orientation changes
  useEffect(() => {
    if (!hasDodged) return;
    const clampToViewport = () => {
      const btnW = noBtnRef.current?.offsetWidth || 108;
      const btnH = noBtnRef.current?.offsetHeight || 46;
      const pad = 16;
      const maxX = Math.max(pad, window.innerWidth - btnW - pad);
      const maxY = Math.max(pad + 44, window.innerHeight - btnH - pad);
      setNoPos((prev) => ({
        x: Math.min(Math.max(pad, prev.x), maxX),
        y: Math.min(Math.max(pad + 44, prev.y), maxY)
      }));
    };
    window.addEventListener('resize', clampToViewport);
    return () => window.removeEventListener('resize', clampToViewport);
  }, [hasDodged]);

  const triggerDodge = useCallback(
    (e?: React.SyntheticEvent | Event) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }

      // Guard rapid multi-event bursts (e.g. pointerdown + click within 80ms)
      const now = Date.now();
      if (now - lastDodgeTimeRef.current < 90) return;
      lastDodgeTimeRef.current = now;

      audioRef.current?.playDodge();

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const btnW = noBtnRef.current?.offsetWidth || 108;
      const btnH = noBtnRef.current?.offsetHeight || 46;

      // Safe margin so button never clips offscreen on small phones, tablets, or PC
      const edgePadX = vw < 420 ? 16 : 28;
      const topSafe = 64;
      const bottomSafe = 24;

      const minX = edgePadX;
      const maxX = Math.max(minX + 10, vw - btnW - edgePadX);
      const minY = topSafe;
      const maxY = Math.max(minY + 10, vh - btnH - bottomSafe);

      // Avoid covering the Yes button or staying near the exact previous spot
      const yesRect = yesBtnRef.current?.getBoundingClientRect();
      const prevRect = noBtnRef.current?.getBoundingClientRect();

      let nextX = minX + Math.random() * (maxX - minX);
      let nextY = minY + Math.random() * (maxY - minY);

      for (let attempt = 0; attempt < 24; attempt++) {
        const candX = minX + Math.random() * (maxX - minX);
        const candY = minY + Math.random() * (maxY - minY);

        // Check overlap against expanded Yes button bounding box
        const hitsYes =
          yesRect &&
          candX + btnW > yesRect.left - 18 &&
          candX < yesRect.right + 18 &&
          candY + btnH > yesRect.top - 18 &&
          candY < yesRect.bottom + 18;

        // Ensure meaningful distance from previous location so cursor/finger can't catch it
        const curX = hasDodged ? noPos.x : prevRect?.left ?? candX;
        const curY = hasDodged ? noPos.y : prevRect?.top ?? candY;
        const dist = Math.hypot(candX - curX, candY - curY);
        const minJump = vw < 500 ? 85 : 140;

        if (!hitsYes && dist >= minJump) {
          nextX = candX;
          nextY = candY;
          break;
        }
      }

      setNoPos({ x: Math.round(nextX), y: Math.round(nextY) });
      setHasDodged(true);
      setDodgeCount((c) => c + 1);
      setTauntIndex((prev) => {
        const total = activeData.tauntMessages?.length || 1;
        if (!hasDodged) return 0; // First dodge always shows the #1 taunt ("မနှိပ်ရဘူးလေ")
        return (prev + 1) % total;
      });
    },
    [activeData.tauntMessages, hasDodged, noPos.x, noPos.y]
  );

  const handleGoToQuestion = () => {
    audioRef.current?.playPop();
    if (activeData.musicEnabled !== false && !musicPlaying) {
      audioRef.current?.startMusic(setMusicPlaying);
    }
    setStage('question');
  };

  const handleAcceptYes = () => {
    audioRef.current?.playCelebration();
    setHasDodged(false);
    setStage('accepted');

    confetti({
      particleCount: 110,
      spread: 85,
      origin: { y: 0.56 },
      colors: ['#ff1f6d', '#fb7185', '#f472b6', '#fde047', '#ffffff']
    });

    window.setTimeout(() => {
      confetti({
        particleCount: 70,
        angle: 60,
        spread: 60,
        origin: { x: 0.1, y: 0.7 },
        colors: ['#ff1f6d', '#fda4af', '#fef08a']
      });
      confetti({
        particleCount: 70,
        angle: 120,
        spread: 60,
        origin: { x: 0.9, y: 0.7 },
        colors: ['#ff1f6d', '#fda4af', '#fef08a']
      });
    }, 320);
  };

  const toggleMusic = () => {
    if (musicPlaying) {
      audioRef.current?.stopMusic(setMusicPlaying);
    } else {
      audioRef.current?.startMusic(setMusicPlaying);
    }
  };

  const currentTaunt =
    (activeData.tauntMessages && activeData.tauntMessages[tauntIndex]) || 'မနှိပ်ရဘူးလေ';

  const yesScale = Math.min(1.34, 1 + dodgeCount * 0.045);

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden overflow-y-auto bg-[radial-gradient(circle_at_50%_20%,#fff7f9_0%,#ffe6ee_55%,#ffd8e5_100%)] flex flex-col items-center justify-between px-4 py-5 sm:py-8 font-myanmar select-none">
      {/* Floating Rising Pink Hearts Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {hearts.map((h) => (
          <span
            key={h.id}
            aria-hidden="true"
            className="animate-heart-float absolute bottom-[-40px] leading-none"
            style={
              {
                left: h.left,
                fontSize: `${h.size}px`,
                color: h.color,
                '--heart-duration': `${h.duration}s`,
                '--heart-delay': `${h.delay}s`,
                '--heart-opacity': `${h.opacity}`,
                '--heart-sway': h.sway
              } as React.CSSProperties
            }
          >
            ♥
          </span>
        ))}
      </div>

      {/* Top Row: Centered Brand Emblem & Subtle Top-Right Music Pill */}
      <header className="relative z-20 w-full max-w-4xl flex items-center justify-center min-h-[44px]">
        {activeData.showBrandBadge !== false && (
          <TuTuChitBadge badgeLogoUrl={activeData.badgeLogoUrl} />
        )}

        {!loading && !notFound && activeData.musicEnabled !== false && (
          <button
            type="button"
            onClick={toggleMusic}
            className="absolute right-0 top-1/2 -translate-y-1/2 min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/85 hover:bg-white border border-rose-200/80 text-[#e11d48] text-xs font-bold flex items-center gap-1.5 shadow-sm backdrop-blur-md transition-all active:scale-95 cursor-pointer"
            aria-label={musicPlaying ? 'Turn music off' : 'Turn music on'}
          >
            {musicPlaying ? (
              <>
                <Music size={13} className="animate-pulse" />
                <span className="hidden xs:inline sm:inline">Music ♪</span>
              </>
            ) : (
              <>
                <VolumeX size={13} className="text-rose-400" />
                <span className="hidden xs:inline sm:inline">Music Off</span>
              </>
            )}
          </button>
        )}
      </header>

      {/* Main Centered Content Area */}
      <main className="relative z-10 flex-1 w-full flex items-center justify-center py-6">
        {loading ? (
          <div className="w-full max-w-[360px] rounded-[28px] bg-white p-8 shadow-[0_22px_60px_rgba(244,63,94,0.14)] border border-rose-100 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full border-4 border-rose-200 border-t-[#ff1f6d] animate-spin" />
            <p className="text-sm font-semibold text-rose-500 animate-pulse">
              ခဏလေး စောင့်ပေးပါနော် 💖
            </p>
          </div>
        ) : notFound ? (
          <div className="w-full max-w-[375px] rounded-[28px] bg-white p-7 sm:p-9 shadow-[0_22px_60px_rgba(244,63,94,0.16)] border border-rose-100 text-center space-y-4">
            <div className="w-20 h-20 mx-auto rounded-2xl overflow-hidden bg-rose-50 flex items-center justify-center">
              <Heart size={36} className="text-rose-400 fill-rose-200 animate-pulse" />
            </div>
            <h1 className="text-xl font-bold text-stone-800">စာမျက်နှာ ရှာမတွေ့ပါ 🥺</h1>
            <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
              လိပ်စာ မှားယွင်းနေခြင်း သို့မဟုတ် ဤ Link ကို မဖန်တီးရသေးခြင်း ဖြစ်နိုင်ပါသည်။
            </p>
            <div className="pt-2 flex flex-col gap-2.5">
              <Link
                to="/dearcrush/default"
                className="w-full py-3 rounded-full bg-gradient-to-r from-[#ff1f6d] to-[#f43f5e] text-white text-sm font-bold shadow-md hover:opacity-95 transition-opacity"
              >
                Demo စမ်းကြည့်မည် ❤️
              </Link>
              <Link
                to="/cms"
                className="w-full py-2.5 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 transition-colors"
              >
                CMS စီမံခန့်ခွဲမှုသို့ သွားမည်
              </Link>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {/* SCREEN 1: INTRO CARD */}
            {stage === 'intro' && (
              <motion.section
                key="intro"
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[380px] sm:max-w-[420px] rounded-[28px] bg-white shadow-[0_24px_65px_rgba(244,63,94,0.14),0_6px_20px_rgba(0,0,0,0.04)] border border-white px-6 py-9 sm:px-10 sm:py-11 text-center flex flex-col items-center space-y-6"
              >
                <motion.div
                  animate={{ y: [0, -7, 0], rotate: [0, 1.5, -1.5, 0] }}
                  transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
                  className="w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center overflow-hidden rounded-2xl bg-white"
                >
                  <DearCrushMedia
                    src={activeData.introImage}
                    fallbackSrc={DEFAULT_DEAR_CRUSH_SITE.introImage}
                    alt="Intro Sticker"
                    blendDefaultWhite
                    emojiClassName="text-7xl sm:text-8xl leading-none select-none"
                  />
                </motion.div>

                <h1 className="text-[20px] sm:text-[23px] font-extrabold text-[#e11d48] leading-[1.6] whitespace-pre-line break-words">
                  {activeData.introTitle}
                </h1>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleGoToQuestion}
                  className="px-7 sm:px-8 py-3.5 min-h-[48px] rounded-full bg-gradient-to-r from-[#ff1f6d] to-[#f43f5e] text-white font-bold text-sm sm:text-base shadow-[0_12px_28px_rgba(255,31,109,0.34)] hover:shadow-[0_14px_32px_rgba(255,31,109,0.45)] transition-shadow cursor-pointer"
                >
                  {activeData.introCta}
                </motion.button>
              </motion.section>
            )}

            {/* SCREEN 2: CONFESSION QUESTION WITH UNCLICKABLE DODGING "NO" */}
            {stage === 'question' && (
              <motion.section
                key="question"
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[385px] sm:max-w-[435px] rounded-[28px] bg-white shadow-[0_24px_65px_rgba(244,63,94,0.14),0_6px_20px_rgba(0,0,0,0.04)] border border-white px-6 py-8 sm:px-10 sm:py-10 text-center flex flex-col items-center space-y-5 relative"
              >
                {/* Playful Bright Pink Taunt Pill shown when dodging */}
                <AnimatePresence mode="wait">
                  {hasDodged && (
                    <motion.div
                      key={`${dodgeCount}-${currentTaunt}`}
                      initial={{ opacity: 0, y: -10, scale: 0.84 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.88 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                      className="px-5 py-2 rounded-full bg-gradient-to-r from-[#ff1f6d] to-[#f43f5e] text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_rgba(255,31,109,0.34)]"
                    >
                      {currentTaunt}
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.div
                  animate={{ y: [0, -5, 0], rotate: [-1.5, 1.5, -1.5] }}
                  transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
                  className="w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center overflow-hidden rounded-2xl bg-white"
                >
                  <DearCrushMedia
                    src={activeData.questionImage}
                    fallbackSrc={DEFAULT_DEAR_CRUSH_SITE.questionImage}
                    alt="Question Sticker"
                    blendDefaultWhite
                    emojiClassName="text-7xl sm:text-8xl leading-none select-none"
                  />
                </motion.div>

                <div className="space-y-3">
                  <h2 className="text-[25px] sm:text-[30px] font-extrabold text-[#e11d48] leading-snug break-words">
                    {activeData.questionTitle}
                  </h2>
                  <p className="text-[13.5px] sm:text-[15px] font-medium text-[#e11d48]/90 leading-[1.75] whitespace-pre-line break-words px-1">
                    {activeData.questionBody}
                  </p>
                </div>

                {/* Button Pair Row */}
                <div className="pt-2 flex items-center justify-center gap-4 min-h-[60px] w-full">
                  <motion.button
                    ref={yesBtnRef}
                    type="button"
                    animate={{ scale: yesScale }}
                    whileHover={{ scale: yesScale * 1.05 }}
                    whileTap={{ scale: yesScale * 0.94 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                    onClick={handleAcceptYes}
                    className="min-w-[106px] sm:min-w-[116px] min-h-[46px] px-7 py-2.5 rounded-full bg-gradient-to-r from-[#ff1f6d] to-[#f43f5e] text-white font-bold text-sm sm:text-base shadow-[0_10px_24px_rgba(255,31,109,0.36)] hover:shadow-[0_14px_28px_rgba(255,31,109,0.48)] cursor-pointer z-20"
                  >
                    {activeData.yesLabel || 'Yes'}
                  </motion.button>

                  {!hasDodged ? (
                    <button
                      ref={noBtnRef}
                      type="button"
                      tabIndex={-1}
                      aria-disabled="true"
                      onPointerEnter={(e) => {
                        if (e.pointerType !== 'touch') triggerDodge(e);
                      }}
                      onPointerDown={triggerDodge}
                      onTouchStart={triggerDodge}
                      onFocus={triggerDodge}
                      onClick={triggerDodge}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') triggerDodge(e);
                      }}
                      className="min-w-[106px] sm:min-w-[116px] min-h-[46px] px-7 py-2.5 rounded-full bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#334155] font-bold text-sm sm:text-base shadow-[0_6px_16px_rgba(15,23,42,0.08)] cursor-pointer select-none touch-none"
                    >
                      {activeData.noLabel || 'No'}
                    </button>
                  ) : (
                    /* Ghost spacer keeps card centered smoothly once No launches away */
                    <span className="min-w-[106px] sm:min-w-[116px] min-h-[46px] invisible pointer-events-none" />
                  )}
                </div>
              </motion.section>
            )}

            {/* SCREEN 3: CELEBRATION ON "YES" */}
            {stage === 'accepted' && (
              <motion.section
                key="accepted"
                initial={{ opacity: 0, scale: 0.88, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                className="w-full max-w-[385px] sm:max-w-[435px] rounded-[28px] bg-white shadow-[0_24px_65px_rgba(244,63,94,0.16),0_6px_20px_rgba(0,0,0,0.04)] border border-white px-6 py-9 sm:px-10 sm:py-11 text-center flex flex-col items-center space-y-5 relative overflow-hidden"
              >
                <motion.div
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1, y: [0, -6, 0] }}
                  transition={{
                    scale: { type: 'spring', stiffness: 320, damping: 16 },
                    y: { repeat: Infinity, duration: 3.2, ease: 'easeInOut' }
                  }}
                  className="w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center overflow-hidden rounded-2xl bg-white"
                >
                  <DearCrushMedia
                    src={activeData.successImage}
                    fallbackSrc={DEFAULT_DEAR_CRUSH_SITE.successImage}
                    alt="Celebration Sticker"
                    blendDefaultWhite
                    emojiClassName="text-7xl sm:text-8xl leading-none select-none"
                  />
                </motion.div>

                <div className="space-y-1.5">
                  <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#e11d48] leading-snug break-words">
                    {activeData.successTitle}
                  </h2>
                  <motion.div
                    animate={{ rotate: [-8, 8, -8], scale: [1, 1.18, 1] }}
                    transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
                    className="text-2xl inline-block"
                  >
                    🎉
                  </motion.div>
                </div>

                <p className="text-[14px] sm:text-[15.5px] font-semibold text-[#e11d48] leading-[1.85] whitespace-pre-line break-words">
                  {activeData.successBody}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    confetti({
                      particleCount: 80,
                      spread: 75,
                      origin: { y: 0.6 },
                      colors: ['#ff1f6d', '#fb7185', '#fde047', '#ffffff']
                    });
                    audioRef.current?.playCelebration();
                  }}
                  className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 hover:bg-rose-100 text-[#e11d48] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Sparkles size={14} />
                  <span>ပျော်ရွှင်မှုတွေ ထပ်ဖြန့်မယ် 💖</span>
                </button>
              </motion.section>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Fixed Running-Away "No" Button Layer across Phone / Tablet / PC viewports */}
      {stage === 'question' && hasDodged && (
        <motion.button
          ref={noBtnRef}
          type="button"
          tabIndex={-1}
          aria-disabled="true"
          initial={{ left: noPos.x, top: noPos.y, scale: 0.9 }}
          animate={{ left: noPos.x, top: noPos.y, scale: 1 }}
          transition={{ type: 'spring', stiffness: 520, damping: 24, mass: 0.65 }}
          onPointerEnter={(e) => {
            if (e.pointerType !== 'touch') triggerDodge(e);
          }}
          onPointerDown={triggerDodge}
          onTouchStart={triggerDodge}
          onFocus={triggerDodge}
          onClick={triggerDodge}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') triggerDodge(e);
          }}
          style={{ position: 'fixed', zIndex: 60 }}
          className="min-w-[106px] sm:min-w-[116px] min-h-[46px] px-7 py-2.5 rounded-full bg-[#e2e8f0] text-[#334155] font-bold text-sm sm:text-base shadow-[0_12px_28px_rgba(15,23,42,0.16)] border border-white/80 cursor-pointer select-none touch-none"
        >
          {activeData.noLabel || 'No'}
        </motion.button>
      )}

      {/* Subtle Footer Spacer so card stays visually centered */}
      <footer className="h-4 sm:h-6 pointer-events-none" />
    </div>
  );
}
