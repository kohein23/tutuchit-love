import React, { useState } from 'react';
import { Download, Share, PlusSquare, Smartphone, X, MoreVertical } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        return;
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#9f1239]/10 hover:bg-[#9f1239]/15 text-[#9f1239] border border-[#9f1239]/20 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
          title="ဖုန်းထဲ App အဖြစ် Install လုပ်မည်"
        >
          <Download size={14} />
          <span className="hidden xs:inline sm:inline">App Install</span>
          <span className="xs:hidden sm:hidden">Install</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50/70 text-[#9f1239] border border-rose-200 text-xs font-bold shadow-xs transition-all whitespace-nowrap cursor-pointer active:scale-[0.98]"
        >
          <Smartphone size={15} />
          <span>CMS ကို ဖုန်း App အဖြစ် Install လုပ်မည်</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/pwa-192x192.png"
                  alt="Tutuchit CMS"
                  className="w-11 h-11 rounded-xl border border-rose-100 shadow-xs shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900">
                    {isIOS ? 'iPhone / iPad တွင် ထည့်သွင်းရန်' : 'ဖုန်းတွင် App အဖြစ် ထည့်သွင်းရန်'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tutuchit CMS · Home Screen App
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-w-[40px] min-h-[40px] rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer shrink-0"
                aria-label="ပိတ်မည်"
              >
                <X size={18} />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-xs sm:text-sm text-slate-700 bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#9f1239] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <p className="leading-relaxed">
                    Safari ဘရောက်ဇာ အောက်ခြေရှိ <strong className="inline-flex items-center gap-1 text-slate-900"><Share size={13} /> Share</strong> ခလုတ်ကို နှိပ်ပါ။
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#9f1239] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <p className="leading-relaxed">
                    အောက်သို့ဆွဲပြီး <strong className="inline-flex items-center gap-1 text-slate-900"><PlusSquare size={13} /> Add to Home Screen</strong> ကို နှိပ်ပါ။
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#9f1239] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <p className="leading-relaxed">
                    ညာဘက်အပေါ်ရှိ <strong>Add</strong> ကို နှိပ်လိုက်လျှင် ဖုန်း Screen ပေါ်တွင် App အဖြစ် သုံးနိုင်ပါပြီ။
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs sm:text-sm text-slate-700 bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#9f1239] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <p className="leading-relaxed">
                    Chrome ဘရောက်ဇာဖြင့် ဖွင့်ထားပါက ညာဘက်အပေါ်ရှိ <strong className="inline-flex items-center gap-0.5 text-slate-900"><MoreVertical size={13} /> Menu</strong> ကို နှိပ်ပါ။
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#9f1239] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <p className="leading-relaxed">
                    <strong>Add to Home screen</strong> သို့မဟုတ် <strong>Install app</strong> ကို ရွေးချယ်၍ ထည့်သွင်းပါ။
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              နားလည်ပါပြီ
            </button>
          </div>
        </div>
      )}
    </>
  );
};
