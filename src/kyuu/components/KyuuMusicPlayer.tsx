import React, { useEffect, useRef, useState } from 'react';
import { Music, Volume2 } from 'lucide-react';
import { extractYouTubeVideoId } from '../../utils/cmsHelpers';
import { resolveAudioUrl } from '../../utils/audioUpload';

interface KyuuMusicPlayerProps {
  musicUrl?: string;
  musicEnabled?: boolean;
}

export const KyuuMusicPlayer: React.FC<KyuuMusicPlayerProps> = ({
  musicUrl,
  musicEnabled = true
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytPlayerRef = useRef<any>(null);
  const [ytReady, setYtReady] = useState(false);

  const trimmed = (musicUrl || '').trim();
  const isYoutube =
    Boolean(trimmed) &&
    !trimmed.startsWith('firestore-audio:') &&
    !trimmed.startsWith('data:') &&
    (trimmed.includes('youtube.com') || trimmed.includes('youtu.be') || /^[a-zA-Z0-9_-]{11}$/.test(trimmed));

  const ytVideoId = isYoutube ? extractYouTubeVideoId(trimmed) : '';

  // Resolve MP3 / firestore-audio URLs
  useEffect(() => {
    if (!musicEnabled || !trimmed || isYoutube) {
      setResolvedSrc('');
      return;
    }
    let active = true;
    resolveAudioUrl(trimmed)
      .then((res) => {
        if (active) setResolvedSrc(res || trimmed);
      })
      .catch(() => {
        if (active) setResolvedSrc(trimmed);
      });
    return () => {
      active = false;
    };
  }, [trimmed, musicEnabled, isYoutube]);

  // Setup YouTube IFrame API if YouTube URL is provided
  useEffect(() => {
    if (!musicEnabled || !isYoutube || !ytVideoId) return;

    const initPlayer = () => {
      if (!(window as any).YT || !(window as any).YT.Player) return;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
      }
      ytPlayerRef.current = new (window as any).YT.Player('kyuu-yt-hidden-player', {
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
          onReady: () => setYtReady(true),
          onStateChange: (ev: any) => {
            if (ev.data === 1) setIsPlaying(true);
            else if (ev.data === 2 || ev.data === 0) setIsPlaying(false);
          }
        }
      });
    };

    if ((window as any).YT && (window as any).YT.Player) {
      initPlayer();
    } else {
      const existingScript = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
      const prevCb = (window as any).onYouTubeIframeAPIReady;
      (window as any).onYouTubeIframeAPIReady = () => {
        if (prevCb) prevCb();
        initPlayer();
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
      }
    };
  }, [musicEnabled, isYoutube, ytVideoId]);

  const startPlayback = () => {
    if (!musicEnabled || !trimmed) return;
    if (isYoutube) {
      if (ytPlayerRef.current && ytReady) {
        try {
          ytPlayerRef.current.playVideo();
          setIsPlaying(true);
        } catch {
          // ignore
        }
      }
    } else if (audioRef.current && resolvedSrc) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const togglePlayback = () => {
    if (!musicEnabled || !trimmed) return;
    if (isYoutube) {
      if (!ytPlayerRef.current || !ytReady) return;
      try {
        if (isPlaying) {
          ytPlayerRef.current.pauseVideo();
          setIsPlaying(false);
        } else {
          ytPlayerRef.current.playVideo();
          setIsPlaying(true);
        }
      } catch {
        // ignore
      }
    } else if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    }
  };

  // Listen to Home CTA auto-start trigger
  useEffect(() => {
    const handler = () => startPlayback();
    window.addEventListener('kyuu-play-music', handler);
    return () => window.removeEventListener('kyuu-play-music', handler);
  });

  if (!musicEnabled || !trimmed) return null;

  return (
    <>
      {isYoutube && (
        <div className="fixed -left-[9999px] -top-[9999px] w-px h-px opacity-0 pointer-events-none">
          <div id="kyuu-yt-hidden-player" />
        </div>
      )}
      {!isYoutube && resolvedSrc && (
        <audio
          ref={audioRef}
          src={resolvedSrc}
          loop
          playsInline
          onEnded={() => setIsPlaying(false)}
          className="hidden"
        />
      )}

      <button
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? 'Pause Music' : 'Play Music'}
        className={`fixed top-3.5 right-3.5 z-40 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold shadow-md backdrop-blur-md border transition-all active:scale-95 ${
          isPlaying
            ? 'bg-rose-500/95 text-white border-rose-300 shadow-rose-300/40'
            : 'bg-white/90 text-rose-600 border-rose-200 hover:bg-rose-50'
        }`}
      >
        {isPlaying ? (
          <>
            <Volume2 size={14} className="animate-pulse" />
            <span>Music Playing 🎵</span>
          </>
        ) : (
          <>
            <Music size={14} />
            <span>Play Music ♫</span>
          </>
        )}
      </button>
    </>
  );
};
