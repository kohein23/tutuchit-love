import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Upload,
  Plus,
  Trash2,
  Music,
  Trees,
  Mail,
  Settings,
  Sparkles,
  Heart,
  Link2,
  CheckCircle2
} from 'lucide-react';
import { ChristmasSite, ChristmasSong, ChristmasTreePhoto } from '../types';
import { DEFAULT_CHRISTMAS_SITE } from '../defaultData';
import {
  normalizeChristmasSiteId,
  readHighResChristmasImageFile,
  resolveChristmasMediaUrl
} from '../christmasFirebase';
import {
  extractChristmasYouTubeId,
  getRawSongLink,
  parseChristmasMusicSource
} from '../christmasMusicUtils';
import { uploadAudioFile } from '../../utils/audioUpload';

interface ChristmasCmsModalProps {
  isOpen: boolean;
  isNew: boolean;
  initialData: ChristmasSite | null;
  onClose: () => void;
  onSave: (site: ChristmasSite) => Promise<void>;
}

type TabKey = 'info' | 'cover' | 'music' | 'tree' | 'letter';

const THEME_PRESETS = [
  { label: 'Crimson Velvet', value: '#720510' },
  { label: 'Deep Wine Red', value: '#8b0000' },
  { label: 'Pine Forest Green', value: '#14532d' },
  { label: 'Midnight Burgundy', value: '#4c0519' },
  { label: 'Cozy Warm Cocoa', value: '#3e1f0e' }
];

export const ChristmasCmsModal: React.FC<ChristmasCmsModalProps> = ({
  isOpen,
  isNew,
  initialData,
  onClose,
  onSave
}) => {
  const [form, setForm] = useState<ChristmasSite>(() =>
    JSON.parse(JSON.stringify(DEFAULT_CHRISTMAS_SITE))
  );
  const [activeTab, setActiveTab] = useState<TabKey>('info');
  const [saving, setSaving] = useState(false);
  const [uploadingSongIdx, setUploadingSongIdx] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm(JSON.parse(JSON.stringify(initialData)));
    } else {
      setForm(JSON.parse(JSON.stringify(DEFAULT_CHRISTMAS_SITE)));
    }
    setActiveTab('info');
    setError('');
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleImageUpload = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void
  ) => {
    if (!file) return;
    try {
      const dataUrl = await readHighResChristmasImageFile(file, 1400, 0.90);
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
    const cleanSlug = normalizeChristmasSiteId(rawSlug);
    if (!cleanSlug || (isNew && cleanSlug === 'default')) {
      setError('Slug (URL အမည်) ကို အင်္ဂလိပ်စာလုံး/နံပါတ်ဖြင့် ဖြည့်သွင်းပါ (ဥပမာ - forxmas)');
      setActiveTab('info');
      return;
    }

    try {
      setSaving(true);
      await onSave({
        ...form,
        id: isNew ? cleanSlug : form.id || cleanSlug,
        slug: cleanSlug
      });
      onClose();
    } catch (err: any) {
      console.error('Save Christmas site error:', err);
      setError(err?.message || 'သိမ်းဆည်းရာတွင် အဆင်မပြေဖြစ်သွားပါသည်');
    } finally {
      setSaving(false);
    }
  };

  // Song Helpers
  const addSong = () => {
    const nextIdx = form.songs.length + 1;
    const newSong: ChristmasSong = {
      id: `song-${Date.now()}`,
      title: `Christmas Song #${nextIdx}`,
      artist: 'Holiday Artist',
      duration: '03:30',
      musicUrl: '',
      audioUrl: '',
      youtubeVideoId: ''
    };
    setForm({ ...form, songs: [...form.songs, newSong] });
  };

  const updateSong = (idx: number, patch: Partial<ChristmasSong>) => {
    const updated = form.songs.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    setForm({ ...form, songs: updated });
  };

  const updateSongLink = (idx: number, rawValue: string) => {
    const trimmed = rawValue.trim();
    const ytId = extractChristmasYouTubeId(trimmed);
    if (ytId) {
      updateSong(idx, {
        musicUrl: rawValue,
        youtubeVideoId: ytId,
        audioUrl: ''
      });
    } else {
      updateSong(idx, {
        musicUrl: rawValue,
        audioUrl: rawValue,
        youtubeVideoId: ''
      });
    }
  };

  const handleSongAudioUpload = async (idx: number, file: File | undefined) => {
    if (!file) return;
    try {
      setUploadingSongIdx(idx);
      setError('');
      const result = await uploadAudioFile(file, form.slug || 'christmas');
      updateSong(idx, {
        musicUrl: result.url,
        audioUrl: result.url,
        youtubeVideoId: ''
      });
    } catch (err: any) {
      setError(err?.message || 'သီချင်းဖိုင် တင်ရာတွင် အဆင်မပြေဖြစ်သွားပါသည်');
    } finally {
      setUploadingSongIdx(null);
    }
  };

  const removeSong = (idx: number) => {
    setForm({ ...form, songs: form.songs.filter((_, i) => i !== idx) });
  };

  // Tree Photo Helpers
  const addTreePhoto = () => {
    const nextIdx = form.treePhotos.length + 1;
    const newPhoto: ChristmasTreePhoto = {
      id: `tp-${Date.now()}`,
      image: '/photo 1.jpg',
      title: `Memory #${nextIdx}`,
      date: 'December 25',
      caption: 'တို့နှစ်ယောက်ရဲ့ အမှတ်တရလေး',
      rotation: nextIdx % 2 === 0 ? 2 : -2
    };
    setForm({ ...form, treePhotos: [...form.treePhotos, newPhoto] });
  };

  const updateTreePhoto = (idx: number, patch: Partial<ChristmasTreePhoto>) => {
    const updated = form.treePhotos.map((p, i) => (i === idx ? { ...p, ...patch } : p));
    setForm({ ...form, treePhotos: updated });
  };

  const removeTreePhoto = (idx: number) => {
    setForm({ ...form, treePhotos: form.treePhotos.filter((_, i) => i !== idx) });
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'info', label: 'အချက်အလက်', icon: <Settings size={14} /> },
    { key: 'cover', label: 'Cover Card', icon: <Sparkles size={14} /> },
    { key: 'music', label: `Music (${form.songs.length})`, icon: <Music size={14} /> },
    { key: 'tree', label: `Tree Photos (${form.treePhotos.length})`, icon: <Trees size={14} /> },
    { key: 'letter', label: 'Love Letter', icon: <Mail size={14} /> }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-0 sm:p-5">
      <div className="bg-white rounded-none sm:rounded-3xl shadow-2xl border-0 sm:border sm:border-rose-100 w-full max-w-3xl h-[100dvh] sm:h-auto sm:max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-gray-100 flex items-center justify-between gap-2 bg-gradient-to-r from-red-50 to-amber-50 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold text-gray-900 flex items-center gap-2 truncate">
              <span>🎄</span>
              <span className="truncate">
                {isNew ? 'Christmas Website အသစ် ဖန်တီးမည်' : 'Christmas Website ပြင်ဆင်မည်'}
              </span>
            </h2>
            <p className="text-[11px] sm:text-xs text-rose-700 mt-0.5 font-mono truncate">
              /christmas/{normalizeChristmasSiteId(form.slug || form.id || 'slug')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ပိတ်မည်"
            className="w-10 h-10 rounded-full hover:bg-white text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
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
                  ? 'bg-[#991b1b] text-white shadow-xs'
                  : 'bg-white text-gray-600 hover:bg-rose-50 hover:text-rose-800 border border-gray-200'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form id="christmas-cms-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
              {error}
            </div>
          )}

          {/* TAB: INFO */}
          {activeTab === 'info' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Slug (URL Link အမည်) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="ဥပမာ - forxmas"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-rose-400 font-mono"
                  />
                  <p className="text-[11px] text-gray-400 mt-1">
                    Link: /christmas/{normalizeChristmasSiteId(form.slug || 'slug')}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Client Name
                  </label>
                  <input
                    type="text"
                    value={form.clientName || ''}
                    onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                    placeholder="ဥပမာ - Ko Ko & Ma Ma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Boyfriend Name (ကောင်လေးအမည်)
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Girlfriend Name (ကောင်မလေးအမည်)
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                  />
                </div>
              </div>

              {/* Background Theme Selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Background Theme Color (နောက်ခံအရောင်)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {THEME_PRESETS.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          settings: { ...form.settings, backgroundColor: t.value }
                        })
                      }
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                        form.settings.backgroundColor === t.value
                          ? 'border-gray-900 ring-2 ring-gray-900/20'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: t.value }}
                      />
                      <span className="truncate">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Passcode Lock (Optional) */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-gray-800">
                      Passcode PIN Lock (ရွေးချယ်ရန်)
                    </h4>
                    <p className="text-[11px] text-gray-500">
                      ဖွင့်ကြည့်ရန် ဂဏန်း PIN လိုအပ်လိုပါက ထည့်သွင်းပါ (မလိုပါက အလွတ်ထားနိုင်ပါသည်)
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    maxLength={6}
                    value={form.settings.passcode || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        settings: {
                          ...form.settings,
                          passcode: e.target.value.replace(/\D/g, '')
                        }
                      })
                    }
                    placeholder="ဥပမာ - 1225"
                    className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm bg-white outline-none"
                  />
                  <input
                    type="text"
                    value={form.settings.passcodeHint || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        settings: { ...form.settings, passcodeHint: e.target.value }
                      })
                    }
                    placeholder="Hint: Our fav code (1225)"
                    className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm bg-white outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB: COVER */}
          {activeTab === 'cover' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Cover Title (ခေါင်းစဉ်ကြီး)
                </label>
                <input
                  type="text"
                  value={form.settings.coverTitle}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      settings: { ...form.settings, coverTitle: e.target.value }
                    })
                  }
                  placeholder="ALL I WANT\nfor Christmas"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Cover Subtitle (စာတန်းငယ်)
                </label>
                <input
                  type="text"
                  value={form.settings.coverSubtitle}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      settings: { ...form.settings, coverSubtitle: e.target.value }
                    })
                  }
                  placeholder="I created you a website for Christmas 🎄✨"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Season Greeting (ဆုတောင်းစာ)
                </label>
                <textarea
                  rows={3}
                  value={form.settings.seasonGreeting}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      settings: { ...form.settings, seasonGreeting: e.target.value }
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                />
              </div>
            </div>
          )}

          {/* TAB: MUSIC */}
          {activeTab === 'music' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-gray-800">
                    ခရစ္စမတ် သီချင်းစာရင်း (YouTube Link / MP3 / Spotify / SoundCloud / တခြား Link များ)
                  </p>
                  <p className="text-[11px] text-gray-500">
                    YouTube Link အပြည့်အစုံ (ဥပမာ https://youtu.be/...) သို့မဟုတ် တခြား Music Link များ ထည့်သွင်းနိုင်ပါသည်
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addSong}
                  className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0"
                >
                  <Plus size={14} /> သီချင်းထပ်ထည့်မည်
                </button>
              </div>

              <div className="space-y-3">
                {form.songs.map((song, idx) => {
                  const linkValue = getRawSongLink(song);
                  const detected = parseChristmasMusicSource(song);
                  const isUploadingThis = uploadingSongIdx === idx;

                  return (
                    <div
                      key={song.id || idx}
                      className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-red-800">Track #{idx + 1}</span>
                          {detected.kind !== 'none' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold">
                              <CheckCircle2 size={11} />
                              <span>
                                {detected.kind === 'youtube'
                                  ? `YouTube (${detected.youtubeId})`
                                  : detected.label}
                              </span>
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSong(idx)}
                          className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <div className="sm:col-span-5">
                          <label className="block text-[10px] font-semibold text-gray-500 mb-1">
                            Song Title
                          </label>
                          <input
                            type="text"
                            value={song.title}
                            onChange={(e) => updateSong(idx, { title: e.target.value })}
                            placeholder="Song Title"
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white outline-none focus:ring-2 focus:ring-rose-300"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <label className="block text-[10px] font-semibold text-gray-500 mb-1">
                            Artist
                          </label>
                          <input
                            type="text"
                            value={song.artist}
                            onChange={(e) => updateSong(idx, { artist: e.target.value })}
                            placeholder="Artist"
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white outline-none focus:ring-2 focus:ring-rose-300"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-semibold text-gray-500 mb-1">
                            Duration
                          </label>
                          <input
                            type="text"
                            value={song.duration || ''}
                            onChange={(e) => updateSong(idx, { duration: e.target.value })}
                            placeholder="03:30"
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white outline-none font-mono focus:ring-2 focus:ring-rose-300"
                          />
                        </div>
                      </div>

                      {/* Universal Link Input + Audio File Upload */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-semibold text-gray-600">
                          YouTube Link / MP3 Link / Spotify / SoundCloud / တခြား Link
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="relative flex-1">
                            <Link2
                              size={14}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                              type="text"
                              value={linkValue}
                              onChange={(e) => updateSongLink(idx, e.target.value)}
                              placeholder="https://www.youtube.com/watch?v=... သို့မဟုတ် MP3 / တခြား Link ထည့်ပါ"
                              className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white outline-none font-mono focus:ring-2 focus:ring-rose-300"
                            />
                          </div>

                          <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-rose-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 cursor-pointer shrink-0">
                            <Upload size={13} />
                            <span>
                              {isUploadingThis ? 'တင်နေသည်...' : 'MP3 ဖိုင်တင်မည်'}
                            </span>
                            <input
                              type="file"
                              accept="audio/*"
                              disabled={isUploadingThis}
                              className="hidden"
                              onChange={(e) => {
                                handleSongAudioUpload(idx, e.target.files?.[0]);
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: TREE PHOTOS */}
          {activeTab === 'tree' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-gray-800">
                    Christmas Tree Photos (ဓာတ်ပုံ သစ်ပင်)
                  </h4>
                  <p className="text-[11px] text-gray-500">
                    သစ်ပင်ပုံစံ ပိရမစ်အတိုင်း စီတန်းပြသမည့် စုံတွဲဓာတ်ပုံများ (အထက်မှအောက်သို့)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addTreePhoto}
                  className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} /> ပုံထပ်ထည့်မည်
                </button>
              </div>

              <div className="space-y-3">
                {form.treePhotos.map((photo, idx) => (
                  <div
                    key={photo.id || idx}
                    className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-red-800">
                        Tree Photo #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeTreePhoto(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <CmsThumbnail
                        image={photo.image}
                        fallback="/photo 1.jpg"
                        alt={photo.title || 'Tree Photo'}
                      />
                      <div className="flex-1 w-full space-y-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 cursor-pointer hover:bg-rose-50">
                          <Upload size={13} />
                          <span>ပုံတင်မည် (HD)</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e.target.files?.[0], (url) =>
                                updateTreePhoto(idx, { image: url })
                              )
                            }
                          />
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={photo.title || ''}
                            onChange={(e) => updateTreePhoto(idx, { title: e.target.value })}
                            placeholder="Title (ဥပမာ - Our Special Date)"
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs bg-white outline-none"
                          />
                          <input
                            type="text"
                            value={photo.date || ''}
                            onChange={(e) => updateTreePhoto(idx, { date: e.target.value })}
                            placeholder="Date (ဥပမာ - Dec 25)"
                            className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs bg-white outline-none"
                          />
                        </div>
                        <input
                          type="text"
                          value={photo.caption || ''}
                          onChange={(e) => updateTreePhoto(idx, { caption: e.target.value })}
                          placeholder="Caption / အမှတ်တရ စာသား..."
                          className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs bg-white outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: LETTER */}
          {activeTab === 'letter' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Recipient Name (လက်ခံသူ)
                  </label>
                  <input
                    type="text"
                    value={form.letter.recipientName}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        letter: { ...form.letter, recipientName: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Sender Signature (ပေးပို့သူ လက်မှတ်)
                  </label>
                  <input
                    type="text"
                    value={form.letter.senderName}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        letter: { ...form.letter, senderName: e.target.value }
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Love Letter Message (ခရစ္စမတ် စာလွှာ အပြည့်အစုံ)
                </label>
                <textarea
                  rows={8}
                  value={form.letter.body}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      letter: { ...form.letter, body: e.target.value }
                    })
                  }
                  className="w-full p-3.5 rounded-xl border border-gray-200 text-sm outline-none font-serif leading-relaxed"
                />
              </div>
            </div>
          )}

        </form>

        {/* Pinned Footer Controls */}
        <div className="px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-gray-100 bg-gray-50 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 sm:px-5 min-h-[44px] rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer flex items-center justify-center"
          >
            မလုပ်တော့ပါ
          </button>
          <button
            type="submit"
            form="christmas-cms-form"
            disabled={saving}
            className="px-5 sm:px-6 min-h-[44px] rounded-xl bg-[#991b1b] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Save size={15} />
            <span>{saving ? 'သိမ်းဆည်းနေပါသည်...' : 'သိမ်းဆည်းမည်'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const CmsThumbnail: React.FC<{
  image: string;
  fallback: string;
  alt: string;
}> = ({ image, fallback, alt }) => {
  const [src, setSrc] = useState(image || fallback);

  useEffect(() => {
    let active = true;
    const raw = image || fallback;
    if (raw.startsWith('cxmedia:')) {
      resolveChristmasMediaUrl(raw).then((resolved) => {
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
      className="w-20 h-20 rounded-xl object-cover border border-gray-200 bg-white shrink-0 shadow-xs"
      style={{ imageRendering: '-webkit-optimize-contrast' }}
    />
  );
};
