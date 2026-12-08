import React, { useState, useEffect } from 'react';
import { X, Calendar, Sparkles, Heart } from 'lucide-react';
import { ChristmasTreePhoto } from '../types';
import { GoldenTreeStar } from './ChristmasArt';
import { resolveChristmasMediaUrl } from '../christmasFirebase';
import { christmasSound } from '../christmasSound';

interface ChristmasTreeCollageProps {
  photos: ChristmasTreePhoto[];
  girlfriendName?: string;
  boyfriendName?: string;
}

export const ChristmasTreeCollage: React.FC<ChristmasTreeCollageProps> = ({
  photos,
  girlfriendName,
  boyfriendName
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<ChristmasTreePhoto | null>(null);

  // Group into pyramid tree rows: Row 1 (1 photo), Row 2 (2 photos), Row 3 (3 photos), Row 4 (4 photos)
  const row1 = photos.slice(0, 1);
  const row2 = photos.slice(1, 3);
  const row3 = photos.slice(3, 6);
  const row4 = photos.slice(6, 10);

  const handleOpenPhoto = (p: ChristmasTreePhoto) => {
    christmasSound.playChristmasSparkle();
    setSelectedPhoto(p);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center space-y-2 mb-8">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-200">
          <Sparkles size={14} />
          <span>Our Memory Tree 🎄</span>
        </div>
        <h3
          className="text-2xl sm:text-4xl font-extrabold text-white tracking-wide drop-shadow-md"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Christmas Tree of Us
        </h3>
      </div>

      {/* Pine Tree Layout Container */}
      <div className="relative flex flex-col items-center justify-center space-y-2 sm:space-y-4">
        {/* Golden Tree Star on Top */}
        <div className="animate-bounce" style={{ animationDuration: '3s' }}>
          <GoldenTreeStar className="w-12 h-12 sm:w-16 sm:h-16 drop-shadow-md" />
        </div>

        {/* Tree Row 1 (1 Photo) */}
        <div className="flex justify-center">
          {row1.map((p, idx) => (
            <TreePhotoCard
              key={p.id || idx}
              photo={p}
              sizeClass="w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32"
              onClick={() => handleOpenPhoto(p)}
            />
          ))}
        </div>

        {/* Tree Row 2 (2 Photos) */}
        <div className="flex justify-center gap-2 sm:gap-4 md:gap-5">
          {row2.map((p, idx) => (
            <TreePhotoCard
              key={p.id || idx}
              photo={p}
              sizeClass="w-[72px] h-[72px] sm:w-[92px] sm:h-[92px] md:w-28 md:h-28"
              onClick={() => handleOpenPhoto(p)}
            />
          ))}
        </div>

        {/* Tree Row 3 (3 Photos) */}
        <div className="flex justify-center gap-1.5 sm:gap-3 md:gap-4">
          {row3.map((p, idx) => (
            <TreePhotoCard
              key={p.id || idx}
              photo={p}
              sizeClass="w-[66px] h-[66px] sm:w-[84px] sm:h-[84px] md:w-24 md:h-24"
              onClick={() => handleOpenPhoto(p)}
            />
          ))}
        </div>

        {/* Tree Row 4 (4 Photos) - Scaled to fit even on 320px-360px phone screens */}
        <div className="flex justify-center gap-1.5 sm:gap-3 md:gap-4">
          {row4.map((p, idx) => (
            <TreePhotoCard
              key={p.id || idx}
              photo={p}
              sizeClass="w-[62px] h-[62px] xs:w-[68px] xs:h-[68px] sm:w-[78px] sm:h-[78px] md:w-22 md:h-22"
              onClick={() => handleOpenPhoto(p)}
            />
          ))}
        </div>

        {/* Tree Trunk Base */}
        <div className="pt-2 flex flex-col items-center">
          <div className="w-12 sm:w-20 h-7 sm:h-9 bg-gradient-to-b from-[#78350f] to-[#451a03] rounded-md shadow-lg border border-amber-900/60 flex items-center justify-center">
            <span className="text-[9px] sm:text-xs font-bold text-amber-200">
              {boyfriendName && girlfriendName ? `${boyfriendName[0]} ♥ ${girlfriendName[0]}` : '2024'}
            </span>
          </div>
          <div className="w-24 sm:w-36 h-2 sm:h-3 bg-white/20 rounded-full blur-xs mt-1" />
        </div>
      </div>

      {/* High-Res Photo Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="w-full max-w-sm bg-white text-stone-800 rounded-3xl p-5 shadow-2xl border-4 border-amber-200/80 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-800 text-[11px] font-bold border border-rose-200 flex items-center gap-1">
                <Heart size={12} className="fill-rose-500 text-rose-500" />
                <span>Christmas Memory</span>
              </span>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Photo Window */}
            <div className="w-full aspect-square rounded-2xl overflow-hidden bg-stone-900 shadow-inner border border-stone-200">
              <AsyncTreeImage
                src={selectedPhoto.image}
                alt={selectedPhoto.title || 'Couple Photo'}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Info */}
            <div className="text-center space-y-1.5 pt-1">
              <h4 className="text-lg font-bold text-stone-900">
                {selectedPhoto.title || 'Our Special Moment'}
              </h4>
              {selectedPhoto.date && (
                <p className="text-xs text-rose-700 font-semibold flex items-center justify-center gap-1">
                  <Calendar size={12} />
                  <span>{selectedPhoto.date}</span>
                </p>
              )}
              {selectedPhoto.caption && (
                <p className="text-xs text-stone-600 font-myanmar pt-1 leading-relaxed">
                  {selectedPhoto.caption}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              className="w-full py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold text-xs rounded-xl cursor-pointer shadow-md"
            >
              Close 💕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const TreePhotoCard: React.FC<{
  photo: ChristmasTreePhoto;
  sizeClass: string;
  onClick: () => void;
}> = ({ photo, sizeClass, onClick }) => {
  const rot = photo.rotation || 0;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ transform: `rotate(${rot}deg)` }}
      className={`relative p-1 sm:p-1.5 md:p-2 bg-white rounded-xl shadow-[0_6px_18px_rgba(0,0,0,0.35)] border border-white hover:scale-105 active:scale-95 hover:z-20 hover:rotate-0 transition-all duration-200 cursor-pointer touch-manipulation shrink-0 ${sizeClass}`}
    >
      {/* Top tiny red ribbon pin */}
      <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-600 border border-white shadow-xs z-10" />

      {/* Image container */}
      <div className="w-full h-full rounded-md sm:rounded-lg overflow-hidden bg-stone-900">
        <AsyncTreeImage
          src={photo.image}
          alt={photo.title || 'Christmas Tree Photo'}
          className="w-full h-full object-cover"
        />
      </div>
    </button>
  );
};

const AsyncTreeImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className }) => {
  const [resolved, setResolved] = useState(src);

  useEffect(() => {
    let active = true;
    if (src.startsWith('cxmedia:')) {
      resolveChristmasMediaUrl(src).then((full) => {
        if (active && full) setResolved(full);
      });
    } else {
      setResolved(src);
    }
    return () => {
      active = false;
    };
  }, [src]);

  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      style={{ imageRendering: '-webkit-optimize-contrast' }}
    />
  );
};
