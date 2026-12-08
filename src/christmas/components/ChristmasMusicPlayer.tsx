import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Youtube,
  Disc,
  ExternalLink,
  Music2
} from 'lucide-react';
import { ChristmasSong } from '../types';
import { ChristmasCassetteTape } from './ChristmasArt';
import { christmasSound } from '../christmasSound';
import { parseChristmasMusicSource, formatSeconds } from '../christmasMusicUtils';
import { resolveAudioUrl } from '../../utils/audioUpload';

interface ChristmasMusicPlayerProps {
  songs: ChristmasSong[];
  activeSongId?: string;
  onSongChange?: (songId: string) => void;
}

export const ChristmasMusicPlayer: React.FC<ChristmasMusicPlayerProps> = ({
  songs,
  activeSongId,
  onSongChange
}) => {
  const safeSongs = songs && songs.length > 0 ? songs : [];
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [audioLoadError, setAudioLoadError] = useState(false);
  const [ytError, setYtError] = useState(false);
  const [resolvedAudioSrc, setResolvedAudioSrc] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytPlayerRef = useRef<any>(null);
  const ytReadyRef = useRef(false);
  const pendingPlayRef = useRef(false);
  const isPlayingRef = useRef(false);
  const currentYtIdRef = useRef('');

  const clampedIdx = currentIdx < safeSongs.length ? currentIdx : 0;
  const activeSong = safeSongs[clampedIdx];
  const parsedSource = useMemo(() => parseChristmasMusicSource(activeSong), [activeSong]);

  // Keep ref in sync for callbacks
  useEffect(() => {
    isPlayingRef.current = isPlaying;
    window.dispatchEvent(
      new CustomEvent('christmas-music-state', { detail: { isPlaying } })
    );
  }, [isPlaying]);

  // Sync activeSongId from props on initial load / CMS change
  useEffect(() => {
    if (activeSongId && safeSongs.length > 0) {
      const foundIdx = safeSongs.findIndex((s) => s.id === activeSongId);
      if (foundIdx !== -1) setCurrentIdx(foundIdx);
    }
  }, [activeSongId, safeSongs]);

  // Reset per-track transient errors and timers when switching songs
  useEffect(() => {
    setAudioLoadError(false);
    setYtError(false);
    setCurrentTime(0);
    setDurationSec(0);
  }, [clampedIdx, parsedSource.raw]);

  // Resolve audio URL (handles firestore-audio: and direct HTTP/MP3 URLs)
  useEffect(() => {
    if (parsedSource.kind !== 'audio' || !parsedSource.audioUrl) {
      setResolvedAudioSrc('');
      return;
    }
    let active = true;
    resolveAudioUrl(parsedSource.audioUrl)
      .then((res) => {
        if (active) setResolvedAudioSrc(res || parsedSource.audioUrl || '');
      })
      .catch(() => {
        if (active) setResolvedAudioSrc(parsedSource.audioUrl || '');
      });
    return () => {
      active = false;
    };
  }, [parsedSource.kind, parsedSource.audioUrl]);

  // Subscribe to music box only when active source is 'none'
  useEffect(() => {
    if (parsedSource.kind !== 'none') return;
    const unsub = christmasSound.subscribe((playing) => {
      setIsPlaying(playing);
    });
    return () => unsub();
  }, [parsedSource.kind]);

  // Advance track helper
  const goToTrack = useCallback(
    (nextIdx: number, autoPlay: boolean) => {
      if (safeSongs.length === 0) return;
      const wrapped = (nextIdx + safeSongs.length) % safeSongs.length;
      pendingPlayRef.current = autoPlay;
      setCurrentIdx(wrapped);
      const nextSong = safeSongs[wrapped];
      if (nextSong && onSongChange) {
        onSongChange(nextSong.id);
      }
      if (!autoPlay) {
        setIsPlaying(false);
        christmasSound.stopMusicBox();
      }
    },
    [safeSongs, onSongChange]
  );

  // Manage YouTube IFrame Player lifecycle
  useEffect(() => {
    if (parsedSource.kind !== 'youtube' || !parsedSource.youtubeId) {
      // Pause YT if switching away to a non-YouTube track
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.pauseVideo();
        } catch {
          // ignore
        }
      }
      return;
    }

    christmasSound.stopMusicBox();
    const targetYtId = parsedSource.youtubeId;

    // If player already exists & ready, reuse it by loading or cueing new video
    if (ytPlayerRef.current && ytReadyRef.current) {
      if (currentYtIdRef.current !== targetYtId) {
        currentYtIdRef.current = targetYtId;
        try {
          if (pendingPlayRef.current || isPlayingRef.current) {
            ytPlayerRef.current.loadVideoById(targetYtId);
            setIsPlaying(true);
          } else {
            ytPlayerRef.current.cueVideoById(targetYtId);
          }
        } catch {
          // ignore
        }
      }
      return;
    }

    const createPlayer = () => {
      if (!(window as any).YT || !(window as any).YT.Player) return;
      const hostEl = document.getElementById('christmas-yt-hidden-player');
      if (!hostEl) return;

      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
        ytReadyRef.current = false;
      }

      currentYtIdRef.current = targetYtId;
      ytPlayerRef.current = new (window as any).YT.Player('christmas-yt-hidden-player', {
        height: '200',
        width: '200',
        videoId: targetYtId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          playsinline: 1,
          rel: 0,
          modestbranding: 1
        },
        events: {
          onReady: (ev: any) => {
            ytReadyRef.current = true;
            try {
              if (isMuted) ev.target.mute();
              else ev.target.unMute();
              const d = ev.target.getDuration?.();
              if (d) setDurationSec(d);
              if (pendingPlayRef.current) {
                pendingPlayRef.current = false;
                ev.target.playVideo();
                setIsPlaying(true);
              }
            } catch {
              // ignore
            }
          },
          onStateChange: (ev: any) => {
            // 1 = playing, 2 = paused, 0 = ended, 3 = buffering
            if (ev.data === 1) {
              setIsPlaying(true);
              const d = ev.target.getDuration?.();
              if (d) setDurationSec(d);
            } else if (ev.data === 2) {
              setIsPlaying(false);
            } else if (ev.data === 0) {
              // Ended -> advance to next track if playlist has multiple songs, else loop
              if (safeSongs.length > 1) {
                goToTrack(clampedIdx + 1, true);
              } else {
                ev.target.seekTo(0);
                ev.target.playVideo();
              }
            }
          },
          onError: () => {
            setYtError(true);
            setIsPlaying(false);
          }
        }
      });
    };

    if ((window as any).YT && (window as any).YT.Player) {
      createPlayer();
    } else {
      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
      const prevCb = (window as any).onYouTubeIframeAPIReady;
      (window as any).onYouTubeIframeAPIReady = () => {
        if (typeof prevCb === 'function') prevCb();
        createPlayer();
      };
    }
  }, [parsedSource.kind, parsedSource.youtubeId, clampedIdx, safeSongs.length, goToTrack, isMuted]);

  // Cleanup YouTube player on unmount
  useEffect(() => {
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
      christmasSound.stopMusicBox();
    };
  }, []);

  // Poll YouTube playback progress while playing
  useEffect(() => {
    if (parsedSource.kind !== 'youtube' || !isPlaying) return;
    const timer = window.setInterval(() => {
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          const cur = ytPlayerRef.current.getCurrentTime?.() || 0;
          const dur = ytPlayerRef.current.getDuration?.() || 0;
          setCurrentTime(cur);
          if (dur > 0) setDurationSec(dur);
        } catch {
          // ignore
        }
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [parsedSource.kind, isPlaying]);

  // Manage HTML5 <audio> playback when source changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (parsedSource.kind !== 'audio' || !resolvedAudioSrc) {
      audio.pause();
      return;
    }

    christmasSound.stopMusicBox();
    audio.muted = isMuted;

    if (pendingPlayRef.current || isPlayingRef.current) {
      pendingPlayRef.current = false;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [parsedSource.kind, resolvedAudioSrc, isMuted]);

  // Simulate gentle progress bar for embedded/music-box sources
  useEffect(() => {
    if (
      !isPlaying ||
      parsedSource.kind === 'youtube' ||
      (parsedSource.kind === 'audio' && !audioLoadError)
    ) {
      return;
    }
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => (prev >= 180 ? 0 : prev + 1));
      setDurationSec(180);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, parsedSource.kind, audioLoadError]);

  // Sync mute state
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        if (isMuted) ytPlayerRef.current.mute();
        else ytPlayerRef.current.unMute();
      } catch {
        // ignore
      }
    }
  }, [isMuted]);

  const startActivePlayback = useCallback(() => {
    if (parsedSource.kind === 'youtube') {
      christmasSound.stopMusicBox();
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.playVideo();
          setIsPlaying(true);
        } catch {
          pendingPlayRef.current = true;
        }
      } else {
        pendingPlayRef.current = true;
        setIsPlaying(true);
      }
    } else if (parsedSource.kind === 'audio' && !audioLoadError) {
      christmasSound.stopMusicBox();
      if (audioRef.current && resolvedAudioSrc) {
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {
            pendingPlayRef.current = true;
          });
      } else {
        pendingPlayRef.current = true;
      }
    } else if (parsedSource.kind === 'none') {
      christmasSound.startMusicBox();
      setIsPlaying(true);
    } else {
      // For Spotify / SoundCloud / GDrive / External links, toggle soft festive music box chime as optional ambience
      christmasSound.startMusicBox();
      setIsPlaying(true);
    }
  }, [parsedSource.kind, audioLoadError, resolvedAudioSrc]);

  const pauseActivePlayback = useCallback(() => {
    pendingPlayRef.current = false;
    if (parsedSource.kind === 'youtube') {
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.pauseVideo();
        } catch {
          // ignore
        }
      }
    } else if (parsedSource.kind === 'audio' && audioRef.current) {
      audioRef.current.pause();
    }
    christmasSound.stopMusicBox();
    setIsPlaying(false);
  }, [parsedSource.kind]);

  const handleTogglePlay = useCallback(() => {
    christmasSound.playClick();
    if (isPlayingRef.current) {
      pauseActivePlayback();
    } else {
      startActivePlayback();
    }
  }, [pauseActivePlayback, startActivePlayback]);

  // Listen to global play/toggle events from Cover CTA & Top-right floating button
  useEffect(() => {
    const onPlay = () => startActivePlayback();
    const onToggle = () => handleTogglePlay();
    window.addEventListener('christmas-play-music', onPlay);
    window.addEventListener('christmas-toggle-music', onToggle);
    return () => {
      window.removeEventListener('christmas-play-music', onPlay);
      window.removeEventListener('christmas-toggle-music', onToggle);
    };
  }, [startActivePlayback, handleTogglePlay]);

  const handleSelectSong = (idx: number) => {
    christmasSound.playClick();
    goToTrack(idx, true);
  };

  const handleNext = () => {
    christmasSound.playClick();
    goToTrack(clampedIdx + 1, isPlaying || true);
  };

  const handlePrev = () => {
    christmasSound.playClick();
    goToTrack(clampedIdx - 1, isPlaying || true);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!durationSec || durationSec <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetSec = ratio * durationSec;
    setCurrentTime(targetSec);

    if (parsedSource.kind === 'youtube' && ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.seekTo(targetSec, true);
      } catch {
        // ignore
      }
    } else if (parsedSource.kind === 'audio' && audioRef.current) {
      audioRef.current.currentTime = targetSec;
    }
  };

  const handleOpenVideoModal = () => {
    christmasSound.playClick();
    // Pause background YouTube player to avoid double audio
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // ignore
      }
    }
    setIsPlaying(false);
    setShowVideoModal(true);
  };

  const progressPct =
    durationSec > 0 ? Math.min(100, Math.max(0, (currentTime / durationSec) * 100)) : 0;

  const isEmbedSource =
    parsedSource.kind === 'spotify' ||
    parsedSource.kind === 'soundcloud' ||
    parsedSource.kind === 'gdrive';

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
      {/* Hidden YouTube Player Container */}
      <div className="fixed -left-[9999px] -top-[9999px] w-[200px] h-[200px] opacity-0 pointer-events-none">
        <div id="christmas-yt-hidden-player" />
      </div>

      {/* Hidden HTML5 Audio Element */}
      {parsedSource.kind === 'audio' && resolvedAudioSrc && (
        <audio
          ref={audioRef}
          src={resolvedAudioSrc}
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDurationSec(d);
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(e.currentTarget.currentTime);
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDurationSec(d);
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            if (safeSongs.length > 1) {
              goToTrack(clampedIdx + 1, true);
            } else if (audioRef.current) {
              audioRef.current.currentTime = 0;
              audioRef.current.play().catch(() => {});
            }
          }}
          onError={() => {
            setAudioLoadError(true);
            setIsPlaying(false);
          }}
          className="hidden"
        />
      )}

      {/* Container with Tartan / Holiday Border */}
      <div className="relative rounded-3xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.55)] border-2 sm:border-4 border-[#fff1f2]/90 bg-[#700d18]">
        {/* Subtle Tartan Plaid Pattern Background */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, #1b4332 0, #1b4332 15px, transparent 0, transparent 30px),
                              repeating-linear-gradient(-45deg, #991b1b 0, #991b1b 15px, transparent 0, transparent 30px)`
          }}
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-7 p-4 sm:p-7 md:p-8 items-center">
          {/* Cassette Tape Music Player (Top on mobile, Right on desktop) */}
          <div className="order-1 md:order-2 md:col-span-7 flex flex-col items-center justify-center space-y-4 sm:space-y-5 py-2">
            {/* Spinning Holiday Cassette Tape */}
            <div
              className="relative group cursor-pointer touch-manipulation transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
              onClick={handleTogglePlay}
              title={isPlaying ? 'Pause Cassette' : 'Play Cassette'}
            >
              <ChristmasCassetteTape
                spinning={isPlaying}
                title={activeSong?.title || 'All I Want for Christmas Is You'}
                artist={activeSong?.artist || 'Holiday Playlist'}
              />
            </div>

            {/* Currently Playing Info */}
            <div className="text-center space-y-1 px-2 w-full max-w-md">
              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                <span className="inline-block px-3 py-0.5 bg-white/15 backdrop-blur-xs border border-white/20 rounded-full text-[10px] font-bold tracking-widest uppercase text-amber-200">
                  {isPlaying ? '♪ NOW PLAYING' : 'PAUSED'}
                </span>
                <span className="inline-block px-2.5 py-0.5 bg-black/30 border border-white/15 rounded-full text-[10px] font-semibold text-rose-100">
                  {parsedSource.label}
                </span>
              </div>
              <h4 className="text-base sm:text-xl font-bold text-white drop-shadow-sm truncate pt-0.5">
                {activeSong?.title || 'All I Want for Christmas Is You'}
              </h4>
              <p className="text-xs text-rose-200/90 font-medium truncate">
                {activeSong?.artist || 'Holiday Playlist'}
              </p>
            </div>

            {/* Progress Bar (Seekable) */}
            <div className="w-full max-w-sm space-y-1 px-2">
              <div
                onClick={handleSeek}
                className="w-full h-2 rounded-full bg-black/40 overflow-hidden border border-white/20 cursor-pointer"
                title="Seek"
              >
                <div
                  className="h-full bg-gradient-to-r from-amber-300 via-rose-400 to-rose-500 rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-rose-200 font-mono">
                <span>{formatSeconds(currentTime)}</span>
                <span>
                  {durationSec > 0
                    ? formatSeconds(durationSec)
                    : activeSong?.duration || '03:30'}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous Song"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white flex items-center justify-center transition-all cursor-pointer active:scale-90"
              >
                <SkipBack size={16} />
              </button>

              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-stone-900 shadow-xl flex items-center justify-center transition-all cursor-pointer active:scale-95 border-2 border-white"
              >
                {isPlaying ? (
                  <Pause size={20} className="fill-stone-900 sm:w-6 sm:h-6" />
                ) : (
                  <Play size={20} className="fill-stone-900 translate-x-0.5 sm:w-6 sm:h-6" />
                )}
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next Song"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white flex items-center justify-center transition-all cursor-pointer active:scale-90"
              >
                <SkipForward size={16} />
              </button>

              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white flex items-center justify-center transition-all cursor-pointer active:scale-90"
              >
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            </div>

            {/* Inline Embed Widget for Spotify / SoundCloud / Google Drive */}
            {isEmbedSource && parsedSource.embedUrl && (
              <div className="w-full max-w-sm pt-1 space-y-2">
                <div className="rounded-2xl overflow-hidden border border-white/20 bg-black/40 shadow-lg">
                  <iframe
                    src={parsedSource.embedUrl}
                    title={activeSong?.title || 'Embedded Music Player'}
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className={`w-full border-0 ${
                      parsedSource.kind === 'spotify' ? 'h-[152px]' : 'h-[120px]'
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Action link / fallback for External Links, YouTube error, or Non-streamable Audio URL */}
            {(parsedSource.kind === 'external' ||
              ytError ||
              audioLoadError ||
              (isEmbedSource && parsedSource.externalUrl)) &&
              parsedSource.externalUrl && (
                <div className="pt-1 flex flex-col items-center gap-1.5 text-center">
                  {(ytError || audioLoadError) && (
                    <p className="text-[11px] text-amber-200/90 font-myanmar">
                      တိုက်ရိုက်ဖွင့်၍မရပါက အောက်ပါ Link မှ ဖွင့်နားထောင်နိုင်ပါသည်
                    </p>
                  )}
                  <a
                    href={parsedSource.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-all shadow-md"
                  >
                    <ExternalLink size={14} />
                    <span>သီချင်း Link ဖွင့်နားထောင်မည် ({parsedSource.label})</span>
                  </a>
                </div>
              )}
          </div>

          {/* Vintage Playlist Menu Card (Bottom on mobile, Left on desktop) */}
          <div className="order-2 md:order-1 md:col-span-5 bg-[#fffaf0] text-[#3e1f0e] rounded-2xl p-4 sm:p-6 shadow-md border-2 border-[#e6d5b8] flex flex-col justify-between">
            <div>
              <div className="border-b-2 border-[#d97706]/40 pb-2.5 mb-3 flex items-center justify-between">
                <div>
                  <h3
                    className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-wider text-[#991b1b] uppercase"
                    style={{ fontFamily: 'Georgia, serif' }}
                  >
                    Playlist
                  </h3>
                  <p className="text-[9px] sm:text-[10px] tracking-widest uppercase text-[#b45309] font-semibold mt-0.5">
                    Holiday Love Anthems 🎄
                  </p>
                </div>
                <Disc
                  size={20}
                  className={`text-[#991b1b] ${isPlaying ? 'animate-spin' : ''}`}
                  style={{ animationDuration: '6s' }}
                />
              </div>

              {/* Song list */}
              <div className="space-y-1.5 sm:space-y-2 max-h-[240px] sm:max-h-[280px] overflow-y-auto pr-1">
                {safeSongs.map((song, idx) => {
                  const isActive = idx === clampedIdx;
                  const srcInfo = parseChristmasMusicSource(song);
                  return (
                    <button
                      key={song.id || idx}
                      type="button"
                      onClick={() => handleSelectSong(idx)}
                      className={`w-full text-left p-2 sm:p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isActive
                          ? 'bg-[#991b1b] text-white shadow-sm font-bold scale-[1.01]'
                          : 'hover:bg-[#fef3c7] text-[#451a03] font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`text-xs w-4 sm:w-5 text-center shrink-0 ${
                            isActive ? 'text-amber-200 font-bold' : 'text-[#b45309]'
                          }`}
                        >
                          {isActive && isPlaying ? '▶' : `${idx + 1}.`}
                        </span>
                        <div className="truncate">
                          <p className="text-xs sm:text-[13px] leading-tight truncate">
                            {song.title}
                          </p>
                          <p
                            className={`text-[9px] sm:text-[10px] truncate flex items-center gap-1 ${
                              isActive ? 'text-amber-100/90' : 'text-[#78350f]/80'
                            }`}
                          >
                            <span className="truncate">{song.artist}</span>
                            {srcInfo.kind !== 'none' && (
                              <span className="opacity-75">• {srcInfo.label}</span>
                            )}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] sm:text-[11px] font-mono shrink-0 ml-1.5 ${
                          isActive ? 'text-amber-200' : 'text-[#92400e]'
                        }`}
                      >
                        {song.duration || '03:30'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Watch YouTube Video / Open External Link button */}
            {parsedSource.kind === 'youtube' && parsedSource.youtubeId && (
              <div className="pt-3 mt-3 border-t border-[#e6d5b8]">
                <button
                  type="button"
                  onClick={handleOpenVideoModal}
                  className="w-full py-2 px-3 bg-[#e11d48]/10 hover:bg-[#e11d48]/20 border border-[#e11d48]/40 rounded-xl text-xs font-bold text-[#be123c] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Youtube size={15} />
                  <span>Watch Holiday Video</span>
                </button>
              </div>
            )}

            {parsedSource.kind !== 'youtube' && parsedSource.externalUrl && (
              <div className="pt-3 mt-3 border-t border-[#e6d5b8]">
                <a
                  href={parsedSource.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 bg-[#991b1b]/10 hover:bg-[#991b1b]/20 border border-[#991b1b]/30 rounded-xl text-xs font-bold text-[#991b1b] flex items-center justify-center gap-2 transition-colors"
                >
                  <Music2 size={14} />
                  <span>Open Music Link</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* YouTube Video Modal */}
      {showVideoModal && parsedSource.kind === 'youtube' && parsedSource.youtubeId && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowVideoModal(false)}
        >
          <div
            className="w-full max-w-2xl bg-[#1e293b] rounded-3xl overflow-hidden shadow-2xl border border-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-gradient-to-r from-red-900 to-rose-950 flex items-center justify-between text-white">
              <div className="flex items-center gap-2 min-w-0">
                <Youtube size={20} className="text-red-400 shrink-0" />
                <span className="font-bold text-sm truncate">{activeSong?.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-full text-xs font-semibold cursor-pointer shrink-0"
              >
                ✕ Close
              </button>
            </div>
            <div className="relative w-full aspect-video bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${parsedSource.youtubeId}?autoplay=1`}
                title={activeSong?.title || 'YouTube Video'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
