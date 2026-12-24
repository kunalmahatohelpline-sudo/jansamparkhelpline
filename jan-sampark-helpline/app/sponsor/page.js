import { getContent, img, paragraphs } from "../../lib/content.js";

export const metadata = { title: "Sponsor · Jan Sampark Helpline" };

export default async function Sponsor() {
  const s = await getContent("sponsor");
  return (
    <main>
      <section className="page-hero warm">
        <div className="wrap profile">
          <div className="profile-photo">{s.photo ? <img src={img(s.photo)} alt={s.name_en} /> : <div className="ph">KM</div>}</div>
          <div>
            <p className="eyebrow">{s.role_hi} / {s.role_en}</p>
            <h1>{s.name_hi}</h1>
            <p className="lead">{s.name_en}</p>
          </div>
        </div>
      </section>
      <div className="wrap narrow-read">
        {s.intro || s.body ? (
          <>
            {paragraphs(s.intro).map((p) => <p key={p} className="lead">{p}</p>)}
            {paragraphs(s.body).map((p) => <p key={p}>{p}</p>)}
          </>
        ) : (
          <p className="muted">जीवन परिचय जल्द ही / Life and journey coming soon.</p>
        )}
      </div>
    </main>
  );
}
