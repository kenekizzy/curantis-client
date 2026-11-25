"use client";

import { useParams } from "next/navigation";
import { ChatWindow } from "@/features/chat/components/chat-window";

export default function ChatWindowPage() {
  const { conversationId } = useParams<{ conversationId: string }>();

  return (
    <div className="p-6">
      <ChatWindow conversationId={conversationId} />
    </div>
  );
}
