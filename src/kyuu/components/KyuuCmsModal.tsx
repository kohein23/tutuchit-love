import React, { useState, useRef } from 'react';
import {
  X, Upload, Plus, Trash2, Check, Copy, ExternalLink,
  Music, Loader2, RotateCcw, ChevronLeft, ChevronRight, Volume2
} from 'lucide-react';
import { CoupleProject } from '../types';
import { defaultKyuuProject } from '../defaultData';
import { KYUU_DEFAULT_ASSETS } from '../defaultAssets';
import { cleanKyuuSlug, storeKyuuMediaReference } from '../kyuuFirebase';
import { PUNCH_SOUND_OPTIONS, playPunchSound } from '../soundFx';
import { SmartMedia } from './SmartMedia';
import { compressAndReadFileAsDataUrl } from '../../utils/cmsHelpers';
import { uploadAudioFile } from '../../utils/audioUpload';

interface KyuuCmsModalProps {
  isOpen: boolean;
  isNew: boolean;
  initialData: CoupleProject | null;
  onClose: () => void;
  onSave: (project: CoupleProject) => Promise<void>;
}

type TabKey =
  | 'info'
  | 'share'
  | 'home'
  | 'messedUp'
  | 'hitReset'
  | 'pinky'
  | 'pull'
  | 'letter'
  | 'stillUs';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'info', label: 'အခြေခံ' },
  { key: 'share', label: 'Telegram Share' },
  { key: 'home', label: '၁။ အဖွင့်' },
  { key: 'messedUp', label: '၂။ ဝန်ခံစကား' },
  { key: 'hitReset', label: '၃။ စိတ်တိုပြေ' },
  { key: 'pinky', label: '၄။ လက်သန်းကတိ' },
  { key: 'pull', label: '၅။ ကတိစာရွက်' },
  { key: 'letter', label: '၆။ ရင်ဖွင့်စာ' },
  { key: 'stillUs', label: '၇။ နောက်ဆုံး' }
];

export const KyuuCmsModal: React.FC<KyuuCmsModalProps> = ({
  isOpen,
  isNew,
  initialData,
  onClose,
  onSave
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('info');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [audioUploading, setAudioUploading] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [uploadingMedia, setUploadingMedia] = useState<string | null>(null);
  const tabBarRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState<CoupleProject>(() => {
    const base = JSON.parse(JSON.stringify(defaultKyuuProject)) as CoupleProject;
    if (!initialData) return base;
    return {
      ...base,
      ...initialData,
      shareMeta: { ...base.shareMeta, ...(initialData.shareMeta || {}) },
      home: { ...base.home, ...(initialData.home || {}) },
      messedUp: {
        ...base.messedUp,
        ...(initialData.messedUp || {}),
        bodyParagraphs: initialData.messedUp?.bodyParagraphs?.length
          ? [...initialData.messedUp.bodyParagraphs]
          : [...base.messedUp.bodyParagraphs]
      },
      hitReset: {
        ...base.hitReset,
        ...(initialData.hitReset || {}),
        ouchPhrases: initialData.hitReset?.ouchPhrases?.length
          ? [...initialData.hitReset.ouchPhrases]
          : [...base.hitReset.ouchPhrases]
      },
      pinkyPromise: { ...base.pinkyPromise, ...(initialData.pinkyPromise || {}) },
      pullPromise: {
        ...base.pullPromise,
        ...(initialData.pullPromise || {}),
        promises: initialData.pullPromise?.promises?.length
          ? [...initialData.pullPromise.promises]
          : [...base.pullPromise.promises]
      },
      apologyLetter: { ...base.apologyLetter, ...(initialData.apologyLetter || {}) },
      stillUs: { ...base.stillUs, ...(initialData.stillUs || {}) }
    };
  });

  if (!isOpen) return null;

  const baseOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://www.tutuchit.online';

  const currentSlug = formData.slug || formData.id || 'default';
  const publicUrl = `${baseOrigin}/kyuu/${currentSlug}`;

  const handleClientNameChange = (val: string) => {
    setFormData((prev) => {
      const next = { ...prev, clientName: val };
      if (isNew && (!prev.slug || prev.slug === 'default' || prev.slug.endsWith('-couple'))) {
        const cleaned = cleanKyuuSlug(val);
        const generated = cleaned ? `${cleaned}-couple` : '';
        next.slug = generated;
        next.id = generated || prev.id;
      }
      return next;
    });
  };

  const handleSlugChange = (val: string) => {
    const cleaned = val
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}-]/gu, '-')
      .replace(/-+/g, '-');
    setFormData((prev) => ({
      ...prev,
      slug: cleaned,
      id: cleaned || prev.id
    }));
  };

  const handleMediaFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldKey: string,
    onDone: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingMedia(fieldKey);
      const dataUrl = await compressAndReadFileAsDataUrl(file, 480, 480, 0.78);
      onDone(dataUrl);
    } catch (err) {
      alert('မီဒီယာဖိုင် ဖတ်၍မရပါ: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setUploadingMedia(null);
      e.target.value = '';
    }
  };

  const handleMusicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/') && !file.name.match(/\.(mp3|wav|m4a|aac|ogg)$/i)) {
      alert('MP3 သို့မဟုတ် Audio ဖိုင်သာ ရွေးချယ်ပေးပါ');
      return;
    }
    try {
      setAudioUploading(true);
      setAudioProgress(0);
      const result = await uploadAudioFile(file, currentSlug, (p) => setAudioProgress(p));
      setFormData((prev) => ({ ...prev, musicUrl: result.url, musicEnabled: true }));
    } catch (err) {
      alert('Audio upload မအောင်မြင်ပါ: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setAudioUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async () => {
    try {
      setSaving(true);
      const finalSlug = (cleanKyuuSlug(formData.slug || formData.id || formData.clientName || 'couple') || 'couple');

      const [homeMedia, messedMedia, targetImg, stillImg, shareImg] = await Promise.all([
        storeKyuuMediaReference(formData.home.mediaUrl),
        storeKyuuMediaReference(formData.messedUp.mediaUrl),
        storeKyuuMediaReference(formData.hitReset.targetImageUrl || ''),
        storeKyuuMediaReference(formData.stillUs.mediaUrl),
        storeKyuuMediaReference(formData.shareMeta.imageUrl || '')
      ]);

      const payload: CoupleProject = {
        ...formData,
        id: finalSlug,
        slug: finalSlug,
        updatedAt: new Date().toISOString(),
        shareMeta: { ...formData.shareMeta, imageUrl: shareImg },
        home: { ...formData.home, mediaUrl: homeMedia },
        messedUp: { ...formData.messedUp, mediaUrl: messedMedia },
        hitReset: { ...formData.hitReset, targetImageUrl: targetImg },
        stillUs: { ...formData.stillUs, mediaUrl: stillImg }
      };

      await onSave(payload);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        onClose();
      }, 650);
    } catch (err) {
      alert('သိမ်းဆည်း၍ မရပါ: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setSaving(false);
    }
  };

  const scrollTabs = (dir: 'left' | 'right') => {
    tabBarRef.current?.scrollBy({ left: dir === 'left' ? -180 : 180, behavior: 'smooth' });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-4xl h-[100dvh] sm:h-auto sm:max-h-[92dvh] rounded-none sm:rounded-3xl shadow-2xl border-0 sm:border sm:border-rose-100 flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-gray-100 flex items-center justify-between gap-2 bg-gradient-to-r from-rose-50 to-pink-50 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 truncate">
              {isNew ? '🥺 Kyuu Website အသစ် ဖန်တီးမည်' : `ပြင်ဆင်မည် — ${formData.clientName || currentSlug}`}
            </h2>
            <p className="text-[11px] sm:text-xs text-rose-700 font-mono mt-0.5 truncate max-w-md">
              {publicUrl}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ပိတ်မည်"
            className="w-10 h-10 rounded-full bg-white text-gray-500 hover:text-gray-900 shadow-xs border border-gray-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X size={19} />
          </button>
        </div>

        {/* Scrollable 9 Tabs */}
        <div className="relative flex items-center border-b border-gray-200 bg-gray-50/70 px-1.5 sm:px-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollTabs('left')}
            aria-label="ဘယ်ဘက်သို့ရွှေ့မည်"
            className="hidden sm:flex p-1.5 text-gray-500 hover:text-gray-800 shrink-0 cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <div
            ref={tabBarRef}
            className="flex items-center gap-1.5 overflow-x-auto py-2 px-1 no-scrollbar flex-1"
          >
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`px-3.5 min-h-[40px] rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  activeTab === t.key
                    ? 'bg-[#881337] text-white shadow-xs'
                    : 'bg-white text-gray-600 hover:bg-rose-50 border border-gray-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => scrollTabs('right')}
            className="p-1.5 text-gray-500 hover:text-gray-800 shrink-0"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-sm">
          {/* TAB 1: INFO */}
          {activeTab === 'info' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    စုံတွဲအမည် (Client Name)
                  </label>
                  <input
                    type="text"
                    value={formData.clientName}
                    onChange={(e) => handleClientNameChange(e.target.value)}
                    placeholder="ဥပမာ - ကိုကို & ဘေဘီ"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    URL Slug (မြန်မာ/အင်္ဂလိပ် ရေးနိုင်သည်)
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    placeholder="koko-bby-couple"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-rose-400 outline-none font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    ဖုန်းနံပါတ် (Client Phone)
                  </label>
                  <input
                    type="text"
                    value={formData.clientPhone}
                    onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                    placeholder="09xxxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    ငွေပေးချေမှုမှတ်ချက် (Price Note)
                  </label>
                  <input
                    type="text"
                    value={formData.priceNote}
                    onChange={(e) => setFormData({ ...formData, priceNote: e.target.value })}
                    placeholder="Paid - 5,000 Ks"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>
              </div>

              {/* Share link box */}
              <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-rose-700">Public Share Link</div>
                  <div className="text-xs font-mono text-gray-700 truncate">{publicUrl}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(publicUrl);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 1800);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-1 hover:bg-rose-50"
                  >
                    {copiedLink ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={`/kyuu/${currentSlug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-white border border-rose-200 text-gray-700 hover:bg-rose-50"
                  >
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>

              {/* Music Settings */}
              <div className="p-4 rounded-2xl border border-gray-200 space-y-3 bg-gray-50/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-semibold text-gray-800">
                    <Music size={16} className="text-rose-600" />
                    <span>နောက်ခံသီချင်း (Background Music)</span>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.musicEnabled}
                      onChange={(e) => setFormData({ ...formData, musicEnabled: e.target.checked })}
                      className="rounded text-rose-600"
                    />
                    <span>သီချင်းဖွင့်မည်</span>
                  </label>
                </div>

                <input
                  type="text"
                  value={formData.musicUrl}
                  onChange={(e) => setFormData({ ...formData, musicUrl: e.target.value })}
                  placeholder="YouTube Link (သို့) MP3 Direct URL (သို့) အောက်မှ MP3 ဖိုင်တင်ပါ"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs outline-none focus:ring-2 focus:ring-rose-400"
                />

                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-gray-300 hover:bg-gray-50 cursor-pointer text-xs font-semibold">
                    {audioUploading ? (
                      <Loader2 size={14} className="animate-spin text-rose-600" />
                    ) : (
                      <Upload size={14} className="text-rose-600" />
                    )}
                    <span>
                      {audioUploading ? `တင်နေသည် ${audioProgress}%` : 'MP3 ဖိုင် တိုက်ရိုက်တင်မည်'}
                    </span>
                    <input type="file" accept="audio/*" onChange={handleMusicUpload} className="hidden" />
                  </label>
                  {formData.musicUrl && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, musicUrl: '' })}
                      className="text-xs text-red-600 hover:underline"
                    >
                      သီချင်းဖျက်မည်
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SHARE META + TELEGRAM PREVIEW */}
          {activeTab === 'share' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Share Title</label>
                  <input
                    type="text"
                    value={formData.shareMeta.title}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shareMeta: { ...formData.shareMeta, title: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Share Description</label>
                  <textarea
                    rows={3}
                    value={formData.shareMeta.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shareMeta: { ...formData.shareMeta, description: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Preview Image URL (Optional)</label>
                  <input
                    type="text"
                    value={formData.shareMeta.imageUrl || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shareMeta: { ...formData.shareMeta, imageUrl: e.target.value }
                      })
                    }
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs"
                  />
                </div>
              </div>

              {/* Live Telegram Preview Bubble */}
              <div className="rounded-2xl bg-[#182533] p-4 text-white space-y-2 shadow-inner">
                <div className="text-[11px] text-sky-300 font-semibold">Live Telegram Preview</div>
                <div className="bg-[#2b5278] rounded-2xl rounded-tr-sm p-3 space-y-2 max-w-xs ml-auto">
                  <div className="text-xs text-sky-200 underline break-all">{publicUrl}</div>
                  <div className="border-l-2 border-sky-400 pl-2.5 space-y-1">
                    <div className="text-[11px] font-bold text-sky-300">Kyuu Love Note</div>
                    <div className="text-xs font-bold text-white">
                      {formData.shareMeta.title || 'Title'}
                    </div>
                    <div className="text-[11px] text-slate-200 line-clamp-2">
                      {formData.shareMeta.description || 'Description'}
                    </div>
                    {formData.shareMeta.imageUrl && (
                      <div className="mt-1.5 rounded-lg overflow-hidden h-24 bg-black/20">
                        <SmartMedia
                          src={formData.shareMeta.imageUrl}
                          fallbackSrc={KYUU_DEFAULT_ASSETS.poutyBear}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HOME */}
          {activeTab === 'home' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Subtitle Pill</label>
                  <input
                    type="text"
                    value={formData.home.subtitle}
                    onChange={(e) =>
                      setFormData({ ...formData, home: { ...formData.home, subtitle: e.target.value } })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={formData.home.title}
                    onChange={(e) =>
                      setFormData({ ...formData, home: { ...formData.home, title: e.target.value } })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-gray-300"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <input
                  type="text"
                  value={formData.home.line1}
                  onChange={(e) =>
                    setFormData({ ...formData, home: { ...formData.home, line1: e.target.value } })
                  }
                  placeholder="Line 1"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300"
                />
                <input
                  type="text"
                  value={formData.home.line2}
                  onChange={(e) =>
                    setFormData({ ...formData, home: { ...formData.home, line2: e.target.value } })
                  }
                  placeholder="Line 2"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300"
                />
                <input
                  type="text"
                  value={formData.home.line3}
                  onChange={(e) =>
                    setFormData({ ...formData, home: { ...formData.home, line3: e.target.value } })
                  }
                  placeholder="Line 3"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Start Button Text</label>
                  <input
                    type="text"
                    value={formData.home.buttonText}
                    onChange={(e) =>
                      setFormData({ ...formData, home: { ...formData.home, buttonText: e.target.value } })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-gray-300"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border border-gray-200 bg-rose-50 shrink-0">
                    <SmartMedia
                      src={formData.home.mediaUrl}
                      fallbackSrc={KYUU_DEFAULT_ASSETS.poutyBear}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="text"
                      value={formData.home.mediaUrl}
                      onChange={(e) =>
                        setFormData({ ...formData, home: { ...formData.home, mediaUrl: e.target.value } })
                      }
                      placeholder="GIF / Sticker / WebM URL"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs"
                    />
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer">
                      <Upload size={12} />
                      <span>{uploadingMedia === 'home' ? 'Uploading...' : 'ပုံ/GIF/WebM တင်မည်'}</span>
                      <input
                        type="file"
                        accept="image/*,video/webm,.webm,.gif,.png,.webp"
                        onChange={(e) =>
                          handleMediaFileUpload(e, 'home', (url) =>
                            setFormData((p) => ({ ...p, home: { ...p.home, mediaUrl: url } }))
                          )
                        }
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: MESSED UP */}
          {activeTab === 'messedUp' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  type="text"
                  value={formData.messedUp.subtitle}
                  onChange={(e) =>
                    setFormData({ ...formData, messedUp: { ...formData.messedUp, subtitle: e.target.value } })
                  }
                  placeholder="Subtitle"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300"
                />
                <input
                  type="text"
                  value={formData.messedUp.title}
                  onChange={(e) =>
                    setFormData({ ...formData, messedUp: { ...formData.messedUp, title: e.target.value } })
                  }
                  placeholder="Title"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-700">ဝန်ခံစာပိုဒ်များ (Body Paragraphs)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        messedUp: {
                          ...formData.messedUp,
                          bodyParagraphs: [...formData.messedUp.bodyParagraphs, '']
                        }
                      })
                    }
                    className="text-xs text-rose-700 font-semibold flex items-center gap-1"
                  >
                    <Plus size={13} /> စာပိုဒ်ထပ်ထည့်မည်
                  </button>
                </div>
                {formData.messedUp.bodyParagraphs.map((p, idx) => (
                  <div key={idx} className="flex gap-2">
                    <textarea
                      rows={2}
                      value={p}
                      onChange={(e) => {
                        const arr = [...formData.messedUp.bodyParagraphs];
                        arr[idx] = e.target.value;
                        setFormData({
                          ...formData,
                          messedUp: { ...formData.messedUp, bodyParagraphs: arr }
                        });
                      }}
                      className="flex-1 px-3 py-2 rounded-xl border border-gray-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const arr = formData.messedUp.bodyParagraphs.filter((_, i) => i !== idx);
                        setFormData({
                          ...formData,
                          messedUp: { ...formData.messedUp, bodyParagraphs: arr }
                        });
                      }}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-xl self-start"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <input
                type="text"
                value={formData.messedUp.rewindingNote}
                onChange={(e) =>
                  setFormData({ ...formData, messedUp: { ...formData.messedUp, rewindingNote: e.target.value } })
                }
                placeholder="Italic Note"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <input
                  type="text"
                  value={formData.messedUp.buttonText}
                  onChange={(e) =>
                    setFormData({ ...formData, messedUp: { ...formData.messedUp, buttonText: e.target.value } })
                  }
                  placeholder="Button Text"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300"
                />
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border border-gray-200 bg-rose-50 shrink-0">
                    <SmartMedia
                      src={formData.messedUp.mediaUrl}
                      fallbackSrc={KYUU_DEFAULT_ASSETS.sadCat}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer">
                    <Upload size={13} />
                    <span>{uploadingMedia === 'messedUp' ? 'Uploading...' : 'ပုံ/GIF/WebM ပြောင်းမည်'}</span>
                    <input
                      type="file"
                      accept="image/*,video/webm,.webm,.gif,.png,.webp"
                      onChange={(e) =>
                        handleMediaFileUpload(e, 'messedUp', (url) =>
                          setFormData((p) => ({ ...p, messedUp: { ...p.messedUp, mediaUrl: url } }))
                        )
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: HIT RESET */}
          {activeTab === 'hitReset' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  type="text"
                  value={formData.hitReset.subtitle}
                  onChange={(e) =>
                    setFormData({ ...formData, hitReset: { ...formData.hitReset, subtitle: e.target.value } })
                  }
                  placeholder="Subtitle"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300"
                />
                <input
                  type="text"
                  value={formData.hitReset.title}
                  onChange={(e) =>
                    setFormData({ ...formData, hitReset: { ...formData.hitReset, title: e.target.value } })
                  }
                  placeholder="Title"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300"
                />
              </div>
              <textarea
                rows={2}
                value={formData.hitReset.description}
                onChange={(e) =>
                  setFormData({ ...formData, hitReset: { ...formData.hitReset, description: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs"
              />
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-full overflow-hidden border border-amber-200 bg-amber-50 shrink-0">
                  <SmartMedia
                    src={formData.hitReset.targetImageUrl}
                    fallbackSrc={KYUU_DEFAULT_ASSETS.punchTarget}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-1.5">
                  <input
                    type="text"
                    value={formData.hitReset.targetImageUrl || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        hitReset: { ...formData.hitReset, targetImageUrl: e.target.value }
                      })
                    }
                    placeholder="Target Image URL (အလွတ်ထားပါက Default 👊 ပြမည်)"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-semibold cursor-pointer">
                    <Upload size={12} />
                    <span>{uploadingMedia === 'hitReset' ? 'Uploading...' : 'Target ပုံတင်မည်'}</span>
                    <input
                      type="file"
                      accept="image/*,video/webm,.webm,.gif,.png,.webp"
                      onChange={(e) =>
                        handleMediaFileUpload(e, 'hitReset', (url) =>
                          setFormData((p) => ({ ...p, hitReset: { ...p.hitReset, targetImageUrl: url } }))
                        )
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Default Punch Sound Picker */}
              <div className="p-3.5 rounded-2xl bg-rose-50/60 border border-rose-200/80 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-900">
                  <Volume2 size={14} className="text-rose-600" />
                  <span>လက်သီးထိုးသံ (Default Punch Sound) — နှိပ်ပြီး အသံနားထောင်နိုင်သည်</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {PUNCH_SOUND_OPTIONS.map((opt) => {
                    const currentSound = formData.hitReset.punchSound || 'khwat';
                    const isSelected = currentSound === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setFormData((prev) => ({
                            ...prev,
                            hitReset: { ...prev.hitReset, punchSound: opt.id }
                          }));
                          playPunchSound(1, opt.id);
                        }}
                        title={opt.description}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-left text-xs font-semibold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-rose-50 hover:border-rose-300'
                        }`}
                      >
                        <span className="text-base leading-none shrink-0">{opt.emoji}</span>
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ouch Phrases */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-700">
                    ရိုက်တိုင်းပေါ်မည့် စာတိုများ (Ouch Phrases)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        hitReset: {
                          ...formData.hitReset,
                          ouchPhrases: [...formData.hitReset.ouchPhrases, 'အား! နာတယ်နော် 😣']
                        }
                      })
                    }
                    className="text-xs text-rose-700 font-semibold flex items-center gap-1"
                  >
                    <Plus size={13} /> ထပ်ထည့်မည်
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {formData.hitReset.ouchPhrases.map((phrase, idx) => (
                    <div key={idx} className="flex gap-1.5">
                      <input
                        type="text"
                        value={phrase}
                        onChange={(e) => {
                          const arr = [...formData.hitReset.ouchPhrases];
                          arr[idx] = e.target.value;
                          setFormData({
                            ...formData,
                            hitReset: { ...formData.hitReset, ouchPhrases: arr }
                          });
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const arr = formData.hitReset.ouchPhrases.filter((_, i) => i !== idx);
                          setFormData({
                            ...formData,
                            hitReset: { ...formData.hitReset, ouchPhrases: arr }
                          });
                        }}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={formData.hitReset.footnote || ''}
                onChange={(e) =>
                  setFormData({ ...formData, hitReset: { ...formData.hitReset, footnote: e.target.value } })
                }
                placeholder="Bottom Comforting Footnote"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs"
              />

              <input
                type="text"
                value={formData.hitReset.buttonText}
                onChange={(e) =>
                  setFormData({ ...formData, hitReset: { ...formData.hitReset, buttonText: e.target.value } })
                }
                placeholder="Next Button Text"
                className="w-full px-3 py-2 rounded-xl border border-gray-300"
              />
            </div>
          )}

          {/* TAB 6: PINKY PROMISE */}
          {activeTab === 'pinky' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                value={formData.pinkyPromise.subtitle}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    pinkyPromise: { ...formData.pinkyPromise, subtitle: e.target.value }
                  })
                }
                placeholder="Subtitle"
                className="px-3 py-2 rounded-xl border border-gray-300"
              />
              <input
                type="text"
                value={formData.pinkyPromise.title}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    pinkyPromise: { ...formData.pinkyPromise, title: e.target.value }
                  })
                }
                placeholder="Title"
                className="px-3 py-2 rounded-xl border border-gray-300"
              />
              <textarea
                rows={2}
                value={formData.pinkyPromise.description}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    pinkyPromise: { ...formData.pinkyPromise, description: e.target.value }
                  })
                }
                placeholder="Description"
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-gray-300 text-xs"
              />
              <input
                type="text"
                value={formData.pinkyPromise.lockPromptText}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    pinkyPromise: { ...formData.pinkyPromise, lockPromptText: e.target.value }
                  })
                }
                placeholder="Tap Target Text"
                className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
              />
              <input
                type="text"
                value={formData.pinkyPromise.unlockedFootnote}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    pinkyPromise: { ...formData.pinkyPromise, unlockedFootnote: e.target.value }
                  })
                }
                placeholder="Unlocked Footnote"
                className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
              />
              <input
                type="text"
                value={formData.pinkyPromise.lockedFootnote}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    pinkyPromise: { ...formData.pinkyPromise, lockedFootnote: e.target.value }
                  })
                }
                placeholder="Locked Footnote"
                className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
              />
              <input
                type="text"
                value={formData.pinkyPromise.buttonText}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    pinkyPromise: { ...formData.pinkyPromise, buttonText: e.target.value }
                  })
                }
                placeholder="Button Text (Before Lock)"
                className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
              />
              <input
                type="text"
                value={formData.pinkyPromise.lockedButtonText}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    pinkyPromise: { ...formData.pinkyPromise, lockedButtonText: e.target.value }
                  })
                }
                placeholder="Button Text (After Lock)"
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-gray-300 text-xs"
              />
            </div>
          )}

          {/* TAB 7: PULL PROMISE */}
          {activeTab === 'pull' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={formData.pullPromise.subtitle}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      pullPromise: { ...formData.pullPromise, subtitle: e.target.value }
                    })
                  }
                  placeholder="Subtitle"
                  className="px-3 py-2 rounded-xl border border-gray-300"
                />
                <input
                  type="text"
                  value={formData.pullPromise.title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      pullPromise: { ...formData.pullPromise, title: e.target.value }
                    })
                  }
                  placeholder="Title"
                  className="px-3 py-2 rounded-xl border border-gray-300"
                />
                <input
                  type="text"
                  value={formData.pullPromise.drawButtonText}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      pullPromise: { ...formData.pullPromise, drawButtonText: e.target.value }
                    })
                  }
                  placeholder="Draw Button Text"
                  className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
                />
                <input
                  type="text"
                  value={formData.pullPromise.keepButtonText}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      pullPromise: { ...formData.pullPromise, keepButtonText: e.target.value }
                    })
                  }
                  placeholder="Keep Button Text"
                  className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-700">ကတိစာရွက်များ (Promises List)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        pullPromise: {
                          ...formData.pullPromise,
                          promises: [...formData.pullPromise.promises, '']
                        }
                      })
                    }
                    className="text-xs text-rose-700 font-semibold flex items-center gap-1"
                  >
                    <Plus size={13} /> ကတိအသစ် ထည့်မည်
                  </button>
                </div>
                {formData.pullPromise.promises.map((promise, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={promise}
                      onChange={(e) => {
                        const arr = [...formData.pullPromise.promises];
                        arr[idx] = e.target.value;
                        setFormData({
                          ...formData,
                          pullPromise: { ...formData.pullPromise, promises: arr }
                        });
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const arr = formData.pullPromise.promises.filter((_, i) => i !== idx);
                        setFormData({
                          ...formData,
                          pullPromise: { ...formData.pullPromise, promises: arr }
                        });
                      }}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: APOLOGY LETTER */}
          {activeTab === 'letter' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  type="text"
                  value={formData.apologyLetter.subtitle}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      apologyLetter: { ...formData.apologyLetter, subtitle: e.target.value }
                    })
                  }
                  placeholder="Subtitle"
                  className="px-3 py-2 rounded-xl border border-gray-300"
                />
                <input
                  type="text"
                  value={formData.apologyLetter.title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      apologyLetter: { ...formData.apologyLetter, title: e.target.value }
                    })
                  }
                  placeholder="Title"
                  className="px-3 py-2 rounded-xl border border-gray-300"
                />
              </div>
              <input
                type="text"
                value={formData.apologyLetter.salutation}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    apologyLetter: { ...formData.apologyLetter, salutation: e.target.value }
                  })
                }
                placeholder="Salutation (e.g., ချစ်ရတဲ့ ဘေဘီသို့ —)"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs"
              />
              <textarea
                rows={6}
                value={formData.apologyLetter.letterBody}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    apologyLetter: { ...formData.apologyLetter, letterBody: e.target.value }
                  })
                }
                placeholder="ရင်ဖွင့်စာ အပြည့်အစုံ..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs leading-relaxed"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  type="text"
                  value={formData.apologyLetter.signOff}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      apologyLetter: { ...formData.apologyLetter, signOff: e.target.value }
                    })
                  }
                  placeholder="Sign-off"
                  className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
                />
                <input
                  type="text"
                  value={formData.apologyLetter.buttonText}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      apologyLetter: { ...formData.apologyLetter, buttonText: e.target.value }
                    })
                  }
                  placeholder="Button Text"
                  className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
                />
              </div>
            </div>
          )}

          {/* TAB 9: STILL US */}
          {activeTab === 'stillUs' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  type="text"
                  value={formData.stillUs.subtitle}
                  onChange={(e) =>
                    setFormData({ ...formData, stillUs: { ...formData.stillUs, subtitle: e.target.value } })
                  }
                  placeholder="Subtitle"
                  className="px-3 py-2 rounded-xl border border-gray-300"
                />
                <input
                  type="text"
                  value={formData.stillUs.title}
                  onChange={(e) =>
                    setFormData({ ...formData, stillUs: { ...formData.stillUs, title: e.target.value } })
                  }
                  placeholder="Title"
                  className="px-3 py-2 rounded-xl border border-gray-300"
                />
              </div>
              <input
                type="text"
                value={formData.stillUs.line1}
                onChange={(e) =>
                  setFormData({ ...formData, stillUs: { ...formData.stillUs, line1: e.target.value } })
                }
                placeholder="Line 1"
                className="w-full px-3 py-2 rounded-xl border border-gray-300"
              />
              <input
                type="text"
                value={formData.stillUs.line2}
                onChange={(e) =>
                  setFormData({ ...formData, stillUs: { ...formData.stillUs, line2: e.target.value } })
                }
                placeholder="Line 2"
                className="w-full px-3 py-2 rounded-xl border border-gray-300"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <input
                  type="text"
                  value={formData.stillUs.buttonText}
                  onChange={(e) =>
                    setFormData({ ...formData, stillUs: { ...formData.stillUs, buttonText: e.target.value } })
                  }
                  placeholder="Restart Button Text"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300"
                />
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border border-gray-200 bg-rose-50 shrink-0">
                    <SmartMedia
                      src={formData.stillUs.mediaUrl}
                      fallbackSrc={KYUU_DEFAULT_ASSETS.hugCouple}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer">
                    <Upload size={13} />
                    <span>{uploadingMedia === 'stillUs' ? 'Uploading...' : 'ပုံ/GIF/WebM ပြောင်းမည်'}</span>
                    <input
                      type="file"
                      accept="image/*,video/webm,.webm,.gif,.png,.webp"
                      onChange={(e) =>
                        handleMediaFileUpload(e, 'stillUs', (url) =>
                          setFormData((p) => ({ ...p, stillUs: { ...p.stillUs, mediaUrl: url } }))
                        )
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-5 py-3 sm:py-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-gray-100 bg-gray-50 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setFormData({ ...defaultKyuuProject, id: formData.id, slug: formData.slug })}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>မူလစာသား ပြန်ထားမည်</span>
          </button>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold text-gray-600 bg-white border border-gray-200 sm:border-transparent sm:bg-transparent hover:bg-gray-200 transition-colors cursor-pointer flex items-center justify-center"
            >
              ပိတ်မည်
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl bg-[#881337] hover:bg-[#700f2b] text-white text-xs sm:text-sm font-bold shadow-md disabled:opacity-60 transition-all cursor-pointer"
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin" />
              ) : saveSuccess ? (
                <Check size={14} />
              ) : null}
              <span>{saveSuccess ? 'သိမ်းဆည်းပြီးပါပြီ!' : saving ? 'သိမ်းနေသည်...' : 'သိမ်းဆည်းမည်'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
