// Kunal Mahato's initiatives (edited in Admin → Initiatives).
import { getContent, img, paragraphs } from "../../lib/content.js";

export const metadata = { title: "Initiatives · Jan Sampark Helpline" };

export default async function Work() {
  const [list, k] = await Promise.all([getContent("initiatives"), getContent("kunal")]);
  const items = list.items || [];
  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">{k.name_hi} / {k.name_en}</p>
          <h1>पहल</h1>
          <p className="lead">Initiatives</p>
        </div>
      </section>
      <div className="wrap">
        {items.length === 0 && <p className="empty">जल्द ही / Coming soon.</p>}
        <div className="timeline">
          {items.map((w) => (
            <article key={w.id} className="work-item">
              {w.photo && <img src={img(w.photo)} alt="" />}
              <div>
                <p className="muted">{[w.date, w.area].filter(Boolean).join(" · ")}</p>
                <h2>{w.title}</h2>
                {paragraphs(w.description).map((p) => <p key={p}>{p}</p>)}
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
