import { motion, useInView } from 'motion/react';
import { ReactNode, useEffect, useRef, useState } from 'react';

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  amount?: number;
  margin?: string;
}

/**
 * Bidirectional scroll-triggered reveal.
 * Re-animates smoothly EVERY time an element enters the viewport—both when
 * scrolling down (gliding up from below) and scrolling up (gliding down from above).
 */
export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  yOffset = 30,
  amount = 0.08,
  margin = '-24px 0px -24px 0px',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, {
    once: false,
    amount,
    margin: margin as `${number}px ${number}px ${number}px ${number}px`,
  });

  const [hiddenY, setHiddenY] = useState<number>(yOffset);

  useEffect(() => {
    if (!isInView && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      // If element exited above the viewport, next reveal comes from top (scrolling up)
      if (rect.top < window.innerHeight * 0.45) {
        setHiddenY(-Math.abs(yOffset));
      } else {
        setHiddenY(Math.abs(yOffset));
      }
    }
  }, [isInView, yOffset]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: yOffset }}
      animate={
        isInView
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: hiddenY }
      }
      transition={{
        duration: 0.62,
        delay: isInView ? delay : 0,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ScrollRevealCardProps {
  children: ReactNode;
  index?: number;
  className?: string;
  yOffset?: number;
}

/**
 * Bidirectional staggered card reveal for product cards, heritage pillars, and reviews.
 * Animates cleanly every time the user scrolls down or back up.
 */
export function ScrollRevealCard({
  children,
  index = 0,
  className = '',
  yOffset = 28,
}: ScrollRevealCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, {
    once: false,
    amount: 0.08,
    margin: '-20px 0px -20px 0px',
  });

  const [hiddenY, setHiddenY] = useState<number>(yOffset);

  useEffect(() => {
    if (!isInView && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.45) {
        setHiddenY(-Math.abs(yOffset));
      } else {
        setHiddenY(Math.abs(yOffset));
      }
    }
  }, [isInView, yOffset]);

  const staggerDelay = Math.min((index % 3) * 0.075, 0.22);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: yOffset, scale: 0.985 }}
      animate={
        isInView
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: hiddenY, scale: 0.985 }
      }
      transition={{
        duration: 0.56,
        delay: isInView ? staggerDelay : 0,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
