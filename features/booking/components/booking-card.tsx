"use client";

import { useState } from "react";
import {
  useCancelBookingMutation,
  type Booking,
  type BookingStatus,
} from "@/store/api/endpoints/bookings.endpoints";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { koboToNaira } from "@/lib/currency";
import { RefundStatusBanner } from "./refund-status-banner";
import { ReportForm } from "@/features/reports/components/report-form";

const CANCELLABLE_STATUSES: BookingStatus[] = ["PENDING", "ACCEPTED", "CONFIRMED"];
const REPORTABLE_STATUSES: BookingStatus[] = ["CONFIRMED", "IN_PROGRESS", "COMPLETED"];

const STATUS_LABEL_CLASS: Partial<Record<BookingStatus, string>> = {
  CONFIRMED: "bg-brand-100 text-brand-900",
  PENDING: "bg-pending/20 text-pending",
  COMPLETED: "bg-muted text-muted-foreground",
};

export function BookingCard({ booking }: { booking: Booking }) {
  const [cancelBooking, { isLoading }] = useCancelBookingMutation();
  const [confirming, setConfirming] = useState(false);
  const [reporting, setReporting] = useState(false);

  return (
    <div className="mb-2 rounded-card border border-border p-3">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-medium">
          {booking.workerName}
          <Badge className={STATUS_LABEL_CLASS[booking.status] ?? ""}>
            {booking.status}
          </Badge>
        </span>
        <span className="text-xs font-medium text-verified">
          {koboToNaira(booking.totalAmountKobo)}
        </span>
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">
        {booking.categoryName} · {new Date(booking.scheduledStart).toLocaleString()}
      </p>

      <RefundStatusBanner booking={booking} />

      {CANCELLABLE_STATUSES.includes(booking.status) ? (
        confirming ? (
          <div className="mt-2 flex gap-2">
            <Button
              variant="destructive"
              size="sm"
              onClick={() =>
                cancelBooking({ id: booking.id, reason: "Client cancelled" })
              }
              disabled={isLoading}
            >
              Confirm cancel
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirming(false)}
            >
              Back
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="mt-2 text-[11px] text-destructive"
          >
            Cancel booking
          </button>
        )
      ) : null}

      {REPORTABLE_STATUSES.includes(booking.status) ? (
        reporting ? (
          <div className="mt-2">
            <ReportForm bookingId={booking.id} accusedId={booking.workerId} />
            <button
              type="button"
              onClick={() => setReporting(false)}
              className="mt-2 text-[11px] text-muted-foreground"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setReporting(true)}
            className="mt-2 ml-3 text-[11px] text-muted-foreground"
          >
            Report an issue
          </button>
        )
      ) : null}
    </div>
  );
}
