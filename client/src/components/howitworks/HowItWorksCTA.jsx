import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function HowItWorksCTA() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-surface-container-low">
      {/* Subtle engraved contour continuation */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[1100px] h-[320px]"
          style={{ opacity: 'var(--sb-contour-opacity-scale)' }}
          viewBox="0 0 1100 320"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g stroke="var(--sb-accent)" strokeWidth="1.05">
            <path d="M-40 310 C 200 220, 420 195, 550 215 C 680 235, 900 185, 1140 120" strokeOpacity="0.24" />
            <path d="M-20 330 C 220 245, 440 220, 570 238 C 700 256, 920 205, 1160 142" strokeOpacity="0.18" />
            <path d="M0 350 C 240 270, 460 245, 590 262 C 720 278, 940 228, 1180 165" strokeOpacity="0.13" />
          </g>
        </svg>
      </div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.38, ease: 'easeInOut' }}
        className="container-editorial relative px-5 md:px-6 py-16 md:py-28 flex flex-col items-start md:items-center md:text-center gap-6"
      >
        <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] tracking-[-0.02em] font-medium text-on-surface text-balance">
          Try it with{' '}
          <span className="font-editorial italic font-normal text-accent">your notes.</span>
        </h2>

        <div className="flex flex-wrap items-center md:justify-center gap-3">
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeInOut' }}
          >
            <Link
              to="/chat"
              className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-[8px] bg-primary text-on-primary font-label text-[14px] font-medium transition-colors duration-150 hover:bg-on-accent-container hover:text-on-accent"
            >
              <span>Open Chatbot</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </motion.div>

          <motion.div
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeInOut' }}
          >
            <Link
              to="/library"
              className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-[8px] border border-outline bg-surface-container-low text-on-surface font-label text-[14px] font-medium transition-colors duration-150 hover:bg-surface-container hover:border-on-surface-variant/40"
            >
              <span>My Library</span>
              <ArrowRight
                className="w-4 h-4 text-on-surface-variant transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
