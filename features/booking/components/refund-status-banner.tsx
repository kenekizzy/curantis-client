import type { Booking } from "@/store/api/endpoints/bookings.endpoints";
import { koboToNaira } from "@/lib/currency";

export function RefundStatusBanner({ booking }: { booking: Booking }) {
  if (booking.status !== "CANCELLED" || !booking.refundAmountKobo) return null;

  return (
    <div className="rounded-md bg-pending/10 px-3 py-2 text-[11px] text-pending">
      Refund of {koboToNaira(booking.refundAmountKobo)}{" "}
      {booking.refundStatus === "COMPLETED"
        ? "has been processed"
        : "is being processed (3–5 business days)"}
    </div>
  );
}
