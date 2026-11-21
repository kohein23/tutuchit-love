import React, { useEffect, useState } from 'react';
import { DEAR_CRUSH_ASSETS } from '../defaultData';
import {
  extractEmojiText,
  isEmojiMedia,
  isVideoMedia,
  resolveDearCrushMediaUrl
} from '../dearCrushFirebase';

interface DearCrushMediaProps {
  src?: string;
  fallbackSrc: string;
  alt?: string;
  className?: string;
  emojiClassName?: string;
  /** Apply mix-blend-multiply only on default white-background panda JPEGs */
  blendDefaultWhite?: boolean;
}

const DEFAULT_WHITE_BG_ASSETS = new Set<string>([
  DEAR_CRUSH_ASSETS.happyPanda,
  DEAR_CRUSH_ASSETS.pleadingPanda,
  DEAR_CRUSH_ASSETS.hugCouple
]);

export const DearCrushMedia: React.FC<DearCrushMediaProps> = ({
  src,
  fallbackSrc,
  alt = 'Dear Crush Sticker',
  className = 'w-full h-full object-contain',
  emojiClassName = 'text-7xl sm:text-8xl leading-none select-none',
  blendDefaultWhite = false
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string>(() => {
    if (!src || !src.trim()) return fallbackSrc;
    if (src.trim().startsWith('dcmedia:')) return '';
    return src.trim();
  });
  const [didError, setDidError] = useState(false);

  useEffect(() => {
    let active = true;
    setDidError(false);

    const trimmed = (src || '').trim();
    if (!trimmed) {
      setResolvedUrl(fallbackSrc);
      return;
    }

    if (!trimmed.startsWith('dcmedia:')) {
      setResolvedUrl(trimmed);
      return;
    }

    resolveDearCrushMediaUrl(trimmed)
      .then((url) => {
        if (active) {
          setResolvedUrl(url || fallbackSrc);
        }
      })
      .catch(() => {
        if (active) setResolvedUrl(fallbackSrc);
      });

    return () => {
      active = false;
    };
  }, [src, fallbackSrc]);

  // Loading state while chunked media is fetching from Firestore
  if (!resolvedUrl && src?.trim().startsWith('dcmedia:')) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-7 h-7 rounded-full border-2 border-rose-200 border-t-rose-500 animate-spin" />
      </div>
    );
  }

  const activeSrc = didError || !resolvedUrl ? fallbackSrc : resolvedUrl;

  if (!activeSrc) {
    return null;
  }

  // 1. Emoji Sticker
  if (isEmojiMedia(activeSrc)) {
    const emojiText = extractEmojiText(activeSrc);
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex items-center justify-center text-center"
      >
        <span className={emojiClassName}>{emojiText}</span>
      </div>
    );
  }

  // 2. Animated Video Sticker (WEBM, MP4, MOV, OGV)
  if (isVideoMedia(activeSrc)) {
    return (
      <video
        key={activeSrc}
        src={activeSrc}
        autoPlay
        loop
        muted
        playsInline
        onError={() => {
          if (activeSrc !== fallbackSrc) setDidError(true);
        }}
        className={className}
      />
    );
  }

  // 3. Any Image / Animated GIF / Animated WebP / Transparent PNG / SVG / AVIF
  const shouldMultiply = blendDefaultWhite && DEFAULT_WHITE_BG_ASSETS.has(activeSrc);

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (activeSrc !== fallbackSrc) setDidError(true);
      }}
      className={`${className}${shouldMultiply ? ' mix-blend-multiply' : ''}`}
    />
  );
};
