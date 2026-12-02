import React, { useEffect, useState } from 'react';
import { resolveRoMediaUrl } from '../roAnniversaryFirebase';

interface RoPhotoProps {
  src?: string;
  fallbackSrc: string;
  alt: string;
  className?: string;
  onClick?: () => void;
}

export const RoPhoto: React.FC<RoPhotoProps> = ({
  src,
  fallbackSrc,
  alt,
  className = 'w-full h-full object-cover',
  onClick
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string>(() => {
    const trimmed = (src || '').trim();
    if (!trimmed) return fallbackSrc;
    if (trimmed.startsWith('romedia:')) return '';
    return trimmed;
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

    if (!trimmed.startsWith('romedia:')) {
      setResolvedUrl(trimmed);
      return;
    }

    resolveRoMediaUrl(trimmed)
      .then((url) => {
        if (active) setResolvedUrl(url || fallbackSrc);
      })
      .catch(() => {
        if (active) setResolvedUrl(fallbackSrc);
      });

    return () => {
      active = false;
    };
  }, [src, fallbackSrc]);

  if (!resolvedUrl && src?.trim().startsWith('romedia:')) {
    return (
      <div className="w-full h-full bg-rose-50 flex items-center justify-center">
        <div className="w-5 h-5 rounded-full border-2 border-rose-200 border-t-rose-600 animate-spin" />
      </div>
    );
  }

  const finalSrc = didError || !resolvedUrl ? fallbackSrc : resolvedUrl;

  return (
    <img
      src={finalSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onClick={onClick}
      onError={() => {
        if (finalSrc !== fallbackSrc) setDidError(true);
      }}
      className={className}
    />
  );
};
