# CareGiverNG Client — API Endpoints Reference

> Every backend endpoint and WebSocket event this Next.js client app (the family/client-facing frontend) actually calls, plus the NextAuth-hosted routes it exposes itself.
> Compiled from the current codebase (`store/api/endpoints/*.ts`, `lib/auth.ts`, `providers/socket-provider.tsx`, `features/chat/**`), cross-checked against `context/overall-project-structure.md` (backend architecture/schema) and `context/project-overview.md` (client tech stack).

---

## 📋 Table of Contents

- [Conventions](#-conventions)
- [A. Endpoints this client calls](#-a-endpoints-this-client-calls)
  - [Auth & Session](#auth--session)
  - [Caregivers / Search](#caregivers--search)
  - [Profile](#profile)
  - [Bookings](#bookings)
  - [Payments](#payments)
  - [Reviews](#reviews)
  - [Reports](#reports)
  - [Notifications](#notifications)
  - [Chat (REST)](#chat-rest)
- [B. WebSocket events (Socket.io, `/chat` namespace)](#-b-websocket-events-socketio-chat-namespace)
- [C. Routes this app hosts itself](#-c-routes-this-app-hosts-itself-nextauth)
- [D. Referenced but not called by this client](#-d-referenced-but-not-called-by-this-client)
- [E. Open questions / integration risks](#-e-open-questions--integration-risks)

---

## 🔧 Conventions

- **Base URL**: `process.env.NEXT_PUBLIC_API_URL`. Every path below is appended directly to it (e.g. `NEXT_PUBLIC_API_URL=http://localhost:3001` + `/caregivers` → `http://localhost:3001/caregivers`). See [Open Questions](#-e-open-questions--integration-risks) re: whether a version prefix like `/api/v1` belongs in that env var.
- **Auth header**: every REST call goes through `caregiverngApi`'s shared `fetchBaseQuery`, which attaches `Authorization: Bearer <token>` from Redux (`state.auth.accessToken`) whenever a token is present. No header is sent when logged out.
- **WebSocket base URL**: `process.env.NEXT_PUBLIC_WS_URL` + `/chat` namespace, authenticated via `{ auth: { token: accessToken } }` on connect.
- **Money**: all amounts are kobo (₦ × 100), always transmitted and typed as `string` on the client (`hourlyRateKobo`, `totalAmountKobo`, `amountKobo`, `refundAmountKobo`) — never a JS `number`, to avoid float precision loss and to match the backend's `BigInt` → JSON-string serialization noted in `overall-project-structure.md`.
- **RTK Query tags**: `caregiverngApi`'s registered tag types are `Caregiver`, `Booking`, `Review`, `Notification`, `Profile`, `Chat`, `Report`.
- Each entry below names the exact RTK Query hook that calls it, so you can jump straight to the source.

---

## 📡 A. Endpoints this client calls

### Auth & Session

| Method | Path | Called via | Auth required |
|---|---|---|:---:|
| POST | `/auth/login` | `lib/auth.ts` — NextAuth Credentials provider's `authorize()`, not RTK Query | ❌ |
| POST | `/auth/register` | `useRegisterMutation` (`auth.endpoints.ts`) | ❌ |
| POST | `/auth/otp/verify` | `useVerifyOtpMutation` | ❌ |
| POST | `/auth/otp/resend` | `useResendOtpMutation` | ❌ |
| POST | `/auth/password/forgot` | `useRequestPasswordResetMutation` | ❌ |
| POST | `/auth/password/reset` | `useResetPasswordMutation` | ❌ |

#### `POST /auth/login`
Called directly with `fetch` (not through RTK Query) inside NextAuth's `authorize()` callback, with `credentials: "include"` so the backend can also set a refresh-token cookie.

- **Request body**: `{ email: string; password: string }` (whatever fields the credentials form submits)
- **Response** (inferred from how it's consumed): `{ data: { user: { id: string; role: string }, accessToken: string } }`
- **Client-side result**: on success, NextAuth mints a session; `session.accessToken` and `session.user.role` are populated from this response and threaded into every subsequent `Authorization` header via Redux.

#### `POST /auth/register`
- **Request**: `{ email?: string; phone?: string; password: string; role: "CLIENT" }`
- **Response**: `{ userId: string }`
- Client then redirects to `/register/verify-otp?identifier=<email>`.

#### `POST /auth/otp/verify`
- **Request**: `{ identifier: string; code: string }`
- **Response**: `{ verified: boolean }`

#### `POST /auth/otp/resend`
- **Request**: `{ identifier: string }`
- **Response**: `{ sent: boolean }`
- Reused as-is for the password-reset OTP resend (see below) — same shape, no `purpose` field to disambiguate which flow the OTP belongs to.

#### `POST /auth/password/forgot`
- **Request**: `{ email: string }`
- **Response**: `{ sent: boolean }`
- Client then redirects to `/forgot-password/verify-otp?identifier=<email>`.

#### `POST /auth/password/reset`
- **Request**: `{ identifier: string; code: string; newPassword: string }`
- **Response**: `{ success: boolean }`
- Single-step verify-and-reset — the OTP `code` and the new password are submitted together rather than the client holding a separate short-lived "reset token" from a prior verify call. On success, client redirects to `/login?reset=true`, which shows a confirmation banner.

---

### Caregivers / Search

| Method | Path | Called via |
|---|---|---|
| GET | `/caregivers` | `useSearchCaregiversQuery` / `useLazySearchCaregiversQuery` |
| GET | `/caregivers/:id` | `useGetCaregiverProfileQuery` |
| GET | `/caregivers/:id/availability` | `useGetCaregiverAvailabilityQuery` |

#### `GET /caregivers`
Query string built from all present fields of:
```ts
{
  q?: string;
  state?: string;
  lga?: string;
  categoryId?: string;
  minRating?: number;
  minRateKobo?: number;
  maxRateKobo?: number;
  workerType?: "HW" | "HS";
  languages?: string[];
  sort?: "rating" | "price_asc" | "price_desc" | "experience";
  cursor?: string;
  limit?: number;
}
```
- **Response**:
```ts
{
  data: Caregiver[];
  meta: { next_cursor: string | null; has_more: boolean };
}

interface Caregiver {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  workerType: "HW" | "HS";
  yearsExperience: number | null;
  hourlyRateKobo: string;
  state: string;
  lga: string;
  languages: string[];
  skills: string[];
  avgRating: number;
  reviewCount: number;
}
```
> Deliberately **no** `institution`/`gradYear`/`fieldOfStudy` fields — those exist on the backend's `WorkerProfile` model (per `overall-project-structure.md`) but must never reach a client-facing response for HS (student) workers.

#### `GET /caregivers/:id`
- **Response**: `Caregiver & { credentials: CaregiverCredential[] }` where:
```ts
interface CaregiverCredential {
  id: string;
  title: string;
  issuer: string | null;
  issuedAt: string | null;
}
```

#### `GET /caregivers/:id/availability?date=<ISO date>`
- **Response**:
```ts
{
  slots: { start: string; end: string }[];
  blocks: { start: string; end: string; reason: string | null }[];
}
```

---

### Profile

| Method | Path | Called via |
|---|---|---|
| GET | `/users/me/profile` | `useGetMyProfileQuery` |
| PUT | `/users/me/profile` | `useUpdateMyProfileMutation` |

#### `GET /users/me/profile` / `PUT /users/me/profile`
- **Request** (PUT only): `Partial<ClientProfile>`
- **Response**:
```ts
interface ClientProfile {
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
```
Matches the backend's `ClientProfile` Prisma model, minus `id`/`userId`/timestamps.

---

### Bookings

| Method | Path | Called via |
|---|---|---|
| GET | `/bookings` | `useGetMyBookingsQuery` |
| GET | `/bookings/:id` | `useGetBookingDetailQuery` |
| POST | `/bookings` | `useCreateBookingMutation` |
| PATCH | `/bookings/:id/cancel` | `useCancelBookingMutation` |

#### Shared `Booking` shape (all four endpoints)
```ts
type BookingStatus =
  | "PENDING" | "ACCEPTED" | "CONFIRMED" | "IN_PROGRESS"
  | "COMPLETED" | "CANCELLED" | "DISPUTED";

interface Booking {
  id: string;
  workerId: string;
  workerName: string;
  categoryName: string;
  status: BookingStatus;
  scheduledStart: string;
  durationHours: number;
  totalAmountKobo: string;
  careAddress: string;
  completedAt?: string;
  refundStatus?: "PENDING" | "COMPLETED";
  refundAmountKobo?: string;
}
```

#### `GET /bookings?status=<BookingStatus>`
- **Response**: `Booking[]`

#### `GET /bookings/:id`
- **Response**: `Booking`

#### `POST /bookings`
- **Request**:
```ts
{
  workerId: string;
  categoryId: string;
  scheduledStart: string;
  durationHours: number;
  careAddress: string;
  careRequirements?: string;
}
```
- **Response**: `Booking`

#### `PATCH /bookings/:id/cancel`
- **Request body**: `{ reason: string }` (id is in the URL)
- **Response**: `void` (204/empty expected)

---

### Payments

| Method | Path | Called via |
|---|---|---|
| POST | `/payments/initiate` | `useInitiatePaymentMutation` |

#### `POST /payments/initiate`
- **Request**: `{ bookingId: string }`
- **Response**:
```ts
{
  authorizationUrl: string;
  reference: string;
  amountKobo: string;
  clientEmail: string;
}
```
- Client then launches the Paystack inline widget with `reference`/`amountKobo`/`clientEmail`, and polls `GET /bookings/:id` until `status === "CONFIRMED"`. There is **no** client-called "confirm payment" endpoint — confirmation only happens via the backend's Paystack webhook, by design (see `context/features/payments-flow.md`).

---

### Reviews

| Method | Path | Called via |
|---|---|---|
| POST | `/reviews` | `useSubmitReviewMutation` |
| PATCH | `/reviews/:id` | `useUpdateReviewMutation` |

#### `POST /reviews`
- **Request**: `{ bookingId: string; rating: number; body?: string }`
- **Response**: `{ id: string; createdAt: string }`
- Invalidates the `Booking`, `Review`, and `Caregiver` tags — a new review is expected to change the worker's `avgRating` everywhere it's shown.

#### `PATCH /reviews/:id`
- **Request body**: `{ rating?: number; body?: string }` (id is in the URL)
- **Response**: `void`
- Only allowed within the backend's 48-hour edit window (`Review.lockedAt` in the Prisma schema); the client hides the edit control once its own 48hr timer expires, but the backend is the actual enforcement point.

---

### Reports

| Method | Path | Called via |
|---|---|---|
| POST | `/reports` | `useSubmitReportMutation` |
| GET | `/reports/me` | `useGetMyReportsQuery` |

#### `POST /reports`
- **Request**: `{ bookingId?: string; accusedId: string; category: string; description: string; imageUrls?: string[] }`
- **Response**: `{ referenceNumber: string }`
- `category` values used client-side: `safety_concern`, `misconduct`, `no_show`, `quality_issue`, `fraud`, `other`. `safety_concern`/`misconduct` are flagged in the UI as safeguarding categories that get escalated — that escalation is entirely backend logic, per `context/features/reviews-and-reports.md`.

#### `GET /reports/me`
- **Response**:
```ts
type ReportStatus = "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "ESCALATED";

interface Report {
  id: string;
  bookingId?: string;
  accusedId: string;
  category: string;
  description: string;
  status: ReportStatus;
  createdAt: string;
}
```

---

### Notifications

| Method | Path | Called via |
|---|---|---|
| GET | `/notifications` | `useGetNotificationsQuery` |

#### `GET /notifications`
- **Response**:
```ts
interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}
```
Used only for the initial load; live updates arrive over the socket (`chat:message` → synthesized notification) rather than by polling this endpoint. **See the "mark as read" gap below — there is no endpoint call for that.**

---

### Chat (REST)

| Method | Path | Called via |
|---|---|---|
| GET | `/chat/conversations` | `useGetConversationsQuery` |
| GET | `/chat/:conversationId/messages` | `useGetMessagesQuery` |
| POST | `/chat/upload` | `useInitiateChatUploadMutation` |
| PUT | *(presigned `uploadUrl`, not this API)* | `useSendFile` hook, after `/chat/upload` |

#### `GET /chat/conversations`
- **Response**:
```ts
interface Conversation {
  id: string;
  workerName: string;
  lastMessagePreview: string;
  unreadCount: number;
}
```

#### `GET /chat/:conversationId/messages`
- **Response**: `ChatMessage[]` (shape below, shared with the socket events)

#### `POST /chat/upload`
- **Request**: `{ conversationId: string; mimeType: string; fileSize: number; filename: string }`
- **Response**: `{ uploadUrl: string; fileUrl: string }`
- Flow: `POST /chat/upload` → `PUT <uploadUrl>` (the file bytes go directly to storage, not through the backend API) → `emit("chat:send", { conversationId, fileUrl, fileType, fileName })` over the socket. Matches the presign-then-PUT pattern in `overall-project-structure.md`'s chat sequence diagram.

---

## 🔌 B. WebSocket events (Socket.io, `/chat` namespace)

Connection: `io("${NEXT_PUBLIC_WS_URL}/chat", { auth: { token: accessToken }, transports: ["websocket"] })`, established only once an access token exists, torn down on unmount/logout.

```ts
interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string | null;
  fileUrl: string | null;
  fileType: string | null;
  createdAt: string;
  status?: "sending" | "sent"; // client-local only, never sent over the wire
}
```

| Direction | Event | Payload | Where |
|---|---|---|---|
| Client → Server | `chat:join` | `{ conversationId: string }` | `ChatWindow`, on mount |
| Client → Server | `chat:leave` | `{ conversationId: string }` | `ChatWindow`, on unmount |
| Client → Server | `chat:send` | `{ conversationId, text }` **or** `{ conversationId, fileUrl, fileType, fileName }` | `ChatWindow.sendMessage` / `useSendFile` |
| Client → Server | `chat:typing` | `{ conversationId: string }` | `ChatWindow`, on input change |
| Client → Server | `chat:heartbeat` | *(no payload)* | `SocketProvider`, every 60s while connected |
| Server → Client | `chat:message` | `{ message: ChatMessage }` | `SocketProvider` — dispatches `messageReceived`; if the conversation isn't the active one, also synthesizes an `AppNotification` |
| Server → Client | `chat:message:ack` | `{ messageId: string; sentAt: string }` | `ChatWindow` — one-shot (`socket.once`) per send, resolves the optimistic message |
| Server → Client | `chat:typing` | `{ userId: string; conversationId: string }` | `SocketProvider` — auto-clears after 3s client-side |
| Server → Client | `chat:presence` | `{ userId: string; status: "online" \| "offline" \| "away" }` | `SocketProvider` |

**Not implemented client-side** despite being part of the documented contract in `overall-project-structure.md`: `chat:read` (client→server read receipts) and `chat:history` (server→client initial message dump on join — this client instead fetches history via the REST `GET /chat/:conversationId/messages` call). See [Open Questions](#-e-open-questions--integration-risks).

---

## 🔐 C. Routes this app hosts itself (NextAuth)

These live inside this Next.js app (`app/api/auth/[...nextauth]/route.ts`), not on the NestJS backend. NextAuth v4 auto-generates them from `authOptions`:

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/auth/providers` | Lists configured providers (`credentials`, `google`) |
| GET/POST | `/api/auth/csrf` | CSRF token for the sign-in POST |
| GET/POST | `/api/auth/signin`, `/api/auth/signin/:provider` | Sign-in entry points |
| POST | `/api/auth/signout` | Ends the NextAuth session |
| GET/POST | `/api/auth/callback/credentials` | Invokes `authorize()` → `POST /auth/login` on the backend |
| GET/POST | `/api/auth/callback/google` | Google OAuth callback |
| GET | `/api/auth/session` | Current session (used internally by `useSession()`) |

---

## 📎 D. Referenced but not called by this client

Things `overall-project-structure.md` and `context/project-overview.md` describe as part of the platform, that this client codebase does not currently call:

| Endpoint / mechanism | Where it's described | Status here |
|---|---|---|
| `GET /chat/presence/:userId` | `overall-project-structure.md` §"Presence system" — polling a conversation partner's presence via Redis lookup | Not called — this client relies entirely on the `chat:presence` socket event instead |
| `POST /auth/refresh` (or equivalent) | Implied by the documented 15-min access token / 30–90 day rotating refresh token design in §"Auth & Security" | Not called anywhere — see Open Questions |
| Payment gateway webhooks (`/payments/webhooks/paystack`, `/payments/webhooks/flutterwave`) | `overall-project-structure.md` architecture diagram & suggested project structure | Backend-only by design; this client never calls a webhook, it only polls `GET /bookings/:id` for the resulting status change |
| `PATCH /notifications/:id/read` or similar | Implied by `Notification.isRead` in the Prisma schema | **Not implemented anywhere, including the endpoint file** — see Open Questions |
| Flutterwave as a payment path | Listed as the "secondary gateway" throughout `overall-project-structure.md` | This client only ever calls `/payments/initiate` and only integrates Paystack's inline widget; there's no gateway selection |
| Worker-side, admin-side, and AI-feature endpoints (verification queue, disputes, payouts, AI matching, etc.) | Both reference docs describe these extensively | Entirely out of scope for this codebase — those belong to the worker app and admin dashboard, separate frontends against the same backend |

---

## ❓ E. Open questions / integration risks

These aren't bugs in this client — they're places where the client's assumptions about the backend contract haven't been (and can't be, without the backend code) verified, worth confirming before integration testing:

1. **Response envelope inconsistency.** The one endpoint we can see the raw shape of end-to-end — `POST /auth/login` — is enveloped as `{ data: { user, accessToken } }` (per `lib/auth.ts`'s `data.data.user.id` access). Every *other* RTK Query endpoint in this app is typed as if the response body **is** the payload directly (e.g. `GET /bookings` → `Booking[]`, not `{ data: Booking[] }`), with no `transformResponse` unwrapping anywhere in `caregiverngApi`. If the backend wraps all responses in the same `{ data: T }` envelope (a common NestJS convention, and the only pattern we have direct evidence of), then every endpoint in this document beyond `/auth/login` is missing an unwrap step and would currently misparse real responses. Worth confirming against the actual backend before wiring this client to it.

2. ~~**Base URL / version prefix.**~~ **Resolved** — `NEXT_PUBLIC_API_URL`/`NEXT_PUBLIC_WS_URL` now include the `/api/v1` prefix (`http://localhost:5000/api/v1`), matching `overall-project-structure.md`'s `GET /api/v1/...` examples.

3. ~~**No token refresh flow.**~~ **Resolved** — RTK Query (`caregiverngApi`) now uses `baseQueryWithReauth` to handle `401 Unauthorized` responses by transparently calling `/auth/refresh` with `credentials: "include"`, updating the Redux credentials, and retrying the request seamlessly.

4. **Notification "mark read" doesn't persist.** `NotificationBell`'s `markAllRead()` is a pure local Redux mutation — dispatched on opening the bell, never sent to the backend. Reloading the app (or the notification list being refetched) will show the same notifications as unread again. There's no `getNotifications` cache invalidation tied to it either, since there's nothing to invalidate against.

5. **`chat:read` / read receipts are unimplemented.** The backend's documented chat contract includes client-emitted `chat:read` and server-emitted read-receipt updates; this client never emits `chat:read`, and `ChatMessage`/`Conversation` have no `readAt`/read-receipt fields client-side at all.

6. **Booking creation doesn't send a computed price.** `POST /bookings`'s request body has no amount field — the client trusts the backend to compute `totalAmountKobo` server-side from `workerId` + `durationHours` (consistent with `context/features/booking-flow.md`'s explicit warning that the client-side estimate is preview-only), but this means the request/response pair alone doesn't show where the authoritative price computation happens — confirm the backend recomputes rather than trusting any client-sent amount.
