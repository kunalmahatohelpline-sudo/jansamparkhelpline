import { getContent, img, paragraphs } from "../../lib/content.js";

export const metadata = { title: "About the MP · Jan Sampark Helpline" };

export default async function AboutMp() {
  const mp = await getContent("mp");
  return (
    <main>
      <section className="page-hero">
        <div className="wrap profile">
          <div className="profile-photo">{mp.photo ? <img src={img(mp.photo)} alt={mp.name_en} /> : <div className="ph">MP</div>}</div>
          <div>
            <p className="eyebrow">माननीय सांसद / Hon'ble Member of Parliament</p>
            <h1>{mp.name_hi}</h1>
            <p className="lead">{mp.name_en}</p>
            <p>{mp.role_hi} · {mp.role_en}</p>
          </div>
        </div>
      </section>
      <div className="wrap narrow-read">
        {mp.facts?.length > 0 && (
          <div className="facts">
            {mp.facts.map((f) => (
              <div key={f.label}><strong>{f.value}</strong><span>{f.label}</span></div>
            ))}
          </div>
        )}
        {paragraphs(mp.intro).map((p) => <p key={p} className="lead">{p}</p>)}
        {paragraphs(mp.body).map((p) => <p key={p}>{p}</p>)}
        {mp.facts_source && <p className="muted">Source: {mp.facts_source}</p>}
        <p><a className="btn primary" href="/work">कार्य देखें / See work done →</a></p>
      </div>
    </main>
  );
}
