"use client";

import { useGetMyReportsQuery, type ReportStatus } from "@/store/api/endpoints/reports.endpoints";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_LABEL: Record<ReportStatus, string> = {
  OPEN: "Under review",
  UNDER_REVIEW: "Under review",
  RESOLVED: "Resolved",
  ESCALATED: "Escalated",
};

export default function MyReportsPage() {
  const { data: reports, isLoading } = useGetMyReportsQuery();

  if (isLoading) {
    return (
      <div className="p-6">
        <Skeleton className="h-32 rounded-card" />
      </div>
    );
  }

  if (!reports?.length) {
    return (
      <p className="p-6 text-xs text-muted-foreground">No reports submitted</p>
    );
  }

  return (
    <div className="space-y-2 p-6">
      {reports.map((report) => (
        <div key={report.id} className="rounded-card border border-border p-3">
          <div className="flex items-center justify-between text-xs">
            <span>Ref: {report.id}</span>
            <span className="text-muted-foreground">
              {STATUS_LABEL[report.status]}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {report.category}
          </p>
        </div>
      ))}
    </div>
  );
}
