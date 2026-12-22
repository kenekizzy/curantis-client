# Curantis Client Portal — Claude & AI Assistant Guide

This is the patient- and family-facing web application for the **Curantis** healthcare marketplace platform. It allows families, individuals, and diaspora Nigerians to discover verified caregivers, schedule care sessions, fund escrow payments via Paystack, communicate via real-time chat, and manage post-care reviews and incident reports.

---

## 🧭 Context Files

Read these files in `context/` for architecture and feature specifications:

- `@context/project-overview.md` — Client application architecture, tech stack, and module designs
- `@context/coding-standards.md` — Next.js 16, React 19, Redux Toolkit, and Tailwind CSS v4 standards
- `@context/api-endpoints.md` — Detailed reference of all backend REST endpoints called by RTK Query
- `@context/overall-project-structure.md` — Monorepo-wide domain models, user journeys, and data schemas
- `@context/current-feature.md` — Completed features and recent updates

---

## ⚙️ Development Commands

```bash
# Start development server on http://localhost:3000
npm run dev

# Build production bundle
npm run build

# Start production server
npm run start

# Run ESLint checks
npm run lint
```

> **Note**: This application runs on port **3000** (`http://localhost:3000`), connecting to the NestJS backend at `http://localhost:5000/api/v1` and the WebSocket gateway at `http://localhost:5000/chat`.

---

## 🏛️ Core Architecture & Conventions

1. **State Management**:
   - **RTK Query (`caregiverngApi`)**: Handles all server interactions, query caching, background polling, and tag-based cache invalidation (`Caregiver`, `Booking`, `Review`, `Notification`, `Profile`, `Chat`, `Report`).
   - **Redux Toolkit (`store/slices/`)**: Manages client-side session credentials, multi-step booking drafts, and active UI states.
2. **NextAuth v4 Session Integration**:
   - Configured in `lib/auth.ts`.
   - Credentials provider coordinates with NestJS `/auth/login`.
   - Google authentication coordinates with backend `/auth/google` and handles session rehydration on `/login/google-callback`.
3. **Money Handling**:
   - All amounts from the server are in **Kobo** (₦1 = 100 Kobo) as strings (`BigInt` serialization).
   - Never perform decimal arithmetic on kobo numbers. Use the `koboToNaira` helper for UI rendering.
4. **Emergency Contact Gate**:
   - `EmergencyContactGate` wraps the booking step. If the user's profile lacks an emergency phone number, `EmergencyContactModal` renders automatically to block checkout until provided.
5. **Styling with Tailwind CSS v4**:
   - Configured strictly via `@theme` in `app/globals.css`.
   - Do NOT create `tailwind.config.js` or `tailwind.config.ts`.
6. **Feature Folders**:
   - Organize domain logic under `features/[feature-name]/` (e.g., `booking/`, `caregiver-profile/`, `chat/`, `reviews/`). Keep `components/` strictly for generic reusable primitives.