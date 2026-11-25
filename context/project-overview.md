# CareGiverNG — Client Application

> Next.js 16 · Tailwind CSS v4 · Redux Toolkit · RTK Query · Socket.io

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [State Management](#-state-management-redux-toolkit--rtk-query)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Core Features](#-core-features)
- [In-App Chat Flow](#-in-app-chat-flow)
- [UI/UX Guidelines](#-uiux-guidelines)
- [Environment & Config](#-environment--config)
- [Development Notes](#-development-notes)

---

## 🎯 Overview

The Client application is the primary consumer-facing interface for **families, patients, and diaspora users** seeking caregivers. It is a Next.js 16 application using the App Router, with server-side rendering for SEO-critical pages (search, caregiver profiles, landing) and client-side interactivity for bookings, payments, and real-time chat.

**State management choice — Redux Toolkit + RTK Query:**
The client app manages complex, deeply shared state: booking flow across multiple steps, cart-like payment confirmation, active booking status polling, and cross-component auth state. Redux Toolkit provides the predictability and DevTools visibility needed for these flows. RTK Query handles all server state (caching, background refetching, optimistic updates).

---

## 🛠️ Tech Stack

| Category             | Technology                          | Notes                                               |
| -------------------- | ----------------------------------- | --------------------------------------------------- |
| **Framework**        | Next.js 16 (App Router)             | SSR for search/profiles; CSR for dashboard          |
| **Language**         | TypeScript 5.5+                     | Strict mode throughout                              |
| **Styling**          | Tailwind CSS v4                     | CSS-first config; `@theme` directive                |
| **Components**       | shadcn/ui                           | Accessible, unstyled-first component primitives     |
| **State — Server**   | RTK Query                           | API calls, caching, background sync, optimistic UI  |
| **State — Client**   | Redux Toolkit (RTK)                 | Auth, booking flow, UI state, notifications         |
| **Real-time**        | Socket.io Client                    | In-app chat, booking status updates                 |
| **Forms**            | React Hook Form + Zod               | Typed validation; works with RTK mutations          |
| **Payments UI**      | Paystack inline JS + custom wrapper | Embedded payment modal                              |
| **Auth**             | NextAuth v4 (JWT + Google OAuth)    | Session management; JWT forwarded to backend        |
| **Testing**          | Planned: Vitest + RTL               | Component + integration tests                       |

---

## 🗂️ State Management (Redux Toolkit + RTK Query)

### Store structure

```
ClientStore
├── auth          → AuthSlice         (session, user, role, token)
├── booking       → BookingSlice      (multi-step booking flow state)
├── payment       → PaymentSlice      (payment intent, gateway choice, status)
├── ui            → UISlice           (drawer open/close, active filters, toasts)
├── chat          → ChatSlice         (active conversation, optimistic messages, typing)
├── notifications → NotificationSlice (unread count, notification list)
└── api           → RTK Query API     (all server state — injected endpoints)
```

### RTK Query API definition

```typescript
// store/api/caregiverng.api.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { RootState } from '../store';

export const caregiverngApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set('Authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Caregiver', 'Booking', 'Review', 'Notification', 'Profile', 'Chat'],
  endpoints: () => ({}),
});
```

### Injected endpoint modules

```typescript
// store/api/endpoints/caregivers.endpoints.ts
export const caregiversEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    searchCaregivers: build.query<PaginatedResponse<Caregiver>, SearchParams>({
      query: (params) => ({ url: '/caregivers', params }),
      providesTags: (result) =>
        result
          ? [...result.data.map(({ id }) => ({ type: 'Caregiver' as const, id })), 'Caregiver']
          : ['Caregiver'],
    }),
    getCaregiverProfile: build.query<Caregiver, string>({
      query: (id) => `/caregivers/${id}`,
      providesTags: (_, __, id) => [{ type: 'Caregiver', id }],
    }),
    getCaregiverAvailability: build.query<AvailabilitySlot[], { id: string; date: string }>({
      query: ({ id, date }) => `/caregivers/${id}/availability?date=${date}`,
    }),
  }),
});

export const {
  useSearchCaregiversQuery,
  useGetCaregiverProfileQuery,
  useGetCaregiverAvailabilityQuery,
} = caregiversEndpoints;
```

```typescript
// store/api/endpoints/bookings.endpoints.ts
export const bookingsEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    getMyBookings: build.query<PaginatedResponse<Booking>, BookingFilters>({
      query: (filters) => ({ url: '/bookings', params: filters }),
      providesTags: ['Booking'],
    }),
    createBooking: build.mutation<Booking, CreateBookingDto>({
      query: (body) => ({ url: '/bookings', method: 'POST', body }),
      invalidatesTags: ['Booking'],
    }),
    cancelBooking: build.mutation<void, { id: string; reason: string }>({
      query: ({ id, reason }) => ({
        url: `/bookings/${id}/cancel`, method: 'PATCH', body: { reason }
      }),
      invalidatesTags: ['Booking'],
    }),
    submitReview: build.mutation<Review, CreateReviewDto>({
      query: (body) => ({ url: '/reviews', method: 'POST', body }),
      invalidatesTags: (_, __, { bookingId }) => [
        'Review',
        { type: 'Booking', id: bookingId },
        'Caregiver',
      ],
    }),
  }),
});
```

### Multi-step booking flow (Redux slice)

```typescript
// store/slices/booking.slice.ts
interface BookingFlowState {
  step:         'search' | 'profile' | 'form' | 'payment' | 'confirmed';
  caregiverId:  string | null;
  caregiver:    Caregiver | null;
  form: {
    categoryId:       string;
    scheduledStart:   string;
    durationHours:    number;
    careAddress:      string;
    careRequirements: string;
  };
  estimate:     BookingEstimate | null;
  bookingId:    string | null;
  paymentStep:  'pending' | 'processing' | 'success' | 'failed';
}

export const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    selectCaregiver:   (state, action: PayloadAction<Caregiver>) => {
      state.caregiverId = action.payload.id;
      state.caregiver   = action.payload;
      state.step        = 'form';
    },
    updateForm:        (state, action: PayloadAction<Partial<BookingFlowState['form']>>) => {
      state.form = { ...state.form, ...action.payload };
    },
    setEstimate:       (state, action: PayloadAction<BookingEstimate>) => {
      state.estimate = action.payload;
      state.step     = 'payment';
    },
    bookingConfirmed:  (state, action: PayloadAction<string>) => {
      state.bookingId = action.payload;
      state.step      = 'confirmed';
    },
    setPaymentStep:    (state, action: PayloadAction<BookingFlowState['paymentStep']>) => {
      state.paymentStep = action.payload;
    },
    resetBookingFlow:  () => initialState,
  },
});
```

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph NextJS["Next.js 16 App Router"]
        subgraph Server["Server Components (SSR)"]
            LandingPage["Landing Page (SEO)"]
            SearchPage["Caregiver Search (SSR + filters)"]
            ProfilePage["Caregiver Profile (SSR)"]
        end
        subgraph Client["Client Components"]
            BookingFlow["Booking Flow (multi-step)"]
            PaymentUI["Payment UI (Paystack inline)"]
            Dashboard["Client Dashboard"]
            ChatUI["Chat UI"]
        end
        Middleware["Auth Middleware (NextAuth)"]
        RouteHandlers["Route Handlers (/api/auth, /api/webhooks)"]
    end

    subgraph Redux["Redux Toolkit Store"]
        RTKQuery["RTK Query (server state)"]
        Slices["Slices: auth, booking, payment, chat, ui"]
    end

    subgraph Realtime["Real-time"]
        SocketClient["Socket.io Client"]
        SocketProvider["SocketProvider (React Context)"]
    end

    Backend["NestJS Backend API"]
    WS["WebSocket Gateway"]

    Server --> Backend
    Client --> Redux
    RTKQuery --> Backend
    SocketClient --> WS
    SocketProvider --> Slices
```

---

## 📁 Project Structure

```
caregiverng-client/
├── app/
│   │
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   ├── register/verify-otp/
│   │   │   └── page.tsx
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   │
│   ├── (marketing)/                         # SSR — public, no auth required
│   │   ├── page.tsx                         # Landing page
│   │   ├── about/
│   │   │   └── page.tsx
│   │   ├── pricing/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   │
│   ├── (dashboard)/                         # Auth-protected client area
│   │   ├── layout.tsx                       # Sidebar + navbar + Redux Provider
│   │   │
│   │   ├── page.tsx                         # Home — search + recent bookings
│   │   │
│   │   ├── search/
│   │   │   └── page.tsx                     # SSR + client filter hydration
│   │   │
│   │   ├── caregivers/
│   │   │   └── [id]/
│   │   │       ├── page.tsx                 # SSR caregiver profile
│   │   │       └── book/
│   │   │           └── page.tsx             # Booking flow (CSR)
│   │   │
│   │   ├── bookings/
│   │   │   ├── page.tsx                     # Booking list (tabs)
│   │   │   └── [id]/
│   │   │       └── page.tsx                 # Booking detail + review prompt
│   │   │
│   │   ├── chat/
│   │   │   ├── page.tsx                     # Chat list
│   │   │   └── [conversationId]/
│   │   │       └── page.tsx                 # Chat window
│   │   │
│   │   ├── profile/
│   │   │   └── page.tsx
│   │   │
│   │   └── settings/
│   │       └── page.tsx
│   │
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts                 # NextAuth route handler
│   │   └── webhooks/
│   │       └── stripe/
│   │           └── route.ts                 # Future Stripe webhook
│   │
│   ├── layout.tsx                           # Root layout — StoreProvider, ThemeProvider
│   ├── loading.tsx
│   ├── error.tsx
│   └── not-found.tsx
│
├── features/
│   │
│   ├── auth/
│   │   ├── components/
│   │   │   ├── login-form.tsx
│   │   │   ├── register-form.tsx
│   │   │   ├── otp-form.tsx
│   │   │   └── google-button.tsx
│   │   ├── hooks/
│   │   │   └── use-auth.ts                  # Session + Redux auth sync
│   │   └── validators/
│   │       └── auth.schema.ts
│   │
│   ├── search/
│   │   ├── components/
│   │   │   ├── search-hero.tsx              # Landing search bar
│   │   │   ├── search-filters.tsx           # Filter sidebar — Redux UISlice
│   │   │   ├── caregiver-card.tsx
│   │   │   ├── caregiver-grid.tsx           # RTK Query infinite scroll
│   │   │   └── sort-bar.tsx
│   │   ├── hooks/
│   │   │   └── use-search-filters.ts        # URL ↔ Redux filter sync
│   │   └── utils/
│   │       └── build-search-params.ts
│   │
│   ├── caregiver-profile/
│   │   ├── components/
│   │   │   ├── profile-hero.tsx             # Photo, name, verified badge, rate
│   │   │   ├── profile-credentials.tsx
│   │   │   ├── profile-availability.tsx     # Interactive date picker
│   │   │   ├── profile-reviews.tsx
│   │   │   └── book-now-cta.tsx
│   │   └── hooks/
│   │       └── use-profile-share.ts         # Share link for diaspora
│   │
│   ├── booking/
│   │   ├── components/
│   │   │   ├── booking-steps.tsx            # Step progress indicator
│   │   │   ├── booking-form.tsx             # Step 1 — service, date, address
│   │   │   ├── booking-estimate.tsx         # Step 2 — cost breakdown
│   │   │   ├── booking-payment.tsx          # Step 3 — Paystack inline
│   │   │   ├── booking-confirmed.tsx        # Step 4 — success screen
│   │   │   ├── booking-card.tsx             # In bookings list
│   │   │   └── booking-detail.tsx           # Full booking detail view
│   │   ├── hooks/
│   │   │   ├── use-booking-flow.ts          # Multi-step flow orchestration
│   │   │   └── use-paystack.ts              # Paystack inline JS wrapper
│   │   └── validators/
│   │       └── booking.schema.ts
│   │
│   ├── reviews/
│   │   ├── components/
│   │   │   ├── review-prompt.tsx            # Post-booking modal (1hr after complete)
│   │   │   ├── review-form.tsx
│   │   │   └── review-list.tsx
│   │   └── hooks/
│   │       └── use-review-timer.ts          # 48hr edit window countdown
│   │
│   ├── reports/
│   │   ├── components/
│   │   │   └── report-form.tsx
│   │   └── hooks/
│   │       └── use-report.ts
│   │
│   └── chat/
│       ├── components/
│       │   ├── chat-list.tsx                # Conversation list sidebar
│       │   ├── chat-window.tsx              # Active conversation
│       │   ├── message-bubble.tsx           # Text + file attachment rendering
│       │   ├── typing-indicator.tsx         # Animated dots
│       │   ├── presence-dot.tsx             # Online/offline/away indicator
│       │   ├── chat-input.tsx               # Text + file attach + send
│       │   └── file-attachment-preview.tsx
│       ├── hooks/
│       │   └── use-chat.ts                  # Socket + Redux chat integration
│       └── utils/
│           └── format-message.ts
│
├── store/
│   ├── store.ts                             # configureStore + middleware
│   ├── store-provider.tsx                   # Client component wrapping Redux Provider
│   │
│   ├── slices/
│   │   ├── auth.slice.ts
│   │   ├── booking.slice.ts
│   │   ├── payment.slice.ts
│   │   ├── chat.slice.ts
│   │   ├── ui.slice.ts
│   │   └── notification.slice.ts
│   │
│   └── api/
│       ├── caregiverng.api.ts               # Base RTK Query API
│       └── endpoints/
│           ├── auth.endpoints.ts
│           ├── caregivers.endpoints.ts
│           ├── bookings.endpoints.ts
│           ├── reviews.endpoints.ts
│           ├── reports.endpoints.ts
│           ├── notifications.endpoints.ts
│           └── chat.endpoints.ts
│
├── components/
│   ├── ui/                                  # shadcn/ui components
│   ├── layout/
│   │   ├── sidebar.tsx
│   │   ├── navbar.tsx
│   │   ├── mobile-nav.tsx
│   │   └── dashboard-shell.tsx
│   └── shared/
│       ├── verified-badge.tsx
│       ├── star-rating.tsx
│       ├── naira-amount.tsx                 # Kobo → ₦ display
│       ├── page-header.tsx
│       ├── empty-state.tsx
│       ├── loading-skeleton.tsx
│       └── confirm-dialog.tsx
│
├── lib/
│   ├── auth.ts                              # NextAuth config
│   ├── socket.ts                            # Socket.io client singleton
│   ├── paystack.ts                          # Paystack inline helper
│   ├── constants.ts
│   └── utils.ts
│
├── providers/
│   ├── store-provider.tsx
│   ├── socket-provider.tsx                  # Socket.io context + Redux dispatch bridge
│   └── theme-provider.tsx
│
├── types/
│   ├── api.ts
│   ├── booking.ts
│   └── chat.ts
│
├── middleware.ts                            # NextAuth route protection
├── next.config.ts
├── tsconfig.json
├── package.json
└── .env.local
```

---

## 🧩 Core Features

### Auth sync (NextAuth ↔ Redux)

```typescript
// features/auth/hooks/use-auth.ts
export function useAuthSync() {
  const { data: session } = useSession();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (session?.accessToken) {
      dispatch(authSlice.actions.setCredentials({
        user:        session.user,
        accessToken: session.accessToken,
        role:        session.user.role,
      }));
    } else {
      dispatch(authSlice.actions.clearCredentials());
    }
  }, [session, dispatch]);
}
```

### Paystack inline payment hook

```typescript
// features/booking/hooks/use-paystack.ts
export function usePaystack() {
  const dispatch = useAppDispatch();
  const { mutate: initiatePayment } = useInitiatePaymentMutation();

  const pay = useCallback(async (bookingId: string) => {
    dispatch(paymentSlice.actions.setStatus('processing'));

    const { data } = await initiatePayment({ bookingId });

    const handler = PaystackPop.setup({
      key:       process.env.NEXT_PUBLIC_PAYSTACK_KEY!,
      email:     data.clientEmail,
      amount:    data.amountKobo,           // Paystack expects kobo
      reference: data.gatewayRef,
      currency:  'NGN',
      onSuccess: (transaction) => {
        dispatch(paymentSlice.actions.setStatus('success'));
        dispatch(bookingSlice.actions.bookingConfirmed(bookingId));
      },
      onCancel: () => {
        dispatch(paymentSlice.actions.setStatus('pending'));
      },
    });

    handler.openIframe();
  }, [dispatch, initiatePayment]);

  return { pay };
}
```

---

## 💬 In-App Chat Flow

Clients communicate with their booked caregivers via in-app chat. Chat is available once a booking is **confirmed** (payment complete).

### Socket provider

```typescript
// providers/socket-provider.tsx
'use client';

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector(selectAccessToken);

  useEffect(() => {
    if (!accessToken) return;

    const s = io(`${process.env.NEXT_PUBLIC_API_URL}/chat`, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });

    // ── Incoming message ───────────────────────────────────────
    s.on('chat:message', (message: Message) => {
      dispatch(chatSlice.actions.messageReceived(message));
      // RTK Query cache invalidation for unread count
      dispatch(caregiverngApi.util.invalidateTags(['Notification']));
    });

    // ── Typing indicator ───────────────────────────────────────
    s.on('chat:typing', ({ userId, conversationId }) => {
      dispatch(chatSlice.actions.typingStarted({ userId, conversationId }));

      // Auto-clear after 3 seconds
      setTimeout(() => {
        dispatch(chatSlice.actions.typingStopped({ userId, conversationId }));
      }, 3000);
    });

    // ── Presence ───────────────────────────────────────────────
    s.on('chat:presence', ({ userId, status }) => {
      dispatch(chatSlice.actions.presenceUpdated({ userId, status }));
    });

    // ── Read receipts ──────────────────────────────────────────
    s.on('chat:read', ({ userId, conversationId, lastReadAt }) => {
      dispatch(chatSlice.actions.readReceiptUpdated({ userId, conversationId, lastReadAt }));
    });

    // ── Heartbeat (keep presence alive) ───────────────────────
    const heartbeat = setInterval(() => s.emit('chat:heartbeat'), 60_000);

    setSocket(s);
    return () => {
      clearInterval(heartbeat);
      s.disconnect();
    };
  }, [accessToken, dispatch]);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);
```

### Redux chat slice

```typescript
// store/slices/chat.slice.ts
interface ChatState {
  conversations:   Conversation[];
  activeId:        string | null;
  messages:        Record<string, Message[]>;
  typing:          Record<string, string[]>;      // conversationId → userIds
  presence:        Record<string, PresenceStatus>;
  unreadCounts:    Record<string, number>;
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setActiveConversation: (state, action: PayloadAction<string>) => {
      state.activeId = action.payload;
      state.unreadCounts[action.payload] = 0;
    },
    messagesLoaded: (state, action: PayloadAction<{ conversationId: string; messages: Message[] }>) => {
      state.messages[action.payload.conversationId] = action.payload.messages;
    },
    messageReceived: (state, action: PayloadAction<Message>) => {
      const { conversationId } = action.payload;
      if (!state.messages[conversationId]) state.messages[conversationId] = [];
      state.messages[conversationId].push(action.payload);

      // Increment unread if not the active conversation
      if (state.activeId !== conversationId) {
        state.unreadCounts[conversationId] = (state.unreadCounts[conversationId] ?? 0) + 1;
      }
    },
    messageSentOptimistic: (state, action: PayloadAction<Message>) => {
      // Optimistic update — show immediately before server ack
      const { conversationId } = action.payload;
      if (!state.messages[conversationId]) state.messages[conversationId] = [];
      state.messages[conversationId].push({ ...action.payload, status: 'sending' });
    },
    messageAcked: (state, action: PayloadAction<{ tempId: string; messageId: string; sentAt: string }>) => {
      // Replace optimistic message with server-confirmed version
      for (const msgs of Object.values(state.messages)) {
        const idx = msgs.findIndex(m => m.id === action.payload.tempId);
        if (idx !== -1) {
          msgs[idx].id = action.payload.messageId;
          msgs[idx].status = 'sent';
          break;
        }
      }
    },
    typingStarted: (state, action: PayloadAction<{ conversationId: string; userId: string }>) => {
      const { conversationId, userId } = action.payload;
      if (!state.typing[conversationId]) state.typing[conversationId] = [];
      if (!state.typing[conversationId].includes(userId)) {
        state.typing[conversationId].push(userId);
      }
    },
    typingStopped: (state, action: PayloadAction<{ conversationId: string; userId: string }>) => {
      const { conversationId, userId } = action.payload;
      state.typing[conversationId] = (state.typing[conversationId] ?? [])
        .filter(id => id !== userId);
    },
    presenceUpdated: (state, action: PayloadAction<{ userId: string; status: PresenceStatus }>) => {
      state.presence[action.payload.userId] = action.payload.status;
    },
    readReceiptUpdated: (state, action: PayloadAction<ReadReceipt>) => {
      // Update last-read marker per conversation per user — used to render ticks
    },
  },
});
```

### Chat UI send flow

```typescript
// features/chat/hooks/use-chat.ts
export function useChat(conversationId: string) {
  const socket  = useSocket();
  const dispatch = useAppDispatch();
  const messages = useAppSelector(state => selectMessages(state, conversationId));
  const typing   = useAppSelector(state => selectTyping(state, conversationId));

  // Send text message with optimistic update
  const sendMessage = useCallback((text: string) => {
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg: Message = { id: tempId, conversationId, text, status: 'sending', createdAt: new Date().toISOString() };

    dispatch(chatSlice.actions.messageSentOptimistic(optimisticMsg));
    socket?.emit('chat:send', { conversationId, text });
  }, [socket, dispatch, conversationId]);

  // Send file attachment
  const sendFile = useCallback(async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('conversationId', conversationId);

    const res  = await fetch('/api/chat/upload', { method: 'POST', body: formData });
    const data = await res.json();

    socket?.emit('chat:send', {
      conversationId,
      fileUrl:  data.fileUrl,
      fileName: data.fileName,
      fileSize: data.fileSize,
      fileType: data.fileType,
    });
  }, [socket, conversationId]);

  // Emit typing indicator (debounced)
  const emitTyping = useDebouncedCallback(() => {
    socket?.emit('chat:typing', { conversationId });
  }, 500);

  // Mark as read on mount and when new messages arrive
  useEffect(() => {
    socket?.emit('chat:read', { conversationId, lastReadAt: new Date().toISOString() });
  }, [messages.length, conversationId, socket]);

  return { messages, typing, sendMessage, sendFile, emitTyping };
}
```

---

## 🎨 UI/UX Guidelines

### Design principles

- **Trust first** — Verified badge and rating always visible on caregiver cards
- **Diaspora-friendly** — Share profile link works globally; payment shows ₦ equivalent clearly
- **Mobile-first** — Majority of Nigerian users access via mobile
- **Dark mode default** — Light mode optional via `ThemeProvider`

### Tailwind CSS v4 setup

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  --color-brand-900: #1f4c7a;
  --color-brand-600: #2E86C1;
  --color-brand-100: #D6EAF8;

  --color-verified:  #10b981;
  --color-pending:   #f59e0b;
  --color-suspended: #ef4444;

  --font-sans: 'Fira Sans', ui-sans-serif, system-ui;

  --radius-card: 0.75rem;
  --radius-badge: 9999px;
}
```

### Layout

```
┌──────────────────────────────────────────────────────────────────┐
│  CareGiverNG              🔍 Find a caregiver      🔔  👤 Adaeze │
├──────────────────┬───────────────────────────────────────────────┤
│                  │                                               │
│  🏠 Home         │  ┌─────────────────────────────────────────┐  │
│  🔍 Search       │  │ 🟢 ✓ Amaka Johnson    ⭐ 4.9  ₦4,500/hr │  │
│  📅 Bookings     │  │   Elderly Care · Lagos, VI              │  │
│  💬 Messages     │  │   Registered Nurse · 7 yrs exp          │  │
│  👤 Profile      │  └─────────────────────────────────────────┘  │
│  ⚙️  Settings    │  ┌─────────────────────────────────────────┐  │
│                  │  │ 🟢 ✓ Emeka Okafor     ⭐ 4.8  ₦5,000/hr │  │
│  ─────────────   │  │   Post-Hospital Care · Lagos, Lekki     │  │
│  Upcoming (2)    │  │   Physiotherapist · 5 yrs exp           │  │
│  ▸ Amaka J.      │  └─────────────────────────────────────────┘  │
│    Tomorrow 9am  │                                               │
│                  │                                               │
└──────────────────┴───────────────────────────────────────────────┘
```

### Responsive behaviour

| Viewport             | Sidebar                    | Layout                          |
| -------------------- | -------------------------- | ------------------------------- |
| Desktop (≥1024px)    | Visible, collapsible       | Full sidebar + main content     |
| Tablet (768–1023px)  | Drawer (hidden by default) | Full-width main content         |
| Mobile (<768px)      | Bottom navigation bar      | Stacked cards, full-width       |

---

## ⚙️ Environment & Config

```env
# .env.local

NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_WS_URL=http://localhost:3000
NEXT_PUBLIC_PAYSTACK_KEY=pk_test_...

# NextAuth
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

---

## 🔧 Development Notes

> ⚠️ **Server vs Client components**
> All Redux `useSelector` / `useDispatch` calls must be in `'use client'` components.
> RTK Query hooks are client-side only. Prefer `fetch` in Server Components for SSR data.

> ⚠️ **StoreProvider placement**
> Wrap the dashboard layout in `<StoreProvider>`. Do NOT wrap the root layout — marketing and auth pages don't need Redux.

> ⚠️ **Kobo in UI**
> Never do arithmetic on kobo values in components. Always convert via `koboToNaira(bigint)` utility before display.

> ⚠️ **Paystack inline script**
> Load Paystack via `<Script src="https://js.paystack.co/v1/inline.js" strategy="lazyOnload" />` in the booking layout, not the root layout.

---

## 🚀 Next Steps

1. [ ] Scaffold Next.js 16 project (`npx create-next-app@latest caregiverng-client --typescript --app --tailwind`)
2. [ ] Install Redux Toolkit + RTK Query
3. [ ] Set up Tailwind CSS v4 with `@theme` config + shadcn/ui
4. [ ] Configure NextAuth v5 (email + Google OAuth)
5. [ ] Build `StoreProvider` and `SocketProvider`
6. [ ] Build auth pages (login, register, OTP verification)
7. [ ] Build caregiver search (SSR + RTK Query)
8. [ ] Build caregiver profile page (SSR)
9. [ ] Build multi-step booking flow (Redux BookingSlice)
10. [ ] Integrate Paystack inline payment
11. [ ] Build bookings dashboard (list, detail, review prompt)
12. [ ] Build in-app chat (Socket.io + Redux ChatSlice)
13. [ ] Add notification bell (RTK Query polling + Socket.io push)
14. [ ] Incident report form
15. [ ] Mobile responsive polish (bottom nav)
16. [ ] Deploy to Vercel (separate domain: `app.caregiverng.com`)

---

*Last updated: June 2026*