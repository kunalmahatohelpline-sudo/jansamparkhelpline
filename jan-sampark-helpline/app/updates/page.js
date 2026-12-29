import { getStore } from "../../lib/store.js";
import { getContent, img, paragraphs, SOCIAL, safeUrl } from "../../lib/content.js";
import { AREAS } from "../../lib/directory.js";

export const metadata = { title: "Updates and events · Jan Sampark Helpline" };

const KIND_HI = { News: "सूचना", Alert: "चेतावनी", Event: "कार्यक्रम", Campaign: "अभियान" };

export default async function Updates() {
  const [items, social] = await Promise.all([getStore().listAnnouncements({ limit: 100 }), getContent("social")]);
  const wa = process.env.WHATSAPP_PUBLIC_NUMBER;
  const links = SOCIAL.map(([k, label, icon]) => [safeUrl(social[k]), label, icon]).filter(([u]) => u);
  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <h1>सूचनाएं और कार्यक्रम</h1>
          <p className="lead">Updates, alerts and upcoming events from Kunal Mahato's team</p>
          <div className="hero-actions">
            {wa && <a className="btn wa" href={`https://wa.me/${wa}?text=JOIN`}>WhatsApp पर सूचना पाएं / Get updates on WhatsApp</a>}
            {links.map(([u, label, icon]) => <a key={u} className="btn ghost" href={u} target="_blank" rel="noopener">{icon} {label}</a>)}
          </div>
        </div>
      </section>
      <div className="wrap">
        {items.length === 0 && <p className="empty">अभी कोई सूचना नहीं / No updates yet.</p>}
        <div className="timeline">
          {items.map((a) => (
            <article key={a.id} id={`u${a.id}`} className={`work-item kind-${a.kind}`}>
              {a.photo && <img src={img(a.photo)} alt="" />}
              <div>
                <p className="muted">
                  <span className={`kind kind-${a.kind}`}>{KIND_HI[a.kind] || a.kind} / {a.kind}</span>{" "}
                  {new Date(a.created_at).toLocaleDateString("hi-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" })}
                  {a.area_id && ` · ${AREAS.find((x) => x.id === a.area_id)?.hi || ""}`}
                </p>
                <h2>{a.title}</h2>
                {a.event_date && <p><strong>📅 {a.event_date}</strong></p>}
                {paragraphs(a.body).map((p) => <p key={p}>{p}</p>)}
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
