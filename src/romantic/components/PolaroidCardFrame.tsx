import React from 'react';
import { toJpeg } from 'html-to-image';
import { Heart, CalendarHeart } from 'lucide-react';
import { PolaroidSettings, PolaroidFrameTheme } from '../../types/romantic';
import { SAMPLE_IMAGES } from '../defaultData';
import { CornerDoodle } from './RomanticArt';
import { resolveRomanticMediaUrl } from '../romanticFirebase';

interface PolaroidCardFrameProps {
  polaroid: PolaroidSettings;
  boyfriendName?: string;
  girlfriendName?: string;
  developing?: boolean;
  cardRef?: React.RefObject<HTMLDivElement | null>;
}

const THEME_STYLES: Record<
  PolaroidFrameTheme,
  {
    outer: string;
    innerFrame: string;
    titleClass: string;
    metaClass: string;
    noteClass: string;
    datePillClass: string;
  }
> = {
  'classic-polaroid': {
    outer: 'bg-white text-stone-800 border border-stone-200/80 shadow-[0_24px_65px_rgba(0,0,0,0.45)]',
    innerFrame: 'bg-stone-900 border border-stone-200',
    titleClass: 'text-stone-900 font-handwriting',
    metaClass: 'text-stone-400',
    noteClass: 'text-stone-400 font-myanmar',
    datePillClass: 'bg-rose-50 border-rose-200 text-rose-700'
  },
  'vintage-scrapbook': {
    outer: 'bg-[#f4e8d4] text-[#4a3423] border-2 border-[#d4b895] shadow-[0_24px_60px_rgba(0,0,0,0.48)]',
    innerFrame: 'bg-[#2c1d12] border-4 border-[#fff9ef] shadow-inner',
    titleClass: 'text-[#5b2316] font-serif-luxury',
    metaClass: 'text-[#7c5c43]',
    noteClass: 'text-[#6e5038] font-myanmar',
    datePillClass: 'bg-[#faefd9] border-[#d6b38b] text-[#7c2d12]'
  },
  'love-letter': {
    outer: 'bg-gradient-to-b from-[#fff7f9] to-[#ffeaf0] text-rose-950 border-2 border-rose-200 shadow-[0_24px_60px_rgba(136,19,55,0.38)]',
    innerFrame: 'bg-rose-950 border-2 border-white ring-1 ring-rose-200',
    titleClass: 'text-rose-800 font-handwriting',
    metaClass: 'text-rose-600/80',
    noteClass: 'text-rose-700/80 font-myanmar',
    datePillClass: 'bg-white border-rose-200 text-rose-700'
  },
  'cinema-film': {
    outer: 'bg-[#161418] text-amber-50 border border-amber-400/25 shadow-[0_24px_60px_rgba(0,0,0,0.65)]',
    innerFrame: 'bg-black border border-zinc-700',
    titleClass: 'text-amber-200 font-serif-luxury',
    metaClass: 'text-zinc-400',
    noteClass: 'text-zinc-400 font-myanmar',
    datePillClass: 'bg-amber-950/60 border-amber-400/30 text-amber-300'
  },
  'kawaii-photobooth': {
    outer: 'bg-gradient-to-b from-[#ffe4f2] via-[#fff2f8] to-[#fce7f3] text-pink-950 border-4 border-white shadow-[0_24px_60px_rgba(219,39,119,0.32)]',
    innerFrame: 'bg-pink-950 border-2 border-pink-300 rounded-2xl',
    titleClass: 'text-pink-700 font-handwriting',
    metaClass: 'text-pink-600/80',
    noteClass: 'text-pink-600/80 font-myanmar',
    datePillClass: 'bg-white border-pink-300 text-pink-700'
  }
};

export const PolaroidCardFrame: React.FC<PolaroidCardFrameProps> = ({
  polaroid,
  developing = false,
  cardRef
}) => {
  const theme = polaroid.frameTheme || 'classic-polaroid';
  const style = THEME_STYLES[theme] || THEME_STYLES['classic-polaroid'];
  const isCinema = theme === 'cinema-film';
  const isKawaii = theme === 'kawaii-photobooth';
  const isHeartDoodle = !polaroid.doodle || polaroid.doodle === 'heart';

  const [resolvedImage, setResolvedImage] = React.useState<string>(polaroid.image || SAMPLE_IMAGES.polaroid);

  React.useEffect(() => {
    let isMounted = true;
    const raw = polaroid.image || SAMPLE_IMAGES.polaroid;
    if (raw.startsWith('rmedia:')) {
      resolveRomanticMediaUrl(raw).then((fullUrl) => {
        if (isMounted && fullUrl) {
          setResolvedImage(fullUrl);
        }
      });
    } else {
      setResolvedImage(raw);
    }
    return () => {
      isMounted = false;
    };
  }, [polaroid.image]);

  return (
    <div
      ref={cardRef}
      className={`relative w-full max-w-[355px] mx-auto p-4 sm:p-5 pb-6 rounded-[18px] transition-all duration-700 select-none ${style.outer}`}
    >
      {/* Top Centered Pink Washi Tape ("♥ OUR MOMENT ♥") */}
      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 bg-[#ffd1df]/95 border border-white/80 rounded-sm shadow-sm -rotate-1 pointer-events-none z-20 whitespace-nowrap">
        <span className="text-[9px] font-bold tracking-[0.16em] uppercase text-[#9f1239]">
          ♥ OUR MOMENT ♥
        </span>
      </div>

      {/* Top-Right Floating Pink Circle Heart Badge or Custom Doodle */}
      <div className="absolute -top-3.5 -right-3.5 z-20 pointer-events-none">
        {isHeartDoodle ? (
          <div className="w-9 h-9 rounded-full bg-[#ff2a70] border-2 border-white shadow-lg flex items-center justify-center text-white">
            <Heart size={16} className="fill-white" />
          </div>
        ) : (
          <div className="drop-shadow-md transform rotate-6">
            <CornerDoodle doodle={polaroid.doodle} className="w-12 h-12" />
          </div>
        )}
      </div>

      {/* Cinema sprocket holes top */}
      {isCinema && (
        <div className="flex justify-between px-1 pb-2 pt-2 opacity-55">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="w-3.5 h-2 rounded-[2px] bg-zinc-700 inline-block" />
          ))}
        </div>
      )}

      {/* Main Photo Window */}
      <div
        className={`relative w-full aspect-square overflow-hidden mt-1.5 ${
          isKawaii ? 'rounded-2xl' : 'rounded-xl'
        } ${style.innerFrame}`}
      >
        <img
          src={resolvedImage}
          alt={polaroid.photoTitle || 'Couple Keepsake'}
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          decoding="async"
          className={`w-full h-full object-cover transition-all duration-1000 ease-out ${
            developing ? 'blur-lg brightness-150 contrast-75 scale-105' : 'blur-0 brightness-100 contrast-100 scale-100'
          }`}
          style={{
            imageRendering: '-webkit-optimize-contrast',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'translateZ(0)'
          }}
        />

        {/* Subtle film gloss */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/10 via-transparent to-white/10" />

        {/* Bottom-left dark edition pill inside photo (matching "1500 • BF EDITION") */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/75 border border-white/20 backdrop-blur-xs">
          <span className="block text-[9px] font-bold tracking-[0.14em] uppercase text-white/95">
            {polaroid.topTag || '1500 • BF EDITION'}
          </span>
        </div>
      </div>

      {/* Caption & Date/Location Area */}
      <div className="pt-4 px-1 text-center space-y-2">
        <h3 className={`text-2xl sm:text-[26px] leading-snug font-bold ${style.titleClass}`}>
          {polaroid.photoTitle || 'Forever with you ♥'}
        </h3>

        {/* Date pill + location metadata */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium pt-0.5">
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border ${style.datePillClass}`}>
            <CalendarHeart size={11} />
            <span>{polaroid.dateLabel || '2023-10-03'}</span>
          </span>
          {polaroid.locationLabel && (
            <>
              <span className="text-rose-300" aria-hidden="true">·</span>
              <span className="text-rose-700 font-semibold">{polaroid.locationLabel}</span>
            </>
          )}
        </div>

        {/* Subtle Footer Line */}
        {polaroid.loveNote && (
          <p className={`text-[10px] sm:text-[11px] leading-relaxed pt-1 whitespace-pre-line ${style.noteClass}`}>
            {polaroid.loveNote}
          </p>
        )}
      </div>

      {/* Cinema sprocket holes bottom */}
      {isCinema && (
        <div className="flex justify-between px-1 pt-2.5 opacity-55">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="w-3.5 h-2 rounded-[2px] bg-zinc-700 inline-block" />
          ))}
        </div>
      )}
    </div>
  );
};

function drawCanvasHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(cx, cy - size * 0.2 + topCurveHeight);
  ctx.bezierCurveTo(
    cx,
    cy - size * 0.2,
    cx - size / 2,
    cy - size * 0.2,
    cx - size / 2,
    cy - size * 0.2 + topCurveHeight
  );
  ctx.bezierCurveTo(
    cx - size / 2,
    cy - size * 0.2 + (size + topCurveHeight) / 2,
    cx,
    cy - size * 0.2 + (size + topCurveHeight) / 2,
    cx,
    cy - size * 0.2 + size
  );
  ctx.bezierCurveTo(
    cx,
    cy - size * 0.2 + (size + topCurveHeight) / 2,
    cx + size / 2,
    cy - size * 0.2 + (size + topCurveHeight) / 2,
    cx + size / 2,
    cy - size * 0.2 + topCurveHeight
  );
  ctx.bezierCurveTo(
    cx + size / 2,
    cy - size * 0.2,
    cx,
    cy - size * 0.2,
    cx,
    cy - size * 0.2 + topCurveHeight
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCanvasRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string,
  stroke?: string,
  lineWidth = 1
): void {
  ctx.save();
  ctx.beginPath();
  if (typeof (ctx as any).roundRect === 'function') {
    (ctx as any).roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

async function renderPolaroidCanvasFallback(
  polaroid: PolaroidSettings,
  boyfriendName?: string,
  girlfriendName?: string
): Promise<string> {
  const width = 1500;
  const height = 1900;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unsupported');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const theme = polaroid.frameTheme || 'classic-polaroid';
  const bgMap: Record<PolaroidFrameTheme, string> = {
    'classic-polaroid': '#ffffff',
    'vintage-scrapbook': '#f4e8d4',
    'love-letter': '#fff2f6',
    'cinema-film': '#161418',
    'kawaii-photobooth': '#ffe8f4'
  };
  const inkMap: Record<PolaroidFrameTheme, string> = {
    'classic-polaroid': '#1c1917',
    'vintage-scrapbook': '#5b2316',
    'love-letter': '#881337',
    'cinema-film': '#fde68a',
    'kawaii-photobooth': '#be185d'
  };

  // Base background
  ctx.fillStyle = bgMap[theme] || '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Outer border
  ctx.strokeStyle = theme === 'cinema-film' ? '#27272a' : '#e7e5e4';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 4, height - 4);

  const pad = 110;
  const boxTop = 130;
  const boxSize = width - pad * 2; // 1280x1280

  // Photo frame backing
  drawCanvasRoundRect(ctx, pad, boxTop, boxSize, boxSize, 28, '#18181b');

  // Load and draw photo
  let photoSource = polaroid.image || SAMPLE_IMAGES.polaroid;
  if (photoSource.startsWith('rmedia:')) {
    const resolved = await resolveRomanticMediaUrl(photoSource);
    if (resolved) photoSource = resolved;
  }

  await new Promise<void>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = Math.max(boxSize / img.width, boxSize / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = pad + (boxSize - dw) / 2;
      const dy = boxTop + (boxSize - dh) / 2;
      ctx.save();
      ctx.beginPath();
      if (typeof (ctx as any).roundRect === 'function') {
        (ctx as any).roundRect(pad, boxTop, boxSize, boxSize, 24);
      } else {
        ctx.rect(pad, boxTop, boxSize, boxSize);
      }
      ctx.clip();
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
      resolve();
    };
    img.onerror = () => resolve();
    img.src = photoSource;
  });

  // Photo inner edition tag (bottom-left "1500 • BF EDITION")
  const editionTag = polaroid.topTag || '1500 • BF EDITION';
  ctx.font = 'bold 22px sans-serif';
  const tagWidth = ctx.measureText(editionTag).width + 36;
  drawCanvasRoundRect(ctx, pad + 32, boxTop + boxSize - 68, tagWidth, 42, 21, 'rgba(0,0,0,0.76)', 'rgba(255,255,255,0.3)', 2);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(editionTag, pad + 50, boxTop + boxSize - 39);

  // Top Washi Tape ("♥ OUR MOMENT ♥")
  ctx.save();
  ctx.translate(width / 2, 72);
  ctx.rotate(-0.02);
  drawCanvasRoundRect(ctx, -140, -22, 280, 46, 6, '#ffd1df', '#ffffff', 3);
  ctx.fillStyle = '#9f1239';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('♥ OUR MOMENT ♥', 0, 8);
  ctx.restore();

  // Top-Right Floating Heart Badge
  const badgeCx = width - pad + 15;
  const badgeCy = boxTop - 15;
  ctx.save();
  ctx.beginPath();
  ctx.arc(badgeCx, badgeCy, 40, 0, Math.PI * 2);
  ctx.fillStyle = '#ff2a70';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  drawCanvasHeart(ctx, badgeCx, badgeCy + 2, 34, '#ffffff');
  ctx.restore();

  // Photo Title (Caption)
  ctx.fillStyle = inkMap[theme] || '#1c1917';
  ctx.font = 'italic bold 64px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText(polaroid.photoTitle || 'Forever with you ♥', width / 2, 1530, width - 160);

  // Date and Location pill
  const dateStr = polaroid.dateLabel || '2023-10-03';
  const locStr = polaroid.locationLabel ? ` · ${polaroid.locationLabel}` : '';
  const pillText = `♥  ${dateStr}${locStr}`;
  ctx.font = 'bold 30px sans-serif';
  const pillW = Math.min(width - 240, ctx.measureText(pillText).width + 50);
  drawCanvasRoundRect(
    ctx,
    (width - pillW) / 2,
    1590,
    pillW,
    52,
    26,
    theme === 'cinema-film' ? '#27272a' : '#fff1f2',
    theme === 'cinema-film' ? '#52525b' : '#fecdd3',
    2
  );
  ctx.fillStyle = theme === 'cinema-film' ? '#fde68a' : '#be123c';
  ctx.textAlign = 'center';
  ctx.fillText(pillText, width / 2, 1626, pillW - 20);

  // Myanmar love note or couple names
  ctx.fillStyle = theme === 'cinema-film' ? '#a1a1aa' : '#78716c';
  ctx.font = '28px "Noto Sans Myanmar", -apple-system, sans-serif';
  const noteText = (polaroid.loveNote || `${boyfriendName || ''} ♥ ${girlfriendName || ''}`).replace(/\n/g, ' ');
  ctx.fillText(noteText.slice(0, 85), width / 2, 1720, width - 180);

  return canvas.toDataURL('image/jpeg', 0.96);
}

function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0]?.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(parts[1] || '');
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.style.display = 'none';
  link.download = filename;
  link.href = blobUrl;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
    URL.revokeObjectURL(blobUrl);
  }, 30000);
}

export function canShareImageFile(blob: Blob, filename: string): boolean {
  if (typeof navigator === 'undefined' || typeof File === 'undefined') return false;
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
  try {
    const file = new File([blob], filename, { type: 'image/jpeg' });
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export async function shareImageFile(
  blob: Blob,
  filename: string,
  title?: string
): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (!canShareImageFile(blob, filename)) return 'unsupported';
  const file = new File([blob], filename, { type: 'image/jpeg' });
  try {
    await navigator.share({
      files: [file],
      title: title || 'Our Polaroid Keepsake'
    });
    return 'shared';
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}

export interface PolaroidExportResult {
  status: 'downloaded' | 'shared' | 'preview' | 'cancelled';
  dataUrl: string;
  blob: Blob;
  filename: string;
}

export async function downloadPolaroidJpeg(
  cardElement: HTMLElement | null,
  polaroid: PolaroidSettings,
  boyfriendName?: string,
  girlfriendName?: string
): Promise<PolaroidExportResult> {
  const safeName =
    (polaroid.photoTitle || girlfriendName || 'Keepsake')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'Keepsake';
  const filename = `Our_Polaroid_${safeName}.jpg`;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
    (typeof window !== 'undefined' && navigator.maxTouchPoints > 1 && window.innerWidth < 1024);
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isInAppBrowser = /FBAN|FBAV|FB_IAB|Instagram|Line|MicroMessenger|TikTok|Viber|Telegram/i.test(ua);

  // If polaroid image is stored via rmedia chunks, resolve before export
  let resolvedPolaroid = polaroid;
  if (polaroid.image?.startsWith('rmedia:')) {
    const resolvedUrl = await resolveRomanticMediaUrl(polaroid.image);
    if (resolvedUrl) {
      resolvedPolaroid = { ...polaroid, image: resolvedUrl };
    }
  }

  let dataUrl = '';
  if (cardElement) {
    try {
      // High pixelRatio creates crystal clear HD output (up to 1420px wide) without blur
      dataUrl = await toJpeg(cardElement, {
        quality: 0.96,
        pixelRatio: isMobile ? 3.5 : 4,
        cacheBust: true,
        style: {
          transform: 'none',
          margin: '0'
        }
      });
    } catch (err) {
      console.warn('html-to-image export failed, using 1500x1900 canvas fallback:', err);
    }
  }

  if (!dataUrl || dataUrl.length < 2000) {
    dataUrl = await renderPolaroidCanvasFallback(resolvedPolaroid, boyfriendName, girlfriendName);
  }

  const blob = dataUrlToBlob(dataUrl);

  if (isMobile) {
    // 1. Try native OS Share Sheet ("Save Image" goes directly to iOS Photos / Android Gallery)
    if (!isInAppBrowser) {
      const shareOutcome = await shareImageFile(blob, filename, polaroid.photoTitle);
      if (shareOutcome === 'shared') {
        return { status: 'shared', dataUrl, blob, filename };
      }
      if (shareOutcome === 'cancelled') {
        return { status: 'cancelled', dataUrl, blob, filename };
      }
    }

    // 2. On standard Android browsers, also trigger Blob URL download into Downloads/Gallery
    if (!isIOS && !isInAppBrowser) {
      triggerBlobDownload(blob, filename);
    }

    // 3. Always show mobile Save Preview Modal so users can long-press -> Save Image
    //    or tap Share/Save with a fresh user gesture (works in Safari, Chrome, and In-App WebViews!)
    return { status: 'preview', dataUrl, blob, filename };
  }

  // Desktop / PC: 1-click Blob URL download
  triggerBlobDownload(blob, filename);
  return { status: 'downloaded', dataUrl, blob, filename };
}

