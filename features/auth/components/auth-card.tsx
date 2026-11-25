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
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg">
      <span className="inline-flex items-center gap-1.5 rounded-badge border border-brand-100 bg-brand-100/60 px-3 py-1 text-[11px] font-medium tracking-wide text-brand-600 uppercase">
        <span className="size-1.5 rounded-full bg-brand-600" />
        {badge}
      </span>

      <h1 className="mt-4 text-2xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>

      <div className="mt-6">{children}</div>
    </div>
  );
}
