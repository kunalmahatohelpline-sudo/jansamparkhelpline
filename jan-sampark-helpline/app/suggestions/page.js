import { AREAS } from "../../lib/directory.js";
import { submitSuggestion } from "./actions.js";

export const metadata = { title: "Suggestions · Jan Sampark Helpline" };

const TOPICS = ["सड़क / Roads", "पानी / Water", "बिजली / Electricity", "स्वास्थ्य / Health", "शिक्षा / Education", "रोज़गार / Jobs", "कृषि / Farming", "अन्य / Other"];

export default async function Suggestions({ searchParams }) {
  const sp = await searchParams;
  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <h1>सुझाव दें</h1>
          <p className="lead">Share a suggestion with Kunal Mahato's team. What should be improved in your area?</p>
        </div>
      </section>
      <div className="wrap narrow">
        {sp?.sent && <p className="ok">धन्यवाद! आपका सुझाव मिल गया है। / Thank you, your suggestion has been received.</p>}
        {sp?.error && <p className="error">कृपया थोड़ा विस्तार से लिखें। / Please write a little more.</p>}
        <p className="muted">किसी समस्या या शिकायत के लिए <a href="/complaint">शिकायत पेज</a> का उपयोग करें। For a problem that needs action, please <a href="/complaint">file a complaint</a>.</p>
        <form action={submitSuggestion} className="stack card">
          <label>विषय / Topic
            <select name="topic">{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
          <label>क्षेत्र / Area
            <select name="area" defaultValue="">
              <option value="">— चुनें / Choose —</option>
              {AREAS.map((a) => <option key={a.id} value={a.id}>{a.hi} / {a.en}</option>)}
            </select>
          </label>
          <label>आपका सुझाव / Your suggestion
            <textarea name="message" rows={6} required minLength={10} maxLength={3000} />
          </label>
          <label>नाम (वैकल्पिक) / Name (optional)<input name="name" maxLength={100} /></label>
          <label>मोबाइल (वैकल्पिक) / Mobile (optional)<input name="phone" inputMode="tel" maxLength={20} /></label>
          <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button type="submit">सुझाव भेजें / Send suggestion</button>
        </form>
      </div>
    </main>
  );
}
