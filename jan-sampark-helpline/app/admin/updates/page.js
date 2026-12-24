import { headers } from "next/headers";
import { getStore } from "../../../lib/store.js";
import { img } from "../../../lib/content.js";
import { AREAS } from "../../../lib/directory.js";
import { addAnnouncement, deleteAnnouncement, broadcastAnnouncement } from "../actions.js";
import AdminNav from "../nav.js";

const ERRORS = {
  title: "Please give a title.",
  confirm: "Tick the confirmation box before sending to subscribers.",
  notemplate: "WhatsApp sending is not set up yet. It needs WHATSAPP_TOKEN and an approved template in WHATSAPP_UPDATE_TEMPLATE (see GO-LIVE.md). Meanwhile use “Share on WhatsApp”.",
  missing: "That announcement no longer exists.",
};

const shareText = (a, site) =>
  [`*${a.title}*`, a.event_date ? `📅 ${a.event_date}` : "", a.body || "", site ? `${site}/updates#u${a.id}` : ""].filter(Boolean).join("\n\n");

export default async function UpdatesAdmin({ searchParams }) {
  const sp = await searchParams;
  const user = (await headers()).get("x-desk-user");
  const store = getStore();
  const [items, photos, subs, history] = await Promise.all([
    store.listAnnouncements({ limit: 200 }), store.listImages(), store.countSubscribers(), store.listBroadcasts(),
  ]);
  const site = (process.env.PUBLIC_URL || "").replace(/\/$/, "");
  const ready = Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_UPDATE_TEMPLATE);
  const areaName = (id) => AREAS.find((a) => a.id === id)?.en;
  return (
    <>
      <AdminNav user={user} active="/admin/updates" />
      <main className="wrap narrow">
        <h1>Updates and WhatsApp broadcasts</h1>
        <div className="facts">
          <div><strong>{subs}</strong><span>WhatsApp subscribers</span></div>
          <div><strong>{items.length}</strong><span>Announcements live</span></div>
          <div><strong>{ready ? "Ready" : "Not set up"}</strong><span>WhatsApp broadcast</span></div>
        </div>
        <p className="muted">
          People subscribe by sending <b>JOIN</b> to the helpline on WhatsApp (and STOP to leave). WhatsApp only allows
          announcements to people who joined, using a template Meta has approved. Each message costs money (see GO-LIVE.md).
        </p>
        {sp?.added && <p className="ok">Published. It is now on the Updates page and the home page.</p>}
        {sp?.sent !== undefined && <p className={Number(sp.failed) ? "error" : "ok"}>Sent to {sp.sent} subscribers{Number(sp.failed) ? `, ${sp.failed} failed` : ""}.</p>}
        {sp?.error && <p className="error">{ERRORS[sp.error] || "Something went wrong."}</p>}

        <form action={addAnnouncement} className="stack card">
          <h2>New announcement</h2>
          <label>Type
            <select name="kind">
              <option value="News">News / सूचना</option>
              <option value="Alert">Alert / चेतावनी (shown as a red banner on every page for 3 days)</option>
              <option value="Event">Upcoming event / कार्यक्रम</option>
              <option value="Campaign">Campaign / अभियान</option>
            </select>
          </label>
          <label>Title<input name="title" required maxLength={200} placeholder="e.g. Health camp at Potka block office" /></label>
          <label>Date and time (for events)<input name="event_date" maxLength={60} placeholder="e.g. Sunday 4 Jan, 10 AM" /></label>
          <label>Details<textarea name="body" rows={5} maxLength={5000} /></label>
          <label>Area (leave empty for everyone)
            <select name="area" defaultValue="">
              <option value="">All of East Singhbhum</option>
              {AREAS.map((a) => <option key={a.id} value={a.id}>{a.en}</option>)}
            </select>
          </label>
          <label><span>Photo (upload under <a href="/admin/photos">Photos</a> first)</span>
            <select name="photo" defaultValue="">
              <option value="">— none —</option>
              {photos.map((p) => <option key={p.id} value={p.id}>{p.name || p.id}</option>)}
            </select>
          </label>
          <button>Publish on website</button>
        </form>

        {items.map((a) => (
          <article key={a.id} id={`a${a.id}`} className={`case ${a.kind === "Alert" ? "u-Critical" : a.kind === "Event" ? "u-High" : "u-Medium"}`}>
            <div className="row">
              <span className="tag">{a.kind}</span>
              <strong>{a.title}</strong>
              <span className="muted">{new Date(a.created_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}{a.area_id ? ` · ${areaName(a.area_id)}` : ""}</span>
            </div>
            {a.photo && <img src={img(a.photo)} alt="" className="thumb" />}
            {a.event_date && <p className="muted">📅 {a.event_date}</p>}
            {a.body && <p className="msg">{a.body}</p>}
            <div className="row">
              <a className="btn wa small" href={`https://wa.me/?text=${encodeURIComponent(shareText(a, site))}`} target="_blank" rel="noopener">Share on WhatsApp</a>
              <form action={broadcastAnnouncement} className="row">
                <input type="hidden" name="id" value={a.id} />
                <label className="check"><input type="checkbox" name="confirm" value="yes" required /> Send to {a.area_id ? `${areaName(a.area_id)} + area-not-set` : "all"} subscribers{a.sent_count ? ` again (already sent to ${a.sent_count})` : ""}</label>
                <button className="btn primary small" disabled={!ready}>📣 Send to subscribers</button>
              </form>
              <form action={deleteAnnouncement} style={{ marginLeft: "auto" }}>
                <input type="hidden" name="id" value={a.id} /><button className="link danger">Remove</button>
              </form>
            </div>
          </article>
        ))}

        {history.length > 0 && (
          <section className="card">
            <h2>Broadcast history</h2>
            <table className="table">
              <thead><tr><th>When</th><th>Announcement</th><th>By</th><th>Audience</th><th>Sent</th><th>Failed</th></tr></thead>
              <tbody>
                {history.map((b) => (
                  <tr key={b.id}>
                    <td>{new Date(b.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                    <td>{b.title}</td><td>{b.created_by}</td><td>{b.audience}</td><td>{b.sent}</td><td>{b.failed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </>
  );
}
