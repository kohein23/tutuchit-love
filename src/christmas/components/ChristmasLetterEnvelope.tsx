import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Mail, Sparkles, Heart } from 'lucide-react';
import { ChristmasLetter } from '../types';
import { GingerbreadMan, HollyBerries, WaxSealStamp } from './ChristmasArt';
import { christmasSound } from '../christmasSound';

interface ChristmasLetterEnvelopeProps {
  letter: ChristmasLetter;
  boyfriendName?: string;
  girlfriendName?: string;
}

export const ChristmasLetterEnvelope: React.FC<ChristmasLetterEnvelopeProps> = ({
  letter,
  boyfriendName,
  girlfriendName
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenEnvelope = () => {
    if (!isOpen) {
      christmasSound.playEnvelopeOpen();
      confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#ef4444', '#10b981', '#f59e0b', '#ffffff']
      });
      setIsOpen(true);
    } else {
      christmasSound.playClick();
      setIsOpen(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="text-center space-y-2 mb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-200">
          <Mail size={13} />
          <span>North Pole Special Delivery 📮</span>
        </span>
        <h3
          className="text-2xl sm:text-3xl font-extrabold text-white tracking-wide drop-shadow-md"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Christmas Love Letter
        </h3>
      </div>

      {/* 3D Envelope Container */}
      <div className="relative flex flex-col items-center">
        <div
          onClick={handleOpenEnvelope}
          className={`relative w-full max-w-[350px] xs:max-w-[400px] sm:max-w-[480px] min-h-[260px] sm:min-h-[320px] rounded-2xl shadow-[0_24px_55px_rgba(0,0,0,0.55)] cursor-pointer transition-all duration-700 select-none touch-manipulation ${
            isOpen ? 'bg-[#991b1b]' : 'bg-[#b91c1c] hover:scale-[1.02] active:scale-95'
          }`}
          style={{
            perspective: '1200px'
          }}
        >
          {/* Envelope Body Styling */}
          <div className="absolute inset-0 rounded-2xl overflow-hidden border-4 border-[#fff1f2]/90">
            {/* Airmail Border on Top Edge */}
            <div
              className="h-3 w-full"
              style={{
                backgroundImage: `repeating-linear-gradient(45deg, #ef4444 0, #ef4444 14px, #ffffff 14px, #ffffff 28px, #15803d 28px, #15803d 42px, #ffffff 42px, #ffffff 56px)`
              }}
            />

            {/* Inner Envelope Creases (diagonal triangles) */}
            <svg
              viewBox="0 0 480 330"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
            >
              <line x1="0" y1="330" x2="240" y2="175" stroke="#450a0a" strokeWidth="4" />
              <line x1="480" y1="330" x2="240" y2="175" stroke="#450a0a" strokeWidth="4" />
            </svg>

            {/* Top-Right Vintage Postage Stamps */}
            <div className="absolute top-5 right-5 z-20 flex flex-col items-end gap-1.5 pointer-events-none">
              <div className="px-3 py-1.5 bg-[#fef3c7] border-2 border-dashed border-[#b45309] rounded-md shadow-sm rotate-2 text-center">
                <span className="block text-[9px] font-black tracking-widest text-[#991b1b] uppercase">
                  {letter.stampLabel || 'CHRISTMAS 5¢'}
                </span>
                <span className="block text-[7px] text-[#b45309] font-bold">NORTH POLE MAIL</span>
              </div>
              <div className="opacity-60 text-white font-mono text-[9px] -rotate-3">
                DEC 25 • {new Date().getFullYear()}
              </div>
            </div>

            {/* Top-Left Holly Berries Accent */}
            <div className="absolute top-4 left-4 z-20 pointer-events-none rotate-12">
              <HollyBerries className="w-12 h-12" />
            </div>

            {/* Bottom-Left Smiling Gingerbread Man & "virtual cuddles" */}
            <div className="absolute -bottom-3 -left-3 sm:bottom-0 sm:left-2 z-20 flex items-end gap-1 pointer-events-none">
              <GingerbreadMan className="w-20 h-24 sm:w-24 sm:h-28" />
              <span
                className="text-white text-lg sm:text-2xl font-bold italic tracking-wide drop-shadow-md pb-3 font-serif"
                style={{ fontFamily: '"Brush Script MT", cursive, sans-serif' }}
              >
                {letter.stickerText || 'virtual cuddles'}
              </span>
            </div>
          </div>

          {/* Envelope Flap (Triangle with Wax Seal) */}
          {!isOpen && (
            <div className="absolute inset-x-0 top-0 h-44 z-30 pointer-events-none flex flex-col items-center">
              <svg viewBox="0 0 480 160" className="w-full h-full drop-shadow-lg">
                <path
                  d="M0 0 L240 145 L480 0 Z"
                  fill="#991b1b"
                  stroke="#fff1f2"
                  strokeWidth="3"
                />
              </svg>
              {/* Wax Seal Stamp Centered */}
              <div className="absolute top-24 z-40 transform -translate-y-2 pointer-events-auto hover:scale-110 transition-transform">
                <WaxSealStamp text={letter.waxSealText || 'XMAS'} className="w-14 h-14" />
              </div>
            </div>
          )}

          {/* Letter Peek Prompt if closed */}
          {!isOpen && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-16 z-20 pointer-events-none">
              <span className="px-4 py-1.5 rounded-full bg-white/90 text-rose-900 text-xs font-bold shadow-md animate-pulse">
                စာလွှာလေးကို ဖွင့်ဖတ်ရန် နှိပ်ပါ 💌
              </span>
            </div>
          )}

          {/* OPENED LETTER PARCHMENT */}
          {isOpen && (
            <div
              className="relative z-40 m-2 sm:m-4 bg-[#fffef8] text-[#292524] rounded-xl p-4 sm:p-7 shadow-2xl border-2 border-[#e7e5e4] transform transition-all duration-700 animate-[fadeIn_0.5s_ease-out] max-h-[75vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Letter Header */}
              <div className="border-b-2 border-dashed border-rose-200 pb-3 mb-4 flex items-center justify-between text-xs text-rose-800 font-serif">
                <span className="font-bold uppercase tracking-widest">
                  To: {girlfriendName || letter.recipientName || 'My Love'}
                </span>
                <span className="text-stone-500 italic">
                  {letter.date || 'Christmas Day'}
                </span>
              </div>

              {/* Letter Body in Elegant Typewriter / Serif */}
              <div className="font-serif leading-relaxed text-sm sm:text-base text-stone-800 whitespace-pre-line py-2 selection:bg-rose-100">
                {letter.body}
              </div>

              {/* Signature */}
              <div className="pt-6 border-t border-rose-100 mt-4 text-right">
                <p className="text-xs text-stone-500">From with all my love,</p>
                <p
                  className="text-lg sm:text-xl font-bold text-rose-900 mt-1 italic"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  {boyfriendName || letter.senderName || 'Forever Yours ♥'}
                </p>
              </div>

              {/* Fold back button */}
              <div className="pt-5 text-center">
                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  className="px-5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Heart size={13} className="fill-rose-600 text-rose-600" />
                  <span>စာအိတ် ပြန်ပိတ်မည်</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
