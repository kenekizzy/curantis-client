"use client";

import { useCallback, useState } from "react";
import { useRequestAvatarUploadMutation } from "@/store/api/endpoints/profile.endpoints";
import {
  buildAvatarSignRequest,
  uploadFileToCloudinary,
  validateAvatarFile,
} from "../utils/avatar-upload";

export function useAvatarUpload() {
  const [requestAvatarUpload] = useRequestAvatarUploadMutation();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadAvatar = useCallback(
    async (file: File): Promise<string> => {
      const validationError = validateAvatarFile(file);
      if (validationError) {
        setError(validationError);
        throw new Error(validationError);
      }

      setError(null);
      setIsUploading(true);
      try {
        // Step 1: Request signed Cloudinary upload payload from backend
        const sig = await requestAvatarUpload(
          buildAvatarSignRequest(file),
        ).unwrap();

        // Step 2: Upload bytes directly to Cloudinary
        const secureUrl = await uploadFileToCloudinary(file, sig);
        return secureUrl;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Could not upload your photo. Please try again.";
        setError(message);
        throw new Error(message);
      } finally {
        setIsUploading(false);
      }
    },
    [requestAvatarUpload],
  );

  return {
    uploadAvatar,
    isUploading,
    error,
    clearError: () => setError(null),
  };
}
