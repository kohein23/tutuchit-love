import React, { useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Gift, Check, Download, Sparkles, Heart } from 'lucide-react';
import { toJpeg } from 'html-to-image';
import { ChristmasCoupon } from '../types';
import { TartanRibbonBow, HollyBerries } from './ChristmasArt';
import { christmasSound } from '../christmasSound';

interface ChristmasGiftBoxProps {
  coupons: ChristmasCoupon[];
  boyfriendName?: string;
  girlfriendName?: string;
  seasonGreeting?: string;
}

export const ChristmasGiftBox: React.FC<ChristmasGiftBoxProps> = ({
  coupons,
  boyfriendName,
  girlfriendName,
  seasonGreeting
}) => {
  const [isOpened, setIsOpened] = useState(false);
  const [redeemedMap, setRedeemedMap] = useState<Record<string, boolean>>({});
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState('');
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleOpenBox = () => {
    if (!isOpened) {
      christmasSound.playChristmasSparkle();
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#ef4444', '#10b981', '#ffffff']
      });
      setIsOpened(true);
    }
  };

  const handleRedeem = (id: string) => {
    christmasSound.playChristmasSparkle();
    setRedeemedMap((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleDownloadCard = async () => {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    christmasSound.playClick();
    try {
      const dataUrl = await toJpeg(cardRef.current, {
        quality: 0.96,
        pixelRatio: 3,
        cacheBust: true
      });
      const link = document.createElement('a');
      link.download = `Christmas_Card_${girlfriendName || 'MyLove'}.jpg`;
      link.href = dataUrl;
      link.click();
      setToast('ခရစ္စမတ် ကတ်ပြားလေး ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ! 🎄📸');
      window.setTimeout(() => setToast(''), 3500);
    } catch (err) {
      console.warn('Card export error:', err);
      setToast('ကတ်ပြားထုတ်ယူရာတွင် အဆင်မပြေဖြစ်သွားပါသည်');
      window.setTimeout(() => setToast(''), 3000);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* GIFT BOX SECTION */}
      <div className="flex flex-col items-center text-center space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-200">
          <Gift size={14} />
          <span>Surprise Christmas Gifts 🎁</span>
        </span>
        <h3
          className="text-2xl sm:text-3xl font-extrabold text-white tracking-wide drop-shadow-md"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Special Holiday Treats
        </h3>

        {!isOpened ? (
          <div
            onClick={handleOpenBox}
            className="group relative cursor-pointer pt-6 pb-2 transition-transform hover:scale-105 duration-300 select-none"
          >
            {/* 3D Festive Gift Box Graphic */}
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 bg-gradient-to-br from-red-600 via-rose-700 to-red-900 rounded-3xl shadow-[0_20px_45px_rgba(0,0,0,0.55)] border-4 border-amber-300 flex items-center justify-center">
              {/* Golden Ribbon Cross */}
              <div className="absolute inset-x-0 h-8 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 shadow-md" />
              <div className="absolute inset-y-0 w-8 bg-gradient-to-b from-amber-300 via-yellow-200 to-amber-400 shadow-md" />

              {/* Top Golden Bow */}
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20">
                <TartanRibbonBow className="w-20 h-20 drop-shadow-lg" />
              </div>

              {/* Tap prompt */}
              <div className="relative z-10 px-4 py-2 bg-black/60 rounded-full border border-white/20 backdrop-blur-xs">
                <span className="text-xs font-bold text-amber-200 animate-pulse">
                  လက်ဆောင်ဖွင့်ရန် နှိပ်ပါ 🎁
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-6 animate-[fadeIn_0.5s_ease-out]">
            {/* Holiday Coupons Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {coupons.map((c) => {
                const isRedeemed = !!redeemedMap[c.id];
                return (
                  <div
                    key={c.id}
                    className={`relative p-5 rounded-2xl border-2 transition-all shadow-md text-left flex items-start gap-3.5 ${
                      isRedeemed
                        ? 'bg-[#14532d]/80 border-emerald-400/60 text-emerald-100'
                        : 'bg-white text-stone-800 border-amber-300/80 hover:border-amber-400'
                    }`}
                  >
                    <span className="text-3xl shrink-0 p-2 bg-amber-100/60 rounded-xl">
                      {c.emoji}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm sm:text-base leading-tight">
                        {c.title}
                      </h4>
                      <p className="text-xs text-stone-500 font-myanmar mt-1 leading-relaxed">
                        {c.subtitle}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleRedeem(c.id)}
                        className={`mt-3 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1 ${
                          isRedeemed
                            ? 'bg-emerald-200 text-emerald-900 shadow-xs'
                            : 'bg-red-600 hover:bg-red-700 text-white shadow-xs'
                        }`}
                      >
                        {isRedeemed ? (
                          <>
                            <Check size={13} />
                            <span>အသုံးပြုပြီးပါပြီ ✨</span>
                          </>
                        ) : (
                          <>
                            <Sparkles size={13} />
                            <span>အသုံးပြုမည် (Redeem)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* CHRISTMAS KEEPSAKE CARD (EXPORTABLE) */}
      <div className="pt-8 border-t border-white/20 flex flex-col items-center space-y-5">
        <div className="text-center space-y-1">
          <span className="text-xs font-bold text-amber-200 uppercase tracking-widest">
            Christmas Keepsake
          </span>
          <h4
            className="text-xl sm:text-2xl font-bold text-white drop-shadow-sm"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Our Holiday Memory Card
          </h4>
        </div>

        {/* Printable Card Frame */}
        <div
          ref={cardRef}
          className="relative w-full max-w-[350px] xs:max-w-[390px] mx-auto p-4 sm:p-7 rounded-3xl bg-[#fffaf0] text-[#3e1f0e] border-2 sm:border-4 border-[#e6d5b8] shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-3 sm:space-y-4"
        >
          {/* Top Tartan Ribbon & Holly */}
          <div className="flex items-center justify-between border-b-2 border-dashed border-[#b45309]/30 pb-3">
            <HollyBerries className="w-10 h-10" />
            <span className="text-[10px] font-black tracking-widest text-[#991b1b] uppercase font-serif">
              NORTH POLE SPECIAL EDITION
            </span>
            <span className="text-sm">❄️</span>
          </div>

          <div className="text-center space-y-2 py-2">
            <h3
              className="text-2xl sm:text-3xl font-extrabold text-[#991b1b] leading-tight"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              ALL I WANT
              <br />
              <span className="italic font-normal text-rose-700">for Christmas</span>
            </h3>
            <p className="text-xs font-bold text-[#b45309]">
              {boyfriendName || 'You'} ♥ {girlfriendName || 'Me'}
            </p>
          </div>

          <p className="text-xs sm:text-[13px] text-stone-700 leading-relaxed text-center font-serif italic border-y border-[#e6d5b8] py-3">
            {seasonGreeting ||
              'May our Christmas be filled with endless smiles, warm hugs, and pure love. Forever grateful to have you in my life. ♥'}
          </p>

          <div className="flex items-center justify-between text-[11px] text-[#78350f] font-mono pt-1">
            <span>DECEMBER 25</span>
            <span>MERRY CHRISTMAS 🎄</span>
          </div>
        </div>

        {/* Download Button */}
        <button
          type="button"
          onClick={handleDownloadCard}
          disabled={downloading}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-stone-900 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_28px_rgba(0,0,0,0.4)] transition-transform active:scale-95 disabled:opacity-70"
        >
          <Download size={18} />
          <span>{downloading ? 'သိမ်းဆည်းနေပါသည်...' : 'ခရစ္စမတ် ကတ်ပြား သိမ်းဆည်းမည် 📱💖'}</span>
        </button>

        {toast && (
          <div className="px-4 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-semibold text-emerald-200 shadow-lg">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
};
