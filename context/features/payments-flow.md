# Client Phase 5 — Payments

> Paystack inline integration · Payment Redux slice · Refund visibility
> **Estimated time:** ~2-3 days

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Payment Slice](#-step-1--payment-slice)
- [Step 2 — Payments RTK Query Endpoints](#-step-2--payments-rtk-query-endpoints)
- [Step 3 — Paystack Inline Hook](#-step-3--paystack-inline-hook)
- [Step 4 — Booking Payment Component](#-step-4--booking-payment-component)
- [Step 5 — Booking Confirmed Screen & Refund Display](#-step-5--booking-confirmed-screen--refund-display)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

This phase picks up exactly where Client Phase 4 leaves off: a booking exists in `ACCEPTED` status, and the client needs to pay before it becomes `CONFIRMED`. The actual payment confirmation happens via the Paystack webhook on the backend (built in backend Phase 6) — this frontend's job is to launch the Paystack inline payment modal, handle the success/cancel callbacks, and then poll or refetch until the booking's status reflects the webhook having landed.

---

## 🗂️ Step 1 — Payment Slice

```typescript
// store/slices/payment.slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed';

interface PaymentState {
  status: PaymentStatus;
  gatewayRef: string | null;
  error: string | null;
}

const initialState: PaymentState = {
  status: 'idle',
  gatewayRef: null,
  error: null,
};

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    paymentInitiated: (state, action: PayloadAction<string>) => {
      state.status = 'processing';
      state.gatewayRef = action.payload;
      state.error = null;
    },
    paymentSucceeded: (state) => {
      state.status = 'success';
    },
    paymentFailed: (state, action: PayloadAction<string>) => {
      state.status = 'failed';
      state.error = action.payload;
    },
    paymentReset: () => initialState,
  },
});

export const { paymentInitiated, paymentSucceeded, paymentFailed, paymentReset } = paymentSlice.actions;
export default paymentSlice.reducer;

export const selectPaymentState = (state: { payment: PaymentState }) => state.payment;
```

> ⚠️ **`paymentSucceeded` reflects the Paystack inline widget's client-side success callback, which is not the same event as the backend actually confirming the booking.** Paystack's `onSuccess` callback fires the moment the card charge succeeds from the browser's perspective — but the booking only truly moves to `CONFIRMED` once the backend's webhook handler from backend Phase 6 processes the `charge.success` event server-side, which can lag the client-side callback by a second or two. This slice's `status: 'success'` means "the payment popup reported success," not "the booking is confirmed" — Step 4 below handles that distinction explicitly with a polling step.

---

## 📡 Step 2 — Payments RTK Query Endpoints

```typescript
// store/api/endpoints/payments.endpoints.ts
import { caregiverngApi } from '../caregiverng.api';

interface InitiatePaymentResponse {
  authorizationUrl: string;
  reference: string;
  amountKobo: string;
  clientEmail: string;
}

export const paymentsEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    initiatePayment: build.mutation<InitiatePaymentResponse, { bookingId: string }>({
      query: (body) => ({ url: '/payments/initiate', method: 'POST', body }),
    }),
  }),
});

export const { useInitiatePaymentMutation } = paymentsEndpoints;
```

> ⚠️ **There is no `confirmPayment` mutation here, deliberately.** The frontend never tells the backend "the payment succeeded" — that would be trusting client-reported state for something with real financial consequences. The backend's webhook handler is the only path by which a payment's status actually changes server-side, exactly per the idempotent webhook pattern from backend Phase 6. This frontend's only job after launching Paystack is to find out, by refetching, whether the webhook has already landed.

---

## 💳 Step 3 — Paystack Inline Hook

```typescript
// features/booking/hooks/use-paystack.ts
'use client';

import { useCallback } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { paymentInitiated, paymentSucceeded, paymentFailed, paymentReset } from '@/store/slices/payment.slice';
import { useInitiatePaymentMutation } from '@/store/api/endpoints/payments.endpoints';

declare global {
  interface Window {
    PaystackPop: { setup: (config: any) => { openIframe: () => void } };
  }
}

export function usePaystack() {
  const dispatch = useAppDispatch();
  const [initiatePayment] = useInitiatePaymentMutation();

  const pay = useCallback(async (bookingId: string, onSuccess: () => void) => {
    dispatch(paymentReset());

    try {
      const result = await initiatePayment({ bookingId }).unwrap();
      dispatch(paymentInitiated(result.reference));

      const handler = window.PaystackPop.setup({
        key: process.env.NEXT_PUBLIC_PAYSTACK_KEY,
        email: result.clientEmail,
        amount: Number(result.amountKobo),
        reference: result.reference,
        currency: 'NGN',
        onSuccess: () => {
          dispatch(paymentSucceeded());
          onSuccess();
        },
        onCancel: () => {
          dispatch(paymentReset());
        },
      });

      handler.openIframe();
    } catch (err: any) {
      dispatch(paymentFailed(err.data?.error?.message ?? 'Could not start payment'));
    }
  }, [dispatch, initiatePayment]);

  return { pay };
}
```

```typescript
// app/(dashboard)/layout.tsx (addition)
import Script from 'next/script';

// Inside the layout's JSX, alongside StoreProvider:
<Script src="https://js.paystack.co/v1/inline.js" strategy="lazyOnload" />
```

> ⚠️ **The Paystack inline script loads at the dashboard layout level with `strategy="lazyOnload"`, not in the root layout.** Marketing pages never need Paystack; loading it there would be dead weight on every page view including ones that never touch payments. `lazyOnload` specifically defers loading until after the page is interactive, which is appropriate here since payment only happens several steps into an already-authenticated booking flow — there's no rush to have `window.PaystackPop` available on initial paint.

> ⚠️ **`amount: Number(result.amountKobo)` — Paystack's JS SDK expects the amount as a plain number in kobo, not a string and not Naira.** The backend's `BigIntSerializerInterceptor` from backend Phase 1 sends `amountKobo` as a string in the JSON response (because raw `BigInt` can't serialize to JSON), so this conversion back to `Number` is required at the exact point of calling Paystack's API — don't accidentally pass the string directly, and don't divide by 100 here, since this is the one place in the entire client app where the value genuinely needs to stay in kobo rather than convert to Naira for display.

---

## 💰 Step 4 — Booking Payment Component

```typescript
// features/booking/components/booking-payment.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBookingFlow, bookingConfirmed } from '@/store/slices/booking.slice';
import { selectPaymentState } from '@/store/slices/payment.slice';
import { usePaystack } from '../hooks/use-paystack';
import { useGetBookingDetailQuery } from '@/store/api/endpoints/bookings.endpoints';

export function BookingPayment() {
  const dispatch = useAppDispatch();
  const { bookingId } = useAppSelector(selectBookingFlow);
  const paymentState = useAppSelector(selectPaymentState);
  const { pay } = usePaystack();
  const [polling, setPolling] = useState(false);

  const { data: booking, refetch } = useGetBookingDetailQuery(bookingId!, {
    skip: !bookingId,
    pollingInterval: polling ? 2000 : 0,
  });

  useEffect(() => {
    if (booking?.status === 'CONFIRMED') {
      setPolling(false);
      dispatch(bookingConfirmed());
    }
  }, [booking?.status, dispatch]);

  const handlePay = () => {
    pay(bookingId!, () => setPolling(true));
  };

  if (polling || (paymentState.status === 'success' && booking?.status !== 'CONFIRMED')) {
    return (
      <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-6 text-center">
        <p className="text-xs text-[--color-text-secondary]">Confirming your payment...</p>
        <p className="mt-1 text-[10px] text-[--color-text-tertiary]">This usually takes a few seconds</p>
      </div>
    );
  }

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <p className="mb-3 text-xs text-[--color-text-secondary]">Complete payment to confirm your booking</p>

      {paymentState.status === 'failed' && (
        <p className="mb-2 text-[11px] text-red-400">{paymentState.error}</p>
      )}

      <button onClick={handlePay} className="w-full rounded-md bg-[--color-brand-600] py-1.5 text-xs font-medium text-white">
        Pay now
      </button>
    </div>
  );
}
```

> ⚠️ **The "Confirming your payment..." polling state is the bridge across the gap between Paystack's client-side success callback and the backend webhook actually landing.** `pollingInterval: polling ? 2000 : 0` only activates RTK Query's automatic polling once payment has genuinely been launched — without conditionally gating this, the booking detail query would poll constantly even before any payment attempt, wasting requests. The `useEffect` watching `booking?.status === 'CONFIRMED'` is what actually ends the polling and advances the booking flow, not the Paystack callback itself — this is the deliberate design choice flagged in Step 1's warning, made concrete here.

---

## ✅ Step 5 — Booking Confirmed Screen & Refund Display

```typescript
// features/booking/components/booking-confirmed.tsx
'use client';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBookingFlow, resetBookingFlow } from '@/store/slices/booking.slice';
import { useGetBookingDetailQuery } from '@/store/api/endpoints/bookings.endpoints';
import { useRouter } from 'next/navigation';

export function BookingConfirmed() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { bookingId } = useAppSelector(selectBookingFlow);
  const { data: booking } = useGetBookingDetailQuery(bookingId!, { skip: !bookingId });

  const done = () => {
    dispatch(resetBookingFlow());
    router.push('/bookings');
  };

  if (!booking) return null;

  return (
    <div className="rounded-[--radius-card] border border-[--color-verified] bg-[--color-verified]/10 p-6 text-center">
      <p className="mb-1 text-sm font-medium text-[--color-verified]">Booking confirmed</p>
      <p className="mb-4 text-xs text-[--color-text-secondary]">
        {booking.workerName} will arrive on {new Date(booking.scheduledStart).toLocaleString()}
      </p>
      <button onClick={done} className="rounded-md bg-[--color-brand-600] px-4 py-1.5 text-xs font-medium text-white">
        View my bookings
      </button>
    </div>
  );
}
```

### Refund status display (on a cancelled booking)

```typescript
// features/booking/components/refund-status-banner.tsx
'use client';

import { Booking } from '@/store/api/endpoints/bookings.endpoints';

export function RefundStatusBanner({ booking }: { booking: Booking & { refundStatus?: string; refundAmountKobo?: string } }) {
  if (booking.status !== 'CANCELLED' || !booking.refundAmountKobo) return null;

  return (
    <div className="rounded-md bg-[--color-pending]/10 px-3 py-2 text-[11px] text-[--color-pending]">
      Refund of ₦{(Number(booking.refundAmountKobo) / 100).toLocaleString()}{' '}
      {booking.refundStatus === 'COMPLETED' ? 'has been processed' : 'is being processed (3–5 business days)'}
    </div>
  );
}
```

> ⚠️ **`done()` dispatches `resetBookingFlow` before navigating away** — this is the explicit call-site for the cleanup flagged as a common pitfall back in Client Phase 4. The booking confirmation screen is the natural, expected end of a successful booking flow, making it the correct place to clear the in-progress state before the client moves on to viewing their bookings list.

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/payments/initiate` | Start payment for an accepted booking |
| GET | `/bookings/:id` | Poll booking status until CONFIRMED |

WebView/client-side: Paystack inline JS (`https://js.paystack.co/v1/inline.js`) — not a backend endpoint, loaded as a third-party script.

---

## ✅ Verification Checklist

- [ ] Clicking "Pay now" calls `POST /payments/initiate` and successfully opens the Paystack inline iframe
- [ ] Completing a test payment in Paystack's sandbox triggers the `onSuccess` callback and begins polling `GET /bookings/:id`
- [ ] The polling state correctly stops once the booking's status flips to `CONFIRMED` (verify the webhook actually landed by checking the backend logs or Neon directly)
- [ ] Cancelling the Paystack modal mid-payment resets the payment state cleanly, allowing a retry
- [ ] A failed payment initiation (e.g. simulate a 500 from `/payments/initiate`) surfaces an inline error message
- [ ] The booking confirmed screen correctly dispatches `resetBookingFlow` before navigating to `/bookings`
- [ ] A cancelled booking with an associated refund shows the refund banner with the correct amount and status wording

---

## ⚠️ Common Pitfalls

> **Pitfall: treating Paystack's `onSuccess` callback as proof the booking is confirmed.**
> This is the single most important conceptual point in this entire phase, repeated because it's the most common mistake: the callback firing means the card was charged from the browser's point of view, not that your backend has processed the webhook and updated the booking. Always poll or refetch and gate the "confirmed" UI state on the actual booking status from your own database, never on the payment gateway's client-side callback alone.

> **Pitfall: polling indefinitely if the webhook never arrives (network issue, backend down).**
> The current implementation has no timeout on the polling loop in Step 4 — in production, add a maximum poll count or elapsed-time cutoff (e.g. stop after 60 seconds) that surfaces a "We're still confirming your payment — check your bookings page in a few minutes" message rather than spinning forever. This MVP version intentionally keeps it simple, but flag this as a known gap to close before launch.

---

## ➡️ Next Phase

Move to **Client Phase 6 — Reviews & Reporting**, which picks up once a booking reaches `COMPLETED` status — the natural next milestone after the payment and service delivery this phase and Phase 4 together established.

---

## Refrences

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/overall-project-structure.md