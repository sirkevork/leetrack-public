import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-01-28.clover" as any,
});

// Webhooks run outside the browser session — use service role key to bypass RLS
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Map Stripe price IDs (or plan metadata) back to subscription tiers
function getTierFromPlan(plan: string | undefined | null): "pro" | "studio" | "free" {
  if (!plan) return "free";
  if (plan.startsWith("studio")) return "studio";
  if (plan.startsWith("pro")) return "pro";
  return "free";
}

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature") as string;

  let event: Stripe.Event;

  try {
    if (process.env.STRIPE_WEBHOOK_SECRET) {
      event = stripe.webhooks.constructEvent(
        body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } else {
      // Local testing without webhook secret
      event = JSON.parse(body);
    }
  } catch (err: any) {
    console.error(`Webhook signature error: ${err.message}`);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  try {
    switch (event.type) {
      // ─── New subscription created / checkout completed ───────────────────
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const plan = session.metadata?.plan;
        const tier = getTierFromPlan(plan);

        if (!userId) break;

        // Retrieve the subscription to get the period end date
        let periodEnd: string | null = null;
        if (session.subscription) {
          const sub = await stripe.subscriptions.retrieve(
            session.subscription as string
          );
          const subAny = sub as any;
          periodEnd = new Date(
            (subAny.current_period_end ?? 0) * 1000
          ).toISOString();

          await supabase
            .from("profiles")
            .update({
              subscription_tier: tier,
              is_pro: tier !== "free",
              stripe_subscription_id: sub.id,
              stripe_customer_id: session.customer as string,
              subscription_period_end: periodEnd,
            })
            .eq("id", userId);

          console.log(
            `Stripe: User ${userId} upgraded to ${tier} via ${plan} (sub: ${sub.id})`
          );
        }
        break;
      }

      // ─── Subscription updated (plan change, renewal) ─────────────────────
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const subAny = sub as any;
        const userId = sub.metadata?.userId;
        const plan = sub.metadata?.plan;
        const tier = getTierFromPlan(plan);
        const periodEndTs = (subAny.current_period_end ?? 0) * 1000;

        if (!userId) {
          // Fall back to looking up by customer ID
          const { data: profile } = await supabase
            .from("profiles")
            .select("id")
            .eq("stripe_customer_id", sub.customer as string)
            .single();

          if (profile) {
            await supabase
              .from("profiles")
              .update({
                subscription_period_end: new Date(periodEndTs).toISOString(),
              })
              .eq("id", profile.id);
          }
          break;
        }

        await supabase
          .from("profiles")
          .update({
            subscription_tier: sub.status === "active" ? tier : "free",
            is_pro: sub.status === "active" && tier !== "free",
            stripe_subscription_id: sub.id,
            subscription_period_end: new Date(periodEndTs).toISOString(),
          })
          .eq("id", userId);

        console.log(
          `Stripe: Subscription updated for user ${userId} — status: ${sub.status}, tier: ${tier}`
        );
        break;
      }

      // ─── Subscription cancelled / expired ────────────────────────────────
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata?.userId;

        if (userId) {
          await supabase
            .from("profiles")
            .update({
              subscription_tier: "free",
              is_pro: false,
              stripe_subscription_id: null,
              subscription_period_end: null,
            })
            .eq("id", userId);

          console.log(
            `Stripe: Subscription cancelled for user ${userId} — downgraded to free`
          );
        } else {
          // Look up by customer ID as fallback
          const { data: profile } = await supabase
            .from("profiles")
            .select("id")
            .eq("stripe_customer_id", sub.customer as string)
            .single();

          if (profile) {
            await supabase
              .from("profiles")
              .update({
                subscription_tier: "free",
                is_pro: false,
                stripe_subscription_id: null,
                subscription_period_end: null,
              })
              .eq("id", profile.id);
          }
        }
        break;
      }

      // ─── Payment failed ───────────────────────────────────────────────────
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        // Log the failure but don't immediately downgrade — Stripe has retry logic
        // The subscription.deleted event will fire after all retries are exhausted
        console.warn(
          `Stripe: Payment failed for customer ${invoice.customer} — invoice ${invoice.id}`
        );
        break;
      }

      default:
        // Unhandled event type — ignore
        break;
    }
  } catch (error: any) {
    console.error("Webhook handler error:", error);
    return new NextResponse("Webhook handler error", { status: 500 });
  }

  return new NextResponse("Webhook Processed", { status: 200 });
}
