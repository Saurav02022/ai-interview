# Intervue

> Built by **Saurav Kumar — SDE-2**
>
> Intervue is a production-oriented mock-interview marketplace with live video calls, role-based onboarding, credit accounting, interviewer payouts, AI-generated interview questions, and post-call AI feedback from recorded transcripts.

[![Deploy Frontend](https://github.com/Saurav02022/ai-interview/actions/workflows/deploy-frontend.yml/badge.svg)](https://github.com/Saurav02022/ai-interview/actions/workflows/deploy-frontend.yml)
[![Deploy Backend](https://github.com/Saurav02022/ai-interview/actions/workflows/deploy-backend.yml/badge.svg)](https://github.com/Saurav02022/ai-interview/actions/workflows/deploy-backend.yml)

## What This Shows

This project was designed like a real product system, not a demo screen:

- **Separated frontend and backend ownership** so UI, business logic, auth verification, database writes, and third-party integrations are isolated.
- **Stateless backend authentication** using Clerk JWTs verified in FastAPI through JWKS, which keeps the API horizontally scalable.
- **Async Python service layer** with FastAPI, `httpx`, and Prisma Client Python for non-blocking API and database workflows.
- **Transactional booking and credit accounting** so interviewee deductions, booking creation, and interviewer earnings are handled deliberately.
- **Idempotent webhook handling** for Stream recording/transcription events, avoiding duplicate feedback or duplicate earning transactions.
- **Path-filtered CI/CD** with independent frontend and backend pipelines, Docker smoke tests, Artifact Registry images, and Cloud Run deployments.
- **Explicit operational runbooks** for local setup, environment contracts, GCP setup, and deployment recovery.

## Live Deployment

| Service | URL |
|---------|-----|
| Frontend | https://intervue-frontend-cxljs3igra-el.a.run.app |
| Backend | https://intervue-backend-cxljs3igra-el.a.run.app |
| Health Check | https://intervue-backend-cxljs3igra-el.a.run.app/health |

## Table of Contents

- [Architecture](#architecture)
- [Core Flows](#core-flows)
- [Low-Level Design](#low-level-design)
- [Reliability Decisions](#reliability-decisions)
- [CI/CD](#cicd)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Running Locally](#running-locally)
- [Deployment](#deployment)
- [Environment Variables](#environment-variables)

## Architecture

```text
Client Browser
  |
  | HTTPS
  v
Next.js 16 App Router
  - Clerk UI/session handling
  - Server Actions
  - Stream Video SDK
  - API proxy for client-side calls
  |
  | Authorization: Bearer <Clerk JWT>
  v
FastAPI Backend
  - Clerk JWKS verification
  - Role and ownership checks
  - Booking, credits, payouts
  - Stream call and webhook integration
  - Gemini feedback/question generation
  |
  +--> PostgreSQL/Supabase
  +--> Stream.io
  +--> Google Gemini
  +--> Resend
```

### Service Boundaries

| Boundary | Responsibility |
|----------|----------------|
| `frontend/` | Product UI, Clerk pages, server actions, Stream call room, proxy route |
| `backend/app/routers/` | HTTP contract and request validation |
| `backend/app/services/` | Business logic, third-party integration, database writes |
| `backend/app/dependencies.py` | Auth verification, user context, token-bucket rate limiting |
| `backend/prisma/` | Database schema and migration history |
| `.github/workflows/` | Build, smoke test, push, deploy |

The frontend never owns business decisions. It asks the backend for actions such as booking, payout, call access, and AI generation. The backend verifies the caller, role, ownership, and state before mutating anything.

## Core Flows

### Auth Flow

```text
Browser signs in with Clerk
  -> Next.js gets Clerk session token
  -> Server Action or proxy attaches Bearer token
  -> FastAPI fetches/caches Clerk JWKS
  -> FastAPI verifies RS256 token
  -> Backend loads/upserts internal User
  -> Route handler receives typed ClerkUser context
```

Important detail: the API does not trust the frontend session blindly. Every protected backend route verifies the JWT independently.

### Booking Flow

```text
Interviewee selects slot
  -> POST /api/bookings
  -> Verify role is INTERVIEWEE
  -> Verify interviewer exists and slot is free
  -> Verify interviewee has enough credits
  -> Create/get Stream call
  -> DB transaction:
       create Booking
       create BOOKING_DEDUCT transaction
       decrement interviewee credits
  -> Return bookingId and streamCallId
```

This flow keeps user-facing booking behavior predictable while preserving an auditable credit ledger.

### Live Call Flow

```text
User opens /call/[callId]
  -> Frontend requests /api/calls/:callId
  -> Backend verifies caller is part of the booking
  -> Backend creates a Stream user token
  -> Frontend joins Stream video call
  -> Stream records/transcribes the session
```

The call token is issued only after backend authorization. Users cannot join arbitrary calls by guessing an ID.

### Webhook And Feedback Flow

```text
Stream sends call.recording_ready
  -> Backend stores recording URL

Stream sends call.transcription_ready
  -> Backend resolves booking from call id
  -> Skip if feedback already exists
  -> Download transcript
  -> Normalize speaker segments
  -> Ask Gemini for structured feedback
  -> DB transaction:
       upsert Feedback
       mark Booking completed
       create BOOKING_EARNING transaction
       increment interviewer creditBalance
```

Stream webhooks can be delivered more than once. The handler is built to tolerate retries without duplicating feedback or earnings.

### Payout Flow

```text
Interviewer requests withdrawal
  -> Rate limit: 3 requests/hour/user
  -> Validate available creditBalance
  -> Apply platform fee
  -> Create PROCESSING payout
  -> Send admin email through Resend
  -> Admin reviews /payout/:id
  -> Admin password approves payout
  -> Mark payout PROCESSED
```

## Low-Level Design

### Database Model

```text
User
  id
  clerkUserId
  email
  role: UNASSIGNED | INTERVIEWEE | INTERVIEWER
  interviewee fields: credits, currentPlan, creditsLastAllocatedAt
  interviewer fields: bio, title, company, yearsExp, categories, creditRate, creditBalance

Availability
  interviewerId -> User
  startTime
  endTime
  status: AVAILABLE | BOOKED | BLOCKED

Booking
  intervieweeId -> User
  interviewerId -> User
  startTime
  endTime
  status: SCHEDULED | COMPLETED | CANCELLED
  creditsCharged
  streamCallId
  recordingUrl

Feedback
  bookingId -> Booking
  summary
  technical
  communication
  problemSolving
  recommendation
  strengths[]
  improvements[]
  overallRating
  sessionRating

CreditTransaction
  userId -> User
  bookingId -> Booking?
  amount
  type: CREDIT_PURCHASE | BOOKING_DEDUCT | BOOKING_EARNING | ADMIN_ADJUST

Payout
  interviewerId -> User
  credits
  platformFee
  netAmount
  paymentMethod
  paymentDetail
  status: PROCESSING | PROCESSED
```

### Index Strategy

```prisma
@@index([interviewerId, startTime])   // slot lookup per interviewer
@@index([status, createdAt])          // admin/status queues
@@index([interviewerId, status])      // interviewer dashboard
@@index([intervieweeId, status])      // interviewee appointments
```

### API Surface

All protected routes expect:

```http
Authorization: Bearer <clerk_jwt>
```

| Area | Routes |
|------|--------|
| User | `GET /api/user/me`, `POST /api/user/sync` |
| Onboarding | `POST /api/onboarding` |
| Explore | `GET /api/interviewers`, `GET /api/interviewers/:id` |
| Booking | `POST /api/bookings` |
| Appointments | `GET /api/appointments` |
| Dashboard | availability, appointments, stats, withdrawal, withdrawal history |
| Call | `GET /api/calls/:callId` |
| AI | `POST /api/ai/questions` |
| Payout | `GET /api/payouts/:id`, `POST /api/payouts/:id/approve` |
| Webhooks | `POST /api/webhooks/stream` |

Error responses follow FastAPI's standard shape:

```json
{ "detail": "message" }
```

## Reliability Decisions

### Stateless Auth

The backend verifies Clerk JWTs using JWKS and does not depend on sticky sessions, server-side session storage, or shared cookies. This keeps Cloud Run instances disposable and easy to scale.

### Idempotent Webhooks

Stream webhooks are designed for retries. The backend checks existing feedback and earning records before creating new ones, so duplicate webhook delivery does not create duplicate business events.

### Rate Limiting

`backend/app/dependencies.py` implements token-bucket rate limiting per Clerk user ID:

```python
booking_rate_limit = RateLimiter(capacity=5, refill_rate=5 / 3600)
withdrawal_rate_limit = RateLimiter(capacity=3, refill_rate=3 / 3600)
```

This is intentionally simple and local-process based. For multi-region or high-scale traffic, the next step would be Redis-backed distributed rate limiting.

### Deployment Safety

Each service has a separate pipeline:

- Build Docker image
- Run container locally in CI
- Smoke test the container
- Push image to Artifact Registry
- Deploy to Cloud Run

The deploy job depends on the smoke test. A failing container never reaches Cloud Run.

### Known Tradeoffs

This README is intentionally explicit about tradeoffs because real systems are never perfect:

- The booking conflict check happens before the transaction. At larger scale, add a database-level uniqueness guard or transaction-level lock for `(interviewerId, startTime)`.
- The in-memory rate limiter is enough for the current Cloud Run setup, but should move to Redis if running multiple hot instances under high traffic.
- Webhook logging is currently application-level. A production hardening pass should add structured logs, trace IDs, and alerting around failed transcript/feedback generation.
- Secrets are provided through Cloud Run/GitHub Actions env vars. Moving sensitive values to Secret Manager would improve rotation and access auditing.

## CI/CD

The repository uses two independent GitHub Actions workflows:

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| `deploy-frontend.yml` | `frontend/**` | Build, smoke test, push, deploy Next.js |
| `deploy-backend.yml` | `backend/**` | Build, smoke test, push, deploy FastAPI |

Images are tagged with the git commit SHA:

```text
asia-south1-docker.pkg.dev/<project>/intervue/intervue-frontend:<sha>
asia-south1-docker.pkg.dev/<project>/intervue/intervue-backend:<sha>
```

GCP auth uses Workload Identity Federation, so GitHub does not store long-lived service account JSON keys.

## Tech Stack

| Layer | Technology | Reason |
|-------|------------|--------|
| Frontend | Next.js 16, React 19, TypeScript | App Router, server actions, typed UI |
| Styling | Tailwind CSS v4, shadcn/ui, Radix UI | Accessible primitives and consistent design tokens |
| Auth | Clerk | Managed auth and JWT issuance |
| Video | Stream Video SDK | Calls, recordings, transcription hooks |
| Backend | FastAPI, Python 3.12, Uvicorn | Async API service with clean route/service layering |
| Database | PostgreSQL on Supabase | Managed relational data with Prisma schema |
| ORM | Prisma Client Python | Shared schema and typed query client |
| AI | Google Gemini | Question generation and feedback summarization |
| Email | Resend | Transactional payout notifications |
| Containers | Docker multi-stage builds | Reproducible production runtime |
| CI/CD | GitHub Actions | Path-filtered independent service deployment |
| Cloud | GCP Cloud Run, Artifact Registry | Managed containers, scale to zero, simple rollout/rollback |

## Project Structure

```text
ai-interview/
├── .github/
│   └── workflows/
│       ├── deploy-backend.yml
│       └── deploy-frontend.yml
├── scripts/
│   └── setup-gcp.sh
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── dependencies.py
│   │   ├── routers/
│   │   └── services/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── Dockerfile
│   └── requirements.txt
└── frontend/
    ├── app/
    │   ├── (auth)/
    │   ├── (main)/
    │   └── api/proxy/[...path]/
    ├── actions/
    ├── components/
    ├── config/
    ├── hooks/
    ├── lib/
    ├── types/
    ├── Dockerfile
    └── package.json
```

## Running Locally

### Prerequisites

- Node.js 22+
- Python 3.12
- Docker, optional for container testing
- Clerk, Stream.io, Resend, Google AI Studio, and Supabase accounts

### Backend

```bash
cd backend
cp .env.example .env

python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

prisma generate
prisma db push

uvicorn app.main:app --reload --port 8000
```

Backend docs:

```text
http://localhost:8000/docs
```

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

App:

```text
http://localhost:3000
```

### Local Webhooks

```bash
ngrok http 8000
```

Configure Stream webhook URL:

```text
https://<ngrok-domain>/api/webhooks/stream
```

## Deployment

### One-Time GCP Setup

```bash
# Edit PROJECT_ID, BILLING_ACCOUNT, and GITHUB_REPO first.
bash scripts/setup-gcp.sh
```

The setup script creates or configures:

- GCP project
- Billing link
- Required APIs
- Artifact Registry repository
- GitHub Actions service account
- Workload Identity Federation pool/provider

### Manual Deploy Reference

Backend:

```bash
gcloud builds submit backend \
  --tag asia-south1-docker.pkg.dev/<project>/intervue/intervue-backend:<tag>

gcloud run deploy intervue-backend \
  --image asia-south1-docker.pkg.dev/<project>/intervue/intervue-backend:<tag> \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8000 \
  --env-vars-file backend-env.yaml
```

Frontend:

```bash
gcloud builds submit frontend --config frontend-cloudbuild.yaml

gcloud run deploy intervue-frontend \
  --image asia-south1-docker.pkg.dev/<project>/intervue/intervue-frontend:<tag> \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --port 3000 \
  --env-vars-file frontend-env.yaml
```

Cloud Run is public at the platform layer so the browser and Next.js server can reach both services. Application authorization still happens in Clerk/FastAPI for protected routes.

## Environment Variables

### Backend

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Supabase pooler URL for runtime queries |
| `DIRECT_URL` | Supabase direct URL for migrations/schema pushes |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `CLERK_PUBLISHABLE_KEY` | Clerk publishable key, optional backend reference |
| `CLERK_ISSUER` | Clerk issuer URL |
| `NEXT_PUBLIC_STREAM_API_KEY` | Stream API key |
| `STREAM_SECRET_KEY` | Stream secret key |
| `GEMINI_API_KEY` | Google AI Studio key |
| `RESEND_API_KEY` | Resend key |
| `ADMIN_EMAIL` | Email receiving payout requests |
| `ADMIN_PAYOUT_PASSWORD` | Password required for payout approval |
| `NEXT_PUBLIC_APP_URL` | Frontend URL used in generated links |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins |

### Frontend

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key baked into frontend bundle |
| `CLERK_SECRET_KEY` | Server-side Clerk secret |
| `NEXT_PUBLIC_STREAM_API_KEY` | Stream API key baked into frontend bundle |
| `NEXT_PUBLIC_APP_URL` | Public frontend base URL |
| `BACKEND_URL` | Server-side FastAPI base URL |

### GitHub Actions Secrets

| Secret | Description |
|--------|-------------|
| `GCP_PROJECT_ID` | GCP project ID |
| `GCP_SERVICE_ACCOUNT` | WIF-enabled deploy service account |
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | WIF provider resource |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk frontend key |
| `CLERK_SECRET_KEY` | Clerk backend/server key |
| `NEXT_PUBLIC_STREAM_API_KEY` | Stream API key |
| `STREAM_SECRET_KEY` | Stream secret |
| `NEXT_PUBLIC_APP_URL` | Cloud Run frontend URL |
| `BACKEND_URL` | Cloud Run backend URL |
| `DATABASE_URL` | Supabase pooler connection string |
| `DIRECT_URL` | Supabase direct connection string |
| `CLERK_ISSUER` | Clerk issuer URL |
| `RESEND_API_KEY` | Resend API key |
| `GEMINI_API_KEY` | Google AI Studio key |
| `ADMIN_EMAIL` | Admin payout email |
| `ADMIN_PAYOUT_PASSWORD` | Payout approval password |
| `CORS_ORIGINS` | Allowed frontend origins |

## Verification Commands

```bash
cd frontend && npm run build
cd backend && python3 -m compileall app
curl https://intervue-backend-cxljs3igra-el.a.run.app/health
```

## Engineering Notes

Intervue is intentionally small enough to understand quickly, but structured like a service that can grow:

- Routes stay thin.
- Services own business logic.
- Environment config is typed.
- Deployments are independently smoke tested.
- External side effects are isolated behind backend services.
- Known tradeoffs are documented instead of hidden.

That is the bar I try to hold as an SDE-2: not just making the feature work, but making the system understandable, deployable, and maintainable by the next engineer.
