"use client";

import { useState } from "react";
import { useSubmitReportMutation } from "@/store/api/endpoints/reports.endpoints";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  { value: "safety_concern", label: "Safety concern" },
  { value: "misconduct", label: "Misconduct" },
  { value: "no_show", label: "No-show" },
  { value: "quality_issue", label: "Quality issue" },
  { value: "fraud", label: "Fraudulent activity" },
  { value: "other", label: "Other" },
];

const SAFEGUARDING_CATEGORIES = ["safety_concern", "misconduct"];

export function ReportForm({
  bookingId,
  accusedId,
}: {
  bookingId?: string;
  accusedId: string;
}) {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [submitReport, { isLoading }] = useSubmitReportMutation();

  const isSafeguarding = SAFEGUARDING_CATEGORIES.includes(category);

  const submit = async () => {
    try {
      const result = await submitReport({
        bookingId,
        accusedId,
        category,
        description,
      }).unwrap();
      setSubmitted(result.referenceNumber);
    } catch {
      // no dedicated error UI here — the form stays interactive for a retry
    }
  };

  if (submitted) {
    return (
      <div className="rounded-card border border-verified bg-verified/10 p-4 text-center">
        <p className="text-xs font-medium text-verified">Report submitted</p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Reference: {submitted}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-card border border-border p-4">
      <select
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        className="mb-2 w-full rounded-md border border-input bg-transparent px-2.5 py-1.5 text-xs"
      >
        <option value="">Select a category</option>
        {CATEGORIES.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>

      {isSafeguarding ? (
        <div className="mb-2 rounded-md bg-destructive/10 px-2.5 py-1.5 text-[11px] text-destructive">
          This category is routed for immediate admin review.
        </div>
      ) : null}

      <textarea
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={1000}
        placeholder="Describe what happened"
        className="mb-3 w-full rounded-md border border-input bg-transparent px-2.5 py-1.5 text-xs"
        rows={4}
      />

      <Button
        onClick={submit}
        disabled={!category || !description || isLoading}
        variant="destructive"
        className="w-full"
      >
        {isLoading ? "Submitting..." : "Submit report"}
      </Button>
    </div>
  );
}
