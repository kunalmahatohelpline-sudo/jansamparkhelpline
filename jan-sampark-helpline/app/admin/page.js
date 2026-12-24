import { headers } from "next/headers";
import { getStore } from "../../lib/store.js";
import { getContent } from "../../lib/content.js";
import AdminNav from "./nav.js";

export default async function Admin() {
  const user = (await headers()).get("x-desk-user");
  const store = getStore();
  const [cases, sugg, work, sponsor, mp, subs] = await Promise.all([
    store.listCases({ limit: 1000 }), store.listSuggestions(), getContent("work"), getContent("sponsor"), getContent("mp"), store.countSubscribers(),
  ]);
  const open = cases.filter((c) => !["Resolved", "Closed"].includes(c.status));
  const todo = [
    !mp.photo && "Upload the MP's photo (Photos → then Page text → MP photo)",
    !sponsor.photo && "Upload Kunal Mahato's photo",
    !sponsor.body && "Write Kunal Mahato's life and journey (Page text → Sponsor)",
    !(work.items || []).length && "Add the MP's work done (Work done)",
    !process.env.WHATSAPP_TOKEN && "Connect WhatsApp (see GO-LIVE.md)",
  ].filter(Boolean);
  return (
    <>
      <AdminNav user={user} active="/admin" />
      <main className="wrap">
        <h1>नमस्ते, {user}</h1>
        <div className="facts">
          <a href="/desk"><strong>{open.length}</strong><span>Open cases</span></a>
          <a href="/desk?urgency=Critical"><strong>{open.filter((c) => c.urgency === "Critical").length}</strong><span>Critical open</span></a>
          <a href="/admin/suggestions"><strong>{sugg.filter((s) => s.status === "New").length}</strong><span>New suggestions</span></a>
          <a href="/admin/updates"><strong>{subs}</strong><span>WhatsApp subscribers</span></a>
          <a href="/admin/work"><strong>{(work.items || []).length}</strong><span>Works listed</span></a>
        </div>
        {todo.length > 0 && (
          <section className="card">
            <h2>Still to do</h2>
            <ul>{todo.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        )}
      </main>
    </>
  );
}
