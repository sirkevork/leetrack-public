# Security Policy

## Scope

This repository is a sanitized public export of the Leetrack codebase. No production credentials, API keys, user data, or private audio assets are stored in this repository.

## Security Boundaries in This Architecture

- **Environment Secrets:** All credentials (Supabase service role keys, Stripe secret/webhook keys, HuggingFace/RunPod/Replicate tokens) are loaded exclusively from environment variables and must never be committed to version control.
- **Row Level Security (RLS):** User-owned PostgreSQL tables enforce Supabase RLS policies so client sessions can only read and modify their own rows.
- **Webhook Verification:** Incoming Stripe webhook events require valid signature verification via `STRIPE_WEBHOOK_SECRET` in production.
- **Upload & Processing Limits:** The Python analysis service enforces download byte limits (`COACH_MAX_DOWNLOAD_BYTES`), network timeouts, and audio duration caps to prevent resource exhaustion.

## Reporting a Vulnerability

If you discover a security issue in this codebase, please do **not** open a public issue with exploit details. Instead, report it privately to the repository maintainer via GitHub Security Advisories or direct contact listed on the maintainer's GitHub profile.
