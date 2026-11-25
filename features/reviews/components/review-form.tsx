"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { useSubmitReviewMutation } from "@/store/api/endpoints/reviews.endpoints";
import type { Review } from "@/store/api/endpoints/reviews.endpoints";
import { Button } from "@/components/ui/button";

export function ReviewForm({
  bookingId,
  onComplete,
}: {
  bookingId: string;
  onComplete: (review?: Review) => void;
}) {
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [submitReview, { isLoading, error }] = useSubmitReviewMutation();

  const submit = async () => {
    try {
      const result = await submitReview({
        bookingId,
        rating,
        body: body || undefined,
      }).unwrap();
      onComplete({
        id: result.id,
        bookingId,
        rating,
        body: body || null,
        createdAt: result.createdAt,
      });
    } catch {
      // error state is surfaced below via the mutation hook
    }
  };

  return (
    <div>
      <div className="mb-3 flex justify-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
          >
            <Star
              className={`size-5 ${
                star <= rating
                  ? "fill-current text-pending"
                  : "text-muted-foreground"
              }`}
            />
          </button>
        ))}
      </div>

      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        maxLength={500}
        placeholder="Share your experience (optional)"
        className="mb-2 w-full rounded-md border border-input bg-transparent px-2.5 py-1.5 text-xs"
        rows={3}
      />

      {error ? (
        <p className="mb-2 text-[11px] text-destructive">
          Could not submit review — try again
        </p>
      ) : null}

      <Button onClick={submit} disabled={rating === 0 || isLoading} className="w-full">
        {isLoading ? "Submitting..." : "Submit review"}
      </Button>
    </div>
  );
}
