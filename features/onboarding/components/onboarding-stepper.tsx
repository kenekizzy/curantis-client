import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OnboardingStepItem {
  id: number;
  label: string;
}

export const ONBOARDING_STEPS: readonly OnboardingStepItem[] = [
  { id: 1, label: "Care type" },
  { id: 2, label: "Your details" },
  { id: 3, label: "Patient info" },
  { id: 4, label: "Account" },
];

export function OnboardingStepper({
  currentStep,
  onStepSelect,
  locked = false,
}: {
  currentStep: number;
  onStepSelect: (step: number) => void;
  locked?: boolean;
}) {
  return (
    <nav aria-label="Onboarding progress" className="mx-auto w-full max-w-2xl">
      <ol className="flex items-center justify-between gap-2">
        {ONBOARDING_STEPS.map((step, index) => {
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;
          const canNavigate = !locked && step.id < currentStep;

          return (
            <li
              key={step.id}
              className={cn(
                "flex items-center",
                index < ONBOARDING_STEPS.length - 1 ? "flex-1" : "shrink-0",
              )}
            >
              <button
                type="button"
                disabled={!canNavigate}
                onClick={() => canNavigate && onStepSelect(step.id)}
                className={cn(
                  "flex items-center gap-2 text-left transition-opacity",
                  canNavigate
                    ? "cursor-pointer hover:opacity-85"
                    : "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                    isCompleted
                      ? "bg-brand-600 text-white"
                      : isCurrent
                        ? "bg-brand-600 text-white ring-4 ring-brand-600/20 dark:ring-brand-500/25"
                        : "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200",
                  )}
                >
                  {isCompleted ? <Check className="size-3.5" /> : step.id}
                </span>
                <span
                  className={cn(
                    "hidden text-xs font-medium sm:inline",
                    isCurrent
                      ? "text-brand-700 dark:text-brand-200"
                      : isCompleted
                        ? "text-foreground"
                        : "text-muted-foreground",
                  )}
                >
                  {step.label}
                </span>
              </button>

              {index < ONBOARDING_STEPS.length - 1 ? (
                <span
                  aria-hidden
                  className={cn(
                    "mx-2 h-0.5 flex-1 rounded-full transition-colors sm:mx-3",
                    isCompleted
                      ? "bg-brand-600"
                      : "bg-border dark:bg-border/80",
                  )}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
