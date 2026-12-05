import { motion } from 'motion/react';
import { useEffect } from 'react';
import {
  BengalAlponaCornerCrest,
  BengalAlponaDivider,
  RajaKrishnachandraRoyalIcon,
} from './BengalAlponaMotif';

interface WelcomeIntroScreenProps {
  onComplete: () => void;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function WelcomeIntroScreen({ onComplete }: WelcomeIntroScreenProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      key="welcome-intro-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.985 }}
      transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
      className="royal-silk-band relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-12 text-center text-[#1A1815]"
    >
      <BengalAlponaCornerCrest className="pointer-events-none fixed top-5 left-5 h-12 w-12 sm:h-16 sm:w-16" />
      <BengalAlponaCornerCrest className="pointer-events-none fixed top-5 right-5 h-12 w-12 rotate-90 sm:h-16 sm:w-16" />
      <BengalAlponaCornerCrest className="pointer-events-none fixed bottom-5 left-5 h-12 w-12 -rotate-90 sm:h-16 sm:w-16" />
      <BengalAlponaCornerCrest className="pointer-events-none fixed right-5 bottom-5 h-12 w-12 rotate-180 sm:h-16 sm:w-16" />

      <div className="relative mx-auto flex max-w-2xl flex-col items-center">
        {/* Expanding Subtle Royal Aureole behind Raja Krishnachandra Crest */}
        <motion.div
          initial={{ opacity: 0, scale: 0.72 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
          className="relative flex items-center justify-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.65, scale: 1.15 }}
            transition={{ duration: 1.6, ease: EDITORIAL_EASE }}
            aria-hidden="true"
            className="absolute h-32 w-32 rounded-full border border-[#C59B27]/50 sm:h-36 sm:w-36"
          />
          <RajaKrishnachandraRoyalIcon className="relative h-24 w-24 drop-shadow-[0_12px_28px_rgba(140,101,17,0.22)] sm:h-28 sm:w-28" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease: EDITORIAL_EASE }}
          className="mt-7 text-xs font-semibold tracking-[0.26em] text-[#8C6511] uppercase"
        >
          Shubho Swagatom · Nadia &amp; Kolkata Rajbari Heritage
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.42, ease: EDITORIAL_EASE }}
          className="mt-3 font-serif-display text-5xl font-semibold tracking-tight text-[#1A1815] sm:text-6xl lg:text-7xl [text-wrap:balance]"
        >
          Welcome to Folkery
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, scaleX: 0.6 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.62, ease: EDITORIAL_EASE }}
          className="mt-5 w-full max-w-sm"
        >
          <BengalAlponaDivider />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.8, ease: EDITORIAL_EASE }}
          className="mt-4 max-w-md text-sm leading-relaxed text-[#5C564B] sm:text-base"
        >
          Bengal Royal Folk Jewellery · Bowbazar Filigree, Antique Palace
          Heirlooms &amp; Golden Deity Sanctum
        </motion.p>

        {/* Subtle 3-second ceremonial gold progress rule */}
        <div
          aria-hidden="true"
          className="mt-8 h-0.5 w-48 overflow-hidden rounded-full bg-[#DFD1B4]"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 2.95, ease: 'linear' }}
            className="h-full w-full origin-left bg-[#8C6511]"
          />
        </div>
      </div>
    </motion.div>
  );
}
