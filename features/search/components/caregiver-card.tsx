import Link from "next/link";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { koboToNaira } from "@/lib/currency";
import type { Caregiver } from "@/store/api/endpoints/caregivers.endpoints";

export function CaregiverCard({ caregiver }: { caregiver: Caregiver }) {
  const rating = Number(caregiver.avgRating ?? 0);
  const formattedRating = Number.isFinite(rating) ? rating.toFixed(1) : "0.0";
  const skills = Array.isArray(caregiver.skills) ? caregiver.skills : [];

  return (
    <Link
      href={`/caregivers/${caregiver.id}`}
      className="group flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md dark:hover:border-brand-500/40"
    >
      <Avatar className="size-13 shrink-0 ring-2 ring-brand-100 dark:ring-brand-500/20">
        <AvatarImage src={caregiver.avatarUrl ?? undefined} alt="" />
        <AvatarFallback className="bg-brand-600 text-sm font-semibold text-white">
          {(caregiver.fullName || "C").charAt(0)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm font-semibold text-foreground group-hover:text-brand-700 dark:group-hover:text-brand-200">
            {caregiver.fullName}
          </span>
          <BadgeCheck className="size-4 shrink-0 text-verified" />
          <span className="ml-auto flex shrink-0 items-center gap-1 rounded-badge bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
            <Star className="size-3 fill-current text-pending" />
            {formattedRating}
          </span>
        </div>

        <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-brand-600 dark:text-brand-500" />
          <span>
            {caregiver.state}, {caregiver.lga}
          </span>
          <span>·</span>
          <span className="font-semibold text-brand-900 dark:text-brand-200">
            {koboToNaira(caregiver.hourlyRateKobo)}/hr
          </span>
        </p>

        {skills.length ? (
          <p className="truncate text-xs text-muted-foreground">
            {skills.slice(0, 2).join(", ")}
            {caregiver.yearsExperience !== null
              ? ` · ${caregiver.yearsExperience} yrs exp`
              : ""}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
