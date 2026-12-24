// Home page: hero, quick actions, MP and sponsor, latest work.
import { getContent, img, paragraphs } from "../lib/content.js";
import { STATEWIDE } from "../lib/directory.js";
import { getStore } from "../lib/store.js";

export default async function Home() {
  const [site, mp, sponsor, work] = await Promise.all(["site", "mp", "sponsor", "work"].map(getContent));
  const wa = process.env.WHATSAPP_PUBLIC_NUMBER;
  const latest = (work.items || []).slice(0, 3);
  let news = [];
  try { news = await getStore().listAnnouncements({ limit: 3 }); } catch {}
  return (
    <main>
      <section className="hero" style={site.hero_photo ? { "--hero": `url(${img(site.hero_photo)})` } : undefined}>
        <div className="wrap hero-inner">
          <div>
            <p className="eyebrow">पूर्वी सिंहभूम · जमशेदपुर · East Singhbhum</p>
            <h1>{site.title_hi}</h1>
            <p className="hero-tag">{site.tagline_hi}</p>
            <p className="hero-tag en">{site.tagline_en}</p>
            <div className="hero-actions">
              <a className="btn primary" href="/complaint">📝 शिकायत दर्ज करें / File a complaint</a>
              {wa && <a className="btn wa" href={`https://wa.me/${wa}?text=Hi`}>WhatsApp</a>}
              <a className="btn ghost" href="/numbers">📞 ज़रूरी नंबर / Numbers</a>
            </div>
          </div>
          {mp.photo && (
            <figure className="hero-photo">
              <img src={img(mp.photo)} alt={mp.name_en} />
              <figcaption>{mp.name_hi}<small>{mp.role_hi}</small></figcaption>
            </figure>
          )}
        </div>
      </section>

      <div className="wrap">
        <section className="emergency">
          {STATEWIDE.slice(0, 6).map((h) => (
            <a key={h.phone + h.en} href={`tel:${h.phone}`}>
              <strong>{h.phone}</strong>
              <span>{h.hi}</span>
            </a>
          ))}
        </section>

        {news.length > 0 && (
          <section className="news">
            <div className="section-head">
              <h2>ताज़ा सूचनाएं / Latest updates</h2>
              <a className="more" href="/updates">सभी देखें / See all →</a>
            </div>
            <div className="news-list">
              {news.map((a) => (
                <a key={a.id} href={`/updates#u${a.id}`} className={`news-item kind-${a.kind}`}>
                  <span className={`kind kind-${a.kind}`}>{a.kind}</span>
                  <strong>{a.title}</strong>
                  {a.event_date && <span className="muted">📅 {a.event_date}</span>}
                </a>
              ))}
            </div>
          </section>
        )}

        <section className="tiles">
          {[
            ["/complaint", "📝", "शिकायत", "File and track a complaint. It goes to the nearest police station or office."],
            ["/numbers", "📞", "ज़रूरी नंबर", "Police, hospitals and block offices for your area."],
            ["/schemes", "📘", "सरकारी योजनाएं", "State and central schemes: who can apply and how."],
            ["/suggestions", "💡", "सुझाव दें", "Tell the MP's office what your area needs."],
          ].map(([href, icon, hi, en]) => (
            <a key={href} className="tile" href={href}>
              <span className="tile-icon">{icon}</span>
              <strong>{hi}</strong>
              <span>{en}</span>
            </a>
          ))}
        </section>

        <section className="feature">
          <div className="feature-photo">{mp.photo ? <img src={img(mp.photo)} alt={mp.name_en} /> : <div className="ph">MP</div>}</div>
          <div>
            <p className="eyebrow">हमारे सांसद / Our MP</p>
            <h2>{mp.name_hi}</h2>
            <p className="muted">{mp.role_hi} · {mp.role_en}</p>
            {paragraphs(mp.intro).slice(0, 1).map((p) => <p key={p}>{p}</p>)}
            <a className="more" href="/about-mp">और पढ़ें / Read more →</a>
          </div>
        </section>

        {latest.length > 0 && (
          <section>
            <div className="section-head">
              <h2>सांसद द्वारा किए गए कार्य / Work done</h2>
              <a className="more" href="/work">सभी देखें / See all →</a>
            </div>
            <div className="work-grid">
              {latest.map((w) => (
                <article key={w.id} className="work-card">
                  {w.photo && <img src={img(w.photo)} alt="" />}
                  <div>
                    <p className="muted">{[w.date, w.area].filter(Boolean).join(" · ")}</p>
                    <h3>{w.title}</h3>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="feature sponsor">
          <div className="feature-photo">{sponsor.photo ? <img src={img(sponsor.photo)} alt={sponsor.name_en} /> : <div className="ph">KM</div>}</div>
          <div>
            <p className="eyebrow">{sponsor.role_hi} / {sponsor.role_en}</p>
            <h2>{sponsor.name_hi}</h2>
            {sponsor.intro ? <p>{sponsor.intro}</p> : <p className="muted">यह हेल्पलाइन {sponsor.name_hi} के सहयोग से चल रही है।</p>}
            <a className="more" href="/sponsor">और पढ़ें / Read more →</a>
          </div>
        </section>
      </div>
    </main>
  );
}
