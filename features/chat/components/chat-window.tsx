"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useSocket } from "@/providers/socket-provider";
import { useGetMessagesQuery } from "@/store/api/endpoints/chat.endpoints";
import {
  setActiveConversation,
  setMessages,
  messageSentOptimistic,
  messageAcked,
  selectMessages,
  selectTyping,
  type ChatMessage,
} from "@/store/slices/chat.slice";
import { selectCurrentUser } from "@/store/slices/auth.slice";
import { MessageBubble } from "./message-bubble";
import { TypingIndicator } from "./typing-indicator";
import { ChatInput } from "./chat-input";
import { useSendFile } from "../hooks/use-send-file";

export function ChatWindow({ conversationId }: { conversationId: string }) {
  const dispatch = useAppDispatch();
  const socket = useSocket();
  const messages = useAppSelector(selectMessages(conversationId));
  const typing = useAppSelector(selectTyping(conversationId));
  const user = useAppSelector(selectCurrentUser);
  const { data } = useGetMessagesQuery(conversationId);
  const sendFile = useSendFile(conversationId);

  useEffect(() => {
    dispatch(setActiveConversation(conversationId));
    socket?.emit("chat:join", { conversationId });

    return () => {
      socket?.emit("chat:leave", { conversationId });
      dispatch(setActiveConversation(null));
    };
  }, [conversationId, socket, dispatch]);

  useEffect(() => {
    if (data) dispatch(setMessages({ conversationId, messages: data }));
  }, [data, conversationId, dispatch]);

  const sendMessage = useCallback(
    (text: string) => {
      if (!user) return;
      const tempId = `temp-${crypto.randomUUID()}`;
      const optimistic: ChatMessage = {
        id: tempId,
        conversationId,
        senderId: user.id,
        text,
        fileUrl: null,
        fileType: null,
        createdAt: new Date().toISOString(),
      };

      dispatch(messageSentOptimistic(optimistic));
      socket?.emit("chat:send", { conversationId, text });
      socket?.once(
        "chat:message:ack",
        ({ messageId, sentAt }: { messageId: string; sentAt: string }) => {
          dispatch(
            messageAcked({
              tempId,
              confirmed: { ...optimistic, id: messageId, createdAt: sentAt },
            }),
          );
        },
      );
    },
    [conversationId, socket, dispatch, user],
  );

  const handleTyping = useCallback(() => {
    socket?.emit("chat:typing", { conversationId });
  }, [socket, conversationId]);

  const typingUserIds = Object.entries(typing)
    .filter(([, isTyping]) => isTyping)
    .map(([id]) => id);

  return (
    <div className="flex h-[500px] flex-col rounded-card border border-border">
      <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwn={message.senderId === user?.id}
          />
        ))}
        <TypingIndicator visible={typingUserIds.length > 0} />
      </div>

      <ChatInput onSend={sendMessage} onTyping={handleTyping} onAttach={sendFile} />
    </div>
  );
}
