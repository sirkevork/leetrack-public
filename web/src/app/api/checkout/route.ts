import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/utils/supabase/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-01-28.clover" as any,
});

// Map plan identifiers to Stripe Price IDs from environment variables.
// Set these in .env.local after creating products/prices in the Stripe dashboard.
const PRICE_IDS: Record<string, string | undefined> = {
  pro_monthly: process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
  pro_annual: process.env.STRIPE_PRO_ANNUAL_PRICE_ID,
  studio_monthly: process.env.STRIPE_STUDIO_MONTHLY_PRICE_ID,
  studio_annual: process.env.STRIPE_STUDIO_ANNUAL_PRICE_ID,
};

// Fallback ad-hoc prices for development when Stripe Price IDs are not yet configured
const FALLBACK_PRICES: Record<string, { amount: number; interval: "month" | "year"; name: string; tier: string }> = {
  pro_monthly: { amount: 1499, interval: "month", name: "Leetrack Pro", tier: "pro" },
  pro_annual: { amount: 14900, interval: "year", name: "Leetrack Pro (Annual)", tier: "pro" },
  studio_monthly: { amount: 2999, interval: "month", name: "Leetrack Studio", tier: "studio" },
  studio_annual: { amount: 29900, interval: "year", name: "Leetrack Studio (Annual)", tier: "studio" },
};

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { plan } = body;

    if (!plan || !FALLBACK_PRICES[plan]) {
      return NextResponse.json(
        { error: "Invalid plan. Must be one of: pro_monthly, pro_annual, studio_monthly, studio_annual" },
        { status: 400 }
      );
    }

    const domain = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    // Fetch user profile to check if they already have a Stripe customer ID
    const { data: profile } = await supabase
      .from("profiles")
      .select("stripe_customer_id, subscription_tier")
      .eq("id", user.id)
      .single();

    // Find or create a Stripe customer so we can link subscriptions back to the user
    let customerId = profile?.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      customerId = customer.id;

      // Persist the customer ID immediately
      await supabase
        .from("profiles")
        .update({ stripe_customer_id: customerId })
        .eq("id", user.id);
    }

    const fallback = FALLBACK_PRICES[plan];
    const priceId = PRICE_IDS[plan];

    // Build checkout session — use saved Price ID if available, otherwise use ad-hoc price
    const lineItem = priceId
      ? { price: priceId, quantity: 1 }
      : {
          price_data: {
            currency: "usd",
            product_data: { name: fallback.name },
            unit_amount: fallback.amount,
            recurring: { interval: fallback.interval },
          },
          quantity: 1,
        };

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ["card"],
      billing_address_collection: "auto",
      line_items: [lineItem],
      mode: "subscription",
      success_url: `${domain}/app/settings?upgraded=true`,
      cancel_url: `${domain}/pricing?canceled=true`,
      metadata: {
        userId: user.id,
        plan,
        tier: fallback.tier,
      },
      subscription_data: {
        metadata: {
          userId: user.id,
          plan,
          tier: fallback.tier,
        },
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error("Stripe Checkout Error:", error);
    return new NextResponse(`Internal Error: ${error.message}`, { status: 500 });
  }
}
