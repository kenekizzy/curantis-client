import { ChatList } from "@/features/chat/components/chat-list";

export default function ChatListPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Messages
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Communicate directly with your confirmed caregivers in real time.
        </p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-4 shadow-2xs sm:p-6">
        <ChatList />
      </div>
    </div>
  );
}
