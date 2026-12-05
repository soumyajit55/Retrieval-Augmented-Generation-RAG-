import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Check,
  FileText,
  History,
  Image as ImageIcon,
  MessageSquare,
  Paperclip,
} from 'lucide-react';

const STEPS = [
  {
    id: 1,
    number: '01',
    badge: 'STEP 01',
    headerTitle: 'Chatbot · Attach material',
    mobileHeaderTitle: 'STEP 01 · ATTACH MATERIAL',
    title: 'Attach your material',
    description: 'Start in Chatbot and upload several study files together.',
    icon: Paperclip,
  },
  {
    id: 2,
    number: '02',
    badge: 'STEP 02',
    headerTitle: 'Chatbot · Ask a question',
    mobileHeaderTitle: 'STEP 02 · ASK A QUESTION',
    title: 'Ask a question',
    description: 'Ask in natural language across multiple documents at once.',
    icon: MessageSquare,
  },
  {
    id: 3,
    number: '03',
    badge: 'STEP 03',
    headerTitle: 'Chatbot · Source verification',
    mobileHeaderTitle: 'STEP 03 · CHECK THE SOURCES',
    title: 'Check the sources',
    description: 'Click any numbered citation to verify the supporting excerpt.',
    icon: BookOpen,
  },
  {
    id: 4,
    number: '04',
    badge: 'STEP 04',
    headerTitle: 'My Library · Continue learning',
    mobileHeaderTitle: 'STEP 04 · CONTINUE LEARNING',
    title: 'Continue learning',
    description: 'Resume saved conversations anytime inside My Library.',
    icon: History,
  },
];

const CITATIONS = {
  1: {
    id: 1,
    badge: '[1]',
    doc: 'Plant Biology.pdf',
    prefix: '“Stomata are microscopic pores on the leaf epidermis that ',
    highlight: 'regulate the exchange of carbon dioxide and water vapour',
    suffix: ' with the atmosphere.”',
  },
  2: {
    id: 2,
    badge: '[2]',
    doc: 'Lecture Notes.jpg',
    prefix: '“On hot, dry days, guard cells lose turgor and close the pore, which ',
    highlight: 'conserves water while temporarily limiting CO₂ uptake',
    suffix: ' for photosynthesis.”',
  },
};

export default function WalkthroughSection() {
  const [activeStep, setActiveStep] = useState(3);
  const [activeCitation, setActiveCitation] = useState(1);
  const prefersReducedMotion = useReducedMotion();

  const currentStep = STEPS.find((step) => step.id === activeStep) || STEPS[2];
  const citation = CITATIONS[activeCitation];

  return (
    <section
      id="walkthrough"
      className="border-b border-outline-variant bg-surface scroll-mt-[72px]"
    >
      <div className="container-editorial px-5 md:px-6 py-12 md:py-24">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.36, ease: 'easeInOut' }}
          className="mb-8 lg:mb-12 max-w-2xl"
        >
          <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] tracking-[-0.02em] font-medium text-on-surface text-balance">
            Follow one question.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Mobile Horizontal 4-Step Pills (< lg) */}
          <div className="lg:hidden grid grid-cols-4 gap-2" role="tablist" aria-label="Walkthrough steps">
            {STEPS.map((step) => {
              const isSelected = activeStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveStep(step.id)}
                  className={`relative min-h-[44px] rounded-[8px] border font-editorial italic text-[15px] transition-colors duration-150 cursor-pointer overflow-hidden ${
                    isSelected
                      ? 'border-accent text-accent'
                      : 'border-outline bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="walkthrough-mobile-pill"
                      transition={{ duration: 0.24, ease: 'easeInOut' }}
                      className="absolute inset-0 bg-accent-container"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{step.number}</span>
                </button>
              );
            })}
          </div>

          {/* Desktop Vertical Selectable Steps (lg+) */}
          <div className="hidden lg:block lg:col-span-5 relative">
            <div
              className="relative pl-6 border-l border-outline flex flex-col gap-2"
              role="tablist"
              aria-label="Product walkthrough steps"
            >
              {STEPS.map((step) => {
                const Icon = step.icon;
                const isSelected = activeStep === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveStep(step.id)}
                    className={`group relative w-full min-h-[64px] p-4 rounded-[12px] border text-left transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-outline bg-surface-container-low'
                        : 'border-transparent hover:bg-surface-container-low/65'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="walkthrough-step-bar"
                        transition={{ duration: 0.26, ease: 'easeInOut' }}
                        className="absolute -left-[25px] top-3 bottom-3 w-0.5 bg-accent rounded-full"
                        aria-hidden="true"
                      />
                    )}

                    <div className="flex items-start gap-3.5">
                      <Icon
                        className={`w-4 h-4 mt-1 shrink-0 transition-colors duration-150 ${
                          isSelected ? 'text-accent' : 'text-on-surface-variant group-hover:text-on-surface'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="font-editorial italic text-[18px] leading-[24px] text-accent">
                            {step.number}
                          </span>
                          <span className="font-title text-[16px] leading-[24px] font-medium text-on-surface">
                            {step.title}
                          </span>
                        </div>
                        <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Interactive Product Demonstration Panel */}
          <div className="lg:col-span-7">
            <article className="rounded-[18px] border border-outline bg-surface-container preview-shadow overflow-hidden">
              {/* Panel Header */}
              <header className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-outline bg-surface-container-low flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="hidden sm:inline-block font-mono text-[12px] font-medium text-accent bg-accent-container px-2 py-0.5 rounded-[6px] shrink-0">
                    {currentStep.badge}
                  </span>
                  <span className="sm:hidden font-mono text-[12px] font-medium text-accent truncate">
                    {currentStep.mobileHeaderTitle}
                  </span>
                  <span className="hidden sm:inline font-label text-[14px] font-medium text-on-surface truncate">
                    {currentStep.headerTitle}
                  </span>
                </div>
                <span className="font-label text-[12px] font-medium text-on-surface-variant border border-outline px-2.5 py-0.5 rounded-[6px] shrink-0">
                  Sample
                </span>
              </header>

              {/* Animated Step Content */}
              <AnimatePresence mode="wait" initial={false}>
                {activeStep === 1 && (
                  <motion.div
                    key="step-1"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: 'easeInOut' }}
                    className="p-5 sm:p-6 flex flex-col gap-4 sm:gap-5"
                  >
                    <p className="font-body text-[14px] sm:text-[15px] leading-[24px] text-on-surface-variant">
                      Start in <strong className="font-medium text-on-surface">Chatbot</strong> and
                      attach your study materials together:
                    </p>

                    <div className="flex flex-col gap-3">
                      <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay: 0.05, ease: 'easeInOut' }}
                        className="flex items-center justify-between gap-4 p-4 rounded-[12px] border border-outline bg-surface-container-low"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
                          <div className="flex flex-col min-w-0">
                            <span className="font-title text-[16px] font-medium text-on-surface break-words">
                              Plant Biology.pdf
                            </span>
                            <span className="font-body text-[13px] text-on-surface-variant">
                              2.4 MB · 18 pages
                            </span>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1.5 font-label text-[12px] font-medium text-accent bg-accent-container px-2.5 py-1 rounded-[6px] shrink-0">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Attached
                        </span>
                      </motion.div>

                      <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay: 0.12, ease: 'easeInOut' }}
                        className="flex items-center justify-between gap-4 p-4 rounded-[12px] border border-outline bg-surface-container-low"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ImageIcon className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
                          <div className="flex flex-col min-w-0">
                            <span className="font-title text-[16px] font-medium text-on-surface break-words">
                              Lecture Notes.jpg
                            </span>
                            <span className="font-body text-[13px] text-on-surface-variant">
                              1.1 MB · Photographed notes
                            </span>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1.5 font-label text-[12px] font-medium text-accent bg-accent-container px-2.5 py-1 rounded-[6px] shrink-0">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Attached
                        </span>
                      </motion.div>
                    </div>
                  </motion.div>
                )}

                {activeStep === 2 && (
                  <motion.div
                    key="step-2"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: 'easeInOut' }}
                    className="p-5 sm:p-6 flex flex-col gap-4 sm:gap-5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12px] font-medium text-on-surface-variant border border-outline px-2.5 py-1 rounded-[6px] bg-surface-container-low">
                        Plant Biology.pdf
                      </span>
                      <span className="font-mono text-[12px] font-medium text-on-surface-variant border border-outline px-2.5 py-1 rounded-[6px] bg-surface-container-low">
                        Lecture Notes.jpg
                      </span>
                    </div>

                    <div className="rounded-[12px] border border-outline bg-surface-container-low p-5 flex flex-col gap-2">
                      <span className="font-label text-[12px] font-medium uppercase tracking-wider text-on-surface-variant">
                        Your question
                      </span>
                      <p className="font-title text-[18px] sm:text-[20px] leading-[28px] font-medium text-on-surface">
                        Why do plants close their stomata on hot, dry days?
                      </p>
                    </div>

                    <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
                      Ask in plain language. Second Brain searches across all attached files to
                      connect textbook definitions with your lecture notes.
                    </p>
                  </motion.div>
                )}

                {activeStep === 3 && (
                  <motion.div
                    key="step-3"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: 'easeInOut' }}
                    className="p-5 sm:p-6 flex flex-col gap-4 sm:gap-5"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-[12px] font-medium uppercase tracking-wider text-on-surface-variant">
                        Question
                      </span>
                      <p className="font-title text-[16px] leading-[24px] font-medium text-on-surface">
                        Why do plants close their stomata on hot, dry days?
                      </p>
                    </div>

                    <div className="border-t border-outline" />

                    <div className="flex flex-col gap-2.5">
                      <span className="font-label text-[12px] font-medium uppercase tracking-wider text-accent">
                        Second Brain
                      </span>
                      <div className="font-body text-[14px] sm:text-[15px] leading-[24px] text-on-surface flex flex-col gap-2.5">
                        <p>
                          Stomata are tiny pores that let carbon dioxide in and water vapour out.
                          <button
                            type="button"
                            onClick={() => setActiveCitation(1)}
                            aria-pressed={activeCitation === 1}
                            className={`inline-flex items-center justify-center font-mono text-[12px] font-medium px-1.5 py-0.5 rounded-[6px] ml-1.5 cursor-pointer transition-all duration-150 ${
                              activeCitation === 1
                                ? 'text-accent bg-accent-container border border-accent'
                                : 'text-on-surface-variant bg-surface-container-low border border-outline hover:border-accent hover:text-accent'
                            }`}
                          >
                            [1]
                          </button>
                        </p>
                        <p>
                          Closing them helps a plant conserve water in dry air, though it also
                          limits carbon dioxide uptake.
                          <button
                            type="button"
                            onClick={() => setActiveCitation(2)}
                            aria-pressed={activeCitation === 2}
                            className={`inline-flex items-center justify-center font-mono text-[12px] font-medium px-1.5 py-0.5 rounded-[6px] ml-1.5 cursor-pointer transition-all duration-150 ${
                              activeCitation === 2
                                ? 'text-accent bg-accent-container border border-accent'
                                : 'text-on-surface-variant bg-surface-container-low border border-outline hover:border-accent hover:text-accent'
                            }`}
                          >
                            [2]
                          </button>
                        </p>
                      </div>
                    </div>

                    {/* Interactive Source Excerpt Card */}
                    <div className="rounded-[8px] border border-outline bg-surface-container-low overflow-hidden">
                      <div className="px-4 py-2.5 border-b border-outline flex items-center justify-between gap-2 bg-surface/60">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-[12px] font-medium text-accent shrink-0">
                            {citation.badge}
                          </span>
                          <span className="font-label text-[12px] font-medium text-on-surface break-words">
                            {citation.doc}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {[1, 2].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setActiveCitation(num)}
                              aria-pressed={activeCitation === num}
                              className={`px-2 py-1 rounded-[6px] font-mono text-[12px] font-medium transition-colors duration-150 cursor-pointer ${
                                activeCitation === num
                                  ? 'text-accent bg-accent-container'
                                  : 'text-on-surface-variant hover:text-on-surface'
                              }`}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                      </div>

                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={citation.id}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease: 'easeInOut' }}
                          className="p-4 flex flex-col gap-1.5"
                        >
                          <span className="font-label text-[12px] font-medium text-on-surface-variant">
                            Source excerpt
                          </span>
                          <blockquote className="font-body text-[13px] leading-[20px] text-on-surface-variant m-0">
                            {citation.prefix}
                            <mark className="bg-accent-container text-on-accent-container px-1.5 py-0.5 rounded-[4px] font-medium">
                              {citation.highlight}
                            </mark>
                            {citation.suffix}
                          </blockquote>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </motion.div>
                )}

                {activeStep === 4 && (
                  <motion.div
                    key="step-4"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: 'easeInOut' }}
                    className="p-5 sm:p-6 flex flex-col gap-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-[12px] font-medium uppercase tracking-wider text-on-surface-variant">
                        My Library · Saved conversation
                      </span>
                      <span className="font-label text-[12px] font-medium text-on-surface-variant">
                        Today
                      </span>
                    </div>

                    <div className="rounded-[12px] border border-outline bg-surface-container-low p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex flex-col gap-1 min-w-0">
                        <h3 className="font-title text-[16px] font-medium text-on-surface break-words">
                          Stomata regulation &amp; drought response
                        </h3>
                        <p className="font-body text-[13px] text-on-surface-variant">
                          Plant Biology.pdf · Lecture Notes.jpg
                        </p>
                      </div>
                      <Link
                        to="/library"
                        className="group inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-[8px] border border-outline bg-surface-container text-accent font-label text-[12px] font-medium hover:bg-surface-container-high transition-colors duration-150 shrink-0"
                      >
                        <span>Continue chat</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>

                    <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
                      Return to any saved conversation in My Library with its original materials
                      intact. New chats always begin in Chatbot.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
