import Link from "next/link";
import { HeartHandshake } from "lucide-react";

const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "#how-it-works", label: "How it works" },
      { href: "/search", label: "Caregivers" },
      { href: "#pricing", label: "Pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "#", label: "About" },
      { href: "#", label: "Careers" },
      { href: "#faq", label: "FAQ" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "#", label: "Privacy" },
      { href: "#", label: "Terms" },
      { href: "#", label: "Contact" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-brand-900 text-white/70">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-1.5">
            <HeartHandshake className="size-5 text-brand-100" />
            <span className="text-sm font-semibold text-white">
              CareGiverNG<span className="text-brand-100"> Hire</span>
            </span>
          </div>
          <p className="mt-2 text-xs">
            Verified home care, matched in minutes.
          </p>
        </div>
        {FOOTER_COLUMNS.map((column) => (
          <div key={column.title}>
            <p className="text-xs font-semibold text-white">{column.title}</p>
            <ul className="mt-2 space-y-1.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-xs hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 px-6 py-4 text-center text-xs">
        © {new Date().getFullYear()} CareGiverNG. All rights reserved.
      </div>
    </footer>
  );
}
