import { BookOpen, FileText, GitCompare, HelpCircle, Lightbulb } from 'lucide-react';

const PROMPT_SUGGESTIONS = [
  {
    label: 'Summarise my notes',
    prompt: 'Summarise the key concepts from my uploaded notes.',
    icon: FileText,
  },
  {
    label: 'Explain a concept',
    prompt: 'Explain this concept step by step with a simple real-life example.',
    icon: Lightbulb,
  },
  {
    label: 'Compare documents',
    prompt: 'Compare the main arguments and differences across my attached documents.',
    icon: GitCompare,
  },
  {
    label: 'Help me revise',
    prompt: 'Help me revise the most important definitions and formulas for my exam.',
    icon: BookOpen,
  },
  {
    label: 'Generate practice questions',
    prompt: 'Generate five practice questions with concise answers based on these materials.',
    icon: HelpCircle,
  },
];

/**
 * Interactive starter chips on the Welcome screen populating the composer cleanly.
 */
export default function SuggestedPrompts({ onSelectPrompt }) {
  return (
    <div className="flex max-w-2xl flex-wrap items-center justify-center gap-2.5">
      {PROMPT_SUGGESTIONS.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => onSelectPrompt?.(item.prompt)}
            className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-outline bg-surface-container-low px-3.5 py-1.5 font-label text-[12.5px] font-medium text-on-surface-variant transition-colors duration-120 hover:bg-surface-container hover:text-on-surface cursor-pointer"
          >
            <Icon className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
