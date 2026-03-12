"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import CoPilotChat from "@/components/CoPilotChat";
import { MessageSquare, Zap, Crown } from "lucide-react";

const FREE_DAILY_LIMIT = 10;

export default function StandaloneChatPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select(
          "subscription_tier, is_pro, primary_daw, genre_preferences, experience_level, display_name"
        )
        .eq("id", user.id)
        .single();

      // Also fetch today's chat usage
      const today = new Date().toISOString().split("T")[0];
      const { data: usageData } = await supabase
        .from("chat_usage")
        .select("message_count")
        .eq("user_id", user.id)
        .eq("message_date", today)
        .single();

      setProfile({
        ...data,
        messagesUsedToday: usageData?.message_count ?? 0,
      });
      setLoading(false);
    };

    fetchProfile();
  }, []);

  const tier =
    profile?.subscription_tier || (profile?.is_pro ? "pro" : "free");
  const isPro = tier === "pro" || tier === "studio";
  const messagesLeft = isPro
    ? null
    : Math.max(0, FREE_DAILY_LIMIT - (profile?.messagesUsedToday ?? 0));

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Page header */}
      <div className="border-b border-border-subtle bg-surface/30 backdrop-blur-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h1 className="font-sans font-bold text-foreground text-base tracking-wide">
              Chat Coach
            </h1>
            <p className="font-mono text-[10px] text-muted uppercase tracking-widest">
              Ask anything — no upload needed
            </p>
          </div>
        </div>

        {/* Usage indicator */}
        {!loading && (
          <div className="flex items-center gap-3">
            {isPro ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30">
                <Crown className="w-3 h-3 text-primary" />
                <span className="font-mono text-[10px] text-primary uppercase tracking-widest">
                  {tier === "studio" ? "Studio" : "Pro"} — Unlimited
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-border-subtle">
                  <Zap className="w-3 h-3 text-muted" />
                  <span className="font-mono text-[10px] text-muted uppercase tracking-widest">
                    {messagesLeft}/{FREE_DAILY_LIMIT} messages today
                  </span>
                </div>
                {messagesLeft === 0 && (
                  <a
                    href="/pricing"
                    className="px-3 py-1.5 rounded-full bg-primary text-background font-sans font-bold text-[10px] uppercase tracking-widest hover:opacity-90 transition-opacity"
                  >
                    Upgrade
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col max-w-3xl mx-auto w-full p-4 md:p-6">
        {/* Context pills — what the coach knows */}
        {!loading && profile?.primary_daw && (
          <div className="flex flex-wrap gap-2 mb-4">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-border-subtle">
              <span className="font-mono text-[10px] text-muted uppercase tracking-widest">
                DAW:
              </span>
              <span className="font-sans text-[11px] text-foreground font-semibold">
                {profile.primary_daw
                  .replace(/_/g, " ")
                  .replace(/\b\w/g, (c: string) => c.toUpperCase())}
              </span>
            </div>
            {profile.genre_preferences?.length > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-border-subtle">
                <span className="font-mono text-[10px] text-muted uppercase tracking-widest">
                  Genres:
                </span>
                <span className="font-sans text-[11px] text-foreground font-semibold">
                  {profile.genre_preferences.slice(0, 2).join(", ")}
                  {profile.genre_preferences.length > 2 &&
                    ` +${profile.genre_preferences.length - 2}`}
                </span>
              </div>
            )}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/50 border border-border-subtle/50">
              <span className="font-mono text-[10px] text-muted/60 uppercase tracking-widest">
                Coach has your preferences in context
              </span>
            </div>
          </div>
        )}

        {/* CoPilot Chat in standalone mode */}
        <div className="flex-1">
          <CoPilotChat mode="standalone" />
        </div>

        {/* Free tier upgrade nudge */}
        {!isPro && messagesLeft !== null && messagesLeft <= 3 && messagesLeft > 0 && (
          <div className="mt-4 p-3 rounded-xl bg-surface/50 border border-border-subtle flex items-center justify-between gap-4">
            <p className="font-sans text-xs text-muted">
              <span className="text-foreground font-semibold">
                {messagesLeft} message{messagesLeft !== 1 ? "s" : ""} left today.
              </span>{" "}
              Upgrade to Pro for unlimited coaching conversations.
            </p>
            <a
              href="/pricing"
              className="shrink-0 px-4 py-2 rounded-full bg-primary text-background font-sans font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              Go Pro
            </a>
          </div>
        )}

        {/* Zero messages nudge */}
        {!isPro && messagesLeft === 0 && (
          <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between gap-4">
            <div>
              <p className="font-sans text-sm font-bold text-foreground mb-1">
                Daily limit reached
              </p>
              <p className="font-sans text-xs text-muted">
                Free plan includes {FREE_DAILY_LIMIT} chat messages per day. Resets at midnight. Upgrade to Pro for unlimited messages.
              </p>
            </div>
            <a
              href="/pricing"
              className="shrink-0 px-5 py-2.5 rounded-full bg-primary text-background font-sans font-bold text-sm uppercase tracking-wider hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Upgrade to Pro
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
