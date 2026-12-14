import { useEffect, useState } from "react";
import { db, configured } from "./db";
import { Portfolio } from "./main";
import { initial, safe, type Site } from "./data";
const tabs = {
  dashboard: "Statistika",
  orders: "Buyurtmalar",
  profile: "Profil",
  projects: "Loyihalar",
  services: "Xizmatlar",
  experience: "Tajriba",
  achievements: "Yutuqlar",
  reviews: "Fikrlar",
};
type Tab = keyof typeof tabs;
const labels: Record<string, string> = {
  name: "Ism",
  photo: "Portret",
  telegram: "Telegram",
  github: "GitHub",
  instagram: "Instagram",
  channel: "Kanal",
  cv: "CV (PDF)",
  available: "Buyurtma qabul qilaman",
  bio: "Tavsif",
  skills: "Ko‘nikmalar",
  title: "Nomi",
  category: "Toifa",
  slug: "Manzil (a-z, 0-9, -)",
  subtitle: "Qisqa nom",
  description: "Tafsilotlar",
  image: "Muqova",
  stack: "Texnologiyalar",
  demo: "Demo URL",
  source: "Kod URL",
  gallery: "Rasmlar (vergul bilan)",
  result: "Natija",
  duration: "Muddat",
  featured: "Bosh sahifada",
  status: "Holat",
  price: "Boshlang‘ich narx (0 = kelishiladi)",
  url: "Havola",
  video: "Video URL",
};
type RecordItem = Record<string, string | number | boolean>;
type Order = {
  id: string;
  name: string;
  contact: string;
  summary: string;
  note: string;
  status: string;
  created_at: string;
};
type Metric = { day: string; event: string; total: number };
export default function Admin() {
  const [admin, allow] = useState(!configured),
    [message, msg] = useState(""),
    [factor, mfa] = useState(""),
    [qr, code] = useState("");
  const [site, set] = useState<Site>(() =>
      !configured && localStorage.portfolioDraft
        ? JSON.parse(localStorage.portfolioDraft)
        : initial,
    ),
    [tab, select] = useState<Tab>(configured ? "dashboard" : "profile"),
    [preview, view] = useState(false),
    [orders, list] = useState<Order[]>([]),
    [metrics, stats] = useState<Metric[]>([]),
    [busy, wait] = useState(false);
  async function refresh() {
    const c = await db();
    const [o, m] = await Promise.all([
      c.from("orders").select("*").order("created_at", { ascending: false }),
      c.from("daily").select("*").order("day", { ascending: false }),
    ]);
    if (o.error || m.error) return msg("Ma’lumotlarni yuklab bo‘lmadi");
    list(o.data);
    stats(m.data);
  }
  async function load() {
    const c = await db();
    if (!(await c.auth.getSession()).data.session) return;
    const assurance = await c.auth.mfa.getAuthenticatorAssuranceLevel();
    if (
      assurance.data?.nextLevel === "aal2" &&
      assurance.data.currentLevel !== "aal2"
    ) {
      mfa((await c.auth.mfa.listFactors()).data?.totp[0]?.id || "");
      return;
    }
    const { data, error } = await c.rpc("is_owner");
    if (!data || error)
      return msg("Admin huquqi yoki baza sozlamalarini tekshiring");
    const res = await c.from("portfolio").select("*");
    if (res.error) return msg(res.error.message);
    set(
      res.data.find((x) => x.id === "draft")?.content ||
        res.data.find((x) => x.id === "live")?.content ||
        initial,
    );
    msg("");
    allow(true);
    await refresh();
  }
  useEffect(() => {
    if (configured) void load();
  }, []);
  async function enroll() {
    const { data, error } = await (
      await db()
    ).auth.mfa.enroll({ factorType: "totp" });
    if (error) return msg(error.message);
    mfa(data.id);
    code(data.totp.qr_code);
  }
  async function logout() {
    if (configured) await (await db()).auth.signOut();
    location.replace("/admin");
  }
  if (!admin || factor)
    return (
      <div className="admin">
        <h2>UB. Admin</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget),
              c = await db();
            const { error } = factor
              ? await c.auth.mfa.challengeAndVerify({
                  factorId: factor,
                  code: String(f.get("code")),
                })
              : await c.auth.signInWithPassword({
                  email: String(f.get("email")),
                  password: String(f.get("password")),
                });
            if (error) return msg(error.message);
            mfa("");
            code("");
            await load();
          }}
        >
          {factor ? (
            <>
              {qr && <img width="200" src={qr} />}
              <input name="code" required placeholder="Authenticator kodi" />
            </>
          ) : (
            <>
              <input required name="email" type="email" placeholder="Email" />
              <input
                required
                name="password"
                type="password"
                placeholder="Parol"
              />
            </>
          )}
          <button className="primary">Kirish</button>
        </form>
        <button onClick={logout}>Chiqish</button>
        <p>{message}</p>
      </div>
    );
  if (preview)
    return (
      <>
        <button
          className="primary"
          style={{ position: "fixed", bottom: 10, left: 12, zIndex: 20 }}
          onClick={() => view(false)}
        >
          ← Tahrirlash
        </button>
        <Portfolio site={site} preview />
      </>
    );
  async function save(live: boolean) {
    if (
      site.projects.some(
        (p) => !p.title || !/^[a-z0-9-]+$/.test(p.slug) || !safe(p.image),
      ) ||
      new Set(site.projects.map((p) => p.slug)).size !== site.projects.length ||
      !safe(site.telegram) ||
      !site.services.length ||
      site.services.some((x) => !x.title || x.price < 0)
    )
      return msg(
        "Loyiha nomi, noyob manzili, rasmi, Telegram va xizmatlarni tekshiring",
      );
    if (!configured) {
      localStorage.portfolioDraft = JSON.stringify(site);
      return msg("Qoralama shu brauzerda saqlandi");
    }
    wait(true);
    try {
      const { error } = await (await db()).from("portfolio").upsert(
        (live ? ["draft", "live"] : ["draft"]).map((id) => ({
          id,
          content: site,
        })),
      );
      msg(error ? error.message : live ? "Nashr qilindi" : "Qoralama saqlandi");
    } finally {
      wait(false);
    }
  }
  const key =
    tab === "profile" || tab === "orders" || tab === "dashboard" ? null : tab;
  const rows: RecordItem[] = key
    ? site[key]
    : [
        Object.fromEntries(
          Object.entries(site).filter(([, v]) => !Array.isArray(v)),
        ) as RecordItem,
      ];
  function replace(items: RecordItem[]) {
    set((s) => (key ? { ...s, [key]: items } : { ...s, ...items[0] }));
    msg("Saqlanmagan o‘zgarishlar");
  }
  function change(i: number, k: string, v: string | number | boolean) {
    replace(rows.map((x, j) => (i === j ? { ...x, [k]: v } : x)));
  }
  async function upload(file: File, i: number, k: string) {
    wait(true);
    try {
      const bucket = (await db()).storage.from("media");
      const { data, error } = await bucket.upload(
        crypto.randomUUID() + "." + file.name.split(".").pop(),
        file,
      );
      if (error) return msg(error.message);
      change(i, k, bucket.getPublicUrl(data.path).data.publicUrl);
    } finally {
      wait(false);
    }
  }
  const today = new Date(Date.now() + 18000000).toISOString().slice(0, 10);
  return (
    <div className="admin">
      <div className="bar">
        <a className="logo" href="/">
          UB.
        </a>
        <b>
          {configured ? "Admin panel" : "Demo · faqat shu brauzerda saqlanadi"}
        </b>
        <div className="row">
          <button onClick={() => view(true)}>Ko‘rish</button>
          <button disabled={busy} onClick={() => save(false)}>
            Saqlash
          </button>
          {configured && (
            <>
              <button
                disabled={busy}
                className="active"
                onClick={() => save(true)}
              >
                Nashr qilish
              </button>
              <button onClick={logout}>Chiqish</button>
            </>
          )}
        </div>
      </div>
      <h2>{tabs[tab]}</h2>
      <div className="row">
        {Object.entries(tabs).map(([id, title]) => (
          <button
            key={id}
            className={tab === id ? "active" : ""}
            onClick={() => select(id as Tab)}
          >
            {title}
          </button>
        ))}
      </div>
      {tab === "dashboard" || tab === "orders" ? (
        <article>
          {!configured ? (
            "Supabase ulanmagan. Haqiqiy ma’lumotlar yo‘q."
          ) : (
            <>
              <button onClick={refresh}>Yangilash</button>
              {tab === "dashboard" ? (
                <>
                  <h3>
                    Yangi so‘rovlar ·{" "}
                    {orders.filter((o) => o.status === "Yangi").length}
                  </h3>
                  {[
                    ...new Set([
                      "visit",
                      "telegram",
                      "cv",
                      ...metrics.map((m) => m.event),
                    ]),
                  ].map((x) => {
                    const events = metrics.filter((m) => m.event === x);
                    return (
                      <p key={x}>
                        {x} · bugun{" "}
                        {events.find((m) => m.day === today)?.total || 0} · oy{" "}
                        {events
                          .filter((m) => m.day.startsWith(today.slice(0, 7)))
                          .reduce((n, m) => n + m.total, 0)}
                      </p>
                    );
                  })}
                </>
              ) : (
                orders.map((o) => (
                  <article key={o.id}>
                    <small>{new Date(o.created_at).toLocaleString()}</small>
                    <h3>{o.name}</h3>
                    {o.contact}
                    <p>
                      {o.summary}
                      <br />
                      {o.note}
                    </p>
                    <select
                      value={o.status}
                      onChange={async (e) => {
                        const { error } = await (
                          await db()
                        )
                          .from("orders")
                          .update({ status: e.target.value })
                          .eq("id", o.id);
                        if (error) msg(error.message);
                        else await refresh();
                      }}
                    >
                      {[
                        "Yangi",
                        "Muzokarada",
                        "Jarayonda",
                        "Yakunlangan",
                        "Bekor qilingan",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </article>
                ))
              )}
            </>
          )}
        </article>
      ) : (
        <>
          <article>
            Tarjima uchun matnlarni UZ | EN | RU tartibida yozing.{" "}
            {configured && tab === "profile" && (
              <button onClick={enroll}>Authenticator ulash</button>
            )}
          </article>
          {rows.map((row, i) => (
            <article
              key={i}
              draggable={!!key && !busy}
              onDragStart={(e) =>
                e.dataTransfer.setData("text/x-row", String(i))
              }
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                let n = e.dataTransfer.getData("text/x-row");
                if (!n) return;
                const a = rows.slice();
                a.splice(i, 0, ...a.splice(+n, 1));
                replace(a);
              }}
            >
              <details open={!key}>
                <summary>
                  {i + 1}. {row.title || "Profil"}
                </summary>
                {Object.entries(row).map(([k, v]) => (
                  <label key={k}>
                    {labels[k] || k}
                    {typeof v === "boolean" ? (
                      <input
                        type="checkbox"
                        checked={v}
                        onChange={(e) => change(i, k, e.target.checked)}
                      />
                    ) : typeof v === "number" ? (
                      <input
                        type="number"
                        value={v}
                        onChange={(e) => change(i, k, +e.target.value)}
                      />
                    ) : (
                      <textarea
                        rows={2}
                        value={v}
                        onChange={(e) => change(i, k, e.target.value)}
                      />
                    )}
                    {configured && ["photo", "image", "cv"].includes(k) && (
                      <input
                        disabled={busy}
                        type="file"
                        accept={
                          k === "cv"
                            ? "application/pdf"
                            : "image/jpeg,image/png,image/webp"
                        }
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void upload(f, i, k);
                        }}
                      />
                    )}
                  </label>
                ))}
                {key && (
                  <div className="row">
                    <button
                      disabled={!i || busy}
                      onClick={() => {
                        const a = rows.slice();
                        a.splice(i - 1, 0, ...a.splice(i, 1));
                        replace(a);
                      }}
                    >
                      ↑ Yuqoriga
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => {
                        if (confirm("Qoralamadan olib tashlansinmi?"))
                          replace(rows.filter((_, j) => i !== j));
                      }}
                    >
                      Olib tashlash
                    </button>
                  </div>
                )}
              </details>
            </article>
          ))}
          {key && (
            <button
              className="active"
              onClick={() =>
                replace([
                  ...rows,
                  Object.fromEntries(
                    Object.entries(
                      initial[key][0] || { title: "", description: "" },
                    ).map(([k, v]) => [
                      k,
                      typeof v === "boolean"
                        ? false
                        : typeof v === "number"
                          ? 0
                          : "",
                    ]),
                  ),
                ])
              }
            >
              + Qo‘shish
            </button>
          )}
        </>
      )}
      {message && <p role="status">{message}</p>}
    </div>
  );
}
