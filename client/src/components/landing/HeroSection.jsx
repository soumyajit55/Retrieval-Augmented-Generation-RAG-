import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';
import ChatDemo from './ChatDemo';

export default function HeroSection() {
  const prefersReducedMotion = useReducedMotion();

  const handleHowItWorks = (event) => {
    event.preventDefault();
    document.getElementById('how-it-works')?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section className="relative overflow-hidden border-b border-outline-variant bg-surface">
      {/* Subtle SVG grain texture (desktop/tablet only for crisp mobile scrolling) */}
      <svg
        className="pointer-events-none hidden md:block absolute inset-0 z-10 w-full h-full opacity-[0.025]"
        aria-hidden="true"
      >
        <filter id="editorial-grain-hero">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#editorial-grain-hero)" />
      </svg>

      {/* Engraved Open-Book Page Contour Line Artwork */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          className="absolute right-[-10%] sm:right-[-6%] top-[-4%] w-[640px] h-[560px] sm:w-[820px] sm:h-[700px] lg:w-[980px] lg:h-[800px]"
          style={{ opacity: 'var(--sb-contour-opacity-scale)' }}
          viewBox="0 0 900 720"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <mask id="pageMask">
              <rect width="900" height="720" fill="url(#maskGrad)" />
            </mask>
            <radialGradient id="maskGrad" cx="62%" cy="48%" r="58%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="72%" stopColor="white" stopOpacity="0.68" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g mask="url(#pageMask)" stroke="var(--sb-accent)" strokeWidth="1.2">
            {/* Flowing curved open-book page contours (improved visibility) */}
            <path d="M220 680 C 310 510, 410 380, 520 290 C 630 200, 740 165, 880 155" strokeOpacity="0.34" />
            <path d="M250 690 C 345 520, 445 395, 555 308 C 665 220, 770 185, 895 178" strokeOpacity="0.38" />
            <path d="M282 700 C 380 532, 480 412, 590 326 C 698 242, 798 208, 910 202" strokeOpacity="0.44" />
            <path d="M316 710 C 415 545, 515 430, 624 345 C 730 264, 825 232, 920 228" strokeOpacity="0.38" />
            <path d="M350 720 C 450 560, 550 448, 656 366 C 760 288, 850 258, 930 255" strokeOpacity="0.34" />
            <path d="M386 730 C 486 575, 584 468, 688 388 C 788 312, 872 284, 940 282" strokeOpacity="0.28" />
            <path d="M422 740 C 520 590, 616 488, 718 410 C 815 336, 892 310, 950 308" strokeOpacity="0.22" />
            {/* Spine / opposing page arcs */}
            <path d="M180 650 C 260 470, 345 335, 445 235 C 545 135, 650 85, 790 65" strokeOpacity="0.26" />
            <path d="M150 620 C 225 445, 305 310, 400 210 C 495 110, 595 62, 730 42" strokeOpacity="0.21" />
            <path d="M122 590 C 192 420, 268 286, 358 186 C 448 88, 545 42, 675 24" strokeOpacity="0.16" />
          </g>
        </svg>
      </div>

      <div className="container-editorial relative z-20 px-5 md:px-6 py-12 md:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column (6 columns) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col items-start gap-6"
          >
            <span className="font-label text-[12px] font-medium uppercase tracking-widest text-accent">
              AI study assistant
            </span>

            <h1 className="font-display font-medium hero-display-fluid text-on-surface">
              <span className="block lg:whitespace-nowrap">Ask your notes.</span>
              <span className="block font-editorial italic font-normal hero-editorial-fluid text-accent mt-1 lg:whitespace-nowrap">
                See the source.
              </span>
            </h1>

            <p className="font-body text-[17px] sm:text-[18px] leading-[28px] text-on-surface-variant max-w-[50ch] text-pretty">
              Upload your study material and ask a question in plain language. Read the answer
              alongside the passage it came from.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <motion.div
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.15 }}
              >
                <Link
                  to="/chat"
                  className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[8px] bg-primary text-on-primary font-label text-[14px] font-medium transition-colors duration-150 hover:bg-on-accent-container hover:text-on-accent"
                >
                  <span>Open Chatbot</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </motion.div>

              <motion.div
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.15 }}
              >
                <a
                  href="#how-it-works"
                  onClick={handleHowItWorks}
                  className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[8px] border border-outline bg-surface-container-low text-on-surface font-label text-[14px] font-medium transition-colors duration-150 hover:bg-surface-container hover:border-on-surface-variant/40"
                >
                  <span>How it works</span>
                  <ArrowDown className="w-4 h-4 text-on-surface-variant transition-transform duration-150 group-hover:translate-y-0.5" aria-hidden="true" />
                </a>
              </motion.div>
            </div>

            <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
              Supports PDF, DOCX, TXT, PNG and JPG.
            </p>
          </motion.div>

          {/* Right Column (6 columns): Product Demonstration */}
          <div className="lg:col-span-6 relative">
            <div
              className="pointer-events-none absolute -inset-10 hero-atmosphere rounded-full"
              aria-hidden="true"
            />
            <ChatDemo />
          </div>
        </div>
      </div>
    </section>
  );
}
