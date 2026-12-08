import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarHeart,
  Delete,
  Download,
  Heart,
  Lock,
  MapPin,
  Music,
  Share2,
  Sparkles,
  VolumeX,
  X
} from 'lucide-react';
import { MiniSite, MemoryItem } from '../types/romantic';
import { subscribeRomanticSite, resolveRomanticMediaUrl } from './romanticFirebase';
import { SAMPLE_IMAGES } from './defaultData';
import { soundController } from './soundController';
import { BlueRibbonBow, CuteTeddyBear, GoldenSatinBow } from './components/RomanticArt';
import {
  PolaroidCardFrame,
  PolaroidExportResult,
  canShareImageFile,
  downloadPolaroidJpeg,
  shareImageFile,
  triggerBlobDownload
} from './components/PolaroidCardFrame';

const RomanticAsyncImage: React.FC<{
  src?: string;
  fallback?: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
}> = ({ src, fallback, alt = '', className = '', style }) => {
  const [resolved, setResolved] = useState<string>(src || fallback || '');

  useEffect(() => {
    let active = true;
    const raw = src || fallback || '';
    if (raw.startsWith('rmedia:')) {
      resolveRomanticMediaUrl(raw).then((full) => {
        if (active && full) setResolved(full);
      });
    } else {
      setResolved(raw);
    }
    return () => {
      active = false;
    };
  }, [src, fallback]);

  return (
    <img
      src={resolved}
      alt={alt}
      referrerPolicy="no-referrer"
      decoding="async"
      className={className}
      style={{
        imageRendering: '-webkit-optimize-contrast',
        ...style
      }}
    />
  );
};

const FLOATING_ACCENTS = [
  { char: '♥', left: '2%', top: '4%', size: 'text-base', delay: '0s', opacity: 'opacity-15' },
  { char: '🌸', left: '94%', top: '42%', size: 'text-2xl', delay: '0.8s', opacity: 'opacity-15' },
  { char: '💖', left: '4%', top: '78%', size: 'text-xl', delay: '1.6s', opacity: 'opacity-15' },
  { char: '♥', left: '96%', top: '92%', size: 'text-lg', delay: '2.2s', opacity: 'opacity-15' }
];

function computeElapsed(dateStr?: string) {
  const parsed = dateStr ? new Date(dateStr) : new Date('2023-10-03');
  const start = Number.isNaN(parsed.getTime()) ? new Date('2023-10-03').getTime() : parsed.getTime();
  const diff = Math.max(0, Date.now() - start);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function RomanticPublicPage() {
  const { siteId } = useParams<{ siteId?: string }>();
  const [site, setSite] = useState<MiniSite | null>(null);
  const [loading, setLoading] = useState(true);

  // Lock screen states
  const [pin, setPin] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlockSuccess, setUnlockSuccess] = useState(false);
  const [shakeError, setShakeError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showHint, setShowHint] = useState(true);

  // Chapter navigation
  const [tab, setTab] = useState<0 | 1 | 2>(0);
  const [musicPlaying, setMusicPlaying] = useState(() => soundController.getPlaying());

  // Chapter 1: Counter & 3D Gift Box
  const [elapsed, setElapsed] = useState(() => computeElapsed());
  const [lidLifting, setLidLifting] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);

  // Chapter 2: Memory Lightbox
  const [activeMemory, setActiveMemory] = useState<MemoryItem | null>(null);

  // Chapter 3: Polaroid Developing & Download
  const [developing, setDeveloping] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadToast, setDownloadToast] = useState('');
  const [exportPreview, setExportPreview] = useState<PolaroidExportResult | null>(null);
  const polaroidRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsubMusic = soundController.subscribe(setMusicPlaying);
    return () => {
      unsubMusic();
      soundController.stopMusic();
    };
  }, []);

  useEffect(() => {
    setLoading(true);
    setPin('');
    setIsUnlocked(false);
    setUnlockSuccess(false);
    setErrorMessage('');
    setShowHint(true);
    setTab(0);
    setLidLifting(false);
    setGiftOpened(false);
    setActiveMemory(null);

    const unsub = subscribeRomanticSite(siteId, ({ site: resolved, loading: isLoading }) => {
      setSite(resolved);
      setLoading(isLoading);
    });
    return unsub;
  }, [siteId]);

  useEffect(() => {
    if (!site?.settings?.anniversaryDate) return;
    setElapsed(computeElapsed(site.settings.anniversaryDate));
    const timer = window.setInterval(() => {
      setElapsed(computeElapsed(site.settings.anniversaryDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [site?.settings?.anniversaryDate]);

  // Trigger Polaroid shutter & developing animation when entering Chapter 3
  useEffect(() => {
    if (!isUnlocked || tab !== 2) return;
    setDeveloping(true);
    soundController.playCamera();

    const devTimer = window.setTimeout(() => {
      setDeveloping(false);
      confetti({
        particleCount: 60,
        spread: 68,
        origin: { y: 0.55 },
        colors: ['#f43f5e', '#fb7185', '#fef08a', '#ffffff']
      });
    }, 900);

    return () => window.clearTimeout(devTimer);
  }, [isUnlocked, tab]);

  const expectedCode = (site?.settings?.passcode || '1500').trim();
  const pinTargetLen = Math.max(4, Math.min(6, expectedCode.length || 4));
  const hintLabel =
    site?.settings?.passcodeHint?.trim() || `hint: its are fav code (${expectedCode || '1500'})`;

  const submitPinDigit = (digit: string) => {
    if (isUnlocked || unlockSuccess || pin.length >= pinTargetLen) return;
    soundController.playKey(digit);
    const nextPin = pin + digit;
    setPin(nextPin);
    setErrorMessage('');

    if (nextPin.length === pinTargetLen) {
      if (nextPin === expectedCode) {
        setUnlockSuccess(true);
        soundController.playSuccess();
        confetti({
          particleCount: 95,
          spread: 78,
          origin: { y: 0.6 },
          colors: ['#ff4d79', '#fda4af', '#fde047', '#ffffff']
        });
        window.setTimeout(() => {
          setIsUnlocked(true);
          soundController.startMusic();
        }, 800);
      } else {
        soundController.playError();
        setShakeError(true);
        setErrorMessage(`Incorrect code! Hint: ${expectedCode || '1500'} 💕`);
        window.setTimeout(() => {
          setShakeError(false);
          setPin('');
        }, 520);
      }
    }
  };

  const handlePinBackspace = () => {
    if (isUnlocked || unlockSuccess) return;
    soundController.playKey('0');
    setPin((prev) => prev.slice(0, -1));
    setErrorMessage('');
  };

  const handlePinClear = () => {
    if (isUnlocked || unlockSuccess) return;
    soundController.playKey('9');
    setPin('');
    setErrorMessage('');
  };

  // Physical keyboard support on Passcode screen
  useEffect(() => {
    if (isUnlocked || loading || !site) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        submitPinDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handlePinBackspace();
      } else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handlePinClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleOpenGift = () => {
    if (lidLifting || giftOpened) return;
    soundController.playSparkle();
    setLidLifting(true);
    confetti({
      particleCount: 100,
      spread: 85,
      origin: { y: 0.58 },
      colors: ['#facc15', '#fb7185', '#f43f5e', '#ffffff']
    });
    window.setTimeout(() => {
      setGiftOpened(true);
    }, 450);
  };

  const handleDownloadPolaroid = async () => {
    if (!site || downloading) return;
    setDownloading(true);
    try {
      const result = await downloadPolaroidJpeg(
        polaroidRef.current,
        site.polaroid,
        site.settings.boyfriendName,
        site.settings.girlfriendName
      );
      if (result.status === 'downloaded' || result.status === 'shared') {
        soundController.playSparkle();
        setDownloadToast('အောင်မြင်စွာ သိမ်းဆည်းပြီးပါပြီ! 📸');
        window.setTimeout(() => setDownloadToast(''), 3200);
      } else if (result.status === 'preview') {
        soundController.playSparkle();
        setExportPreview(result);
      }
    } catch (err) {
      console.error('Failed to save Polaroid JPEG:', err);
      setDownloadToast('ပုံသိမ်းရာတွင် အဆင်မပြေဖြစ်သွားပါသည်');
      window.setTimeout(() => setDownloadToast(''), 3000);
    } finally {
      setDownloading(false);
    }
  };

  const bgColor = site?.settings?.backgroundColor || '#780614';

  if (loading) {
    return (
      <div
        className="min-h-[100dvh] flex flex-col items-center justify-center text-white p-6 relative overflow-hidden"
        style={{ backgroundColor: bgColor }}
      >
        <div
          className="pointer-events-none fixed inset-0 opacity-40"
          style={{ background: 'radial-gradient(circle at center, transparent 15%, #000000 100%)' }}
        />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-rose-200/30 border-t-rose-200 animate-spin" />
          <p className="text-sm font-myanmar text-rose-100/90 animate-pulse">
            အမှတ်တရများကို ဖွင့်နေပါသည်...
          </p>
        </div>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="min-h-[100dvh] bg-[#1a050b] text-white flex items-center justify-center p-5 relative overflow-hidden">
        <div
          className="pointer-events-none fixed inset-0 opacity-70"
          style={{
            background: 'radial-gradient(circle at 50% 35%, rgba(190,18,60,0.35), rgba(10,2,5,0.95) 75%)'
          }}
        />
        <div className="relative z-10 max-w-sm w-full rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 p-7 text-center shadow-2xl space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-rose-500/20 border border-rose-300/30 flex items-center justify-center text-rose-200">
            <Heart size={30} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-myanmar-title text-white">
            ဝဘ်ဆိုဒ် ရှာမတွေ့ပါ
          </h1>
          <p className="text-xs sm:text-sm text-rose-100/75 font-myanmar leading-relaxed">
            သင်ရှာဖွေနေသော Couple Keepsake စာမျက်နှာ မရှိသေးပါ သို့မဟုတ် လိပ်စာ မှားယွင်းနေနိုင်ပါသည်။
          </p>
          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              to="/romantic/default"
              className="w-full py-3 px-4 rounded-2xl cute-btn-primary text-sm font-semibold text-center"
            >
              Demo စာမျက်နှာ ကြည့်ရှုမည် 💖
            </Link>
            <Link
              to="/cms"
              className="w-full py-2.5 px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-rose-100 font-medium transition-colors"
            >
              CMS စီမံခန့်ခွဲမှုသို့ သွားမည်
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { settings, polaroid, memories, stickers } = site;

  return (
    <div
      className="min-h-[100dvh] relative overflow-x-hidden text-white font-myanmar flex flex-col"
      style={{ backgroundColor: bgColor }}
    >
      {/* Radial Dark Vignette */}
      <div
        className="pointer-events-none fixed inset-0 opacity-40 z-0"
        style={{
          background: 'radial-gradient(circle at 50% 40%, transparent 18%, #000000 100%)'
        }}
      />

      {/* Ambient Floating Romantic Accents */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {FLOATING_ACCENTS.map((item, idx) => (
          <span
            key={idx}
            className={`absolute select-none animate-soft-float ${item.size} ${item.opacity}`}
            style={{ left: item.left, top: item.top, animationDelay: item.delay }}
            aria-hidden="true"
          >
            {item.char}
          </span>
        ))}
      </div>

      {/* Fixed Top-Right Music Pill */}
      {isUnlocked && (
        <div className="fixed top-4 right-4 z-50">
          <button
            type="button"
            onClick={() => soundController.toggleMusic()}
            className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#b91c48]/85 hover:bg-[#be123c] backdrop-blur-md border border-white/55 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition-all active:scale-95 cursor-pointer"
            aria-label={musicPlaying ? 'Turn music off' : 'Turn music on'}
          >
            {musicPlaying ? (
              <>
                <Music size={13} className="text-white animate-pulse" />
                <span>Music ♪</span>
              </>
            ) : (
              <>
                <VolumeX size={13} className="text-rose-100/80" />
                <span>Music Off</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* SCREEN 1: PASSCODE LOCK SCREEN */}
      {!isUnlocked ? (
        <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10 sm:py-12">
          <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            {/* Tilted White Polaroid Frame */}
            <div className="flex justify-center">
              <div className="relative w-full max-w-[295px] sm:max-w-[335px] bg-white text-stone-800 p-4 pb-6 rounded-2xl shadow-[0_28px_65px_rgba(0,0,0,0.48)] border border-stone-200 -rotate-2 hover:rotate-0 transition-transform duration-500">
                {/* Top-Right BlueRibbonBow */}
                <div className="absolute -top-6 -right-5 z-20 drop-shadow-md pointer-events-none rotate-12">
                  <BlueRibbonBow className="w-16 h-14" />
                </div>

                <div className="w-full aspect-[4/4.2] rounded-lg overflow-hidden bg-stone-900 border border-stone-200">
                  <RomanticAsyncImage
                    src={settings.lockscreenImage}
                    fallback={SAMPLE_IMAGES.lockscreen}
                    alt="My Favorite Person"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Bottom-Left CuteTeddyBear */}
                <div className="absolute -bottom-5 -left-5 z-20 drop-shadow-md pointer-events-none -rotate-6">
                  <CuteTeddyBear className="w-16 h-16" />
                </div>

                <div className="pt-4 text-center pl-5">
                  <p className="font-handwriting text-2xl sm:text-[27px] font-bold text-stone-900 leading-tight">
                    My Favorite Person ❤️
                  </p>
                  <p className="text-[11px] text-stone-400 font-medium mt-0.5">
                    Tutuchit Romantic Edition
                  </p>
                </div>
              </div>
            </div>

            {/* Clean Unboxed Passcode Keypad Matching Screenshot 1 */}
            <div
              className={`w-full max-w-[295px] mx-auto flex flex-col items-center ${
                shakeError ? 'animate-shake' : ''
              }`}
            >
              <div className="flex items-center justify-center gap-2 mb-4 text-white">
                <Lock size={15} className="text-rose-200/90" />
                <h1 className="text-2xl sm:text-[26px] font-bold font-handwriting tracking-wide text-white">
                  Enter Passcode 💕
                </h1>
              </div>

              {/* 4 Rounded-Square PIN Boxes */}
              <div className="flex items-center justify-center gap-3 mb-5">
                {Array.from({ length: pinTargetLen }).map((_, idx) => {
                  const filled = idx < pin.length;
                  return (
                    <div
                      key={idx}
                      className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center transition-all duration-200 ${
                        unlockSuccess
                          ? 'bg-emerald-400/35 border-emerald-200 scale-105'
                          : filled
                          ? 'bg-white/25 border-white scale-105 shadow-md'
                          : 'bg-white/5 border-white/60'
                      }`}
                    >
                      {filled && (
                        <Heart size={18} className="text-white fill-white animate-cute-jelly" />
                      )}
                    </div>
                  );
                })}
              </div>

              {errorMessage && (
                <p className="mb-3 text-xs font-semibold text-amber-200 bg-black/35 px-3 py-1 rounded-full text-center">
                  {errorMessage}
                </p>
              )}

              {/* 3x4 Solid White Round Keypad (>=52px touch targets) */}
              <div className="grid grid-cols-3 gap-3.5 justify-items-center w-full max-w-[240px]">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => submitPinDigit(digit)}
                    className="w-[56px] h-[56px] min-w-[52px] min-h-[52px] rounded-full bg-white hover:bg-rose-50 active:scale-92 text-[#780614] text-xl font-bold flex items-center justify-center shadow-[0_6px_16px_rgba(0,0,0,0.28)] transition-all cursor-pointer tabular-nums"
                  >
                    {digit}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handlePinClear}
                  className="w-[56px] h-[56px] min-w-[52px] min-h-[52px] rounded-full bg-white/20 hover:bg-white/30 active:scale-92 text-sm font-bold text-white flex items-center justify-center shadow-md transition-all cursor-pointer"
                  aria-label="Clear passcode"
                >
                  C
                </button>

                <button
                  type="button"
                  onClick={() => submitPinDigit('0')}
                  className="w-[56px] h-[56px] min-w-[52px] min-h-[52px] rounded-full bg-white hover:bg-rose-50 active:scale-92 text-[#780614] text-xl font-bold flex items-center justify-center shadow-[0_6px_16px_rgba(0,0,0,0.28)] transition-all cursor-pointer tabular-nums"
                >
                  0
                </button>

                <button
                  type="button"
                  onClick={handlePinBackspace}
                  className="w-[56px] h-[56px] min-w-[52px] min-h-[52px] rounded-full bg-white hover:bg-rose-50 active:scale-92 text-[#780614] flex items-center justify-center shadow-[0_6px_16px_rgba(0,0,0,0.28)] transition-all cursor-pointer"
                  aria-label="Delete digit"
                >
                  <Delete size={19} />
                </button>
              </div>

              {/* Bottom Hint + Clear Footer */}
              <div className="mt-5 flex items-center justify-between gap-5 text-[11px] text-rose-100/85 font-handwriting tracking-wide">
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  💡 {showHint ? hintLabel : 'Tap for hint'}
                </button>
                <button
                  type="button"
                  onClick={handlePinBackspace}
                  className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                >
                  <Delete size={12} />
                  <span>ဖျက်ရန်</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      ) : (
        /* UNLOCKED 3-CHAPTER CUSTOMER FLOW */
        <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 pt-16 sm:pt-14 pb-10 flex flex-col justify-between">
          {/* CHAPTER 1: COUNTER, 3D GIFT BOX & LOVE LETTER (tab === 0) */}
          {tab === 0 && (
            <section className="flex-1 flex flex-col items-center justify-center space-y-6 sm:space-y-8 py-2">
              <div className="text-center max-w-2xl px-1">
                <h1 className="text-2xl sm:text-4xl font-bold font-myanmar-title text-white leading-snug drop-shadow-sm break-words">
                  {settings.letterTitle || 'Happy Boyfriend Day, My Forever Person! ❤️'}
                </h1>
              </div>

              {/* Crisp White Horizontal Counter Bar Matching Screenshot 2 */}
              <div className="w-full max-w-[660px] rounded-[24px] sm:rounded-[28px] bg-white px-4 py-4 sm:px-7 sm:py-5 shadow-[0_18px_50px_rgba(0,0,0,0.34)] flex flex-col sm:flex-row items-center justify-between gap-3.5 sm:gap-4">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-rose-400 to-rose-600 text-white flex items-center justify-center shadow-sm shrink-0">
                    <Calendar size={18} />
                  </div>
                  <span className="text-[11px] sm:text-[13px] font-bold tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#780614] text-center sm:text-left">
                    OUR LOVE JOURNEY COUNTER ✨
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5 w-full sm:w-auto">
                  {[
                    { value: elapsed.days, label: 'DAYS' },
                    { value: pad2(elapsed.hours), label: 'HOURS' },
                    { value: pad2(elapsed.mins), label: 'MINS' },
                    { value: pad2(elapsed.secs), label: 'SECS' }
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="min-w-0 sm:min-w-[70px] rounded-2xl bg-[#fff5f7] border border-rose-200/80 py-2 px-1 sm:px-2 flex flex-col items-center justify-center"
                    >
                      <span className="text-base sm:text-2xl font-bold text-[#e11d48] tabular-nums leading-tight">
                        {unit.value}
                      </span>
                      <span className="text-[8.5px] sm:text-[9px] font-bold tracking-wider text-stone-400 mt-0.5">
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Unopened 3D Gift Box OR Revealed Love Letter */}
              {!giftOpened ? (
                <div className="w-full max-w-md flex flex-col items-center space-y-6 pt-3">
                  <div
                    onClick={handleOpenGift}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') handleOpenGift();
                    }}
                    className="relative w-60 h-60 flex flex-col items-center justify-end cursor-pointer group select-none"
                  >
                    {/* Floating sparkles around gift */}
                    <span className="absolute -top-2 left-3 text-2xl animate-soft-float pointer-events-none">
                      ✨
                    </span>
                    <span
                      className="absolute top-3 right-3 text-xl animate-soft-float pointer-events-none"
                      style={{ animationDelay: '0.7s' }}
                    >
                      💖
                    </span>

                    {/* Gift Box Lid + GoldenSatinBow */}
                    <div
                      className={`relative z-20 w-56 h-12 rounded-xl bg-gradient-to-b from-[#e11d48] to-[#be123c] border border-rose-300/60 shadow-[0_10px_25px_rgba(0,0,0,0.3)] flex items-center justify-center transition-all duration-500 ${
                        lidLifting ? '-translate-y-14 -rotate-12 opacity-0' : 'group-hover:-translate-y-1.5'
                      }`}
                    >
                      <div className="absolute -top-11 left-1/2 -translate-x-1/2 pointer-events-none">
                        <GoldenSatinBow className="w-28 h-20 drop-shadow-md" />
                      </div>
                      <div className="w-9 h-full bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-500" />
                    </div>

                    {/* Gift Box Base + Gold Ribbons + Diagonal Cream Hanging Tag + Bear */}
                    <div className="relative z-10 w-52 h-40 rounded-b-2xl bg-gradient-to-b from-[#be123c] via-[#9f1239] to-[#6b051b] border border-t-0 border-rose-300/40 shadow-[0_26px_55px_rgba(0,0,0,0.5)] flex items-center justify-center overflow-visible">
                      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-9 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-500" />
                      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-7 bg-gradient-to-b from-amber-200 via-yellow-300 to-amber-500 opacity-95" />

                      {/* Diagonal Hanging Tag Matching Screenshot 2 */}
                      <div className="relative z-20 -rotate-12 bg-[#fffbeb] text-rose-950 px-5 py-2.5 rounded-xl border-2 border-amber-300 shadow-lg text-center max-w-[190px]">
                        <span className="block text-[8px] font-bold tracking-[0.18em] uppercase text-amber-700">
                          FOR MY LOVE
                        </span>
                        <span className="block text-sm sm:text-base font-handwriting font-bold text-[#780614] truncate">
                          {settings.boyfriendName || 'မောင် (My Dearest Love)'}
                        </span>
                        <span className="block text-[8px] text-rose-600 font-medium mt-0.5">
                          ♥ Open With Love ♥
                        </span>
                      </div>

                      {/* CuteTeddyBear tucked bottom-right */}
                      <div className="absolute -bottom-3 -right-3 z-20 pointer-events-none">
                        <CuteTeddyBear className="w-16 h-16 drop-shadow-lg" />
                      </div>
                    </div>
                  </div>

                  {/* Gold-to-Pink Gradient CTA Pill */}
                  <button
                    type="button"
                    onClick={handleOpenGift}
                    className="px-7 py-3.5 rounded-full text-sm sm:text-base font-bold text-white cursor-pointer min-h-[48px] shadow-[0_12px_30px_rgba(0,0,0,0.35)] border border-white/40 transition-transform hover:-translate-y-0.5 active:scale-95"
                    style={{
                      background: 'linear-gradient(90deg, #facc15 0%, #fb7185 45%, #ec4899 100%)'
                    }}
                  >
                    ✨ လက်ဆောင်ပုံးလေးကို ဖွင့်ရန် နှိပ်ပါ 🎁💖
                  </button>
                </div>
              ) : (
                /* Stationery Love Letter Card */
                <div className="w-full max-w-xl bg-[#fffcf7] text-stone-800 rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.45)] border-2 border-rose-200/80 p-6 sm:p-9 relative overflow-hidden">
                  <div
                    className="absolute top-0 inset-x-0 h-2.5"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(-45deg, #e11d48, #e11d48 12px, #ffffff 12px, #ffffff 22px, #2563eb 22px, #2563eb 34px, #ffffff 34px, #ffffff 44px)'
                    }}
                  />

                  <div className="flex items-start justify-between gap-3 pt-2 mb-5">
                    <span className="inline-block text-[10px] font-bold tracking-[0.2em] uppercase text-rose-700 border border-rose-300 bg-rose-50 px-2.5 py-1 rounded">
                      FOREVER AIRMAIL
                    </span>
                    <div className="w-11 h-11 rounded-xl border-2 border-dashed border-rose-300 bg-rose-50/70 flex items-center justify-center text-rose-500 rotate-6">
                      <Heart size={20} className="fill-rose-500" />
                    </div>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-serif-luxury font-bold text-rose-900 mb-3">
                    {settings.letterGreeting || 'My Dearest,'}
                  </h2>

                  <p className="text-sm sm:text-[15px] text-stone-700 leading-[1.85] whitespace-pre-line font-myanmar">
                    {settings.letterBody}
                  </p>

                  <div className="mt-7 pt-5 border-t border-rose-100 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-stone-500 italic">Forever &amp; always yours,</p>
                      <p className="text-3xl font-signature text-rose-700 leading-tight mt-0.5">
                        {settings.girlfriendName || 'Yours'}
                      </p>
                      <p className="text-[11px] text-rose-500 font-medium mt-1">
                        Sent with 100% eternal love
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setTab(1)}
                      aria-label="Next to Memory Lane"
                      className="self-end w-12 h-12 min-w-[48px] min-h-[48px] rounded-full cute-btn-primary flex items-center justify-center cursor-pointer"
                    >
                      <ArrowRight size={20} />
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* CHAPTER 2: MEMORY LANE (tab === 1) */}
          {tab === 1 && (
            <section className="flex-1 flex flex-col justify-between space-y-8 py-2">
              <div className="text-center space-y-1.5">
                <h2 className="text-2xl sm:text-4xl font-bold font-serif-luxury text-white drop-shadow-sm">
                  Our Memory Lane &amp; Polaroid Keepsakes
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 items-start">
                {memories.map((item, idx) => {
                  const rot = item.rotation ?? (idx % 2 === 0 ? -2.2 : 2.2);
                  return (
                    <button
                      key={item.id || idx}
                      type="button"
                      onClick={() => setActiveMemory(item)}
                      style={{ '--mem-rot': `${rot}deg` } as React.CSSProperties}
                      className="group relative text-left w-full max-w-[335px] mx-auto bg-white text-stone-800 p-4 pb-5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.4)] border border-stone-200 transition-transform duration-300 sm:[transform:rotate(var(--mem-rot))] hover:sm:rotate-0 hover:-translate-y-1 cursor-pointer"
                    >
                      {/* Centered Pink Heart Washi Tape */}
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-[#ffd1df]/95 border border-white/75 rounded-sm shadow-xs -rotate-1 pointer-events-none z-20">
                        <span className="text-[9px] text-rose-600 font-bold tracking-widest">
                          ♥ ♥
                        </span>
                      </div>

                      {/* BlueRibbonBow on Card #1 */}
                      {idx === 0 && (
                        <div className="absolute -top-5 -right-4 z-20 pointer-events-none rotate-12 drop-shadow-md">
                          <BlueRibbonBow className="w-14 h-12" />
                        </div>
                      )}

                      <div className="w-full aspect-[4/3.4] rounded-xl overflow-hidden bg-stone-100 border border-stone-200">
                        <RomanticAsyncImage
                          src={item.image}
                          fallback={SAMPLE_IMAGES.memory1}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      <div className="pt-3.5 px-0.5 space-y-1.5">
                        <h3 className="font-handwriting text-xl sm:text-2xl font-bold text-stone-900 leading-tight truncate">
                          {item.title}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-rose-600">
                          {item.date && (
                            <span className="inline-flex items-center gap-1">
                              <CalendarHeart size={11} />
                              <span>{item.date}</span>
                            </span>
                          )}
                          {item.location && (
                            <>
                              <span className="text-rose-300" aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 truncate max-w-[155px]">
                                <MapPin size={11} />
                                <span className="truncate">{item.location}</span>
                              </span>
                            </>
                          )}
                        </div>

                        {item.story && (
                          <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed font-myanmar">
                            {item.story}
                          </p>
                        )}

                        <div className="pt-1 flex items-center justify-between text-xs font-bold text-rose-600">
                          <span>Tap to read full story 💕</span>
                          <span className="text-amber-400">✨</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Footer circular ArrowLeft & ArrowRight */}
              <div className="flex items-center justify-center gap-5 pt-4">
                <button
                  type="button"
                  onClick={() => setTab(0)}
                  aria-label="Back to Love Letter"
                  className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full cute-btn-secondary flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => setTab(2)}
                  aria-label="Next to Polaroid Keepsake"
                  className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full cute-btn-primary flex items-center justify-center cursor-pointer"
                >
                  <ArrowRight size={20} />
                </button>
              </div>
            </section>
          )}

          {/* CHAPTER 3: POLAROID KEEPSAKE & JPEG DOWNLOAD (tab === 2) */}
          {tab === 2 && (
            <section className="flex-1 flex flex-col items-center justify-between space-y-6 py-2">
              <div className="text-center space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-bold font-myanmar-title text-white drop-shadow-sm">
                  {polaroid.chapterTitle || 'Our Special Polaroid Keepsake 📸'}
                </h2>
                {developing && (
                  <p className="text-xs text-rose-100/90 animate-pulse flex items-center justify-center gap-1.5">
                    <Sparkles size={13} />
                    <span>Developing your special Polaroid...</span>
                  </p>
                )}
              </div>

              <div className="w-full flex flex-col items-center space-y-6">
                <PolaroidCardFrame
                  polaroid={polaroid}
                  boyfriendName={settings.boyfriendName}
                  girlfriendName={settings.girlfriendName}
                  developing={developing}
                  cardRef={polaroidRef}
                />

                <button
                  type="button"
                  onClick={handleDownloadPolaroid}
                  disabled={downloading}
                  className="w-full max-w-[355px] py-3.5 px-6 rounded-2xl text-sm sm:text-base font-bold text-white flex items-center justify-center gap-2.5 cursor-pointer min-h-[50px] border border-white/35 shadow-[0_14px_32px_rgba(0,0,0,0.38)] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:opacity-70"
                  style={{
                    background: 'linear-gradient(90deg, #ff2e7a 0%, #f43f5e 50%, #e11d48 100%)'
                  }}
                >
                  <Download size={18} />
                  <span>{downloading ? 'သိမ်းဆည်းနေသည်...' : 'ပုံကိုသိမ်းမယ် 📱💖'}</span>
                </button>

                {downloadToast && (
                  <div className="px-4 py-2 rounded-full bg-black/55 backdrop-blur-md border border-white/25 text-xs sm:text-sm font-semibold text-emerald-200 shadow-lg">
                    {downloadToast}
                  </div>
                )}
              </div>

              {/* Footer icon-only Back button + optional CMS stickers */}
              <div className="w-full flex flex-col items-center space-y-5 pt-2">
                <button
                  type="button"
                  onClick={() => setTab(1)}
                  aria-label="Back to Memory Lane"
                  className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full cute-btn-secondary flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft size={20} />
                </button>

                {Array.isArray(stickers) && stickers.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    {stickers.map((st, idx) => (
                      <div
                        key={st.id || idx}
                        className="px-3.5 py-1.5 rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 text-xs font-medium text-rose-100 flex items-center gap-1.5 shadow-sm"
                      >
                        {st.image ? (
                          <img
                            src={st.image}
                            alt={st.label}
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 object-contain rounded"
                          />
                        ) : (
                          <span>{st.emoji || '💖'}</span>
                        )}
                        <span>{st.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      )}

      {/* MEMORY STORY LIGHTBOX MODAL */}
      {activeMemory && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveMemory(null)}
        >
          <div
            className="w-full max-w-md max-h-[88dvh] overflow-y-auto bg-[#fffcf7] text-stone-800 rounded-3xl p-5 sm:p-6 shadow-2xl border-2 border-rose-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-rose-600 flex items-center gap-2">
                <span>{activeMemory.date}</span>
                {activeMemory.location && (
                  <>
                    <span className="text-rose-300">·</span>
                    <span>{activeMemory.location}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveMemory(null)}
                aria-label="Close memory modal"
                className="w-9 h-9 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="w-full aspect-[4/3.6] rounded-2xl overflow-hidden bg-stone-100 border border-stone-200">
              <RomanticAsyncImage
                src={activeMemory.image}
                fallback={SAMPLE_IMAGES.memory1}
                alt={activeMemory.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2">
              <h3 className="font-handwriting text-3xl font-bold text-rose-950">
                {activeMemory.title}
              </h3>
              <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line font-myanmar">
                {activeMemory.story}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveMemory(null)}
              className="w-full py-3 rounded-2xl cute-btn-primary text-sm font-bold cursor-pointer min-h-[46px]"
            >
              Close 💕
            </button>
          </div>
        </div>
      )}

      {/* MOBILE POLAROID SAVE TO GALLERY MODAL */}
      {exportPreview && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setExportPreview(null)}
        >
          <div
            className="w-full max-w-sm max-h-[90dvh] overflow-y-auto bg-[#fffcf7] text-stone-800 rounded-3xl p-5 shadow-2xl border-2 border-rose-200 space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                📸 ဖုန်း Gallery ထဲသိမ်းရန်
              </span>
              <button
                type="button"
                onClick={() => setExportPreview(null)}
                aria-label="Close save modal"
                className="w-9 h-9 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden bg-stone-100 border border-rose-100 shadow-inner p-2">
              <img
                src={exportPreview.dataUrl}
                alt="Your Polaroid Keepsake"
                className="w-full max-h-[50dvh] object-contain mx-auto rounded-xl select-auto"
              />
            </div>

            <p className="text-xs text-stone-600 leading-relaxed font-myanmar px-1">
              ဖုန်း Gallery ထဲ တိုက်ရိုက်သိမ်းရန် <strong className="text-rose-700">ပုံကို ၂ စက္ကန့်ခန့် ဖိနှိပ်ပြီး “Save Image / Download image”</strong> ကို ရွေးပါ (သို့) အောက်ပါ ခလုတ်ကို နှိပ်ပါ 💕
            </p>

            <div className="flex flex-col gap-2.5">
              {canShareImageFile(exportPreview.blob, exportPreview.filename) && (
                <button
                  type="button"
                  onClick={async () => {
                    const outcome = await shareImageFile(
                      exportPreview.blob,
                      exportPreview.filename,
                      polaroid.photoTitle
                    );
                    if (outcome === 'shared') {
                      setDownloadToast('Gallery ထဲသို့ သိမ်းဆည်းပြီးပါပြီ! 📸');
                      setExportPreview(null);
                      window.setTimeout(() => setDownloadToast(''), 3200);
                    }
                  }}
                  className="w-full py-3 px-4 rounded-2xl cute-btn-primary text-sm font-bold flex items-center justify-center gap-2 cursor-pointer min-h-[46px]"
                >
                  <Share2 size={17} />
                  <span>Gallery ထဲသိမ်းမယ် (Save Image) 📱</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  triggerBlobDownload(exportPreview.blob, exportPreview.filename);
                  setDownloadToast('ဖိုင်ဒေါင်းလုဒ် စတင်နေပါပြီ! 📥');
                  window.setTimeout(() => setDownloadToast(''), 3200);
                }}
                className="w-full py-3 px-4 rounded-2xl cute-btn-secondary text-sm font-bold flex items-center justify-center gap-2 cursor-pointer min-h-[46px]"
              >
                <Download size={17} />
                <span>ဖိုင်အဖြစ် ဒေါင်းလုဒ်ဆွဲမယ် (.jpg)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
