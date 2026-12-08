import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Music,
  VolumeX,
  Lock,
  Snowflake,
  Heart,
  ChevronDown,
  ChevronUp,
  Settings
} from 'lucide-react';
import { ChristmasSite } from './types';
import { subscribeChristmasSite } from './christmasFirebase';
import { DEFAULT_CHRISTMAS_SITE } from './defaultData';
import { TartanRibbonBow, FestiveDivider } from './components/ChristmasArt';
import { SnowEffect } from './components/SnowEffect';
import { ChristmasMusicPlayer } from './components/ChristmasMusicPlayer';
import { ChristmasTreeCollage } from './components/ChristmasTreeCollage';
import { ChristmasLetterEnvelope } from './components/ChristmasLetterEnvelope';
import { christmasSound } from './christmasSound';

export const ChristmasPublicPage: React.FC = () => {
  const { siteId } = useParams<{ siteId?: string }>();
  const [site, setSite] = useState<ChristmasSite>(DEFAULT_CHRISTMAS_SITE);
  const [loading, setLoading] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);

  // Passcode lock state
  const [isUnlocked, setIsUnlocked] = useState(true);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);

  useEffect(() => {
    const unsub = subscribeChristmasSite(siteId, (data, isLoading) => {
      if (data) {
        setSite(data);
        if (data.settings?.passcode && data.settings.passcode.trim().length >= 4) {
          setIsUnlocked(false);
        } else {
          setIsUnlocked(true);
        }
        if (data.settings?.enableSnow !== undefined) {
          setSnowEnabled(data.settings.enableSnow);
        }
      }
      setLoading(isLoading);
    });
    return () => unsub();
  }, [siteId]);

  useEffect(() => {
    const unsub = christmasSound.subscribe((playing) => {
      setMusicPlaying(playing);
    });
    const onMusicState = (ev: Event) => {
      const customEv = ev as CustomEvent<{ isPlaying?: boolean }>;
      if (typeof customEv.detail?.isPlaying === 'boolean') {
        setMusicPlaying(customEv.detail.isPlaying);
      }
    };
    window.addEventListener('christmas-music-state', onMusicState);
    return () => {
      unsub();
      window.removeEventListener('christmas-music-state', onMusicState);
    };
  }, []);

  const handleKeypadPress = (digit: string) => {
    christmasSound.playClick();
    if (enteredPin.length >= 6) return;
    const next = enteredPin + digit;
    setEnteredPin(next);
    setPinError(false);

    const required = site.settings.passcode.trim();
    if (next.length === required.length) {
      if (next === required) {
        christmasSound.playChristmasSparkle();
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
        setIsUnlocked(true);
        window.setTimeout(() => {
          window.dispatchEvent(new Event('christmas-play-music'));
        }, 120);
      } else {
        setPinError(true);
        window.setTimeout(() => {
          setEnteredPin('');
        }, 500);
      }
    }
  };

  const handleBackspace = () => {
    christmasSound.playClick();
    setEnteredPin((prev) => prev.slice(0, -1));
    setPinError(false);
  };

  const scrollToSection = (id: string) => {
    christmasSound.playClick();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStartExperience = () => {
    christmasSound.playChristmasSparkle();
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 } });
    if (!musicPlaying) {
      window.dispatchEvent(new Event('christmas-play-music'));
    }
    scrollToSection('music-section');
  };

  const bgColor = site.settings.backgroundColor || '#720510';

  if (loading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center text-white font-serif gap-3 px-4 text-center"
        style={{ backgroundColor: bgColor }}
      >
        <div className="w-12 h-12 border-4 border-amber-300 border-t-transparent rounded-full animate-spin" />
        <p className="text-base font-bold animate-pulse text-amber-200">
          ခရစ္စမတ် လက်ဆောင်လေး ဖွင့်နေပါသည်... 🎄✨
        </p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen relative overflow-x-hidden text-white font-sans selection:bg-red-500 selection:text-white flex flex-col scroll-smooth"
      style={{ backgroundColor: bgColor }}
    >
      {/* Falling Snowfall Canvas */}
      <SnowEffect enabled={snowEnabled} />

      {/* Radial Festive Vignette */}
      <div
        className="pointer-events-none fixed inset-0 opacity-40 z-0"
        style={{
          background: 'radial-gradient(circle at 50% 30%, transparent 20%, #1a0004 100%)'
        }}
      />

      {/* Top Floating Controls Bar */}
      <header className="fixed top-3 inset-x-3 sm:top-4 sm:inset-x-4 z-50 flex items-center justify-end pointer-events-none">
        {/* Right audio + snow toggles */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSnowEnabled(!snowEnabled)}
            aria-label={snowEnabled ? 'Snow off' : 'Snow on'}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/45 hover:bg-black/60 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-lg transition-transform active:scale-90 cursor-pointer"
          >
            <Snowflake
              size={16}
              className={snowEnabled ? 'text-amber-200 animate-spin' : 'text-gray-400'}
              style={{ animationDuration: '8s' }}
            />
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('christmas-toggle-music'))}
            aria-label={musicPlaying ? 'Mute' : 'Play'}
            className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full bg-[#991b1b]/85 hover:bg-[#b91c1c] backdrop-blur-md border border-white/30 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition-transform active:scale-90 cursor-pointer"
          >
            {musicPlaying ? (
              <>
                <Music size={13} className="text-amber-300 animate-pulse" />
                <span className="hidden xs:inline">Music ♪</span>
              </>
            ) : (
              <>
                <VolumeX size={13} className="text-rose-200" />
                <span className="hidden xs:inline">Music Off</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* PASSCODE LOCK SCREEN IF ENABLED AND LOCKED */}
      {!isUnlocked ? (
        <main className="relative z-20 flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#fffaf0] text-[#3e1f0e] rounded-3xl p-6 sm:p-7 shadow-2xl border-4 border-[#e6d5b8] text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-full bg-red-100 border border-red-200 flex items-center justify-center text-red-600 shadow-sm">
              <Lock size={26} />
            </div>

            <div className="space-y-1">
              <h2
                className="text-2xl font-bold text-[#991b1b]"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                Christmas Passcode
              </h2>
              <p className="text-xs text-stone-600 font-myanmar">
                ဖွင့်ကြည့်ရန် လျှို့ဝှက်နံပါတ် PIN ရိုက်ထည့်ပါ
              </p>
            </div>

            {/* PIN Dots */}
            <div className="flex justify-center gap-3 py-1">
              {Array.from({ length: site.settings.passcode.length || 4 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full transition-all ${
                    i < enteredPin.length
                      ? 'bg-red-600 scale-110 shadow-xs'
                      : 'bg-stone-300'
                  } ${pinError ? 'bg-red-500 animate-shake' : ''}`}
                />
              ))}
            </div>

            {site.settings.passcodeHint && (
              <p className="text-[11px] text-[#b45309] font-medium italic">
                {site.settings.passcodeHint}
              </p>
            )}

            {/* Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleKeypadPress(String(num))}
                  className="py-3.5 rounded-2xl bg-white hover:bg-rose-50 border border-stone-200 text-lg font-bold text-stone-800 shadow-xs active:scale-95 transition-all cursor-pointer"
                >
                  {num}
                </button>
              ))}
              <div />
              <button
                type="button"
                onClick={() => handleKeypadPress('0')}
                className="py-3.5 rounded-2xl bg-white hover:bg-rose-50 border border-stone-200 text-lg font-bold text-stone-800 shadow-xs active:scale-95 transition-all cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                className="py-3.5 rounded-2xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-xs font-bold text-stone-600 shadow-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center"
              >
                ⌫
              </button>
            </div>
          </div>
        </main>
      ) : (
        /* UNLOCKED: CONTINUOUS SINGLE-PAGE VERTICAL SCROLL EXPERIENCE */
        <main className="relative z-20 flex-1 flex flex-col items-center w-full pb-10">
          {/* ========================================================
              SECTION 1: COVER CARD ("ALL I WANT for Christmas")
              ======================================================== */}
          <section
            id="cover"
            className="w-full min-h-[92vh] sm:min-h-screen flex flex-col items-center justify-center px-3 sm:px-4 pt-14 pb-10 space-y-6 sm:space-y-8 animate-[fadeIn_0.6s_ease-out]"
          >
            {/* VINTAGE SCALLOPED LACE CARD */}
            <div className="relative w-full max-w-[340px] xs:max-w-[400px] sm:max-w-[480px] md:max-w-[500px] bg-[#fffaf0] text-[#3e1f0e] rounded-3xl p-5 xs:p-7 sm:p-9 md:p-10 shadow-[0_25px_60px_rgba(0,0,0,0.6)] border-2 sm:border-4 border-[#e6d5b8] text-center select-none overflow-visible">
              {/* Tartan Plaid Corners Peek */}
              <div
                className="absolute -top-2.5 -left-2.5 sm:-top-3.5 sm:-left-3.5 w-12 h-12 sm:w-16 sm:h-16 rounded-2xl -z-10 shadow-md rotate-6"
                style={{
                  backgroundColor: '#1b4332',
                  backgroundImage: `repeating-linear-gradient(45deg, #991b1b 0, #991b1b 6px, transparent 0, transparent 12px)`
                }}
              />
              <div
                className="absolute -bottom-2.5 -right-2.5 sm:-bottom-3.5 sm:-right-3.5 w-12 h-12 sm:w-16 sm:h-16 rounded-2xl -z-10 shadow-md -rotate-6"
                style={{
                  backgroundColor: '#991b1b',
                  backgroundImage: `repeating-linear-gradient(-45deg, #1b4332 0, #1b4332 6px, transparent 0, transparent 12px)`
                }}
              />

              {/* Top-Right Tartan Ribbon Bow with Bell */}
              <div className="absolute -top-6 -right-5 sm:-top-8 sm:-right-6 z-20 pointer-events-none rotate-12">
                <TartanRibbonBow className="w-20 h-20 sm:w-26 sm:h-26 md:w-28 md:h-28" />
              </div>

              {/* Scalloped Lacy Border Decor */}
              <div className="border-2 border-dashed border-[#d97706]/40 rounded-2xl p-4 xs:p-5 sm:p-7 md:p-8 space-y-3 sm:space-y-4">
                {/* Small Season Tag */}
                <span className="inline-block text-[9px] sm:text-[10px] font-black tracking-[0.2em] text-[#991b1b] uppercase font-serif">
                  ★ SPECIAL HOLIDAY PRESENT ★
                </span>

                {/* Main Title: ALL I WANT for Christmas */}
                <h1
                  className="text-3xl xs:text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#991b1b] tracking-tight leading-[1.08] drop-shadow-xs"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  ALL I WANT
                  <br />
                  <span
                    className="italic font-normal text-rose-700 text-2xl xs:text-3xl sm:text-4xl lg:text-5xl block mt-1"
                    style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                  >
                    for Christmas
                  </span>
                </h1>

                {/* Subtitle */}
                <p className="text-xs sm:text-sm text-stone-600 font-medium max-w-xs mx-auto pt-0.5 leading-relaxed font-myanmar">
                  {site.settings.coverSubtitle || 'I created you a website for Christmas 🎄✨'}
                </p>

                {/* Couple Names */}
                <div className="pt-1.5 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-[#b45309]">
                  <span className="truncate max-w-[120px]">{site.settings.girlfriendName || 'My Baby'}</span>
                  <Heart size={13} className="fill-[#991b1b] text-[#991b1b] shrink-0" />
                  <span className="truncate max-w-[120px]">{site.settings.boyfriendName || 'Your Boy'}</span>
                </div>
              </div>
            </div>

            {/* Scroll Down Trigger Prompt */}
            <div className="flex flex-col items-center space-y-2 pt-2">
              <button
                type="button"
                onClick={handleStartExperience}
                className="px-6 sm:px-8 py-3 sm:py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-stone-900 font-extrabold text-xs sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_32px_rgba(0,0,0,0.5)] transition-all hover:scale-105 active:scale-95"
              >
                <span>လက်ဆောင်လေးများ ဖွင့်ကြည့်မည် 🎁</span>
                <ChevronDown size={18} className="animate-bounce" />
              </button>
            </div>
          </section>

          {/* ========================================================
              SECTION 2: PEPPERMINT TURNTABLE & HOLIDAY PLAYLIST
              ======================================================== */}
          <FestiveDivider title="Holiday Music" icon="🎵" />
          <section id="music-section" className="w-full scroll-mt-14">
            <ChristmasMusicPlayer
              songs={site.songs}
              activeSongId={site.settings.activeSongId}
            />
          </section>

          {/* ========================================================
              SECTION 3: CHRISTMAS TREE COLLAGE OF US
              ======================================================== */}
          <FestiveDivider title="Our Memory Tree" icon="⭐" />
          <section id="tree-section" className="w-full scroll-mt-14">
            <ChristmasTreeCollage
              photos={site.treePhotos}
              girlfriendName={site.settings.girlfriendName}
              boyfriendName={site.settings.boyfriendName}
            />
          </section>

          {/* ========================================================
              SECTION 4: 3D WAX-SEALED LOVE LETTER
              ======================================================== */}
          <FestiveDivider title="North Pole Letter" icon="💌" />
          <section id="letter-section" className="w-full scroll-mt-14">
            <ChristmasLetterEnvelope
              letter={site.letter}
              boyfriendName={site.settings.boyfriendName}
              girlfriendName={site.settings.girlfriendName}
            />
          </section>

          {/* ========================================================
              FOOTER & SCROLL TO TOP
              ======================================================== */}
          <footer className="w-full max-w-lg mx-auto px-4 pt-12 pb-8 text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-rose-300">
              <span>❄️</span>
              <Heart size={14} className="fill-rose-400 text-rose-400" />
              <span>❄️</span>
            </div>

            <p
              className="text-lg sm:text-xl font-bold text-amber-200 tracking-wide font-serif italic"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              Merry Christmas with All My Heart ♥
            </p>



            {/* Scroll back to top button */}
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 active:scale-95 shadow-md"
              >
                <ChevronUp size={15} />
                <span>အပေါ်သို့ပြန်သွားမည် ⌃</span>
              </button>

              <Link
                to="/cms"
                className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-amber-200 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 active:scale-95 shadow-md"
              >
                <Settings size={13} />
                <span>CMS ပြင်မည်</span>
              </Link>
            </div>
          </footer>
        </main>
      )}
    </div>
  );
};
