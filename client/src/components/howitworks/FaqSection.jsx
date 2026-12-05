import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    id: 'formats',
    question: 'Which file formats are supported?',
    answer:
      'Second Brain supports PDF, DOCX, TXT, PNG, JPG, and JPEG files, up to 20 MB per file.',
  },
  {
    id: 'multi-docs',
    question: 'Can I upload multiple documents together?',
    answer:
      'Yes. You can attach several study materials in a single Chatbot conversation and ask questions that draw across all of them.',
  },
  {
    id: 'ocr-notes',
    question: 'Can Second Brain read photographed notes?',
    answer:
      'Yes. Second Brain extracts text from PNG, JPG, and JPEG images—including photographed lecture slides and handwritten notes—so you can ask questions about them.',
  },
  {
    id: 'verify-answer',
    question: 'How can I verify an AI-generated answer?',
    answer:
      'Select any numbered citation (such as [1] or [2]) to inspect the original document name and supporting excerpt. Because AI can make mistakes, always verify important answers against your original sources.',
  },
  {
    id: 'reupload',
    question: 'Do I need to upload my documents again?',
    answer:
      'No. Uploaded files remain attached to their saved conversation, so you can revisit them anytime without re-uploading.',
  },
  {
    id: 'continue-chats',
    question: 'Where can I continue my previous conversations?',
    answer:
      'Open My Library to find saved conversations and continue chatting with the same materials. New conversations always start in Chatbot.',
  },
];

export default function FaqSection() {
  const [openId, setOpenId] = useState('formats');
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="border-b border-outline-variant bg-surface">
      <div className="container-editorial px-5 md:px-6 py-12 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.34, ease: 'easeInOut' }}
            className="lg:col-span-4"
          >
            <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] tracking-[-0.02em] font-medium text-on-surface text-balance">
              Frequently asked questions
            </h2>
          </motion.div>

          <div className="lg:col-span-8 divide-y divide-outline border-t border-b border-outline">
            {FAQS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full min-h-[56px] py-4 flex items-center justify-between gap-4 text-left cursor-pointer rounded-[4px]"
                  >
                    <span className="font-title text-[16px] leading-[24px] font-medium text-on-surface">
                      {item.question}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2, ease: 'easeInOut' }}
                      className={`inline-flex shrink-0 ${
                        isOpen ? 'text-accent' : 'text-on-surface-variant'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 font-body text-[14px] sm:text-[15px] leading-[24px] text-on-surface-variant max-w-prose">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
