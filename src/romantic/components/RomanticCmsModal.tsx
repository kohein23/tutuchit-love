import React, { useEffect, useState } from 'react';
import {
  X,
  Save,
  Upload,
  Plus,
  Trash2,
  Heart,
  Lock,
  Mail,
  Images,
  Camera
} from 'lucide-react';
import { MiniSite, MemoryItem, StickerItem } from '../../types/romantic';
import {
  DEFAULT_WEBSITES,
  ROMANTIC_DOODLE_OPTIONS,
  ROMANTIC_THEME_OPTIONS,
  SAMPLE_IMAGES
} from '../defaultData';
import {
  normalizeRomanticSiteId,
  readHighResRomanticImageFile,
  resolveRomanticMediaUrl
} from '../romanticFirebase';

const RomanticImageThumbnail: React.FC<{
  image?: string;
  fallback: string;
  alt: string;
  className?: string;
}> = ({
  image,
  fallback,
  alt,
  className = 'w-24 h-24 object-cover rounded-xl border border-rose-200 bg-white shrink-0'
}) => {
  const [src, setSrc] = useState(image || fallback);

  useEffect(() => {
    let active = true;
    const raw = image || fallback;
    if (raw.startsWith('rmedia:')) {
      resolveRomanticMediaUrl(raw).then((resolved) => {
        if (active && resolved) setSrc(resolved);
      });
    } else {
      setSrc(raw);
    }
    return () => {
      active = false;
    };
  }, [image, fallback]);

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={{ imageRendering: '-webkit-optimize-contrast' }}
    />
  );
};

interface RomanticCmsModalProps {
  isOpen: boolean;
  isNew: boolean;
  initialData: MiniSite | null;
  onClose: () => void;
  onSave: (site: MiniSite) => Promise<void>;
}

type TabKey = 'info' | 'lock' | 'letter' | 'memories' | 'polaroid';

const BG_PRESETS = [
  { label: 'Deep Velvet Wine', value: '#780614' },
  { label: 'Midnight Rose', value: '#5c0617' },
  { label: 'Crimson Heart', value: '#881337' },
  { label: 'Burgundy Plum', value: '#4c0519' },
  { label: 'Soft Berry', value: '#9d174d' }
];

export const RomanticCmsModal: React.FC<RomanticCmsModalProps> = ({
  isOpen,
  isNew,
  initialData,
  onClose,
  onSave
}) => {
  const [form, setForm] = useState<MiniSite>(() =>
    JSON.parse(JSON.stringify(DEFAULT_WEBSITES.default))
  );
  const [activeTab, setActiveTab] = useState<TabKey>('info');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm(JSON.parse(JSON.stringify(initialData)));
    } else {
      setForm(JSON.parse(JSON.stringify(DEFAULT_WEBSITES.default)));
    }
    setActiveTab('info');
    setError('');
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleImageUpload = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void,
    maxDim = 1200,
    quality = 0.90
  ) => {
    if (!file) return;
    try {
      const dataUrl = await readHighResRomanticImageFile(file, maxDim, quality);
      onDone(dataUrl);
    } catch (err) {
      console.error('Image upload error:', err);
      setError('ပုံတင်ရာတွင် အဆင်မပြေဖြစ်သွားပါသည်');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const rawSlug = form.slug || form.clientName || '';
    const cleanSlug = normalizeRomanticSiteId(rawSlug);
    if (!cleanSlug || (isNew && cleanSlug === 'default')) {
      setError('Slug (URL အမည်) ကို အင်္ဂလိပ်စာလုံး/နံပါတ်ဖြင့် ဖြည့်သွင်းပါ (ဥပမာ - forkoko)');
      setActiveTab('info');
      return;
    }

    const passcodeClean = (form.settings.passcode || '').replace(/\D/g, '').slice(0, 6);
    if (passcodeClean.length < 4) {
      setError('Lock Passcode PIN ကို ဂဏန်း ၄ လုံးမှ ၆ လုံးအထိ ဖြည့်သွင်းပါ (ဥပမာ - 1500)');
      setActiveTab('lock');
      return;
    }

    try {
      setSaving(true);
      await onSave({
        ...form,
        id: isNew ? cleanSlug : form.id || cleanSlug,
        slug: cleanSlug,
        settings: {
          ...form.settings,
          passcode: passcodeClean,
          passcodeHint:
            form.settings.passcodeHint?.trim() ||
            `hint: its are fav code (${passcodeClean})`
        }
      });
      onClose();
    } catch (err: any) {
      console.error('Save Romantic error:', err);
      setError(err?.message || 'သိမ်းဆည်းရာတွင် အဆင်မပြေဖြစ်သွားပါသည်');
    } finally {
      setSaving(false);
    }
  };

  const addMemory = () => {
    const nextIdx = form.memories.length + 1;
    const newMem: MemoryItem = {
      id: `mem-${Date.now()}`,
      title: `Our Memory #${nextIdx} 💕`,
      date: 'February 14, 2025',
      location: 'Our Special Place',
      image: SAMPLE_IMAGES.memory1,
      story: 'အမှတ်တရ စာသားလေး ထည့်ရေးပါ...',
      rotation: nextIdx % 2 === 0 ? 2.2 : -2.2
    };
    setForm({ ...form, memories: [...form.memories, newMem] });
  };

  const updateMemory = (idx: number, patch: Partial<MemoryItem>) => {
    const updated = form.memories.map((m, i) => (i === idx ? { ...m, ...patch } : m));
    setForm({ ...form, memories: updated });
  };

  const removeMemory = (idx: number) => {
    setForm({ ...form, memories: form.memories.filter((_, i) => i !== idx) });
  };

  const addSticker = () => {
    const list = form.stickers || [];
    const next: StickerItem = {
      id: `st-${Date.now()}`,
      label: 'Forever 💖',
      emoji: '💖'
    };
    setForm({ ...form, stickers: [...list, next] });
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'info', label: 'အချက်အလက်', icon: <Heart size={14} /> },
    { key: 'lock', label: 'Lock & PIN', icon: <Lock size={14} /> },
    { key: 'letter', label: 'Love Letter', icon: <Mail size={14} /> },
    { key: 'memories', label: `Memories (${form.memories.length})`, icon: <Images size={14} /> },
    { key: 'polaroid', label: 'Polaroid', icon: <Camera size={14} /> }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-0 sm:p-5">
      <div className="bg-white rounded-none sm:rounded-3xl shadow-2xl border-0 sm:border sm:border-rose-100 w-full max-w-3xl h-[100dvh] sm:h-auto sm:max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-gray-100 flex items-center justify-between gap-2 bg-gradient-to-r from-rose-50 to-pink-50 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold text-gray-900 truncate">
              {isNew ? '💝 Romantic Website အသစ် ဖန်တီးမည်' : '💝 Romantic Website ပြင်ဆင်မည်'}
            </h2>
            <p className="text-[11px] sm:text-xs text-rose-700 mt-0.5 font-mono truncate">
              /romantic/{normalizeRomanticSiteId(form.slug || form.id || 'slug')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ပိတ်မည်"
            className="w-10 h-10 rounded-full hover:bg-white text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="px-3 sm:px-4 py-2 border-b border-gray-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-gray-50/70 shrink-0">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`px-3.5 min-h-[40px] rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                activeTab === t.key
                  ? 'bg-[#881337] text-white shadow-xs'
                  : 'bg-white text-gray-600 hover:bg-rose-50 hover:text-rose-800 border border-gray-200'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form id="romantic-cms-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
              {error}
            </div>
          )}

          {activeTab === 'info' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Client / စုံတွဲအမည်
                  </label>
                  <input
                    type="text"
                    value={form.clientName || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        clientName: val,
                        slug: isNew ? normalizeRomanticSiteId(val) || prev.slug : prev.slug
                      }));
                    }}
                    placeholder="ဥပမာ - Ko Ko & Bby"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    URL Slug (/romantic/:slug)
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    disabled={!isNew}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="ဥပမာ - forkoko"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:ring-2 focus:ring-rose-400 outline-none disabled:bg-gray-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-rose-800 mb-1">
                    🔐 Lock Passcode PIN (၄ - ၆ လုံး)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.settings.passcode}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setForm({
                        ...form,
                        settings: {
                          ...form.settings,
                          passcode: digits,
                          passcodeHint: `hint: its are fav code (${digits || '1500'})`
                        }
                      });
                    }}
                    placeholder="1500"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-rose-200 bg-rose-50/40 text-sm font-mono font-bold text-rose-900 focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    ဖုန်းနံပါတ် (Admin Only)
                  </label>
                  <input
                    type="text"
                    value={form.clientPhone || ''}
                    onChange={(e) => setForm({ ...form, clientPhone: e.target.value })}
                    placeholder="09..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    ငွေပေးချေမှု မှတ်ချက်
                  </label>
                  <input
                    type="text"
                    value={form.priceNote || ''}
                    onChange={(e) => setForm({ ...form, priceNote: e.target.value })}
                    placeholder="Paid"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  နောက်ခံအရောင် (Theme Background)
                </label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {BG_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          settings: { ...form.settings, backgroundColor: preset.value }
                        })
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-2 transition-all ${
                        form.settings.backgroundColor === preset.value
                          ? 'border-gray-900 bg-gray-100 font-bold'
                          : 'border-gray-200 bg-white'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/15"
                        style={{ backgroundColor: preset.value }}
                      />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                  <input
                    type="color"
                    value={form.settings.backgroundColor || '#780614'}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        settings: { ...form.settings, backgroundColor: e.target.value }
                      })
                    }
                    className="w-10 h-9 rounded-lg border border-gray-200 cursor-pointer"
                    title="Custom color"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'lock' && (
            <div className="space-y-4">
              {/* Highlighted Passcode PIN Box */}
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-rose-900 mb-1">
                    🔐 Lock Passcode PIN နံပါတ် (ဂဏန်း ၄ - ၆ လုံး)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.settings.passcode}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setForm({
                        ...form,
                        settings: {
                          ...form.settings,
                          passcode: digits,
                          passcodeHint: `hint: its are fav code (${digits || '1500'})`
                        }
                      });
                    }}
                    placeholder="ဥပမာ - 1500 သို့မဟုတ် 0214"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-300 bg-white text-sm font-mono font-bold text-rose-900 outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-rose-900 mb-1">
                    💡 Passcode Hint စာသား (Lockscreen အောက်ခြေပြရန်)
                  </label>
                  <input
                    type="text"
                    value={form.settings.passcodeHint || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        settings: { ...form.settings, passcodeHint: e.target.value }
                      })
                    }
                    placeholder="ဥပမာ - hint: our anniversary (1500)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-200 bg-white text-sm outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    ကောင်လေးနာမည် (Gift Tag)
                  </label>
                  <input
                    type="text"
                    value={form.settings.boyfriendName}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        settings: { ...form.settings, boyfriendName: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    ကောင်မလေးနာမည် (Signature)
                  </label>
                  <input
                    type="text"
                    value={form.settings.girlfriendName}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        settings: { ...form.settings, girlfriendName: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Anniversary စတင်သည့်နေ့
                  </label>
                  <input
                    type="date"
                    value={(form.settings.anniversaryDate || '').slice(0, 10)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        settings: { ...form.settings, anniversaryDate: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                <label className="block text-xs font-semibold text-gray-700">
                  Lockscreen Polaroid ပုံ
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <RomanticImageThumbnail
                    image={form.settings.lockscreenImage}
                    fallback={SAMPLE_IMAGES.lockscreen}
                    alt="Lockscreen preview"
                    className="w-24 h-28 object-cover rounded-xl border border-rose-200 bg-white shrink-0"
                  />
                  <div className="flex-1 w-full space-y-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-800 cursor-pointer">
                      <Upload size={14} />
                      <span>ပုံအသစ် Upload တင်မည်</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(
                            e.target.files?.[0],
                            (url) =>
                              setForm((prev) => ({
                                ...prev,
                                settings: { ...prev.settings, lockscreenImage: url }
                              })),
                            1200,
                            0.90
                          )
                        }
                      />
                    </label>
                    <input
                      type="text"
                      value={form.settings.lockscreenImage}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          settings: { ...form.settings, lockscreenImage: e.target.value }
                        })
                      }
                      placeholder="သို့မဟုတ် Image URL ထည့်ပါ"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'letter' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Chapter 1 ခေါင်းစဉ် (Letter Title)
                </label>
                <input
                  type="text"
                  value={form.settings.letterTitle}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      settings: { ...form.settings, letterTitle: e.target.value }
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  နှုတ်ခွန်းဆက်စာ (Letter Greeting)
                </label>
                <input
                  type="text"
                  value={form.settings.letterGreeting}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      settings: { ...form.settings, letterGreeting: e.target.value }
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  မေတ္တာစာ ကိုယ်ထည် (Letter Body)
                </label>
                <textarea
                  rows={7}
                  value={form.settings.letterBody}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      settings: { ...form.settings, letterBody: e.target.value }
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-rose-400 leading-relaxed"
                />
              </div>
            </div>
          )}

          {activeTab === 'memories' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  Memory Lane မှာ ပြသမယ့် Polaroid အမှတ်တရကတ်များ
                </p>
                <button
                  type="button"
                  onClick={addMemory}
                  className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus size={14} /> Memory ထပ်ထည့်မည်
                </button>
              </div>

              <div className="space-y-4">
                {form.memories.map((mem, idx) => (
                  <div
                    key={mem.id || idx}
                    className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-800">Memory #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeMemory(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={mem.title}
                        onChange={(e) => updateMemory(idx, { title: e.target.value })}
                        placeholder="Title"
                        className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white outline-none"
                      />
                      <input
                        type="text"
                        value={mem.date}
                        onChange={(e) => updateMemory(idx, { date: e.target.value })}
                        placeholder="Date (e.g. October 3, 2023)"
                        className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white outline-none"
                      />
                      <input
                        type="text"
                        value={mem.location || ''}
                        onChange={(e) => updateMemory(idx, { location: e.target.value })}
                        placeholder="Location (e.g. Cozy Little Cafe)"
                        className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <RomanticImageThumbnail
                        image={mem.image}
                        fallback={SAMPLE_IMAGES.memory1}
                        alt={mem.title}
                        className="w-16 h-16 rounded-xl object-cover border border-gray-200 bg-white shrink-0"
                      />
                      <div className="flex-1 space-y-1.5">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 cursor-pointer hover:bg-rose-50">
                          <Upload size={13} />
                          <span>ပုံတင်မည်</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(
                                e.target.files?.[0],
                                (url) =>
                                  updateMemory(idx, { image: url }),
                                1080,
                                0.88
                              )
                            }
                          />
                        </label>
                        <input
                          type="text"
                          value={mem.image}
                          onChange={(e) => updateMemory(idx, { image: e.target.value })}
                          placeholder="Image URL"
                          className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs bg-white outline-none"
                        />
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      value={mem.story}
                      onChange={(e) => updateMemory(idx, { story: e.target.value })}
                      placeholder="အမှတ်တရ စာသား..."
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'polaroid' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Chapter 3 ခေါင်းစဉ်
                  </label>
                  <input
                    type="text"
                    value={form.polaroid.chapterTitle || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        polaroid: { ...form.polaroid, chapterTitle: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Polaroid Frame Theme (၅ မျိုး)
                  </label>
                  <select
                    value={form.polaroid.frameTheme}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        polaroid: {
                          ...form.polaroid,
                          frameTheme: e.target.value as any
                        }
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white outline-none"
                  >
                    {ROMANTIC_THEME_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Corner Doodle
                  </label>
                  <select
                    value={form.polaroid.doodle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        polaroid: { ...form.polaroid, doodle: e.target.value as any }
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white outline-none"
                  >
                    {ROMANTIC_DOODLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Photo Overlay Tag
                  </label>
                  <input
                    type="text"
                    value={form.polaroid.topTag || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        polaroid: { ...form.polaroid, topTag: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Date Label
                  </label>
                  <input
                    type="text"
                    value={form.polaroid.dateLabel}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        polaroid: { ...form.polaroid, dateLabel: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <RomanticImageThumbnail
                  image={form.polaroid.image}
                  fallback={SAMPLE_IMAGES.polaroid}
                  alt="Polaroid preview"
                  className="w-24 h-24 object-cover rounded-xl border border-rose-200 bg-white shrink-0"
                />
                <div className="flex-1 w-full space-y-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-800 cursor-pointer">
                    <Upload size={14} />
                    <span>Polaroid ပုံ Upload တင်မည် (HD/Original)</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(
                          e.target.files?.[0],
                          (url) =>
                            setForm((prev) => ({
                              ...prev,
                              polaroid: { ...prev.polaroid, image: url }
                            })),
                          1600,
                          0.92
                        )
                      }
                    />
                  </label>
                  <input
                    type="text"
                    value={form.polaroid.image}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        polaroid: { ...form.polaroid, image: e.target.value }
                      })
                    }
                    placeholder="သို့မဟုတ် Image URL"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Photo Title
                  </label>
                  <input
                    type="text"
                    value={form.polaroid.photoTitle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        polaroid: { ...form.polaroid, photoTitle: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Location Label
                  </label>
                  <input
                    type="text"
                    value={form.polaroid.locationLabel || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        polaroid: { ...form.polaroid, locationLabel: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Footer Subtext / Love Note
                  </label>
                  <textarea
                    rows={2}
                    value={form.polaroid.loveNote}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        polaroid: { ...form.polaroid, loveNote: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Footer Signature
                  </label>
                  <input
                    type="text"
                    value={form.polaroid.footerSignature || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        polaroid: { ...form.polaroid, footerSignature: e.target.value }
                      })
                    }
                    placeholder="Ko Ko ♥ Bby"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                  />
                </div>
              </div>

              {/* Optional Stickers */}
              <div className="pt-2 border-t border-gray-100 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-gray-700">
                    အောက်ခြေ Stickers များ (Optional)
                  </label>
                  <button
                    type="button"
                    onClick={addSticker}
                    className="text-xs font-semibold text-rose-700 hover:text-rose-900 flex items-center gap-1"
                  >
                    <Plus size={13} /> Sticker ထည့်မည်
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(form.stickers || []).map((st, idx) => (
                    <div
                      key={st.id || idx}
                      className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5"
                    >
                      <input
                        type="text"
                        value={st.emoji || '💖'}
                        onChange={(e) => {
                          const next = [...(form.stickers || [])];
                          next[idx] = { ...st, emoji: e.target.value };
                          setForm({ ...form, stickers: next });
                        }}
                        className="w-8 text-center text-xs bg-white border border-gray-200 rounded px-1 py-0.5"
                      />
                      <input
                        type="text"
                        value={st.label}
                        onChange={(e) => {
                          const next = [...(form.stickers || [])];
                          next[idx] = { ...st, label: e.target.value };
                          setForm({ ...form, stickers: next });
                        }}
                        className="w-28 text-xs bg-white border border-gray-200 rounded px-2 py-0.5"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            stickers: (form.stickers || []).filter((_, i) => i !== idx)
                          })
                        }
                        className="text-gray-400 hover:text-red-600"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </form>

        {/* Pinned Footer Save Bar */}
        <div className="px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-gray-100 bg-gray-50 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 sm:px-5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold text-gray-600 bg-white border border-gray-200 sm:border-transparent sm:bg-transparent hover:bg-gray-200/70 transition-colors cursor-pointer flex items-center justify-center"
          >
            ပိတ်မည်
          </button>
          <button
            type="submit"
            form="romantic-cms-form"
            disabled={saving}
            className="px-5 sm:px-6 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold text-white bg-[#881337] hover:bg-[#700f2b] shadow-md flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            <Save size={16} />
            <span>{saving ? 'သိမ်းနေသည်...' : 'သိမ်းဆည်းမည်'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
