import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/app";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Check whether the user has completed onboarding
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        // ── Referral capture ────────────────────────────────────────────────
        // Priority 1: referred_by stored in auth metadata during email signup.
        // Priority 2: ref query param forwarded through the OAuth redirect URL.
        // NOTE: referred_by column added in migration 002_challenges_referrals.sql
        const referredBy: string | undefined =
          (user.user_metadata?.referred_by as string | undefined) ||
          searchParams.get("ref") ||
          undefined;

        if (referredBy) {
          await supabase
            .from("profiles")
            .update({ referred_by: referredBy })
            .eq("id", user.id);
          // TODO: When profiles.referred_by count for this user reaches multiples
          // of 3, extend subscription_period_end via Stripe billing API
        }
        // ────────────────────────────────────────────────────────────────────

        const { data: profile } = await supabase
          .from("profiles")
          .select("primary_daw, onboarding_completed")
          .eq("id", user.id)
          .single();

        // If the user has never set a primary DAW, treat them as new and send to onboarding
        if (!profile?.primary_daw && !profile?.onboarding_completed) {
          return NextResponse.redirect(new URL("/onboarding", origin));
        }
      }

      // Existing or fully onboarded user — go to app
      return NextResponse.redirect(new URL(next, origin));
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(new URL("/auth/auth-code-error", origin));
}
