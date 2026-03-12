# Leetrack Architecture & System Design

This document outlines the data flow, API contracts, error-handling strategy, and security boundaries of the Leetrack platform.

---

## 1. End-to-End Coaching Data Flow

1. **Upload & Fast Preview (`POST /detect`)**
   - Producer drops an audio file in the Next.js New Session Wizard (`web/src/components/session/NewSessionWizard.tsx`).
   - File uploads directly to Supabase Storage (`audio-uploads` bucket) using the authenticated user's session.
   - Frontend optionally calls `POST /detect` on the FastAPI service to extract fast BPM, musical key, duration, and RMS energy curve via `librosa` before launching a full coaching session.
2. **Quota Check & Orchestration (`web/src/app/actions/analyze.ts`)**
   - Next.js Server Action authenticates the user via `@supabase/ssr`, reads `profiles.subscription_tier`, and enforces monthly session quotas (`free: 3`, `pro: 25`, `studio: Infinity`).
   - Sends `POST /analyze/coach` to the Python API with the audio URL, DAW, genre, track stage, and producer context ("where I'm stuck" + desired vibe).
3. **Audio Analysis & Coaching Pipeline (`api/services/coaching_engine.py`)**
   - Downloads audio into a temporary file with strict byte-size (`COACH_MAX_DOWNLOAD_BYTES`) and timeout (`COACH_DOWNLOAD_TIMEOUT`) guards, always cleaned up in a `finally` block.
   - Runs `librosa` + `pyloudnorm` telemetry extraction (`api/analysis/pipeline_fast.py`, `audio_features.py`, `section_analysis.py`) and computes the 4-dimension structural completion score (`api/analysis/scoring.py`):
     - **Arrangement fullness** (0–40 pts)
     - **Section variety** (0–20 pts)
     - **Energy flow** (0–25 pts)
     - **Duration completeness** (0–15 pts)
   - Optionally runs GPU/external enrichment (HuggingFace classifiers, MERT embeddings, Demucs stem separation, or Qwen2-Audio via RunPod) when enabled via environment flags.
   - Compiles structured, DAW-specific coaching feedback (`api/services/analysis_coach.py`) using genre convention templates (`api/data/genres/*.json`).
4. **Normalization & Persistence**
   - The Server Action normalizes the coaching payload via `normalizeCoachingOutput()` (`web/src/lib/coaching/normalize.ts`) and writes records to `tracks` and `sessions` in Supabase.
   - User is redirected to `/app/session/[id]` to inspect the interactive WaveSurfer.js waveform, energy curve chart, section-by-section feedback, and follow-up Co-Pilot Chat (`POST /api/chat` -> `POST /analyze/chat`).

---

## 2. Python FastAPI Contracts (`api/main.py`)

| Endpoint | Method | Purpose | Request Shape |
| :--- | :--- | :--- | :--- |
| `/` | `GET` | Health & version check | — |
| `/detect` | `POST` | Fast BPM, key, duration, and energy curve preview | `{ audio_url }` |
| `/analyze/full` | `POST` | Basic DSP features + section segmentation + optional ML classifiers | `{ audio_url, genre?, daw?, run_advanced? }` |
| `/score` | `POST` | 0–100 completion score & 4-dimension breakdown (Mode A: `audio_url`, Mode B: pre-computed `sections` + `basic_features`) | `{ audio_url? \| (sections, basic_features), genre? }` |
| `/compare` | `POST` | Side-by-side gap report against a reference track (BPM delta, key compatibility, energy correlation, brightness delta) | `{ track_url, reference_url }` |
| `/analyze/coach` | `POST` | Full coaching pipeline returning structured DAW-specific feedback & telemetry | `{ session_id, user_id?, audio_url, daw, genre, stuck_description?, vibe_description?, track_stage?, reference_track_url? }` |
| `/analyze/chat` | `POST` | Contextual follow-up coaching chat using cached session data and DAW context | `{ session_id?, message, conversation_history?, daw? }` |

See [`fixtures/sample_analysis_response.json`](../fixtures/sample_analysis_response.json) for concrete JSON response shapes.

---

## 3. Next.js API Routes & Server Actions

- `web/src/app/actions/analyze.ts` — Authenticated Server Action enforcing plan quotas, calling `/analyze/coach`, normalizing output, and persisting `tracks` + `sessions`.
- `web/src/app/actions/generate-insights.ts` — Aggregates cross-session patterns into `user_insights`.
- `web/src/app/api/chat/route.ts` & `web/src/app/api/chat/standalone/route.ts` — Proxies interactive coaching chat to FastAPI and tracks daily free-tier usage in `chat_usage`.
- `web/src/app/api/checkout/route.ts` & `web/src/app/api/billing-portal/route.ts` — Creates Stripe Checkout and Billing Portal sessions for authenticated users.
- `web/src/app/api/webhooks/stripe/route.ts` — Verifies Stripe webhook signatures (`stripe.webhooks.constructEvent`) and updates `profiles.subscription_tier` via the Supabase service-role client.

---

## 4. Error Handling & Resilience

- **Blocking DSP off the Event Loop:** All `librosa`, download, and scoring calls execute inside a bounded `ThreadPoolExecutor` via `loop.run_in_executor` so FastAPI stays responsive under concurrent requests.
- **Startup Warmup:** `api/utils/warmup.py` pre-compiles `librosa`/`numba` JIT kernels on server startup to avoid cold-start timeouts on first user upload.
- **Graceful Degradation:** Optional ML models (`_safe_classify_genre`, `_safe_detect_instruments`, `_safe_detect_mood`) catch exceptions and return `None` rather than failing the entire analysis request.
- **Explicit Timeout & Cold-Start Messaging:** Server Actions wrap FastAPI calls in `AbortSignal.timeout` and surface actionable hints when receiving `502`/`503` gateway responses during container wake-up.
- **Guaranteed Temp File Cleanup:** Every endpoint that downloads audio guarantees removal of temporary files in a `finally` block (`api/utils/audio_loader.py`).

---

## 5. Security Boundaries

- **Authentication:** Next.js middleware (`web/src/middleware.ts`) refreshes Supabase SSR auth cookies and guards `/app/*` routes.
- **Database Isolation (RLS):** Every user-owned table enables PostgreSQL Row Level Security (`auth.uid() = user_id` or `auth.uid() = id`). Publicly readable tables (`genres`, `challenges`) allow `SELECT` only.
- **Privilege Separation:** `SUPABASE_SERVICE_ROLE_KEY` is never exposed to the browser (`NEXT_PUBLIC_*` is never used for service keys). It is restricted strictly to server-side webhook processing and backend cache writes.
- **Webhook Verification:** Stripe webhooks validate the `stripe-signature` header against `STRIPE_WEBHOOK_SECRET` before mutating subscription tiers.
- **CORS & Resource Limits:** FastAPI restricts origins via `CORS_ORIGINS` and caps audio download sizes and analysis durations to mitigate memory exhaustion and DoS vectors.
