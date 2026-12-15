import React, { useEffect, useState } from 'react';
import { X, Sparkles, RotateCcw, Plus, Trash2, Heart } from 'lucide-react';
import { DearCrushSite } from '../types';
import { DEAR_CRUSH_ASSETS, DEFAULT_DEAR_CRUSH_SITE } from '../defaultData';
import { describeMediaKind, normalizeDearCrushSlug } from '../dearCrushFirebase';
import { DearCrushMedia } from './DearCrushMedia';
import { DearCrushMediaPicker } from './DearCrushMediaPicker';

type MediaFieldKey = 'introImage' | 'questionImage' | 'successImage' | 'badgeLogoUrl';

interface PickerTarget {
  field: MediaFieldKey;
  title: string;
  defaultValue: string;
}

interface DearCrushCmsModalProps {
  isOpen: boolean;
  isNew: boolean;
  initialData: DearCrushSite | null;
  onClose: () => void;
  onSave: (data: DearCrushSite) => Promise<void>;
}

export function DearCrushCmsModal({
  isOpen,
  isNew,
  initialData,
  onClose,
  onSave
}: DearCrushCmsModalProps) {
  const [form, setForm] = useState<DearCrushSite>(() => ({ ...DEFAULT_DEAR_CRUSH_SITE }));
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [newTaunt, setNewTaunt] = useState('');
  const [formError, setFormError] = useState('');
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        ...DEFAULT_DEAR_CRUSH_SITE,
        ...initialData,
        tauntMessages:
          Array.isArray(initialData.tauntMessages) && initialData.tauntMessages.length > 0
            ? [...initialData.tauntMessages]
            : [...DEFAULT_DEAR_CRUSH_SITE.tauntMessages]
      });
      setSlugTouched(!isNew);
    } else {
      setForm({
        ...DEFAULT_DEAR_CRUSH_SITE,
        id: '',
        slug: '',
        clientName: '',
        clientPhone: '',
        priceNote: ''
      });
      setSlugTouched(false);
    }
    setNewTaunt('');
    setFormError('');
    setPickerTarget(null);
  }, [isOpen, initialData, isNew]);

  if (!isOpen) return null;

  const handleClientNameChange = (val: string) => {
    setForm((prev) => {
      const next = { ...prev, clientName: val };
      if (isNew && !slugTouched) {
        const auto = normalizeDearCrushSlug(val.replace(/\s+/g, '-'));
        next.slug = auto === 'default' ? '' : auto;
      }
      return next;
    });
  };

  const handleAddTaunt = () => {
    const trimmed = newTaunt.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      tauntMessages: [...(prev.tauntMessages || []), trimmed]
    }));
    setNewTaunt('');
  };

  const handleRemoveTaunt = (index: number) => {
    setForm((prev) => ({
      ...prev,
      tauntMessages: (prev.tauntMessages || []).filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.slug && !form.id) {
      setFormError('Slug (လိပ်စာအမည်) ထည့်သွင်းပေးပါ (ဥပမာ - koko-crush)');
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

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-none sm:rounded-3xl w-full max-w-2xl h-[100dvh] sm:h-auto sm:max-h-[92dvh] flex flex-col shadow-2xl border-0 sm:border sm:border-rose-100 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-gray-100 flex items-center justify-between gap-2 bg-gradient-to-r from-rose-50 to-pink-50 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#ff1f6d] to-rose-400 text-white flex items-center justify-center shadow-sm shrink-0">
              <Heart size={18} fill="currentColor" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-gray-900 truncate">
                {isNew ? '💘 Dear Crush Website အသစ် ဖန်တီးမည်' : '💘 Dear Crush Website ပြင်ဆင်မည်'}
              </h2>
              <p className="text-[11px] text-rose-600 font-mono truncate">
                /dearcrush/{form.slug || form.id || 'your-slug'}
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
        <form id="dearcrush-cms-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
          {formError && (
            <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
              {formError}
            </div>
          )}

          {/* Section 1: Client & Link Settings */}
          <div className="space-y-4 bg-rose-50/40 border border-rose-100 rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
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
                  placeholder="ဥပမာ - Mg Mg → Su Su"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  URL Slug (/dearcrush/...)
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
                  placeholder="koko-crush"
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

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showBrandBadge !== false}
                  onChange={(e) => setForm((p) => ({ ...p, showBrandBadge: e.target.checked }))}
                  className="rounded text-rose-600 focus:ring-rose-500"
                />
                <span>အပေါ်ဆုံး Logo Badge ပြမည်</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.musicEnabled !== false}
                  onChange={(e) => setForm((p) => ({ ...p, musicEnabled: e.target.checked }))}
                  className="rounded text-rose-600 focus:ring-rose-500"
                />
                <span>နောက်ခံသီချင်း (Music Box) ဖွင့်မည်</span>
              </label>
            </div>

            {form.showBrandBadge !== false && (
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-rose-100/80">
                <div className="w-11 h-11 rounded-full bg-white border border-rose-200 shadow-xs overflow-hidden flex items-center justify-center shrink-0">
                  {form.badgeLogoUrl ? (
                    <DearCrushMedia
                      src={form.badgeLogoUrl}
                      fallbackSrc={DEAR_CRUSH_ASSETS.happyPanda}
                      className="w-full h-full object-cover"
                      emojiClassName="text-xl leading-none"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-100 via-pink-50 to-sky-100 flex flex-col items-center justify-center leading-none">
                      <span className="text-[11px]">👩‍❤️‍👨</span>
                      <span className="text-[6px] font-bold text-[#e11d48]">တူတူချစ်</span>
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-gray-700">
                    အပေါ်ဆုံး Badge ပုံ / Sticker / Emoji
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {form.badgeLogoUrl ? describeMediaKind(form.badgeLogoUrl) : 'မူလ တူတူချစ် Logo'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPickerTarget({
                        field: 'badgeLogoUrl',
                        title: 'အပေါ်ဆုံး Badge ပုံ / Sticker / Emoji ပြောင်းမည်',
                        defaultValue: ''
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Sparkles size={13} />
                    <span>ပုံပြောင်းမည်</span>
                  </button>
                  {form.badgeLogoUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, badgeLogoUrl: '' }))}
                      className="p-2 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 cursor-pointer"
                      title="မူလ Logo ပြန်ထားမည်"
                    >
                      <RotateCcw size={14} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Screen 1 Intro */}
          <div className="space-y-3 border border-gray-200 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                ၂။ ပထမစာမျက်နှာ (Intro Screen)
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-100">
                {describeMediaKind(form.introImage || DEAR_CRUSH_ASSETS.happyPanda)}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <button
                type="button"
                onClick={() =>
                  setPickerTarget({
                    field: 'introImage',
                    title: 'ပထမစာမျက်နှာ ပုံ / Sticker / Emoji ပြောင်းမည်',
                    defaultValue: DEAR_CRUSH_ASSETS.happyPanda
                  })
                }
                className="w-24 h-24 rounded-2xl border border-rose-100 hover:border-rose-300 bg-rose-50/40 p-1.5 shrink-0 flex items-center justify-center overflow-hidden cursor-pointer transition-colors"
                title="ပုံ / Sticker / Emoji ပြောင်းရန် နှိပ်ပါ"
              >
                <DearCrushMedia
                  src={form.introImage}
                  fallbackSrc={DEAR_CRUSH_ASSETS.happyPanda}
                  alt="Intro preview"
                  emojiClassName="text-5xl leading-none"
                />
              </button>
              <div className="flex-1 w-full space-y-2.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    စာသား
                  </label>
                  <textarea
                    rows={2}
                    value={form.introTitle}
                    onChange={(e) => setForm((p) => ({ ...p, introTitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-2 items-end">
                  <div className="flex-1 min-w-[160px]">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      ခလုတ်စာသား
                    </label>
                    <input
                      type="text"
                      value={form.introCta}
                      onChange={(e) => setForm((p) => ({ ...p, introCta: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPickerTarget({
                        field: 'introImage',
                        title: 'ပထမစာမျက်နှာ ပုံ / Sticker / Emoji ပြောင်းမည်',
                        defaultValue: DEAR_CRUSH_ASSETS.happyPanda
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Sparkles size={13} />
                    <span>ပုံပြောင်းမည်</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, introImage: DEAR_CRUSH_ASSETS.happyPanda }))}
                    className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 cursor-pointer"
                    title="မူလပုံ ပြန်ထားမည်"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Screen 2 Question + Dodging No */}
          <div className="space-y-3 border border-gray-200 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                ၃။ ဒုတိယစာမျက်နှာ (Crush မေးခွန်း &amp; No ထွက်ပြေးစနစ်)
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-100 shrink-0">
                {describeMediaKind(form.questionImage || DEAR_CRUSH_ASSETS.pleadingPanda)}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <button
                type="button"
                onClick={() =>
                  setPickerTarget({
                    field: 'questionImage',
                    title: 'ဒုတိယစာမျက်နှာ ပုံ / Sticker / Emoji ပြောင်းမည်',
                    defaultValue: DEAR_CRUSH_ASSETS.pleadingPanda
                  })
                }
                className="w-24 h-24 rounded-2xl border border-rose-100 hover:border-rose-300 bg-rose-50/40 p-1.5 shrink-0 flex items-center justify-center overflow-hidden cursor-pointer transition-colors"
                title="ပုံ / Sticker / Emoji ပြောင်းရန် နှိပ်ပါ"
              >
                <DearCrushMedia
                  src={form.questionImage}
                  fallbackSrc={DEAR_CRUSH_ASSETS.pleadingPanda}
                  alt="Question preview"
                  emojiClassName="text-5xl leading-none"
                />
              </button>
              <div className="flex-1 w-full space-y-2.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ခေါင်းစဉ်</label>
                  <input
                    type="text"
                    value={form.questionTitle}
                    onChange={(e) => setForm((p) => ({ ...p, questionTitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">စာကိုယ်</label>
                  <textarea
                    rows={3}
                    value={form.questionBody}
                    onChange={(e) => setForm((p) => ({ ...p, questionBody: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Yes ခလုတ်</label>
                    <input
                      type="text"
                      value={form.yesLabel}
                      onChange={(e) => setForm((p) => ({ ...p, yesLabel: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">No ခလုတ် (ထွက်ပြေးမည်)</label>
                    <input
                      type="text"
                      value={form.noLabel}
                      onChange={(e) => setForm((p) => ({ ...p, noLabel: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 items-center pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setPickerTarget({
                        field: 'questionImage',
                        title: 'ဒုတိယစာမျက်နှာ ပုံ / Sticker / Emoji ပြောင်းမည်',
                        defaultValue: DEAR_CRUSH_ASSETS.pleadingPanda
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Sparkles size={13} />
                    <span>ပုံပြောင်းမည်</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, questionImage: DEAR_CRUSH_ASSETS.pleadingPanda }))}
                    className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 cursor-pointer"
                    title="မူလပုံ ပြန်ထားမည်"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Taunt pills list */}
            <div className="pt-2 space-y-2 border-t border-gray-100">
              <label className="block text-xs font-semibold text-gray-700">
                No ကိုနှိပ်ဖို့ကြိုးစားတဲ့အခါ ပေါ်မည့် စနောက်စာသားများ
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(form.tauntMessages || []).map((msg, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700"
                  >
                    <span>{msg}</span>
                    {(form.tauntMessages?.length || 0) > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTaunt(i)}
                        className="text-rose-400 hover:text-rose-700"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTaunt}
                  onChange={(e) => setNewTaunt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTaunt();
                    }
                  }}
                  placeholder="စနောက်စာသားအသစ် ထည့်မည်..."
                  className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-rose-400 outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddTaunt}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1"
                >
                  <Plus size={14} />
                  <span>ထည့်မည်</span>
                </button>
              </div>
            </div>
          </div>

          {/* Section 4: Screen 3 Celebration */}
          <div className="space-y-3 border border-gray-200 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                ၄။ တတိယစာမျက်နှာ (Yes နှိပ်ပြီးနောက် Celebration)
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-100 shrink-0">
                {describeMediaKind(form.successImage || DEAR_CRUSH_ASSETS.hugCouple)}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <button
                type="button"
                onClick={() =>
                  setPickerTarget({
                    field: 'successImage',
                    title: 'တတိယစာမျက်နှာ ပုံ / Sticker / Emoji ပြောင်းမည်',
                    defaultValue: DEAR_CRUSH_ASSETS.hugCouple
                  })
                }
                className="w-24 h-24 rounded-2xl border border-rose-100 hover:border-rose-300 bg-rose-50/40 p-1.5 shrink-0 flex items-center justify-center overflow-hidden cursor-pointer transition-colors"
                title="ပုံ / Sticker / Emoji ပြောင်းရန် နှိပ်ပါ"
              >
                <DearCrushMedia
                  src={form.successImage}
                  fallbackSrc={DEAR_CRUSH_ASSETS.hugCouple}
                  alt="Success preview"
                  emojiClassName="text-5xl leading-none"
                />
              </button>
              <div className="flex-1 w-full space-y-2.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ခေါင်းစဉ်</label>
                  <input
                    type="text"
                    value={form.successTitle}
                    onChange={(e) => setForm((p) => ({ ...p, successTitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ချစ်သူဖြစ်ကြောင်း စာသား</label>
                  <textarea
                    rows={3}
                    value={form.successBody}
                    onChange={(e) => setForm((p) => ({ ...p, successBody: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <button
                    type="button"
                    onClick={() =>
                      setPickerTarget({
                        field: 'successImage',
                        title: 'တတိယစာမျက်နှာ ပုံ / Sticker / Emoji ပြောင်းမည်',
                        defaultValue: DEAR_CRUSH_ASSETS.hugCouple
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Sparkles size={13} />
                    <span>ပုံပြောင်းမည်</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, successImage: DEAR_CRUSH_ASSETS.hugCouple }))}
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
            form="dearcrush-cms-form"
            disabled={saving}
            className="px-5 sm:px-6 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#ff1f6d] to-rose-600 hover:opacity-95 shadow-md disabled:opacity-60 transition-all cursor-pointer flex items-center justify-center"
          >
            {saving ? 'သိမ်းဆည်းနေသည်...' : 'သိမ်းဆည်းမည် ❤️'}
          </button>
        </div>
      </div>

      {/* Universal Any-Format Photo / Sticker / Emoji Picker */}
      {pickerTarget && (
        <DearCrushMediaPicker
          isOpen={true}
          title={pickerTarget.title}
          currentValue={(form[pickerTarget.field] as string) || ''}
          defaultValue={pickerTarget.defaultValue}
          onSelect={(newValue) => {
            setForm((prev) => ({ ...prev, [pickerTarget.field]: newValue }));
          }}
          onClose={() => setPickerTarget(null)}
        />
      )}
    </div>
  );
}
