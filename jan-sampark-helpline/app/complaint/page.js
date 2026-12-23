// Citizen website: log in with a WhatsApp code, file a complaint, track its status.
import { cookies } from "next/headers";
import { getStore } from "../../lib/store.js";
import { readToken, COOKIE } from "../../lib/citizen.js";
import { AREAS, areaById, stationByName } from "../../lib/directory.js";
import { sendCode, verifyCode, logout, fileComplaint } from "./actions.js";

export const dynamic = "force-dynamic";
export const metadata = { title: "शिकायत दर्ज करें / File a complaint" };

const CATEGORIES = [
  "Police / crime (पुलिस / अपराध)", "Women / child safety (महिला / बाल सुरक्षा)", "Health / hospital (स्वास्थ्य)",
  "Electricity (बिजली)", "Water (पानी)", "Road / drain (सड़क / नाली)", "Ration (राशन)",
  "Pension / scheme (पेंशन / योजना)", "Land (ज़मीन)", "Other (अन्य)",
];
const ERRORS = {
  phone: "कृपया सही 10 अंकों का मोबाइल नंबर डालें। / Please enter a valid 10-digit mobile number.",
  code: "कोड गलत है या समय खत्म हो गया। / The code is wrong or expired.",
  limit: "बहुत ज़्यादा कोशिशें। 1 घंटे बाद फिर कोशिश करें। / Too many tries. Try again in an hour.",
  send: "कोड नहीं भेज पाए। क्या यह नंबर WhatsApp पर है? / Could not send the code. Is this number on WhatsApp?",
  form: "कृपया सभी ज़रूरी जानकारी भरें। / Please fill in all required fields.",
};
const ist = (d) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

export default async function ComplaintPage({ searchParams }) {
  const sp = await searchParams;
  const jar = await cookies();
  const phone = readToken(jar.get(COOKIE)?.value);
  const error = ERRORS[sp.error];

  if (!phone) {
    const step = sp.step === "code" && sp.phone;
    const demo = jar.get("demo_code")?.value;
    return (
      <main className="wrap narrow">
        <h1>शिकायत दर्ज करें / File a complaint</h1>
        <p className="sos">🚨 आपातकाल / Emergency: <a href="tel:112">112</a> · 🚑 <a href="tel:108">108</a></p>
        {error && <p className="error">{error}</p>}
        {!step ? (
          <form action={sendCode} className="card stack">
            <label>मोबाइल नंबर (WhatsApp) / Mobile number (WhatsApp)
              <input name="phone" inputMode="numeric" autoComplete="tel" placeholder="98XXXXXXXX" required />
            </label>
            <button>कोड भेजें / Send code</button>
            <p className="muted">आपके WhatsApp पर 6 अंकों का कोड आएगा। / A 6-digit code will come on your WhatsApp.</p>
          </form>
        ) : (
          <form action={verifyCode} className="card stack">
            <input type="hidden" name="phone" value={sp.phone} />
            <p>+{sp.phone} पर कोड भेजा गया। / Code sent to +{sp.phone}.</p>
            {demo && <p className="warn">Demo mode, code: {demo}</p>}
            <label>कोड / Code <input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required /></label>
            <button>लॉगिन / Log in</button>
            <a href="/complaint">नंबर बदलें / Change number</a>
          </form>
        )}
      </main>
    );
  }

  const mine = await getStore().listCases({ phone });
  return (
    <main className="wrap narrow">
      <div className="row">
        <h1>मेरी शिकायतें / My complaints</h1>
        <form action={logout} style={{ marginLeft: "auto" }}><button className="link">Logout (+{phone})</button></form>
      </div>
      {sp.filed && (
        <p className="ok">✅ शिकायत दर्ज हुई। केस नंबर / Complaint registered. Case number: <strong>{sp.filed}</strong></p>
      )}
      {error && <p className="error">{error}</p>}

      <details className="card" open={!mine.length}>
        <summary><strong>+ नई शिकायत / New complaint</strong></summary>
        <form action={fileComplaint} className="stack">
          <label>आपका नाम / Your name * <input name="name" required maxLength={100} /></label>
          <label>क्षेत्र / Area *
            <select name="area" required defaultValue="">
              <option value="" disabled>चुनें / Choose</option>
              {AREAS.map((a) => <option key={a.id} value={a.id}>{a.hi} / {a.en}</option>)}
            </select>
          </label>
          <label>गाँव / मोहल्ला / Village or locality <input name="locality" maxLength={200} /></label>
          <label>विषय / Category
            <select name="category">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label>पूरी जानकारी / Details * <textarea name="details" rows={5} required minLength={10} maxLength={4000} /></label>
          <label className="check"><input type="checkbox" name="consent" required /> मैं सहमत हूँ कि मेरी जानकारी टीम और संबंधित थाने/विभाग के साथ साझा की जा सकती है। / I agree my details can be shared with the team and the police station or department concerned.</label>
          <button>शिकायत दर्ज करें / Submit</button>
          <p className="muted">फोटो भेजने हैं तो केस नंबर के साथ WhatsApp पर भेजें। FIR के लिए थाने जाएं। / To add photos, send them on WhatsApp with your case number. For an FIR, visit the police station.</p>
        </form>
      </details>

      {mine.map((c) => {
        const st = c.police_station && stationByName(c.police_station);
        const updates = (c.history || []).filter((h) => h.public);
        return (
          <article key={c.id} className="case">
            <div className="row"><strong>{c.id}</strong><span className="muted">{ist(c.created_at)}</span><span className="status">{c.status}</span></div>
            <p className="msg">{c.message}</p>
            <p className="muted">
              {c.area_id && areaById(c.area_id)?.en}
              {st && <> · Nearest police: {st.name} <a href={`tel:${st.phone}`}>{st.phone}</a></>}
            </p>
            {updates.length > 0 && (
              <ul className="updates">
                {updates.map((u, i) => <li key={i}><span className="muted">{ist(u.at)}:</span> {u.text}</li>)}
              </ul>
            )}
          </article>
        );
      })}
    </main>
  );
}
