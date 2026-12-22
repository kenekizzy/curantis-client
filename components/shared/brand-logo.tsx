import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  suffix?: string;
  variant?: "default" | "inverted";
  size?: "sm" | "md";
  className?: string;
}

export function BrandLogo({
  href = "/",
  suffix,
  variant = "default",
  size = "md",
  className,
}: BrandLogoProps) {
  const isInverted = variant === "inverted";
  const isSmall = size === "sm";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover/brand:scale-[1.03]",
          isSmall ? "size-8" : "size-9",
          isInverted
            ? "bg-white/15 text-white ring-1 ring-white/25"
            : "bg-brand-600 text-white shadow-xs shadow-brand-600/20",
        )}
      >
        <HeartHandshake className={isSmall ? "size-4" : "size-[18px]"} />
      </span>
      <span
        className={cn(
          "font-semibold tracking-tight",
          isSmall ? "text-base" : "text-lg",
          isInverted ? "text-white" : "text-foreground",
        )}
      >
        CareGiverNG
        {suffix ? (
          <span
            className={
              isInverted
                ? "text-brand-100"
                : "text-brand-600 dark:text-brand-500"
            }
          >
            {" "}
            {suffix}
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} className="group/brand inline-flex items-center">
      {content}
    </Link>
  );
}
