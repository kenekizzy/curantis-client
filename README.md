# Curantis — Client & Family Portal

> Patient and family-facing web application for discovering, booking, and managing verified healthcare workers and students across Nigeria.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Environment Configuration](#-environment-configuration)
- [Getting Started](#-getting-started)
- [Available Scripts](#-available-scripts)
- [State Management & Data Architecture](#-state-management--data-architecture)
- [Project Structure](#-project-structure)

---

## 🎯 Overview

The **Curantis Client Portal** serves families, patients, and diaspora Nigerians who require verified in-home or hospital care. It offers an end-to-end digital experience: discovering vetted nurses, midwives, and healthcare students; scheduling care sessions; securely funding bookings via an escrow payment system (Paystack); chatting directly with caregivers; and moderating post-care reviews.

---

## 🚀 Key Features

- **Caregiver Search & Discovery**: Filter by state, LGA, worker qualification (`HW` vs `HS`), specialized skills, language, and minimum star rating.
- **Vetted Caregiver Profiles**: View verified credentials, years of experience, hourly rates, verified reviews, and bio.
- **Multi-Step Booking Flow**:
  1. Care recipient details & requirements
  2. Date & time scheduling (checked against worker's real availability slots)
  3. Cost estimation in Naira & Kobo
  4. Escrow payment checkout via Paystack inline modal
- **Emergency Contact Gate**: Ensures a client provides care recipient info and emergency contact before confirming their first booking.
- **In-App Real-Time Chat**: Live Socket.io chat with active caregivers on namespace `/chat` with typing indicators and image attachments.
- **Escrow & Safety**: Funds are held in escrow until care is successfully delivered. Clients can cancel or raise disputes if service terms are breached.
- **Incident Reporting & Reviews**: Submit structured safety reports or publish verified ratings upon booking completion.

---

## 🛠️ Tech Stack

| Category | Technology | Notes |
|---|---|---|
| **Framework** | Next.js 16 (App Router) | React 19, SSR for SEO pages, Client components for interactive app |
| **Language** | TypeScript 5+ | Strict type checking enabled |
| **Styling** | Tailwind CSS v4 | CSS-first configuration via `@theme` in `app/globals.css` |
| **Components** | shadcn/ui primitives | Accessible dialogs, inputs, sheets, dropdowns |
| **State — Server** | RTK Query (`caregiverngApi`) | Automated cache invalidation, polling, and optimistic updates |
| **State — Client** | Redux Toolkit (RTK) | Local auth state, booking draft flow, UI state |
| **Authentication** | NextAuth v4 | Credentials provider + Google OAuth handoff |
| **Real-time** | Socket.io Client | Mounted to backend `/chat` namespace |
| **Payments** | Paystack Inline | Nigerian debit cards, USSD, bank transfer checkout |

---

## ⚙️ Environment Configuration

Create a `.env.local` file in the `client/` root directory:

```env
# Backend API (NestJS)
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_WS_URL=http://localhost:5000

# Paystack Public Key (for frontend popup)
NEXT_PUBLIC_PAYSTACK_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxx

# NextAuth v4
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secure-nextauth-secret

# Google OAuth (optional for local testing)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

---

## 🏁 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Navigate to **`http://localhost:3000`** in your browser.

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts Next.js development server on `http://localhost:3000` |
| `npm run build` | Compiles optimized production bundle |
| `npm run start` | Starts Next.js production server |
| `npm run lint` | Runs ESLint checks |

---

## 🧠 State Management & Data Architecture

1. **RTK Query (`caregiverngApi`)**:
   - Central API client with base query re-authentication (`baseQueryWithReauth`).
   - Automatically handles token refresh on 401 using the backend `/auth/refresh` endpoint.
   - Tag invalidation for `Caregiver`, `Booking`, `Review`, `Notification`, `Profile`, and `Chat`.
2. **Money Handling Rule**:
   - All amounts from the server are in **Kobo** (₦1 = 100 Kobo).
   - Display components use `koboToNaira` formatted with commas and currency symbols (`₦`). Never use floating-point arithmetic on currency.
3. **Emergency Contact Gate**:
   - `EmergencyContactGate` wraps the booking step. If the authenticated client profile lacks an emergency phone number, `EmergencyContactModal` renders automatically.

---

## 📂 Project Structure

```
client/
├── app/
│   ├── (auth)/                    # Sign in, register, forgot-password, google-callback
│   ├── (dashboard)/               # Authenticated client views (bookings, caregivers, chat, settings)
│   ├── (marketing)/               # Public landing page, search & caregiver profile
│   ├── api/auth/                  # NextAuth v4 handler route
│   ├── globals.css                # Tailwind CSS v4 directives & theme tokens
│   └── layout.tsx                 # Root HTML shell & Redux/Session providers
├── components/                    # Generic UI atoms and shared dialogs
├── features/                      # Domain feature modules
│   ├── auth/                      # Login & registration forms
│   ├── booking/                   # Multi-step booking wizards and gates
│   ├── caregiver-profile/         # Public caregiver card and hero
│   ├── chat/                      # Real-time message thread
│   ├── notifications/             # Notification dropdown
│   ├── profile/                   # Client care needs and emergency contact
│   ├── reports/                   # Incident report modal
│   ├── reviews/                   # Post-booking review dialog
│   └── search/                    # Search filters and results grid
├── lib/                           # NextAuth config, utility functions
├── providers/                     # Redux, Session, Theme, Socket providers
├── store/                         # Redux Toolkit store, RTK Query API endpoints, auth slice
└── types/                         # TypeScript interfaces
```
