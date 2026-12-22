"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import {
  useGetMyBookingsQuery,
  type BookingStatus,
} from "@/store/api/endpoints/bookings.endpoints";
import { BookingCard } from "@/features/booking/components/booking-card";
import { ReviewPrompt } from "@/features/reviews/components/review-prompt";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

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
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Your bookings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track upcoming care sessions, active visits, and completed care.
          </p>
        </div>
        <Button
          size="sm"
          className="h-9 rounded-full bg-brand-600 px-4 text-white hover:bg-brand-700"
          nativeButton={false}
          render={<Link href="/search" />}
        >
          Book a caregiver
        </Button>
      </div>

      <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-border bg-card p-1 shadow-2xs">
        {TABS.map((tab) => (
          <button
            key={tab.status}
            type="button"
            onClick={() => setActiveTab(tab.status)}
            className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
              activeTab === tab.status
                ? "bg-brand-600 text-white shadow-2xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <BookingsSkeleton />
      ) : bookings?.length ? (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
            <CalendarCheck className="size-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-foreground">
            No bookings here yet
          </p>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            Once you book a verified caregiver, your care schedule and escrow
            status will appear here.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 rounded-full px-4"
            nativeButton={false}
            render={<Link href="/search" />}
          >
            Browse caregivers
          </Button>
        </div>
      )}

      {activeTab === "COMPLETED" && bookings?.[0] ? (
        <ReviewPrompt booking={bookings[0]} />
      ) : null}
    </div>
  );
}

function BookingsSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-28 rounded-2xl" />
      <Skeleton className="h-28 rounded-2xl" />
    </div>
  );
}
