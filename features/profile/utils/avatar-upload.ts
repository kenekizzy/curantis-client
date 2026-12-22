import type {
  RequestAvatarUploadDto,
  SignedAvatarUpload,
} from "@/store/api/endpoints/profile.endpoints";

export const ALLOWED_AVATAR_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedAvatarMimeType = (typeof ALLOWED_AVATAR_MIME_TYPES)[number];

export const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function isAllowedAvatarMimeType(
  mimeType: string,
): mimeType is AllowedAvatarMimeType {
  return (ALLOWED_AVATAR_MIME_TYPES as readonly string[]).includes(mimeType);
}

export function validateAvatarFile(file: File): string | null {
  if (!isAllowedAvatarMimeType(file.type)) {
    return "Please choose a JPEG, PNG, or WebP image.";
  }
  if (file.size <= 0) {
    return "Selected file is empty.";
  }
  if (file.size > MAX_AVATAR_SIZE_BYTES) {
    return "Image must be 5 MB or smaller.";
  }
  return null;
}

export function buildAvatarSignRequest(file: File): RequestAvatarUploadDto {
  if (!isAllowedAvatarMimeType(file.type)) {
    throw new Error("Unsupported image format. Use JPEG, PNG, or WebP.");
  }
  return {
    mimeType: file.type,
    fileSize: file.size,
  };
}

/**
 * Step 2 of the 3-step direct-to-Cloudinary upload flow:
 * POST multipart/form-data directly to Cloudinary without Authorization
 * or a manual Content-Type header, returning `secure_url`.
 */
export async function uploadFileToCloudinary(
  file: File,
  sig: SignedAvatarUpload,
): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", sig.apiKey);
  formData.append("timestamp", String(sig.timestamp));
  formData.append("signature", sig.signature);
  formData.append("folder", sig.folder);
  formData.append("public_id", sig.publicId);

  const cloudRes = await fetch(sig.uploadUrl, {
    method: "POST",
    body: formData,
  });

  if (!cloudRes.ok) {
    throw new Error("Failed to upload photo to storage. Please try again.");
  }

  const data = (await cloudRes.json()) as { secure_url?: string };
  if (!data.secure_url) {
    throw new Error("Upload succeeded but did not return an image URL.");
  }

  return data.secure_url;
}
