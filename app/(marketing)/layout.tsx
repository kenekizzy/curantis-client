import Link from "next/link";
import { HeartHandshake, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/features/marketing/components/site-footer";

const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "/search", label: "Caregivers" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <Link href="/" className="flex items-center gap-1.5">
          <HeartHandshake className="size-5 text-brand-600" />
          <span className="text-lg font-semibold">
            CareGiverNG<span className="text-brand-600"> Hire</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground sm:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground">
            Log in
          </Link>
          <Button
            size="sm"
            className="bg-brand-600 hover:bg-brand-600/90"
            nativeButton={false}
            render={<Link href="/register" />}
          >
            Find a caregiver
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
    </div>
  );
}
