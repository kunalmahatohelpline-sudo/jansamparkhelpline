import "./globals.css";
import { Landscape } from "./art.js";
import Reveal from "./reveal.js";
import { Mukta, Rozha_One, Oswald } from "next/font/google";

const body = Mukta({ subsets: ["devanagari", "latin"], weight: ["400", "600", "800"], variable: "--font-body", display: "swap" });
const head = Oswald({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-head", display: "swap" });
const display = Rozha_One({ subsets: ["devanagari", "latin"], weight: "400", variable: "--font-display", display: "swap" });
import { getContent, img, SOCIAL, safeUrl } from "../lib/content.js";
import { getStore } from "../lib/store.js";

export const dynamic = "force-dynamic";

export const metadata = {
  metadataBase: new URL(process.env.PUBLIC_URL || "https://jan-sampark-helpline.onrender.com"),
  icons: { icon: "/logo.svg" },
  title: process.env.HELPLINE_NAME || "Jan Sampark Helpline",
  description: "An initiative by Kunal Mahato: East Singhbhum helpline numbers, complaints, suggestions and government schemes",
};

const NAV = [
  ["/", "होम", "Home"],
  ["/numbers", "ज़रूरी नंबर", "Numbers"],
  ["/complaint", "शिकायत", "Complaint"],
  ["/schemes", "योजनाएं", "Schemes"],
  ["/about", "कुणाल महतो", "About Kunal"],
  ["/updates", "सूचनाएं", "Updates"],
  ["/suggestions", "सुझाव", "Suggestions"],
  ["/share", "शेयर", "Share / QR"],
];

export default async function RootLayout({ children }) {
  const site = await getContent("site");
  const kunal = await getContent("kunal");
  const initiatives = await getContent("initiatives");
  const nav = (initiatives.items || []).length ? [...NAV.slice(0, 5), ["/work", "पहल", "Initiatives"], ...NAV.slice(5)] : NAV;
  const social = await getContent("social");
  const links = SOCIAL.map(([k, label, icon]) => [safeUrl(social[k]), label, icon]).filter(([u]) => u);
  let alert = null;
  try {
    alert = (await getStore().listAnnouncements({ limit: 10 }))
      .find((a) => a.kind === "Alert" && Date.now() - new Date(a.created_at).getTime() < 3 * 24 * 3600 * 1000);
  } catch {}
  return (
    <html lang="hi" className={`${body.variable} ${display.variable} ${head.variable}`}>
      <body>
        <div className="sohrai" aria-hidden="true" />
        <header className="masthead">
          <a className="brand" href="/">
            <img src="/logo.svg" alt="" className="brand-logo" width="52" height="52" />
            <span>
              <strong>{site.title_hi}</strong>
              <small>{site.title_en} · {kunal.name_hi} की पहल / An initiative by {kunal.name_en}</small>
            </span>
          </a>
          <a className="sos-pill" href="tel:112">🚨 112</a>
        </header>
        <nav className="sitenav">
          {nav.map(([href, hi, en]) => (
            <a key={href} href={href}><span>{hi}</span><small>{en}</small></a>
          ))}
        </nav>
        {alert && (
          <a className="alert-banner" href={`/updates#u${alert.id}`}>
            <strong>⚠️ {alert.title}</strong>{alert.event_date ? ` · ${alert.event_date}` : ""} <span>और जानें / More →</span>
          </a>
        )}
        {children}
        <footer className="sitefoot">
          <Landscape className="foot-landscape" />
          <div className="wrap">
            <div className="foot-grid">
              <div>
                <strong>{site.title_hi} / {site.title_en}</strong>
                <p>{site.footer}</p>
              </div>
              <div>
                <strong>सरकारी पोर्टल / Official portals</strong>
                <p>
                  <a href="https://www.india.gov.in" rel="noopener">india.gov.in</a> ·{" "}
                  <a href="https://www.jharkhand.gov.in" rel="noopener">jharkhand.gov.in</a> ·{" "}
                  <a href="https://jamshedpur.nic.in" rel="noopener">jamshedpur.nic.in</a>
                </p>
              </div>
              <div>
                <strong>स्टाफ / Staff</strong>
                <p><a href="/privacy">गोपनीयता / Privacy</a> · <a href="/admin">Admin login</a></p>
                {links.length > 0 && (
                  <>
                    <strong>फ़ॉलो करें / Follow</strong>
                    <p className="social">
                      {links.map(([u, label, icon]) => <a key={u} href={u} target="_blank" rel="noopener" title={label} aria-label={label}>{icon}</a>)}
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </footer>
        <nav className="quickbar" aria-label="Quick help">
          <a href="tel:112" className="q-sos">🚨<span>112</span></a>
          <a href="/complaint">📝<span>शिकायत</span></a>
          <a href="/numbers">📞<span>नंबर</span></a>
          {process.env.WHATSAPP_PUBLIC_NUMBER
            ? <a href={`https://wa.me/${process.env.WHATSAPP_PUBLIC_NUMBER}?text=Hi`} className="q-wa">💬<span>WhatsApp</span></a>
            : <a href="/share">🔗<span>शेयर</span></a>}
        </nav>
        <Reveal />
      </body>
    </html>
  );
}
