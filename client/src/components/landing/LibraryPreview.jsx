import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, FileText, Image as ImageIcon } from 'lucide-react';

const PREVIEW_CONVERSATIONS = [
  {
    id: 'page-faults',
    title: 'Page faults and virtual memory',
    file: 'Operating Systems.pdf',
    when: 'Today',
    icon: FileText,
  },
  {
    id: 'understanding-joins',
    title: 'Understanding joins',
    file: 'Database Notes.docx',
    when: 'Yesterday',
    icon: FileText,
  },
  {
    id: 'finite-automata',
    title: 'Finite automata',
    file: 'Lecture 04.png',
    when: 'Monday',
    icon: ImageIcon,
  },
];

export default function LibraryPreview() {
  const [selectedId, setSelectedId] = useState(PREVIEW_CONVERSATIONS[0].id);
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.article
      id="my-library"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.36, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-[12px] border border-outline bg-surface-container-low overflow-hidden scroll-mt-24"
    >
      <header className="px-5 sm:px-6 py-4 border-b border-outline flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
          <h3 className="font-title text-[16px] font-medium text-on-surface">My Library</h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-label text-[12px] font-medium text-on-surface-variant">
            Saved conversations
          </span>
          <span className="font-label text-[12px] font-medium text-accent border border-outline bg-surface-container px-2.5 py-0.5 rounded-[6px]">
            Example
          </span>
        </div>
      </header>

      {/* Saved Conversations List (Selection + Continue; no New Chat or Upload controls) */}
      <ul className="divide-y divide-outline-variant" role="listbox" aria-label="Saved study conversations">
        {PREVIEW_CONVERSATIONS.map((item) => {
          const Icon = item.icon;
          const isSelected = selectedId === item.id;
          return (
            <li key={item.id}>
              <div
                role="option"
                tabIndex={0}
                aria-selected={isSelected}
                onClick={() => setSelectedId(item.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setSelectedId(item.id);
                  }
                }}
                className={`w-full min-h-[68px] px-5 sm:px-6 py-4 text-left transition-colors duration-150 cursor-pointer flex items-start justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                  isSelected
                    ? 'bg-surface-container'
                    : 'bg-transparent hover:bg-surface-container/70'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 mt-1 shrink-0 transition-colors ${
                      isSelected ? 'text-accent' : 'text-on-surface-variant'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className="font-title text-[16px] font-medium text-on-surface leading-snug break-words">
                      {item.title}
                    </span>
                    <span className="font-body text-[13px] text-on-surface-variant break-words">
                      {item.file}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="font-label text-[12px] font-medium text-on-surface-variant">
                    {item.when}
                  </span>
                  {isSelected && (
                    <Link
                      to="/library"
                      onClick={(event) => event.stopPropagation()}
                      className="inline-flex items-center gap-1 font-label text-[12px] font-medium text-accent hover:text-on-surface whitespace-nowrap transition-colors"
                    >
                      <span>Continue chat</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <footer className="px-5 sm:px-6 py-3.5 border-t border-outline bg-surface-container flex items-center justify-between">
        <Link
          to="/library"
          className="group inline-flex items-center gap-2 min-h-[44px] font-label text-[14px] font-medium text-accent transition-colors duration-150 hover:text-on-surface rounded-[6px]"
        >
          <span>Open My Library</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </footer>
    </motion.article>
  );
}
