import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';
import { useTimer } from '../hooks/useTimer';
import { FloatingElements } from '../components/FloatingElements';
import { TimerCard } from '../components/TimerCard';
import { useAppNavigate } from '../hooks/useAppNavigate';
import { useSiteData } from '../contexts/SiteContext';
import { MediaAvatar } from '../components/MediaAvatar';

export function HomePage() {
  const navigate = useAppNavigate();
  const { siteData } = useSiteData();
  const isIncludeTime = siteData.includeTime !== false;
  const time = useTimer(siteData.anniversaryDate, isIncludeTime);

  return (
    <>
      <main className="relative z-10 flex flex-col items-center justify-center min-h-[100dvh] w-full overflow-x-hidden px-4 py-8 pb-20 sm:p-8 sm:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key="main-card"
            variants={{
              hidden: { opacity: 0 },
              show: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.3 } }
            }}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(8px)' }}
            className="w-full max-w-4xl flex flex-col items-center"
          >
            <motion.header 
              variants={{
                hidden: { opacity: 0, y: 30 },
                show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
              }}
              className='text-center z-10 mb-7 sm:mb-12 mt-2 sm:mt-4 px-2 max-w-full'
            >
              <p className='text-[#FF2E74] uppercase tracking-[0.28em] sm:tracking-[0.4em] text-[10px] sm:text-xs font-black mb-2 drop-shadow-sm'>
                {siteData.home.subtitle}
              </p>
              <h1 className='text-3xl sm:text-5xl lg:text-6xl text-[#2D2D2D] font-serif italic drop-shadow-sm break-words leading-tight' style={{ fontFamily: 'Georgia, serif' }}>
                {siteData.home.title}
              </h1>
            </motion.header>

            {/* Photos Section */}
            <motion.div 
              variants={{
                hidden: { opacity: 0, scale: 0.8 },
                show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 100 } }
              }}
              className='relative flex items-center justify-center gap-4 sm:gap-10 md:gap-12 mb-10 sm:mb-16 z-10'
            >
              {/* Boy's Photo & Pronoun */}
              <div className='relative'>
                <motion.div
                  whileHover={{ scale: 1.06, rotate: -8 }}
                  className="w-32 h-44 sm:w-48 sm:h-64 md:w-56 md:h-72 bg-gradient-to-br from-[#FFD1DC] to-[#FF9BB2] rounded-[56px] sm:rounded-[90px] md:rounded-[100px] border-[5px] sm:border-8 border-white shadow-[0_12px_36px_rgba(255,105,180,0.35)] overflow-hidden transform -rotate-6"
                >
                  <MediaAvatar
                    src={siteData.home.boyPhotoUrl}
                    fallbackSrc="/kko.jpg"
                    alt={siteData.home.boyName || 'Boy'}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
                <div className="absolute -top-2.5 -left-2.5 sm:-top-4 sm:-left-4 bg-gradient-to-r from-[#FF5C8A] to-[#FF3366] px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-full text-white shadow-lg flex items-center justify-center min-w-[42px] min-h-[38px] sm:min-w-[48px] sm:min-h-[44px] border-2 border-white max-w-[110px]">
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">{siteData.home.boyName}</span>
                </div>
              </div>

              {/* Beating Heart Icon */}
              <motion.div
                animate={{ scale: [1, 1.28, 1] }}
                transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                className="absolute z-20 bg-gradient-to-tr from-[#FF1493] via-[#FF4081] to-[#FF6B95] rounded-full p-2.5 sm:p-4 text-white shadow-[0_8px_25px_rgba(255,20,147,0.55)] border-2 border-white"
              >
                <Heart className="w-5 h-5 sm:w-8 sm:h-8" fill="currentColor" />
              </motion.div>

              {/* Girl's Photo & Pronoun */}
              <div className='relative'>
                <motion.div
                  whileHover={{ scale: 1.06, rotate: 8 }}
                  className="w-32 h-44 sm:w-48 sm:h-64 md:w-56 md:h-72 bg-gradient-to-br from-[#FFC2D1] to-[#FF85A1] rounded-[56px] sm:rounded-[90px] md:rounded-[100px] border-[5px] sm:border-8 border-white shadow-[0_12px_36px_rgba(255,105,180,0.35)] overflow-hidden transform rotate-6"
                >
                  <MediaAvatar
                    src={siteData.home.girlPhotoUrl}
                    fallbackSrc="/bby.jpg"
                    alt={siteData.home.girlName || 'Girl'}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
                <div className="absolute -bottom-2.5 -right-2.5 sm:-bottom-4 sm:-right-4 bg-gradient-to-r from-[#FF3366] to-[#E91E63] px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-full text-white shadow-lg flex items-center justify-center min-w-[42px] min-h-[38px] sm:min-w-[48px] sm:min-h-[44px] border-2 border-white max-w-[110px]">
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">{siteData.home.girlName}</span>
                </div>
              </div>
            </motion.div>

            {/* Timer Container */}
            <motion.div 
              variants={{
                hidden: { opacity: 0, y: 30 },
                show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
              }}
              className='w-full z-10 mb-8 sm:mb-10'
            >
              <div className='bg-white/60 backdrop-blur-2xl rounded-3xl p-4 sm:p-8 border-2 border-white/80 shadow-[0_12px_40px_rgba(255,105,180,0.25)]'>
                <p className='text-center text-[#FF4081] font-bold text-xs sm:text-sm mb-5 sm:mb-6 tracking-wider sm:tracking-widest uppercase flex items-center justify-center gap-2'>
                  <span>💖</span> <span>{siteData.home.timeSpentLabel}</span> <span>💖</span>
                </p>
                {isIncludeTime ? (
                  <div className='grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-4'>
                    <TimerCard value={time.years} label="Years" />
                    <TimerCard value={time.months} label="Months" />
                    <TimerCard value={time.days} label="Days" />
                    <TimerCard value={time.hours} label="Hours" />
                    <TimerCard value={time.minutes} label="Mins" />
                    <TimerCard value={time.seconds} label="Secs" />
                  </div>
                ) : (
                  <div className='grid grid-cols-3 gap-2.5 sm:gap-6 max-w-xl mx-auto'>
                    <TimerCard value={time.years} label="Years" />
                    <TimerCard value={time.months} label="Months" />
                    <TimerCard value={time.days} label="Days" />
                  </div>
                )}
              </div>
            </motion.div>

            {/* Open Button */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
              }}
              className="w-full flex justify-center"
            >
              <motion.button
                whileHover={{ scale: 1.06, y: -3 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/surprise')}
                className='bg-gradient-to-r from-[#FF2A6D] via-[#FF5388] to-[#FF758C] text-white px-8 sm:px-14 py-3.5 sm:py-4 min-h-[48px] rounded-full font-black text-sm sm:text-lg hover:from-[#FF155B] hover:to-[#FF5C7A] transition-all flex items-center justify-center gap-2.5 shadow-[0_12px_30px_rgba(255,42,109,0.5)] border-2 border-white/50 max-w-full cursor-pointer'
              >
                <span className="truncate">{siteData.home.surpriseButtonText}</span>
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-200 animate-pulse shrink-0" />
              </motion.button>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </main>
    </>
  );
}
