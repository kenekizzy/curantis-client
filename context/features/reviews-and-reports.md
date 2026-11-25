# Client Phase 6 — Reviews & Reporting

> Review submission with 48hr edit window · Incident reporting · Safeguarding escalation
> **Estimated time:** ~2 days

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Reviews RTK Query Endpoints](#-step-1--reviews-rtk-query-endpoints)
- [Step 2 — Review Prompt & Form](#-step-2--review-prompt--form)
- [Step 3 — Review Edit Window Countdown](#-step-3--review-edit-window-countdown)
- [Step 4 — Incident Report Form](#-step-4--incident-report-form)
- [Step 5 — Report Status Tracking](#-step-5--report-status-tracking)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

This phase closes the trust loop on the client side: leaving a review once a booking is `COMPLETED`, with the 48-hour edit window from backend Phase 7 surfaced clearly, and the incident reporting flow that routes safeguarding-category reports to immediate admin escalation. Both features are tag-invalidation-driven through RTK Query, automatically refreshing the caregiver's public rating wherever it's displayed elsewhere in the app.

---

## 📡 Step 1 — Reviews RTK Query Endpoints

```typescript
// store/api/endpoints/reviews.endpoints.ts
import { caregiverngApi } from '../caregiverng.api';

interface CreateReviewDto {
  bookingId: string;
  rating: number;
  body?: string;
}

export const reviewsEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    submitReview: build.mutation<{ id: string; createdAt: string }, CreateReviewDto>({
      query: (body) => ({ url: '/reviews', method: 'POST', body }),
      invalidatesTags: (_result, _error, { bookingId }) => [
        'Review',
        { type: 'Booking', id: bookingId },
        'Caregiver', // refresh search results and profile pages showing this worker's rating
      ],
    }),
    updateReview: build.mutation<void, { id: string; rating?: number; body?: string }>({
      query: ({ id, ...body }) => ({ url: `/reviews/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Review', 'Caregiver'],
    }),
  }),
});

export const { useSubmitReviewMutation, useUpdateReviewMutation } = reviewsEndpoints;
```

> ⚠️ **`invalidatesTags` includes `'Caregiver'`, not just `'Review'` and the specific booking.** This is the same cross-feature cache invalidation pattern flagged in Client Phase 3 — a new review changes the worker's `avgRating`, which is displayed on the search grid (`searchCaregivers`), the worker's individual profile (`getCaregiverProfile`), and potentially other places. Tagging broadly here means every one of those views automatically refetches in the background after a review is submitted, without this feature needing to know which other features exist or coordinate with them directly.

---

## ⭐ Step 2 — Review Prompt & Form

```typescript
// features/reviews/components/review-prompt.tsx
'use client';

import { useEffect, useState } from 'react';
import { Booking } from '@/store/api/endpoints/bookings.endpoints';
import { ReviewForm } from './review-form';

export function ReviewPrompt({ booking }: { booking: Booking & { completedAt?: string } }) {
  const [dismissed, setDismissed] = useState(false);
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    if (booking.status !== 'COMPLETED' || !booking.completedAt) return;
    const oneHourAfterCompletion = new Date(booking.completedAt).getTime() + 3_600_000;
    const timeUntilPrompt = oneHourAfterCompletion - Date.now();

    if (timeUntilPrompt <= 0) {
      setShouldShow(true);
    } else {
      const timeout = setTimeout(() => setShouldShow(true), timeUntilPrompt);
      return () => clearTimeout(timeout);
    }
  }, [booking.status, booking.completedAt]);

  if (!shouldShow || dismissed) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-[--radius-card] border border-[--color-border-tertiary] bg-[--color-background-secondary] p-5">
        <h2 className="mb-1 text-sm font-medium">How was your experience?</h2>
        <p className="mb-3 text-xs text-[--color-text-secondary]">Rate {booking.workerName} for this booking</p>
        <ReviewForm bookingId={booking.id} onComplete={() => setDismissed(true)} />
        <button onClick={() => setDismissed(true)} className="mt-2 w-full text-center text-[11px] text-[--color-text-tertiary]">
          Maybe later
        </button>
      </div>
    </div>
  );
}
```

```typescript
// features/reviews/components/review-form.tsx
'use client';

import { useState } from 'react';
import { useSubmitReviewMutation } from '@/store/api/endpoints/reviews.endpoints';

export function ReviewForm({ bookingId, onComplete }: { bookingId: string; onComplete: () => void }) {
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState('');
  const [submitReview, { isLoading, error }] = useSubmitReviewMutation();

  const submit = async () => {
    await submitReview({ bookingId, rating, body: body || undefined }).unwrap();
    onComplete();
  };

  return (
    <div>
      <div className="mb-3 flex justify-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button key={star} onClick={() => setRating(star)} className="text-xl">
            <span className={star <= rating ? 'text-[--color-pending]' : 'text-[--color-text-tertiary]'}>★</span>
          </button>
        ))}
      </div>

      <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={500}
                placeholder="Share your experience (optional)"
                className="mb-2 w-full rounded-md border px-2.5 py-1.5 text-xs" rows={3} />

      {error && <p className="mb-2 text-[11px] text-red-400">Could not submit review — try again</p>}

      <button onClick={submit} disabled={rating === 0 || isLoading}
              className="w-full rounded-md bg-[--color-brand-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
        {isLoading ? 'Submitting...' : 'Submit review'}
      </button>
    </div>
  );
}
```

> ⚠️ **The 1-hour delay before showing the review prompt is computed client-side from `completedAt`, scheduled with `setTimeout` rather than relying on a backend-pushed notification.** This matches the original PRD's product requirement exactly (CL-RV-01: "Review prompt appears in-app 1 hour after the booking is marked complete") — implementing it as a client-scheduled timeout means the prompt appears precisely when the client happens to be using the app within that window, without requiring a push notification infrastructure just for this one UX nicety. If the client isn't in the app when the hour elapses, the prompt simply shows immediately the next time they open a page rendering this component, since the `useEffect`'s time-remaining calculation handles the already-elapsed case.

---

## ⏱️ Step 3 — Review Edit Window Countdown

```typescript
// features/reviews/hooks/use-review-timer.ts
import { useState, useEffect } from 'react';
import { differenceInMinutes } from 'date-fns';

export function useReviewEditWindow(createdAt: string) {
  const deadline = new Date(new Date(createdAt).getTime() + 48 * 3_600_000);
  const [minutesLeft, setMinutesLeft] = useState(() => differenceInMinutes(deadline, new Date()));

  useEffect(() => {
    const interval = setInterval(() => setMinutesLeft(differenceInMinutes(deadline, new Date())), 60_000);
    return () => clearInterval(interval);
  }, [deadline]);

  return { canEdit: minutesLeft > 0, hoursLeft: Math.floor(minutesLeft / 60) };
}
```

```typescript
// features/reviews/components/review-list.tsx
'use client';

import { useReviewEditWindow } from '../hooks/use-review-timer';
import { useState } from 'react';
import { ReviewForm } from './review-form';

interface Review { id: string; bookingId: string; rating: number; body: string | null; createdAt: string; }

export function ReviewListItem({ review }: { review: Review }) {
  const { canEdit, hoursLeft } = useReviewEditWindow(review.createdAt);
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <ReviewForm bookingId={review.bookingId} onComplete={() => setEditing(false)} />;
  }

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
      <span className="text-xs text-[--color-pending]">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
      {review.body && <p className="mt-1 text-[11px] text-[--color-text-secondary]">{review.body}</p>}
      {canEdit && (
        <button onClick={() => setEditing(true)} className="mt-1.5 text-[10px] text-[--color-brand-600]">
          Edit ({hoursLeft}hrs left to edit)
        </button>
      )}
    </div>
  );
}
```

> ⚠️ **The edit button disappears entirely once `canEdit` becomes false — there is no disabled-but-visible state.** This matches backend Phase 7's `lockedAt` cron job, which runs hourly and physically locks reviews after 48 hours; an edit attempt past that point would fail server-side regardless of what the frontend shows. Hiding the control entirely once the window closes is more honest than showing a disabled button with no explanation, and it's consistent with how this app handles every other backend-enforced state boundary (the worker app's credential delete button, the booking cancel button) — hide the action when it's genuinely unavailable, rather than showing it disabled.

---

## 🚨 Step 4 — Incident Report Form

```typescript
// store/api/endpoints/reports.endpoints.ts
import { caregiverngApi } from '../caregiverng.api';

interface CreateReportDto {
  bookingId?: string;
  accusedId: string;
  category: string;
  description: string;
  imageUrls?: string[];
}

export const reportsEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    submitReport: build.mutation<{ referenceNumber: string }, CreateReportDto>({
      query: (body) => ({ url: '/reports', method: 'POST', body }),
    }),
    getMyReports: build.query<any[], void>({
      query: () => '/reports/me',
      providesTags: ['Report'] as any,
    }),
  }),
});

export const { useSubmitReportMutation, useGetMyReportsQuery } = reportsEndpoints;
```

```typescript
// features/reports/components/report-form.tsx
'use client';

import { useState } from 'react';
import { useSubmitReportMutation } from '@/store/api/endpoints/reports.endpoints';

const CATEGORIES = [
  { value: 'safety_concern', label: 'Safety concern' },
  { value: 'misconduct', label: 'Misconduct' },
  { value: 'no_show', label: 'No-show' },
  { value: 'quality_issue', label: 'Quality issue' },
  { value: 'fraud', label: 'Fraudulent activity' },
  { value: 'other', label: 'Other' },
];

const SAFEGUARDING_CATEGORIES = ['safety_concern', 'misconduct'];

export function ReportForm({ bookingId, accusedId }: { bookingId?: string; accusedId: string }) {
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [submitReport, { isLoading }] = useSubmitReportMutation();

  const isSafeguarding = SAFEGUARDING_CATEGORIES.includes(category);

  const submit = async () => {
    const result = await submitReport({ bookingId, accusedId, category, description }).unwrap();
    setSubmitted(result.referenceNumber);
  };

  if (submitted) {
    return (
      <div className="rounded-[--radius-card] border border-[--color-verified] bg-[--color-verified]/10 p-4 text-center">
        <p className="text-xs font-medium text-[--color-verified]">Report submitted</p>
        <p className="mt-1 text-[11px] text-[--color-text-secondary]">Reference: {submitted}</p>
      </div>
    );
  }

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <select value={category} onChange={(e) => setCategory(e.target.value)}
              className="mb-2 w-full rounded-md border px-2.5 py-1.5 text-xs">
        <option value="">Select a category</option>
        {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
      </select>

      {isSafeguarding && (
        <div className="mb-2 rounded-md bg-red-900/30 px-2.5 py-1.5 text-[11px] text-red-400">
          This category is routed for immediate admin review.
        </div>
      )}

      <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000}
                placeholder="Describe what happened"
                className="mb-3 w-full rounded-md border px-2.5 py-1.5 text-xs" rows={4} />

      <button onClick={submit} disabled={!category || !description || isLoading}
              className="w-full rounded-md bg-red-900/30 py-1.5 text-xs font-medium text-red-400 disabled:opacity-50">
        {isLoading ? 'Submitting...' : 'Submit report'}
      </button>
    </div>
  );
}
```

> ⚠️ **`SAFEGUARDING_CATEGORIES` is duplicated here as a frontend constant matching backend Phase 7's identical list (`['safety_concern', 'misconduct']`).** This is purely informational — showing the client a heads-up that their report will be escalated immediately — and has zero bearing on whether the actual escalation happens, which is entirely backend logic firing the `report.escalated` event regardless of what this frontend constant says. If the backend's safeguarding category list ever changes, update this constant to match for UX accuracy, but understand that forgetting to update it would only affect this informational banner, not the actual escalation behavior.

---

## 📋 Step 5 — Report Status Tracking

```typescript
// app/(dashboard)/reports/page.tsx
'use client';

import { useGetMyReportsQuery } from '@/store/api/endpoints/reports.endpoints';

const STATUS_LABEL: Record<string, string> = {
  OPEN: 'Under review',
  UNDER_REVIEW: 'Under review',
  RESOLVED: 'Resolved',
  ESCALATED: 'Escalated',
};

export default function MyReportsPage() {
  const { data: reports, isLoading } = useGetMyReportsQuery();

  if (isLoading) return <div className="h-32 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;
  if (!reports?.length) return <p className="text-xs text-[--color-text-secondary]">No reports submitted</p>;

  return (
    <div className="space-y-2">
      {reports.map((report) => (
        <div key={report.id} className="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
          <div className="flex items-center justify-between text-xs">
            <span>Ref: {report.id}</span>
            <span className="text-[--color-text-secondary]">{STATUS_LABEL[report.status]}</span>
          </div>
          <p className="mt-1 text-[11px] text-[--color-text-secondary]">{report.category}</p>
        </div>
      ))}
    </div>
  );
}
```

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/reviews` | Submit a review for a completed booking |
| PATCH | `/reviews/:id` | Edit own review (within 48hr window) |
| POST | `/reports` | Submit an incident report |
| GET | `/reports/me` | List own submitted reports |

---

## ✅ Verification Checklist

- [ ] Review prompt does not appear immediately after a booking completes — confirm it respects the 1-hour delay (test by adjusting `completedAt` to a past timestamp in dev to skip the wait)
- [ ] Submitting a review with `rating === 0` is blocked client-side (button stays disabled)
- [ ] After submitting a review, the corresponding caregiver's rating updates on their profile page and in search results, confirming the `'Caregiver'` tag invalidation works
- [ ] Edit button on a review disappears entirely once the 48-hour window has passed (test with a review `createdAt` more than 48 hours in the past)
- [ ] Selecting `safety_concern` or `misconduct` in the report form shows the escalation notice banner
- [ ] Submitting a report returns a reference number and shows the confirmation state
- [ ] My Reports page correctly lists previously submitted reports with their current status

---

## ⚠️ Common Pitfalls

> **Pitfall: forgetting to invalidate the `'Caregiver'` tag on review submission, leaving stale ratings visible elsewhere in the app.**
> It's easy to test review submission in isolation (does the review form work?) without checking whether the rating update actually propagates to the search page or profile page the client might navigate back to. Always verify the cross-feature invalidation explicitly, not just the immediate mutation success.

> **Pitfall: building report category logic that assumes the safeguarding list never changes without checking both the frontend constant and the backend's actual behavior independently.**
> Because this frontend constant is purely cosmetic (per the warning in Step 4), a mismatch between it and the backend's real list wouldn't show up as a functional bug — reports would still escalate correctly server-side even if this frontend banner failed to display for a category that should have shown it. This kind of silent drift is exactly the sort of thing that's easy to miss in testing; periodically cross-check this constant against backend Phase 7's actual `SAFEGUARDING_CATEGORIES` definition.

---

## ➡️ Next Phase

Move to **Client Phase 7 — Notifications**, which surfaces the booking, payment, and review-related events generated throughout Phases 4 through 6 as an in-app notification feed.

---

## Refrences

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/overall-project-structure.md