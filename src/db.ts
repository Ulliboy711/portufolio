import type { SupabaseClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const configured = !!(url && key);
let client: Promise<SupabaseClient>;
export function db() {
  return (client ??= import("@supabase/supabase-js").then((m) =>
    m.createClient(url, key),
  ));
}
export function track(event: string) {
  if (configured)
    void db().then((c) => c.functions.invoke("intake", { body: { event } }));
}
