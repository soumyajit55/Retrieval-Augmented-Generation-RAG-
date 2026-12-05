import { LayoutGroup } from 'framer-motion';

/**
 * Shared Chatbot shell combining sidebar navigation and fluid workspace main frame.
 */
export default function ChatLayout({ sidebar, children }) {
  return (
    <LayoutGroup>
      <div className="flex h-[calc(100dvh-72px)] min-h-[540px] w-full overflow-hidden bg-surface text-on-surface">
        {sidebar}
        <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
          {children}
        </main>
      </div>
    </LayoutGroup>
  );
}
