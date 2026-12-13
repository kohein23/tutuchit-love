import React, { useEffect, useState } from 'react';
import { HB_DEFAULT_ASSETS } from '../defaultData';
import { resolveHappyBirthdayMediaUrl } from '../happyBirthdayFirebase';
import {
  extractEmojiText,
  isEmojiMedia,
  isVideoMedia
} from '../../dearcrush/dearCrushFirebase';

interface HappyBirthdayMediaProps {
  src?: string;
  fallbackSrc?: string;
  alt?: string;
  className?: string;
  emojiClassName?: string;
}

const DEFAULT_ASSETS_SET = new Set<string>([
  HB_DEFAULT_ASSETS.introHug,
  HB_DEFAULT_ASSETS.wishesHearts,
  HB_DEFAULT_ASSETS.guitarPanda,
  HB_DEFAULT_ASSETS.kissBears
]);

export const HappyBirthdayMedia: React.FC<HappyBirthdayMediaProps> = ({
  src,
  fallbackSrc = '',
  alt = 'Happy Birthday Sticker',
  className = 'w-full h-full object-contain',
  emojiClassName = 'text-6xl sm:text-7xl leading-none select-none'
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string>(() => {
    if (!src || !src.trim()) return fallbackSrc;
    const t = src.trim();
    if (t.startsWith('hbmedia:') || t.startsWith('dcmedia:')) return '';
    return t;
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

    if (!trimmed.startsWith('hbmedia:') && !trimmed.startsWith('dcmedia:')) {
      setResolvedUrl(trimmed);
      return;
    }

    resolveHappyBirthdayMediaUrl(trimmed)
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

  if (!resolvedUrl && (src?.trim().startsWith('hbmedia:') || src?.trim().startsWith('dcmedia:'))) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-rose-200 border-t-rose-500 animate-spin" />
      </div>
    );
  }

  const activeSrc = didError || !resolvedUrl ? fallbackSrc : resolvedUrl;
  if (!activeSrc) return null;

  if (isEmojiMedia(activeSrc)) {
    const emojiText = extractEmojiText(activeSrc);
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex items-center justify-center text-center pointer-events-none select-none"
      >
        <span className={emojiClassName}>{emojiText}</span>
      </div>
    );
  }

  if (isVideoMedia(activeSrc)) {
    return (
      <video
        key={activeSrc}
        src={activeSrc}
        autoPlay
        loop
        muted
        playsInline
        disablePictureInPicture
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
        onError={() => {
          if (activeSrc !== fallbackSrc) setDidError(true);
        }}
        style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
        className={`${className} pointer-events-none select-none`}
      />
    );
  }

  const shouldBlend = DEFAULT_ASSETS_SET.has(activeSrc);
  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      onContextMenu={(e) => e.preventDefault()}
      onError={() => {
        if (activeSrc !== fallbackSrc) setDidError(true);
      }}
      style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
      className={`${className} pointer-events-none select-none${shouldBlend ? ' mix-blend-multiply' : ''}`}
    />
  );
};
