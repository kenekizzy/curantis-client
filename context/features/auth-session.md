# Client Phase 2 — Authentication & Session

> Login/register UI · OTP verification · Auth Redux slice · Session-to-Redux sync
> **Estimated time:** ~2 days

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Auth Slice](#-step-1--auth-slice)
- [Step 2 — Auth RTK Query Endpoints](#-step-2--auth-rtk-query-endpoints)
- [Step 3 — Session-to-Redux Sync Hook](#-step-3--session-to-redux-sync-hook)
- [Step 4 — Login & Register Forms](#-step-4--login--register-forms)
- [Step 5 — OTP Verification](#-step-5--otp-verification)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

NextAuth from Phase 1 manages the session lifecycle (cookies, refresh, sign-out), but RTK Query needs the access token available synchronously inside Redux state to attach it to every API call. This phase builds the bridge between the two systems, plus the actual login, registration, and OTP verification screens a client uses before reaching the dashboard.

---

## 🗂️ Step 1 — Auth Slice

```typescript
// store/slices/auth.slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ClientUser {
  id: string;
  email: string | null;
  phone: string | null;
  role: 'CLIENT';
}

interface AuthState {
  user: ClientUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ user: ClientUser; accessToken: string }>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
    },
    clearCredentials: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setCredentials, clearCredentials } = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectAccessToken = (state: { auth: AuthState }) => state.auth.accessToken;
export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
```

> ⚠️ **This slice holds zero server-fetched data — only session-derived state.** Anything that comes from an API call (booking lists, search results, reviews) belongs in RTK Query's cache, not duplicated here. The auth slice exists purely to make the access token and basic identity synchronously available to `prepareHeaders` and to components that need to branch on `isAuthenticated` without a loading state.

---

## 📡 Step 2 — Auth RTK Query Endpoints

```typescript
// store/api/endpoints/auth.endpoints.ts
import { caregiverngApi } from '../caregiverng.api';

interface RegisterDto {
  email?: string;
  phone?: string;
  password: string;
  role: 'CLIENT';
}

export const authEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    register: build.mutation<{ userId: string }, RegisterDto>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    verifyOtp: build.mutation<{ verified: boolean }, { identifier: string; code: string }>({
      query: (body) => ({ url: '/auth/otp/verify', method: 'POST', body }),
    }),
    resendOtp: build.mutation<{ sent: boolean }, { identifier: string }>({
      query: (body) => ({ url: '/auth/otp/resend', method: 'POST', body }),
    }),
  }),
});

export const { useRegisterMutation, useVerifyOtpMutation, useResendOtpMutation } = authEndpoints;
```

> ⚠️ **Login itself is not an RTK Query mutation.** Login goes through NextAuth's `signIn('credentials', ...)` call from Phase 1, not a direct RTK Query call to `/auth/login` — this keeps the session and cookie handling consistent with NextAuth's lifecycle. Registration, OTP, and every other authenticated API call afterward do go through RTK Query normally.

---

## 🔄 Step 3 — Session-to-Redux Sync Hook

```typescript
// features/auth/hooks/use-auth-sync.ts
'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useAppDispatch } from '@/store/hooks';
import { setCredentials, clearCredentials } from '@/store/slices/auth.slice';

export function useAuthSync() {
  const { data: session, status } = useSession();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (status === 'loading') return;

    if (session?.accessToken && session.user) {
      dispatch(setCredentials({
        user: { id: session.user.id!, email: session.user.email ?? null, phone: null, role: 'CLIENT' },
        accessToken: session.accessToken,
      }));
    } else {
      dispatch(clearCredentials());
    }
  }, [session, status, dispatch]);
}
```

```typescript
// app/(dashboard)/layout.tsx (addition)
'use client';
// Note: this requires splitting the layout into a server shell + client wrapper,
// since useAuthSync is a client-only hook but the session redirect check stays server-side

import { useAuthSync } from '@/features/auth/hooks/use-auth-sync';

function DashboardClientShell({ children }: { children: React.ReactNode }) {
  useAuthSync();
  return <>{children}</>;
}
```

> ⚠️ **`useAuthSync` must run inside `StoreProvider`, not before it.** Since the hook dispatches to the Redux store, it needs `useAppDispatch` to resolve to a real store instance — calling it outside the provider tree throws immediately. Place the client shell component that calls this hook as a child of `<StoreProvider>`, never a sibling or ancestor.

---

## 📝 Step 4 — Login & Register Forms

```typescript
// features/auth/components/login-form.tsx
'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn('credentials', { email, password, redirect: false });

    if (result?.error) {
      setError('Invalid email or password');
      setLoading(false);
      return;
    }
    router.push('/dashboard');
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-3">
      <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <p className="text-xs text-red-400">{error}</p>}
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Signing in...' : 'Sign in'}
      </Button>
      <Button type="button" variant="outline" className="w-full" onClick={() => signIn('google', { callbackUrl: '/dashboard' })}>
        Continue with Google
      </Button>
    </form>
  );
}
```

```typescript
// features/auth/components/register-form.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRegisterMutation } from '@/store/api/endpoints/auth.endpoints';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function RegisterForm() {
  const router = useRouter();
  const [register, { isLoading, error }] = useRegisterMutation();
  const [form, setForm] = useState({ email: '', password: '' });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = await register({ ...form, role: 'CLIENT' }).unwrap();
    router.push(`/register/verify-otp?identifier=${encodeURIComponent(form.email)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-3">
      <Input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      <Input type="password" placeholder="Password (min 8 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      {error && <p className="text-xs text-red-400">Registration failed — try a different email</p>}
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Creating account...' : 'Create account'}
      </Button>
    </form>
  );
}
```

> ⚠️ **Two different patterns for two different actions, deliberately.** Login uses NextAuth's `signIn()` because NextAuth owns session lifecycle. Registration uses a plain RTK Query mutation because it's a one-off API call with no session implications until after OTP verification succeeds. Don't try to unify these into a single pattern — they're solving genuinely different problems.

---

## 🔢 Step 5 — OTP Verification

```typescript
// app/(auth)/register/verify-otp/page.tsx
'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useVerifyOtpMutation, useResendOtpMutation } from '@/store/api/endpoints/auth.endpoints';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function VerifyOtpPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const identifier = searchParams.get('identifier') ?? '';

  const [code, setCode] = useState('');
  const [verifyOtp, { isLoading, error }] = useVerifyOtpMutation();
  const [resendOtp] = useResendOtpMutation();

  async function handleVerify() {
    await verifyOtp({ identifier, code }).unwrap();
    router.push('/login?verified=true');
  }

  return (
    <div className="w-full max-w-sm space-y-3">
      <p className="text-xs text-[--color-text-secondary]">
        Enter the 6-digit code sent to <span className="text-white">{identifier}</span>
      </p>
      <Input value={code} onChange={(e) => setCode(e.target.value)} maxLength={6} placeholder="000000" />
      {error && <p className="text-xs text-red-400">Invalid or expired code</p>}
      <Button onClick={handleVerify} disabled={isLoading || code.length !== 6} className="w-full">
        Verify code
      </Button>
      <button onClick={() => resendOtp({ identifier })} className="text-xs text-[--color-brand-600]">
        Resend code
      </button>
    </div>
  );
}
```

> ⚠️ **The `identifier` query param is read from the URL, not Redux state.** At this point in the flow, the user isn't authenticated yet — there's no Redux session to read from. Passing the identifier through the URL between the register and verify-otp pages is the correct lightweight approach here; don't reach for Redux state to solve a problem this small.

---

## 📡 API Reference

| Method | Endpoint | Pattern used |
|---|---|---|
| POST | `/auth/register` | RTK Query mutation |
| POST | `/auth/otp/verify` | RTK Query mutation |
| POST | `/auth/otp/resend` | RTK Query mutation |
| POST | `/auth/login` | NextAuth `signIn('credentials')` |
| — | Google OAuth | NextAuth `signIn('google')` |

---

## ✅ Verification Checklist

- [ ] Registering a new account calls `/auth/register` and redirects to the OTP verification page with the identifier in the URL
- [ ] Entering the correct OTP code verifies successfully and redirects to `/login`
- [ ] Entering an incorrect OTP code shows an inline error without navigating away
- [ ] "Resend code" triggers a new OTP send (check the backend's BullMQ notifications queue)
- [ ] Logging in with valid credentials populates `session.accessToken` and, via `useAuthSync`, the Redux `auth` slice
- [ ] Logging in with invalid credentials shows an inline error and does not navigate
- [ ] Google OAuth sign-in completes and lands on `/dashboard` with a valid session

---

## ⚠️ Common Pitfalls

> **Pitfall: forgetting `redirect: false` on the `signIn('credentials', ...)` call.**
> Without it, NextAuth performs its own redirect on success or failure, which fights with the manual `router.push('/dashboard')` call and can produce a confusing double-navigation or a flash of an intermediate error page even on successful login.

> **Pitfall: racing `useAuthSync` against the first RTK Query call.**
> If a component fires an RTK Query request in the same render cycle where `useAuthSync` is still dispatching `setCredentials`, the very first request might go out without the Authorization header. This is rarely a real problem in practice (React batches the effect before the next paint), but if you see an occasional 401 immediately after login, check whether a component is firing a query before the auth sync effect has committed.

---

## ➡️ Next Phase

Move to **Client Phase 3 — Search & Discovery**, the first phase with real RTK Query data-fetching against the caregiver search endpoints built in backend Phase 4.

---

*Last updated: June 2026*## Refrences

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/overall-project-structure.md