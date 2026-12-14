import { lazy, Suspense, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowDown,
  Sun,
  Moon,
  Menu,
  X,
  Search,
  QrCode,
  ArrowLeft,
  Copy,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { initial, safe, estimate, type Site } from "./data";
import { db, configured, track } from "./db";
import "./style.css";
const Admin = lazy(() => import("./Admin"));
const Games = lazy(() => import("./Games"));
const path = location.pathname.replace(/\/$/, "");
const lang = ["0", "1", "2"].includes(localStorage.lang)
  ? Number(localStorage.lang)
  : 0;
export const t = (s: string) => s.split("|")[lang] || s.split("|")[0];
document.documentElement.lang = ["uz", "en", "ru"][lang];
function App() {
  const [site, set] = useState(initial),
    [ready, done] = useState(!configured);
  useEffect(() => {
    if (configured)
      db()
        .then(async (c) => {
          const { data } = await c
            .from("portfolio")
            .select("content")
            .eq("id", "live")
            .maybeSingle();
          if (data) set(data.content);
        })
        .finally(() => done(true));
  }, []);
  return ready ? <Portfolio site={site} /> : <progress />;
}
export function Portfolio({
  site: s,
  preview = false,
}: {
  site: Site;
  preview?: boolean;
}) {
  const [dark, theme] = useState(localStorage.theme === "dark"),
    [menu, toggle] = useState(false),
    [show, expand] = useState(false),
    [query, search] = useState(""),
    [category, filter] = useState(""),
    [qr, setQr] = useState(false),
    [copy, copied] = useState(false),
    [order, open] = useState("");
  const project = preview
    ? undefined
    : s.projects.find((p) => path === "/projects/" + p.slug);
  const nav = [
    ["work", "Loyihalar|Work|Проекты"],
    ["services", "Xizmatlar|Services|Услуги"],
    ["about", "Men haqimda|About|Обо мне"],
    ["contact", "Aloqa|Contact|Связь"],
  ];
  useEffect(() => {
    if (preview) return;
    document.title =
      (project ? project.title + " — " : "") + s.name + " · Web Developer";
    track(project ? "project:" + project.slug : "visit");
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  const contact = (label: string) => (
    <button className="primary" onClick={() => open(label)}>
      {t(label)} <ArrowUpRight />
    </button>
  );
  const share = (
    <>
      <button aria-label="QR" onClick={() => setQr(true)}>
        <QrCode />
      </button>
      <button
        aria-label="Copy URL"
        onClick={() =>
          navigator.clipboard.writeText(location.href).then(() => copied(true))
        }
      >
        {copy ? "✓" : <Copy />}
      </button>
    </>
  );
  return (
    <div className={"site " + (dark ? "dark" : "")}>
      <header>
        <div className="wrap bar">
          <a className="logo" href="/">
            UB<span>.</span>
          </a>
          <nav className={menu ? "open" : ""}>
            {nav.map(([id, title]) => (
              <a key={id} href={"/#" + id} onClick={() => toggle(false)}>
                {t(title)}
              </a>
            ))}
          </nav>
          <div className="row">
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => {
                localStorage.lang = e.target.value;
                location.reload();
              }}
            >
              {["UZ", "EN", "RU"].map((x, i) => (
                <option key={x} value={i}>
                  {x}
                </option>
              ))}
            </select>
            <button
              aria-label="Theme"
              onClick={() => {
                localStorage.theme = dark ? "light" : "dark";
                theme(!dark);
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="mobile"
              aria-label="Menu"
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {project ? (
          <section className="detail">
            <a href="/#work">
              <ArrowLeft /> {t(nav[0][1])}
            </a>
            <h1>{project.title}</h1>
            <p>
              {project.status} · {project.stack} {project.duration}
            </p>
            <img src={safe(project.image)} />
            {initial.projects.some((x) => x.image === project.image) && (
              <small>
                {t("Tasviriy muqova|Illustrative cover|Иллюстрация")}
              </small>
            )}
            <h2>{t(project.subtitle)}</h2>
            <p>{t(project.description)}</p>
            <p>{t(project.result)}</p>
            {project.gallery
              .split(",")
              .map(
                (x) =>
                  safe(x.trim()) && (
                    <img key={x} src={safe(x.trim())} loading="lazy" />
                  ),
              )}
            <div className="row">
              {[project.demo, project.source, project.video].map(
                (url, i) =>
                  safe(url) && (
                    <a key={i} href={safe(url)}>
                      {["Live Demo", "GitHub", "Video"][i]} ↗
                    </a>
                  ),
              )}
              {share}
            </div>
            {contact("Shunga o‘xshash loyiha|Order similar|Похожий проект")}
          </section>
        ) : path === "/playground" && !preview ? (
          <Games />
        ) : path && !preview ? (
          <section>
            <h1>404</h1>
            <a href="/">← {s.name}</a>
          </section>
        ) : (
          <>
            <section className="hero">
              <div>
                <small>
                  <i />
                  {t(
                    s.available
                      ? "Yangi loyihalar uchun ochiq|Available for work|Открыт для заказов"
                      : "Hozir bandman|Currently booked|Сейчас занят",
                  )}
                </small>
                <h1>
                  {s.name.split(" ")[0]}
                  <br />
                  <em>{s.name.split(" ").slice(1).join(" ")}</em>
                  <span>.</span>
                </h1>
                <strong>Web Developer & UI/UX Designer</strong>
                <p>{t(s.bio)}</p>
                <div className="row">
                  {contact("Loyihani boshlash|Start a project|Начать проект")}
                  <a className="under" href="#work">
                    {t(nav[0][1])} <ArrowDown />
                  </a>
                </div>
              </div>
              <div className="portrait">
                <img src={safe(s.photo)} alt={s.name} />
                <b>✳</b>
                <div>UZB &nbsp; / &nbsp; GMT +5</div>
              </div>
            </section>
            <section id="work">
              <small>01 / {t(nav[0][1])}</small>
              <div className="between">
                <h2>{t("Tanlangan ishlar|Selected work|Избранные работы")}</h2>
                <button className="under" onClick={() => expand(!show)}>
                  {show
                    ? t("Yig‘ish|Collapse|Свернуть")
                    : t("Barchasi|View all|Все")}{" "}
                  ({s.projects.length}) {show ? <X /> : <ArrowUpRight />}
                </button>
              </div>
              {show && (
                <div className="row">
                  <Search />
                  <input
                    aria-label="Search"
                    placeholder={t("Qidirish|Search|Поиск")}
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                  <select
                    aria-label="Category"
                    onChange={(e) => filter(e.target.value)}
                    value={category}
                  >
                    <option value="">{t("Barchasi|All|Все")}</option>
                    {[...new Set(s.projects.map((p) => p.category))].map(
                      (x) => (
                        <option key={x}>{x}</option>
                      ),
                    )}
                  </select>
                </div>
              )}
              <div className="grid">
                {s.projects
                  .filter((p) =>
                    show
                      ? (!category || category === p.category) &&
                        [p.title, p.subtitle, p.stack]
                          .join(" ")
                          .toLowerCase()
                          .includes(query.toLowerCase())
                      : p.featured || !s.projects.some((x) => x.featured),
                  )
                  .map((p) => (
                    <a
                      key={p.slug}
                      className="card"
                      href={"/projects/" + p.slug}
                    >
                      <div>
                        <img loading="lazy" src={safe(p.image)} alt={p.title} />
                        <small>{p.category}</small>
                      </div>
                      <h3>
                        {p.title}
                        <ArrowUpRight />
                      </h3>
                      {t(p.subtitle)}
                    </a>
                  ))}
              </div>
            </section>
            <section id="services">
              <small>02 / {t(nav[1][1])}</small>
              <h2>
                {t("Xizmatlar va narxlar|Services & pricing|Услуги и цены")}
              </h2>
              {s.services.map((x) => (
                <button
                  className="line"
                  key={x.title}
                  onClick={() => open(x.title)}
                >
                  {t(x.title)}
                  <span>{price(x.price)}</span>
                  <ArrowUpRight />
                </button>
              ))}
            </section>
            <section id="about">
              <small>03 / {t(nav[2][1])}</small>
              <h2>{s.name}</h2>
              <p>{t(s.bio)}</p>
              <div className="row">
                {s.skills.split(",").map((x) => (
                  <small className="chip" key={x}>
                    {x}
                  </small>
                ))}
              </div>
              {[s.experience, s.achievements, s.reviews].map(
                (group, i) =>
                  group.length > 0 && (
                    <article key={i}>
                      <small>
                        {t(
                          [
                            "Tajriba|Experience|Опыт",
                            "Yutuqlar|Achievements|Достижения",
                            "Mijozlar fikri|Reviews|Отзывы",
                          ][i],
                        )}
                      </small>
                      {group.map((x) => (
                        <div key={x.title}>
                          <h3>{t(x.title)}</h3>
                          <p>{t(x.description)}</p>
                          {"image" in x && safe(x.image) && (
                            <a href={safe(x.image)}>
                              <img width="200" src={safe(x.image)} />
                            </a>
                          )}
                          {"url" in x && safe(x.url) && (
                            <a href={safe(x.url)}>
                              {t("Tekshirish|Verify|Проверить")} ↗
                            </a>
                          )}
                        </div>
                      ))}
                    </article>
                  ),
              )}
              <div className="row">
                <a href="/playground">Playground ↗</a>
                {safe(s.cv) && (
                  <a onClick={() => track("cv")} href={safe(s.cv)}>
                    CV ↓
                  </a>
                )}
              </div>
            </section>
          </>
        )}
        <section id="contact">
          <small>04 / {t(nav[3][1])}</small>
          <h2>
            {t("Birga ishlaymizmi?|Let’s work together?|Поработаем вместе?")}
          </h2>
          <div className="row">
            {contact("Buyurtma berish|Get a quote|Заказать")} {share}
          </div>
          <footer className="row">
            {[s.telegram, s.github, s.instagram, s.channel].map(
              (x, i) =>
                safe(x) && (
                  <a
                    key={i}
                    onClick={() => i === 0 && track("telegram")}
                    href={safe(x)}
                  >
                    {["Telegram", "GitHub", "Instagram", "Telegram Channel"][i]}{" "}
                    ↗
                  </a>
                ),
            )}
            <small>
              © {new Date().getFullYear()} {s.name}
            </small>
          </footer>
        </section>
      </main>
      {(qr || order) && (
        <div
          className="overlay"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setQr(false);
              open("");
            }
          }}
        >
          <div className="modal" role="dialog" aria-modal="true">
            <button
              autoFocus
              className="close"
              aria-label="Close"
              onClick={() => {
                setQr(false);
                open("");
              }}
            >
              <X />
            </button>
            {qr ? (
              <QRCodeSVG size={220} marginSize={3} value={location.href} />
            ) : (
              <Order
                s={s}
                selected={order}
                project={project?.title}
                preview={preview}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
function price(x: number) {
  return x
    ? x.toLocaleString("fr-FR") + t(" so‘mdan| UZS+| сум+")
    : t("Kelishiladi|By agreement|Договорная");
}
function Order({
  s,
  selected,
  project,
  preview,
}: {
  s: Site;
  selected: string;
  project?: string;
  preview: boolean;
}) {
  const [i, set] = useState(
      Math.max(
        0,
        s.services.findIndex((x) => x.title === selected),
      ),
    ),
    [pages, count] = useState(1),
    [langs, languages] = useState(1),
    [extras, choose] = useState<string[]>([]),
    [state, status] = useState("");
  const service = s.services[i],
    cost = estimate(service?.price, pages, langs, extras.length);
  const summary = [
    project,
    t(service?.title || selected),
    pages + " " + t("sahifa|pages|стр."),
    langs + " " + t("til|languages|яз."),
    ...extras,
    price(cost),
  ]
    .filter(Boolean)
    .join(" · ");
  if (state === "ok")
    return (
      <h3>{t("Buyurtma qabul qilindi|Request received|Заявка принята")}</h3>
    );
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (preview) return;
        const data = Object.fromEntries(new FormData(e.currentTarget));
        if (!configured) {
          location.assign(
            safe(s.telegram) +
              "?text=" +
              encodeURIComponent([summary, ...Object.values(data)].join("\n")),
          );
          return;
        }
        status("...");
        try {
          const { error } = await (
            await db()
          ).functions.invoke("intake", { body: { ...data, summary } });
          status(error ? "error" : "ok");
        } catch {
          status("error");
        }
      }}
    >
      <h3>{t("Loyiha hisobi|Estimate|Расчёт")}</h3>
      <select
        aria-label="Service"
        value={i}
        onChange={(e) => set(+e.target.value)}
      >
        {s.services.map((x, j) => (
          <option key={j} value={j}>
            {t(x.title)}
          </option>
        ))}
      </select>
      <div className="row">
        {[pages, langs].map((n, j) => (
          <label key={j}>
            {t(j ? "Tillar|Languages|Языки" : "Sahifalar|Pages|Страницы")}{" "}
            <input
              type="number"
              min="1"
              max={j ? 3 : 99}
              required
              value={n || ""}
              onChange={(e) => (j ? languages : count)(+e.target.value)}
            />
          </label>
        ))}
      </div>
      <div className="row">
        {["Admin", "Telegram", t("To‘lov|Payment|Оплата")].map((x) => (
          <label key={x}>
            <input
              type="checkbox"
              onChange={(e) =>
                choose(
                  e.target.checked
                    ? [...extras, x]
                    : extras.filter((y) => y !== x),
                )
              }
            />
            {x}
          </label>
        ))}
      </div>
      <b>
        {t("Taxminan|Estimated|Примерно")} · {price(cost)}
      </b>
      <input
        name="name"
        required
        maxLength={80}
        placeholder={t("Ismingiz|Name|Имя")}
      />
      <input
        name="contact"
        required
        maxLength={120}
        placeholder="Telegram / Email"
      />
      <textarea
        name="note"
        maxLength={1000}
        placeholder={t(
          "Izoh, budjet va muddat|Details, budget and deadline|Задача, бюджет и срок",
        )}
      />
      <button className="primary" disabled={state === "..." || preview}>
        {configured
          ? t("Yuborish|Send|Отправить")
          : t(
              "Telegramda davom etish|Continue in Telegram|Перейти в Telegram",
            )}{" "}
        ↗
      </button>
      {state === "error" && (
        <a href={safe(s.telegram)}>
          {t("Yuborilmadi|Failed|Ошибка")} · Telegram ↗
        </a>
      )}
    </form>
  );
}
createRoot(document.getElementById("root")!).render(
  <Suspense fallback={<progress />}>
    {path === "/admin" && (configured || import.meta.env.DEV) ? <Admin /> : <App />}
  </Suspense>,
);
