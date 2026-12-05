import ConversationCard from './ConversationCard';

/**
 * Top "Continue studying" strip showing up to 3 recent conversation threads.
 */
export default function RecentConversations({
  conversations = [],
  searchQuery = '',
  onContinueConversation,
  onViewAllConversations,
}) {
  if (conversations.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="continue-studying-heading" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="continue-studying-heading"
          className="font-title text-[16px] font-medium text-on-surface"
        >
          Continue studying
        </h2>
        <button
          type="button"
          onClick={onViewAllConversations}
          className="font-label text-[12px] font-medium text-accent transition-colors duration-150 hover:text-on-surface cursor-pointer"
        >
          View all conversations →
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 items-stretch">
        {conversations.slice(0, 3).map((conversation, index) => (
          <ConversationCard
            key={conversation.id}
            conversation={conversation}
            searchQuery={searchQuery}
            index={index}
            onContinue={onContinueConversation}
          />
        ))}
      </div>
    </section>
  );
}
