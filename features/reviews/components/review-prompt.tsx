"use client";

import { useEffect, useState } from "react";
import type { Booking } from "@/store/api/endpoints/bookings.endpoints";
import type { Review } from "@/store/api/endpoints/reviews.endpoints";
import { ReviewForm } from "./review-form";
import { ReviewListItem } from "./review-list";

function isPromptDue(booking: Booking): boolean {
  if (booking.status !== "COMPLETED" || !booking.completedAt) return false;
  const oneHourAfterCompletion =
    new Date(booking.completedAt).getTime() + 3_600_000;
  return oneHourAfterCompletion - Date.now() <= 0;
}

export function ReviewPrompt({ booking }: { booking: Booking }) {
  const [dismissed, setDismissed] = useState(false);
  // Computed eagerly so an already-elapsed deadline shows the prompt on the
  // very first render, instead of defaulting to false and correcting via an
  // effect (which would mean a synchronous setState call inside the effect).
  const [shouldShow, setShouldShow] = useState(() => isPromptDue(booking));
  const [submittedReview, setSubmittedReview] = useState<Review | null>(null);

  useEffect(() => {
    if (shouldShow || booking.status !== "COMPLETED" || !booking.completedAt) {
      return;
    }
    const oneHourAfterCompletion =
      new Date(booking.completedAt).getTime() + 3_600_000;
    const timeUntilPrompt = oneHourAfterCompletion - Date.now();
    const timeout = setTimeout(() => setShouldShow(true), timeUntilPrompt);
    return () => clearTimeout(timeout);
  }, [booking.status, booking.completedAt, shouldShow]);

  if (!shouldShow || dismissed) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-card border border-border bg-card p-5">
        {submittedReview ? (
          <>
            <h2 className="mb-2 text-sm font-medium">Thanks for your feedback</h2>
            <ReviewListItem review={submittedReview} />
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="mt-2 w-full text-center text-[11px] text-muted-foreground"
            >
              Done
            </button>
          </>
        ) : (
          <>
            <h2 className="mb-1 text-sm font-medium">How was your experience?</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              Rate {booking.workerName} for this booking
            </p>
            <ReviewForm
              bookingId={booking.id}
              onComplete={(review) => setSubmittedReview(review ?? null)}
            />
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="mt-2 w-full text-center text-[11px] text-muted-foreground"
            >
              Maybe later
            </button>
          </>
        )}
      </div>
    </div>
  );
}
