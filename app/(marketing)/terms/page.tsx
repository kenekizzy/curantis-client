import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
      >
        <ArrowLeft className="size-4" />
        Back to home
      </Link>
      <div className="mt-6 rounded-2xl border border-border bg-card p-8 shadow-2xs">
        <span className="inline-flex rounded-badge bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700 uppercase dark:bg-brand-500/15 dark:text-brand-200">
          Legal
        </span>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
          Terms of Service
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Our full terms of service are being finalized. All bookings on
          CareGiverNG are protected by escrow payment release and caregiver
          identity verification standards. For questions in the meantime, please
          contact our support team.
        </p>
      </div>
    </div>
  );
}
