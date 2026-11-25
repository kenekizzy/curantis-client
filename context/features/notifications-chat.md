# Client Phase 7 — Notifications & Chat

> Notification bell · Socket.io integration · Redux ChatSlice · Optimistic send/ack
> **Estimated time:** ~3 days · Depends on backend Phase 8's Socket.io gateway

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Notification Slice & Bell](#-step-1--notification-slice--bell)
- [Step 2 — Chat Slice](#-step-2--chat-slice)
- [Step 3 — Socket Provider](#-step-3--socket-provider)
- [Step 4 — Chat List & Window](#-step-4--chat-list--window)
- [Step 5 — File Attachments](#-step-5--file-attachments)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

This phase brings the client app's real-time layer to life: a notification bell reflecting booking and payment events from every prior phase, and the full chat feature letting clients message their booked caregiver. This is the third and final implementation of the same optimistic-send-then-ack Socket.io contract — already built with NgRx in the admin dashboard and Zustand in the worker app — here with Redux Toolkit's `createSlice`.

---

## 🔔 Step 1 — Notification Slice & Bell

```typescript
// store/slices/notification.slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationState {
  items: AppNotification[];
  unreadCount: number;
}

const initialState: NotificationState = { items: [], unreadCount: 0 };

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setNotifications: (state, action: PayloadAction<AppNotification[]>) => {
      state.items = action.payload;
      state.unreadCount = action.payload.filter((n) => !n.isRead).length;
    },
    notificationReceived: (state, action: PayloadAction<AppNotification>) => {
      state.items.unshift(action.payload);
      state.unreadCount += 1;
    },
    markAllRead: (state) => {
      state.items = state.items.map((n) => ({ ...n, isRead: true }));
      state.unreadCount = 0;
    },
  },
});

export const { setNotifications, notificationReceived, markAllRead } = notificationSlice.actions;
export default notificationSlice.reducer;

export const selectNotifications = (state: { notification: NotificationState }) => state.notification.items;
export const selectUnreadCount = (state: { notification: NotificationState }) => state.notification.unreadCount;
```

```typescript
// components/layout/notification-bell.tsx
'use client';

import { useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectNotifications, selectUnreadCount, markAllRead } from '@/store/slices/notification.slice';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const notifications = useAppSelector(selectNotifications);
  const unreadCount = useAppSelector(selectUnreadCount);
  const dispatch = useAppDispatch();

  return (
    <div className="relative">
      <button onClick={() => { setOpen(!open); if (!open) dispatch(markAllRead()); }} className="relative">
        🔔
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 rounded-full bg-red-500 px-1 text-[9px] text-white">{unreadCount}</span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-7 w-72 rounded-[--radius-card] border border-[--color-border-tertiary] bg-[--color-background-secondary] p-2 shadow-lg">
          {notifications.slice(0, 10).map((n) => (
            <div key={n.id} className="border-b border-[--color-border-tertiary] p-2 last:border-0">
              <p className="text-xs font-medium">{n.title}</p>
              <p className="text-[11px] text-[--color-text-secondary]">{n.body}</p>
            </div>
          ))}
          {!notifications.length && <p className="p-2 text-center text-xs text-[--color-text-secondary]">No notifications</p>}
        </div>
      )}
    </div>
  );
}
```

> ⚠️ **`notificationReceived` is dispatched directly from the socket event handler in Step 3, not derived from an RTK Query subscription.** Real-time push notifications are fundamentally different from the request/response data RTK Query manages — there's no "query" being made when a notification arrives unprompted over the socket. This is exactly the same reasoning as the admin dashboard's NgRx chat effects and the worker app's Zustand socket bridge: the Redux slice exists specifically to receive pushed events, while RTK Query handles everything that's fetched on request.

---

## 🗂️ Step 2 — Chat Slice

```typescript
// store/slices/chat.slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string | null;
  fileUrl: string | null;
  fileType: string | null;
  createdAt: string;
  status?: 'sending' | 'sent';
}

export interface Conversation {
  id: string;
  workerName: string;
  lastMessagePreview: string;
  unreadCount: number;
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Record<string, ChatMessage[]>;
  typing: Record<string, Record<string, boolean>>;
  presence: Record<string, 'online' | 'offline' | 'away'>;
}

const initialState: ChatState = {
  conversations: [],
  activeConversationId: null,
  messages: {},
  typing: {},
  presence: {},
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setConversations: (state, action: PayloadAction<Conversation[]>) => {
      state.conversations = action.payload;
    },
    setActiveConversation: (state, action: PayloadAction<string>) => {
      state.activeConversationId = action.payload;
    },
    setMessages: (state, action: PayloadAction<{ conversationId: string; messages: ChatMessage[] }>) => {
      state.messages[action.payload.conversationId] = action.payload.messages;
    },
    messageReceived: (state, action: PayloadAction<ChatMessage>) => {
      const { conversationId } = action.payload;
      if (!state.messages[conversationId]) state.messages[conversationId] = [];
      state.messages[conversationId].push(action.payload);
      if (state.activeConversationId !== conversationId) {
        const conv = state.conversations.find((c) => c.id === conversationId);
        if (conv) conv.unreadCount += 1;
      }
    },
    messageSentOptimistic: (state, action: PayloadAction<ChatMessage>) => {
      const { conversationId } = action.payload;
      if (!state.messages[conversationId]) state.messages[conversationId] = [];
      state.messages[conversationId].push({ ...action.payload, status: 'sending' });
    },
    messageAcked: (state, action: PayloadAction<{ tempId: string; confirmed: ChatMessage }>) => {
      for (const msgs of Object.values(state.messages)) {
        const idx = msgs.findIndex((m) => m.id === action.payload.tempId);
        if (idx !== -1) {
          msgs[idx] = { ...action.payload.confirmed, status: 'sent' };
          break;
        }
      }
    },
    typingStarted: (state, action: PayloadAction<{ conversationId: string; userId: string }>) => {
      const { conversationId, userId } = action.payload;
      if (!state.typing[conversationId]) state.typing[conversationId] = {};
      state.typing[conversationId][userId] = true;
    },
    typingStopped: (state, action: PayloadAction<{ conversationId: string; userId: string }>) => {
      const { conversationId, userId } = action.payload;
      if (state.typing[conversationId]) state.typing[conversationId][userId] = false;
    },
    presenceUpdated: (state, action: PayloadAction<{ userId: string; status: 'online' | 'offline' | 'away' }>) => {
      state.presence[action.payload.userId] = action.payload.status;
    },
  },
});

export const {
  setConversations, setActiveConversation, setMessages, messageReceived,
  messageSentOptimistic, messageAcked, typingStarted, typingStopped, presenceUpdated,
} = chatSlice.actions;
export default chatSlice.reducer;

export const selectMessages = (conversationId: string) => (state: { chat: ChatState }) => state.chat.messages[conversationId] ?? [];
export const selectTyping = (conversationId: string) => (state: { chat: ChatState }) => state.chat.typing[conversationId] ?? {};
```

> ⚠️ **This Redux Toolkit slice, built with Immer-powered mutating syntax inside `createSlice` reducers, achieves the exact same data shape and update logic as the NgRx reducer in the admin dashboard and the Zustand store in the worker app.** All three implementations handle: a per-conversation message array, an optimistic-send-then-replace-on-ack flow correlating by a temporary client-generated ID, a nested typing dictionary keyed by conversation then user, and a flat presence dictionary keyed by user. If you've built either of the other two, recognize this as the same problem solved a third time — Redux Toolkit's Immer integration is what makes the "mutating" syntax here (`state.messages[id].push(...)`) safe and idiomatic, unlike the explicit immutable spreads NgRx's plain reducers require.

---

## 🔌 Step 3 — Socket Provider

```typescript
// providers/socket-provider.tsx
'use client';

import { createContext, useContext, useEffect, useRef, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAppDispatch, useAppStore } from '@/store/hooks';
import { messageReceived, typingStarted, typingStopped, presenceUpdated } from '@/store/slices/chat.slice';
import { notificationReceived } from '@/store/slices/notification.slice';

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const socketRef = useRef<Socket | null>(null);
  const dispatch = useAppDispatch();
  const store = useAppStore();

  useEffect(() => {
    const accessToken = store.getState().auth.accessToken;
    if (!accessToken) return;

    const socket = io(`${process.env.NEXT_PUBLIC_WS_URL}/chat`, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });
    socketRef.current = socket;

    socket.on('chat:message', ({ message }) => {
      dispatch(messageReceived(message));
      if (message.conversationId !== store.getState().chat.activeConversationId) {
        dispatch(notificationReceived({
          id: message.id, type: 'CHAT_MESSAGE', title: 'New message',
          body: message.text ?? 'Sent an attachment', isRead: false, createdAt: message.createdAt,
        }));
      }
    });

    socket.on('chat:typing', ({ userId, conversationId }) => {
      dispatch(typingStarted({ conversationId, userId }));
      setTimeout(() => dispatch(typingStopped({ conversationId, userId })), 3000);
    });

    socket.on('chat:presence', ({ userId, status }) => {
      dispatch(presenceUpdated({ userId, status }));
    });

    const heartbeat = setInterval(() => socket.emit('chat:heartbeat'), 60_000);

    return () => {
      clearInterval(heartbeat);
      socket.disconnect();
    };
  }, [dispatch, store]);

  return <SocketContext.Provider value={socketRef.current}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);
```

> ⚠️ **`store.getState().auth.accessToken`, accessed via `useAppStore()`, not a `useSelector` hook, inside this `useEffect`.** This mirrors the exact same non-hook state-reading pattern required in the worker app's Zustand `getState()` calls and the Axios interceptor from Client Phase 1's RTK Query `prepareHeaders` — code running inside an effect callback or event handler, outside the direct render path, needs the imperative `getState()` escape hatch rather than the reactive hook form. Redux Toolkit's `useAppStore()` (built on React-Redux's `useStore`) is the Redux-flavored equivalent of Zustand's `.getState()`.

---

## 💬 Step 4 — Chat List & Window

```typescript
// app/(dashboard)/chat/page.tsx
'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setConversations } from '@/store/slices/chat.slice';
import { apiClient } from '@/lib/api-client';

export default function ChatListPage() {
  const dispatch = useAppDispatch();
  const conversations = useAppSelector((s) => s.chat.conversations);

  useEffect(() => {
    apiClient.get('/chat/conversations').then((res) => dispatch(setConversations(res.data.data)));
  }, [dispatch]);

  return (
    <div className="space-y-1">
      {conversations.map((conv) => (
        <Link key={conv.id} href={`/chat/${conv.id}`}
              className="flex items-center justify-between rounded-md p-2 hover:bg-[--color-background-tertiary]">
          <div>
            <p className="text-xs font-medium">{conv.workerName}</p>
            <p className="text-[11px] text-[--color-text-secondary]">{conv.lastMessagePreview}</p>
          </div>
          {conv.unreadCount > 0 && (
            <span className="rounded-full bg-[--color-brand-600] px-1.5 py-0.5 text-[10px] text-white">{conv.unreadCount}</span>
          )}
        </Link>
      ))}
    </div>
  );
}
```

```typescript
// app/(dashboard)/chat/[conversationId]/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSocket } from '@/providers/socket-provider';
import { setActiveConversation, setMessages, messageSentOptimistic, messageAcked, selectMessages, selectTyping } from '@/store/slices/chat.slice';
import { apiClient } from '@/lib/api-client';

export default function ChatWindowPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const dispatch = useAppDispatch();
  const socket = useSocket();
  const messages = useAppSelector(selectMessages(conversationId));
  const typing = useAppSelector(selectTyping(conversationId));
  const userId = useAppSelector((s) => s.auth.user?.id);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    dispatch(setActiveConversation(conversationId));
    socket?.emit('chat:join', { conversationId });

    apiClient.get(`/chat/${conversationId}/messages`).then((res) => {
      dispatch(setMessages({ conversationId, messages: res.data.data }));
    });

    return () => { socket?.emit('chat:leave', { conversationId }); };
  }, [conversationId, socket, dispatch]);

  const sendMessage = useCallback(() => {
    if (!draft.trim()) return;
    const tempId = `temp-${crypto.randomUUID()}`;

    dispatch(messageSentOptimistic({ id: tempId, conversationId, senderId: userId!, text: draft, fileUrl: null, fileType: null, createdAt: new Date().toISOString() }));
    socket?.emit('chat:send', { conversationId, text: draft });
    socket?.once('chat:message:ack', ({ messageId, sentAt }: { messageId: string; sentAt: string }) => {
      dispatch(messageAcked({ tempId, confirmed: { id: messageId, conversationId, senderId: userId!, text: draft, fileUrl: null, fileType: null, createdAt: sentAt } }));
    });

    setDraft('');
  }, [draft, conversationId, socket, dispatch, userId]);

  const typingUserIds = Object.entries(typing).filter(([, v]) => v).map(([id]) => id);

  return (
    <div className="flex h-[500px] flex-col rounded-[--radius-card] border border-[--color-border-tertiary]">
      <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
        {messages.map((msg) => (
          <div key={msg.id}
               className={`max-w-[70%] rounded-lg px-2.5 py-1.5 text-xs ${msg.senderId === userId ? 'ml-auto bg-[--color-brand-600] text-white' : 'bg-[--color-background-tertiary]'} ${msg.status === 'sending' ? 'opacity-60' : ''}`}>
            {msg.text}
          </div>
        ))}
        {typingUserIds.length > 0 && <p className="text-[11px] italic text-[--color-text-tertiary]">Typing...</p>}
      </div>

      <div className="flex gap-1.5 border-t border-[--color-border-tertiary] p-2">
        <input value={draft} onChange={(e) => { setDraft(e.target.value); socket?.emit('chat:typing', { conversationId }); }}
               onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
               placeholder="Type a message..."
               className="flex-1 rounded-md border px-2.5 py-1.5 text-xs" />
        <button onClick={sendMessage} className="rounded-md bg-[--color-brand-600] px-3 py-1.5 text-xs text-white">Send</button>
      </div>
    </div>
  );
}
```

---

## 📎 Step 5 — File Attachments

```typescript
// features/chat/hooks/use-send-file.ts
'use client';

import { useCallback } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { useSocket } from '@/providers/socket-provider';
import { apiClient } from '@/lib/api-client';

export function useSendFile(conversationId: string) {
  const socket = useSocket();

  return useCallback(async (file: File) => {
    const { data } = await apiClient.post('/chat/upload', { conversationId, mimeType: file.type, fileSize: file.size, filename: file.name });
    await fetch(data.data.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
    socket?.emit('chat:send', { conversationId, fileUrl: data.data.fileUrl, fileType: file.type, fileName: file.name });
  }, [socket, conversationId]);
}
```

> ⚠️ **This is the third independent implementation of the identical presigned-upload-then-socket-send pattern, after the worker app and the admin dashboard.** By this point in the build sequence, the contract should be entirely mechanical: `POST /chat/upload` for the presigned URL, a direct `PUT` to S3, then `chat:send` over the socket with only the resulting URL — never the raw file bytes through any other path. If anything about this pattern feels unfamiliar while building this phase, it's worth revisiting the equivalent section in the worker app's Phase 7 documentation, since the backend contract from backend Phase 8 is identical across all three frontends.

---

## 📡 API Reference

| Method/Event | Endpoint or Socket Event | Purpose |
|---|---|---|
| GET | `/chat/conversations` | List own conversations |
| GET | `/chat/:id/messages` | Message history |
| POST | `/chat/upload` | Presigned upload URL for attachments |
| GET | `/notifications` | List own notifications (initial load) |
| WS `chat:join` / `chat:send` / `chat:typing` / `chat:read` / `chat:leave` | Socket | Standard chat events, shared contract across all three frontends |
| WS `chat:message` / `chat:message:ack` / `chat:presence` | Socket (incoming) | Standard chat events, shared contract |

---

## ✅ Verification Checklist

- [ ] Notification bell shows the correct unread count and clears it when opened
- [ ] A chat message arriving while the conversation isn't active triggers both `messageReceived` and a corresponding notification
- [ ] A chat message arriving while the conversation IS active updates messages but does not also create a duplicate notification
- [ ] Sending a message shows the "sending" opacity state immediately, then resolves once the ack arrives
- [ ] A message sent from the worker app (separate session) appears in the client's chat window in real time with correct left/right alignment
- [ ] Typing indicator appears and clears correctly
- [ ] File attachment completes the full presign → S3 PUT → socket send flow

---

## ⚠️ Common Pitfalls

> **Pitfall: subscribing to socket events with `useSelector` inside the provider's `useEffect`, rather than `getState()`.**
> This is flagged repeatedly across all three frontend implementations of chat because it's the single most common bug when building this feature: calling a React hook inside a `useEffect` callback (rather than at the top level of a component) either throws a Rules of Hooks violation or, if it somehow doesn't, captures a stale closure that never sees subsequent state updates. Always use the imperative `store.getState()` / `.getState()` form inside non-render code paths.

> **Pitfall: not handling the "conversation no longer accessible" case if a booking's status changes mid-chat.**
> Per backend Phase 8's `canAccess` re-check on every `chat:join` and `chat:send`, a booking moving out of the chat-eligible status range mid-session will cause subsequent sends to fail server-side. None of the three frontend implementations (worker, admin, client) currently handle this gracefully with explicit UI feedback — this is a known, consistent gap across the whole chat feature that's worth addressing uniformly across all three apps in a follow-up pass, rather than fixing inconsistently in just one.

---

## ➡️ Next Phase

Move to **Client Phase 8 — Profile & Settings**, the final phase, which builds the client's own profile management (care recipient details, emergency contact) and account settings screens.

---

## Refrences

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/overall-project-structure.md