// Printable poster with QR code, plus share buttons.
import { getContent } from "../../lib/content.js";
import { siteUrl } from "../../lib/site.js";
import PrintButton from "./print.js";

export const metadata = { title: "Share · Jan Sampark Helpline" };

export default async function Share() {
  const [site, k, url] = await Promise.all([getContent("site"), getContent("kunal"), siteUrl()]);
  const wa = process.env.WHATSAPP_PUBLIC_NUMBER;
  const shareText = `${site.title_hi} / ${site.title_en}\n${site.tagline_hi}\n${url}`;
  const clean = url.replace(/^https?:\/\//, "");
  return (
    <main className="wrap">
      <div className="share-actions no-print">
        <h1>शेयर करें / Share</h1>
        <p className="muted">Print this poster for offices, panchayat bhawans and camps, or share the link.</p>
        <div className="row">
          <a className="btn wa" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener">WhatsApp पर शेयर करें</a>
          <a className="btn primary" href="/qr.svg" download="jan-sampark-qr.svg">QR डाउनलोड करें / Download QR</a>
          <PrintButton />
        </div>
      </div>
      <section className="poster">
        <div className="sohrai" aria-hidden="true" />
        <img src="/logo.svg" alt="" className="poster-logo" />
        <h2>{site.title_hi}</h2>
        <p className="poster-en">{site.title_en}</p>
        <p className="poster-tag">{site.tagline_hi}</p>
        <img src="/qr.svg" alt={`QR code for ${clean}`} className="poster-qr" />
        <p className="poster-url">{clean}</p>
        <ul className="poster-list">
          <li>📝 शिकायत दर्ज करें और स्थिति देखें</li>
          <li>📞 अपने क्षेत्र के थाना, अस्पताल, प्रखंड के नंबर</li>
          <li>📘 सरकारी योजनाओं की जानकारी</li>
          {wa && <li>💬 WhatsApp: +{wa}</li>}
        </ul>
        <p className="poster-sos">🚨 आपातकाल 112 · एम्बुलेंस 108</p>
        <p className="poster-foot">{k.name_hi} की पहल · An initiative by {k.name_en}</p>
        <div className="sohrai" aria-hidden="true" />
      </section>
    </main>
  );
}
