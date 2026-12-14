import { createClient } from "npm:@supabase/supabase-js@2";
const env = (key: string) => Deno.env.get(key) || "";
const origin = env("SITE_ORIGIN");
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers":
    "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
Deno.serve(async (req) => {
  const reply = (status: number) =>
    Response.json({ ok: status === 200 }, { status, headers });
  if (!origin || req.headers.get("origin") !== origin) return reply(403);
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (
    req.method !== "POST" ||
    Number(req.headers.get("content-length")) > 12000
  )
    return reply(400);
  try {
    const raw = await req.text();
    if (raw.length > 5000) return reply(400);
    const body = JSON.parse(raw);
    if (!body || typeof body !== "object") return reply(400);
    const event = body.event ?? "order";
    if (
      typeof event !== "string" ||
      !/^(order|visit|cv|telegram|project:[a-z0-9-]{1,100})$/.test(event)
    )
      return reply(400);
    const { name, contact, summary, note } = body;
    if (
      event === "order" &&
      (![name, contact, summary].every(
        (x) => typeof x === "string" && x.trim(),
      ) ||
        name.length > 80 ||
        contact.length > 120 ||
        summary.length > 600 ||
        typeof note !== "string" ||
        note.length > 1000)
    )
      return reply(400);
    const api = createClient(
      env("SUPABASE_URL"),
      env("SUPABASE_SERVICE_ROLE_KEY"),
    );
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(ip + env("RATE_SALT")),
    );
    const k =
      (event === "order" ? "o" : "v") +
      Array.from(new Uint8Array(digest)).join("-");
    const { data, error } = await api.rpc("accept_event", { k, ev: event });
    if (error) return reply(500);
    if (!data) return reply(429);
    if (event !== "order") return reply(200);
    const saved = await api
      .from("orders")
      .insert({ name, contact, summary, note });
    if (saved.error) return reply(500);
    const token = env("TELEGRAM_BOT_TOKEN"),
      chat_id = env("TELEGRAM_CHAT_ID");
    if (token && chat_id) {
      try {
        const res = await fetch(
          "https://api.telegram.org/bot" + token + "/sendMessage",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id,
              text: [
                "Yangi buyurtma",
                name,
                contact,
                summary,
                note,
                origin + "/admin",
              ].join("\n"),
              link_preview_options: { is_disabled: true },
            }),
            signal: AbortSignal.timeout(4000),
          },
        );
        if (!res.ok) console.warn("Telegram", res.status);
      } catch {
        console.warn("Telegram unavailable");
      }
    }
    return reply(200);
  } catch {
    return reply(400);
  }
});
