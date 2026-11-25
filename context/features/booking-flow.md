# Client Phase 4 — Booking Flow

> Multi-step booking flow · Booking Redux slice · Estimate calculation · Booking management
> **Estimated time:** ~3 days

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Booking Flow Slice](#-step-1--booking-flow-slice)
- [Step 2 — Bookings RTK Query Endpoints](#-step-2--bookings-rtk-query-endpoints)
- [Step 3 — Booking Step Indicator & Form](#-step-3--booking-step-indicator--form)
- [Step 4 — Estimate & Confirmation Step](#-step-4--estimate--confirmation-step)
- [Step 5 — Bookings Dashboard (Tabs)](#-step-5--bookings-dashboard-tabs)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

This phase builds the multi-step booking creation flow — selecting a caregiver, choosing service details, reviewing the cost estimate — stopping just short of payment, which is built in Client Phase 5. The `BookingFlowSlice` here holds the in-progress booking state across steps before it ever touches the backend, then hands off to RTK Query once the booking is actually created.

---

## 🗂️ Step 1 — Booking Flow Slice

```typescript
// store/slices/booking.slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type BookingStep = 'caregiver' | 'form' | 'estimate' | 'payment' | 'confirmed';

interface BookingFormData {
  workerId: string | null;
  categoryId: string;
  scheduledStart: string;
  durationHours: number;
  careAddress: string;
  careRequirements: string;
}

interface BookingFlowState {
  step: BookingStep;
  form: BookingFormData;
  estimate: { totalAmountKobo: string } | null;
  bookingId: string | null;
}

const initialForm: BookingFormData = {
  workerId: null,
  categoryId: '',
  scheduledStart: '',
  durationHours: 4,
  careAddress: '',
  careRequirements: '',
};

const initialState: BookingFlowState = {
  step: 'caregiver',
  form: initialForm,
  estimate: null,
  bookingId: null,
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    selectCaregiver: (state, action: PayloadAction<string>) => {
      state.form.workerId = action.payload;
      state.step = 'form';
    },
    updateForm: (state, action: PayloadAction<Partial<BookingFormData>>) => {
      state.form = { ...state.form, ...action.payload };
    },
    setEstimate: (state, action: PayloadAction<{ totalAmountKobo: string }>) => {
      state.estimate = action.payload;
      state.step = 'estimate';
    },
    bookingCreated: (state, action: PayloadAction<string>) => {
      state.bookingId = action.payload;
      state.step = 'payment';
    },
    bookingConfirmed: (state) => {
      state.step = 'confirmed';
    },
    resetBookingFlow: () => initialState,
  },
});

export const { selectCaregiver, updateForm, setEstimate, bookingCreated, bookingConfirmed, resetBookingFlow } = bookingSlice.actions;
export default bookingSlice.reducer;

export const selectBookingFlow = (state: { booking: BookingFlowState }) => state.booking;
```

> ⚠️ **`resetBookingFlow` must be dispatched explicitly when a client navigates away from an in-progress booking, or when a booking flow completes successfully.** Without this, leftover state from a previous booking attempt (a stale `workerId`, an old `careAddress`) would silently pre-fill the form the next time the client starts a new booking, which reads as a confusing bug rather than a convenience. Wire this into the booking flow's unmount or success paths explicitly — don't rely on a fresh page load to clear it, since Redux state persists across client-side navigations.

---

## 📡 Step 2 — Bookings RTK Query Endpoints

```typescript
// store/api/endpoints/bookings.endpoints.ts
import { caregiverngApi } from '../caregiverng.api';

export interface Booking {
  id: string;
  workerId: string;
  workerName: string;
  categoryName: string;
  status: 'PENDING' | 'ACCEPTED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';
  scheduledStart: string;
  durationHours: number;
  totalAmountKobo: string;
  careAddress: string;
}

interface CreateBookingDto {
  workerId: string;
  categoryId: string;
  scheduledStart: string;
  durationHours: number;
  careAddress: string;
  careRequirements?: string;
}

export const bookingsEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    getMyBookings: build.query<Booking[], { status?: string }>({
      query: (params) => ({ url: '/bookings', params }),
      providesTags: (result) =>
        result ? [...result.map(({ id }) => ({ type: 'Booking' as const, id })), 'Booking'] : ['Booking'],
    }),
    getBookingDetail: build.query<Booking, string>({
      query: (id) => `/bookings/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Booking', id }],
    }),
    createBooking: build.mutation<Booking, CreateBookingDto>({
      query: (body) => ({ url: '/bookings', method: 'POST', body }),
      invalidatesTags: ['Booking'],
    }),
    cancelBooking: build.mutation<void, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: `/bookings/${id}/cancel`, method: 'PATCH', body: { reason } }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Booking', id }, 'Booking'],
    }),
  }),
});

export const { useGetMyBookingsQuery, useGetBookingDetailQuery, useCreateBookingMutation, useCancelBookingMutation } = bookingsEndpoints;
```

---

## 🪜 Step 3 — Booking Step Indicator & Form

```typescript
// features/booking/components/booking-steps.tsx
'use client';

import { useAppSelector } from '@/store/hooks';
import { selectBookingFlow } from '@/store/slices/booking.slice';

const STEPS = ['caregiver', 'form', 'estimate', 'payment', 'confirmed'] as const;

export function BookingSteps() {
  const { step } = useAppSelector(selectBookingFlow);
  const currentIndex = STEPS.indexOf(step);

  return (
    <div className="mb-4 flex items-center gap-1">
      {STEPS.map((s, i) => (
        <div key={s} className={`h-1 flex-1 rounded-full ${i <= currentIndex ? 'bg-[--color-brand-600]' : 'bg-[--color-background-tertiary]'}`} />
      ))}
    </div>
  );
}
```

```typescript
// features/booking/components/booking-form.tsx
'use client';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateForm, setEstimate, selectBookingFlow } from '@/store/slices/booking.slice';
import { useGetCaregiverProfileQuery } from '@/store/api/endpoints/caregivers.endpoints';

export function BookingForm() {
  const dispatch = useAppDispatch();
  const { form } = useAppSelector(selectBookingFlow);
  const { data: caregiver } = useGetCaregiverProfileQuery(form.workerId!, { skip: !form.workerId });

  const proceedToEstimate = () => {
    if (!caregiver) return;
    const totalAmountKobo = String(Math.round(Number(caregiver.hourlyRateKobo) * form.durationHours));
    dispatch(setEstimate({ totalAmountKobo }));
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs text-[--color-text-secondary]">Service date &amp; time</label>
        <input type="datetime-local" value={form.scheduledStart}
               onChange={(e) => dispatch(updateForm({ scheduledStart: e.target.value }))}
               className="w-full rounded-md border px-2.5 py-1.5 text-xs" />
      </div>

      <div>
        <label className="mb-1 block text-xs text-[--color-text-secondary]">Duration (hours)</label>
        <input type="number" min={1} value={form.durationHours}
               onChange={(e) => dispatch(updateForm({ durationHours: Number(e.target.value) }))}
               className="w-full rounded-md border px-2.5 py-1.5 text-xs" />
      </div>

      <div>
        <label className="mb-1 block text-xs text-[--color-text-secondary]">Care address</label>
        <input value={form.careAddress} onChange={(e) => dispatch(updateForm({ careAddress: e.target.value }))}
               className="w-full rounded-md border px-2.5 py-1.5 text-xs" />
      </div>

      <div>
        <label className="mb-1 block text-xs text-[--color-text-secondary]">Care requirements (optional)</label>
        <textarea value={form.careRequirements} onChange={(e) => dispatch(updateForm({ careRequirements: e.target.value }))}
                  rows={3} className="w-full rounded-md border px-2.5 py-1.5 text-xs" />
      </div>

      <button onClick={proceedToEstimate} disabled={!form.scheduledStart || !form.careAddress}
              className="w-full rounded-md bg-[--color-brand-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
        Continue
      </button>
    </div>
  );
}
```

> ⚠️ **The estimate calculation here (`hourlyRateKobo * durationHours`) is a client-side preview only — it is never trusted as the actual booking amount.** Backend Phase 5's `BookingsService.create` recalculates this identical formula server-side, inside the same database transaction that checks slot availability, and that server-calculated value is what actually gets persisted to the `bookings` table. This frontend estimate exists purely so the client sees a cost before committing to the next step; if the worker's rate happens to change in the moment between this preview and the actual booking submission, the backend's number — not this one — is what the client is charged.

---

## 💵 Step 4 — Estimate & Confirmation Step

```typescript
// features/booking/components/booking-estimate.tsx
'use client';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { bookingCreated, selectBookingFlow } from '@/store/slices/booking.slice';
import { useCreateBookingMutation } from '@/store/api/endpoints/bookings.endpoints';
import { useGetCaregiverProfileQuery } from '@/store/api/endpoints/caregivers.endpoints';

export function BookingEstimate() {
  const dispatch = useAppDispatch();
  const { form, estimate } = useAppSelector(selectBookingFlow);
  const { data: caregiver } = useGetCaregiverProfileQuery(form.workerId!, { skip: !form.workerId });
  const [createBooking, { isLoading, error }] = useCreateBookingMutation();

  const confirm = async () => {
    const result = await createBooking({
      workerId: form.workerId!,
      categoryId: form.categoryId,
      scheduledStart: form.scheduledStart,
      durationHours: form.durationHours,
      careAddress: form.careAddress,
      careRequirements: form.careRequirements || undefined,
    }).unwrap();
    dispatch(bookingCreated(result.id));
  };

  if (!caregiver || !estimate) return null;

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="text-[--color-text-secondary]">{caregiver.fullName} · {form.durationHours}hrs</span>
        <span>₦{(Number(caregiver.hourlyRateKobo) / 100).toLocaleString()}/hr</span>
      </div>
      <div className="mb-4 flex items-center justify-between border-t border-[--color-border-tertiary] pt-3">
        <span className="text-xs font-medium">Total</span>
        <span className="text-base font-medium text-[--color-verified]">₦{(Number(estimate.totalAmountKobo) / 100).toLocaleString()}</span>
      </div>

      {error && <p className="mb-2 text-[11px] text-red-400">This time slot is no longer available — please choose another.</p>}

      <button onClick={confirm} disabled={isLoading}
              className="w-full rounded-md bg-[--color-brand-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
        {isLoading ? 'Sending request...' : 'Send booking request'}
      </button>
    </div>
  );
}
```

> ⚠️ **The slot-conflict error message is hardcoded here rather than dynamically reading the backend's actual error text.** Backend Phase 5 returns a 400 with the message "This time slot is no longer available" specifically for the race-condition conflict check — this frontend's hardcoded copy happens to match that exact case. If the backend's error catalogue for this endpoint expands (e.g. a different validation failure with a different message), switch to surfacing `error.data?.error?.message` dynamically rather than letting this hardcoded string silently become wrong for new error cases.

---

## 📑 Step 5 — Bookings Dashboard (Tabs)

```typescript
// app/(dashboard)/bookings/page.tsx
'use client';

import { useState } from 'react';
import { useGetMyBookingsQuery } from '@/store/api/endpoints/bookings.endpoints';
import { BookingCard } from '@/features/booking/components/booking-card';

const TABS = [
  { label: 'Upcoming', status: 'CONFIRMED' },
  { label: 'Active', status: 'IN_PROGRESS' },
  { label: 'Completed', status: 'COMPLETED' },
  { label: 'Cancelled', status: 'CANCELLED' },
];

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState(TABS[0].status);
  const { data: bookings, isLoading } = useGetMyBookingsQuery({ status: activeTab });

  return (
    <div>
      <div className="mb-3 flex gap-1 border-b border-[--color-border-tertiary]">
        {TABS.map((tab) => (
          <button key={tab.status} onClick={() => setActiveTab(tab.status)}
                  className={`border-b-2 px-3 py-1.5 text-xs ${activeTab === tab.status ? 'border-[--color-brand-600] text-[--color-brand-600]' : 'border-transparent text-[--color-text-secondary]'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? <BookingsSkeleton /> : bookings?.map((b) => <BookingCard key={b.id} booking={b} />)}
    </div>
  );
}

function BookingsSkeleton() {
  return <div className="h-32 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;
}
```

```typescript
// features/booking/components/booking-card.tsx
'use client';

import { useState } from 'react';
import { Booking, useCancelBookingMutation } from '@/store/api/endpoints/bookings.endpoints';

const STATUS_COLOR: Record<string, string> = {
  CONFIRMED: 'bg-[--color-brand-100] text-[--color-brand-900]',
  PENDING: 'bg-[--color-pending]/20 text-[--color-pending]',
  COMPLETED: 'bg-[--color-background-tertiary] text-[--color-text-secondary]',
};

export function BookingCard({ booking }: { booking: Booking }) {
  const [cancelBooking, { isLoading }] = useCancelBookingMutation();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="mb-2 rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium">{booking.workerName} <span className={`ml-1 rounded-full px-2 py-0.5 text-[10px] ${STATUS_COLOR[booking.status] ?? ''}`}>{booking.status}</span></span>
        <span className="text-xs font-medium text-[--color-verified]">₦{(Number(booking.totalAmountKobo) / 100).toLocaleString()}</span>
      </div>
      <p className="mt-1 text-[11px] text-[--color-text-secondary]">{booking.categoryName} · {new Date(booking.scheduledStart).toLocaleString()}</p>

      {['PENDING', 'ACCEPTED', 'CONFIRMED'].includes(booking.status) && (
        confirming ? (
          <div className="mt-2 flex gap-2">
            <button onClick={() => cancelBooking({ id: booking.id, reason: 'Client cancelled' })} disabled={isLoading}
                    className="rounded-md bg-red-900/30 px-2.5 py-1 text-[11px] text-red-400">
              Confirm cancel
            </button>
            <button onClick={() => setConfirming(false)} className="rounded-md border px-2.5 py-1 text-[11px]">Back</button>
          </div>
        ) : (
          <button onClick={() => setConfirming(true)} className="mt-2 text-[11px] text-red-400">Cancel booking</button>
        )
      )}
    </div>
  );
}
```

> ⚠️ **The cancel button only appears for bookings in a cancellable status — never for `COMPLETED`, `CANCELLED`, or `DISPUTED` bookings.** This mirrors backend Phase 5's `cancel` service guard, which throws a 400 for exactly those terminal statuses. Showing a cancel button that would always fail is worse than not showing one at all; the frontend's conditional rendering here is a direct reflection of the backend's actual state machine, not an arbitrary UX choice.

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/bookings` | Create a booking request |
| GET | `/bookings` | List own bookings (filtered by status) |
| GET | `/bookings/:id` | Single booking detail |
| PATCH | `/bookings/:id/cancel` | Cancel a booking |

---

## ✅ Verification Checklist

- [ ] Selecting a caregiver from the profile page advances the booking flow to the form step
- [ ] Submitting the form with a valid date and address advances to the estimate step with the correct calculated total
- [ ] Confirming the booking calls `POST /bookings` and advances to the payment step (built in Phase 5) on success
- [ ] Attempting to book an already-taken slot (simulate by booking the same slot twice quickly) surfaces the conflict error without crashing the flow
- [ ] Bookings dashboard tabs correctly filter by status
- [ ] Cancel button only appears for PENDING, ACCEPTED, and CONFIRMED bookings
- [ ] Cancelling a booking requires the two-step inline confirmation and updates the list afterward via tag invalidation
- [ ] Navigating away from an in-progress booking flow and starting a new one shows a fresh, empty form — not leftover data from the previous attempt

---

## ⚠️ Common Pitfalls

> **Pitfall: forgetting to dispatch `resetBookingFlow` after a successful booking or on flow abandonment.**
> This is called out in Step 1's warning specifically because it's easy to build and test the happy path (single booking, page refresh between tests) without ever noticing that Redux state persists across client-side navigation within the same session. Test the actual bug scenario explicitly: complete one booking, then immediately start a second one without refreshing the page.

> **Pitfall: displaying the client-side estimate as if it were guaranteed, without handling the case where the backend rejects the booking for a reason unrelated to the estimate math.**
> The estimate step shows a calculated total, but that number is informational only — the actual source of truth is whatever the backend persists when `createBooking` succeeds. Don't build any downstream UI (like the payment step in Phase 5) that re-derives the amount from the client-side `estimate` state instead of the `Booking` object returned by the `createBooking` mutation or fetched via `getBookingDetail`.

---

## ➡️ Next Phase

Move to **Client Phase 5 — Payments**, which picks up exactly where this phase leaves off — a booking in `ACCEPTED` status, waiting for the client to complete payment via Paystack.

---

## Refrences

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/overall-project-structure.md