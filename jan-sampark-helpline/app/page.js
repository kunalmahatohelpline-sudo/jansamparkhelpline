// Home page: hero, quick actions, Kunal Mahato, initiatives, Jharkhand photos.
import { getContent, img, paragraphs, SOCIAL, safeUrl } from "../lib/content.js";
import { Landscape, SalLeaf } from "./art.js";
import { STATEWIDE } from "../lib/directory.js";
import { getStore } from "../lib/store.js";
import { availablePhotos, hasPhoto, kunalPhotoSrc, kunalMoments } from "../lib/gallery.js";
import { SohraiPanel, SohraiFrieze } from "./sohrai.js";

export default async function Home() {
  const [site, k, work, social] = await Promise.all(["site", "kunal", "initiatives", "social"].map(getContent));
  const kphoto = kunalPhotoSrc(k, img);
  const links = SOCIAL.map(([key, label, icon]) => [safeUrl(social[key]), label, icon]).filter(([u]) => u);
  const wa = process.env.WHATSAPP_PUBLIC_NUMBER;
  const latest = (work.items || []).slice(0, 3);
  const photos = availablePhotos();
  const moments = kunalMoments();
  const heroCut = !k.photo && hasPhoto("/photos/kunal-hero2.webp") ? "/photos/kunal-hero2.webp" : null;
  const heroBg = heroCut && hasPhoto("/photos/kunal-people.jpg") ? "/photos/kunal-people.jpg" : hasPhoto("/photos/kunal-hall.jpg") ? "/photos/kunal-hall.jpg" : site.hero_photo ? img(site.hero_photo) : null;
  const heroPhoto = site.hero_photo ? img(site.hero_photo) : hasPhoto("/photos/sunset-falls.jpg") ? "/photos/sunset-falls.jpg" : null;
  const showMap = hasPhoto("/photos/jharkhand-map.jpg");
  let news = [];
  try { news = await getStore().listAnnouncements({ limit: 3 }); } catch {}
  return (
    <main>
      <section className={heroCut ? "khero grand" : "khero"} style={heroBg ? { "--khero": `url(${heroBg})` } : undefined}>
        <div className="wrap khero-inner">
          <div className="khero-text">
            <p className="khero-eyebrow">{site.title_hi} · {site.title_en}</p>
            <h1>{k.name_hi}</h1>
            <p className="khero-en">{k.name_en}</p>
            <p className="khero-role">{k.role_hi}</p>
            {k.motto_hi && <p className="khero-motto">“{k.motto_hi}”<span>{k.motto_en}</span></p>}
            <div className="hero-actions">
              <a className="btn primary big" href="/complaint">📝 शिकायत दर्ज करें</a>
              {wa && <a className="btn wa big" href={`https://wa.me/${wa}?text=Hi`}>💬 WhatsApp</a>}
              <a className="btn light big" href="/about">कुणाल के बारे में →</a>
            </div>
            {links.length > 0 && (
              <p className="social big">
                {links.map(([u, label, icon]) => <a key={u} href={u} target="_blank" rel="noopener" title={label} aria-label={label}>{icon}</a>)}
              </p>
            )}
          </div>
          {heroCut ? (
            <figure className="khero-cut">
              <img src={heroCut} alt={k.name_en} fetchPriority="high" />
            </figure>
          ) : kphoto && (
            <figure className="khero-photo">
              <img src={kphoto} alt={k.name_en} />
            </figure>
          )}
        </div>
        {heroCut && <a className="khero-down" href="#start" aria-label="नीचे देखें / Scroll down">⌄</a>}
        <div className="khero-band">
          <div className="wrap">✨ {k.tagline_hi} · {k.tagline_en}</div>
        </div>
      </section>

      <div className="wrap" id="start">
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


      </div>

      {moments.length > 0 && (
        <section className="people-band" data-reveal>
          <div className="wrap">
            <p className="band-eyebrow">जनता के बीच</p>
            <h2>WITH THE PEOPLE</h2>
            <div className="people-grid">
              {moments.slice(0, 5).map((m, i) => (
                <figure key={m.src} className={i === 0 ? "big" : undefined}>
                  <img src={m.src} alt={m.en} loading="lazy" />
                  <figcaption>{m.hi}<small>{m.en}</small></figcaption>
                </figure>
              ))}
            </div>
            <a className="btn primary big" href="/about">सभी झलकियां देखें / See all moments →</a>
          </div>
        </section>
      )}

      <section className="stand-band" data-reveal>
        <div className="wrap">
          <p className="band-eyebrow">किसके लिए खड़े हैं</p>
          <h2>WHAT KUNAL STANDS FOR</h2>
          <div className="stand-grid">
            {(k.pillars || []).map((p) => (
              <div key={p.title} className="stand"><span>{p.icon}</span><h3>{p.title}</h3><p>{p.text}</p></div>
            ))}
          </div>
          {paragraphs(k.intro).slice(0, 1).map((p) => <p key={p} className="stand-intro pre">{p}</p>)}
          <a className="more" href="/about">और जानें / Know more →</a>
        </div>
      </section>

      <div className="wrap">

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
