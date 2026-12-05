import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { SearchX } from 'lucide-react';

/**
 * Editorial empty state for an empty Library or zero search/filter results.
 */
export default function LibraryEmptyState({
  variant = 'empty', // 'empty' | 'filtered'
  onResetFilters,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (variant === 'filtered') {
    return (
      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-center py-8"
      >
        <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-[14px] border border-outline bg-surface-container-low p-8 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-outline bg-surface-container text-accent">
            <SearchX className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="font-headline text-[20px] font-medium text-on-surface">
              No matching files found
            </h2>
            <p className="font-body text-[14px] text-on-surface-variant">
              Adjust your search query or clear your active file filters to see all materials.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-outline bg-surface-container px-4 py-2 font-label text-[13.5px] font-medium text-on-surface transition-colors duration-150 hover:bg-surface-container-high cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.26, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-1 items-center justify-center py-10"
    >
      <div className="flex w-full max-w-md flex-col items-center gap-6 rounded-[18px] border border-outline bg-surface-container-low p-9 text-center sm:p-10">
        {/* Custom Editorial Folder SVG with layered sheets, bookmark & contour lines */}
        <svg
          className="h-36 w-44"
          viewBox="0 0 220 170"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 138 C 60 118, 150 148, 208 116"
            stroke="var(--sb-accent)"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
          <path
            d="M16 152 C 70 132, 160 158, 204 132"
            stroke="var(--sb-accent)"
            strokeOpacity="0.12"
            strokeWidth="1"
          />
          <path
            d="M36 44 C36 39.5817 39.5817 36 44 36 H84 L96 48 H176 C180.418 48 184 51.5817 184 56 V128 C184 132.418 180.418 136 176 136 H44 C39.5817 136 36 132.418 36 128 V44 Z"
            fill="var(--sb-surface-low)"
            stroke="var(--sb-outline)"
            strokeWidth="1.3"
          />
          <rect
            x="52"
            y="28"
            width="96"
            height="84"
            rx="4"
            fill="var(--sb-surface-container)"
            stroke="var(--sb-outline)"
            strokeWidth="1.2"
          />
          <rect
            x="64"
            y="20"
            width="98"
            height="86"
            rx="4"
            fill="var(--sb-surface-container)"
            stroke="var(--sb-on-surface)"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          <line
            x1="78"
            y1="38"
            x2="128"
            y2="38"
            stroke="var(--sb-on-surface)"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="78"
            y1="50"
            x2="144"
            y2="50"
            stroke="var(--sb-on-surface-variant)"
            strokeOpacity="0.4"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <line
            x1="78"
            y1="60"
            x2="136"
            y2="60"
            stroke="var(--sb-on-surface-variant)"
            strokeOpacity="0.4"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M138 20 H150 V46 L144 41 L138 46 V20 Z"
            fill="var(--sb-accent-container)"
            stroke="var(--sb-accent)"
            strokeWidth="1.2"
          />
          <path
            d="M30 74 C30 69.5817 33.5817 66 38 66 H182 C186.418 66 190 69.5817 190 74 L184 130 C183.5 133.5 180 136 176 136 H44 C40 136 36.5 133.5 36 130 L30 74 Z"
            fill="var(--sb-surface-container)"
            stroke="var(--sb-accent)"
            strokeOpacity="0.45"
            strokeWidth="1.3"
          />
          <line
            x1="88"
            y1="100"
            x2="132"
            y2="100"
            stroke="var(--sb-accent)"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>

        <div className="flex flex-col gap-2">
          <h2 className="font-headline text-[24px] leading-[1.25] font-medium text-on-surface">
            Your library starts{' '}
            <span className="font-editorial italic font-normal text-accent">here.</span>
          </h2>
          <p className="font-body text-[14.5px] leading-relaxed text-on-surface-variant">
            Upload study materials in Chatbot. Your files and conversations will appear here.
          </p>
        </div>

        <Link
          to="/chat"
          className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[8px] bg-primary px-5 py-2.5 font-label text-[14px] font-medium text-on-primary transition-colors duration-150 hover:bg-on-accent-container"
        >
          <span>Open Chatbot</span>
          <span className="transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    </motion.section>
  );
}
