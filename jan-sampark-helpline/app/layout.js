import "./globals.css";
import { getContent, img } from "../lib/content.js";

export const dynamic = "force-dynamic";

export const metadata = {
  title: process.env.HELPLINE_NAME || "Jan Sampark Helpline",
  description: "East Singhbhum helpline numbers, complaints, suggestions and government schemes",
};

const NAV = [
  ["/", "होम", "Home"],
  ["/numbers", "ज़रूरी नंबर", "Numbers"],
  ["/complaint", "शिकायत", "Complaint"],
  ["/schemes", "योजनाएं", "Schemes"],
  ["/about-mp", "सांसद", "About MP"],
  ["/work", "कार्य", "Work done"],
  ["/sponsor", "प्रायोजक", "Sponsor"],
  ["/suggestions", "सुझाव", "Suggestions"],
];

export default async function RootLayout({ children }) {
  const site = await getContent("site");
  const mp = await getContent("mp");
  return (
    <html lang="hi">
      <body>
        <div className="tricolour" aria-hidden="true"><span /><span /><span /></div>
        <header className="masthead">
          <a className="brand" href="/">
            {mp.photo ? <img src={img(mp.photo)} alt="" className="brand-photo" /> : <span className="brand-mark">जन</span>}
            <span>
              <strong>{site.title_hi}</strong>
              <small>{site.title_en} · {mp.role_en}</small>
            </span>
          </a>
          <a className="sos-pill" href="tel:112">🚨 112</a>
        </header>
        <nav className="sitenav">
          {NAV.map(([href, hi, en]) => (
            <a key={href} href={href}><span>{hi}</span><small>{en}</small></a>
          ))}
        </nav>
        {children}
        <footer className="sitefoot">
          <div className="wrap">
            <div className="foot-grid">
              <div>
                <strong>{site.title_hi} / {site.title_en}</strong>
                <p>{site.footer_note}</p>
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
                <p><a href="/admin">Admin login</a></p>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
