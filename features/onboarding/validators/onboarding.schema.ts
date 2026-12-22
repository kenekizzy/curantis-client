import { z } from "zod";
import {
  sanitizeClientProfilePayload,
  type ClientProfilePayload,
} from "@/store/api/endpoints/profile.endpoints";

const NIGERIAN_PHONE_REGEX = /^(\+?234|0)[789][01]\d{8}$/;

export function normalizeNigerianPhone(raw: string): string | undefined {
  const cleaned = raw.replace(/[\s\-()]/g, "").trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

export function isValidNigerianPhone(raw: string): boolean {
  const normalized = normalizeNigerianPhone(raw);
  if (!normalized) return true;
  return NIGERIAN_PHONE_REGEX.test(normalized);
}

export const preAuthOnboardingSchema = z.object({
  // Step 1 — Care type & urgency
  careType: z.string().trim().min(1, "Please select a care type."),
  categoryId: z.string().trim(),
  urgency: z.string().trim().min(1, "Please select how soon you need care."),

  // Step 2 — Your contact details
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .refine(
      isValidNigerianPhone,
      "Enter a valid Nigerian phone number (e.g. 08098765432 or +2348098765432).",
    ),
  state: z.string().trim().min(1, "Please select your city or state."),
  lga: z.string().trim(),
  homeAddress: z.string().trim(),

  // Step 3 — Patient info
  careRecipientName: z.string().trim(),
  careRecipientAge: z
    .string()
    .trim()
    .refine((value) => {
      if (value === "") return true;
      const num = Number(value);
      return Number.isInteger(num) && num >= 0 && num <= 130;
    }, "Enter a valid age between 0 and 130."),
  careNeedsSummary: z
    .string()
    .trim()
    .max(1000, "Care needs summary must be 1,000 characters or fewer."),

  // Step 4 — Account
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
    .regex(/\d/, "Password must include at least one number."),
  acceptedTerms: z.boolean().refine((value) => value, {
    message: "Please accept the Terms of Service and Privacy Policy.",
  }),
});

export type PreAuthOnboardingValues = z.infer<typeof preAuthOnboardingSchema>;

export function buildOnboardingProfilePayload(
  values: Pick<
    PreAuthOnboardingValues,
    | "firstName"
    | "lastName"
    | "state"
    | "lga"
    | "homeAddress"
    | "careType"
    | "urgency"
    | "careRecipientName"
    | "careRecipientAge"
    | "careNeedsSummary"
  >,
): ClientProfilePayload {
  const fullName = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
  return sanitizeClientProfilePayload({
    fullName,
    state: values.state,
    lga: values.lga,
    homeAddress: values.homeAddress,
    careType: values.careType,
    urgency: values.urgency,
    careRecipientName: values.careRecipientName,
    careRecipientAge: values.careRecipientAge,
    careNeedsSummary: values.careNeedsSummary,
  });
}

export function buildSearchRedirectUrl(
  values: Pick<
    PreAuthOnboardingValues,
    "categoryId" | "careType" | "state" | "lga"
  >,
): string {
  const params = new URLSearchParams();
  if (values.categoryId.trim()) {
    params.set("categoryId", values.categoryId.trim());
  } else if (
    values.careType.trim() &&
    values.careType.trim() !== "Other / Not sure"
  ) {
    params.set("careType", values.careType.trim());
  }

  if (values.state.trim()) {
    params.set("state", values.state.trim());
  }
  if (values.lga.trim()) {
    params.set("lga", values.lga.trim());
  }

  const query = params.toString();
  return query ? `/search?${query}` : "/search";
}

// Profile page edit schema (all whitelisted ClientProfile fields)
export const profileEditSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters)."),
  avatarUrl: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^https?:\/\/.+/i.test(value),
      "Avatar URL must start with http:// or https://",
    ),
  state: z.string().trim().min(1, "Please select or enter your state."),
  lga: z.string().trim(),
  homeAddress: z.string().trim(),
  careType: z.string().trim(),
  urgency: z.string().trim(),
  careRecipientName: z.string().trim(),
  careRecipientAge: z
    .string()
    .trim()
    .refine((value) => {
      if (value === "") return true;
      const num = Number(value);
      return Number.isInteger(num) && num >= 0 && num <= 130;
    }, "Enter a valid age between 0 and 130."),
  careRecipientRel: z.string().trim(),
  careNeedsSummary: z
    .string()
    .trim()
    .max(1000, "Care needs summary must be 1,000 characters or fewer."),
  emergencyName: z.string().trim(),
  emergencyPhone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^\+?[0-9\s\-()]{7,20}$/.test(value),
      "Enter a valid phone number (e.g. +2348098765432).",
    ),
});

export type ProfileEditValues = z.infer<typeof profileEditSchema>;

export function buildProfileEditPayload(
  values: ProfileEditValues,
): ClientProfilePayload {
  return sanitizeClientProfilePayload(values);
}
