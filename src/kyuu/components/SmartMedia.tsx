import React, { useEffect, useState } from 'react';
import { resolveMediaUrl } from '../kyuuFirebase';
import { isVideoSource } from '../../utils/cmsHelpers';

interface SmartMediaProps {
  src?: string;
  fallbackSrc: string;
  alt?: string;
  className?: string;
}

export const SmartMedia: React.FC<SmartMediaProps> = ({
  src,
  fallbackSrc,
  alt = 'Kyuu Sticker',
  className = 'w-full h-full object-contain'
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string>(() => {
    if (!src) return fallbackSrc;
    if (src.startsWith('media:')) return fallbackSrc;
    return src;
  });
  const [didError, setDidError] = useState(false);

  useEffect(() => {
    let active = true;
    setDidError(false);

    if (!src || !src.trim()) {
      setResolvedUrl(fallbackSrc);
      return;
    }

    if (!src.startsWith('media:')) {
      setResolvedUrl(src);
      return;
    }

    resolveMediaUrl(src)
      .then((res) => {
        if (active) {
          setResolvedUrl(res || fallbackSrc);
        }
      })
      .catch(() => {
        if (active) setResolvedUrl(fallbackSrc);
      });

    return () => {
      active = false;
    };
  }, [src, fallbackSrc]);

  const activeSrc = didError || !resolvedUrl ? fallbackSrc : resolvedUrl;

  if (isVideoSource(activeSrc)) {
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

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (activeSrc !== fallbackSrc) setDidError(true);
      }}
      className={className}
    />
  );
};
