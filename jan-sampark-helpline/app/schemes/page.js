// Public page: current central and Jharkhand welfare schemes, with search and filters.
import { searchSchemes, SCHEME_CATEGORIES, SCHEMES_CHECKED, SCHEMES_GENERAL } from "../../lib/schemes.js";

export const dynamic = "force-dynamic";
export const metadata = { title: "सरकारी योजनाएं / Government schemes" };

export default async function Schemes({ searchParams }) {
  const sp = await searchParams;
  const level = ["Central", "Jharkhand"].includes(sp.level) ? sp.level : null;
  const category = SCHEME_CATEGORIES.includes(sp.category) ? sp.category : null;
  const q = (sp.q || "").slice(0, 60);
  const list = searchSchemes({ q, level, category });
  const link = (p) => {
    const u = new URLSearchParams({ ...(q ? { q } : {}), ...(level ? { level } : {}), ...(category ? { category } : {}), ...p });
    for (const [k, v] of [...u]) if (!v) u.delete(k);
    return `/schemes?${u}`;
  };
  return (
    <main className="wrap">
      <header className="top">
        <h1>सरकारी योजनाएं / Government schemes</h1>
        <p>केंद्र और झारखंड सरकार की जन कल्याण योजनाएं / Central and Jharkhand welfare schemes</p>
        <p className="ok">{SCHEMES_GENERAL.hi}<br />{SCHEMES_GENERAL.en}</p>
        <form className="search" action="/schemes">
          <input name="q" defaultValue={q} placeholder="खोजें / Search: pension, awas, kisan, ayushman..." />
          <button>Search</button>
        </form>
        <nav className="chips">
          {[[null, "सभी / All"], ["Jharkhand", "झारखंड / Jharkhand"], ["Central", "केंद्र / Central"]].map(([v, label]) => (
            <a key={label} className={level === v ? "on" : ""} href={link({ level: v || "" })}>{label}</a>
          ))}
        </nav>
        <nav className="chips small">
          <a className={!category ? "on" : ""} href={link({ category: "" })}>All topics</a>
          {SCHEME_CATEGORIES.map((c) => (
            <a key={c} className={category === c ? "on" : ""} href={link({ category: c })}>{c}</a>
          ))}
        </nav>
      </header>
      {!list.length && <p className="empty">कोई योजना नहीं मिली / No scheme found.</p>}
      {list.map((s) => (
        <article key={s.id} className="card scheme" id={s.id}>
          <div className="row">
            <h2>{s.hi}</h2>
            <span className={`tag ${s.level}`}>{s.level === "Central" ? "केंद्र / Central" : "झारखंड / Jharkhand"}</span>
          </div>
          <p className="muted">{s.en} · {s.category}</p>
          <p><strong>💰 लाभ / Benefit:</strong> {s.benefit_hi}<br /><span className="muted">{s.benefit_en}</span></p>
          <p><strong>👤 कौन / Who:</strong> {s.who_hi}<br /><span className="muted">{s.who_en}</span></p>
          <p><strong>📝 कैसे / How to apply:</strong> {s.apply_hi}<br /><span className="muted">{s.apply_en}</span></p>
          <p>
            🔗 <a href={s.link} target="_blank" rel="noopener">{s.link.replace(/^https?:\/\//, "")}</a>
            {s.helpline && <> · ☎️ <a href={`tel:${s.helpline.replace(/-/g, "")}`}>{s.helpline}</a>{s.helpline_note && ` (${s.helpline_note})`}</>}
          </p>
        </article>
      ))}
      <section className="card">
        <h2>योजना में समस्या? / Problem with a scheme?</h2>
        <p>पैसा नहीं आया, नाम कटा, रिश्वत मांगी गई? <a href="/complaint">शिकायत दर्ज करें / File a complaint</a> या WhatsApp पर <strong>R</strong> भेजें।</p>
      </section>
      <footer className="muted">
        Compiled from official portals (linked above) and myscheme.gov.in, last checked {SCHEMES_CHECKED}. Rules and amounts change; confirm at the official site or your block office before applying.
      </footer>
    </main>
  );
}
