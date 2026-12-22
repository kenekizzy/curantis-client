"use client";

import { useParams } from "next/navigation";
import { useGetCaregiverProfileQuery } from "@/store/api/endpoints/caregivers.endpoints";
import { ProfileHero } from "@/features/caregiver-profile/components/profile-hero";
import { ProfileCredentials } from "@/features/caregiver-profile/components/profile-credentials";
import { ProfileAvailability } from "@/features/caregiver-profile/components/profile-availability";
import { ProfileReviews } from "@/features/caregiver-profile/components/profile-reviews";
import { BookNowCta } from "@/features/caregiver-profile/components/book-now-cta";
import { Skeleton } from "@/components/ui/skeleton";

export default function CaregiverProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: caregiver, isLoading } = useGetCaregiverProfileQuery(id);

  if (isLoading) return <ProfileSkeleton />;
  if (!caregiver)
    return <p className="p-6 text-sm text-muted-foreground">Caregiver not found</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6 lg:p-8">
      <ProfileHero caregiver={caregiver} />
      {caregiver.workerType === "HW" ? (
        <ProfileCredentials credentials={caregiver.credentials} />
      ) : null}
      <ProfileAvailability caregiverId={caregiver.id} />
      <ProfileReviews caregiverId={caregiver.id} />
      <BookNowCta caregiver={caregiver} />
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 lg:p-8">
      <Skeleton className="h-96 rounded-2xl" />
    </div>
  );
}
