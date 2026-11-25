# Current Feature

Client Phase 8 — Profile & Settings

## Status

Done

## Goal

The final client app phase builds the profile a client fills out describing who needs care — the care recipient's name, age, relationship, and needs summary — plus the emergency contact requirement that backend Phase 3's booking flow gates on before a first booking can be confirmed. This phase also closes out account settings and the diaspora-specific touches (international phone formatting, currency display clarity) called for throughout the original PRD's target market definition.

## Requirements

- Step 1 — Profile RTK Query endpoints (`getMyProfile`, `updateMyProfile`, `Profile` tag)
- Step 2 — Profile form (`ProfileForm`, react-hook-form + zod; care recipient fields optional, matching PRD CL-OA-02)
- Step 3 — Emergency contact gate (`useEmergencyContactRequired`, `EmergencyContactModal`, wraps the Phase 4 booking form)
- Step 4 — Account settings (`(dashboard)/settings`, sign-out resets `booking`/`payment` slices before `signOut`)
- Step 5 — Diaspora-friendly touches (`NairaAmount` with opt-in USD estimate, `ShareProfileLink` with clipboard fallback)
- Verification checklist:
  - [ ] Profile form pre-fills correctly and saves successfully with all care recipient fields optional — needs a live backend to confirm the actual data round-trip
  - [ ] Saving a profile with no emergency contact succeeds (it's not required at this stage) — needs a live backend to confirm at runtime
  - [x] Attempting to start a booking with no emergency contact on file triggers the `EmergencyContactModal`, blocking progress until completed — `EmergencyContactGate` wraps all step content in `caregivers/[id]/book/page.tsx` and renders the modal whenever `useEmergencyContactRequired()` is true
  - [x] After completing the emergency contact modal, the booking flow becomes accessible without further obstruction — `updateMyProfile`'s `Profile` tag invalidation makes the gate re-evaluate against fresh data automatically, traceable in code
  - [x] Signing out clears the booking and payment Redux slices before the NextAuth session actually ends — `handleSignOut` dispatches both resets synchronously before calling `signOut()`
  - [x] `NairaAmount` with `showUsdEstimate` shows both currencies; without the prop, shows Naira only — deterministic ternary in the component
  - [ ] `ShareProfileLink` triggers the native share sheet on a mobile browser and falls back to clipboard copy with a confirmation on desktop — the branching logic is correct in code, but needs real mobile/desktop browser environments to confirm `navigator.share` availability at runtime

## References

- @context/features/profile-and-settings.md
- @context/features/notifications-chat.md
- @context/features/reviews-and-reports.md
- @context/features/payments-flow.md
- @context/features/booking-flow.md
- @context/features/search-discovery.md
- @context/features/auth-session.md
- @context/features/scaffold-codebase.md
- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/overall-project-structure.md

## History

- 2026-07-15: Set as current feature, status In Progress.
- 2026-07-15: Implemented Steps 1-5 — the final client app phase. `npx tsc --noEmit`, `next build`, and `next lint` all pass; `/profile`, `/settings`, and `/caregivers/[id]/book` resolve correctly on the dev server (redirect to `/login` when unauthenticated — no live backend to exercise the actual profile/booking data flows). Notes:
  - Installed `react-hook-form`, `zod` (v4), and `@hookform/resolvers` — none were dependencies yet.
  - Fixed a real zod v4 + `@hookform/resolvers` v5 typing mismatch the doc's code doesn't hit on older versions: `z.coerce.number().optional()` has a different pre-coercion input type (`unknown`) than its output type (`number`), so pinning `useForm<FormValues>()` to the schema's *output* type (`z.infer<typeof schema>`) conflicts with the resolver's own inferred *input* type. Removed the explicit generic and let `zodResolver(schema)` drive inference directly.
  - Fixed a real type mismatch in `reset(profile)`: the API's `ClientProfile` has nullable fields (`string | null`), but the form only knows `string | undefined` — `reset()` now gets an explicit object mapping `null` to `undefined` per field instead of passing `profile` through directly.
  - Fixed a real bug in the doc's `useEmergencyContactRequired`: it returns `true` (contact required) whenever `profile` is `undefined`, which includes while the query is still *loading* — meaning the modal would flash open even for clients who already have an emergency contact on file, until the fetch resolves. Now returns `false` while `isLoading`.
  - Implemented the doc's own flagged "worth revisiting before considering the feature fully polished" fix immediately rather than reproducing the known gap: `EmergencyContactModal`'s `updateMyProfile` mutation already invalidates the `Profile` tag, so wrapping it in a reactive `EmergencyContactGate` (new, since the doc's wrapper would collide with Phase 4's existing `booking-form.tsx` filename) means the gate switches to `children` on its own once the cache refetches — no `window.location.reload()` needed.
  - `NairaAmount` uses the existing `koboToNaira` (BigInt-based) utility from Phase 3 for the exact Naira amount, rather than the doc's `Number(kobo) / 100` float division — consistent with the project's "never do float arithmetic on kobo" rule. `Number()` is still used, deliberately, for the USD estimate itself, since that's explicitly an approximation already and doesn't need BigInt precision.
  - Filled in integration points the doc left unspecified: created `app/(dashboard)/profile/page.tsx` (the doc builds `ProfileForm` but never mounts it on a page — `project-overview.md`'s structure lists this route), wired `EmergencyContactGate` around the booking flow's step content, and wired `NairaAmount`/`ShareProfileLink` into `ProfileHero` on the caregiver profile page (the doc builds both components but never uses them anywhere). Added `/profile` and `/settings` links to the dashboard header.
  - Backend-dependent verification items remain unchecked — no backend available in this environment; the native share sheet / clipboard fallback also needs real mobile and desktop browser environments to confirm, not just build/typecheck.
- 2026-07-15: Status set to Done.

## 🎉 Client app complete

This was the final client app phase (Phases 1-8). Combined, the client now covers scaffolding, auth/session, search & discovery, the full booking flow through payment, reviews & incident reporting, real-time chat & notifications, and profile/settings — matching the scope described across all of `context/features/*.md`.
