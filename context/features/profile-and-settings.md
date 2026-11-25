# Client Phase 8 — Profile & Settings

> Client profile (care recipient details) · Emergency contact · Account settings
> **Estimated time:** ~2 days · Final client app phase

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Profile RTK Query Endpoints](#-step-1--profile-rtk-query-endpoints)
- [Step 2 — Profile Form](#-step-2--profile-form)
- [Step 3 — Emergency Contact Gate](#-step-3--emergency-contact-gate)
- [Step 4 — Account Settings](#-step-4--account-settings)
- [Step 5 — Diaspora-Friendly Touches](#-step-5--diaspora-friendly-touches)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

The final client app phase builds the profile a client fills out describing who needs care — the care recipient's name, age, relationship, and needs summary — plus the emergency contact requirement that backend Phase 3's booking flow gates on before a first booking can be confirmed. This phase also closes out account settings and the diaspora-specific touches (international phone formatting, currency display clarity) called for throughout the original PRD's target market definition.

---

## 📡 Step 1 — Profile RTK Query Endpoints

```typescript
// store/api/endpoints/profile.endpoints.ts
import { caregiverngApi } from '../caregiverng.api';

export interface ClientProfile {
  fullName: string;
  avatarUrl: string | null;
  state: string;
  lga: string;
  careRecipientName: string | null;
  careRecipientAge: number | null;
  careRecipientRel: string | null;
  careNeedsSummary: string | null;
  emergencyName: string | null;
  emergencyPhone: string | null;
}

export const profileEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    getMyProfile: build.query<ClientProfile, void>({
      query: () => '/users/me/profile',
      providesTags: ['Profile'],
    }),
    updateMyProfile: build.mutation<ClientProfile, Partial<ClientProfile>>({
      query: (body) => ({ url: '/users/me/profile', method: 'PUT', body }),
      invalidatesTags: ['Profile'],
    }),
  }),
});

export const { useGetMyProfileQuery, useUpdateMyProfileMutation } = profileEndpoints;
```

---

## ✏️ Step 2 — Profile Form

```typescript
// features/profile/components/profile-form.tsx
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useGetMyProfileQuery, useUpdateMyProfileMutation } from '@/store/api/endpoints/profile.endpoints';

const schema = z.object({
  fullName: z.string().min(2),
  state: z.string().min(1),
  lga: z.string().min(1),
  careRecipientName: z.string().optional(),
  careRecipientAge: z.coerce.number().optional(),
  careRecipientRel: z.string().optional(),
  careNeedsSummary: z.string().max(1000).optional(),
});

type FormValues = z.infer<typeof schema>;

export function ProfileForm() {
  const { data: profile, isLoading } = useGetMyProfileQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateMyProfileMutation();
  const { register, handleSubmit, reset } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (profile) reset(profile);
  }, [profile, reset]);

  if (isLoading) return <ProfileSkeleton />;

  return (
    <form onSubmit={handleSubmit((data) => updateProfile(data))} className="max-w-md space-y-3">
      <div>
        <label className="mb-1 block text-xs text-[--color-text-secondary]">Your full name</label>
        <input {...register('fullName')} className="w-full rounded-md border px-2.5 py-1.5 text-xs" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs text-[--color-text-secondary]">State</label>
          <input {...register('state')} className="w-full rounded-md border px-2.5 py-1.5 text-xs" />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[--color-text-secondary]">LGA</label>
          <input {...register('lga')} className="w-full rounded-md border px-2.5 py-1.5 text-xs" />
        </div>
      </div>

      <hr className="border-[--color-border-tertiary]" />
      <p className="text-xs font-medium">Who needs care?</p>

      <div>
        <label className="mb-1 block text-xs text-[--color-text-secondary]">Care recipient's name</label>
        <input {...register('careRecipientName')} placeholder="e.g. My mother, Mrs. Adebayo" className="w-full rounded-md border px-2.5 py-1.5 text-xs" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs text-[--color-text-secondary]">Age</label>
          <input {...register('careRecipientAge')} type="number" className="w-full rounded-md border px-2.5 py-1.5 text-xs" />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[--color-text-secondary]">Relationship</label>
          <input {...register('careRecipientRel')} placeholder="Mother, Father, Spouse..." className="w-full rounded-md border px-2.5 py-1.5 text-xs" />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs text-[--color-text-secondary]">Care needs summary</label>
        <textarea {...register('careNeedsSummary')} rows={3} maxLength={1000}
                  placeholder="e.g. Diabetic, needs medication reminders at 9am and 6pm"
                  className="w-full rounded-md border px-2.5 py-1.5 text-xs" />
      </div>

      <button type="submit" disabled={isSaving} className="w-full rounded-md bg-[--color-brand-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
        {isSaving ? 'Saving...' : 'Save profile'}
      </button>
    </form>
  );
}

function ProfileSkeleton() {
  return <div className="h-80 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;
}
```

> ⚠️ **`careRecipientName`, `careRecipientAge`, `careRecipientRel`, and `careNeedsSummary` are all optional at the schema level, deliberately matching backend Phase 3's `ClientProfile` model where these fields are nullable.** A client can save a profile without filling these in — they're prompted again specifically at first booking attempt, per the original PRD's CL-OA-02 story ("Client skips profile setup — allowed; prompted again at first booking attempt"). Don't make these required at the Zod schema level even though they're functionally important; the product decision is to allow a partial profile and gate more strictly only at the point where it actually matters (booking creation).

---

## 🆘 Step 3 — Emergency Contact Gate

```typescript
// features/profile/components/emergency-contact-gate.tsx
'use client';

import { useState } from 'react';
import { useGetMyProfileQuery, useUpdateMyProfileMutation } from '@/store/api/endpoints/profile.endpoints';

export function useEmergencyContactRequired(): boolean {
  const { data: profile } = useGetMyProfileQuery();
  return !profile?.emergencyName || !profile?.emergencyPhone;
}

export function EmergencyContactModal({ onComplete }: { onComplete: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [updateProfile, { isLoading }] = useUpdateMyProfileMutation();

  const submit = async () => {
    await updateProfile({ emergencyName: name, emergencyPhone: phone }).unwrap();
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-[--radius-card] border border-[--color-border-tertiary] bg-[--color-background-secondary] p-5">
        <h2 className="mb-1 text-sm font-medium">Emergency contact required</h2>
        <p className="mb-3 text-xs text-[--color-text-secondary]">Add an emergency contact before booking your first caregiver</p>

        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contact name"
               className="mb-2 w-full rounded-md border px-2.5 py-1.5 text-xs" />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Contact phone"
               className="mb-3 w-full rounded-md border px-2.5 py-1.5 text-xs" />

        <button onClick={submit} disabled={!name || !phone || isLoading}
                className="w-full rounded-md bg-[--color-brand-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
          {isLoading ? 'Saving...' : 'Continue to booking'}
        </button>
      </div>
    </div>
  );
}
```

```typescript
// features/booking/components/booking-form.tsx (integration point — extending Client Phase 4)
'use client';

import { useEmergencyContactRequired, EmergencyContactModal } from '@/features/profile/components/emergency-contact-gate';

export function BookingFormWithEmergencyGate({ children }: { children: React.ReactNode }) {
  const emergencyContactRequired = useEmergencyContactRequired();

  if (emergencyContactRequired) {
    return <EmergencyContactModal onComplete={() => window.location.reload()} />;
  }

  return <>{children}</>;
}
```

> ⚠️ **This gate wraps the booking form built back in Client Phase 4, rather than being baked into that phase directly.** Building it as a separate wrapping component here, in the final phase, reflects how this requirement actually surfaces in the product: a client can use search, view profiles, and even start the booking form fields, but is blocked specifically at the point of progressing toward an actual booking commitment if no emergency contact exists — matching the exact PRD requirement ("Emergency contact is mandatory before the first booking can be confirmed"). The `window.location.reload()` in `onComplete` is a pragmatic MVP shortcut to force the `getMyProfileQuery` to refetch fresh data; a more polished version would call `refetch()` directly instead of a full page reload, worth revisiting post-MVP.

---

## ⚙️ Step 4 — Account Settings

```typescript
// app/(dashboard)/settings/page.tsx
'use client';

import { signOut } from 'next-auth/react';
import { useAppDispatch } from '@/store/hooks';
import { resetBookingFlow } from '@/store/slices/booking.slice';
import { paymentReset } from '@/store/slices/payment.slice';

export default function SettingsPage() {
  const dispatch = useAppDispatch();

  const handleSignOut = () => {
    dispatch(resetBookingFlow());
    dispatch(paymentReset());
    signOut({ callbackUrl: '/login' });
  };

  return (
    <div className="max-w-md space-y-3">
      <h1 className="text-base font-medium">Settings</h1>

      <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
        <p className="mb-2 text-xs font-medium">Account</p>
        <button className="text-xs text-[--color-brand-600]">Change password</button>
      </div>

      <button onClick={handleSignOut} className="w-full rounded-md border border-red-900 py-1.5 text-xs text-red-400">
        Sign out
      </button>
    </div>
  );
}
```

> ⚠️ **Sign-out explicitly resets the booking and payment slices before calling NextAuth's `signOut`.** Redux state in this app persists across page navigations but not across a full session — a fresh login should never inherit a stale in-progress booking or payment state from a previous, possibly abandoned session. This is the same `resetBookingFlow` cleanup discipline established back in Client Phase 4, now applied at the broadest possible boundary: the entire session ending.

---

## 🌍 Step 5 — Diaspora-Friendly Touches

```typescript
// components/shared/naira-amount.tsx
export function NairaAmount({ kobo, showUsdEstimate }: { kobo: string; showUsdEstimate?: boolean }) {
  const naira = Number(kobo) / 100;
  // Static approximate rate for display only — never used for actual payment calculation
  const usdEstimate = (naira / 1550).toFixed(2);

  return (
    <span>
      ₦{naira.toLocaleString()}
      {showUsdEstimate && <span className="ml-1 text-[10px] text-[--color-text-tertiary]">(~${usdEstimate})</span>}
    </span>
  );
}
```

```typescript
// components/shared/share-profile-link.tsx
'use client';

export function ShareProfileLink({ caregiverId, caregiverName }: { caregiverId: string; caregiverName: string }) {
  const share = async () => {
    const url = `${window.location.origin}/caregivers/${caregiverId}`;
    if (navigator.share) {
      await navigator.share({ title: `${caregiverName} on CareGiverNG`, url });
    } else {
      await navigator.clipboard.writeText(url);
      alert('Link copied to clipboard');
    }
  };

  return (
    <button onClick={share} className="text-[11px] text-[--color-brand-600]">
      Share with family
    </button>
  );
}
```

> ⚠️ **The USD estimate in `NairaAmount` is explicitly labeled as approximate and is never, under any circumstance, used to calculate an actual charge.** This addresses the diaspora user segment from the original PRD ("Diaspora Nigerians: Remote arrangement of care for family members in Nigeria") who may find a USD reference point helpful when evaluating cost, without creating any ambiguity about what currency the actual Paystack transaction happens in — which is always NGN, per backend Phase 6's payment flow. The `showUsdEstimate` prop defaults to unset/false specifically so this is opt-in per usage site, not a default behavior that could be mistaken for an actual multi-currency feature (that's Stripe/diaspora payment integration, explicitly scoped as Phase 3 in the original roadmap, not this MVP).

> ⚠️ **`ShareProfileLink` falls back to clipboard copy when the Web Share API isn't available (most desktop browsers), rather than failing silently.** This directly serves the diaspora use case called out in the PRD's CL-SD-03 story: "Client can share a profile link externally (useful for diaspora clients sharing with family)." A diaspora client browsing on desktop needs this to work just as reliably as a family member browsing on mobile.

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/users/me/profile` | Get own client profile |
| PUT | `/users/me/profile` | Update profile, including emergency contact |

---

## ✅ Verification Checklist

- [ ] Profile form pre-fills correctly and saves successfully with all care recipient fields optional
- [ ] Saving a profile with no emergency contact succeeds (it's not required at this stage)
- [ ] Attempting to start a booking with no emergency contact on file triggers the `EmergencyContactModal`, blocking progress until completed
- [ ] After completing the emergency contact modal, the booking flow becomes accessible without further obstruction
- [ ] Signing out clears the booking and payment Redux slices before the NextAuth session actually ends
- [ ] `NairaAmount` with `showUsdEstimate` shows both currencies; without the prop, shows Naira only
- [ ] `ShareProfileLink` triggers the native share sheet on a mobile browser and falls back to clipboard copy with a confirmation on desktop

---

## ⚠️ Common Pitfalls

> **Pitfall: making care recipient fields required at the form validation level, contradicting the PRD's explicit "allowed to skip" requirement.**
> It's tempting to add `.min(1)` to `careRecipientName` and friends since they feel important — resist this unless the product requirement has genuinely changed. The deliberate two-tier gating (profile fields optional, emergency contact mandatory only at booking time) is a specific, considered product decision from the original PRD, not an oversight to "fix" during this final implementation phase.

> **Pitfall: using `window.location.reload()` as a long-term pattern rather than the pragmatic shortcut it's flagged as.**
> A full page reload after the emergency contact modal works but is a heavier interaction than necessary — every other RTK Query mutation in this app relies on tag invalidation (`invalidatesTags: ['Profile']`) to trigger a refetch without a full reload. The emergency contact modal's `updateMyProfile` mutation already has this tag, so a cleaner version would simply close the modal and let the existing booking flow component re-render with fresh data once the query cache updates — revisit this before considering the feature fully polished.

---

## 🎉 All Client App Phases Complete

With this phase done, the Client application fully covers authentication, search and discovery, the complete booking flow through payment, reviews and incident reporting, real-time chat and notifications, and profile/settings management — including the diaspora-specific considerations the original PRD called out as a distinct target user segment. Combined with the completed Admin dashboard and Worker/Student app phases, all three frontends now cover their full intended feature surfaces against the same NestJS backend.

## Refrences

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/overall-project-structure.md