import { CheckCircle2 } from "lucide-react";

export function AuthNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-2 rounded-xl bg-verified/10 px-3 py-2 text-sm text-verified">
      <CheckCircle2 className="size-4 shrink-0" />
      {children}
    </div>
  );
}
