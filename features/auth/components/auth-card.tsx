export function AuthCard({
  badge,
  title,
  subtitle,
  children,
}: {
  badge: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-xl shadow-brand-900/5 dark:shadow-black/30 sm:p-9">
      <span className="inline-flex items-center gap-1.5 rounded-badge border border-brand-200 bg-brand-50 px-3 py-1 text-[11px] font-semibold tracking-wide text-brand-700 uppercase dark:border-brand-500/25 dark:bg-brand-500/15 dark:text-brand-200">
        <span className="size-1.5 rounded-full bg-brand-600 dark:bg-brand-500" />
        {badge}
      </span>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
        {title}
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>

      <div className="mt-6">{children}</div>
    </div>
  );
}
