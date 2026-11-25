import { BadgeCheck, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NairaAmount } from "@/components/shared/naira-amount";
import { ShareProfileLink } from "@/components/shared/share-profile-link";
import type { Caregiver } from "@/store/api/endpoints/caregivers.endpoints";

export function ProfileHero({ caregiver }: { caregiver: Caregiver }) {
  return (
    <div className="flex gap-4 rounded-card border border-border p-4">
      <Avatar size="lg" className="shrink-0">
        <AvatarImage src={caregiver.avatarUrl ?? undefined} alt="" />
        <AvatarFallback>{caregiver.fullName.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-1.5">
          <BadgeCheck className="size-5 shrink-0 text-verified" />
          <h1 className="truncate text-lg font-semibold">
            {caregiver.fullName}
          </h1>
        </div>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <Star className="size-4 fill-current text-pending" />
          {caregiver.avgRating.toFixed(1)} ({caregiver.reviewCount} reviews) ·{" "}
          {caregiver.state}, {caregiver.lga}
        </p>
        <p className="text-sm font-medium">
          <NairaAmount kobo={caregiver.hourlyRateKobo} showUsdEstimate />/hr
        </p>
        {caregiver.bio ? (
          <p className="text-sm text-muted-foreground">{caregiver.bio}</p>
        ) : null}
        <ShareProfileLink
          caregiverId={caregiver.id}
          caregiverName={caregiver.fullName}
        />
      </div>
    </div>
  );
}
