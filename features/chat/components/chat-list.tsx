"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useGetConversationsQuery } from "@/store/api/endpoints/chat.endpoints";
import { setConversations, selectConversations } from "@/store/slices/chat.slice";
import { Skeleton } from "@/components/ui/skeleton";

export function ChatList() {
  const dispatch = useAppDispatch();
  const conversations = useAppSelector(selectConversations);
  const { data, isLoading } = useGetConversationsQuery();

  useEffect(() => {
    if (data) dispatch(setConversations(data));
  }, [data, dispatch]);

  if (isLoading) return <Skeleton className="h-32 rounded-card" />;

  if (!conversations.length) {
    return (
      <p className="text-xs text-muted-foreground">No conversations yet.</p>
    );
  }

  return (
    <div className="space-y-1">
      {conversations.map((conv) => (
        <Link
          key={conv.id}
          href={`/chat/${conv.id}`}
          className="flex items-center justify-between rounded-md p-2 hover:bg-muted"
        >
          <div>
            <p className="text-xs font-medium">{conv.workerName}</p>
            <p className="text-[11px] text-muted-foreground">
              {conv.lastMessagePreview}
            </p>
          </div>
          {conv.unreadCount > 0 ? (
            <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] text-white">
              {conv.unreadCount}
            </span>
          ) : null}
        </Link>
      ))}
    </div>
  );
}
