// Home page: hero, quick actions, Kunal Mahato, initiatives, Jharkhand photos.
import { getContent, img, paragraphs, SOCIAL, safeUrl } from "../lib/content.js";
import { Landscape, SalLeaf } from "./art.js";
import { STATEWIDE } from "../lib/directory.js";
import { getStore } from "../lib/store.js";
import { availablePhotos, hasPhoto, kunalPhotoSrc } from "../lib/gallery.js";
import { SohraiPanel, SohraiFrieze } from "./sohrai.js";

export default async function Home() {
  const [site, k, work, social] = await Promise.all(["site", "kunal", "initiatives", "social"].map(getContent));
  const kphoto = kunalPhotoSrc(k, img);
  const links = SOCIAL.map(([key, label, icon]) => [safeUrl(social[key]), label, icon]).filter(([u]) => u);
  const wa = process.env.WHATSAPP_PUBLIC_NUMBER;
  const latest = (work.items || []).slice(0, 3);
  const photos = availablePhotos();
  const heroPhoto = site.hero_photo ? img(site.hero_photo) : hasPhoto("/photos/sunset-falls.jpg") ? "/photos/sunset-falls.jpg" : null;
  const showMap = hasPhoto("/photos/jharkhand-map.jpg");
  let news = [];
  try { news = await getStore().listAnnouncements({ limit: 3 }); } catch {}
  return (
    <main>
      <section className={heroPhoto ? "hero photo" : "hero"} style={heroPhoto ? { "--hero": `url(${heroPhoto})` } : undefined}>
        <div className="wrap hero-inner">
          <div>
            <p className="eyebrow">पूर्वी सिंहभूम · जमशेदपुर · East Singhbhum</p>
            <h1>{site.title_hi}</h1>
            <p className="hero-tag">{site.tagline_hi}</p>
            <p className="hero-tag en">{site.tagline_en}</p>
            <p className="hero-by">{k.name_hi} की पहल · An initiative by {k.name_en}</p>
            <div className="hero-actions">
              <a className="btn primary" href="/complaint">📝 शिकायत दर्ज करें / File a complaint</a>
              {wa && <a className="btn wa" href={`https://wa.me/${wa}?text=Hi`}>WhatsApp</a>}
              <a className="btn ghost" href="/numbers">📞 ज़रूरी नंबर / Numbers</a>
            </div>
          </div>
          {k.photo && (
            <figure className="hero-photo">
              <img src={img(k.photo)} alt={k.name_en} />
              <figcaption>{k.name_hi}<small>{k.tagline_hi}</small></figcaption>
            </figure>
          )}
        </div>
        <div className="sun-glow" aria-hidden="true" />
        <Landscape />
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
          <section className="news" data-reveal>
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

        <section className="tiles art-host" data-reveal>
          <SohraiPanel className="art-bg" />
          {[
            ["/complaint", "📝", "शिकायत", "File and track a complaint. It goes to the nearest police station or office."],
            ["/numbers", "📞", "ज़रूरी नंबर", "Police, hospitals and block offices for your area."],
            ["/schemes", "📘", "सरकारी योजनाएं", "State and central schemes: who can apply and how."],
            ["/suggestions", "💡", "सुझाव दें", "Tell Kunal Mahato's team what your area needs."],
          ].map(([href, icon, hi, en]) => (
            <a key={href} className="tile" href={href}>
              <span className="tile-icon">{icon}</span>
              <strong>{hi}</strong>
              <span>{en}</span>
            </a>
          ))}
        </section>


        <section className="feature sponsor" data-reveal>
          <SalLeaf className="sal-leaf corner" rotate={-25} />
          <div className="feature-photo">{kphoto ? <img src={kphoto} alt={k.name_en} /> : <div className="ph">KM</div>}</div>
          <div>
            <p className="eyebrow">{k.role_hi} / {k.role_en}</p>
            <h2>{k.name_hi} / {k.name_en}</h2>
            <p className="tagline">✨ {k.tagline_hi} / {k.tagline_en}</p>
            {k.motto_hi && <p className="motto-line">“{k.motto_hi}” <span>{k.motto_en}</span></p>}
            {paragraphs(k.intro).slice(0, 1).map((p) => <p key={p} className="pre">{p}</p>)}
            {links.length > 0 && (
              <p className="social big">
                {links.map(([u, label, icon]) => <a key={u} href={u} target="_blank" rel="noopener" title={label} aria-label={label}>{icon}</a>)}
              </p>
            )}
            <a className="more" href="/about">और जानें / Know more →</a>
          </div>
        </section>

        <SohraiFrieze />

        <section className="area art-host" data-reveal>
          <SohraiPanel className="art-bg right" />
          {showMap && <img src="/photos/jharkhand-map.jpg" alt="Map of Jharkhand districts, East Singhbhum in the south-east" />}
          <div>
            <p className="eyebrow">हमारा क्षेत्र / Our area</p>
            <h2>पूर्वी सिंहभूम, झारखंड</h2>
            <p>पूर्वी सिंहभूम ज़िला झारखंड के दक्षिण-पूर्व कोने पर है, और जमशेदपुर इसका केंद्र है। यह हेल्पलाइन ज़िले के हर प्रखंड और थाना क्षेत्र के नागरिकों के लिए है।</p>
            <p className="muted">East Singhbhum district lies in the south-east corner of Jharkhand, with Jamshedpur at its heart. The helpline serves every block and police station area of the district.</p>
            <a className="more" href="/numbers">अपने क्षेत्र के नंबर / Numbers for your area →</a>
            {showMap && <p className="credit">Map: Wikimedia Commons, CC BY-SA</p>}
          </div>
        </section>

        {photos.length > 0 && <section className="gallery-wrap" data-reveal>
          <div className="section-head"><h2>हमारा झारखंड / Our Jharkhand</h2></div>
          <div className="gallery">
            {photos.map((g) => (
              <figure key={g.src} className={[g.wide && "wide", g.tall && "tall", g.long && "long"].filter(Boolean).join(" ")}>
                <img src={g.src} alt={g.en} />
                <figcaption>{g.hi}<small>{g.en}{g.credit ? ` · Photo: ${g.credit}` : ""}</small></figcaption>
              </figure>
            ))}
          </div>
        </section>}

        <SohraiFrieze />



        {latest.length > 0 && (
          <section data-reveal>
            <div className="section-head">
              <h2>पहल / Initiatives</h2>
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

      </div>
    </main>
  );
}
