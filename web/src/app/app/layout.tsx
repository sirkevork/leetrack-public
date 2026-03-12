import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import AppSidebar from "@/components/nav/AppSidebar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Auth gate — redirect to login if not authenticated
  if (!user) {
    redirect("/login");
  }

  // Fetch profile for sidebar display — include is_pro so tier-aware badge
  // logic can fall back to the legacy boolean column when subscription_tier
  // is not yet populated (e.g. grandfathered Pro accounts).
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, subscription_tier, is_pro")
    .eq("id", user.id)
    .single();

  // Resolve the effective tier so the navbar always has a definitive value.
  // Priority: subscription_tier column > is_pro boolean > default "free".
  const effectiveTier: "free" | "pro" | "studio" =
    profile?.subscription_tier === "studio"
      ? "studio"
      : profile?.subscription_tier === "pro" || profile?.is_pro
      ? "pro"
      : "free";

  // For free-tier users, count coaching sessions created this calendar month
  // so the navbar can display "X / 3 sessions" without a separate client fetch.
  let sessionCount = 0;
  if (effectiveTier === "free") {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { count } = await supabase
      .from("sessions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", startOfMonth.toISOString());

    sessionCount = count ?? 0;
  }

  // Merge computed values into the profile object so AppSidebar receives
  // a single cohesive prop. Structural typing allows the extra fields even
  // though AppSidebar's interface only declares display_name + subscription_tier.
  const enrichedProfile = {
    ...profile,
    // Normalise subscription_tier to the resolved effective value so the
    // sidebar TierBadge always renders the correct pill without needing to
    // duplicate the is_pro fallback logic in the client component.
    subscription_tier: effectiveTier,
    is_pro: profile?.is_pro ?? false,
    // Expose session count for free-tier navbar display.
    session_count_this_month: sessionCount,
  };

  return (
    <div className="flex min-h-screen">
      <AppSidebar user={user} profile={enrichedProfile} />
      {/* Main content area — padded on mobile to account for fixed top bar */}
      <main className="flex-1 overflow-y-auto lg:pt-0 pt-14 min-w-0">
        {children}
      </main>
    </div>
  );
}
