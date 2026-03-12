import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

const FREE_DAILY_LIMIT = 10;

function resolvePythonApiUrl(): string {
  return (
    process.env.PYTHON_API_URL ||
    process.env.NEXT_PUBLIC_PYTHON_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8000"
  ).replace(/\/$/, "");
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_tier, is_pro, primary_daw")
      .eq("id", user.id)
      .single();

    const tier =
      profile?.subscription_tier || (profile?.is_pro ? "pro" : "free");

    if (tier === "free") {
      const today = new Date().toISOString().split("T")[0];
      const { data: usageRecord } = await supabase
        .from("chat_usage")
        .select("message_count")
        .eq("user_id", user.id)
        .eq("message_date", today)
        .maybeSingle();

      if ((usageRecord?.message_count ?? 0) >= FREE_DAILY_LIMIT) {
        return NextResponse.json(
          {
            error: "RATE_LIMIT",
            message: `Free plan limit: ${FREE_DAILY_LIMIT} messages per day. Upgrade to Pro for unlimited chat.`,
          },
          { status: 429 }
        );
      }
    }

    const body = await req.json();
    const { messages } = body;

    if (!messages?.length) {
      return NextResponse.json({ error: "Missing messages" }, { status: 400 });
    }

    const lastUserMsg = messages[messages.length - 1]?.content || "";
    const historyWithoutLast = messages.slice(0, -1);
    const daw = profile?.primary_daw || "FL Studio";

    const pyResponse = await fetch(`${resolvePythonApiUrl()}/analyze/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: "",
        message: lastUserMsg,
        conversation_history: historyWithoutLast,
        daw,
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!pyResponse.ok) {
      return NextResponse.json(
        { error: "Chat coaching service unavailable" },
        { status: 502 }
      );
    }

    const pyData = await pyResponse.json();

    void (async () => {
      try {
        const today = new Date().toISOString().split("T")[0];
        const { data: existing } = await supabase
          .from("chat_usage")
          .select("message_count")
          .eq("user_id", user.id)
          .eq("message_date", today)
          .maybeSingle();
        await supabase.from("chat_usage").upsert(
          {
            user_id: user.id,
            message_date: today,
            message_count: (existing?.message_count ?? 0) + 1,
          },
          { onConflict: "user_id,message_date" }
        );
      } catch {
        // non-critical
      }
    })();

    return new Response(pyData.reply || "", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Chat failed";
    console.error("Standalone Chat API Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
