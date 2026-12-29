// About Kunal Mahato. Text is edited in Admin → Page text → About Kunal.
import { getContent, img, paragraphs, SOCIAL, safeUrl } from "../../lib/content.js";
import { kunalPhotoSrc, kunalMoments } from "../../lib/gallery.js";

export const metadata = { title: "Kunal Mahato · Jan Sampark Helpline" };

export default async function About() {
  const [k, social] = await Promise.all([getContent("kunal"), getContent("social")]);
  const photo = kunalPhotoSrc(k, img);
  const moments = kunalMoments();
  const links = SOCIAL.map(([key, label, icon]) => [safeUrl(social[key]), label, icon]).filter(([u]) => u);
  return (
    <main>
      <section className="page-hero warm kunal-hero">
        <div className="wrap profile">
          <div className="profile-photo">{photo ? <img src={photo} alt={k.name_en} /> : <div className="ph">KM</div>}</div>
          <div>
            <p className="eyebrow">{k.role_hi} / {k.role_en}</p>
            <h1>{k.name_hi}</h1>
            <p className="lead">{k.name_en}</p>
            <p className="tagline">✨ {k.tagline_hi} / {k.tagline_en}</p>
            {links.length > 0 && (
              <p className="social big">
                {links.map(([u, label, icon]) => <a key={u} href={u} target="_blank" rel="noopener" title={label} aria-label={label}>{icon}</a>)}
              </p>
            )}
          </div>
        </div>
      </section>
      {k.motto_hi && (
        <section className="motto" data-reveal>
          <div className="wrap">
            <blockquote>
              <p className="motto-hi">“{k.motto_hi}”</p>
              <p className="motto-en">{k.motto_en}</p>
              <cite>— {k.name_hi} / {k.name_en}</cite>
            </blockquote>
          </div>
        </section>
      )}
      {(k.pillars || []).length > 0 && (
        <section className="wrap pillars" data-reveal>
          <h2>किसके लिए खड़े हैं / What he stands for</h2>
          <div className="pillar-grid">
            {k.pillars.map((p) => (
              <div key={p.title} className="pillar"><span className="pi">{p.icon}</span><h3>{p.title}</h3><p>{p.text}</p></div>
            ))}
          </div>
        </section>
      )}
      <div className="wrap narrow-read">
        <h2>जीवन और सफ़र / Life and journey</h2>
        {(k.facts || []).length > 0 && (
          <div className="facts" data-reveal>
            {k.facts.map((f) => <div key={f.label}><strong>{f.value}</strong><span>{f.label}</span></div>)}
          </div>
        )}
        {paragraphs(k.intro).map((p) => <p key={p} className="lead pre">{p}</p>)}
        {paragraphs(k.body).map((p) => <p key={p} className="pre">{p}</p>)}
        {moments.length > 0 && (
          <>
            <h2>झलकियां / Moments</h2>
            <div className="moments" data-reveal>
              {moments.map((m) => (
                <figure key={m.src} className={m.wide ? "wide" : undefined}><img src={m.src} alt={m.en} loading="lazy" /><figcaption>{m.hi}<small>{m.en}</small></figcaption></figure>
              ))}
            </div>
          </>
        )}
        {k.family_note && <p className="family-note">परिवार / Family: {k.family_note}</p>}
      </div>
    </main>
  );
}
