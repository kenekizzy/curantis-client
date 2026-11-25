"use client";

import { skipToken } from "@reduxjs/toolkit/query/react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectBookingFlow, resetBookingFlow } from "@/store/slices/booking.slice";
import { useGetBookingDetailQuery } from "@/store/api/endpoints/bookings.endpoints";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function BookingConfirmed() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { bookingId } = useAppSelector(selectBookingFlow);
  const { data: booking } = useGetBookingDetailQuery(bookingId ?? skipToken);

  const done = () => {
    dispatch(resetBookingFlow());
    router.push("/bookings");
  };

  if (!booking) return <Skeleton className="h-32 rounded-card" />;

  return (
    <div className="rounded-card border border-verified bg-verified/10 p-6 text-center">
      <p className="mb-1 text-sm font-medium text-verified">Booking confirmed</p>
      <p className="mb-4 text-xs text-muted-foreground">
        {booking.workerName} will arrive on{" "}
        {new Date(booking.scheduledStart).toLocaleString()}
      </p>
      <Button onClick={done}>View my bookings</Button>
    </div>
  );
}
