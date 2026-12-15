import { useEffect, useState } from 'react';
import {
  X,
  Smartphone,
  Monitor,
  RotateCw,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';

export interface PreviewTarget {
  title: string;
  path: string;
  publicUrl: string;
}

interface CmsPreviewModalProps {
  target: PreviewTarget | null;
  onClose: () => void;
}

export function CmsPreviewModal({ target, onClose }: CmsPreviewModalProps) {
  const [viewport, setViewport] = useState<'mobile' | 'desktop'>('mobile');
  const [reloadKey, setReloadKey] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!target) return;
    setReloadKey(0);
    setCopied(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(target.publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4 lg:p-6"
      onClick={onClose}
    >
      <div
        className="bg-slate-100 rounded-none sm:rounded-2xl border-0 sm:border border-slate-200 shadow-2xl w-full max-w-6xl h-[100dvh] sm:h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Studio Toolbar */}
        <div className="bg-white border-b border-slate-200 px-3 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
              {target.title}
            </h3>
            <p className="text-[11px] sm:text-xs font-mono text-slate-500 truncate">
              {target.path}
            </p>
          </div>

          {/* Viewport Switcher */}
          <div className="hidden sm:inline-flex items-center p-1 bg-slate-100 border border-slate-200/80 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                viewport === 'mobile'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Smartphone size={14} />
              <span>Phone</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                viewport === 'desktop'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Monitor size={14} />
              <span>Desktop</span>
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 bg-white transition-colors cursor-pointer"
              title="ပြန်လည်စတင်မည်"
            >
              <RotateCw size={15} />
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="min-w-[40px] min-h-[40px] px-2.5 sm:px-3 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 bg-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              title="Link ကူးယူမည်"
            >
              {copied ? (
                <>
                  <Check size={14} className="text-emerald-600" />
                  <span className="hidden md:inline text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span className="hidden md:inline">Copy Link</span>
                </>
              )}
            </button>

            <a
              href={target.path}
              target="_blank"
              rel="noreferrer"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 bg-white transition-colors"
              title="Tab အသစ်ဖြင့် ဖွင့်မည်"
            >
              <ExternalLink size={15} />
            </a>

            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 bg-white transition-colors cursor-pointer"
              title="ပိတ်မည်"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Live Iframe Preview Stage */}
        <div className="flex-1 min-h-0 flex items-center justify-center p-0 sm:p-5 overflow-hidden bg-slate-200/60">
          <div
            className={`h-full bg-white overflow-hidden transition-all duration-300 shadow-none sm:shadow-xl border-0 sm:border border-slate-300/80 ${
              viewport === 'mobile'
                ? 'w-full sm:max-w-[400px] rounded-none sm:rounded-[28px] sm:ring-4 sm:ring-slate-900/5'
                : 'w-full rounded-none sm:rounded-xl'
            }`}
          >
            <iframe
              key={`${target.path}-${reloadKey}`}
              src={target.path}
              title={target.title}
              className="w-full h-full border-0 bg-white"
              allow="microphone; autoplay; encrypted-media; fullscreen"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
