# Client Phase 1 — Scaffold & Infrastructure

> Next.js 16 App Router setup · Redux Toolkit + RTK Query · Tailwind CSS v4 · NextAuth v5
> **Estimated time:** ~2 days · No features yet — this phase only produces infrastructure

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Create Next.js Project](#-step-1--create-nextjs-project)
- [Step 2 — Redux Toolkit + RTK Query Setup](#-step-2--redux-toolkit--rtk-query-setup)
- [Step 3 — Tailwind CSS v4 + shadcn/ui](#-step-3--tailwind-css-v4--shadcnui)
- [Step 4 — NextAuth v5 Configuration](#-step-4--nextauth-v5-configuration)
- [Step 5 — Route Groups & Layout Skeleton](#-step-5--route-groups--layout-skeleton)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

By the end of this phase, you have a Next.js 16 App Router application with Redux Toolkit and RTK Query wired and ready for feature slices, Tailwind v4 styling with the brand theme, shadcn/ui components installed, NextAuth v5 configured for email/password and Google OAuth, and the route group structure (marketing, auth, dashboard) established. No booking logic, no search, no payments yet — purely the scaffolding every later phase builds on.

---

## 🚀 Step 1 — Create Next.js Project

```bash
npx create-next-app@latest caregiverng-client --typescript --app --tailwind --eslint --src-dir=false --import-alias "@/*"
cd caregiverng-client
```

> ⚠️ **Choose App Router, not Pages Router, at the prompt.** Every pattern in this phase set — Server Components for SSR pages, `loadComponent`-style route groups, server actions where relevant — assumes App Router. Pages Router would require restructuring nearly everything.

### Enable strict TypeScript

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

---

## 🗂️ Step 2 — Redux Toolkit + RTK Query Setup

```bash
npm install @reduxjs/toolkit react-redux
```

### Store configuration

```typescript
// store/store.ts
import { configureStore } from '@reduxjs/toolkit';
import { caregiverngApi } from './api/caregiverng.api';
import { authReducer } from './slices/auth.slice';
import { bookingReducer } from './slices/booking.slice';
import { paymentReducer } from './slices/payment.slice';
import { chatReducer } from './slices/chat.slice';
import { uiReducer } from './slices/ui.slice';
import { notificationReducer } from './slices/notification.slice';

export const makeStore = () =>
  configureStore({
    reducer: {
      [caregiverngApi.reducerPath]: caregiverngApi.reducer,
      auth: authReducer,
      booking: bookingReducer,
      payment: paymentReducer,
      chat: chatReducer,
      ui: uiReducer,
      notifications: notificationReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(caregiverngApi.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
```

### Base RTK Query API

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

### Typed hooks

```typescript
// store/hooks.ts
import { useDispatch, useSelector, useStore } from 'react-redux';
import type { AppDispatch, AppStore, RootState } from './store';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = () => useStore<AppStore>();
```

### Store provider (client component)

```typescript
// store/store-provider.tsx
'use client';

import { useRef } from 'react';
import { Provider } from 'react-redux';
import { makeStore, AppStore } from './store';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  return <Provider store={storeRef.current}>{children}</Provider>;
}
```

> ⚠️ **`makeStore()` is a factory function, not a singleton, because of Next.js App Router's server rendering model.** Each request on the server needs its own store instance to avoid leaking state between users — the `useRef` pattern in `StoreProvider` ensures a single store per client-side render tree while still allowing a fresh store per server request. Never export a single shared `store` instance at module scope in an App Router project.

> ⚠️ **`StoreProvider` wraps only the dashboard layout, not the root layout.** Marketing pages and the login flow don't need Redux — see Step 5 for where this provider is actually placed.

---

## 🎨 Step 3 — Tailwind CSS v4 + shadcn/ui

```bash
npx shadcn@latest init
```

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  --color-brand-900: #1f4c7a;
  --color-brand-600: #2E86C1;
  --color-brand-100: #D6EAF8;

  --color-verified: #10b981;
  --color-pending: #f59e0b;
  --color-suspended: #ef4444;

  --font-sans: 'Fira Sans', ui-sans-serif, system-ui;

  --radius-card: 0.75rem;
  --radius-badge: 9999px;
}

:root {
  color-scheme: dark;
}
```

```bash
npx shadcn@latest add button input select dialog dropdown-menu avatar badge skeleton toast
```

> ⚠️ **shadcn/ui components are copied into your project, not installed as a node_modules dependency.** They land in `components/ui/` and are yours to modify — this is by design, not a setup mistake. If you need to adjust a component's default styling to match the brand theme, edit the file directly rather than looking for a config override.

---

## 🔐 Step 4 — NextAuth v4 Configuration

```bash
npm install next-auth
```

```typescript
// lib/auth.ts
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (credentials) => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials),
          credentials: 'include',
        });
        if (!res.ok) return null;

        const data = await res.json();
        return { id: data.data.user.id, email: credentials.email as string, accessToken: data.data.accessToken, role: data.data.user.role };
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.accessToken = (user as any).accessToken;
        token.role = (user as any).role;
      }
      return token;
    },
    session: async ({ session, token }) => {
      session.accessToken = token.accessToken as string;
      session.user.role = token.role as string;
      return session;
    },
  },
  pages: { signIn: '/login' },
});
```

```typescript
// app/api/auth/[...nextauth]/route.ts
import { handlers } from '@/lib/auth';
export const { GET, POST } = handlers;
```

> ⚠️ **NextAuth's `Credentials` provider calls your NestJS `/auth/login` endpoint directly, not a parallel auth system.** NextAuth here is purely a session management layer on top of the backend's existing JWT issuance from backend Phase 2 — it does not replace or duplicate that backend logic. The `accessToken` returned from your backend is what gets threaded through to RTK Query's `prepareHeaders` via the session.

---

## 🏗️ Step 5 — Route Groups & Layout Skeleton

```
app/
├── (marketing)/
│   ├── page.tsx              # Landing page — SSR, no Redux
│   └── layout.tsx
├── (auth)/
│   ├── login/page.tsx
│   ├── register/page.tsx
│   └── layout.tsx
├── (dashboard)/
│   ├── layout.tsx             # StoreProvider + SocketProvider wrap here
│   ├── page.tsx                # Home — search + recent bookings
│   └── ...                     # Feature routes added in later phases
├── api/auth/[...nextauth]/route.ts
└── layout.tsx                  # Root layout — minimal, no Redux
```

```typescript
// app/(dashboard)/layout.tsx
import { StoreProvider } from '@/store/store-provider';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect('/login');

  return (
    <StoreProvider>
      <div className="flex h-screen">
        {/* Sidebar + navbar added in Phase 2 */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </StoreProvider>
  );
}
```

> ⚠️ **The session check (`if (!session) redirect('/login')`) happens in the Server Component layout, not in client-side `useEffect`.** This is the App Router equivalent of a route guard — it runs before any HTML is sent to the browser, so there's no flash of protected content before redirecting. Don't replicate Angular's `canActivate` guard pattern here; Next.js Server Components solve the same problem differently and better.

---

## ✅ Verification Checklist

- [ ] `npm run dev` boots without errors
- [ ] Visiting `/` renders the marketing layout with no Redux DevTools activity (confirm Redux DevTools panel is empty on this route)
- [ ] Visiting `/dashboard` while logged out redirects to `/login` server-side (no flash of dashboard content)
- [ ] Tailwind utility classes apply correctly — test a `bg-[--color-brand-600]` element
- [ ] shadcn/ui `<Button>` component renders with correct default styling
- [ ] NextAuth credentials login round-trips successfully against the backend's `/auth/login` and populates `session.accessToken`
- [ ] Google OAuth button initiates the flow and redirects back to the dashboard

---

## ⚠️ Common Pitfalls

> **Pitfall: a single shared Redux store instance at module scope.**
> This is the most common App Router + Redux mistake. A module-level `export const store = configureStore(...)` works fine in Pages Router or a pure SPA but leaks state across concurrent server-rendered requests in App Router. Always use the `makeStore()` factory + `useRef` pattern shown above.

> **Pitfall: wrapping the root layout in `StoreProvider`.**
> Marketing and auth pages render fine without Redux and benefit from staying outside it — wrapping everything forces every page to pay the Redux Provider's hydration cost even where it's never used. Scope `StoreProvider` to the `(dashboard)` route group only.

> **Pitfall: forgetting `credentials: 'include'` on the NextAuth authorize fetch call.**
> If the backend's login response also tries to set the refresh token cookie (it does, per backend Phase 2), the fetch call inside `authorize` needs `credentials: 'include'` or that cookie will be silently dropped, breaking the refresh flow before it's even built in Phase 2 of this app.

---

## ➡️ Next Phase

Move to **Client Phase 2 — Authentication & Session**, which builds the login/register UI, the auth Redux slice, and the RTK Query interceptor pattern for attaching and refreshing tokens.

---

## Refrences

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/overall-project-structure.md