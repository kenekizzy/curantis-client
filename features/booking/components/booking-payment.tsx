"use client";

import { useEffect } from "react";
import { skipToken } from "@reduxjs/toolkit/query/react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectBookingFlow, bookingConfirmed } from "@/store/slices/booking.slice";
import { selectPaymentState } from "@/store/slices/payment.slice";
import { usePaystack } from "../hooks/use-paystack";
import { useGetBookingDetailQuery } from "@/store/api/endpoints/bookings.endpoints";
import { Button } from "@/components/ui/button";

export function BookingPayment() {
  const dispatch = useAppDispatch();
  const { bookingId } = useAppSelector(selectBookingFlow);
  const paymentState = useAppSelector(selectPaymentState);
  const { pay } = usePaystack();

  // Once Paystack's inline widget reports success, poll the booking until
  // the backend webhook lands and flips its status to CONFIRMED — no local
  // "polling" flag needed, this is entirely derived from Redux payment state.
  const awaitingConfirmation = paymentState.status === "success";

  const { data: booking } = useGetBookingDetailQuery(bookingId ?? skipToken, {
    pollingInterval: awaitingConfirmation ? 2000 : 0,
  });

  useEffect(() => {
    if (booking?.status === "CONFIRMED") {
      dispatch(bookingConfirmed());
    }
  }, [booking?.status, dispatch]);

  const handlePay = () => {
    if (!bookingId) return;
    void pay(bookingId, () => {});
  };

  if (awaitingConfirmation && booking?.status !== "CONFIRMED") {
    return (
      <div className="rounded-card border border-border p-6 text-center">
        <p className="text-xs text-muted-foreground">Confirming your payment...</p>
        <p className="mt-1 text-[10px] text-muted-foreground">
          This usually takes a few seconds
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-card border border-border p-4">
      <p className="mb-3 text-xs text-muted-foreground">
        Complete payment to confirm your booking
      </p>

      {paymentState.status === "failed" ? (
        <p className="mb-2 text-[11px] text-destructive">{paymentState.error}</p>
      ) : null}

      <Button onClick={handlePay} className="w-full">
        Pay now
      </Button>
    </div>
  );
}
