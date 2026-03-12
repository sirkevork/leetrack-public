import { createClient } from "@/utils/supabase/server";
import { Gift, Users, Crown, ArrowRight, Share2 } from "lucide-react";
import CopyButton from "@/components/refer/CopyButton";

// One free Pro month for every 3 referrals
const REFERRALS_PER_REWARD = 3;

export default async function ReferralsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Generate the referral link
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://leetrack.com";
  const referralLink = `${siteUrl}/login?ref=${user.id}`;

  // Count how many profiles have been referred by this user
  const { count: referredCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("referred_by", user.id);

  const referred = referredCount ?? 0;
  const rewardsEarned = Math.floor(referred / REFERRALS_PER_REWARD);
  const progressToNext = referred % REFERRALS_PER_REWARD;

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 pb-24">

      {/* Page header */}
      <div className="mb-8">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-1">
          Referrals
        </p>
        <h1 className="font-sans font-bold text-2xl text-foreground tracking-tight">
          Refer Producers, Earn Pro
        </h1>
      </div>

      {/* Hero reward callout */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-primary/5 p-6 mb-6 shadow-[0_0_25px_rgba(166,236,224,0.06)]">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/8 rounded-full blur-[60px] pointer-events-none" />
        <div className="relative z-10 flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
            <Gift className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="font-sans font-bold text-lg text-foreground mb-1">
              Refer 3 producers, earn 1 free Pro month
            </h2>
            <p className="font-sans text-sm text-muted leading-relaxed">
              Share your link. When a producer signs up and starts a coaching session, that counts as a referral. No limit on how many months you can earn.
            </p>
          </div>
        </div>
      </div>

      {/* Referral link card */}
      <div className="bg-surface/40 border border-border-subtle rounded-2xl p-5 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Share2 className="w-4 h-4 text-muted" />
          <p className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
            Your Referral Link
          </p>
        </div>

        <CopyButton link={referralLink} />

        <p className="font-sans text-xs text-muted/60 mt-3">
          Anyone who signs up using this link gets credited to you.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          {
            icon: Users,
            label: "Producers Referred",
            value: referred.toString(),
            color: "text-primary",
            accent: "bg-primary/10 border-primary/20",
          },
          {
            icon: Crown,
            label: "Free Months Earned",
            value: rewardsEarned.toString(),
            color: "text-secondary",
            accent: "bg-secondary/10 border-secondary/20",
          },
          {
            icon: ArrowRight,
            label: "Until Next Reward",
            value: `${progressToNext} / ${REFERRALS_PER_REWARD}`,
            color: "text-muted",
            accent: "bg-surface border-border-subtle",
          },
        ].map(({ icon: Icon, label, value, color, accent }) => (
          <div
            key={label}
            className={`rounded-2xl border p-4 flex flex-col gap-2 ${accent}`}
          >
            <Icon className={`w-4 h-4 ${color}`} />
            <p className={`font-mono font-black text-xl leading-none ${color}`}>
              {value}
            </p>
            <p className="font-sans text-[10px] text-muted uppercase tracking-widest leading-tight">
              {label}
            </p>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="bg-surface/40 border border-border-subtle rounded-2xl p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <p className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
            Progress to Next Reward
          </p>
          <p className="font-mono text-xs text-muted/60">
            {progressToNext} of {REFERRALS_PER_REWARD} referrals
          </p>
        </div>

        {/* Track bar */}
        <div className="w-full h-2 bg-background/60 rounded-full overflow-hidden mb-2">
          <div
            className="h-full bg-primary rounded-full transition-all duration-700 shadow-[0_0_8px_rgba(166,236,224,0.4)]"
            style={{ width: `${(progressToNext / REFERRALS_PER_REWARD) * 100}%` }}
          />
        </div>

        <p className="font-sans text-xs text-muted/50">
          {progressToNext === 0 && referred === 0
            ? "Share your link to get started."
            : progressToNext === 0
            ? `Reward #${rewardsEarned} unlocked! Keep going.`
            : `${REFERRALS_PER_REWARD - progressToNext} more referral${REFERRALS_PER_REWARD - progressToNext === 1 ? "" : "s"} to earn your next free Pro month.`}
        </p>
      </div>

      {/* How it works */}
      <div className="bg-surface/40 border border-border-subtle rounded-2xl p-5">
        <p className="font-sans font-bold text-sm uppercase tracking-widest text-muted mb-4">
          How It Works
        </p>

        <div className="flex flex-col gap-0">
          {[
            {
              step: "01",
              title: "Share your link",
              desc: "Send your referral link to any music producer — friend, forum, social media.",
            },
            {
              step: "02",
              title: "They sign up and start a session",
              desc: "When they create an account using your link and run their first coaching session, it counts.",
            },
            {
              step: "03",
              title: "You earn a free Pro month",
              desc: "Every 3 successful referrals adds one free Pro month to your account. Applied automatically.",
            },
          ].map(({ step, title, desc }, i, arr) => (
            <div key={step} className="flex gap-4">
              {/* Step + connector line */}
              <div className="flex flex-col items-center">
                <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <span className="font-mono text-[10px] font-black text-primary">{step}</span>
                </div>
                {i < arr.length - 1 && (
                  <div className="w-px flex-1 bg-border-subtle my-1" />
                )}
              </div>

              {/* Content */}
              <div className={`pb-5 ${i === arr.length - 1 ? "" : ""}`}>
                <p className="font-sans font-bold text-sm text-foreground mb-0.5">{title}</p>
                <p className="font-sans text-xs text-muted leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
