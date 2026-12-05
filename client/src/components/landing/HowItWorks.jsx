import { motion, useReducedMotion } from 'framer-motion';
import LibraryPreview from './LibraryPreview';

const STEPS = [
  {
    number: '01',
    title: 'Bring your material',
    description: 'Open Chatbot and attach a PDF, a document or a photo of your notes.',
  },
  {
    number: '02',
    title: 'Ask and check',
    description: 'Ask a question, then open a citation to read the supporting passage.',
  },
  {
    number: '03',
    title: 'Pick up where you left off',
    description: 'Find a saved conversation in My Library and continue with the same material.',
  },
];

export default function HowItWorks() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="how-it-works" className="border-b border-outline-variant bg-surface scroll-mt-[72px]">
      <div className="container-editorial px-5 md:px-6 py-16 md:py-24">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12 md:mb-16 max-w-2xl"
        >
          <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] tracking-[-0.02em] font-medium text-on-surface text-balance">
            From the first question to the next.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Side: Editorial 3-Step Numbered List */}
          <div className="lg:col-span-6">
            <ol className="flex flex-col">
              {STEPS.map((step, index) => (
                <motion.li
                  key={step.number}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.32,
                    delay: index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`border-t ${
                    index === STEPS.length - 1 ? 'border-b' : ''
                  } border-outline py-6 md:py-7 flex items-baseline gap-6`}
                >
                  <span className="font-editorial italic text-[18px] leading-[24px] text-accent shrink-0 tabular-nums">
                    {step.number}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-title text-[20px] leading-[28px] tracking-[-0.01em] font-medium text-on-surface">
                      {step.title}
                    </h3>
                    <p className="font-body text-[15px] leading-[24px] text-on-surface-variant max-w-prose text-pretty">
                      {step.description}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>

          {/* Right Side: My Library Preview */}
          <div className="lg:col-span-6">
            <LibraryPreview />
          </div>
        </div>
      </div>
    </section>
  );
}
