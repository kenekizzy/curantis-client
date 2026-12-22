"use client";

import { FileWarning } from "lucide-react";
import {
  useGetMyReportsQuery,
  type ReportStatus,
} from "@/store/api/endpoints/reports.endpoints";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_LABEL: Record<ReportStatus, string> = {
  OPEN: "Under review",
  UNDER_REVIEW: "Under review",
  RESOLVED: "Resolved",
  ESCALATED: "Escalated",
};

const STATUS_STYLE: Record<ReportStatus, string> = {
  OPEN: "bg-pending/15 text-pending",
  UNDER_REVIEW: "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200",
  RESOLVED: "bg-verified/15 text-verified",
  ESCALATED: "bg-destructive/15 text-destructive",
};

export default function MyReportsPage() {
  const { data: reports, isLoading } = useGetMyReportsQuery();

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Incident reports
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review the status of any care concerns or incidents submitted from
          your bookings.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      ) : !reports?.length ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <FileWarning className="size-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-foreground">
            No reports submitted
          </p>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            If an issue ever comes up during a booking, you can report it
            directly from your bookings page.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-foreground">
                  Ref: {report.id}
                </span>
                <span
                  className={`rounded-badge px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[report.status]}`}
                >
                  {STATUS_LABEL[report.status]}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {report.category}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
