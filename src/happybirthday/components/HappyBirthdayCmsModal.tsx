import React, { useEffect, useState } from 'react';
import {
  X,
  Cake,
  Music,
  Upload,
  Plus,
  Trash2,
  Sparkles,
  Image as ImageIcon,
  RotateCcw,
  Loader2
} from 'lucide-react';
import { HappyBirthdaySite } from '../types';
import { DEFAULT_HAPPY_BIRTHDAY_SITE, HB_DEFAULT_ASSETS } from '../defaultData';
import { normalizeHappyBirthdaySlug } from '../happyBirthdayFirebase';
import { HappyBirthdayMedia } from './HappyBirthdayMedia';
import { HappyBirthdayStickerPicker } from './HappyBirthdayStickerPicker';
import { uploadAudioFile } from '../../utils/audioUpload';
import { readAnyMediaFile, describeMediaKind } from '../../dearcrush/dearCrushFirebase';

type ModalTab = 'client' | 'intro_wishes' | 'melody_cake' | 'letter' | 'memories' | 'kiss';

type StickerTarget =
  | { kind: 'field'; field: 'introStickerUrl' | 'wishesStickerUrl' | 'melodyStickerUrl' | 'cakeStickerUrl' | 'kissStickerUrl'; title: string; defaultValue: string }
  | { kind: 'memory'; index: number; title: string };

interface HappyBirthdayCmsModalProps {
  isOpen: boolean;
  isNew: boolean;
  initialData: HappyBirthdaySite | null;
  onClose: () => void;
  onSave: (data: HappyBirthdaySite) => Promise<void>;
}

export function HappyBirthdayCmsModal({
  isOpen,
  isNew,
  initialData,
  onClose,
  onSave
}: HappyBirthdayCmsModalProps) {
  const [form, setForm] = useState<HappyBirthdaySite>(() => ({
    ...DEFAULT_HAPPY_BIRTHDAY_SITE
  }));
  const [tab, setTab] = useState<ModalTab>('client');
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState('');
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [stickerTarget, setStickerTarget] = useState<StickerTarget | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      const memList =
        Array.isArray(initialData.memoryPhotos) && initialData.memoryPhotos.length > 0
          ? initialData.memoryPhotos.slice(0, 6).map((m) => ({ ...m }))
          : DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos.map((m) => ({ ...m }));
      while (memList.length < 3) {
        const fb = DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos[memList.length % 3];
        memList.push({ id: `mem-${memList.length + 1}`, url: fb.url, caption: fb.caption });
      }
      setForm({
        ...DEFAULT_HAPPY_BIRTHDAY_SITE,
        ...initialData,
        memoryPhotos: memList
      });
      setSlugTouched(!isNew);
    } else {
      setForm({
        ...DEFAULT_HAPPY_BIRTHDAY_SITE,
        id: '',
        slug: '',
        clientName: '',
        clientPhone: '',
        priceNote: '',
        memoryPhotos: DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos.map((m) => ({ ...m }))
      });
      setSlugTouched(false);
    }
    setTab('client');
    setFormError('');
    setStickerTarget(null);
  }, [isOpen, initialData, isNew]);

  if (!isOpen) return null;

  const handleClientNameChange = (val: string) => {
    setForm((prev) => {
      const next = { ...prev, clientName: val };
      if (isNew && !slugTouched) {
        const auto = normalizeHappyBirthdaySlug(val.replace(/\s+/g, '-'));
        next.slug = auto === 'default' ? '' : auto;
      }
      return next;
    });
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingAudio(true);
      setAudioProgress(10);
      const res = await uploadAudioFile(file, form.slug || 'birthday', setAudioProgress);
      setForm((p) => ({ ...p, musicUrl: res.url, musicEnabled: true }));
    } catch (err: any) {
      setFormError('သီချင်းဖိုင်တင်ရာတွင် အဆင်မပြေပါ: ' + (err?.message || err));
    } finally {
      setUploadingAudio(false);
      setAudioProgress(0);
    }
  };

  const addMemoryPhoto = () => {
    setForm((prev) => {
      if (prev.memoryPhotos.length >= 6) return prev;
      const idx = prev.memoryPhotos.length;
      const fallback = DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos[idx % 3];
      return {
        ...prev,
        memoryPhotos: [
          ...prev.memoryPhotos,
          {
            id: `mem-${Date.now()}-${idx + 1}`,
            url: fallback.url,
            caption: `အမှတ်တရ ပုံလေး (${idx + 1}) 💕`
          }
        ]
      };
    });
  };

  const removeMemoryPhoto = (index: number) => {
    setForm((prev) => {
      if (prev.memoryPhotos.length <= 3) return prev;
      return {
        ...prev,
        memoryPhotos: prev.memoryPhotos.filter((_, i) => i !== index)
      };
    });
  };

  const updateMemoryPhoto = (index: number, patch: { url?: string; caption?: string }) => {
    setForm((prev) => {
      const next = [...prev.memoryPhotos];
      next[index] = { ...next[index], ...patch };
      return { ...prev, memoryPhotos: next };
    });
  };

  const handleBatchMemoryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 6);
    if (files.length === 0) return;
    try {
      const urls = await Promise.all(files.map((f) => readAnyMediaFile(f, 1200)));
      setForm((prev) => {
        const current = [...prev.memoryPhotos];
        urls.forEach((url, i) => {
          if (i < current.length) {
            current[i] = { ...current[i], url };
          } else if (current.length < 6) {
            current.push({
              id: `mem-${Date.now()}-${i + 1}`,
              url,
              caption: `အမှတ်တရ (${current.length + 1}) 💕`
            });
          }
        });
        return { ...prev, memoryPhotos: current.slice(0, 6) };
      });
    } catch (err: any) {
      setFormError(err?.message || 'ပုံများတင်ရာတွင် အဆင်မပြေပါ');
    }
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.slug && !form.id) {
      setFormError('Slug (လိပ်စာအမည်) ထည့်သွင်းပေးပါ (ဥပမာ - mama-hbd)');
      setTab('client');
      return;
    }
    try {
      setSaving(true);
      await onSave(form);
      onClose();
    } catch (err: any) {
      setFormError('သိမ်းဆည်းရာတွင် အဆင်မပြေပါ: ' + (err?.message || err));
    } finally {
      setSaving(false);
    }
  };

  const renderStickerRow = (
    label: string,
    field: 'introStickerUrl' | 'wishesStickerUrl' | 'melodyStickerUrl' | 'cakeStickerUrl' | 'kissStickerUrl',
    fallbackImg: string,
    allowClear = false
  ) => {
    const current = form[field] || '';
    return (
      <div className="flex items-center gap-3 p-3 rounded-2xl bg-rose-50/50 border border-rose-100">
        <div className="w-16 h-16 rounded-xl bg-white border border-rose-100 p-1.5 flex items-center justify-center overflow-hidden shrink-0">
          {current || fallbackImg ? (
            <HappyBirthdayMedia
              src={current}
              fallbackSrc={fallbackImg}
              emojiClassName="text-3xl leading-none"
            />
          ) : (
            <span className="text-3xl">🎂</span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-gray-800">{label}</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
              {current ? describeMediaKind(current) : allowClear ? 'Default Cake SVG' : 'Default Sticker'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setStickerTarget({
                  kind: 'field',
                  field,
                  title: label,
                  defaultValue: fallbackImg
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-[#e11d48] text-xs font-bold shadow-2xs cursor-pointer"
            >
              <ImageIcon size={13} />
              <span>Sticker / ပုံ / Emoji ပြောင်းမည်</span>
            </button>
            {allowClear && current && (
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, [field]: '' }))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Default Cake သုံးမည်</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const tabs: { key: ModalTab; label: string }[] = [
    { key: 'client', label: '၁။ Client & Music' },
    { key: 'intro_wishes', label: '၂။ Intro & Wishes' },
    { key: 'melody_cake', label: '၃။ Melody & Cake' },
    { key: 'letter', label: '၄။ Love Letter' },
    { key: 'memories', label: '၅။ Memory Photos (၃-၆ ပုံ)' },
    { key: 'kiss', label: '၆။ Finale Kiss' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92dvh] flex flex-col shadow-2xl border border-rose-100 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-rose-50 to-pink-50 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#ff2d6b] to-rose-400 text-white flex items-center justify-center shadow-sm shrink-0">
              <Cake size={18} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-gray-900 truncate">
                {isNew ? '🎂 Happy Birthday Website အသစ် ဖန်တီးမည်' : '🎂 Happy Birthday Website ပြင်ဆင်မည်'}
              </h2>
              <p className="text-[11px] text-rose-600 font-mono truncate">
                /happy-birthday/{form.slug || form.id || 'your-slug'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-white/80 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 py-2.5 bg-white border-b border-gray-100 overflow-x-auto shrink-0">
          <div className="inline-flex gap-1.5 min-w-max">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  tab === t.key
                    ? 'bg-[#e11d48] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200/80'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {formError && (
            <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
              {formError}
            </div>
          )}

          {/* TAB 1: CLIENT & MUSIC */}
          {tab === 'client' && (
            <div className="space-y-5">
              <div className="space-y-4 bg-rose-50/40 border border-rose-100 rounded-2xl p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                  Customer နှင့် Link အချက်အလက်
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Client အမည်
                    </label>
                    <input
                      type="text"
                      required
                      value={form.clientName}
                      onChange={(e) => handleClientNameChange(e.target.value)}
                      placeholder="ဥပမာ - MaMa 30th Birthday"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      URL Slug (/happy-birthday/...)
                    </label>
                    <input
                      type="text"
                      required
                      disabled={!isNew && form.id === 'default'}
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm((p) => ({
                          ...p,
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '')
                        }));
                      }}
                      placeholder="mama-hbd"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:ring-2 focus:ring-rose-400 outline-none bg-white disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      ဖုန်းနံပါတ် (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.clientPhone || ''}
                      onChange={(e) => setForm((p) => ({ ...p, clientPhone: e.target.value }))}
                      placeholder="09..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      ငွေပေးချေမှု မှတ်ချက် (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.priceNote || ''}
                      onChange={(e) => setForm((p) => ({ ...p, priceNote: e.target.value }))}
                      placeholder="Paid / 5,000 Ks"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 bg-white border border-gray-200 rounded-2xl p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                    <Music size={14} />
                    <span>မွေးနေ့သီချင်း (Background Music)</span>
                  </h3>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.musicEnabled !== false}
                      onChange={(e) => setForm((p) => ({ ...p, musicEnabled: e.target.checked }))}
                      className="rounded text-rose-600 focus:ring-rose-500"
                    />
                    <span>သီချင်းဖွင့်မည်</span>
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-gray-700">
                    YouTube Link (သို့) MP3 Direct Link (ဗလာထားပါက မူလ Happy Birthday Music Box သံစဉ် ဖွင့်ပေးပါမည်)
                  </label>
                  <input
                    type="text"
                    value={form.musicUrl || ''}
                    onChange={(e) => setForm((p) => ({ ...p, musicUrl: e.target.value }))}
                    placeholder="https://youtube.com/watch?v=... (သို့) https://.../song.mp3"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-mono focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-[#e11d48] text-xs font-bold cursor-pointer">
                    {uploadingAudio ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                    <span>
                      {uploadingAudio ? `တင်နေသည် ${audioProgress}%` : 'MP3 ဖိုင်တင်မည်'}
                    </span>
                    <input
                      type="file"
                      accept="audio/*"
                      disabled={uploadingAudio}
                      onChange={handleAudioUpload}
                      className="hidden"
                    />
                  </label>

                  {form.musicUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, musicUrl: '' }))}
                      className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold cursor-pointer"
                    >
                      သီချင်းဖျက်ပြီး Default Music Box သုံးမည်
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INTRO & WISHES */}
          {tab === 'intro_wishes' && (
            <div className="space-y-6">
              {/* Screen 1 */}
              <div className="space-y-3 bg-white border border-gray-200 rounded-2xl p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                  စာမျက်နှာ (၁) — Intro Surprise
                </h3>
                {renderStickerRow('Intro Sticker (Hug Panda & Bear)', 'introStickerUrl', HB_DEFAULT_ASSETS.introHug)}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">ထိပ်ဆုံး Badge စာသား</label>
                    <input
                      type="text"
                      value={form.introBadge}
                      onChange={(e) => setForm((p) => ({ ...p, introBadge: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">ခေါင်းစဉ်ကြီး (Title)</label>
                    <input
                      type="text"
                      value={form.introTitle}
                      onChange={(e) => setForm((p) => ({ ...p, introTitle: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Sticker အောက် စာသား</label>
                    <input
                      type="text"
                      value={form.introStickerCaption}
                      onChange={(e) => setForm((p) => ({ ...p, introStickerCaption: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">ခလုတ်စာသား (Button)</label>
                    <input
                      type="text"
                      value={form.introButtonText}
                      onChange={(e) => setForm((p) => ({ ...p, introButtonText: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">အောက်ခြေ စာသား</label>
                  <textarea
                    rows={2}
                    value={form.introBody}
                    onChange={(e) => setForm((p) => ({ ...p, introBody: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>

              {/* Screen 2 */}
              <div className="space-y-3 bg-white border border-gray-200 rounded-2xl p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                  စာမျက်နှာ (၂) — Birthday Wishes
                </h3>
                {renderStickerRow('Wishes Sticker (Sweet Hearts Hug)', 'wishesStickerUrl', HB_DEFAULT_ASSETS.wishesHearts)}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Badge စာသား</label>
                    <input
                      type="text"
                      value={form.wishesBadge}
                      onChange={(e) => setForm((p) => ({ ...p, wishesBadge: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">ခေါင်းစဉ်ကြီး</label>
                    <input
                      type="text"
                      value={form.wishesTitle}
                      onChange={(e) => setForm((p) => ({ ...p, wishesTitle: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Sticker အောက် စာသား</label>
                    <input
                      type="text"
                      value={form.wishesStickerCaption}
                      onChange={(e) => setForm((p) => ({ ...p, wishesStickerCaption: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">ခလုတ်စာသား</label>
                    <input
                      type="text"
                      value={form.wishesButtonText}
                      onChange={(e) => setForm((p) => ({ ...p, wishesButtonText: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Highlight Box ခေါင်းစဉ်</label>
                    <input
                      type="text"
                      value={form.wishesHighlightTitle}
                      onChange={(e) => setForm((p) => ({ ...p, wishesHighlightTitle: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Highlight Box စာသားငယ်</label>
                    <input
                      type="text"
                      value={form.wishesHighlightSubtitle}
                      onChange={(e) => setForm((p) => ({ ...p, wishesHighlightSubtitle: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MELODY & CAKE */}
          {tab === 'melody_cake' && (
            <div className="space-y-6">
              {/* Screen 3 */}
              <div className="space-y-3 bg-white border border-gray-200 rounded-2xl p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                  စာမျက်နှာ (၃) — Birthday Melody (Sticker နှိပ်ရန်)
                </h3>
                {renderStickerRow('Melody Sticker (Guitar Panda)', 'melodyStickerUrl', HB_DEFAULT_ASSETS.guitarPanda)}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Badge စာသား</label>
                    <input
                      type="text"
                      value={form.melodyBadge}
                      onChange={(e) => setForm((p) => ({ ...p, melodyBadge: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Sticker နှိပ်ခိုင်းသည့် စာသား</label>
                    <input
                      type="text"
                      value={form.melodyPromptText}
                      onChange={(e) => setForm((p) => ({ ...p, melodyPromptText: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ခေါင်းစဉ်စာသား</label>
                  <textarea
                    rows={2}
                    value={form.melodyTitle}
                    onChange={(e) => setForm((p) => ({ ...p, melodyTitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ခလုတ်စာသား</label>
                  <input
                    type="text"
                    value={form.melodyButtonText}
                    onChange={(e) => setForm((p) => ({ ...p, melodyButtonText: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>

              {/* Screen 4 */}
              <div className="space-y-3 bg-white border border-gray-200 rounded-2xl p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                  စာမျက်နှာ (၄) — Make a Wish (Birthday Cake)
                </h3>
                {renderStickerRow('Custom Cake Sticker (Optional - ဗလာထားပါက Default 3-Tier Cake ပြမည်)', 'cakeStickerUrl', '', true)}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Badge စာသား</label>
                    <input
                      type="text"
                      value={form.cakeBadge}
                      onChange={(e) => setForm((p) => ({ ...p, cakeBadge: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">ရှေ့ဆက်သွားမည် ခလုတ်</label>
                    <input
                      type="text"
                      value={form.cakeNextButtonText}
                      onChange={(e) => setForm((p) => ({ ...p, cakeNextButtonText: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">မီးမှုတ်ခလုတ် စာသား</label>
                    <input
                      type="text"
                      value={form.cakeBlowButtonText}
                      onChange={(e) => setForm((p) => ({ ...p, cakeBlowButtonText: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">မီးပြန်ညှိခလုတ် စာသား</label>
                    <input
                      type="text"
                      value={form.cakeRelightButtonText}
                      onChange={(e) => setForm((p) => ({ ...p, cakeRelightButtonText: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ခေါင်းစဉ်စာသား</label>
                  <textarea
                    rows={2}
                    value={form.cakeTitle}
                    onChange={(e) => setForm((p) => ({ ...p, cakeTitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">အောက်ခြေ ညွှန်ကြားချက် စာသား</label>
                  <input
                    type="text"
                    value={form.cakeSubtitle}
                    onChange={(e) => setForm((p) => ({ ...p, cakeSubtitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: LOVE LETTER */}
          {tab === 'letter' && (
            <div className="space-y-4 bg-white border border-gray-200 rounded-2xl p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                စာမျက်နှာ (၅) — Birthday Love Letter (စာလွှာ)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Badge စာသား</label>
                  <input
                    type="text"
                    value={form.letterBadge}
                    onChange={(e) => setForm((p) => ({ ...p, letterBadge: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ခေါင်းစဉ်ကြီး</label>
                  <input
                    type="text"
                    value={form.letterTitle}
                    onChange={(e) => setForm((p) => ({ ...p, letterTitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ခေါင်းစဉ်အောက် Emoji</label>
                  <input
                    type="text"
                    value={form.letterTitleEmoji}
                    onChange={(e) => setForm((p) => ({ ...p, letterTitleEmoji: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">စာအမြန်ဖတ်ရန် ခလုတ်စာသား</label>
                  <input
                    type="text"
                    value={form.letterFastReadText}
                    onChange={(e) => setForm((p) => ({ ...p, letterFastReadText: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Air Mail တံဆိပ်စာ</label>
                  <input
                    type="text"
                    value={form.letterAirMailLabel}
                    onChange={(e) => setForm((p) => ({ ...p, letterAirMailLabel: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ဆက်သွားမယ် ခလုတ်စာသား</label>
                  <input
                    type="text"
                    value={form.letterButtonText}
                    onChange={(e) => setForm((p) => ({ ...p, letterButtonText: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  စာလွှာ ထိပ်ဆုံး အနီရောင် စာကြောင်း (Highlight Greeting)
                </label>
                <input
                  type="text"
                  value={form.letterHighlight}
                  onChange={(e) => setForm((p) => ({ ...p, letterHighlight: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  မွေးနေ့ဆုတောင်း စာသားအပြည့်အစုံ (Typewriter Body)
                </label>
                <textarea
                  rows={5}
                  value={form.letterBody}
                  onChange={(e) => setForm((p) => ({ ...p, letterBody: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* TAB 5: MEMORY PHOTOS (3 TO 6 PHOTOS) */}
          {tab === 'memories' && (
            <div className="space-y-4 bg-white border border-gray-200 rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                    အမှတ်တရ ပုံလေးများ (အနည်းဆုံး ၃ ပုံ မှ အများဆုံး ၆ ပုံ)
                  </h3>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    "စိတ်ဆိုးမပြေဘူးဆိုရင်..." ခလုတ်ကို နှိပ်လိုက်ရင် ပေါ်လာမည့် ပုံလေးများ ({form.memoryPhotos.length}/6)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold cursor-pointer">
                    <Upload size={13} />
                    <span>ပုံများစုတင်မည်</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleBatchMemoryUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={addMemoryPhoto}
                    disabled={form.memoryPhotos.length >= 6}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-[#e11d48] text-xs font-bold disabled:opacity-45 cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>ပုံထပ်ထည့် ({form.memoryPhotos.length}/6)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Badge စာသား</label>
                  <input
                    type="text"
                    value={form.memoriesBadge}
                    onChange={(e) => setForm((p) => ({ ...p, memoriesBadge: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ခေါင်းစဉ်ကြီး</label>
                  <input
                    type="text"
                    value={form.memoriesTitle}
                    onChange={(e) => setForm((p) => ({ ...p, memoriesTitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ပြန်ကြည့်မည် ခလုတ်စာသား</label>
                  <input
                    type="text"
                    value={form.memoriesButtonText}
                    onChange={(e) => setForm((p) => ({ ...p, memoriesButtonText: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>

              {/* 3 to 6 Photo Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {form.memoryPhotos.map((photo, idx) => (
                  <div
                    key={photo.id || idx}
                    className="p-3 rounded-2xl bg-rose-50/40 border border-rose-100 flex items-center gap-3"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setStickerTarget({
                          kind: 'memory',
                          index: idx,
                          title: `အမှတ်တရ ပုံ (${idx + 1})`
                        })
                      }
                      className="w-16 h-16 rounded-xl bg-white border border-rose-200 overflow-hidden shrink-0 flex items-center justify-center p-1 hover:border-[#e11d48] cursor-pointer"
                      title="ပုံ / Sticker ပြောင်းမည်"
                    >
                      <HappyBirthdayMedia
                        src={photo.url}
                        fallbackSrc={DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos[idx % 3].url}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </button>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-rose-700">ပုံ ({idx + 1})</span>
                        {form.memoryPhotos.length > 3 && (
                          <button
                            type="button"
                            onClick={() => removeMemoryPhoto(idx)}
                            className="p-1 text-gray-400 hover:text-red-600 rounded-lg cursor-pointer"
                            title="ဖျက်မည်"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) => updateMemoryPhoto(idx, { caption: e.target.value })}
                        placeholder="ပုံအောက် စာသားလေး..."
                        className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setStickerTarget({
                            kind: 'memory',
                            index: idx,
                            title: `အမှတ်တရ ပုံ (${idx + 1})`
                          })
                        }
                        className="text-[11px] font-bold text-[#e11d48] hover:underline cursor-pointer"
                      >
                        📷 ပုံပြောင်းမည်
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: FINALE KISS */}
          {tab === 'kiss' && (
            <div className="space-y-3 bg-white border border-gray-200 rounded-2xl p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                စာမျက်နှာ (၆) — Finale Kiss & Celebration
              </h3>
              {renderStickerRow('Kiss Sticker (Bear & Panda Kiss)', 'kissStickerUrl', HB_DEFAULT_ASSETS.kissBears)}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Badge စာသား</label>
                  <input
                    type="text"
                    value={form.kissBadge}
                    onChange={(e) => setForm((p) => ({ ...p, kissBadge: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">အောက်ခြေ ပန်းရောင် စာသား</label>
                  <input
                    type="text"
                    value={form.kissBottomWishText}
                    onChange={(e) => setForm((p) => ({ ...p, kissBottomWishText: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">အမှတ်တရပုံများ ကြည့်ရန် ခလုတ်စာသား</label>
                  <input
                    type="text"
                    value={form.kissButtonText}
                    onChange={(e) => setForm((p) => ({ ...p, kissButtonText: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ပြန်ကြည့်မည် စာသား</label>
                  <input
                    type="text"
                    value={form.kissReplayText}
                    onChange={(e) => setForm((p) => ({ ...p, kissReplayText: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">ခေါင်းစဉ်စာသား</label>
                <textarea
                  rows={2}
                  value={form.kissTitle}
                  onChange={(e) => setForm((p) => ({ ...p, kissTitle: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200/70 transition-colors cursor-pointer"
          >
            ပိတ်မည်
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ff2d6b] to-[#e11d48] hover:brightness-105 text-white text-xs sm:text-sm font-bold shadow-sm disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            <span>{saving ? 'သိမ်းဆည်းနေသည်...' : 'သိမ်းဆည်းမည်'}</span>
          </button>
        </div>
      </div>

      {/* Sticker Picker Modal */}
      {stickerTarget && (
        <HappyBirthdayStickerPicker
          isOpen={Boolean(stickerTarget)}
          title={stickerTarget.title}
          currentValue={
            stickerTarget.kind === 'field'
              ? form[stickerTarget.field] || ''
              : form.memoryPhotos[stickerTarget.index]?.url || ''
          }
          defaultValue={
            stickerTarget.kind === 'field'
              ? stickerTarget.defaultValue
              : DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos[stickerTarget.index % 3].url
          }
          onSelect={(newVal) => {
            if (stickerTarget.kind === 'field') {
              setForm((p) => ({ ...p, [stickerTarget.field]: newVal }));
            } else {
              updateMemoryPhoto(stickerTarget.index, { url: newVal });
            }
          }}
          onClose={() => setStickerTarget(null)}
        />
      )}
    </div>
  );
}
