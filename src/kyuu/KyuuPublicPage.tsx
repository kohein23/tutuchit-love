import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Volume2, VolumeX, Check, Sparkles, Wand2, Heart } from 'lucide-react';
import { CoupleProject, KyuuPunchSoundId } from './types';
import { KYUU_DEFAULT_ASSETS } from './defaultAssets';
import { defaultKyuuProject } from './defaultData';
import { resolveKyuuProject } from './kyuuFirebase';
import { SmartMedia } from './components/SmartMedia';
import { KyuuMusicPlayer } from './components/KyuuMusicPlayer';
import {
  PUNCH_SOUND_OPTIONS,
  preloadPunchSounds,
  playPunchSound,
  playHarpChime,
  playPaperRustleAndChime,
  playTypewriterTick,
  setKyuuSfxMuted,
  getKyuuSfxMuted
} from './soundFx';

type KyuuStage =
  | 'home'
  | 'messed-up'
  | 'hit-reset'
  | 'pinky-promise'
  | 'pull-promise'
  | 'apology-letter'
  | 'still-us';

const STAGE_ORDER: KyuuStage[] = [
  'home',
  'messed-up',
  'hit-reset',
  'pinky-promise',
  'pull-promise',
  'apology-letter',
  'still-us'
];

const FLOATING_ACCENTS = [
  { emoji: '💖', top: '6%', left: '4%', duration: 5.2, delay: 0 },
  { emoji: '✨', top: '34%', right: '5%', duration: 4.4, delay: 0.6 },
  { emoji: '🌸', bottom: '12%', left: '5%', duration: 6.1, delay: 1.1 },
  { emoji: '💕', bottom: '8%', right: '5%', duration: 5.5, delay: 0.4 },
  { emoji: '🍓', top: '38%', left: '6%', duration: 4.9, delay: 1.4 },
  { emoji: '🌷', bottom: '32%', right: '7%', duration: 5.8, delay: 0.9 }
];

interface FloatingOuch {
  id: number;
  text: string;
  x: number;
  y: number;
  rotate: number;
}

const SubtitlePill: React.FC<{ text: string }> = ({ text }) => {
  const isLong = text.trim().length > 20;
  return (
    <div className="flex justify-center mb-2.5">
      <span
        className={`inline-block max-w-full px-3.5 py-1 rounded-full bg-gradient-to-r from-[#ffe4ec] to-[#fecdd3] text-[#e11d48] font-bold tracking-wide text-center leading-snug line-clamp-2 shadow-2xs ${
          isLong ? 'text-[11px] sm:text-xs' : 'text-xs'
        }`}
      >
        {text}
      </span>
    </div>
  );
};

interface CandyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'rose' | 'emerald';
  compact?: boolean;
  children: React.ReactNode;
}

const CandyButton: React.FC<CandyButtonProps> = ({
  variant = 'rose',
  compact = false,
  children,
  className = '',
  ...rest
}) => {
  const textContent = typeof children === 'string' ? children : '';
  const isLong = textContent.length > 18;

  const palette =
    variant === 'emerald'
      ? 'from-[#10b981] via-[#059669] to-[#047857] shadow-[0_4px_0_#047857,0_10px_20px_rgba(5,150,105,0.24)]'
      : 'from-[#ff477e] via-[#f43f5e] to-[#e11d48] shadow-[0_4px_0_#be123c,0_10px_20px_rgba(244,63,94,0.28)]';

  return (
    <button
      {...rest}
      className={`group relative overflow-hidden w-full rounded-full bg-gradient-to-b ${palette} text-white font-bold tracking-wide transition-all duration-150 hover:brightness-105 active:translate-y-[3px] active:shadow-none flex items-center justify-center text-center leading-tight cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
        compact ? 'py-2.5 px-3 text-[11.5px] sm:text-xs min-h-[44px]' : isLong ? 'py-3 px-5 text-[13px] sm:text-sm' : 'py-3 px-5 text-sm'
      } ${className}`}
    >
      {/* Top white gloss highlight pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[3px] left-5 right-5 h-2 rounded-full bg-white/30 blur-[0.5px]"
      />
      {/* Hover shine sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg]"
      />
      <span className="relative z-10 flex items-center justify-center gap-1.5 line-clamp-2">{children}</span>
    </button>
  );
};

export const KyuuPublicPage: React.FC = () => {
  const { siteId } = useParams<{ siteId?: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<CoupleProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [stage, setStage] = useState<KyuuStage>('home');

  // HitReset state
  const [hitCount, setHitCount] = useState(0);
  const [isPunchJelly, setIsPunchJelly] = useState(false);
  const [isMuted, setIsMuted] = useState(() => getKyuuSfxMuted());
  const [selectedPunchSound, setSelectedPunchSound] = useState<KyuuPunchSoundId>('khwat');
  const [ouches, setOuches] = useState<FloatingOuch[]>([]);
  const ouchCounterRef = useRef(0);

  // PinkyPromise state
  const [pinkyLocked, setPinkyLocked] = useState(false);
  const [pinkySparkles, setPinkySparkles] = useState(false);

  // PullPromise state
  const [currentPromise, setCurrentPromise] = useState<string | null>(null);
  const [usedPromiseIndices, setUsedPromiseIndices] = useState<number[]>([]);
  const [promiseSparkles, setPromiseSparkles] = useState(false);
  const [isKeeping, setIsKeeping] = useState(false);

  // ApologyLetter typewriter state
  const [typedIndex, setTypedIndex] = useState(0);
  const [typingDone, setTypingDone] = useState(false);
  const nonWsCountRef = useRef(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setStage('home');

    resolveKyuuProject(siteId)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setNotFound(true);
          setProject(null);
        } else {
          setProject(res);
          setSelectedPunchSound(res.hitReset?.punchSound || 'khwat');
          if (res.shareMeta?.title) {
            document.title = res.shareMeta.title;
          }
        }
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [siteId]);

  useEffect(() => {
    preloadPunchSounds();
  }, []);

  useEffect(() => {
    if (stage !== 'apology-letter' || !project) return;
    const fullText = project.apologyLetter.letterBody || '';
    setTypedIndex(0);
    setTypingDone(false);
    nonWsCountRef.current = 0;

    if (!fullText) {
      setTypingDone(true);
      return;
    }

    let timeoutId: number;
    let currentIdx = 0;

    const step = () => {
      if (currentIdx >= fullText.length) {
        setTypingDone(true);
        return;
      }

      const char = fullText[currentIdx];
      currentIdx += 1;
      setTypedIndex(currentIdx);

      if (!/\s/.test(char)) {
        nonWsCountRef.current += 1;
        if (nonWsCountRef.current % 3 === 1) {
          playTypewriterTick();
        }
      }

      let delay = 38;
      if (char === '\n') delay = 220;
      else if (/[.!?။၊,…]/.test(char)) delay = 175;

      timeoutId = window.setTimeout(step, delay);
    };

    timeoutId = window.setTimeout(step, 260);
    return () => window.clearTimeout(timeoutId);
  }, [stage, project]);

  const activeData = project || defaultKyuuProject;

  const goBackStage = () => {
    const idx = STAGE_ORDER.indexOf(stage);
    if (idx > 0) {
      setStage(STAGE_ORDER[idx - 1]);
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    setKyuuSfxMuted(next);
  };

  const handlePunchTap = () => {
    const nextCount = hitCount + 1;
    setHitCount(nextCount);
    setIsPunchJelly(false);
    window.requestAnimationFrame(() => setIsPunchJelly(true));
    playPunchSound(nextCount, selectedPunchSound);

    const phrases = activeData.hitReset.ouchPhrases?.length
      ? activeData.hitReset.ouchPhrases
      : defaultKyuuProject.hitReset.ouchPhrases;
    const phrase = phrases[Math.floor(Math.random() * phrases.length)];
    const angle = Math.random() * Math.PI * 2;
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 380;
    const radius = (isNarrow ? 46 : 62) + Math.random() * (isNarrow ? 28 : 42);
    const newId = ++ouchCounterRef.current;

    const item: FloatingOuch = {
      id: newId,
      text: phrase,
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius - 14,
      rotate: (Math.random() - 0.5) * 18
    };

    setOuches((prev) => [...prev.slice(-5), item]);
    window.setTimeout(() => {
      setOuches((prev) => prev.filter((o) => o.id !== newId));
    }, 950);
  };

  const handlePinkyTap = () => {
    if (pinkyLocked) return;
    playHarpChime();
    setPinkySparkles(true);
    setPinkyLocked(true);
    window.setTimeout(() => setPinkySparkles(false), 1100);
  };

  const drawRandomPromise = () => {
    const list = activeData.pullPromise.promises?.length
      ? activeData.pullPromise.promises
      : defaultKyuuProject.pullPromise.promises;

    let poolIndices = list.map((_, idx) => idx).filter((idx) => !usedPromiseIndices.includes(idx));
    let resetUsed = false;
    if (poolIndices.length === 0) {
      poolIndices = list.map((_, idx) => idx);
      resetUsed = true;
    }

    const pickedIdx = poolIndices[Math.floor(Math.random() * poolIndices.length)];
    setCurrentPromise(list[pickedIdx]);
    setUsedPromiseIndices(resetUsed ? [pickedIdx] : [...usedPromiseIndices, pickedIdx]);

    playPaperRustleAndChime();
    setPromiseSparkles(true);
    window.setTimeout(() => setPromiseSparkles(false), 850);
  };

  const handleKeepPromise = () => {
    if (!currentPromise) {
      drawRandomPromise();
      return;
    }
    if (isKeeping) return;
    setIsKeeping(true);
    playHarpChime();
    window.setTimeout(() => {
      setIsKeeping(false);
      setStage('apology-letter');
    }, 600);
  };

  const handleLetterClick = () => {
    if (!typingDone) {
      setTypedIndex((activeData.apologyLetter.letterBody || '').length);
      setTypingDone(true);
    }
  };

  const handleRestart = () => {
    setHitCount(0);
    setPinkyLocked(false);
    setCurrentPromise(null);
    setUsedPromiseIndices([]);
    setIsKeeping(false);
    setStage('home');
  };

  const visibleLetterText = useMemo(() => {
    return (activeData.apologyLetter.letterBody || '').slice(0, typedIndex);
  }, [activeData.apologyLetter.letterBody, typedIndex]);

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden overflow-y-auto bg-[radial-gradient(circle_at_15%_20%,#ffd8e6_0%,transparent_42%),radial-gradient(circle_at_85%_82%,#ffe0ec_0%,transparent_46%),linear-gradient(135deg,#fff6f8_0%,#fff0e8_50%,#fff5f9_100%)] flex items-center justify-center px-4 py-10 sm:py-12 font-sans text-stone-800 select-none">
      {/* 3 Blurred Pulsing Ambient Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-pink-300/35 blur-3xl animate-pulse" />
        <div
          className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-rose-200/35 blur-3xl animate-pulse"
          style={{ animationDelay: '1.2s' }}
        />
        <div
          className="absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-amber-100/50 blur-3xl animate-pulse"
          style={{ animationDelay: '2.1s' }}
        />
      </div>

      {/* 6 Floating Emoji Accents */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {FLOATING_ACCENTS.map((item, i) => (
          <motion.span
            key={i}
            initial={{ y: 0, opacity: 0.75 }}
            animate={{ y: [-7, 9, -7], rotate: [-5, 5, -5] }}
            transition={{
              repeat: Infinity,
              duration: item.duration,
              delay: item.delay,
              ease: 'easeInOut'
            }}
            style={{
              position: 'absolute',
              top: item.top,
              bottom: item.bottom,
              left: item.left,
              right: item.right
            }}
            className="text-xl sm:text-2xl opacity-75 drop-shadow-xs"
          >
            {item.emoji}
          </motion.span>
        ))}
      </div>

      {/* Top-Right Music Pill */}
      {!loading && !notFound && (
        <KyuuMusicPlayer
          musicUrl={activeData.musicUrl}
          musicEnabled={activeData.musicEnabled}
        />
      )}

      {/* Loading Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-pink-100/70 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div className="w-full max-w-xs bg-white/95 rounded-[32px] p-6 shadow-xl border border-rose-100 text-center space-y-4">
              <div className="w-24 h-24 mx-auto rounded-2xl overflow-hidden bg-rose-50/70 p-2 animate-gentle-float">
                <img
                  src={KYUU_DEFAULT_ASSETS.poutyBear}
                  alt="Loading Bear"
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-rose-700">
                  ခဏလေး စောင့်ပေးပါနော် ✨
                </h2>
                <p className="text-xs text-rose-500 font-medium">
                  ရင်ဖွင့်စကားလေးတွေကို ပြင်ဆင်နေပါတယ်
                </p>
              </div>
              <div className="w-full h-2 rounded-full bg-rose-100 overflow-hidden">
                <div className="w-2/5 h-full rounded-full bg-gradient-to-r from-pink-400 via-rose-500 to-pink-400 animate-loading-slide" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Not Found State */}
      {!loading && notFound && (
        <div className="relative z-10 w-full max-w-[360px] rounded-[32px] bg-gradient-to-b from-[#ffffff] via-[#fff5f8] to-[#ffedf2] shadow-[0_20px_50px_rgba(244,63,94,0.14),0_4px_16px_rgba(0,0,0,0.04)] border border-stone-200/50 p-7 text-center space-y-4">
          <div className="w-24 h-24 mx-auto rounded-2xl overflow-hidden bg-rose-50 p-2">
            <img
              src={KYUU_DEFAULT_ASSETS.sadCat}
              alt="Not found"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
          <h2 className="font-serif-title text-xl font-bold text-stone-900">
            စာမျက်နှာ ရှာမတွေ့ပါ 🥺
          </h2>
          <p className="text-xs text-stone-500 leading-relaxed">
            လိပ်စာ မှားယွင်းနေခြင်း သို့မဟုတ် ဤ Link ကို မဖန်တီးရသေးခြင်း ဖြစ်နိုင်ပါတယ်။
          </p>
          <div className="pt-2 space-y-2.5">
            <CandyButton onClick={() => navigate('/kyuu/default')}>
              Demo စမ်းကြည့်မည် ✨
            </CandyButton>
            <button
              type="button"
              onClick={() => navigate('/cms')}
              className="w-full py-2.5 rounded-full text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors"
            >
              CMS စီမံခန့်ခွဲမှုသို့ သွားမည်
            </button>
          </div>
        </div>
      )}

      {/* Main Interactive Card */}
      {!loading && !notFound && (
        <div className="relative z-10 w-full max-w-[375px] sm:max-w-[420px] pt-10 sm:pt-6">
          {/* Translucent pink striped washi tape */}
          <div
            aria-hidden="true"
            className="kyuu-washi-tape mx-auto w-24 h-5 -mb-2.5 relative z-20 rounded-[2px] shadow-xs rotate-[-1deg] opacity-95 border border-white/40"
          />

          <div className="relative rounded-[28px] sm:rounded-[32px] bg-gradient-to-b from-[#ffffff] via-[#fff9fb] to-[#fff4f7] shadow-[0_20px_50px_rgba(244,63,94,0.14),0_4px_16px_rgba(0,0,0,0.04)] border border-stone-200/50 px-5 sm:px-7 pt-5 pb-6 overflow-hidden">
            {/* Dedicated Card Header Row (Never overlaps subtitle or title) */}
            {stage !== 'home' && (
              <div className="min-h-[40px] flex items-center justify-between mb-1">
                <button
                  type="button"
                  onClick={goBackStage}
                  aria-label="Back"
                  className="w-10 h-10 rounded-full bg-rose-50/80 border border-rose-200/70 text-rose-500 flex items-center justify-center shadow-2xs hover:bg-rose-100 active:scale-90 transition-all cursor-pointer"
                >
                  <ArrowLeft size={16} />
                </button>

                {stage === 'hit-reset' ? (
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute sounds' : 'Mute sounds'}
                    className="w-10 h-10 rounded-full bg-rose-50/80 border border-rose-200/70 text-rose-500 flex items-center justify-center shadow-2xs hover:bg-rose-100 active:scale-90 transition-all cursor-pointer"
                  >
                    {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                ) : (
                  <span className="w-10" />
                )}
              </div>
            )}

            <AnimatePresence mode="wait">
              {/* STAGE 1: HOME */}
              {stage === 'home' && (
                <motion.div
                  key="home"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="text-center space-y-3.5 pt-2"
                >
                  <SubtitlePill text={activeData.home.subtitle} />

                  <h1 className="font-serif-title text-[22px] sm:text-2xl font-bold text-stone-900 leading-snug text-balance">
                    {activeData.home.title}
                  </h1>

                  <div className="w-36 h-36 mx-auto rounded-2xl overflow-hidden bg-rose-50/70 p-1.5 shadow-sm border border-rose-100 animate-gentle-float">
                    <SmartMedia
                      src={activeData.home.mediaUrl}
                      fallbackSrc={KYUU_DEFAULT_ASSETS.poutyBear}
                      alt="Pouty bear"
                      className="w-full h-full object-cover rounded-xl"
                    />
                  </div>

                  <div className="space-y-1 text-[13px] text-stone-600 leading-relaxed px-1 pt-1">
                    {activeData.home.line1 && <p>{activeData.home.line1}</p>}
                    {activeData.home.line2 && <p>{activeData.home.line2}</p>}
                    {activeData.home.line3 && (
                      <p className="text-stone-700 font-medium">{activeData.home.line3}</p>
                    )}
                  </div>

                  <div className="pt-2">
                    <CandyButton
                      onClick={() => {
                        window.dispatchEvent(new Event('kyuu-play-music'));
                        setStage('messed-up');
                      }}
                    >
                      {activeData.home.buttonText}
                    </CandyButton>
                  </div>
                </motion.div>
              )}

              {/* STAGE 2: MESSED UP */}
              {stage === 'messed-up' && (
                <motion.div
                  key="messed-up"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="text-center space-y-3.5"
                >
                  <SubtitlePill text={activeData.messedUp.subtitle} />

                  <h2 className="font-serif-title text-[22px] sm:text-2xl font-bold text-stone-900 leading-snug">
                    {activeData.messedUp.title}
                  </h2>

                  <div className="w-36 h-36 mx-auto rounded-2xl overflow-hidden bg-stone-900/5 shadow-md border border-rose-100">
                    <SmartMedia
                      src={activeData.messedUp.mediaUrl}
                      fallbackSrc={KYUU_DEFAULT_ASSETS.sadCat}
                      alt="Apologetic cat"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-2 text-[13px] text-stone-700 leading-relaxed px-2 pt-1">
                    {(activeData.messedUp.bodyParagraphs || []).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  {activeData.messedUp.rewindingNote && (
                    <p className="italic text-rose-500 text-[11.5px] leading-relaxed px-2">
                      {activeData.messedUp.rewindingNote}
                    </p>
                  )}

                  <div className="pt-1">
                    <CandyButton onClick={() => setStage('hit-reset')}>
                      {activeData.messedUp.buttonText}
                    </CandyButton>
                  </div>
                </motion.div>
              )}

              {/* STAGE 3: HIT RESET */}
              {stage === 'hit-reset' && (
                <motion.div
                  key="hit-reset"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="text-center space-y-3.5"
                >
                  <SubtitlePill text={activeData.hitReset.subtitle} />

                  <h2 className="font-serif-title text-[21px] sm:text-2xl font-bold text-stone-900 leading-snug">
                    {activeData.hitReset.title}
                  </h2>

                  <p className="text-xs text-stone-500 leading-relaxed">
                    {activeData.hitReset.description}
                  </p>

                  {/* Interactive Orange-Peach 3D Punch Target */}
                  <div className="relative py-2 flex flex-col items-center justify-center">
                    {/* Floating radial ouch phrases */}
                    <AnimatePresence>
                      {ouches.map((o) => (
                        <motion.span
                          key={o.id}
                          initial={{ opacity: 0, scale: 0.6, x: 0, y: 0 }}
                          animate={{ opacity: 1, scale: 1, x: o.x, y: o.y, rotate: o.rotate }}
                          exit={{ opacity: 0, scale: 0.85, y: o.y - 24 }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                          className="pointer-events-none absolute z-30 px-3 py-1 rounded-full bg-white text-rose-600 text-xs font-bold shadow-md border border-rose-200 whitespace-nowrap"
                        >
                          {o.text}
                        </motion.span>
                      ))}
                    </AnimatePresence>

                    <button
                      type="button"
                      onClick={handlePunchTap}
                      onAnimationEnd={() => setIsPunchJelly(false)}
                      className={`relative w-36 h-36 rounded-full bg-gradient-to-b from-[#ffecd2] via-[#fcb69f] to-[#ff9a76] shadow-[0_6px_0_#ea580c,0_14px_26px_rgba(249,115,22,0.28)] border-2 border-white flex items-center justify-center cursor-pointer active:translate-y-1.5 active:shadow-[0_2px_0_#ea580c] transition-all ${
                        isPunchJelly ? 'animate-cute-jelly' : ''
                      }`}
                    >
                      {/* Top soft gloss highlight */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-2 left-8 right-8 h-5 rounded-full bg-white/35 blur-[1px]"
                      />
                      {activeData.hitReset.targetImageUrl ? (
                        <div className="w-28 h-28 rounded-full overflow-hidden">
                          <SmartMedia
                            src={activeData.hitReset.targetImageUrl}
                            fallbackSrc={KYUU_DEFAULT_ASSETS.punchTarget}
                            alt="Playful punch target"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="relative flex items-center justify-center">
                          <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-xs">
                            <polygon
                              points="60,4 73,32 104,22 89,49 116,64 87,77 99,106 69,92 56,118 44,90 15,102 29,74 3,59 31,45 19,16 49,30"
                              fill="#fda4af"
                              stroke="#881337"
                              strokeWidth="3.5"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span className="absolute text-3xl">✊</span>
                        </div>
                      )}
                    </button>

                    {/* Live Spring Counter */}
                    <motion.div
                      key={hitCount}
                      initial={{ scale: 1.25 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                      className="mt-4 inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-rose-50 border border-rose-200/80 text-rose-700 font-bold text-xs tabular-nums shadow-2xs"
                    >
                      <span>💥 × {hitCount}</span>
                    </motion.div>
                  </div>

                  {/* Punch Sound Effect Selector (6 presets) */}
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] font-semibold text-stone-500">
                      ထိုးမည့်အသံ ရွေးချယ်ရန် (နှိပ်ပြီး နားထောင်နိုင်ပါတယ်)
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {PUNCH_SOUND_OPTIONS.map((opt) => {
                        const isSelected = selectedPunchSound === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setSelectedPunchSound(opt.id);
                              if (isMuted) {
                                setIsMuted(false);
                                setKyuuSfxMuted(false);
                              }
                              setIsPunchJelly(false);
                              window.requestAnimationFrame(() => setIsPunchJelly(true));
                              playPunchSound(1, opt.id);
                            }}
                            title={opt.description}
                            className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-all inline-flex items-center gap-1 cursor-pointer active:scale-95 ${
                              isSelected
                                ? 'bg-gradient-to-r from-[#ff477e] to-[#e11d48] text-white shadow-sm ring-2 ring-rose-200'
                                : 'bg-white text-stone-600 border border-rose-200/80 hover:border-rose-300 hover:bg-rose-50'
                            }`}
                          >
                            <span>{opt.emoji}</span>
                            <span>{opt.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {activeData.hitReset.footnote && (
                    <p className="text-[11.5px] text-stone-500 leading-relaxed px-2">
                      {activeData.hitReset.footnote}
                    </p>
                  )}

                  <CandyButton onClick={() => setStage('pinky-promise')}>
                    {activeData.hitReset.buttonText}
                  </CandyButton>
                </motion.div>
              )}

              {/* STAGE 4: PINKY PROMISE */}
              {stage === 'pinky-promise' && (
                <motion.div
                  key="pinky-promise"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="text-center space-y-3.5"
                >
                  <SubtitlePill text={activeData.pinkyPromise.subtitle} />

                  <h2 className="font-serif-title text-[22px] sm:text-2xl font-bold text-stone-900 leading-snug">
                    {activeData.pinkyPromise.title}
                  </h2>

                  <p className="text-xs text-stone-500 leading-relaxed">
                    {activeData.pinkyPromise.description}
                  </p>

                  {/* Interactive Lock Target */}
                  <div className="relative py-2 flex flex-col items-center justify-center">
                    {pinkySparkles && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        {[0, 60, 120, 180, 240, 300].map((deg) => (
                          <motion.span
                            key={deg}
                            initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                            animate={{
                              scale: [0, 1.3, 0.8],
                              x: Math.cos((deg * Math.PI) / 180) * 85,
                              y: Math.sin((deg * Math.PI) / 180) * 65,
                              opacity: 0
                            }}
                            transition={{ duration: 0.85, ease: 'easeOut' }}
                            className="absolute text-xl"
                          >
                            ✨
                          </motion.span>
                        ))}
                      </div>
                    )}

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={handlePinkyTap}
                      className={`w-full py-4 px-4 rounded-2xl border transition-all duration-300 cursor-pointer flex items-center justify-center gap-4 ${
                        pinkyLocked
                          ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300 shadow-sm'
                          : 'bg-rose-50/70 border-rose-200 hover:border-rose-300 shadow-2xs'
                      }`}
                    >
                      {pinkyLocked ? (
                        <motion.span
                          initial={{ scale: 0.6 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 14 }}
                          className="text-4xl"
                        >
                          🤝
                        </motion.span>
                      ) : (
                        <>
                          <span className="text-3xl -scale-x-100 inline-block">🤙</span>
                          <span className="px-3.5 py-1 rounded-full bg-white text-rose-600 font-bold text-xs shadow-xs border border-rose-100 animate-pulse">
                            {activeData.pinkyPromise.lockPromptText}
                          </span>
                          <span className="text-3xl inline-block">🤙</span>
                        </>
                      )}
                    </motion.button>

                    <p
                      className={`mt-3 text-[11.5px] italic transition-colors leading-relaxed px-2 ${
                        pinkyLocked ? 'text-emerald-700 font-medium' : 'text-rose-500'
                      }`}
                    >
                      {pinkyLocked
                        ? activeData.pinkyPromise.lockedFootnote
                        : activeData.pinkyPromise.unlockedFootnote}
                    </p>
                  </div>

                  <CandyButton
                    variant={pinkyLocked ? 'emerald' : 'rose'}
                    onClick={() => {
                      if (!pinkyLocked) {
                        handlePinkyTap();
                      } else {
                        setStage('pull-promise');
                      }
                    }}
                  >
                    {pinkyLocked
                      ? activeData.pinkyPromise.lockedButtonText
                      : activeData.pinkyPromise.buttonText}
                  </CandyButton>
                </motion.div>
              )}

              {/* STAGE 5: PULL PROMISE */}
              {stage === 'pull-promise' && (
                <motion.div
                  key="pull-promise"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="text-center space-y-3.5"
                >
                  <SubtitlePill text={activeData.pullPromise.subtitle} />

                  <h2 className="font-serif-title text-[21px] sm:text-2xl font-bold text-stone-900 leading-snug">
                    {activeData.pullPromise.title}
                  </h2>

                  {/* Warm Honey/Peach Paper Slip */}
                  <div className="relative pt-1">
                    {promiseSparkles && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1.05 }}
                        exit={{ opacity: 0 }}
                        className="pointer-events-none absolute -top-2 right-2 text-amber-500 flex items-center gap-1 text-lg z-20"
                      >
                        <Sparkles size={18} className="animate-spin" />
                      </motion.div>
                    )}

                    <motion.div
                      key={currentPromise || 'empty'}
                      initial={{ opacity: 0, y: 10, rotate: -1 }}
                      animate={{ opacity: 1, y: 0, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                      className="min-h-[115px] rounded-2xl bg-gradient-to-b from-[#fffef7] to-[#ffeedb] border border-amber-200/90 p-4 shadow-inner flex flex-col items-center justify-center text-center"
                    >
                      {isKeeping ? (
                        <motion.div
                          initial={{ scale: 0.6 }}
                          animate={{ scale: 1.05 }}
                          className="flex flex-col items-center gap-2 text-emerald-700 font-bold text-xs"
                        >
                          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                            <Check size={20} className="text-emerald-600" />
                          </div>
                          <span>{activeData.pullPromise.keptMessage}</span>
                        </motion.div>
                      ) : currentPromise ? (
                        <p className="text-[13.5px] font-semibold text-amber-950 leading-relaxed">
                          “{currentPromise}”
                        </p>
                      ) : (
                        <p className="text-xs text-amber-800/90 font-medium leading-relaxed">
                          {activeData.pullPromise.emptySlipText}
                        </p>
                      )}
                    </motion.div>
                  </div>

                  <p className="text-[11.5px] text-stone-500 leading-relaxed px-2">
                    {activeData.pullPromise.description}
                  </p>

                  {/* Side-by-side Pink Draw & Emerald Keep buttons */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <CandyButton compact onClick={drawRandomPromise}>
                      <Wand2 size={13} className="shrink-0" />
                      <span>
                        {currentPromise
                          ? activeData.pullPromise.redrawButtonText
                          : activeData.pullPromise.drawButtonText}
                      </span>
                    </CandyButton>

                    <CandyButton compact variant="emerald" onClick={handleKeepPromise} disabled={isKeeping}>
                      <Heart size={13} fill="currentColor" className="shrink-0" />
                      <span>{activeData.pullPromise.keepButtonText}</span>
                    </CandyButton>
                  </div>
                </motion.div>
              )}

              {/* STAGE 6: APOLOGY LETTER */}
              {stage === 'apology-letter' && (
                <motion.div
                  key="apology-letter"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="text-center space-y-3.5"
                >
                  <SubtitlePill text={activeData.apologyLetter.subtitle} />

                  <h2 className="font-serif-title text-[22px] sm:text-2xl font-bold text-stone-900 leading-snug">
                    {activeData.apologyLetter.title}
                  </h2>

                  {/* Ruled Notebook Paper */}
                  <div
                    onClick={handleLetterClick}
                    className="kyuu-lined-paper relative text-left rounded-2xl border border-amber-200/70 shadow-inner p-4 min-h-[225px] max-h-[320px] overflow-y-auto cursor-pointer"
                  >
                    {activeData.apologyLetter.salutation && (
                      <p className="font-semibold text-stone-700 text-[13px] mb-1">
                        {activeData.apologyLetter.salutation}
                      </p>
                    )}

                    <p className="whitespace-pre-wrap text-[13.5px] text-stone-800 font-medium leading-[32px]">
                      {visibleLetterText}
                      {!typingDone && (
                        <span className="inline-block w-[1.5px] h-4 bg-rose-500 ml-0.5 align-middle animate-pulse" />
                      )}
                    </p>

                    {typingDone && activeData.apologyLetter.signOff && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-3 text-right font-handwriting text-lg font-bold text-rose-600"
                      >
                        {activeData.apologyLetter.signOff}
                      </motion.p>
                    )}
                  </div>

                  <CandyButton
                    onClick={() => {
                      if (!typingDone) {
                        handleLetterClick();
                      } else {
                        setStage('still-us');
                      }
                    }}
                  >
                    {typingDone ? activeData.apologyLetter.buttonText : 'ရေးနေဆဲပါ... ✍️'}
                  </CandyButton>
                </motion.div>
              )}

              {/* STAGE 7: STILL US */}
              {stage === 'still-us' && (
                <motion.div
                  key="still-us"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="text-center space-y-3.5"
                >
                  <SubtitlePill text={activeData.stillUs.subtitle} />

                  <h2 className="font-serif-title text-[22px] sm:text-2xl font-bold text-stone-900 leading-snug">
                    {activeData.stillUs.title}
                  </h2>

                  <div className="w-40 mx-auto rounded-2xl bg-white p-2.5 shadow-sm border border-rose-100 flex flex-col items-center">
                    <span className="text-2xl animate-heart-beat inline-block mb-1">❤️</span>
                    <div className="w-28 h-28 rounded-xl overflow-hidden">
                      <SmartMedia
                        src={activeData.stillUs.mediaUrl}
                        fallbackSrc={KYUU_DEFAULT_ASSETS.hugCouple}
                        alt="Warm hug couple"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 text-[13px] text-stone-600 leading-relaxed px-2 pt-1">
                    {activeData.stillUs.line1 && <p>{activeData.stillUs.line1}</p>}
                    {activeData.stillUs.line2 && (
                      <p className="font-medium text-stone-700">{activeData.stillUs.line2}</p>
                    )}
                  </div>

                  <div className="pt-1">
                    <CandyButton onClick={handleRestart}>
                      {activeData.stillUs.buttonText}
                    </CandyButton>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
};
