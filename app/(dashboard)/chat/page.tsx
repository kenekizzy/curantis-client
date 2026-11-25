import { ChatList } from "@/features/chat/components/chat-list";

export default function ChatListPage() {
  return (
    <div className="p-6">
      <h1 className="mb-3 text-xl font-semibold">Messages</h1>
      <ChatList />
    </div>
  );
}
