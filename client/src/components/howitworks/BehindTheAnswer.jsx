import { motion, useReducedMotion } from 'framer-motion';

function ReadMaterialGraphic({ reducedMotion }) {
  return (
    <svg className="w-40 h-24" viewBox="0 0 160 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect
        x="16"
        y="16"
        width="38"
        height="52"
        rx="3"
        fill="var(--sb-surface-container)"
        stroke="var(--sb-outline)"
        strokeWidth="1.2"
      />
      <rect
        x="28"
        y="24"
        width="38"
        height="52"
        rx="3"
        fill="var(--sb-surface-container)"
        stroke="var(--sb-accent)"
        strokeOpacity="0.6"
        strokeWidth="1.2"
      />
      <motion.path
        d="M74 48 L96 48"
        stroke="var(--sb-accent)"
        strokeDasharray="3 3"
        strokeWidth="1.2"
        initial={reducedMotion ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.45, delay: 0.15, ease: 'easeInOut' }}
      />
      <path
        d="M92 44 L97 48 L92 52"
        stroke="var(--sb-accent)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="106" y1="30" x2="144" y2="30" stroke="var(--sb-on-surface)" strokeOpacity="0.72" strokeWidth="2" strokeLinecap="round" />
      <line x1="106" y1="42" x2="138" y2="42" stroke="var(--sb-accent)" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
      <line x1="106" y1="54" x2="144" y2="54" stroke="var(--sb-on-surface-variant)" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
      <line x1="106" y1="66" x2="132" y2="66" stroke="var(--sb-on-surface-variant)" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function FindRelevantGraphic({ reducedMotion }) {
  return (
    <svg className="w-40 h-24" viewBox="0 0 160 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect
        x="20"
        y="18"
        width="46"
        height="58"
        rx="3"
        fill="var(--sb-surface-container)"
        stroke="var(--sb-outline)"
        strokeWidth="1.2"
      />
      <rect
        x="94"
        y="18"
        width="46"
        height="58"
        rx="3"
        fill="var(--sb-surface-container)"
        stroke="var(--sb-outline)"
        strokeWidth="1.2"
      />
      <rect
        x="26"
        y="34"
        width="34"
        height="8"
        rx="2"
        fill="var(--sb-accent-container)"
        stroke="var(--sb-accent)"
        strokeOpacity="0.65"
        strokeWidth="0.9"
      />
      <rect
        x="100"
        y="46"
        width="34"
        height="8"
        rx="2"
        fill="var(--sb-accent-container)"
        stroke="var(--sb-accent)"
        strokeOpacity="0.65"
        strokeWidth="0.9"
      />
      <motion.g
        initial={reducedMotion ? false : { scale: 0.92, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.4, delay: 0.2, ease: 'easeInOut' }}
      >
        <circle
          cx="80"
          cy="44"
          r="16"
          fill="var(--sb-surface)"
          fillOpacity="0.88"
          stroke="var(--sb-accent)"
          strokeWidth="1.4"
        />
        <line
          x1="92"
          y1="56"
          x2="104"
          y2="68"
          stroke="var(--sb-accent)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </motion.g>
    </svg>
  );
}

function GenerateAnswerGraphic({ reducedMotion }) {
  return (
    <svg className="w-40 h-24" viewBox="0 0 160 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect
        x="16"
        y="20"
        width="34"
        height="22"
        rx="3"
        fill="var(--sb-surface-container)"
        stroke="var(--sb-outline)"
        strokeWidth="1.1"
      />
      <rect
        x="16"
        y="52"
        width="34"
        height="22"
        rx="3"
        fill="var(--sb-surface-container)"
        stroke="var(--sb-outline)"
        strokeWidth="1.1"
      />
      <motion.path
        d="M50 31 C 68 31, 68 48, 82 48"
        stroke="var(--sb-accent)"
        strokeOpacity="0.75"
        strokeWidth="1.1"
        initial={reducedMotion ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.45, delay: 0.15, ease: 'easeInOut' }}
      />
      <motion.path
        d="M50 63 C 68 63, 68 48, 82 48"
        stroke="var(--sb-accent)"
        strokeOpacity="0.75"
        strokeWidth="1.1"
        initial={reducedMotion ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.45, delay: 0.22, ease: 'easeInOut' }}
      />
      <rect
        x="82"
        y="24"
        width="62"
        height="48"
        rx="4"
        fill="var(--sb-surface-container)"
        stroke="var(--sb-accent)"
        strokeOpacity="0.65"
        strokeWidth="1.2"
      />
      <line x1="92" y1="38" x2="132" y2="38" stroke="var(--sb-on-surface)" strokeOpacity="0.82" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="92" y1="50" x2="122" y2="50" stroke="var(--sb-on-surface-variant)" strokeOpacity="0.5" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="92" y="58" width="16" height="9" rx="2" fill="var(--sb-accent-container)" />
      <rect x="112" y="58" width="16" height="9" rx="2" fill="var(--sb-accent-container)" />
    </svg>
  );
}

const MECHANISM_STEPS = [
  {
    number: '01',
    title: 'Read your material',
    description:
      'Second Brain extracts text from your files, including images and photographed notes.',
    Graphic: ReadMaterialGraphic,
  },
  {
    number: '02',
    title: 'Find relevant information',
    description: 'Second Brain searches for passages related to the meaning of your question.',
    Graphic: FindRelevantGraphic,
  },
  {
    number: '03',
    title: 'Generate an answer with sources',
    description:
      'The AI uses the relevant passages to prepare an answer that you can verify against your material.',
    Graphic: GenerateAnswerGraphic,
  },
];

export default function BehindTheAnswer() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="border-b border-outline-variant bg-surface-container-low">
      <div className="container-editorial px-5 md:px-6 py-12 md:py-24">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.36, ease: 'easeInOut' }}
          className="mb-10 md:mb-12 max-w-2xl"
        >
          <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] tracking-[-0.02em] font-medium text-on-surface text-balance">
            How does Second Brain find the answer?
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {MECHANISM_STEPS.map(({ number, title, description, Graphic }, index) => (
            <motion.div
              key={number}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.36, delay: index * 0.09, ease: 'easeInOut' }}
              className="flex flex-col gap-5 border-t border-outline pt-6"
            >
              <div className="h-32 rounded-[8px] border border-outline-variant bg-surface flex items-center justify-center p-4">
                <Graphic reducedMotion={prefersReducedMotion} />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-baseline gap-3">
                  <span className="font-editorial italic text-[18px] leading-[24px] text-accent tabular-nums">
                    {number}
                  </span>
                  <h3 className="font-title text-[20px] leading-[28px] tracking-[-0.01em] font-medium text-on-surface">
                    {title}
                  </h3>
                </div>
                <p className="font-body text-[15px] leading-[24px] text-on-surface-variant text-pretty">
                  {description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.35, delay: 0.2, ease: 'easeInOut' }}
          className="mt-8 md:mt-10 md:text-center font-body text-[13px] leading-[20px] text-on-surface-variant"
        >
          This process is called Retrieval-Augmented Generation (RAG).
        </motion.p>
      </div>
    </section>
  );
}
