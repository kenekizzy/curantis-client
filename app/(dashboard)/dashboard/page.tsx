import Link from "next/link";

export default function DashboardHomePage() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">Home</h1>
      <p className="text-sm text-muted-foreground">
        <Link href="/search" className="text-brand-600 underline">
          Search for a caregiver
        </Link>{" "}
        or view{" "}
        <Link href="/bookings" className="text-brand-600 underline">
          your bookings
        </Link>{" "}
        and{" "}
        <Link href="/reports" className="text-brand-600 underline">
          reports
        </Link>
        .
      </p>
    </div>
  );
}
