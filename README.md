# Leetrack (Dal Segno) — AI Music Production Coaching Platform

Leetrack is a full-stack SaaS platform that helps music producers finish unfinished tracks. Rather than acting as an automated mastering tool or generative music widget, Leetrack acts as a **creative arrangement coach**: producers upload a work-in-progress audio bounce, specify their DAW and where they feel stuck, and receive structured, section-by-section, DAW-specific coaching feedback.

*(Originally conceived under the working title **"Dal Segno"** — the musical directive to return to the sign and complete the piece.)*

> **Public Repository Notice:** This repository is a sanitized, public-ready export of the Leetrack codebase designed for engineering review. See [Sanitized Export Notes](#sanitized-export-notes) for details on omitted assets and credentials.

---

## Architecture Overview

```text
+-------------------------------------------------------------------------------+
|                           CLIENT (Browser / Vercel)                           |
|  Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · WaveSurfer.js · GSAP  |
+---------------------------------------+---------------------------------------+
                                        |
                    Auth, RLS Queries,  |  Server Actions & API Routes
                    Audio Upload        |  (/actions/analyze, /api/chat,
                    +-------------------+   /api/checkout, /api/webhooks/stripe)
                    |                   |
                    v                   v
+-----------------------------+   +---------------------------------------------+
|   SUPABASE (Managed Cloud)  |   |   AUDIO ANALYSIS & COACHING API (FastAPI)   |
|  - PostgreSQL + RLS Policies|   |   Deployed on Render / Fly.io (+ RunPod)    |
|  - Auth (SSR Cookie Session)|   |                                             |
|  - Storage (audio-uploads)  |<--+  1. Audio Download & Safe Temp Cleanup      |
+-----------------------------+   |  2. Fast DSP Telemetry (librosa, pyloudnorm)|
              ^                   |     BPM, Key, LUFS, Spectral Centroid,      |
              |                   |     RMS Energy Curve, Section Segmentation  |
              |                   |  3. 4-Dimension Completion Scoring (0-100)  |
+-----------------------------+   |  4. Coaching Layer:                         |
|           STRIPE            |   |     - Default: Rule-based Telemetry Coach   |
|  Checkout · Billing Portal  |   |       (CPU-safe, zero LLM latency/cost)     |
|  Subscription Webhooks -----+   |     - Optional GPU: Qwen2-Audio, MERT,      |
+-----------------------------+   |       Demucs v4 via HuggingFace / RunPod    |
                                  +---------------------------------------------+
```

For a deeper look at API contracts, error handling, and security boundaries, see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, WaveSurfer.js, Recharts, GSAP, Lenis, Lucide Icons |
| **Backend / DSP** | Python 3.10+, FastAPI, Uvicorn, Pydantic v2, `librosa`, `soundfile`, `pyloudnorm`, NumPy, SciPy |
| **AI / Coaching** | Deterministic telemetry coaching engine (`api/services/analysis_coach.py`) + pluggable GPU providers (Qwen2-Audio, MERT-v1-330M, Demucs v4 via RunPod / Replicate / HuggingFace) |
| **Data & Auth** | Supabase (PostgreSQL with Row Level Security, SSR Auth, Object Storage) |
| **Billing** | Stripe Checkout, Customer Billing Portal, signed Webhook handler |
| **Observability & Hosting** | Vercel (Frontend), Render / Fly.io (Python API), RunPod (Optional GPU), Sentry |

---

## Key Engineering Decisions & Trade-offs

1. **Decoupled Next.js + Python FastAPI Services:** Heavy DSP (`librosa`, NumPy, SciPy) and optional PyTorch/Transformers audio models do not fit Node.js serverless constraints. Splitting audio processing into a dedicated FastAPI service keeps the Next.js app fast on Vercel while allowing independent scaling of CPU/GPU workers.
2. **CPU-Safe Default Pipeline with Progressive GPU Upgrade:** Running full transformer audio models on CPU causes timeouts on free/starter tiers (e.g., Render's ~100s gateway budget). The pipeline defaults to `ANALYSIS_PROVIDER=local` and `LLM_PROVIDER=pipeline` — extracting real DSP features, structural sections, and a deterministic 0–100 completion score in seconds, then compiling DAW-specific advice from genre conventions. GPU models (Qwen2-Audio, MERT, Demucs) are lazy-loaded behind feature flags.
3. **Pre-computed Scoring Mode (`POST /score` Mode B):** Re-downloading audio to recompute a track's completion score is wasteful. `/score` supports both raw `audio_url` (Mode A) and pre-computed `sections` + `basic_features` payloads (Mode B), enabling instant score recalculation from cached session telemetry.
4. **Defensive Schema Normalization:** Coaching payloads from different backends (rule-based pipeline vs. multimodal LLM JSON output) pass through `web/src/lib/coaching/normalize.ts` before persistence, preventing frontend rendering crashes if a model omits or renames nested fields.
5. **Defense-in-Depth with Supabase RLS:** User tables (`profiles`, `tracks`, `sessions`, `coaching_sessions`, `user_insights`, `chat_usage`, `challenge_completions`) enforce PostgreSQL Row Level Security (`auth.uid() = user_id`), restricting service-role access strictly to server-side Stripe webhooks and background caching.

---

## Repository Structure

```text
leetrack-public/
├── web/                          # Next.js 16 App Router frontend & API routes
│   ├── src/
│   │   ├── app/                  # Public marketing pages, /app workspace, Server Actions, API routes
│   │   ├── components/           # Waveform player, coaching session UI, charts, upload wizard
│   │   ├── data/                 # Genre reference library, learning modules, challenges
│   │   ├── lib/coaching/         # Coaching payload normalizer
│   │   └── utils/supabase/       # Browser, server, and middleware Supabase SSR clients
│   ├── supabase/migrations/      # V2 PostgreSQL schema & challenges/referrals migrations
│   └── scripts/                  # Seed SQL for weekly creative challenges
├── api/                          # Python FastAPI audio analysis & coaching engine
│   ├── main.py                   # FastAPI app, routes (/detect, /analyze/full, /score, /compare, /analyze/coach, /analyze/chat)
│   ├── analysis/                 # librosa feature extraction, section detection, 4-dimension scoring, reference comparison
│   ├── services/                 # Coaching orchestrator, rule-based DAW coach, chat service, optional HF/MERT/Demucs wrappers
│   ├── models/                   # Lazy-loaded audio ML model adapters
│   ├── data/genres/              # Genre arrangement templates & conventions (JSON)
│   ├── prompts/                  # Structured JSON prompt template for Qwen2-Audio
│   ├── utils/                    # Safe audio downloader with byte/timeout limits + numba warmup
│   └── tests/                    # Offline pytest suite using synthetic fixture
├── database/                     # Initial V1 base schema & Supabase Storage RLS SQL
├── scripts/                      # Phase 5 coaching_sessions SQL & V1->V2 TypeScript migration script
├── fixtures/                     # Synthetic JSON fixture illustrating API response shapes
├── docs/ARCHITECTURE.md          # Detailed system architecture, contracts, and security boundaries
├── .env.example                  # Sanitized environment variable template
├── SECURITY.md                   # Security policy & boundary overview
└── LICENSE                       # MIT License
```

---

## Local Setup

### Prerequisites
- **Node.js 20+** and `npm`
- **Python 3.10+** and `pip`
- *(Optional for full end-to-end flow)* A Supabase project and Stripe test account

### 1. Configure Environment Variables
```bash
cp .env.example web/.env.local
cp .env.example .env
```
By default, `.env.example` sets `ANALYSIS_PROVIDER=local`, `DEMUCS_PROVIDER=skip`, `LLM_PROVIDER=pipeline`, and `MOCK_LLM=true` so the Python API runs entirely on CPU with **no HuggingFace, Replicate, or RunPod credentials required**.

### 2. Run the Python Analysis API (Works Standalone & Offline)
```bash
python3 -m venv api/.venv
source api/.venv/bin/activate
pip install -r api/requirements.txt

# Start the FastAPI server on http://127.0.0.1:8000
uvicorn api.main:app --reload
```

You can test the scoring engine and API contracts immediately without any external services or audio files:
```bash
pip install pytest httpx
pytest api/tests/test_scoring_and_api.py
```

### 3. Run the Next.js Frontend
```bash
cd web
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
- **Without Supabase/Stripe credentials:** Public marketing pages (`/`, `/features`, `/how-it-works`, `/pricing`, `/about`, `/blog`) render immediately; Supabase client utilities gracefully fall back to placeholder URLs so the app does not crash on boot.
- **With Supabase configured:** Apply the SQL migrations in order (`database/supabase_schema.sql`, `database/stripe_profile_schema.sql`, `database/fix_storage_rls.sql`, `web/supabase/migrations/001_v2_schema.sql`, `web/supabase/migrations/002_challenges_referrals.sql`, and `scripts/01_coaching_sessions.sql`) in the Supabase SQL Editor to enable full authentication, track uploads, coaching sessions, and progress tracking.

---

## Sanitized Export Notes

To keep this public repository secure, lightweight, and easy to review, the following items from the private workspace were intentionally excluded:
- **Secrets & Local Configs:** `.env`, `web/.env.local`, `.mcp.json`, and production deployment URLs (replaced by `.env.example` with dummy placeholders).
- **Dependencies & Build Artifacts:** `node_modules/`, `web/.next/`, `api/venv/`, `__pycache__/`, `tsconfig.tsbuildinfo`, and oversized lockfiles (~1.14 GB total reduced to ~1.4 MB).
- **Media, Logs & Scratch Files:** Sample `.wav` audio files, local debug logs (`api_debug.log`, `server.log`), ad-hoc experimentation scripts, internal roadmap notes (`Plan/`), and third-party design template dumps.
- **Synthetic Fixture Added:** `fixtures/sample_analysis_response.json` and `api/tests/test_scoring_and_api.py` were added so reviewers can inspect real payload shapes and execute unit tests without needing audio files or API keys.

---

## License

Released under the [MIT License](LICENSE).
