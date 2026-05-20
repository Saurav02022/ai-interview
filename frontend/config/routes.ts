// Central registry of every API route used in the app.
// Next.js server actions call server/ functions directly.
// External webhooks and any future REST consumers use these paths.

export const ROUTES = {
  // ── Webhooks ────────────────────────────────────────────────────────────────
  WEBHOOK_STREAM: "/api/webhooks/stream",

  // ── Auth / User ─────────────────────────────────────────────────────────────
  API_USER_ME: "/api/user/me",

  // ── Onboarding ──────────────────────────────────────────────────────────────
  API_ONBOARDING: "/api/onboarding",

  // ── Explore ─────────────────────────────────────────────────────────────────
  API_INTERVIEWERS: "/api/interviewers",
  API_INTERVIEWER_PROFILE: (id: string) => `/api/interviewers/${id}`,

  // ── Booking ─────────────────────────────────────────────────────────────────
  API_BOOK_SLOT: "/api/bookings",

  // ── Appointments ────────────────────────────────────────────────────────────
  API_APPOINTMENTS: "/api/appointments",

  // ── Dashboard ───────────────────────────────────────────────────────────────
  API_AVAILABILITY: "/api/dashboard/availability",
  API_DASHBOARD_APPOINTMENTS: "/api/dashboard/appointments",
  API_DASHBOARD_STATS: "/api/dashboard/stats",
  API_WITHDRAWAL: "/api/dashboard/withdrawal",
  API_WITHDRAWAL_HISTORY: "/api/dashboard/withdrawal/history",

  // ── Call ────────────────────────────────────────────────────────────────────
  API_CALL: (callId: string) => `/api/calls/${callId}`,

  // ── AI ──────────────────────────────────────────────────────────────────────
  API_AI_QUESTIONS: "/api/ai/questions",

  // ── Payout (admin) ──────────────────────────────────────────────────────────
  API_PAYOUT_APPROVE: (id: string) => `/api/payouts/${id}/approve`,
} as const;

// HTTP method constants used across route handlers
export const METHOD = {
  GET: "GET",
  POST: "POST",
  PATCH: "PATCH",
  DELETE: "DELETE",
} as const;
