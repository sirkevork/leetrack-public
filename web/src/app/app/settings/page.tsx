"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  User,
  CreditCard,
  Sliders,
  Crown,
  Check,
  ChevronDown,
  Loader2,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useSearchParams } from "next/navigation";

const DAWS = [
  { value: "fl_studio", label: "FL Studio" },
  { value: "ableton", label: "Ableton Live" },
  { value: "logic", label: "Logic Pro" },
  { value: "studio_one", label: "Studio One" },
  { value: "bitwig", label: "Bitwig" },
  { value: "pro_tools", label: "Pro Tools" },
  { value: "cubase", label: "Cubase" },
  { value: "reaper", label: "Reaper" },
  { value: "garageband", label: "GarageBand" },
];

const GENRES = [
  "House", "Deep House", "Techno", "Drum & Bass", "Dubstep", "Future Bass",
  "Trap (EDM)", "Trance", "Ambient", "Hip Hop", "Trap", "Lo-Fi Hip Hop",
  "Boom Bap", "Drill", "Pop", "R&B", "Indie", "Rock", "Afrobeats", "Reggaeton",
];

const EXPERIENCE_LEVELS = [
  { value: "beginner", label: "Beginner", desc: "Under 2 years" },
  { value: "intermediate", label: "Intermediate", desc: "2–5 years" },
  { value: "advanced", label: "Advanced", desc: "5+ years" },
];

const TIER_CONFIG = {
  free: {
    label: "Free",
    color: "text-muted",
    border: "border-border-subtle",
    sessions: "3 / month",
    chat: "10 / day",
  },
  pro: {
    label: "Pro",
    color: "text-primary",
    border: "border-primary/30",
    sessions: "25 / month",
    chat: "Unlimited",
  },
  studio: {
    label: "Studio",
    color: "text-secondary",
    border: "border-secondary/30",
    sessions: "Unlimited",
    chat: "Unlimited",
  },
};

export default function SettingsPage() {
  const searchParams = useSearchParams();
  const upgraded = searchParams.get("upgraded") === "true";

  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<"success" | "error" | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);

  // Editable preference fields
  const [displayName, setDisplayName] = useState("");
  const [primaryDaw, setPrimaryDaw] = useState("");
  const [genrePreferences, setGenrePreferences] = useState<string[]>([]);
  const [experienceLevel, setExperienceLevel] = useState("intermediate");

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) { setLoading(false); return; }
      setUser(authUser);

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single();

      if (profileData) {
        setProfile(profileData);
        setDisplayName(profileData.display_name || "");
        setPrimaryDaw(profileData.primary_daw || "");
        setGenrePreferences(profileData.genre_preferences || []);
        setExperienceLevel(profileData.experience_level || "intermediate");
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const toggleGenre = (genre: string) => {
    setGenrePreferences((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleSavePreferences = async () => {
    setSaving(true);
    setSaveFeedback(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: displayName,
        primary_daw: primaryDaw,
        genre_preferences: genrePreferences,
        experience_level: experienceLevel,
      })
      .eq("id", user.id);

    setSaving(false);
    setSaveFeedback(error ? "error" : "success");
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  const handleBillingPortal = async () => {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/billing-portal", { method: "POST" });
      const { url, error } = await res.json();
      if (error) throw new Error(error);
      window.location.href = url;
    } catch (e) {
      console.error("Billing portal error:", e);
      setPortalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex gap-1.5">
          <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.3s]" />
          <span className="w-2 h-2 bg-primary/80 rounded-full animate-bounce [animation-delay:-0.15s]" />
          <span className="w-2 h-2 bg-primary rounded-full animate-bounce" />
        </div>
      </div>
    );
  }

  const tier = (profile?.subscription_tier || (profile?.is_pro ? "pro" : "free")) as "free" | "pro" | "studio";
  const tierInfo = TIER_CONFIG[tier] || TIER_CONFIG.free;

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 pb-24">
      {/* Upgrade success banner */}
      {upgraded && (
        <div className="mb-6 p-4 rounded-xl bg-primary/10 border border-primary/30 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
          <div>
            <p className="font-sans font-bold text-foreground text-sm">
              Welcome to {tier === "studio" ? "Studio" : "Pro"}!
            </p>
            <p className="font-sans text-xs text-muted">
              Your subscription is active. Enjoy unlimited coaching.
            </p>
          </div>
        </div>
      )}

      <h1 className="font-sans font-bold text-2xl text-foreground mb-8 tracking-tight">
        Settings
      </h1>

      {/* ─── Account Section ─────────────────────────────────────────── */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <User className="w-4 h-4 text-muted" />
          <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
            Account
          </h2>
        </div>
        <div className="bg-surface/40 border border-border-subtle rounded-2xl p-5 space-y-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-muted mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name"
              className="w-full bg-background border border-border-subtle rounded-xl px-4 py-2.5 font-sans text-sm text-foreground focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none transition-all placeholder:text-muted/50"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-muted mb-1.5">
              Email
            </label>
            <input
              type="text"
              value={user?.email || ""}
              readOnly
              className="w-full bg-background/50 border border-border-subtle/50 rounded-xl px-4 py-2.5 font-sans text-sm text-muted cursor-not-allowed"
            />
          </div>
        </div>
      </section>

      {/* ─── Subscription Section ─────────────────────────────────────── */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="w-4 h-4 text-muted" />
          <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
            Subscription
          </h2>
        </div>
        <div className={`bg-surface/40 border ${tierInfo.border} rounded-2xl p-5`}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                {(tier === "pro" || tier === "studio") && (
                  <Crown className={`w-4 h-4 ${tierInfo.color}`} />
                )}
                <span className={`font-sans font-bold text-lg ${tierInfo.color}`}>
                  {tierInfo.label} Plan
                </span>
              </div>
              {profile?.subscription_period_end && (
                <p className="font-mono text-[10px] text-muted">
                  Renews{" "}
                  {new Date(profile.subscription_period_end).toLocaleDateString(
                    "en-US",
                    { month: "long", day: "numeric", year: "numeric" }
                  )}
                </p>
              )}
            </div>
            {tier !== "free" ? (
              <button
                onClick={handleBillingPortal}
                disabled={portalLoading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-border-subtle text-muted hover:text-foreground hover:border-primary/30 font-sans text-xs font-semibold transition-all disabled:opacity-50"
              >
                {portalLoading ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <ExternalLink className="w-3 h-3" />
                )}
                Manage Billing
              </button>
            ) : (
              <a
                href="/pricing"
                className="px-4 py-2 rounded-full bg-primary text-background font-sans font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity"
              >
                Upgrade
              </a>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-background/50 rounded-xl p-3">
              <p className="font-mono text-[10px] text-muted uppercase tracking-widest mb-1">
                Coaching Sessions
              </p>
              <p className="font-sans font-bold text-foreground text-sm">
                {tierInfo.sessions}
              </p>
            </div>
            <div className="bg-background/50 rounded-xl p-3">
              <p className="font-mono text-[10px] text-muted uppercase tracking-widest mb-1">
                Chat Messages
              </p>
              <p className="font-sans font-bold text-foreground text-sm">
                {tierInfo.chat}
              </p>
            </div>
          </div>

          {tier === "free" && (
            <div className="mt-3 pt-3 border-t border-border-subtle/50">
              <p className="font-sans text-xs text-muted">
                Upgrade to Pro for 25 sessions/month, unlimited chat, all DAWs, and the full genre library.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ─── Preferences Section ─────────────────────────────────────── */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Sliders className="w-4 h-4 text-muted" />
          <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
            Preferences
          </h2>
        </div>
        <div className="bg-surface/40 border border-border-subtle rounded-2xl p-5 space-y-5">

          {/* DAW Selection */}
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-muted mb-1.5">
              Primary DAW
            </label>
            <div className="relative">
              <select
                value={primaryDaw}
                onChange={(e) => setPrimaryDaw(e.target.value)}
                className="w-full appearance-none bg-background border border-border-subtle rounded-xl pl-4 pr-10 py-2.5 font-sans text-sm text-foreground focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none transition-all cursor-pointer"
              >
                <option value="">Select your DAW</option>
                {DAWS.map((daw) => (
                  <option key={daw.value} value={daw.value}>
                    {daw.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            </div>
          </div>

          {/* Experience Level */}
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-muted mb-2">
              Experience Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {EXPERIENCE_LEVELS.map((level) => (
                <button
                  key={level.value}
                  onClick={() => setExperienceLevel(level.value)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    experienceLevel === level.value
                      ? "border-primary/50 bg-primary/10"
                      : "border-border-subtle bg-background/50 hover:border-border-subtle/80"
                  }`}
                >
                  <p className={`font-sans font-bold text-sm mb-0.5 ${
                    experienceLevel === level.value ? "text-primary" : "text-foreground"
                  }`}>
                    {level.label}
                  </p>
                  <p className="font-mono text-[10px] text-muted">{level.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Genre Preferences */}
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-muted mb-2">
              Genre Preferences
              <span className="ml-2 text-muted/60 normal-case">
                ({genrePreferences.length} selected)
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((genre) => {
                const selected = genrePreferences.includes(genre);
                return (
                  <button
                    key={genre}
                    onClick={() => toggleGenre(genre)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-sans text-xs font-semibold transition-all ${
                      selected
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-border-subtle bg-background/50 text-muted hover:border-border-subtle/80 hover:text-foreground"
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                    {genre}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Save button */}
          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={handleSavePreferences}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-background font-sans font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Save Preferences"
              )}
            </button>
            {saveFeedback === "success" && (
              <span className="flex items-center gap-1.5 text-primary font-sans text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
            {saveFeedback === "error" && (
              <span className="flex items-center gap-1.5 text-red-400 font-sans text-xs font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                Failed to save
              </span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
