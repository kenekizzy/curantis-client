"use client";

import { useState, useEffect } from "react";
import { differenceInMinutes } from "date-fns";

function editDeadline(createdAt: string): Date {
  return new Date(new Date(createdAt).getTime() + 48 * 3_600_000);
}

export function useReviewEditWindow(createdAt: string) {
  const [minutesLeft, setMinutesLeft] = useState(() =>
    differenceInMinutes(editDeadline(createdAt), new Date()),
  );

  useEffect(() => {
    // `deadline` is intentionally recomputed from `createdAt` (a stable
    // string) rather than depended on directly as a Date, which would get a
    // new object identity — and re-arm this interval — on every render.
    const interval = setInterval(() => {
      setMinutesLeft(differenceInMinutes(editDeadline(createdAt), new Date()));
    }, 60_000);
    return () => clearInterval(interval);
  }, [createdAt]);

  return { canEdit: minutesLeft > 0, hoursLeft: Math.floor(minutesLeft / 60) };
}
