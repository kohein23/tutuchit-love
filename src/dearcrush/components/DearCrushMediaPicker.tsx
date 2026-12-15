import React, { useEffect, useRef, useState } from 'react';
import { Upload, Smile, Link2, X, Check, RotateCcw, Sparkles } from 'lucide-react';
import { DEAR_CRUSH_ASSETS } from '../defaultData';
import { KYUU_DEFAULT_ASSETS } from '../../kyuu/defaultAssets';
import {
  describeMediaKind,
  extractEmojiText,
  isEmojiMedia,
  readAnyMediaFile
} from '../dearCrushFirebase';
import { DearCrushMedia } from './DearCrushMedia';

interface DearCrushMediaPickerProps {
  isOpen: boolean;
  title: string;
  currentValue: string;
  defaultValue: string;
  onSelect: (newValue: string) => void;
  onClose: () => void;
}

const EMOJI_PRESETS = [
  '🥺', '🥰', '😍', '😘', '💖', '💘', '💝', '💕',
  '🐼', '🐻', '🐱', '🐰', '🧸', '💌', '💐', '🌹',
  '🎉', '🥳', '💍', '🫶', '👉👈', '😭', '🙈', '✨',
  '🎀', '🍓', '🦋', '💑', '👩‍❤️‍👨', '❤️‍🔥', '💓', '🌸'
];

const STICKER_PRESETS = [
  { label: 'Happy Panda', value: DEAR_CRUSH_ASSETS.happyPanda },
  { label: 'Pleading Panda', value: DEAR_CRUSH_ASSETS.pleadingPanda },
  { label: 'Hug Couple', value: DEAR_CRUSH_ASSETS.hugCouple },
  { label: 'Pouty Bear', value: KYUU_DEFAULT_ASSETS.poutyBear },
  { label: 'Sad Cat', value: KYUU_DEFAULT_ASSETS.sadCat },
  { label: 'Warm Hug', value: KYUU_DEFAULT_ASSETS.hugCouple }
];

export const DearCrushMediaPicker: React.FC<DearCrushMediaPickerProps> = ({
  isOpen,
  title,
  currentValue,
  defaultValue,
  onSelect,
  onClose
}) => {
  const [tab, setTab] = useState<'file' | 'emoji' | 'url'>('file');
  const [emojiInput, setEmojiInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (isEmojiMedia(currentValue)) {
      setTab('emoji');
      setEmojiInput(extractEmojiText(currentValue));
      setUrlInput('');
    } else if (currentValue.startsWith('http://') || currentValue.startsWith('https://')) {
      setTab('url');
      setUrlInput(currentValue);
      setEmojiInput('');
    } else {
      setTab('file');
      setEmojiInput('');
      setUrlInput('');
    }
  }, [isOpen, currentValue]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploading(true);
    try {
      const dataUrl = await readAnyMediaFile(file);
      onSelect(dataUrl);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'ဖိုင်တင်ရာတွင် အဆင်မပြေပါ');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleApplyEmoji = (rawEmoji: string) => {
    const clean = rawEmoji.trim();
    if (!clean) {
      setErrorMsg('Emoji တစ်ခုခု ရိုက်ထည့်ပါ သို့မဟုတ် ရွေးချယ်ပါ');
      return;
    }
    onSelect(`emoji:${clean}`);
    onClose();
  };

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed || (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('data:'))) {
      setErrorMsg('https:// ဖြင့်စသော ပုံ/GIF/Sticker Link အမှန် ထည့်ပေးပါ');
      return;
    }
    onSelect(trimmed);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[92dvh] sm:max-h-[88dvh] flex flex-col shadow-2xl border border-rose-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-2 bg-gradient-to-r from-rose-50 to-pink-50 shrink-0">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-gray-900 truncate">
              ✨ {title}
            </h3>
            <p className="text-[11px] text-rose-600 truncate">
              ပုံ, Sticker (PNG/GIF/WebP/SVG/WebM/MP4) နှင့် Emoji ရွေးနိုင်သည်
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ပိတ်မည်"
            className="w-10 h-10 rounded-full hover:bg-white text-gray-500 hover:text-gray-800 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-3 sm:px-4 pt-2.5 pb-2 bg-white border-b border-gray-100 shrink-0">
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-gray-100 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setTab('file');
                setErrorMsg('');
              }}
              className={`min-h-[40px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                tab === 'file'
                  ? 'bg-white text-[#ff1f6d] shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Upload size={14} />
              <span>ဖိုင်တင်မည်</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('emoji');
                setErrorMsg('');
              }}
              className={`min-h-[40px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                tab === 'emoji'
                  ? 'bg-white text-[#ff1f6d] shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Smile size={14} />
              <span>Emoji</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('url');
                setErrorMsg('');
              }}
              className={`min-h-[40px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                tab === 'url'
                  ? 'bg-white text-[#ff1f6d] shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Link2 size={14} />
              <span>Link (URL)</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {/* TAB 1: ANY-FORMAT FILE UPLOAD */}
          {tab === 'file' && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-rose-50/50 border border-rose-100">
                <div className="w-16 h-16 rounded-xl bg-white border border-rose-100 p-1 flex items-center justify-center overflow-hidden shrink-0">
                  {currentValue || defaultValue ? (
                    <DearCrushMedia
                      src={currentValue}
                      fallbackSrc={defaultValue}
                      emojiClassName="text-3xl leading-none"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-100 via-pink-50 to-sky-100 flex flex-col items-center justify-center leading-none">
                      <span className="text-base">👩‍❤️‍👨</span>
                      <span className="text-[7px] font-bold text-[#e11d48]">တူတူချစ်</span>
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 mb-1">
                    လက်ရှိ: {currentValue ? describeMediaKind(currentValue) : 'မူလပုံ'}
                  </span>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    ဖုန်း / ကွန်ပျူတာထဲမှ ပုံ၊ လှုပ်ရှားနေသော GIF / WebP Sticker၊ Transparent PNG/SVG၊ Video Sticker (WEBM/MP4) ဘယ် Format မဆို တင်နိုင်ပါသည်။
                  </p>
                </div>
              </div>

              <label className="block w-full rounded-2xl border-2 border-dashed border-rose-300 hover:border-[#ff1f6d] bg-gradient-to-b from-rose-50/40 to-white p-6 text-center cursor-pointer transition-all group">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-100 group-hover:bg-[#ff1f6d] text-[#ff1f6d] group-hover:text-white flex items-center justify-center transition-colors mb-3">
                  {uploading ? (
                    <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Upload size={22} />
                  )}
                </div>
                <p className="text-sm font-bold text-gray-800">
                  {uploading ? 'ဖိုင်ပြင်ဆင်နေပါသည်...' : 'ဖိုင်ရွေးချယ်ရန် နှိပ်ပါ (Format မရွေး)'}
                </p>
                <p className="text-[11px] text-gray-500 mt-1">
                  JPG · PNG · GIF · WEBP · SVG · AVIF · WEBM · MP4 · MOV (6MB အထိ)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  disabled={uploading}
                  onChange={handleFileChange}
                />
              </label>

              {/* Quick built-in sticker strip */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <Sparkles size={13} className="text-rose-500" />
                  <span>အသင့်သုံး Sticker များ</span>
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {STICKER_PRESETS.map((st) => (
                    <button
                      key={st.label}
                      type="button"
                      onClick={() => {
                        onSelect(st.value);
                        onClose();
                      }}
                      className={`p-1.5 rounded-xl border bg-white hover:border-[#ff1f6d] transition-all flex flex-col items-center gap-1 cursor-pointer ${
                        currentValue === st.value ? 'border-[#ff1f6d] ring-2 ring-rose-200' : 'border-gray-200'
                      }`}
                      title={st.label}
                    >
                      <div className="w-11 h-11 overflow-hidden rounded-lg flex items-center justify-center">
                        <img src={st.value} alt={st.label} className="w-full h-full object-contain" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EMOJI & STICKER PICKER */}
          {tab === 'emoji' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-700">
                  စိတ်ကြိုက် Emoji ရိုက်ထည့်ပါ (သို့) Paste လုပ်ပါ
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={emojiInput}
                    onChange={(e) => setEmojiInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyEmoji(emojiInput);
                      }
                    }}
                    placeholder="ဥပမာ - 🥺👉👈 (သို့) 💖"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-lg text-center focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyEmoji(emojiInput)}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#ff1f6d] to-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm hover:opacity-95 cursor-pointer shrink-0"
                  >
                    <Check size={15} />
                    <span>သုံးမည်</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-700">
                  တစ်ချက်နှိပ်ပြီး ရွေးနိုင်သော Emoji များ
                </p>
                <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5">
                  {EMOJI_PRESETS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => handleApplyEmoji(em)}
                      className="h-11 rounded-xl bg-rose-50/50 hover:bg-rose-100 border border-rose-100 hover:border-rose-300 text-xl sm:text-2xl flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DIRECT URL LINK */}
          {tab === 'url' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  GIF / Sticker / Photo / Video တိုက်ရိုက် Link (URL)
                </label>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyUrl();
                    }
                  }}
                  placeholder="https://media.tenor.com/.../sticker.gif"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-mono focus:ring-2 focus:ring-rose-400 outline-none"
                />
                <p className="text-[11px] text-gray-500">
                  Giphy, Tenor, Pinterest, Discord သို့မဟုတ် အခြား Direct Image/GIF/WebP/MP4/WebM URL များ ထည့်သုံးနိုင်ပါသည်။
                </p>
              </div>

              {urlInput.trim().startsWith('http') && (
                <div className="p-3 rounded-2xl bg-rose-50/40 border border-rose-100 flex flex-col items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                    Live Preview ({describeMediaKind(urlInput)})
                  </span>
                  <div className="w-28 h-28 rounded-xl bg-white border border-rose-100 p-1.5 flex items-center justify-center overflow-hidden">
                    <DearCrushMedia
                      src={urlInput.trim()}
                      fallbackSrc={defaultValue}
                      emojiClassName="text-5xl leading-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleApplyUrl}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#ff1f6d] to-rose-600 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 cursor-pointer"
              >
                <Check size={16} />
                <span>ဤ Link ကို အသုံးပြုမည်</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-gray-100 bg-gray-50/70 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => {
              onSelect(defaultValue);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 min-h-[42px] rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200/70 transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>မူလပုံ ပြန်ထားမည်</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 min-h-[42px] rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200/70 transition-colors cursor-pointer"
          >
            ပိတ်မည်
          </button>
        </div>
      </div>
    </div>
  );
};
