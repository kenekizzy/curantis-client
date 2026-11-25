import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { koboToNaira } from "@/lib/currency";
import type { Caregiver } from "@/store/api/endpoints/caregivers.endpoints";

export function CaregiverCard({ caregiver }: { caregiver: Caregiver }) {
  return (
    <Link
      href={`/caregivers/${caregiver.id}`}
      className="flex gap-3 rounded-card border border-border p-3 transition-colors hover:bg-muted"
    >
      <Avatar className="size-12 shrink-0">
        <AvatarImage src={caregiver.avatarUrl ?? undefined} alt="" />
        <AvatarFallback>{caregiver.fullName.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center gap-1 text-sm font-medium">
          <BadgeCheck className="size-4 shrink-0 text-verified" />
          <span className="truncate">{caregiver.fullName}</span>
          <span className="ml-auto flex shrink-0 items-center gap-0.5 text-xs">
            <Star className="size-3.5 fill-current text-pending" />
            {caregiver.avgRating.toFixed(1)}
          </span>
        </div>
        <p className="truncate text-xs text-muted-foreground">
          {caregiver.state}, {caregiver.lga} ·{" "}
          {koboToNaira(caregiver.hourlyRateKobo)}/hr
        </p>
        {caregiver.skills.length ? (
          <p className="truncate text-xs text-muted-foreground">
            {caregiver.skills.slice(0, 2).join(", ")}
            {caregiver.yearsExperience !== null
              ? ` · ${caregiver.yearsExperience} yrs exp`
              : ""}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
