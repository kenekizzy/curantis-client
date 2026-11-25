import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Caregiver } from "@/store/api/endpoints/caregivers.endpoints";

export function BookNowCta({ caregiver }: { caregiver: Caregiver }) {
  return (
    <div className="rounded-card border border-border p-4">
      <Button
        className="w-full"
        nativeButton={false}
        render={<Link href={`/caregivers/${caregiver.id}/book`} />}
      >
        Book {caregiver.fullName.split(" ")[0]}
      </Button>
    </div>
  );
}
