import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Type,
  Link2,
  Copy,
  Check,
  RotateCcw,
  ChevronDown,
  ArrowLeft,
  ExternalLink,
  QrCode,
  Bold,
  Underline,
  Code2,
  FileText
} from 'lucide-react';
import { QrSavedLinkItem } from './QrCodeStudio';

export interface UrlToTextStudioProps {
  initialUrl?: string;
  savedLinks?: QrSavedLinkItem[];
  standalone?: boolean;
  onSendToQr?: (url: string) => void;
}

const LIVE_PUBLIC_ORIGIN = 'https://www.tutuchit.online';

function toPublicLink(rawUrl: string): string {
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

function ensureHttpUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function suggestDisplayTextFromUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return 'Tutuchit';
  try {
    const parsed = new URL(ensureHttpUrl(trimmed));
    const cleanHost = parsed.hostname.replace(/^www\./i, '');
    const domainPart = cleanHost.split('.')[0] || 'Link';
    return domainPart.charAt(0).toUpperCase() + domainPart.slice(1);
  } catch {
    return 'Tutuchit';
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const QUICK_LABELS = ['Tutuchit', 'Open Surprise 🎁', 'Click Here 💕', 'ကြည့်ရှုရန် နှိပ်ပါ'];

export function UrlToTextStudio({
  initialUrl,
  savedLinks = [],
  standalone = false,
  onSendToQr
}: UrlToTextStudioProps) {
  const defaultOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.hostname.startsWith('ais-dev-')
        ? LIVE_PUBLIC_ORIGIN
        : window.location.origin
      : LIVE_PUBLIC_ORIGIN;

  const initialDefaultUrl =
    initialUrl && initialUrl.trim() ? toPublicLink(initialUrl) : `${defaultOrigin}`;

  const [urlInput, setUrlInput] = useState<string>(initialDefaultUrl);
  const [displayText, setDisplayText] = useState<string>(() =>
    suggestDisplayTextFromUrl(initialDefaultUrl)
  );
  const [hasCustomLabel, setHasCustomLabel] = useState<boolean>(false);

  const [isBold, setIsBold] = useState<boolean>(true);
  const [isUnderline, setIsUnderline] = useState<boolean>(false);
  const [linkColor, setLinkColor] = useState<string>('#0f172a');

  const [selectedSavedUrl, setSelectedSavedUrl] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const richCopyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialUrl && initialUrl.trim()) {
      const resolved = toPublicLink(initialUrl);
      setUrlInput(resolved);
      if (!hasCustomLabel) {
        setDisplayText(suggestDisplayTextFromUrl(resolved));
      }
    }
  }, [initialUrl, hasCustomLabel]);

  const normalizedUrl = useMemo(() => ensureHttpUrl(urlInput), [urlInput]);
  const cleanLabel = displayText.trim() || suggestDisplayTextFromUrl(urlInput);

  const htmlSnippet = useMemo(() => {
    if (!normalizedUrl) return '';
    const styles: string[] = [
      `color:${linkColor}`,
      `text-decoration:${isUnderline ? 'underline' : 'none'}`,
      isBold ? 'font-weight:700' : 'font-weight:500'
    ];
    const inner = isBold ? `<strong>${escapeHtml(cleanLabel)}</strong>` : escapeHtml(cleanLabel);
    return `<a href="${escapeHtml(normalizedUrl)}" target="_blank" rel="noopener noreferrer" style="${styles.join(';')}">${inner}</a>`;
  }, [normalizedUrl, cleanLabel, isBold, isUnderline, linkColor]);

  const markdownSnippet = useMemo(() => {
    if (!normalizedUrl) return '';
    const textPart = isBold ? `**${cleanLabel}**` : cleanLabel;
    return `[${textPart}](${normalizedUrl})`;
  }, [normalizedUrl, cleanLabel, isBold]);

  const handleUrlChange = (nextUrl: string) => {
    setUrlInput(nextUrl);
    setSelectedSavedUrl('');
    if (!hasCustomLabel) {
      setDisplayText(suggestDisplayTextFromUrl(nextUrl));
    }
  };

  const handleCopyPlain = async (text: string, key: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2200);
      } finally {
        document.body.removeChild(ta);
      }
    }
  };

  const handleCopyRichLink = async () => {
    if (!normalizedUrl) return;
    const htmlPayload = htmlSnippet;
    const plainFallback = cleanLabel;

    // 1. Modern ClipboardItem with text/html + text/plain
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const item = new ClipboardItem({
          'text/html': new Blob([htmlPayload], { type: 'text/html' }),
          'text/plain': new Blob([plainFallback], { type: 'text/plain' })
        });
        await navigator.clipboard.write([item]);
        setCopiedKey('rich');
        setTimeout(() => setCopiedKey(null), 2400);
        return;
      }
    } catch {
      // Fallback to DOM selection copy
    }

    // 2. DOM Range selection fallback (works cleanly across older/mobile browsers)
    const el = richCopyRef.current;
    if (el) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
        try {
          document.execCommand('copy');
          setCopiedKey('rich');
          setTimeout(() => setCopiedKey(null), 2400);
        } finally {
          sel.removeAllRanges();
        }
        return;
      }
    }

    await handleCopyPlain(markdownSnippet, 'rich');
  };

  const handleReset = () => {
    const fallbackUrl = `${defaultOrigin}`;
    setUrlInput(fallbackUrl);
    setDisplayText(suggestDisplayTextFromUrl(fallbackUrl));
    setHasCustomLabel(false);
    setIsBold(true);
    setIsUnderline(false);
    setLinkColor('#0f172a');
    setSelectedSavedUrl('');
  };

  const content = (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: URL + Display Text Controls (7 cols) */}
        <div className="xl:col-span-7 space-y-5">
          {/* 1. Target URL Input + CMS Quick Pick */}
          <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Link2 size={16} className="text-[#9f1239] shrink-0" />
                <h2 className="text-sm font-bold text-slate-900">၁။ ဝင်ရောက်စေလိုသော Link ထည့်ပါ</h2>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-3">
              <div className="relative">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => handleUrlChange(e.target.value)}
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
                        if (val) {
                          const resolved = toPublicLink(val);
                          setUrlInput(resolved);
                          if (!hasCustomLabel) {
                            setDisplayText(suggestDisplayTextFromUrl(resolved));
                          }
                        }
                      }}
                      className="w-full min-h-[44px] appearance-none pl-3.5 pr-10 py-2 bg-white border border-slate-200 rounded-xl text-base sm:text-sm text-slate-700 font-medium focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 outline-none cursor-pointer"
                    >
                      <option value="">-- ဖန်တီးထားသော Link တစ်ခု ရွေးချယ်ပါ ({savedLinks.length}) --</option>
                      {savedLinks.map((item) => (
                        <option key={item.id} value={toPublicLink(item.url)}>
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

          {/* 2. Display Text Input + Styling */}
          <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Type size={16} className="text-[#9f1239] shrink-0" />
              <h2 className="text-sm font-bold text-slate-900">
                ၂။ မြင်ရမည့် စာသား (Display Text) ရေးပါ
              </h2>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                value={displayText}
                onChange={(e) => {
                  setDisplayText(e.target.value);
                  setHasCustomLabel(true);
                }}
                placeholder="ဥပမာ - Tutuchit"
                className="w-full min-h-[46px] px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500/15 focus:border-rose-400 outline-none text-base sm:text-sm font-semibold text-slate-900 placeholder-slate-400 transition-all"
              />

              {/* Quick Label Suggestions */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">အမြန်ရွေးရန်:</span>
                {QUICK_LABELS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setDisplayText(preset);
                      setHasCustomLabel(true);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      displayText === preset
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Bold / Underline / Color Controls */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsBold((prev) => !prev)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isBold
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Bold size={14} />
                <span>Bold Text</span>
              </button>

              <button
                type="button"
                onClick={() => setIsUnderline((prev) => !prev)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isUnderline
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Underline size={14} />
                <span>Underline</span>
              </button>

              <div className="flex items-center gap-1.5 ml-auto">
                <span className="text-xs text-slate-500 mr-1">စာသားအရောင်:</span>
                {['#0f172a', '#9f1239', '#1d4ed8'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setLinkColor(col)}
                    aria-label={`Select text color ${col}`}
                    className={`w-7 h-7 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                      linkColor === col
                        ? 'ring-2 ring-slate-900 ring-offset-2 border-white'
                        : 'border-black/15'
                    }`}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* 3. Alternative Formats (Markdown & HTML) */}
          <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-3.5">
            <h2 className="text-sm font-bold text-slate-900">
              တခြား Format များ (Telegram / Website)
            </h2>

            {/* Markdown Link */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <FileText size={13} className="text-slate-500" />
                  <span>Markdown (Telegram / Discord / Notion)</span>
                </div>
                <div className="text-xs font-mono text-slate-600 truncate select-all">
                  {markdownSnippet || '[Tutuchit](https://www.tutuchit.online)'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopyPlain(markdownSnippet, 'markdown')}
                disabled={!normalizedUrl}
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {copiedKey === 'markdown' ? (
                  <>
                    <Check size={14} className="text-emerald-600" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} className="text-slate-500" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* HTML Link */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Code2 size={13} className="text-slate-500" />
                  <span>HTML Link Code (Website / Blog)</span>
                </div>
                <div className="text-xs font-mono text-slate-600 truncate select-all">
                  {htmlSnippet || '<a href="https://www.tutuchit.online"><strong>Tutuchit</strong></a>'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopyPlain(htmlSnippet, 'html')}
                disabled={!normalizedUrl}
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {copiedKey === 'html' ? (
                  <>
                    <Check size={14} className="text-emerald-600" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} className="text-slate-500" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Live Interactive Clickable Preview & Copy Rich Link (5 cols) */}
        <div className="xl:col-span-5 xl:sticky xl:top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Type size={16} className="text-[#9f1239]" />
                <h2 className="text-sm font-bold text-slate-900">စမ်းနှိပ်ကြည့်ရန် (Live Preview)</h2>
              </div>
              <span className="text-[11px] text-slate-400">စာသားကိုနှိပ်၍ စမ်းသပ်ပါ</span>
            </div>

            {/* Clickable Hyperlink Text Box */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col items-center justify-center text-center min-h-[150px] space-y-3">
              {normalizedUrl ? (
                <>
                  <div ref={richCopyRef}>
                    <a
                      href={normalizedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-xl sm:text-2xl tracking-tight transition-opacity hover:opacity-80 inline-flex items-center gap-1.5 ${
                        isBold ? 'font-bold' : 'font-medium'
                      } ${isUnderline ? 'underline underline-offset-4' : 'no-underline'}`}
                      style={{ color: linkColor }}
                    >
                      <span>{cleanLabel}</span>
                    </a>
                  </div>
                  <a
                    href={normalizedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-slate-700 max-w-full truncate"
                  >
                    <span className="truncate">{normalizedUrl}</span>
                    <ExternalLink size={11} className="shrink-0" />
                  </a>
                </>
              ) : (
                <p className="text-xs text-slate-400">
                  Link ထည့်လိုက်ပါက ဤနေရာတွင် နှိပ်၍ရသော စာသားပေါ်လာပါမည်။
                </p>
              )}
            </div>

            {/* Primary Rich Link Copy + QR Send */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleCopyRichLink}
                disabled={!normalizedUrl}
                className="w-full min-h-[46px] px-4 py-2.5 bg-[#9f1239] hover:bg-[#881337] disabled:opacity-50 text-white font-semibold rounded-xl shadow-xs flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.98] cursor-pointer"
              >
                {copiedKey === 'rich' ? (
                  <>
                    <Check size={16} />
                    <span>Clickable Text ကို Copy ကူးပြီးပါပြီ</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    <span>စာသား Link ကို Copy ကူးမည်</span>
                  </>
                )}
              </button>

              {onSendToQr && normalizedUrl && (
                <button
                  type="button"
                  onClick={() => onSendToQr(normalizedUrl)}
                  className="w-full min-h-[44px] px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-xl flex items-center justify-center gap-2 text-xs transition-colors cursor-pointer"
                >
                  <QrCode size={15} className="text-[#9f1239]" />
                  <span>ဒီ Link ကို QR Code Studio ဖြင့် ထုတ်မည်</span>
                </button>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-1.5 text-[11px] text-slate-500 leading-relaxed">
              <p>
                <span className="font-semibold text-slate-700">Copy ကူးမည်</span> ခလုတ်ကို နှိပ်ပြီး Notes, Email, Google Docs, Word သို့မဟုတ် Rich Text နေရာများတွင် Paste ချပါက <span className="font-semibold text-slate-700">{cleanLabel}</span> စာသားတစ်ခုတည်းသာ ပေါ်ပြီး နှိပ်လိုက်လျှင် Link ထဲသို့ ရောက်သွားပါမည်။
              </p>
              <p>
                Telegram / Discord တို့တွင် သုံးလိုပါက <span className="font-semibold text-slate-700">Markdown</span> ကို Copy ကူး၍ ပို့နိုင်ပါသည်။
              </p>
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
              <Type size={17} />
            </div>
            <span className="font-bold text-base sm:text-lg text-slate-900 tracking-tight block truncate">
              URL to Text Converter
            </span>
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
            URL to Text Converter
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Link ကို သာမန်စာသားတစ်ခု (ဥပမာ - Tutuchit) အဖြစ်ပြောင်းပြီး နှိပ်လိုက်လျှင် Link ထဲဝင်သွားအောင် ဖန်တီးနိုင်ပါသည်။
          </p>
        </div>

        {content}
      </main>
    </div>
  );
}
