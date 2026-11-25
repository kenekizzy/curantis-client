"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { useReviewEditWindow } from "../hooks/use-review-timer";
import { ReviewForm } from "./review-form";
import type { Review } from "@/store/api/endpoints/reviews.endpoints";

export function ReviewListItem({ review }: { review: Review }) {
  const { canEdit, hoursLeft } = useReviewEditWindow(review.createdAt);
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <ReviewForm bookingId={review.bookingId} onComplete={() => setEditing(false)} />
    );
  }

  return (
    <div className="rounded-card border border-border p-3">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`size-3.5 ${
              star <= review.rating
                ? "fill-current text-pending"
                : "text-muted-foreground"
            }`}
          />
        ))}
      </div>
      {review.body ? (
        <p className="mt-1 text-[11px] text-muted-foreground">{review.body}</p>
      ) : null}
      {canEdit ? (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="mt-1.5 text-[10px] text-brand-600"
        >
          Edit ({hoursLeft}hrs left to edit)
        </button>
      ) : null}
    </div>
  );
}
