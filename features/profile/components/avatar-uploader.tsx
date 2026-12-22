"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, Loader2, Upload, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  ALLOWED_AVATAR_MIME_TYPES,
  validateAvatarFile,
} from "../utils/avatar-upload";

interface AvatarUploaderProps {
  currentUrl?: string | null;
  selectedFile?: File | null;
  fallbackName?: string;
  isUploading?: boolean;
  externalError?: string | null;
  allowRemove?: boolean;
  onSelectFile: (file: File) => void | Promise<void>;
  onRemove?: () => void;
}

export function AvatarUploader({
  currentUrl,
  selectedFile = null,
  fallbackName,
  isUploading = false,
  externalError = null,
  allowRemove = false,
  onSelectFile,
  onRemove,
}: AvatarUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile) return;
    const objectUrl = URL.createObjectURL(selectedFile);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocalPreview(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  useEffect(() => {
    if (selectedFile) return;
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview, selectedFile]);

  const previewSrc = localPreview ?? (currentUrl?.trim() || undefined);
  const initial = fallbackName?.trim()
    ? fallbackName.trim().charAt(0).toUpperCase()
    : "U";
  const displayError = validationError ?? externalError;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset input value so selecting the same file again still fires onChange
    event.target.value = "";
    if (!file) return;

    const err = validateAvatarFile(file);
    if (err) {
      setValidationError(err);
      return;
    }

    setValidationError(null);
    const objectUrl = URL.createObjectURL(file);
    setLocalPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });

    await onSelectFile(file);
  }

  function handleRemove() {
    setValidationError(null);
    setLocalPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    onRemove?.();
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-muted/40 p-4 sm:flex-row sm:items-center">
      <div className="relative shrink-0 self-start sm:self-center">
        <Avatar className="size-16 ring-2 ring-brand-200 dark:ring-brand-500/30">
          <AvatarImage src={previewSrc} alt={fallbackName || "Profile photo"} />
          <AvatarFallback className="bg-brand-600 text-lg font-semibold text-white">
            {initial}
          </AvatarFallback>
        </Avatar>
        <button
          type="button"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          aria-label="Choose profile photo"
          className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border-2 border-card bg-brand-600 text-white shadow-xs transition-colors hover:bg-brand-700 disabled:opacity-60"
        >
          {isUploading ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Camera className="size-3.5" />
          )}
        </button>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">
          Profile photo{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          JPEG, PNG, or WebP · Max 5 MB
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={ALLOWED_AVATAR_MIME_TYPES.join(",")}
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className="h-8 rounded-full px-3.5 text-xs"
          >
            {isUploading ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="size-3.5" />
                {previewSrc ? "Change photo" : "Upload photo"}
              </>
            )}
          </Button>

          {allowRemove && previewSrc && !isUploading ? (
            <button
              type="button"
              onClick={handleRemove}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
              Remove
            </button>
          ) : null}
        </div>

        {displayError ? (
          <p className="mt-2 text-xs text-destructive">{displayError}</p>
        ) : null}
      </div>
    </div>
  );
}
