import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  QrCode,
  Download,
  Copy,
  Check,
  Palette,
  Sparkles,
  Link2,
  RotateCcw,
  Shapes,
  Frame,
  ChevronDown,
  ExternalLink,
  ArrowLeft,
  Image as ImageIcon,
  AlertTriangle
} from 'lucide-react';

export interface QrSavedLinkItem {
  id: string;
  label: string;
  category: string;
  url: string;
}

export interface QrCodeStudioProps {
  initialUrl?: string;
  savedLinks?: QrSavedLinkItem[];
  standalone?: boolean;
}

type DotStyle = 'square' | 'rounded' | 'dots' | 'diamond';
type EyeStyle = 'square' | 'rounded' | 'extra-round';
type ColorMode = 'solid' | 'linear' | 'radial';
type ErrorLevel = 'M' | 'Q' | 'H';
type CenterEmblem = 'none' | '❤️' | '🎁' | '🎂' | '✨' | '👑' | '💌';

interface QrThemePreset {
  id: string;
  name: string;
  subtitle: string;
  fgColor: string;
  fgColor2: string;
  colorMode: ColorMode;
  qrBgColor: string;
  frameBgColor: string;
  frameTextColor: string;
  dotStyle: DotStyle;
  eyeStyle: EyeStyle;
  emblem: CenterEmblem;
}

const QR_THEMES: QrThemePreset[] = [
  {
    id: 'classic',
    name: 'Classic Minimal',
    subtitle: 'သန့်ရှင်းပြတ်သားသော အဖြူအမဲ',
    fgColor: '#0f172a',
    fgColor2: '#334155',
    colorMode: 'solid',
    qrBgColor: '#ffffff',
    frameBgColor: '#ffffff',
    frameTextColor: '#0f172a',
    dotStyle: 'square',
    eyeStyle: 'square',
    emblem: 'none'
  },
  {
    id: 'rose',
    name: 'Rose Romance',
    subtitle: 'နှင်းဆီနီ အချစ် Gradient',
    fgColor: '#9f1239',
    fgColor2: '#e11d48',
    colorMode: 'linear',
    qrBgColor: '#ffffff',
    frameBgColor: '#fff1f2',
    frameTextColor: '#881337',
    dotStyle: 'rounded',
    eyeStyle: 'rounded',
    emblem: '❤️'
  },
  {
    id: 'midnight',
    name: 'Midnight Gold',
    subtitle: 'ညနက်ရွှေရောင် Luxury',
    fgColor: '#fbbf24',
    fgColor2: '#f59e0b',
    colorMode: 'linear',
    qrBgColor: '#0f172a',
    frameBgColor: '#020617',
    frameTextColor: '#fde68a',
    dotStyle: 'rounded',
    eyeStyle: 'extra-round',
    emblem: '👑'
  },
  {
    id: 'sakura',
    name: 'Sakura Pastel',
    subtitle: 'ပန်းရောင်နု ချစ်စရာစတိုင်',
    fgColor: '#db2777',
    fgColor2: '#fb7185',
    colorMode: 'radial',
    qrBgColor: '#ffffff',
    frameBgColor: '#fdf2f8',
    frameTextColor: '#9d174d',
    dotStyle: 'dots',
    eyeStyle: 'extra-round',
    emblem: '💌'
  },
  {
    id: 'emerald',
    name: 'Emerald Festive',
    subtitle: 'မြစိမ်းရောင် ခရစ္စမတ်စတိုင်',
    fgColor: '#15803d',
    fgColor2: '#0d9488',
    colorMode: 'linear',
    qrBgColor: '#ffffff',
    frameBgColor: '#f0fdf4',
    frameTextColor: '#14532d',
    dotStyle: 'rounded',
    eyeStyle: 'rounded',
    emblem: '🎁'
  },
  {
    id: 'ocean',
    name: 'Ocean Breeze',
    subtitle: 'ပင်လယ်ပြာ လန်းဆန်းစတိုင်',
    fgColor: '#1d4ed8',
    fgColor2: '#06b6d4',
    colorMode: 'linear',
    qrBgColor: '#ffffff',
    frameBgColor: '#f0f9ff',
    frameTextColor: '#1e3a8a',
    dotStyle: 'dots',
    eyeStyle: 'rounded',
    emblem: '✨'
  },
  {
    id: 'lavender',
    name: 'Lavender Dream',
    subtitle: 'ခရမ်းနုရောင် အိပ်မက်',
    fgColor: '#6d28d9',
    fgColor2: '#ec4899',
    colorMode: 'linear',
    qrBgColor: '#ffffff',
    frameBgColor: '#f5f3ff',
    frameTextColor: '#4c1d95',
    dotStyle: 'diamond',
    eyeStyle: 'extra-round',
    emblem: '🎂'
  },
  {
    id: 'kraft',
    name: 'Warm Kraft',
    subtitle: 'ကော်ဖီနွေးနွေး Vintage',
    fgColor: '#78350f',
    fgColor2: '#b45309',
    colorMode: 'linear',
    qrBgColor: '#fffbeb',
    frameBgColor: '#fef3c7',
    frameTextColor: '#78350f',
    dotStyle: 'rounded',
    eyeStyle: 'square',
    emblem: 'none'
  }
];

const QUICK_COLOR_SWATCHES = [
  '#0f172a',
  '#9f1239',
  '#e11d48',
  '#db2777',
  '#6d28d9',
  '#1d4ed8',
  '#0d9488',
  '#15803d',
  '#b45309',
  '#fbbf24'
];

const EMBLEM_OPTIONS: { value: CenterEmblem; label: string }[] = [
  { value: 'none', label: 'မထည့်ပါ' },
  { value: '❤️', label: '❤️' },
  { value: '🎁', label: '🎁' },
  { value: '🎂', label: '🎂' },
  { value: '✨', label: '✨' },
  { value: '👑', label: '👑' },
  { value: '💌', label: '💌' }
];

function isFinderCell(row: number, col: number, size: number): boolean {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= size - 7;
  const inBottomLeft = row >= size - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function isCenterLogoMask(row: number, col: number, size: number, hasEmblem: boolean): boolean {
  if (!hasEmblem) return false;
  const center = (size - 1) / 2;
  const radius = Math.max(2.4, size * 0.125);
  return Math.abs(row - center) <= radius && Math.abs(col - center) <= radius;
}

function normalizeUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return trimmed;
}

function getSafeFilename(rawUrl: string): string {
  try {
    const u = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
    const slug = `${u.hostname}${u.pathname}`
      .replace(/[^a-zA-Z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 36);
    return slug ? `qr-${slug}` : 'qrcode-tutuchit';
  } catch {
    return 'qrcode-tutuchit';
  }
}

const LIVE_PUBLIC_ORIGIN = 'https://www.tutuchit.online';

function isDevPreviewUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
    return parsed.hostname.startsWith('ais-dev-');
  } catch {
    return rawUrl.includes('ais-dev-');
  }
}

function toPublicQrUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (parsed.hostname.startsWith('ais-dev-')) {
      return `${LIVE_PUBLIC_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
    return trimmed;
  } catch {
    return trimmed;
  }
}

export function QrCodeStudio({ initialUrl, savedLinks = [], standalone = false }: QrCodeStudioProps) {
  const defaultOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.hostname.startsWith('ais-dev-')
        ? LIVE_PUBLIC_ORIGIN
        : window.location.origin
      : LIVE_PUBLIC_ORIGIN;

  const [urlInput, setUrlInput] = useState<string>(() =>
    initialUrl && initialUrl.trim() ? toPublicQrUrl(initialUrl) : `${defaultOrigin}/demo`
  );
  const [selectedThemeId, setSelectedThemeId] = useState<string>('rose');

  const [fgColor, setFgColor] = useState<string>(QR_THEMES[1].fgColor);
  const [fgColor2, setFgColor2] = useState<string>(QR_THEMES[1].fgColor2);
  const [colorMode, setColorMode] = useState<ColorMode>(QR_THEMES[1].colorMode);
  const [qrBgColor, setQrBgColor] = useState<string>(QR_THEMES[1].qrBgColor);
  const [frameBgColor, setFrameBgColor] = useState<string>(QR_THEMES[1].frameBgColor);
  const [frameTextColor, setFrameTextColor] = useState<string>(QR_THEMES[1].frameTextColor);

  const [dotStyle, setDotStyle] = useState<DotStyle>(QR_THEMES[1].dotStyle);
  const [eyeStyle, setEyeStyle] = useState<EyeStyle>(QR_THEMES[1].eyeStyle);
  const [emblem, setEmblem] = useState<CenterEmblem>(QR_THEMES[1].emblem);
  const [errorLevel, setErrorLevel] = useState<ErrorLevel>('Q');

  const [showFrame, setShowFrame] = useState<boolean>(true);
  const [frameTitle, setFrameTitle] = useState<string>('Scan Me');
  const [frameSubtitle, setFrameSubtitle] = useState<string>('TuTuChit Surprise');

  const [selectedSavedUrl, setSelectedSavedUrl] = useState<string>('');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'unsupported'>('idle');
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialUrl && initialUrl.trim()) {
      setUrlInput(toPublicQrUrl(initialUrl));
    }
  }, [initialUrl]);

  const applyTheme = useCallback((theme: QrThemePreset) => {
    setSelectedThemeId(theme.id);
    setFgColor(theme.fgColor);
    setFgColor2(theme.fgColor2);
    setColorMode(theme.colorMode);
    setQrBgColor(theme.qrBgColor);
    setFrameBgColor(theme.frameBgColor);
    setFrameTextColor(theme.frameTextColor);
    setDotStyle(theme.dotStyle);
    setEyeStyle(theme.eyeStyle);
    setEmblem(theme.emblem);
  }, []);

  const handleReset = () => {
    applyTheme(QR_THEMES[1]);
    setShowFrame(true);
    setFrameTitle('Scan Me');
    setFrameSubtitle('TuTuChit Surprise');
    setErrorLevel('Q');
  };

  const hasEmblem = emblem !== 'none';
  const effectiveErrorLevel: ErrorLevel = hasEmblem ? 'H' : errorLevel;

  const qrMatrix = useMemo(() => {
    const content = normalizeUrlInput(urlInput) || `${defaultOrigin}/demo`;
    try {
      const qr = QRCode.create(content, {
        errorCorrectionLevel: effectiveErrorLevel
      });
      return {
        size: qr.modules.size,
        data: qr.modules.data,
        content,
        error: null as string | null
      };
    } catch (err: any) {
      return {
        size: 0,
        data: new Uint8Array(0),
        content,
        error: err?.message || 'Link ရှည်လွန်းနေသဖြင့် QR ထုတ်၍မရပါ'
      };
    }
  }, [urlInput, effectiveErrorLevel, defaultOrigin]);

  // SVG Coordinate Geometry
  const quietZone = 3;
  const moduleCount = qrMatrix.size || 25;
  const qrUnitSize = moduleCount + quietZone * 2;
  const finderOrigins = [
    { row: 0, col: 0 },
    { row: 0, col: moduleCount - 7 },
    { row: moduleCount - 7, col: 0 }
  ];

  const getEyeRadii = (style: EyeStyle) => {
    if (style === 'square') return { outer: 0, inner: 0 };
    if (style === 'rounded') return { outer: 1.5, inner: 0.75 };
    return { outer: 2.4, inner: 1.35 };
  };

  const eyeRadii = getEyeRadii(eyeStyle);
  const gradientId = 'qrStudioFill';
  const fillRef = colorMode === 'solid' ? fgColor : `url(#${gradientId})`;

  const moduleElements = useMemo(() => {
    if (!qrMatrix.size) return [];
    const nodes: React.ReactNode[] = [];
    const size = qrMatrix.size;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinderCell(r, c, size)) continue;
        if (isCenterLogoMask(r, c, size, hasEmblem)) continue;
        const idx = r * size + c;
        if (!qrMatrix.data[idx]) continue;

        const x = quietZone + c;
        const y = quietZone + r;

        if (dotStyle === 'dots') {
          nodes.push(
            <circle
              key={`${r}-${c}`}
              cx={x + 0.5}
              cy={y + 0.5}
              r={0.41}
            />
          );
        } else if (dotStyle === 'rounded') {
          nodes.push(
            <rect
              key={`${r}-${c}`}
              x={x + 0.07}
              y={y + 0.07}
              width={0.86}
              height={0.86}
              rx={0.26}
              ry={0.26}
            />
          );
        } else if (dotStyle === 'diamond') {
          nodes.push(
            <polygon
              key={`${r}-${c}`}
              points={`${x + 0.5},${y + 0.06} ${x + 0.94},${y + 0.5} ${x + 0.5},${y + 0.94} ${x + 0.06},${y + 0.5}`}
            />
          );
        } else {
          nodes.push(
            <rect
              key={`${r}-${c}`}
              x={x}
              y={y}
              width={1.01}
              height={1.01}
            />
          );
        }
      }
    }
    return nodes;
  }, [qrMatrix, dotStyle, hasEmblem]);

  const emblemRadius = Math.max(2.6, moduleCount * 0.135);
  const centerCoord = qrUnitSize / 2;

  // Render high-res Canvas for PNG Download & Clipboard Copy
  const renderExportCanvas = useCallback((): HTMLCanvasElement | null => {
    if (!qrMatrix.size) return null;

    const canvas = document.createElement('canvas');
    const cardWidth = 1200;
    const outerPad = showFrame ? 96 : 64;
    const qrBoxSize = cardWidth - outerPad * 2;
    const headerSpace = showFrame ? 0 : 0;
    const footerSpace = showFrame
      ? frameTitle.trim() || frameSubtitle.trim()
        ? 176
        : 48
      : 0;
    const cardHeight = outerPad + qrBoxSize + footerSpace + (showFrame ? 52 : outerPad);

    canvas.width = cardWidth;
    canvas.height = cardHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // 1. Card Outer Background
    ctx.fillStyle = showFrame ? frameBgColor : qrBgColor;
    ctx.fillRect(0, 0, cardWidth, cardHeight);

    // Helper for rounded rect path
    const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    };

    // 2. Inner QR White/Custom Surface Box
    const qrX = outerPad;
    const qrY = outerPad + headerSpace;
    drawRoundedRect(qrX, qrY, qrBoxSize, qrBoxSize, showFrame ? 48 : 28);
    ctx.fillStyle = qrBgColor;
    ctx.fill();

    if (showFrame) {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // 3. Build Foreground Fill (solid, linear, radial)
    let fillStyle: string | CanvasGradient = fgColor;
    if (colorMode === 'linear') {
      const grad = ctx.createLinearGradient(qrX, qrY, qrX + qrBoxSize, qrY + qrBoxSize);
      grad.addColorStop(0, fgColor);
      grad.addColorStop(1, fgColor2);
      fillStyle = grad;
    } else if (colorMode === 'radial') {
      const cx = qrX + qrBoxSize / 2;
      const cy = qrY + qrBoxSize / 2;
      const grad = ctx.createRadialGradient(cx, cy, qrBoxSize * 0.05, cx, cy, qrBoxSize * 0.56);
      grad.addColorStop(0, fgColor2);
      grad.addColorStop(1, fgColor);
      fillStyle = grad;
    }

    const cellPx = qrBoxSize / qrUnitSize;
    const offset = quietZone * cellPx;
    ctx.fillStyle = fillStyle;

    // 4. Draw Data Modules
    const size = qrMatrix.size;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinderCell(r, c, size)) continue;
        if (isCenterLogoMask(r, c, size, hasEmblem)) continue;
        if (!qrMatrix.data[r * size + c]) continue;

        const mx = qrX + offset + c * cellPx;
        const my = qrY + offset + r * cellPx;

        if (dotStyle === 'dots') {
          ctx.beginPath();
          ctx.arc(mx + cellPx / 2, my + cellPx / 2, cellPx * 0.41, 0, Math.PI * 2);
          ctx.fill();
        } else if (dotStyle === 'rounded') {
          drawRoundedRect(
            mx + cellPx * 0.07,
            my + cellPx * 0.07,
            cellPx * 0.86,
            cellPx * 0.86,
            cellPx * 0.26
          );
          ctx.fill();
        } else if (dotStyle === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(mx + cellPx * 0.5, my + cellPx * 0.06);
          ctx.lineTo(mx + cellPx * 0.94, my + cellPx * 0.5);
          ctx.lineTo(mx + cellPx * 0.5, my + cellPx * 0.94);
          ctx.lineTo(mx + cellPx * 0.06, my + cellPx * 0.5);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(mx, my, cellPx * 1.015, cellPx * 1.015);
        }
      }
    }

    // 5. Draw 3 Finder Corner Eyes
    finderOrigins.forEach(({ row, col }) => {
      const fx = qrX + offset + col * cellPx;
      const fy = qrY + offset + row * cellPx;

      // Outer 7x7 Ring
      drawRoundedRect(
        fx + cellPx * 0.5,
        fy + cellPx * 0.5,
        cellPx * 6,
        cellPx * 6,
        eyeRadii.outer * cellPx
      );
      ctx.strokeStyle = fillStyle;
      ctx.lineWidth = cellPx;
      ctx.stroke();

      // Inner 3x3 Dot
      drawRoundedRect(
        fx + cellPx * 2,
        fy + cellPx * 2,
        cellPx * 3,
        cellPx * 3,
        eyeRadii.inner * cellPx
      );
      ctx.fillStyle = fillStyle;
      ctx.fill();
    });

    // 6. Center Emblem Badge
    if (hasEmblem) {
      const cx = qrX + qrBoxSize / 2;
      const cy = qrY + qrBoxSize / 2;
      const badgeRadius = emblemRadius * cellPx;

      ctx.beginPath();
      ctx.arc(cx, cy, badgeRadius, 0, Math.PI * 2);
      ctx.fillStyle = qrBgColor;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, badgeRadius * 0.88, 0, Math.PI * 2);
      ctx.strokeStyle = fgColor;
      ctx.lineWidth = Math.max(3, cellPx * 0.16);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `${Math.round(badgeRadius * 1.05)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.fillText(emblem, cx, cy + cellPx * 0.15);
    }

    // 7. Keepsake Frame Caption
    if (showFrame && (frameTitle.trim() || frameSubtitle.trim())) {
      const captionY = qrY + qrBoxSize + 74;
      ctx.textAlign = 'center';
      ctx.fillStyle = frameTextColor;

      if (frameTitle.trim()) {
        ctx.font = '700 54px "Plus Jakarta Sans", "Noto Sans Myanmar", system-ui, sans-serif';
        ctx.fillText(frameTitle.trim(), cardWidth / 2, captionY);
      }

      if (frameSubtitle.trim()) {
        ctx.globalAlpha = 0.78;
        ctx.font = '500 30px "Plus Jakarta Sans", "Noto Sans Myanmar", system-ui, sans-serif';
        ctx.fillText(frameSubtitle.trim(), cardWidth / 2, captionY + (frameTitle.trim() ? 56 : 10));
        ctx.globalAlpha = 1;
      }
    }

    return canvas;
  }, [
    qrMatrix,
    showFrame,
    frameBgColor,
    qrBgColor,
    fgColor,
    fgColor2,
    colorMode,
    qrUnitSize,
    quietZone,
    dotStyle,
    hasEmblem,
    finderOrigins,
    eyeRadii,
    emblemRadius,
    emblem,
    frameTitle,
    frameSubtitle,
    frameTextColor
  ]);

  const handleDownloadPng = () => {
    const canvas = renderExportCanvas();
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${getSafeFilename(qrMatrix.content)}.png`;
    link.click();
    setDownloadNotice('PNG ဖိုင်ကို ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ');
    setTimeout(() => setDownloadNotice(null), 2600);
  };

  const handleDownloadSvg = () => {
    if (!qrMatrix.size) return;
    const pad = showFrame ? 2.5 : 0;
    const footerH = showFrame && (frameTitle.trim() || frameSubtitle.trim()) ? 5.2 : showFrame ? 1.5 : 0;
    const totalW = qrUnitSize + pad * 2;
    const totalH = qrUnitSize + pad * 2 + footerH;

    const defsSvg =
      colorMode === 'linear'
        ? `<linearGradient id="qrGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${fgColor}" /><stop offset="100%" stop-color="${fgColor2}" /></linearGradient>`
        : colorMode === 'radial'
        ? `<radialGradient id="qrGrad" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="${fgColor2}" /><stop offset="100%" stop-color="${fgColor}" /></radialGradient>`
        : '';
    const fillAttr = colorMode === 'solid' ? fgColor : 'url(#qrGrad)';

    const parts: string[] = [];
    const size = qrMatrix.size;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinderCell(r, c, size)) continue;
        if (isCenterLogoMask(r, c, size, hasEmblem)) continue;
        if (!qrMatrix.data[r * size + c]) continue;
        const x = pad + quietZone + c;
        const y = pad + quietZone + r;

        if (dotStyle === 'dots') {
          parts.push(`<circle cx="${(x + 0.5).toFixed(2)}" cy="${(y + 0.5).toFixed(2)}" r="0.41" />`);
        } else if (dotStyle === 'rounded') {
          parts.push(
            `<rect x="${(x + 0.07).toFixed(2)}" y="${(y + 0.07).toFixed(2)}" width="0.86" height="0.86" rx="0.26" />`
          );
        } else if (dotStyle === 'diamond') {
          parts.push(
            `<polygon points="${(x + 0.5).toFixed(2)},${(y + 0.06).toFixed(2)} ${(x + 0.94).toFixed(2)},${(y + 0.5).toFixed(2)} ${(x + 0.5).toFixed(2)},${(y + 0.94).toFixed(2)} ${(x + 0.06).toFixed(2)},${(y + 0.5).toFixed(2)}" />`
          );
        } else {
          parts.push(`<rect x="${x}" y="${y}" width="1.01" height="1.01" />`);
        }
      }
    }

    const eyesSvg = finderOrigins
      .map(({ row, col }) => {
        const fx = pad + quietZone + col;
        const fy = pad + quietZone + row;
        return `
          <rect x="${fx + 0.5}" y="${fy + 0.5}" width="6" height="6" rx="${eyeRadii.outer}" fill="none" stroke="${fillAttr}" stroke-width="1" />
          <rect x="${fx + 2}" y="${fy + 2}" width="3" height="3" rx="${eyeRadii.inner}" fill="${fillAttr}" />
        `;
      })
      .join('');

    const emblemSvg = hasEmblem
      ? `
        <circle cx="${totalW / 2}" cy="${pad + qrUnitSize / 2}" r="${emblemRadius.toFixed(2)}" fill="${qrBgColor}" />
        <circle cx="${totalW / 2}" cy="${pad + qrUnitSize / 2}" r="${(emblemRadius * 0.88).toFixed(2)}" fill="none" stroke="${fgColor}" stroke-width="0.2" />
        <text x="${totalW / 2}" y="${pad + qrUnitSize / 2 + 0.15}" text-anchor="middle" dominant-baseline="central" font-size="${(emblemRadius * 1.12).toFixed(2)}">${emblem}</text>
      `
      : '';

    const escapeXml = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const captionSvg =
      showFrame && (frameTitle.trim() || frameSubtitle.trim())
        ? `
          ${
            frameTitle.trim()
              ? `<text x="${totalW / 2}" y="${pad + qrUnitSize + 2.2}" text-anchor="middle" fill="${frameTextColor}" font-family="sans-serif" font-weight="700" font-size="1.65">${escapeXml(frameTitle.trim())}</text>`
              : ''
          }
          ${
            frameSubtitle.trim()
              ? `<text x="${totalW / 2}" y="${pad + qrUnitSize + (frameTitle.trim() ? 3.9 : 2.5)}" text-anchor="middle" fill="${frameTextColor}" fill-opacity="0.78" font-family="sans-serif" font-weight="500" font-size="0.95">${escapeXml(frameSubtitle.trim())}</text>`
              : ''
          }
        `
        : '';

    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="1200" height="${Math.round(
      (1200 * totalH) / totalW
    )}">
  ${defsSvg ? `<defs>${defsSvg}</defs>` : ''}
  <rect x="0" y="0" width="${totalW}" height="${totalH}" rx="${showFrame ? '1.8' : '0.8'}" fill="${
      showFrame ? frameBgColor : qrBgColor
    }" />
  <rect x="${pad}" y="${pad}" width="${qrUnitSize}" height="${qrUnitSize}" rx="${
      showFrame ? '1.3' : '0.8'
    }" fill="${qrBgColor}" />
  <g fill="${fillAttr}">${parts.join('')}</g>
  ${eyesSvg}
  ${emblemSvg}
  ${captionSvg}
</svg>`;

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = `${getSafeFilename(qrMatrix.content)}.svg`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    setDownloadNotice('SVG Vector ဖိုင်ကို ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ');
    setTimeout(() => setDownloadNotice(null), 2600);
  };

  const handleCopyPng = async () => {
    const canvas = renderExportCanvas();
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (!blob || typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
        setCopyStatus('unsupported');
        setTimeout(() => setCopyStatus('idle'), 2800);
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2400);
    } catch {
      setCopyStatus('unsupported');
      setTimeout(() => setCopyStatus('idle'), 2800);
    }
  };

  const content = (
    <div className="space-y-6">
      {/* Main Studio Two-Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Controls (7 cols) */}
        <div className="xl:col-span-7 space-y-5">
          {/* 1. Link Input + CMS Quick Pick */}
          <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Link2 size={16} className="text-[#9f1239] shrink-0" />
                <h2 className="text-sm font-bold text-slate-900">Link ထည့်သွင်းရန်</h2>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>မူလအတိုင်းပြန်ထားမည်</span>
              </button>
            </div>

            <div className="space-y-3">
              <div className="relative">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    setSelectedSavedUrl('');
                  }}
                  placeholder="https://www.tutuchit.online/happy-birthday/..."
                  className="w-full min-h-[46px] pl-3.5 pr-20 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500/15 focus:border-rose-400 outline-none text-base sm:text-sm font-mono text-slate-800 placeholder-slate-400 transition-all"
                />
                {urlInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setUrlInput('');
                      setSelectedSavedUrl('');
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded-lg cursor-pointer"
                  >
                    ရှင်းမည်
                  </button>
                )}
              </div>

              {isDevPreviewUrl(urlInput) && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-2">
                  <div className="flex items-start gap-2 leading-relaxed">
                    <AlertTriangle size={15} className="text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      ဤ Link သည် Private Preview (<span className="font-mono">ais-dev-...</span>) ဖြစ်နေသောကြောင့် အခြားဖုန်းဖြင့် Scan ဖတ်လျှင် Loading တွင် ရပ်နေပါမည်။
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUrlInput((prev) => toPublicQrUrl(prev))}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    www.tutuchit.online သို့ ပြောင်းမည်
                  </button>
                </div>
              )}

              {savedLinks.length > 0 && (
                <div className="pt-1">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    CMS ထဲရှိ Client Link များမှ တိုက်ရိုက်ရွေးမည်
                  </label>
                  <div className="relative">
                    <select
                      value={selectedSavedUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedSavedUrl(val);
                        if (val) setUrlInput(toPublicQrUrl(val));
                      }}
                      className="w-full min-h-[44px] appearance-none pl-3.5 pr-10 py-2 bg-white border border-slate-200 rounded-xl text-base sm:text-sm text-slate-700 font-medium focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 outline-none cursor-pointer"
                    >
                      <option value="">-- ဖန်တီးထားသော Link တစ်ခု ရွေးချယ်ပါ ({savedLinks.length}) --</option>
                      {savedLinks.map((item) => (
                        <option key={item.id} value={toPublicQrUrl(item.url)}>
                          [{item.category}] {item.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 2. Theme Presets */}
          <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#9f1239] shrink-0" />
                <h2 className="text-sm font-bold text-slate-900">Theme အမျိုးအစားများ</h2>
              </div>
              <span className="text-xs text-slate-400 font-mono tabular-nums">
                {QR_THEMES.length} themes
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {QR_THEMES.map((theme) => {
                const isSelected = selectedThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => applyTheme(theme)}
                    className={`group text-left p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 min-h-[82px] ${
                      isSelected
                        ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="w-8 h-8 rounded-lg border border-black/10 flex items-center justify-center shrink-0 shadow-2xs"
                        style={{ backgroundColor: theme.frameBgColor }}
                      >
                        <div
                          className="w-4 h-4 rounded-xs"
                          style={{
                            background:
                              theme.colorMode === 'solid'
                                ? theme.fgColor
                                : `linear-gradient(135deg, ${theme.fgColor}, ${theme.fgColor2})`
                          }}
                        />
                      </div>
                      {theme.emblem !== 'none' && (
                        <span className="text-sm leading-none">{theme.emblem}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {theme.name}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {theme.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Custom Colors */}
          <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Palette size={16} className="text-[#9f1239] shrink-0" />
                <h2 className="text-sm font-bold text-slate-900">အရောင် စိတ်ကြိုက်ပြောင်းရန်</h2>
              </div>

              {/* Color Mode Segmented Switch */}
              <div className="inline-flex p-1 bg-slate-100 rounded-xl">
                {(
                  [
                    { key: 'solid', label: 'Solid' },
                    { key: 'linear', label: 'Gradient' },
                    { key: 'radial', label: 'Radial' }
                  ] as { key: ColorMode; label: string }[]
                ).map((mode) => (
                  <button
                    key={mode.key}
                    type="button"
                    onClick={() => setColorMode(mode.key)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      colorMode === mode.key
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Swatches for Foreground */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 mr-1">အမြန်ရွေးရန်:</span>
              {QUICK_COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setFgColor(swatch)}
                  aria-label={`Select color ${swatch}`}
                  className={`w-7 h-7 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                    fgColor.toLowerCase() === swatch.toLowerCase()
                      ? 'ring-2 ring-slate-900 ring-offset-2 border-white'
                      : 'border-black/15'
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {/* Primary QR Color */}
              <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer hover:border-slate-300">
                <div>
                  <div className="text-xs font-semibold text-slate-800">
                    {colorMode === 'solid' ? 'QR Code အရောင်' : 'ပထမအရောင် (Start)'}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase mt-0.5 tabular-nums">
                    {fgColor}
                  </div>
                </div>
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white p-0.5 cursor-pointer shrink-0"
                />
              </label>

              {/* Secondary Gradient Color */}
              {colorMode !== 'solid' && (
                <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer hover:border-slate-300">
                  <div>
                    <div className="text-xs font-semibold text-slate-800">ဒုတိယအရောင် (Gradient)</div>
                    <div className="text-[11px] font-mono text-slate-500 uppercase mt-0.5 tabular-nums">
                      {fgColor2}
                    </div>
                  </div>
                  <input
                    type="color"
                    value={fgColor2}
                    onChange={(e) => setFgColor2(e.target.value)}
                    className="w-10 h-10 rounded-lg border border-slate-200 bg-white p-0.5 cursor-pointer shrink-0"
                  />
                </label>
              )}

              {/* QR Inner Background */}
              <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer hover:border-slate-300">
                <div>
                  <div className="text-xs font-semibold text-slate-800">QR နောက်ခံအရောင်</div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase mt-0.5 tabular-nums">
                    {qrBgColor}
                  </div>
                </div>
                <input
                  type="color"
                  value={qrBgColor}
                  onChange={(e) => setQrBgColor(e.target.value)}
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white p-0.5 cursor-pointer shrink-0"
                />
              </label>

              {/* Card Outer Frame Background */}
              {showFrame && (
                <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer hover:border-slate-300">
                  <div>
                    <div className="text-xs font-semibold text-slate-800">Card Frame နောက်ခံ</div>
                    <div className="text-[11px] font-mono text-slate-500 uppercase mt-0.5 tabular-nums">
                      {frameBgColor}
                    </div>
                  </div>
                  <input
                    type="color"
                    value={frameBgColor}
                    onChange={(e) => setFrameBgColor(e.target.value)}
                    className="w-10 h-10 rounded-lg border border-slate-200 bg-white p-0.5 cursor-pointer shrink-0"
                  />
                </label>
              )}
            </div>
          </section>

          {/* 4. Shapes, Eyes & Center Emblem */}
          <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Shapes size={16} className="text-[#9f1239] shrink-0" />
              <h2 className="text-sm font-bold text-slate-900">ပုံစံနှင့် အလယ် Logo</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Dot Style */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-500">အစက်ပုံစံ (Pattern Style)</div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { key: 'square', label: 'Square' },
                      { key: 'rounded', label: 'Rounded' },
                      { key: 'dots', label: 'Dots' },
                      { key: 'diamond', label: 'Diamond' }
                    ] as { key: DotStyle; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setDotStyle(item.key)}
                      className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        dotStyle === item.key
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Finder Eye Style */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-500">ထောင့်ကွက်ပုံစံ (Corner Eyes)</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { key: 'square', label: 'Sharp' },
                      { key: 'rounded', label: 'Soft' },
                      { key: 'extra-round', label: 'Round' }
                    ] as { key: EyeStyle; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setEyeStyle(item.key)}
                      className={`min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        eyeStyle === item.key
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Center Emblem Picker */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">အလယ် Icon ထည့်မည်</span>
                {hasEmblem && (
                  <span className="text-[11px] text-emerald-700 font-medium">
                    High-Scan Safety (H)
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {EMBLEM_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setEmblem(opt.value)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      emblem === opt.value
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 5. Keepsake Card Frame Text */}
          <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Frame size={16} className="text-[#9f1239] shrink-0" />
                <h2 className="text-sm font-bold text-slate-900">Card Frame နှင့် စာသား</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowFrame((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showFrame
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {showFrame ? 'Frame ဖွင့်ထားသည်' : 'Frame ပိတ်ထားသည်'}
              </button>
            </div>

            {showFrame && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    အောက်ခြေ ခေါင်းစဉ် (Title)
                  </label>
                  <input
                    type="text"
                    value={frameTitle}
                    onChange={(e) => setFrameTitle(e.target.value)}
                    placeholder="Scan Me"
                    className="w-full min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm text-slate-800 focus:bg-white focus:border-slate-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    စာသားငယ် (Subtitle)
                  </label>
                  <input
                    type="text"
                    value={frameSubtitle}
                    onChange={(e) => setFrameSubtitle(e.target.value)}
                    placeholder="TuTuChit Surprise"
                    className="w-full min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm text-slate-800 focus:bg-white focus:border-slate-400 outline-none"
                  />
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Live Preview + Export Actions (5 cols) */}
        <div className="xl:col-span-5 xl:sticky xl:top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <QrCode size={16} className="text-[#9f1239]" />
                <h2 className="text-sm font-bold text-slate-900">QR Code အစမ်းကြည့်ရန်</h2>
              </div>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                ECC: {effectiveErrorLevel}
              </span>
            </div>

            {/* Keepsake Card Preview Surface */}
            <div className="flex items-center justify-center py-2">
              <div
                className="w-full max-w-[340px] rounded-3xl transition-colors duration-200 shadow-sm border border-slate-200/80 flex flex-col items-center"
                style={{
                  backgroundColor: showFrame ? frameBgColor : qrBgColor,
                  padding: showFrame ? '24px' : '18px'
                }}
              >
                <div
                  className="w-full aspect-square rounded-2xl p-3 flex items-center justify-center border border-black/5 shadow-2xs"
                  style={{ backgroundColor: qrBgColor }}
                >
                  {qrMatrix.error ? (
                    <div className="text-center p-4 text-xs text-red-600 font-medium">
                      {qrMatrix.error}
                    </div>
                  ) : (
                    <svg
                      viewBox={`0 0 ${qrUnitSize} ${qrUnitSize}`}
                      className="w-full h-full block"
                      role="img"
                      aria-label={`QR code for ${qrMatrix.content}`}
                    >
                      {colorMode !== 'solid' && (
                        <defs>
                          {colorMode === 'linear' ? (
                            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor={fgColor} />
                              <stop offset="100%" stopColor={fgColor2} />
                            </linearGradient>
                          ) : (
                            <radialGradient id={gradientId} cx="50%" cy="50%" r="58%">
                              <stop offset="0%" stopColor={fgColor2} />
                              <stop offset="100%" stopColor={fgColor} />
                            </radialGradient>
                          )}
                        </defs>
                      )}

                      <g fill={fillRef}>{moduleElements}</g>

                      {finderOrigins.map(({ row, col }) => {
                        const fx = quietZone + col;
                        const fy = quietZone + row;
                        return (
                          <g key={`${row}-${col}`}>
                            <rect
                              x={fx + 0.5}
                              y={fy + 0.5}
                              width={6}
                              height={6}
                              rx={eyeRadii.outer}
                              fill="none"
                              stroke={fillRef}
                              strokeWidth={1}
                            />
                            <rect
                              x={fx + 2}
                              y={fy + 2}
                              width={3}
                              height={3}
                              rx={eyeRadii.inner}
                              fill={fillRef}
                            />
                          </g>
                        );
                      })}

                      {hasEmblem && (
                        <g>
                          <circle
                            cx={centerCoord}
                            cy={centerCoord}
                            r={emblemRadius}
                            fill={qrBgColor}
                          />
                          <circle
                            cx={centerCoord}
                            cy={centerCoord}
                            r={emblemRadius * 0.88}
                            fill="none"
                            stroke={fgColor}
                            strokeWidth={0.22}
                          />
                          <text
                            x={centerCoord}
                            y={centerCoord + 0.14}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={emblemRadius * 1.12}
                          >
                            {emblem}
                          </text>
                        </g>
                      )}
                    </svg>
                  )}
                </div>

                {showFrame && (frameTitle.trim() || frameSubtitle.trim()) && (
                  <div
                    className="mt-4 text-center space-y-0.5 px-2 max-w-full"
                    style={{ color: frameTextColor }}
                  >
                    {frameTitle.trim() && (
                      <div className="text-lg font-bold tracking-tight truncate">
                        {frameTitle}
                      </div>
                    )}
                    {frameSubtitle.trim() && (
                      <div className="text-xs font-medium opacity-75 truncate">
                        {frameSubtitle}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Target URL Bar */}
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs">
              <span className="font-mono text-slate-600 truncate select-all">
                {qrMatrix.content}
              </span>
              <a
                href={qrMatrix.content.startsWith('http') ? qrMatrix.content : `https://${qrMatrix.content}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 font-semibold whitespace-nowrap shrink-0"
              >
                <ExternalLink size={13} />
                <span>စမ်းဖွင့်မည်</span>
              </a>
            </div>

            {/* Export Buttons */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={!!qrMatrix.error}
                className="w-full min-h-[46px] px-4 py-2.5 bg-[#9f1239] hover:bg-[#881337] disabled:opacity-50 text-white font-semibold rounded-xl shadow-xs flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.98] cursor-pointer"
              >
                <Download size={16} />
                <span>PNG ပုံ ဒေါင်းလုဒ်ဆွဲမည် (HD)</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  disabled={!!qrMatrix.error}
                  className="min-h-[44px] px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold rounded-xl flex items-center justify-center gap-1.5 text-xs transition-colors cursor-pointer"
                >
                  <ImageIcon size={15} className="text-slate-500" />
                  <span>SVG ဖိုင်</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyPng}
                  disabled={!!qrMatrix.error}
                  className="min-h-[44px] px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold rounded-xl flex items-center justify-center gap-1.5 text-xs transition-colors cursor-pointer"
                >
                  {copyStatus === 'copied' ? (
                    <>
                      <Check size={15} className="text-emerald-600" />
                      <span className="text-emerald-700">ပုံ Copy ကူးပြီးပါပြီ</span>
                    </>
                  ) : (
                    <>
                      <Copy size={15} className="text-slate-500" />
                      <span>ပုံ Copy ကူးမည်</span>
                    </>
                  )}
                </button>
              </div>

              {downloadNotice && (
                <p className="text-center text-xs font-medium text-emerald-700 pt-1">
                  {downloadNotice}
                </p>
              )}
              {copyStatus === 'unsupported' && (
                <p className="text-center text-xs text-amber-700 pt-1">
                  Browser မှ ပုံ Copy တိုက်ရိုက်မပေးပါ — PNG ခလုတ်ဖြင့် ဒေါင်းလုဒ်ဆွဲနိုင်ပါသည်။
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!standalone) {
    return content;
  }

  return (
    <div
      className="min-h-[100dvh] bg-slate-50 text-slate-800 pb-14"
      style={{ fontFamily: "'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif" }}
    >
      <nav className="bg-white/95 backdrop-blur-md border-b border-slate-200/90 sticky top-0 z-30">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#9f1239] text-white flex items-center justify-center shadow-xs shrink-0">
              <QrCode size={17} />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-base sm:text-lg text-slate-900 tracking-tight block truncate">
                QR Code Studio
              </span>
            </div>
          </div>

          <Link
            to="/cms"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft size={14} />
            <span>CMS သို့သွားမည်</span>
          </Link>
        </div>
      </nav>

      <main className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="space-y-1 pb-4 border-b border-slate-200/90">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            QR Code Studio
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Link တစ်ခုထည့်ပြီး Theme နှင့် အရောင်အမျိုးမျိုးဖြင့် QR Code ဖန်တီးဒေါင်းလုဒ်ဆွဲနိုင်ပါသည်။
          </p>
        </div>

        {content}
      </main>
    </div>
  );
}
