"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  hasError?: boolean;
  autoFocus?: boolean;
}

export function OtpInput({
  value,
  onChange,
  length = 6,
  disabled = false,
  hasError = false,
  autoFocus = true,
}: OtpInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, index) => value[index] ?? "");

  function focusBox(index: number) {
    const clamped = Math.max(0, Math.min(index, length - 1));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  }

  function updateAt(index: number, raw: string) {
    const cleaned = raw.replace(/\D/g, "");

    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      onChange(next.join(""));
      return;
    }

    // Handle multi-digit paste or OS one-time-code autofill
    if (cleaned.length > 1) {
      const startIndex = cleaned.length >= length ? 0 : index;
      const next = [...digits];
      for (let i = 0; i < cleaned.length && startIndex + i < length; i++) {
        next[startIndex + i] = cleaned[i] ?? "";
      }
      onChange(next.join(""));
      focusBox(Math.min(startIndex + cleaned.length, length - 1));
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    onChange(next.join(""));
    if (index < length - 1) {
      focusBox(index + 1);
    }
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        onChange(next.join(""));
      } else if (index > 0) {
        next[index - 1] = "";
        onChange(next.join(""));
        focusBox(index - 1);
      }
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusBox(index - 1);
      return;
    }

    if (event.key === "ArrowRight" && index < length - 1) {
      event.preventDefault();
      focusBox(index + 1);
    }
  }

  function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text");
    updateAt(index, pasted);
  }

  return (
    <div
      className="grid grid-cols-6 gap-2 sm:gap-2.5"
      role="group"
      aria-label={`${length}-digit verification code`}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          pattern="[0-9]*"
          maxLength={length}
          value={digit}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          aria-label={`Digit ${index + 1} of ${length}`}
          onChange={(event) => updateAt(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={(event) => handlePaste(index, event)}
          onFocus={(event) => event.currentTarget.select()}
          className={cn(
            "h-12 w-full rounded-xl border bg-muted/40 text-center font-mono text-lg font-semibold text-foreground transition-all outline-none sm:h-13 sm:text-xl",
            "focus:border-brand-600 focus:bg-card focus:ring-3 focus:ring-brand-600/20 dark:focus:border-brand-500 dark:focus:ring-brand-500/25",
            "disabled:cursor-not-allowed disabled:opacity-50",
            hasError
              ? "border-destructive ring-2 ring-destructive/20"
              : digit
                ? "border-brand-600/60 bg-brand-50/70 dark:border-brand-500/50 dark:bg-brand-500/10"
                : "border-input",
          )}
        />
      ))}
    </div>
  );
}
