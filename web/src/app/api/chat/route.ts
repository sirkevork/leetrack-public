import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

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
    const body = await req.json();
    const { messages, contextData } = body;

    if (!messages || !contextData) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const pyApiUrl = resolvePythonApiUrl();
    const lastUserMsg = messages[messages.length - 1]?.content || "";
    const historyWithoutLast = messages.slice(0, -1);

    const pyResponse = await fetch(`${pyApiUrl}/analyze/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: contextData?.session_id || "",
        message: lastUserMsg,
        conversation_history: historyWithoutLast,
        daw: contextData?.daw || "FL Studio",
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!pyResponse.ok) {
      const errText = await pyResponse.text().catch(() => "");
      return NextResponse.json(
        { error: `Chat coaching unavailable: ${errText.slice(0, 200)}` },
        { status: 502 }
      );
    }

    const pyData = await pyResponse.json();
    if (!pyData?.reply) {
      return NextResponse.json(
        { error: "No reply from coaching service" },
        { status: 502 }
      );
    }

    void (async () => {
      try {
        const supabase = await createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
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
        }
      } catch {
        // non-critical
      }
    })();

    return new Response(pyData.reply, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Chat failed";
    console.error("Chat API Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
