import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CtaBanner() {
  return (
    <section className="bg-brand-600 px-6 py-16 text-center text-white sm:py-20">
      <div className="mx-auto max-w-xl">
        <h2 className="text-2xl font-semibold sm:text-3xl">
          Ready to find the right caregiver?
        </h2>
        <p className="mt-3 text-sm text-white/85">
          Join thousands of Nigerian families who trust CareGiverNG to
          connect them with verified, compassionate care professionals.
        </p>
        <Button
          size="lg"
          variant="secondary"
          className="mt-6"
          nativeButton={false}
          render={<Link href="/register" />}
        >
          Get started for free
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </section>
  );
}
