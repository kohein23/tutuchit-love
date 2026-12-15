import React, { useEffect, useState } from 'react';
import { X, Upload, RotateCcw, Heart, Music, Youtube, Trash2, Palette } from 'lucide-react';
import { RoAnniversarySite } from '../types';
import {
  DEFAULT_RO_ANNIVERSARY_SITE,
  RO_ANNIVERSARY_ASSETS,
  RO_COLOR_PRESETS,
  buildRoThemeVars,
  extractYouTubeId
} from '../defaultData';
import { normalizeRoAnniversarySlug, readRoImageFile } from '../roAnniversaryFirebase';
import { deleteAudioFromFirestore, uploadAudioFile } from '../../utils/audioUpload';
import { RoPhoto } from './RoPhoto';

interface RoAnniversaryCmsModalProps {
  isOpen: boolean;
  isNew: boolean;
  initialData: RoAnniversarySite | null;
  onClose: () => void;
  onSave: (data: RoAnniversarySite) => Promise<void>;
}

type PhotoFieldKey =
  | 'collagePhoto1'
  | 'collagePhoto2'
  | 'collagePhoto3'
  | 'collagePhoto4'
  | 'finalPhoto'
  | 'songCoverImage';

export function RoAnniversaryCmsModal({
  isOpen,
  isNew,
  initialData,
  onClose,
  onSave
}: RoAnniversaryCmsModalProps) {
  const [form, setForm] = useState<RoAnniversarySite>(() => ({ ...DEFAULT_RO_ANNIVERSARY_SITE }));
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState('');

  // Audio upload progress states
  const [songUploadPct, setSongUploadPct] = useState<number | null>(null);
  const [bgUploadPct, setBgUploadPct] = useState<number | null>(null);
  const [uploadingPhotoField, setUploadingPhotoField] = useState<PhotoFieldKey | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        ...DEFAULT_RO_ANNIVERSARY_SITE,
        ...initialData
      });
      setSlugTouched(!isNew);
    } else {
      setForm({
        ...DEFAULT_RO_ANNIVERSARY_SITE,
        id: '',
        slug: '',
        clientName: '',
        clientPhone: '',
        priceNote: ''
      });
      setSlugTouched(false);
    }
    setFormError('');
    setSongUploadPct(null);
    setBgUploadPct(null);
    setUploadingPhotoField(null);
  }, [isOpen, initialData, isNew]);

  if (!isOpen) return null;

  const handleClientNameChange = (val: string) => {
    setForm((prev) => {
      const next = { ...prev, clientName: val };
      if (isNew && !slugTouched) {
        const auto = normalizeRoAnniversarySlug(val.replace(/\s+/g, '-'));
        next.slug = auto === 'default' ? '' : auto;
      }
      return next;
    });
  };

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: PhotoFieldKey
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    setUploadingPhotoField(field);
    try {
      const dataUrl = await readRoImageFile(file);
      setForm((prev) => ({ ...prev, [field]: dataUrl }));
    } catch (err: any) {
      setFormError(err?.message || 'ပုံတင်ရာတွင် အဆင်မပြေပါ');
    } finally {
      setUploadingPhotoField(null);
      e.target.value = '';
    }
  };

  const handleSongAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    try {
      setSongUploadPct(5);
      const result = await uploadAudioFile(file, form.slug || 'ro-anniversary', (pct) => {
        setSongUploadPct(pct);
      });
      setForm((prev) => ({
        ...prev,
        songMode: 'audio',
        songAudioUrl: result.url,
        songTitle: prev.songTitle && prev.songTitle !== DEFAULT_RO_ANNIVERSARY_SITE.songTitle
          ? prev.songTitle
          : file.name.replace(/\.[^/.]+$/, '')
      }));
    } catch (err: any) {
      setFormError(err?.message || 'သီချင်းဖိုင် တင်ရာတွင် အဆင်မပြေပါ');
    } finally {
      setSongUploadPct(null);
      e.target.value = '';
    }
  };

  const handleBgAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    try {
      setBgUploadPct(5);
      const result = await uploadAudioFile(file, `${form.slug || 'ro'}_bg`, (pct) => {
        setBgUploadPct(pct);
      });
      setForm((prev) => ({
        ...prev,
        bgMusicUrl: result.url,
        bgMusicTitle: file.name.replace(/\.[^/.]+$/, '')
      }));
    } catch (err: any) {
      setFormError(err?.message || 'နောက်ခံသီချင်း တင်ရာတွင် အဆင်မပြေပါ');
    } finally {
      setBgUploadPct(null);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.slug && !form.id) {
      setFormError('Slug (လိပ်စာအမည်) ထည့်သွင်းပေးပါ (ဥပမာ - koko-anni)');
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

  const ytPreviewId = extractYouTubeId(form.youtubeUrl);

  const photoSlots: Array<{
    field: PhotoFieldKey;
    label: string;
    fallback: string;
  }> = [
    { field: 'collagePhoto1', label: 'ဘယ်အပေါ် (တံဆိပ်ခေါင်းပုံ)', fallback: RO_ANNIVERSARY_ASSETS.collagePhoto1 },
    { field: 'collagePhoto2', label: 'ဘယ်အောက် (အနီဘောင်ပုံ)', fallback: RO_ANNIVERSARY_ASSETS.collagePhoto2 },
    { field: 'collagePhoto3', label: 'ညာအလယ် (ဖဲပြားပုံ)', fallback: RO_ANNIVERSARY_ASSETS.collagePhoto3 },
    { field: 'collagePhoto4', label: 'ညာအောက် (အမှတ်တရပုံ)', fallback: RO_ANNIVERSARY_ASSETS.collagePhoto4 }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-none sm:rounded-3xl w-full max-w-2xl h-[100dvh] sm:h-auto sm:max-h-[92dvh] flex flex-col shadow-2xl border-0 sm:border sm:border-rose-100 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-gray-100 flex items-center justify-between gap-2 bg-gradient-to-r from-[#7f1d1d]/10 via-rose-50 to-red-50 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#991b1b] to-[#dc2626] text-white flex items-center justify-center shadow-sm shrink-0">
              <Heart size={18} fill="currentColor" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-gray-900 truncate">
                {isNew ? '💌 Ro-Anniversary အသစ် ဖန်တီးမည်' : '💌 Ro-Anniversary ပြင်ဆင်မည်'}
              </h2>
              <p className="text-[11px] text-[#991b1b] font-mono truncate">
                /ro-anniversary/{form.slug || form.id || 'your-slug'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ပိတ်မည်"
            className="w-10 h-10 rounded-full hover:bg-white/80 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X size={19} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form id="roanniversary-cms-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
          {formError && (
            <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
              {formError}
            </div>
          )}

          {/* Section 1: Customer & Link */}
          <div className="space-y-4 bg-rose-50/45 border border-rose-100 rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#991b1b]">
              ၁။ Customer နှင့် Link အချက်အလက်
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
                  placeholder="ဥပမာ - Ko Ko & Ma Ma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  URL Slug (/ro-anniversary/...)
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
                  placeholder="koko-mama"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:ring-2 focus:ring-rose-500 outline-none bg-white disabled:bg-gray-100"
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none bg-white"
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
                  placeholder="Paid / 10,000 Ks"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none bg-white"
                />
              </div>
            </div>

            {/* Background Color Theme Selector */}
            <div className="pt-3 border-t border-rose-200/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#991b1b] flex items-center gap-1.5">
                  <Palette size={14} />
                  <span>နောက်ခံအရောင် ရွေးချယ်ရန် (Background Colors)</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      foilColor: DEFAULT_RO_ANNIVERSARY_SITE.foilColor,
                      ginghamColor: DEFAULT_RO_ANNIVERSARY_SITE.ginghamColor
                    }))
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                >
                  <RotateCcw size={11} />
                  <span>မူလအနီရောင်</span>
                </button>
              </div>

              {/* 1-Tap Presets */}
              <div className="flex flex-wrap gap-1.5">
                {RO_COLOR_PRESETS.map((preset) => {
                  const isActive =
                    (form.foilColor || '#8e0d20').toLowerCase() === preset.foilColor.toLowerCase() &&
                    (form.ginghamColor || '#c21826').toLowerCase() === preset.ginghamColor.toLowerCase();
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          foilColor: preset.foilColor,
                          ginghamColor: preset.ginghamColor
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-white border-gray-900 text-gray-900 shadow-xs ring-2 ring-gray-900/15'
                          : 'bg-white/80 border-gray-200 text-gray-700 hover:bg-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${preset.foilColor} 50%, ${preset.ginghamColor} 50%)`
                        }}
                      />
                      <span>{preset.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Foil & Gingham Color Pickers + Live Mini Swatch Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white rounded-xl border border-gray-200 p-2.5 flex items-center gap-2.5">
                  <input
                    type="color"
                    value={form.foilColor || '#8e0d20'}
                    onChange={(e) => setForm((p) => ({ ...p, foilColor: e.target.value }))}
                    className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer shrink-0 p-0.5 bg-white"
                    aria-label="Satin Foil color"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-gray-800 truncate">
                      Satin Foil (Page 1, 2, 5)
                    </p>
                    <input
                      type="text"
                      value={form.foilColor || '#8e0d20'}
                      onChange={(e) => setForm((p) => ({ ...p, foilColor: e.target.value }))}
                      className="w-full text-[11px] font-mono text-gray-600 bg-transparent outline-none"
                    />
                  </div>
                  <div
                    className="w-10 h-9 rounded-lg border border-black/10 shrink-0 overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${form.foilColor || '#8e0d20'}, #1f0a0e)`
                    }}
                  />
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-2.5 flex items-center gap-2.5">
                  <input
                    type="color"
                    value={form.ginghamColor || '#c21826'}
                    onChange={(e) => setForm((p) => ({ ...p, ginghamColor: e.target.value }))}
                    className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer shrink-0 p-0.5 bg-white"
                    aria-label="Gingham check color"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-gray-800 truncate">
                      Gingham အကွက် (Page 3, 4)
                    </p>
                    <input
                      type="text"
                      value={form.ginghamColor || '#c21826'}
                      onChange={(e) => setForm((p) => ({ ...p, ginghamColor: e.target.value }))}
                      className="w-full text-[11px] font-mono text-gray-600 bg-transparent outline-none"
                    />
                  </div>
                  <div
                    className="w-10 h-9 rounded-lg border border-black/10 shrink-0 ro-gingham-bg"
                    style={{
                      ...(buildRoThemeVars(form.foilColor, form.ginghamColor) as React.CSSProperties),
                      backgroundSize: '18px 18px, 18px 18px, 6px 6px'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Page 1 (Cover) & Page 2 (Envelope) */}
          <div className="space-y-4 border border-gray-200 rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#991b1b]">
              ၂။ စာမျက်နှာ (၁) အဖွင့် &amp; စာမျက်နှာ (၂) စာအိတ်
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  အဖွင့် ခေါင်းစဉ် အပေါ်ကြောင်း
                </label>
                <input
                  type="text"
                  value={form.coverLine1}
                  onChange={(e) => setForm((p) => ({ ...p, coverLine1: e.target.value }))}
                  placeholder="Happy"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  အဖွင့် ခေါင်းစဉ် အောက်ကြောင်း
                </label>
                <input
                  type="text"
                  value={form.coverLine2}
                  onChange={(e) => setForm((p) => ({ ...p, coverLine2: e.target.value }))}
                  placeholder="Anniversary"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  အဖွင့် စာသားငယ် / ရက်စွဲ (Optional)
                </label>
                <input
                  type="text"
                  value={form.coverSubtitle || ''}
                  onChange={(e) => setForm((p) => ({ ...p, coverSubtitle: e.target.value }))}
                  placeholder="ဥပမာ - 1st Anniversary · 21 Nov 2026"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  စာမျက်နှာ (၁) ခလုတ်စာသား
                </label>
                <input
                  type="text"
                  value={form.coverButtonText}
                  onChange={(e) => setForm((p) => ({ ...p, coverButtonText: e.target.value }))}
                  placeholder="နောက်သို့"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>
            </div>

            {/* Relationship Duration Timer (Year : Months : Days) */}
            <div className="pt-3 border-t border-gray-100 space-y-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#991b1b] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showTimer !== false}
                  onChange={(e) => setForm((p) => ({ ...p, showTimer: e.target.checked }))}
                  className="rounded text-[#991b1b] focus:ring-rose-500"
                />
                <span>ပထမစာမျက်နှာတွင် တွဲနေသည့်အချိန် Timer (Year : Months : Days) ပြမည်</span>
              </label>

              {form.showTimer !== false && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-rose-50/45 border border-rose-100 rounded-xl p-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      စတင်တွဲသည့်နေ့စွဲ (Start Date)
                    </label>
                    <input
                      type="date"
                      value={form.anniversaryDate || '2024-11-21'}
                      onChange={(e) => setForm((p) => ({ ...p, anniversaryDate: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:ring-2 focus:ring-rose-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Timer အပေါ်စာသား (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.timerLabel ?? 'Together For'}
                      onChange={(e) => setForm((p) => ({ ...p, timerLabel: e.target.value }))}
                      placeholder="Together For (သို့) အတူတူရှိခဲ့တာ"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:ring-2 focus:ring-rose-500 outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-gray-100">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  စာအိတ်အပေါ် စာသား
                </label>
                <input
                  type="text"
                  value={form.envelopePrompt}
                  onChange={(e) => setForm((p) => ({ ...p, envelopePrompt: e.target.value }))}
                  placeholder="စာအိတ်လေးကိုဖွင့်ဖတ်ပေးပါနော်"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  စာအိတ်ဖွင့်ရန် ခလုတ်စာသား
                </label>
                <input
                  type="text"
                  value={form.envelopeButtonText}
                  onChange={(e) => setForm((p) => ({ ...p, envelopeButtonText: e.target.value }))}
                  placeholder="ဖွင့်ဖို့နှိပ်ပါ"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Page 3 Scrapbook Love Letter + 4 Collage Photos */}
          <div className="space-y-4 border border-gray-200 rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#991b1b]">
              ၃။ စာမျက်နှာ (၃) ချစ်စာ &amp; အမှတ်တရ ပုံ (၄) ပုံ
            </h3>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Anniversary ချစ်စာ စာသား
              </label>
              <textarea
                rows={5}
                value={form.letterText}
                onChange={(e) => setForm((p) => ({ ...p, letterText: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm leading-relaxed focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {photoSlots.map((slot) => (
                <div
                  key={slot.field}
                  className="rounded-2xl border border-gray-200 bg-rose-50/30 p-2.5 flex flex-col items-center gap-2"
                >
                  <div className="w-full aspect-square rounded-xl overflow-hidden bg-white border border-rose-100">
                    <RoPhoto
                      src={form[slot.field]}
                      fallbackSrc={slot.fallback}
                      alt={slot.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-gray-700 text-center leading-tight">
                    {slot.label}
                  </p>
                  <div className="flex items-center gap-1 w-full">
                    <label className="flex-1 py-1.5 px-2 rounded-lg bg-[#991b1b] hover:bg-[#7f1d1d] text-white text-[11px] font-semibold text-center cursor-pointer flex items-center justify-center gap-1">
                      <Upload size={11} />
                      <span>{uploadingPhotoField === slot.field ? '...' : 'ပုံတင်မည်'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePhotoUpload(e, slot.field)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, [slot.field]: slot.fallback }))}
                      className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 cursor-pointer"
                      title="မူလပုံ ပြန်ထားမည်"
                    >
                      <RotateCcw size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                စာမျက်နှာ (၃) ခလုတ်စာသား
              </label>
              <input
                type="text"
                value={form.letterButtonText}
                onChange={(e) => setForm((p) => ({ ...p, letterButtonText: e.target.value }))}
                placeholder="နောက်သို့"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
          </div>

          {/* Section 4: Page 4 Music ("This song reminds of us...") + Optional BG Music */}
          <div className="space-y-4 border border-gray-200 rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#991b1b]">
              ၄။ စာမျက်နှာ (၄) သီချင်း (YouTube Link သို့မဟုတ် MP3 ဖိုင်)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  ခေါင်းစဉ်စာသား
                </label>
                <input
                  type="text"
                  value={form.songHeading}
                  onChange={(e) => setForm((p) => ({ ...p, songHeading: e.target.value }))}
                  placeholder="This song reminds of us..."
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  စာမျက်နှာ (၄) ခလုတ်စာသား
                </label>
                <input
                  type="text"
                  value={form.songButtonText}
                  onChange={(e) => setForm((p) => ({ ...p, songButtonText: e.target.value }))}
                  placeholder="နောက်သို့"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>
            </div>

            {/* Song Mode Segmented Selector */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, songMode: 'youtube' }))}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  form.songMode === 'youtube'
                    ? 'bg-white text-[#991b1b] shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Youtube size={15} />
                <span>YouTube Link သုံးမည်</span>
              </button>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, songMode: 'audio' }))}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  form.songMode === 'audio'
                    ? 'bg-white text-[#991b1b] shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Music size={15} />
                <span>MP3 ဖိုင် တင်မည်</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  သီချင်းအမည်
                </label>
                <input
                  type="text"
                  value={form.songTitle}
                  onChange={(e) => setForm((p) => ({ ...p, songTitle: e.target.value }))}
                  placeholder="Taylor Swift - willow"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  အဆိုတော်အမည်
                </label>
                <input
                  type="text"
                  value={form.songArtist}
                  onChange={(e) => setForm((p) => ({ ...p, songArtist: e.target.value }))}
                  placeholder="Taylor Swift"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>
            </div>

            {form.songMode === 'youtube' ? (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700">
                  YouTube Link (သို့) Video ID
                </label>
                <input
                  type="text"
                  value={form.youtubeUrl}
                  onChange={(e) => setForm((p) => ({ ...p, youtubeUrl: e.target.value }))}
                  placeholder="https://www.youtube.com/watch?v=RsEZmictANA"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-mono focus:ring-2 focus:ring-rose-500 outline-none"
                />
                {ytPreviewId ? (
                  <div className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    <img
                      src={`https://i.ytimg.com/vi/${ytPreviewId}/default.jpg`}
                      alt="YouTube thumbnail"
                      referrerPolicy="no-referrer"
                      className="w-16 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold">YouTube Video ချိတ်ဆက်ပြီးပါပြီ</p>
                      <p className="font-mono text-[11px] truncate">ID: {ytPreviewId}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-amber-700">
                    YouTube Link အမှန် (ဥပမာ https://youtu.be/... သို့မဟုတ် youtube.com/watch?v=...) ထည့်ပေးပါ။
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3 p-3.5 rounded-2xl bg-rose-50/40 border border-rose-100">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-white border border-rose-200 shrink-0">
                    <RoPhoto
                      src={form.songCoverImage}
                      fallbackSrc={RO_ANNIVERSARY_ASSETS.songCover}
                      alt="Song cover"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-[160px] space-y-1.5">
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#991b1b] hover:bg-[#7f1d1d] text-white text-xs font-semibold cursor-pointer">
                        <Music size={13} />
                        <span>
                          {songUploadPct !== null
                            ? `တင်နေသည် ${songUploadPct}%`
                            : form.songAudioUrl
                            ? 'MP3 ပြန်ပြောင်းမည်'
                            : 'MP3 သီချင်း တင်မည်'}
                        </span>
                        <input
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          disabled={songUploadPct !== null}
                          onChange={handleSongAudioUpload}
                        />
                      </label>
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-[#991b1b] text-xs font-semibold cursor-pointer">
                        <Upload size={13} />
                        <span>Cover ပုံပြောင်းမည်</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handlePhotoUpload(e, 'songCoverImage')}
                        />
                      </label>
                    </div>
                    {form.songAudioUrl && (
                      <p className="text-[11px] text-emerald-700 font-semibold">
                        ✓ MP3 သီချင်းဖိုင် သိမ်းဆည်းပြီးပါပြီ
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Optional Background Music Across All Slides */}
            <div className="pt-3 border-t border-gray-100 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-gray-800">
                    နောက်ခံသီချင်း (Optional · စာမျက်နှာအားလုံးမှာ ဖွင့်ထားရန်)
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {form.bgMusicUrl
                      ? `ဖွင့်ထားမည့်သီချင်း: ${form.bgMusicTitle || 'Uploaded Audio'}`
                      : 'မထည့်လည်းရပါသည် (Page 4 သီချင်းသီးသန့် ဖွင့်နိုင်သည်)'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold cursor-pointer">
                    <Upload size={13} />
                    <span>
                      {bgUploadPct !== null ? `${bgUploadPct}%` : 'BG MP3 တင်မည်'}
                    </span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      disabled={bgUploadPct !== null}
                      onChange={handleBgAudioUpload}
                    />
                  </label>
                  {form.bgMusicUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        if (form.bgMusicUrl) {
                          deleteAudioFromFirestore(form.bgMusicUrl).catch(console.warn);
                        }
                        setForm((p) => ({ ...p, bgMusicUrl: '', bgMusicTitle: '' }));
                      }}
                      className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                      title="နောက်ခံသီချင်း ဖယ်ရှားမည်"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Page 5 Final Polaroid Keepsake */}
          <div className="space-y-3 border border-gray-200 rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#991b1b]">
              ၅။ စာမျက်နှာ (၅) အဆုံးသတ် Polaroid ("I love you so much")
            </h3>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="w-28 h-28 rounded-2xl border border-rose-200 bg-rose-50/40 p-1.5 shrink-0 overflow-hidden">
                <RoPhoto
                  src={form.finalPhoto}
                  fallbackSrc={RO_ANNIVERSARY_ASSETS.finalPhoto}
                  alt="Final Polaroid preview"
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <div className="flex-1 w-full space-y-2.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    အပေါ် စာသား
                  </label>
                  <input
                    type="text"
                    value={form.finalTopText}
                    onChange={(e) => setForm((p) => ({ ...p, finalTopText: e.target.value }))}
                    placeholder="I love you so much"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    အောက် စာသား
                  </label>
                  <input
                    type="text"
                    value={form.finalBottomText}
                    onChange={(e) => setForm((p) => ({ ...p, finalBottomText: e.target.value }))}
                    placeholder="နှစ်တွေအကြာကြီး အတူတူရှိသွားကြရအောင်..."
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#991b1b] text-xs font-semibold cursor-pointer">
                    <Upload size={13} />
                    <span>
                      {uploadingPhotoField === 'finalPhoto' ? 'တင်နေသည်...' : 'Polaroid ပုံပြောင်းမည်'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(e, 'finalPhoto')}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, finalPhoto: RO_ANNIVERSARY_ASSETS.finalPhoto }))}
                    className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 cursor-pointer"
                    title="မူလပုံ ပြန်ထားမည်"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>

        </form>

        {/* Pinned Action Footer */}
        <div className="px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-gray-100 bg-gray-50 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 sm:px-5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold text-gray-600 bg-white border border-gray-200 sm:border-transparent sm:bg-transparent hover:bg-gray-200/70 transition-colors cursor-pointer flex items-center justify-center"
          >
            မသိမ်းတော့ပါ
          </button>
          <button
            type="submit"
            form="roanniversary-cms-form"
            disabled={saving || songUploadPct !== null || bgUploadPct !== null}
            className="px-5 sm:px-6 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#991b1b] to-[#dc2626] hover:opacity-95 shadow-md disabled:opacity-60 transition-all cursor-pointer flex items-center justify-center"
          >
            {saving ? 'သိမ်းဆည်းနေသည်...' : 'သိမ်းဆည်းမည် ❤️'}
          </button>
        </div>
      </div>
    </div>
  );
}
