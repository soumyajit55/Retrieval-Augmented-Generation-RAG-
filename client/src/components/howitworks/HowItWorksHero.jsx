import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';

export default function HowItWorksHero() {
  const prefersReducedMotion = useReducedMotion();

  const handleExploreExample = (event) => {
    event.preventDefault();
    document.getElementById('walkthrough')?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section className="relative overflow-hidden border-b border-outline-variant bg-surface">
      <div className="container-editorial px-5 md:px-6 py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* LEFT SIDE (6 cols) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: 'easeInOut' }}
            className="lg:col-span-6 flex flex-col items-start gap-5 sm:gap-6"
          >
            <span className="font-label text-[12px] font-medium uppercase tracking-widest text-accent">
              How it works
            </span>

            <h1 className="font-display font-medium hero-display-fluid text-on-surface">
              <span className="block lg:whitespace-nowrap">From your notes</span>
              <span className="block font-editorial italic font-normal hero-editorial-fluid text-accent mt-1 lg:whitespace-nowrap">
                to a cited answer.
              </span>
            </h1>

            <p className="font-body text-[16px] sm:text-[18px] leading-[26px] sm:leading-[28px] text-on-surface-variant max-w-[50ch] text-pretty">
              Discover how Second Brain reads your study materials, finds relevant information and
              provides answers you can check against your original sources.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <motion.div
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.16, ease: 'easeInOut' }}
              >
                <a
                  href="#walkthrough"
                  onClick={handleExploreExample}
                  className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[8px] bg-primary text-on-primary font-label text-[14px] font-medium transition-colors duration-150 hover:bg-on-accent-container hover:text-on-accent"
                >
                  <span>Explore the example</span>
                  <ArrowDown
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </motion.div>

              <motion.div
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.16, ease: 'easeInOut' }}
              >
                <Link
                  to="/chat"
                  className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[8px] border border-outline bg-surface-container-low text-on-surface font-label text-[14px] font-medium transition-colors duration-150 hover:bg-surface-container hover:border-on-surface-variant/40"
                >
                  <span>Open Chatbot</span>
                  <ArrowRight
                    className="w-4 h-4 text-on-surface-variant transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* RIGHT SIDE (6 cols): Animated Academic Book Vector Illustration */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: 'easeInOut' }}
            className="lg:col-span-6 relative flex items-center justify-center"
          >
            <div
              className="pointer-events-none absolute -inset-8 hero-atmosphere rounded-full"
              aria-hidden="true"
            />
            <svg
              className="relative w-full max-w-[540px] h-auto"
              viewBox="0 0 560 440"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Engraved vector illustration of an open academic book with a botanical leaf study on the left page and a highlighted passage with citation [1] on the right page"
            >
              {/* Outer contour arcs */}
              <motion.path
                d="M40 360 C 120 395, 210 405, 280 390 C 350 405, 440 395, 520 360"
                stroke="var(--sb-accent)"
                strokeOpacity="0.22"
                strokeWidth="1"
                initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.7, ease: 'easeInOut' }}
              />
              <motion.path
                d="M25 382 C 115 418, 205 426, 280 412 C 355 426, 445 418, 535 382"
                stroke="var(--sb-accent)"
                strokeOpacity="0.14"
                strokeWidth="1"
                initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.1, ease: 'easeInOut' }}
              />

              {/* Book cover base */}
              <path
                d="M62 332 L272 356 L280 362 L288 356 L498 332 L512 344 L280 374 L48 344 Z"
                fill="var(--sb-surface-low)"
                stroke="var(--sb-outline)"
                strokeWidth="1.2"
              />

              {/* Layered page edges */}
              <path
                d="M68 324 C 140 308, 220 314, 280 342 C 340 314, 420 308, 492 324"
                stroke="var(--sb-on-surface-variant)"
                strokeOpacity="0.35"
                strokeWidth="1"
              />
              <path
                d="M74 316 C 145 300, 222 306, 280 334 C 338 306, 415 300, 486 316"
                stroke="var(--sb-on-surface-variant)"
                strokeOpacity="0.25"
                strokeWidth="1"
              />

              {/* Left Page (Botanical Study) */}
              <path
                d="M84 96 C 154 78, 226 86, 280 118 L280 332 C 222 302, 146 296, 78 312 Z"
                fill="var(--sb-surface-container)"
                stroke="var(--sb-outline)"
                strokeWidth="1.3"
              />
              {/* Botanical stem & leaves */}
              <motion.path
                d="M182 268 C 180 226, 184 176, 198 134"
                stroke="var(--sb-accent)"
                strokeWidth="1.3"
                strokeLinecap="round"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.6, delay: 0.2, ease: 'easeInOut' }}
              />
              <motion.path
                d="M184 230 C 160 220, 144 202, 142 184 C 162 186, 178 204, 184 230 Z"
                fill="var(--sb-accent-container)"
                stroke="var(--sb-accent)"
                strokeWidth="1.1"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, delay: 0.35, ease: 'easeInOut' }}
              />
              <motion.path
                d="M186 202 C 210 190, 228 172, 232 152 C 212 156, 194 174, 186 202 Z"
                fill="var(--sb-accent-container)"
                stroke="var(--sb-accent)"
                strokeWidth="1.1"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, delay: 0.45, ease: 'easeInOut' }}
              />
              <motion.path
                d="M190 168 C 168 158, 156 142, 154 126 C 172 130, 184 146, 190 168 Z"
                fill="var(--sb-surface-container)"
                stroke="var(--sb-accent)"
                strokeOpacity="0.85"
                strokeWidth="1"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, delay: 0.55, ease: 'easeInOut' }}
              />
              <path
                d="M184 228 L154 196 M187 198 L220 164"
                stroke="var(--sb-accent)"
                strokeOpacity="0.55"
                strokeWidth="0.8"
              />
              <line
                x1="126"
                y1="286"
                x2="226"
                y2="286"
                stroke="var(--sb-on-surface-variant)"
                strokeOpacity="0.35"
                strokeWidth="1"
              />

              {/* Right Page (Annotated Text + Highlighted Passage + [1] Citation) */}
              <path
                d="M280 118 C 334 86, 406 78, 476 96 L482 312 C 414 296, 338 302, 280 332 Z"
                fill="var(--sb-surface-container)"
                stroke="var(--sb-outline)"
                strokeWidth="1.3"
              />
              <line
                x1="280"
                y1="118"
                x2="280"
                y2="332"
                stroke="var(--sb-surface)"
                strokeWidth="2"
              />

              {/* Upper right page lines */}
              <line
                x1="312"
                y1="136"
                x2="416"
                y2="128"
                stroke="var(--sb-on-surface)"
                strokeOpacity="0.72"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="312"
                y1="158"
                x2="446"
                y2="148"
                stroke="var(--sb-on-surface-variant)"
                strokeOpacity="0.38"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <line
                x1="312"
                y1="176"
                x2="438"
                y2="166"
                stroke="var(--sb-on-surface-variant)"
                strokeOpacity="0.38"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              {/* Highlighted sage passage + [1] badge */}
              <motion.g
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.55, ease: 'easeInOut' }}
              >
                <rect
                  x="306"
                  y="192"
                  width="144"
                  height="44"
                  rx="4"
                  fill="var(--sb-accent-container)"
                  stroke="var(--sb-accent)"
                  strokeOpacity="0.5"
                  strokeWidth="1"
                />
                <line
                  x1="316"
                  y1="208"
                  x2="436"
                  y2="202"
                  stroke="var(--sb-on-accent-container)"
                  strokeOpacity="0.92"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <line
                  x1="316"
                  y1="224"
                  x2="404"
                  y2="220"
                  stroke="var(--sb-accent)"
                  strokeOpacity="0.95"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <rect
                  x="414"
                  y="213"
                  width="24"
                  height="16"
                  rx="3"
                  fill="var(--sb-surface)"
                  stroke="var(--sb-accent)"
                  strokeWidth="1"
                />
                <text
                  x="426"
                  y="224"
                  textAnchor="middle"
                  fill="var(--sb-accent)"
                  fontFamily="Red Hat Mono, monospace"
                  fontSize="9"
                  fontWeight="500"
                >
                  [1]
                </text>
              </motion.g>

              {/* Lower right page lines */}
              <line
                x1="312"
                y1="258"
                x2="442"
                y2="250"
                stroke="var(--sb-on-surface-variant)"
                strokeOpacity="0.38"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <line
                x1="312"
                y1="276"
                x2="420"
                y2="269"
                stroke="var(--sb-on-surface-variant)"
                strokeOpacity="0.3"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
