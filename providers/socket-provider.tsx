"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { io, type Socket } from "socket.io-client";
import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";
import {
  messageReceived,
  typingStarted,
  typingStopped,
  presenceUpdated,
  type ChatMessage,
} from "@/store/slices/chat.slice";
import { notificationReceived } from "@/store/slices/notification.slice";
import { selectAccessToken } from "@/store/slices/auth.slice";

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const dispatch = useAppDispatch();
  const store = useAppStore();
  // Reactive on purpose: this drives *whether/when to (re)connect*, since
  // `useAuthSync` populates the token asynchronously after this provider
  // mounts — reading it once via `store.getState()` here would race and
  // could leave the socket permanently unconnected. Values read inside the
  // socket event callbacks below still use the imperative `getState()` form,
  // since those run outside the render path.
  const accessToken = useAppSelector(selectAccessToken);

  useEffect(() => {
    if (!accessToken) return;

    const s = io(`${process.env.NEXT_PUBLIC_WS_URL}/chat`, {
      auth: { token: accessToken },
      transports: ["websocket"],
    });

    s.on("chat:message", ({ message }: { message: ChatMessage }) => {
      dispatch(messageReceived(message));
      if (message.conversationId !== store.getState().chat.activeConversationId) {
        dispatch(
          notificationReceived({
            id: message.id,
            type: "CHAT_MESSAGE",
            title: "New message",
            body: message.text ?? "Sent an attachment",
            isRead: false,
            createdAt: message.createdAt,
          }),
        );
      }
    });

    s.on(
      "chat:typing",
      ({ userId, conversationId }: { userId: string; conversationId: string }) => {
        dispatch(typingStarted({ conversationId, userId }));
        setTimeout(() => dispatch(typingStopped({ conversationId, userId })), 3000);
      },
    );

    s.on(
      "chat:presence",
      ({
        userId,
        status,
      }: {
        userId: string;
        status: "online" | "offline" | "away";
      }) => {
        dispatch(presenceUpdated({ userId, status }));
      },
    );

    const heartbeat = setInterval(() => s.emit("chat:heartbeat"), 60_000);

    // Exposing the connected socket via context is the entire point of this
    // effect — there's no external-system update to derive this from later,
    // so the setState call is inherent to connecting, not to syncing.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSocket(s);

    return () => {
      clearInterval(heartbeat);
      s.disconnect();
    };
  }, [accessToken, dispatch, store]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
