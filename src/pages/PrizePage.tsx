import { motion, AnimatePresence } from 'motion/react';
import { useAppNavigate } from '../hooks/useAppNavigate';
import { ArrowLeft, Heart, Mail, Sparkles } from 'lucide-react';
import { FloatingElements } from '../components/FloatingElements';
import { useState } from 'react';
import { useSiteData } from '../contexts/SiteContext';
import { LoveLetterTypewriter } from '../components/LoveLetterTypewriter';

export function PrizePage() {
  const navigate = useAppNavigate();
  const { siteData } = useSiteData();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <main className="relative z-10 flex flex-col items-center justify-center min-h-[100dvh] w-full overflow-x-hidden px-4 py-8 pb-20 sm:p-8 sm:pb-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, type: "spring", bounce: 0.4 }}
          className="w-full max-w-2xl flex flex-col items-center text-center relative"
        >
          <div className="w-full flex items-center justify-start mb-4">
            <button 
              type="button"
              onClick={() => navigate('/surprise')}
              aria-label="Back"
              className="text-pink-500 hover:text-pink-700 transition-colors bg-white/85 hover:bg-white min-w-[44px] min-h-[44px] p-2.5 rounded-full shadow-md z-20 border border-pink-100 flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft size={20} />
            </button>
          </div>
          
          <AnimatePresence mode="wait">
            {!isOpen ? (
              <motion.div
                key="envelope"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                className="w-full max-w-md bg-white/75 backdrop-blur-2xl border-2 border-pink-200 shadow-[0_16px_48px_rgba(255,105,180,0.3)] rounded-3xl p-7 sm:p-10 flex flex-col items-center justify-center cursor-pointer hover:bg-white/90 transition-all group"
                onClick={() => setIsOpen(true)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <div className="bg-gradient-to-tr from-[#FF2E74] to-[#FF6584] p-5 sm:p-6 rounded-full mb-5 sm:mb-6 shadow-lg shadow-pink-300/50 text-white group-hover:scale-110 transition-transform">
                  <Mail size={46} />
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-800 mb-2 group-hover:text-[#FF2E74] transition-colors break-words" style={{ fontFamily: 'Georgia, serif' }}>
                  {siteData.prize.envelopeTitle || 'A Secret Letter For You'}
                </h2>
                <p className="text-[#FF2E74] font-black uppercase tracking-widest text-xs sm:text-sm flex items-center gap-2">
                  <Sparkles size={16} className="animate-spin text-amber-400 shrink-0" />
                  <span>{siteData.prize.envelopeSubtitle || 'Tap to open'}</span>
                  <Sparkles size={16} className="animate-spin text-amber-400 shrink-0" />
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="letter"
                initial={{ opacity: 0, scale: 0.95, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, type: "spring", bounce: 0.3 }}
                className="w-full bg-white/80 backdrop-blur-2xl border-2 border-pink-200 shadow-[0_16px_48px_rgba(255,105,180,0.3)] rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-10 md:p-12 text-left relative overflow-hidden"
              >
                <div className="absolute top-6 right-6 sm:top-8 sm:right-8 text-pink-400/25 pointer-events-none">
                  <Heart size={72} fill="currentColor" />
                </div>

                <LoveLetterTypewriter
                  greeting={siteData.prize.letterGreeting || `My Dearest ${siteData.home.girlName || 'Bby'},`}
                  paragraph1={siteData.prize.letterParagraph1}
                  paragraph2={siteData.prize.letterParagraph2}
                  paragraph3={siteData.prize.letterParagraph3}
                  message={siteData.prize.message}
                  signOff={siteData.prize.letterSignOff || 'Forever yours,'}
                  senderName={siteData.prize.senderName || siteData.home.boyName || 'Kko'}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </>
  );
}
