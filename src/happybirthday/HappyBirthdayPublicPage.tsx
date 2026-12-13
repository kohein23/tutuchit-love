import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Volume2, VolumeX, Sparkles, Music, ChevronLeft, ChevronRight, X, Mic, MicOff } from 'lucide-react';
import { HappyBirthdaySite } from './types';
import { DEFAULT_HAPPY_BIRTHDAY_SITE, HB_DEFAULT_ASSETS } from './defaultData';
import {
  getCachedHappyBirthdaySite,
  normalizeHappyBirthdaySlug,
  resolveHappyBirthdaySite
} from './happyBirthdayFirebase';
import { happyBirthdaySound } from './happyBirthdaySound';
import { HappyBirthdayMedia } from './components/HappyBirthdayMedia';
import { HappyBirthdayCake } from './components/HappyBirthdayCake';
import { extractYouTubeVideoId } from '../utils/cmsHelpers';
import { resolveAudioUrl } from '../utils/audioUpload';

type BirthdayStage =
  | 'intro'
  | 'wishes'
  | 'melody'
  | 'cake'
  | 'letter'
  | 'kiss'
  | 'memories';

const STAGE_ORDER: BirthdayStage[] = [
  'intro',
  'wishes',
  'melody',
  'cake',
  'letter',
  'kiss',
  'memories'
];

export const HappyBirthdayPublicPage: React.FC = () => {
  const { siteId } = useParams<{ siteId?: string }>();
  const navigate = useNavigate();

  const [site, setSite] = useState<HappyBirthdaySite | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [stage, setStage] = useState<BirthdayStage>('intro');

  // Audio state (supports custom YouTube, custom MP3/Firestore audio, or built-in Happy Birthday music box)
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [resolvedAudioSrc, setResolvedAudioSrc] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytPlayerRef = useRef<any>(null);
  const ytReadyRef = useRef(false);

  // Cake candle & microphone breath detection state
  const [candleLit, setCandleLit] = useState(true);
  const [micStatus, setMicStatus] = useState<'idle' | 'requesting' | 'listening' | 'denied' | 'unsupported'>('idle');
  const [blowIntensity, setBlowIntensity] = useState(0);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number | null>(null);
  const micRequestingRef = useRef(false);
  const candleLitRef = useRef(true);
  candleLitRef.current = candleLit;
  const stageRef = useRef<BirthdayStage>('intro');
  stageRef.current = stage;

  // Love Letter typewriter state
  const [typedIndex, setTypedIndex] = useState(0);
  const [typingDone, setTypingDone] = useState(false);
  const nonWsCountRef = useRef(0);

  // Memory Gallery lightbox state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const key = normalizeHappyBirthdaySlug(siteId);
    const cached = getCachedHappyBirthdaySite(siteId);

    setNotFound(false);
    setStage('intro');
    setCandleLit(true);
    setLightboxIndex(null);

    if (cached) {
      setSite(cached);
      setLoading(false);
      document.title = cached.introTitle || 'Happy Birthday 💕';
    } else if (key === 'default') {
      setSite({ ...DEFAULT_HAPPY_BIRTHDAY_SITE });
      setLoading(false);
      document.title = DEFAULT_HAPPY_BIRTHDAY_SITE.introTitle || 'Happy Birthday 💕';
    } else {
      setSite(null);
      setLoading(true);
    }

    const safetyTimer = window.setTimeout(() => {
      if (!active) return;
      setLoading((prev) => {
        if (!prev) return false;
        if (key === 'default') {
          setSite((s) => s || { ...DEFAULT_HAPPY_BIRTHDAY_SITE });
          setNotFound(false);
        } else {
          setNotFound((nf) => nf || !cached);
        }
        return false;
      });
    }, 3600);

    resolveHappyBirthdaySite(siteId)
      .then((res) => {
        if (!active) return;
        window.clearTimeout(safetyTimer);
        if (res.site && !res.notFound) {
          setSite(res.site);
          setNotFound(false);
          document.title = res.site.introTitle || 'Happy Birthday 💕';
        } else if (key === 'default') {
          setSite({ ...DEFAULT_HAPPY_BIRTHDAY_SITE });
          setNotFound(false);
        } else if (!cached) {
          setNotFound(true);
          setSite(null);
        }
      })
      .catch(() => {
        if (!active) return;
        window.clearTimeout(safetyTimer);
        if (key === 'default') {
          setSite((s) => s || { ...DEFAULT_HAPPY_BIRTHDAY_SITE });
          setNotFound(false);
        } else if (!cached) {
          setNotFound(true);
        }
      })
      .finally(() => {
        if (active) {
          window.clearTimeout(safetyTimer);
          setLoading(false);
        }
      });

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
      happyBirthdaySound.stopMelody();
    };
  }, [siteId]);

  const activeData = site || DEFAULT_HAPPY_BIRTHDAY_SITE;
  const trimmedMusic = (activeData.musicUrl || '').trim();
  const isYoutube =
    Boolean(trimmedMusic) &&
    !trimmedMusic.startsWith('firestore-audio:') &&
    !trimmedMusic.startsWith('data:') &&
    (trimmedMusic.includes('youtube.com') ||
      trimmedMusic.includes('youtu.be') ||
      /^[a-zA-Z0-9_-]{11}$/.test(trimmedMusic));
  const ytVideoId = isYoutube ? extractYouTubeVideoId(trimmedMusic) : '';
  const hasCustomAudio = Boolean(trimmedMusic) && !isYoutube;

  // Resolve custom MP3 / firestore-audio URL
  useEffect(() => {
    if (!hasCustomAudio) {
      setResolvedAudioSrc('');
      return;
    }
    let active = true;
    resolveAudioUrl(trimmedMusic)
      .then((url) => {
        if (active) setResolvedAudioSrc(url || trimmedMusic);
      })
      .catch(() => {
        if (active) setResolvedAudioSrc(trimmedMusic);
      });
    return () => {
      active = false;
    };
  }, [hasCustomAudio, trimmedMusic]);

  // Setup hidden YouTube player when custom YouTube URL is set
  useEffect(() => {
    if (!isYoutube || !ytVideoId) return;

    const initYt = () => {
      if (!(window as any).YT || !(window as any).YT.Player) return;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
      }
      ytPlayerRef.current = new (window as any).YT.Player('hb-yt-hidden-player', {
        height: '1',
        width: '1',
        videoId: ytVideoId,
        playerVars: {
          autoplay: 0,
          loop: 1,
          playlist: ytVideoId,
          controls: 0,
          playsinline: 1
        },
        events: {
          onReady: () => {
            ytReadyRef.current = true;
          },
          onStateChange: (ev: any) => {
            if (ev.data === 1) setMusicPlaying(true);
            else if (ev.data === 2 || ev.data === 0) setMusicPlaying(false);
          }
        }
      });
    };

    if ((window as any).YT && (window as any).YT.Player) {
      initYt();
    } else {
      const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existing) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
      const prevCb = (window as any).onYouTubeIframeAPIReady;
      (window as any).onYouTubeIframeAPIReady = () => {
        if (prevCb) prevCb();
        initYt();
      };
    }

    return () => {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
        ytReadyRef.current = false;
      }
    };
  }, [isYoutube, ytVideoId]);

  // Subscribe to built-in music box melody state if no custom URL is configured
  useEffect(() => {
    if (trimmedMusic) return;
    const unsub = happyBirthdaySound.subscribe((playing) => {
      setMusicPlaying(playing);
    });
    return () => unsub();
  }, [trimmedMusic]);

  const startMusic = () => {
    if (activeData.musicEnabled === false || isMuted) return;
    if (isYoutube) {
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.playVideo();
          setMusicPlaying(true);
        } catch {
          // ignore
        }
      }
    } else if (hasCustomAudio) {
      if (audioRef.current && resolvedAudioSrc) {
        audioRef.current
          .play()
          .then(() => setMusicPlaying(true))
          .catch(() => setMusicPlaying(false));
      }
    } else {
      happyBirthdaySound.startBirthdayMelody();
    }
  };

  const pauseMusic = () => {
    if (isYoutube && ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // ignore
      }
    } else if (hasCustomAudio && audioRef.current) {
      audioRef.current.pause();
    }
    happyBirthdaySound.stopMelody();
    setMusicPlaying(false);
  };

  const toggleMusic = () => {
    if (musicPlaying) {
      pauseMusic();
    } else {
      if (isMuted) {
        setIsMuted(false);
        happyBirthdaySound.setMuted(false);
      }
      startMusic();
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    happyBirthdaySound.setMuted(nextMuted);
    if (nextMuted) {
      pauseMusic();
    } else {
      startMusic();
    }
  };

  // Typewriter effect on Letter screen
  useEffect(() => {
    if (stage !== 'letter') return;
    const fullText = activeData.letterBody || '';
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
      const ch = fullText[currentIdx];
      currentIdx += 1;
      setTypedIndex(currentIdx);

      if (!/\s/.test(ch)) {
        nonWsCountRef.current += 1;
        if (nonWsCountRef.current % 3 === 1) {
          happyBirthdaySound.playTypewriterTick();
        }
      }

      let delay = 36;
      if (ch === '\n') delay = 200;
      else if (/[.!?။၊,…]/.test(ch)) delay = 160;

      timeoutId = window.setTimeout(step, delay);
    };

    timeoutId = window.setTimeout(step, 260);
    return () => window.clearTimeout(timeoutId);
  }, [stage, activeData.letterBody]);

  // Confetti celebration on Finale Kiss screen
  useEffect(() => {
    if (stage === 'kiss') {
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { y: 0.55 },
        colors: ['#f43f5e', '#fb7185', '#fbcfe8', '#fde047', '#ffffff']
      });
    }
  }, [stage]);

  const stopMicListening = () => {
    micRequestingRef.current = false;
    if (micRafRef.current !== null) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      micStreamRef.current = null;
    }
    if (micAudioCtxRef.current) {
      try {
        if (micAudioCtxRef.current.state !== 'closed') {
          micAudioCtxRef.current.close().catch(() => {});
        }
      } catch {
        // ignore
      }
      micAudioCtxRef.current = null;
    }
    setBlowIntensity(0);
    setMicStatus((prev) => (prev === 'listening' || prev === 'requesting' ? 'idle' : prev));
  };

  const handleBlowCandle = () => {
    if (!candleLitRef.current) return;
    candleLitRef.current = false;
    setCandleLit(false);
    stopMicListening();
    happyBirthdaySound.playCandleBlow();
    confetti({
      particleCount: 75,
      spread: 70,
      origin: { y: 0.52 },
      colors: ['#ff477e', '#fbbf24', '#fbcfe8', '#ffffff']
    });
  };

  const startMicListening = async () => {
    if (!candleLitRef.current) return;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicStatus('unsupported');
      return;
    }
    if (micStreamRef.current) {
      setMicStatus('listening');
      return;
    }
    if (micRequestingRef.current) return;

    micRequestingRef.current = true;
    setMicStatus('requesting');
    try {
      let stream: MediaStream;
      try {
        // Disable noiseSuppression so real "phoo" breath air noise isn't filtered out
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          }
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      micRequestingRef.current = false;

      if (!candleLitRef.current || stageRef.current !== 'cake') {
        stream.getTracks().forEach((t) => t.stop());
        setMicStatus('idle');
        return;
      }

      micStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      micAudioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.25;
      source.connect(analyser);

      const timeData = new Uint8Array(analyser.fftSize);
      const freqData = new Uint8Array(analyser.frequencyBinCount);

      let frameCount = 0;
      let noiseFloor = 0.04;
      let blowAccum = 0;
      let smoothedIntensity = 0;

      setMicStatus('listening');

      const tick = () => {
        if (!micStreamRef.current || !candleLitRef.current) return;

        analyser.getByteTimeDomainData(timeData);
        let sumSq = 0;
        for (let i = 0; i < timeData.length; i++) {
          const sample = (timeData[i] - 128) / 128;
          sumSq += sample * sample;
        }
        const rms = Math.sqrt(sumSq / timeData.length);

        analyser.getByteFrequencyData(freqData);
        const lowMidBins = Math.min(28, freqData.length);
        let freqSum = 0;
        for (let i = 1; i < lowMidBins; i++) {
          freqSum += freqData[i];
        }
        const freqAvg = freqSum / (Math.max(1, lowMidBins - 1) * 255);

        const level = rms * 1.45 + freqAvg * 0.45;
        frameCount += 1;

        if (frameCount <= 18) {
          noiseFloor = Math.min(0.14, Math.max(0.02, noiseFloor * 0.8 + level * 0.2));
        }

        const threshold = Math.max(0.085, noiseFloor + 0.06);
        const rawRatio = Math.max(0, Math.min(1, (level - noiseFloor * 0.9) / (threshold * 1.35)));
        smoothedIntensity = smoothedIntensity * 0.6 + rawRatio * 0.4;
        setBlowIntensity(smoothedIntensity);

        if (level > threshold) {
          blowAccum += (level - threshold) * 3.1 + 0.055;
        } else {
          blowAccum = Math.max(0, blowAccum - 0.055);
          if (frameCount > 18 && level < threshold * 0.85) {
            noiseFloor = noiseFloor * 0.98 + level * 0.02;
          }
        }

        if (blowAccum >= 1) {
          handleBlowCandle();
          return;
        }

        micRafRef.current = requestAnimationFrame(tick);
      };

      micRafRef.current = requestAnimationFrame(tick);
    } catch (err: any) {
      micRequestingRef.current = false;
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setMicStatus('denied');
      } else {
        setMicStatus('unsupported');
      }
    }
  };

  // Manage mic lifecycle when entering/leaving Cake stage
  useEffect(() => {
    if (stage === 'cake' && candleLit) {
      startMicListening();
    } else {
      stopMicListening();
    }
    return () => {
      stopMicListening();
    };
  }, [stage, candleLit]);

  const goToStage = (next: BirthdayStage) => {
    happyBirthdaySound.playSoftClick();
    setStage(next);
  };

  const goBackStage = () => {
    happyBirthdaySound.playSoftClick();
    const idx = STAGE_ORDER.indexOf(stage);
    if (idx > 0) {
      setStage(STAGE_ORDER[idx - 1]);
    }
  };

  const handleReplay = () => {
    happyBirthdaySound.playSoftClick();
    stopMicListening();
    setCandleLit(true);
    setLightboxIndex(null);
    setStage('intro');
  };

  const handleRelightCandle = () => {
    happyBirthdaySound.playSoftClick();
    candleLitRef.current = true;
    setCandleLit(true);
    startMicListening();
  };

  const handleFastRead = () => {
    happyBirthdaySound.playSoftClick();
    setTypedIndex((activeData.letterBody || '').length);
    setTypingDone(true);
  };

  const visibleLetterText = (activeData.letterBody || '').slice(0, typedIndex);

  return (
    <div
      className="min-h-[100dvh] w-full relative overflow-x-hidden flex items-center justify-center p-3 sm:p-6"
      style={{
        fontFamily: "'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif",
        background:
          'radial-gradient(circle at 50% 25%, #ffffff 0%, #fff4f7 48%, #ffe7ef 100%)'
      }}
    >
      {/* Hidden YouTube / HTML5 Audio Players */}
      {isYoutube && (
        <div className="fixed -left-[9999px] -top-[9999px] w-px h-px opacity-0 pointer-events-none">
          <div id="hb-yt-hidden-player" />
        </div>
      )}
      {hasCustomAudio && resolvedAudioSrc && (
        <audio
          ref={audioRef}
          src={resolvedAudioSrc}
          loop
          playsInline
          onEnded={() => setMusicPlaying(false)}
          className="hidden"
        />
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 text-rose-500">
          <div className="w-10 h-10 border-3 border-rose-200 border-t-[#e11d48] rounded-full animate-spin" />
          <p className="text-xs font-bold animate-pulse">မွေးနေ့လက်ဆောင်လေး ဖွင့်နေပါသည်...</p>
        </div>
      ) : notFound ? (
        <div className="w-full max-w-sm bg-white rounded-[28px] border border-rose-100 shadow-xl p-7 text-center space-y-4">
          <div className="w-24 h-24 mx-auto rounded-2xl overflow-hidden bg-rose-50 p-2">
            <img
              src={HB_DEFAULT_ASSETS.introHug}
              alt="Not found"
              className="w-full h-full object-contain mix-blend-multiply"
            />
          </div>
          <h2 className="text-lg font-extrabold text-stone-900">စာမျက်နှာ ရှာမတွေ့ပါ 🥺</h2>
          <p className="text-xs text-stone-500 leading-relaxed">
            လိပ်စာ မှားယွင်းနေခြင်း သို့မဟုတ် ဤ Link ကို မဖန်တီးရသေးခြင်း ဖြစ်နိုင်ပါတယ်။
          </p>
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={() => navigate('/happy-birthday/default')}
              className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#ff2d6b] to-[#be123c] text-white text-xs font-bold shadow-md cursor-pointer"
            >
              Demo စမ်းကြည့်မည် 🎂
            </button>
            <button
              type="button"
              onClick={() => navigate('/cms')}
              className="w-full py-2.5 rounded-full bg-rose-50 text-rose-600 text-xs font-bold cursor-pointer"
            >
              CMS စီမံခန့်ခွဲမှုသို့ သွားမည်
            </button>
          </div>
        </div>
      ) : (
        <div className="relative z-10 w-full max-w-[390px] sm:max-w-[435px] pt-4 pb-6">
          {/* Top Centered Diagonal Striped Pink Washi Tape */}
          <div
            aria-hidden="true"
            className="mx-auto w-24 h-5 -mb-2.5 relative z-20 rounded-[2px] shadow-xs rotate-[-1deg] border border-white/60"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, #fbcfe8 0px, #fbcfe8 6px, #fdf2f8 6px, #fdf2f8 12px)'
            }}
          />

          {/* Main Washi-Taped White Card */}
          <div className="relative rounded-[28px] sm:rounded-[32px] bg-white shadow-[0_24px_60px_rgba(244,63,94,0.12),0_4px_16px_rgba(0,0,0,0.03)] border border-rose-100/90 px-5 sm:px-7 pt-5 pb-7 overflow-hidden">
            {/* Header Control Row */}
            <div className="flex items-center justify-between mb-1 min-h-[36px]">
              {stage === 'intro' ? (
                <span className="w-9 h-9 flex items-center justify-center text-rose-300">
                  <Sparkles size={16} />
                </span>
              ) : (
                <button
                  type="button"
                  onClick={goBackStage}
                  aria-label="Back"
                  className="w-9 h-9 rounded-full bg-rose-50/70 hover:bg-rose-100 border border-rose-200/70 text-rose-500 flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                >
                  <ArrowLeft size={15} />
                </button>
              )}

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
                  musicPlaying && !isMuted
                    ? 'bg-rose-100/90 border-rose-300 text-[#e11d48]'
                    : 'bg-rose-50/70 hover:bg-rose-100 border-rose-200/70 text-rose-500'
                }`}
              >
                {isMuted ? (
                  <VolumeX size={15} />
                ) : (
                  <Volume2 size={15} className={musicPlaying ? 'animate-pulse' : ''} />
                )}
              </button>
            </div>

            <AnimatePresence mode="wait">
              {/* ==================================================
                  SCREEN 1: INTRO SURPRISE
                  ================================================== */}
              {stage === 'intro' && (
                <motion.div
                  key="intro"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.24 }}
                  className="text-center space-y-4 pt-0.5"
                >
                  <div className="flex justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-50/90 border border-rose-200/80 text-[#e11d48] text-[11px] font-bold shadow-2xs">
                      <span>✨</span>
                      <span>{activeData.introBadge}</span>
                    </span>
                  </div>

                  <h1 className="text-[24px] sm:text-[26px] font-extrabold text-stone-900 leading-snug">
                    {activeData.introTitle}
                  </h1>

                  {/* Pale-yellow taped Polaroid sticker box */}
                  <div className="flex flex-col items-center">
                    <div
                      aria-hidden="true"
                      className="w-12 h-3.5 -mb-1.5 relative z-10 rounded-[2px] bg-amber-100/90 border border-amber-200/70 shadow-2xs rotate-[-1deg]"
                    />
                    <div className="w-[210px] sm:w-[225px] bg-white rounded-2xl border border-rose-100 shadow-[0_10px_28px_rgba(244,63,94,0.08)] p-2.5">
                      <div className="w-full aspect-square rounded-xl bg-[#fff5f7] overflow-hidden flex items-center justify-center p-2">
                        <HappyBirthdayMedia
                          src={activeData.introStickerUrl}
                          fallbackSrc={HB_DEFAULT_ASSETS.introHug}
                          alt={activeData.introStickerCaption}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      {activeData.introStickerCaption && (
                        <p className="text-[11px] font-bold text-[#fb7185] pt-2 pb-0.5 truncate">
                          {activeData.introStickerCaption}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="text-[12.5px] sm:text-[13.5px] text-stone-600 leading-relaxed px-2">
                    {activeData.introBody}
                  </p>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (!musicPlaying && !isMuted) {
                          startMusic();
                        }
                        goToStage('wishes');
                      }}
                      className="w-full max-w-[240px] mx-auto py-3 px-6 rounded-full bg-gradient-to-r from-[#ff2d6b] via-[#e11d48] to-[#be123c] hover:brightness-105 text-white text-sm font-bold shadow-[0_10px_24px_rgba(225,29,72,0.34)] active:scale-95 transition-all cursor-pointer"
                    >
                      {activeData.introButtonText}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ==================================================
                  SCREEN 2: BIRTHDAY WISHES
                  ================================================== */}
              {stage === 'wishes' && (
                <motion.div
                  key="wishes"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.24 }}
                  className="text-center space-y-4"
                >
                  <div className="flex justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-50/90 border border-rose-200/80 text-[#e11d48] text-[11px] font-bold shadow-2xs">
                      <span>✨</span>
                      <span>{activeData.wishesBadge}</span>
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-[22px] font-extrabold text-stone-900 leading-snug px-2">
                    {activeData.wishesTitle}
                  </h2>

                  {/* Pale-pink taped Polaroid sticker box */}
                  <div className="flex flex-col items-center">
                    <div
                      aria-hidden="true"
                      className="w-12 h-3.5 -mb-1.5 relative z-10 rounded-[2px] bg-rose-100/95 border border-rose-200/70 shadow-2xs rotate-[1deg]"
                    />
                    <div className="w-[210px] sm:w-[225px] bg-white rounded-2xl border border-rose-100 shadow-[0_10px_28px_rgba(244,63,94,0.08)] p-2.5">
                      <div className="w-full aspect-square rounded-xl bg-[#fff5f7] overflow-hidden flex items-center justify-center p-2">
                        <HappyBirthdayMedia
                          src={activeData.wishesStickerUrl}
                          fallbackSrc={HB_DEFAULT_ASSETS.wishesHearts}
                          alt={activeData.wishesStickerCaption}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      {activeData.wishesStickerCaption && (
                        <p className="text-[11px] font-bold text-[#fb7185] pt-2 pb-0.5 truncate">
                          {activeData.wishesStickerCaption}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Highlight Wish Quote Box */}
                  <div className="rounded-2xl bg-rose-50/80 border border-rose-200/90 px-4 py-3 space-y-1 shadow-2xs">
                    <p className="text-base sm:text-lg font-extrabold text-[#e11d48] leading-snug">
                      {activeData.wishesHighlightTitle}
                    </p>
                    {activeData.wishesHighlightSubtitle && (
                      <p className="text-xs text-rose-600 font-medium leading-relaxed">
                        {activeData.wishesHighlightSubtitle}
                      </p>
                    )}
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => goToStage('melody')}
                      className="w-full max-w-[240px] mx-auto py-3 px-6 rounded-full bg-gradient-to-r from-[#ff2d6b] via-[#e11d48] to-[#be123c] hover:brightness-105 text-white text-sm font-bold shadow-[0_10px_24px_rgba(225,29,72,0.34)] active:scale-95 transition-all cursor-pointer"
                    >
                      {activeData.wishesButtonText}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ==================================================
                  SCREEN 3: BIRTHDAY MELODY (CLICK STICKER)
                  ================================================== */}
              {stage === 'melody' && (
                <motion.div
                  key="melody"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.24 }}
                  className="text-center space-y-4"
                >
                  <div className="flex justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-50/90 border border-rose-200/80 text-[#e11d48] text-[11px] font-bold shadow-2xs">
                      <span>✨</span>
                      <span>{activeData.melodyBadge}</span>
                    </span>
                  </div>

                  <h2 className="text-[16px] sm:text-[18px] font-extrabold text-stone-900 leading-relaxed px-1">
                    {activeData.melodyTitle}
                  </h2>

                  <p className="text-xs font-bold text-[#e11d48] flex items-center justify-center gap-1">
                    <span>{activeData.melodyPromptText}</span>
                  </p>

                  {/* Interactive Tappable Guitar Sticker Box */}
                  <div className="py-1 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        happyBirthdaySound.playSoftClick();
                        toggleMusic();
                      }}
                      className={`relative w-44 h-44 sm:w-48 sm:h-48 rounded-2xl bg-white border-2 transition-all cursor-pointer p-2.5 flex items-center justify-center shadow-[0_10px_28px_rgba(244,63,94,0.12)] active:scale-95 ${
                        musicPlaying
                          ? 'border-[#ff2d6b] ring-4 ring-rose-100 scale-[1.03]'
                          : 'border-rose-200 hover:border-rose-300'
                      }`}
                    >
                      {musicPlaying && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: [0.6, 1, 0.6], y: [-2, -8, -2] }}
                          transition={{ repeat: Infinity, duration: 1.4 }}
                          className="absolute -top-3 -right-2 px-2 py-0.5 rounded-full bg-[#ff2d6b] text-white text-[10px] font-bold flex items-center gap-1 shadow-md"
                        >
                          <Music size={10} />
                          <span>Playing ♪</span>
                        </motion.div>
                      )}
                      <HappyBirthdayMedia
                        src={activeData.melodyStickerUrl}
                        fallbackSrc={HB_DEFAULT_ASSETS.guitarPanda}
                        alt="Birthday Melody Sticker"
                        className={`w-full h-full object-contain ${
                          musicPlaying ? 'animate-[bounce_2s_ease-in-out_infinite]' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        stageRef.current = 'cake';
                        goToStage('cake');
                        if (candleLitRef.current) {
                          startMicListening();
                        }
                      }}
                      className="w-full max-w-[260px] mx-auto py-3 px-6 rounded-full bg-gradient-to-r from-[#ff2d6b] via-[#e11d48] to-[#be123c] hover:brightness-105 text-white text-sm font-bold shadow-[0_10px_24px_rgba(225,29,72,0.34)] active:scale-95 transition-all cursor-pointer"
                    >
                      {activeData.melodyButtonText}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ==================================================
                  SCREEN 4: MAKE A WISH (INTERACTIVE CAKE)
                  ================================================== */}
              {stage === 'cake' && (
                <motion.div
                  key="cake"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.24 }}
                  className="text-center space-y-3.5"
                >
                  <div className="flex justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-50/90 border border-rose-200/80 text-[#e11d48] text-[11px] font-bold shadow-2xs">
                      <span>✨</span>
                      <span>{activeData.cakeBadge}</span>
                    </span>
                  </div>

                  <h2 className="text-[17px] sm:text-[19px] font-extrabold text-stone-900 leading-snug px-1">
                    {activeData.cakeTitle}
                  </h2>

                  <p className="text-[11.5px] text-stone-500 leading-relaxed px-3">
                    {activeData.cakeSubtitle}
                  </p>

                  {/* Interactive 3-Tier Birthday Cake */}
                  <div className="py-1">
                    <HappyBirthdayCake
                      lit={candleLit}
                      blowIntensity={blowIntensity}
                      customStickerUrl={activeData.cakeStickerUrl}
                    />
                  </div>

                  {/* Real Microphone Breath Status & Meter */}
                  <div className="max-w-[300px] mx-auto">
                    {candleLit ? (
                      micStatus === 'listening' ? (
                        <div className="rounded-2xl bg-rose-50/90 border border-rose-200/90 px-3.5 py-2 space-y-1.5">
                          <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#e11d48]">
                            <Mic size={13} className="animate-pulse shrink-0" />
                            <span>ဖုန်း Mic ထဲသို့ &quot;ဖူး&quot; ဆိုပြီး လေနဲ့မှုတ်လိုက်ပါ</span>
                          </div>
                          <div className="w-full h-1.5 bg-rose-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#fb7185] to-[#e11d48] rounded-full transition-all duration-75"
                              style={{ width: `${Math.min(100, Math.round(blowIntensity * 100))}%` }}
                            />
                          </div>
                        </div>
                      ) : micStatus === 'requesting' ? (
                        <div className="rounded-2xl bg-rose-50/80 border border-rose-200/80 px-3 py-2 text-[11px] font-semibold text-rose-600">
                          🎙️ Mic ဖွင့်နေပါသည်... (Allow နှိပ်ပေးပါ)
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={startMicListening}
                          className="w-full rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3.5 py-2 flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#e11d48] transition-colors cursor-pointer"
                        >
                          {micStatus === 'denied' ? <MicOff size={13} /> : <Mic size={13} />}
                          <span>
                            {micStatus === 'denied'
                              ? 'Mic ခွင့်ပြုချက် ပြန်ဖွင့်ပြီး ဖူးမှုတ်မယ်'
                              : '🎙️ Mic ဖွင့်ပြီး တကယ်လေနဲ့မှုတ်မယ်'}
                          </span>
                        </button>
                      )
                    ) : (
                      <div className="rounded-2xl bg-rose-50/90 border border-rose-200 px-3.5 py-2 text-[11.5px] font-bold text-[#be123c]">
                        ✨ ဆုတောင်းပြည့်ပါစေ 🎂 မီးငြိမ်းသွားပါပြီ!
                      </div>
                    )}
                  </div>

                  {/* Blow & Relight Action Pills */}
                  <div className="grid grid-cols-2 gap-2.5 max-w-[300px] mx-auto">
                    <button
                      type="button"
                      onClick={handleBlowCandle}
                      className="py-2.5 px-3 rounded-full bg-[#ff1f6d] hover:bg-[#e11d48] text-white text-xs font-bold shadow-md active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                    >
                      {activeData.cakeBlowButtonText}
                    </button>
                    <button
                      type="button"
                      onClick={handleRelightCandle}
                      className="py-2.5 px-3 rounded-full bg-white hover:bg-rose-50 border border-rose-200 text-[#e11d48] text-xs font-bold shadow-2xs active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                    >
                      {activeData.cakeRelightButtonText}
                    </button>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => goToStage('letter')}
                      className="w-full max-w-[225px] mx-auto py-3 px-6 rounded-full bg-gradient-to-r from-[#ff2d6b] via-[#e11d48] to-[#be123c] hover:brightness-105 text-white text-sm font-bold shadow-[0_10px_24px_rgba(225,29,72,0.34)] active:scale-95 transition-all cursor-pointer"
                    >
                      {activeData.cakeNextButtonText}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ==================================================
                  SCREEN 5: BIRTHDAY LOVE LETTER (LINED NOTEBOOK)
                  ================================================== */}
              {stage === 'letter' && (
                <motion.div
                  key="letter"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.24 }}
                  className="text-center space-y-3.5"
                >
                  <div className="flex justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-50/90 border border-rose-200/80 text-[#e11d48] text-[11px] font-bold shadow-2xs">
                      <span>🎫</span>
                      <span>{activeData.letterBadge}</span>
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 leading-snug">
                      {activeData.letterTitle}
                    </h2>
                    {activeData.letterTitleEmoji && (
                      <div className="text-2xl">{activeData.letterTitleEmoji}</div>
                    )}
                  </div>

                  {/* Pink Lined Notebook Letter Card */}
                  <div
                    className="relative text-left rounded-2xl border border-rose-200/80 bg-[#fffdfd] px-4 pt-3.5 pb-5 min-h-[210px] max-h-[280px] overflow-y-auto shadow-inner"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(251, 113, 133, 0.22) 27px, rgba(251, 113, 133, 0.22) 28px)'
                    }}
                  >
                    {/* Top-right AIR MAIL stamp */}
                    <div className="float-right ml-2 mb-1 px-2 py-1 rounded border border-dashed border-rose-300 bg-rose-50/90 text-[9px] font-extrabold text-rose-500 text-center leading-tight rotate-[3deg] select-none">
                      <div className="text-[10px]">❤️</div>
                      <div className="whitespace-pre-line">{activeData.letterAirMailLabel || 'AIR\nMAIL'}</div>
                    </div>

                    {/* Fast Read Toggle Pill */}
                    {!typingDone && (
                      <button
                        type="button"
                        onClick={handleFastRead}
                        className="mb-2.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white hover:bg-rose-50 border border-rose-200 text-[#e11d48] text-[11px] font-semibold shadow-2xs cursor-pointer"
                      >
                        {activeData.letterFastReadText}
                      </button>
                    )}

                    {/* Bold Red Intro Highlight */}
                    {activeData.letterHighlight && (
                      <p className="text-[13.5px] font-extrabold text-[#be123c] leading-[28px] mb-1">
                        {activeData.letterHighlight}
                      </p>
                    )}

                    {/* Typewriter Letter Body */}
                    <p className="whitespace-pre-wrap text-[13px] text-stone-700 font-medium leading-[28px]">
                      {visibleLetterText}
                      {!typingDone && (
                        <span className="inline-block w-2 h-4 bg-[#e11d48] ml-0.5 align-middle animate-pulse" />
                      )}
                    </p>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (!typingDone) {
                          handleFastRead();
                        } else {
                          goToStage('kiss');
                        }
                      }}
                      className="w-full max-w-[200px] mx-auto py-3 px-6 rounded-full bg-gradient-to-r from-[#ff2d6b] via-[#e11d48] to-[#be123c] hover:brightness-105 text-white text-sm font-bold shadow-[0_10px_24px_rgba(225,29,72,0.34)] active:scale-95 transition-all cursor-pointer"
                    >
                      {activeData.letterButtonText}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ==================================================
                  SCREEN 6: FINALE KISS & WISH
                  ================================================== */}
              {stage === 'kiss' && (
                <motion.div
                  key="kiss"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.24 }}
                  className="text-center space-y-4"
                >
                  <div className="flex justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-50/90 border border-rose-200/80 text-[#e11d48] text-[11px] font-bold shadow-2xs">
                      <span>✨</span>
                      <span>{activeData.kissBadge}</span>
                    </span>
                  </div>

                  <h2 className="text-[17px] sm:text-[19px] font-extrabold text-stone-900 leading-snug px-1">
                    {activeData.kissTitle}
                  </h2>

                  {/* Framed Kiss Sticker Box */}
                  <div className="w-48 h-48 sm:w-52 sm:h-52 mx-auto rounded-2xl bg-rose-50/50 border-2 border-rose-200 shadow-[0_10px_28px_rgba(244,63,94,0.12)] p-2.5 flex items-center justify-center overflow-hidden">
                    <HappyBirthdayMedia
                      src={activeData.kissStickerUrl}
                      fallbackSrc={HB_DEFAULT_ASSETS.kissBears}
                      alt="Birthday Kiss Sticker"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <p className="text-lg sm:text-xl font-extrabold text-[#ff1f6d] leading-snug px-2">
                    {activeData.kissBottomWishText}
                  </p>

                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => goToStage('memories')}
                      className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-[#ff1f6d] via-[#ff2d78] to-[#e11d48] hover:brightness-105 text-white text-xs sm:text-[13px] font-bold shadow-[0_10px_24px_rgba(255,31,109,0.34)] active:scale-95 transition-all cursor-pointer"
                    >
                      {activeData.kissButtonText}
                    </button>

                    <button
                      type="button"
                      onClick={handleReplay}
                      className="text-xs font-semibold text-rose-400 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      {activeData.kissReplayText}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ==================================================
                  SCREEN 7: SWEET MEMORY PHOTOS (3 TO 6 PHOTOS)
                  ================================================== */}
              {stage === 'memories' && (() => {
                const memPhotos =
                  Array.isArray(activeData.memoryPhotos) && activeData.memoryPhotos.length > 0
                    ? activeData.memoryPhotos.slice(0, 6)
                    : DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos;
                return (
                  <motion.div
                    key="memories"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.24 }}
                    className="text-center space-y-3.5"
                  >
                    <div className="flex justify-center">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-50/90 border border-rose-200/80 text-[#e11d48] text-[11px] font-bold shadow-2xs">
                        <span>📸</span>
                        <span>{activeData.memoriesBadge}</span>
                      </span>
                    </div>

                    <h2 className="text-[18px] sm:text-[20px] font-extrabold text-stone-900 leading-snug">
                      {activeData.memoriesTitle}
                    </h2>

                    {/* Polaroid Washi-Taped Grid (3 to 6 photos) */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      {memPhotos.map((photo, idx) => {
                        const isOddLast = memPhotos.length % 2 === 1 && idx === memPhotos.length - 1;
                        const tilt = idx % 2 === 0 ? 'rotate-[-1.2deg]' : 'rotate-[1.2deg]';
                        return (
                          <button
                            key={photo.id || idx}
                            type="button"
                            onClick={() => {
                              happyBirthdaySound.playSoftClick();
                              setLightboxIndex(idx);
                            }}
                            className={`group relative bg-white rounded-2xl border border-rose-100 shadow-[0_8px_20px_rgba(244,63,94,0.1)] p-2 pb-2.5 transition-all hover:scale-[1.03] hover:border-rose-300 active:scale-95 cursor-pointer ${tilt} ${
                              isOddLast ? 'col-span-2 max-w-[185px] mx-auto w-full' : 'w-full'
                            }`}
                          >
                            {/* Mini washi tape */}
                            <div
                              aria-hidden="true"
                              className={`mx-auto w-9 h-2.5 -mt-3 mb-1.5 rounded-[2px] border shadow-2xs ${
                                idx % 2 === 0
                                  ? 'bg-amber-100/95 border-amber-200/70'
                                  : 'bg-rose-100/95 border-rose-200/70'
                              }`}
                            />
                            <div className="w-full aspect-square rounded-xl bg-[#fff5f7] overflow-hidden flex items-center justify-center">
                              <HappyBirthdayMedia
                                src={photo.url}
                                fallbackSrc={
                                  DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos[idx % 3].url
                                }
                                alt={photo.caption || `Memory ${idx + 1}`}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                            {photo.caption && (
                              <p className="text-[10.5px] font-bold text-[#fb7185] pt-1.5 truncate px-0.5">
                                {photo.caption}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleReplay}
                        className="inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-full bg-white hover:bg-rose-50 border border-rose-200 text-[#be123c] text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
                      >
                        {activeData.memoriesButtonText || activeData.kissReplayText || '↺ အစကနေ ပြန်ကြည့်မည်'}
                      </button>
                    </div>
                  </motion.div>
                );
              })()}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Lightbox Modal for Memory Photos */}
      <AnimatePresence>
        {lightboxIndex !== null && (() => {
          const memPhotos =
            Array.isArray(activeData.memoryPhotos) && activeData.memoryPhotos.length > 0
              ? activeData.memoryPhotos.slice(0, 6)
              : DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos;
          const activePhoto = memPhotos[lightboxIndex] || memPhotos[0];
          if (!activePhoto) return null;
          return (
            <motion.div
              key="hb-lightbox"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxIndex(null)}
              className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-sm bg-white rounded-3xl p-3.5 shadow-2xl border border-rose-100 space-y-3"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-white text-rose-500 border border-rose-200 shadow-lg flex items-center justify-center hover:bg-rose-50 cursor-pointer z-10"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>

                <div className="relative w-full aspect-square rounded-2xl bg-[#fff5f7] overflow-hidden flex items-center justify-center">
                  <HappyBirthdayMedia
                    src={activePhoto.url}
                    fallbackSrc={DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos[lightboxIndex % 3].url}
                    alt={activePhoto.caption}
                    className="w-full h-full object-contain"
                  />

                  {memPhotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          happyBirthdaySound.playSoftClick();
                          setLightboxIndex((lightboxIndex - 1 + memPhotos.length) % memPhotos.length);
                        }}
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-rose-500 shadow-md flex items-center justify-center cursor-pointer"
                        aria-label="Previous photo"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          happyBirthdaySound.playSoftClick();
                          setLightboxIndex((lightboxIndex + 1) % memPhotos.length);
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-rose-500 shadow-md flex items-center justify-center cursor-pointer"
                        aria-label="Next photo"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </>
                  )}
                </div>

                <div className="text-center space-y-1 pb-1">
                  {activePhoto.caption && (
                    <p className="text-sm font-bold text-[#e11d48]">{activePhoto.caption}</p>
                  )}
                  <p className="text-[11px] text-rose-400 font-semibold">
                    {lightboxIndex + 1} / {memPhotos.length}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
};
