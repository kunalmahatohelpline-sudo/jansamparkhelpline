import { getContent, img, paragraphs } from "../../lib/content.js";

export const metadata = { title: "Work done · Jan Sampark Helpline" };

export default async function Work() {
  const [work, mp] = await Promise.all([getContent("work"), getContent("mp")]);
  const items = work.items || [];
  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">{mp.name_hi}</p>
          <h1>सांसद द्वारा किए गए कार्य</h1>
          <p className="lead">Work done by the Hon'ble MP for Jamshedpur and East Singhbhum</p>
        </div>
      </section>
      <div className="wrap">
        {items.length === 0 && <p className="empty">कार्यों की सूची जल्द ही / The list of works is coming soon.</p>}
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
