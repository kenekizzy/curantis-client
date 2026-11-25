"use client";

import { useState } from "react";
import {
  useGetMyBookingsQuery,
  type BookingStatus,
} from "@/store/api/endpoints/bookings.endpoints";
import { BookingCard } from "@/features/booking/components/booking-card";
import { ReviewPrompt } from "@/features/reviews/components/review-prompt";
import { Skeleton } from "@/components/ui/skeleton";

const TABS = [
  { label: "Upcoming", status: "CONFIRMED" },
  { label: "Active", status: "IN_PROGRESS" },
  { label: "Completed", status: "COMPLETED" },
  { label: "Cancelled", status: "CANCELLED" },
] as const satisfies readonly { label: string; status: BookingStatus }[];

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState<BookingStatus>(TABS[0].status);
  const { data: bookings, isLoading } = useGetMyBookingsQuery({
    status: activeTab,
  });

  return (
    <div className="p-6">
      <div className="mb-3 flex gap-1 border-b border-border">
        {TABS.map((tab) => (
          <button
            key={tab.status}
            type="button"
            onClick={() => setActiveTab(tab.status)}
            className={`border-b-2 px-3 py-1.5 text-xs ${
              activeTab === tab.status
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-muted-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <BookingsSkeleton />
      ) : bookings?.length ? (
        bookings.map((booking) => (
          <BookingCard key={booking.id} booking={booking} />
        ))
      ) : (
        <p className="text-xs text-muted-foreground">No bookings here yet.</p>
      )}

      {activeTab === "COMPLETED" && bookings?.[0] ? (
        <ReviewPrompt booking={bookings[0]} />
      ) : null}
    </div>
  );
}

function BookingsSkeleton() {
  return <Skeleton className="h-32 rounded-card" />;
}
