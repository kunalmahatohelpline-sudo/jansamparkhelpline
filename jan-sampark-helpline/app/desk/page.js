import AdminNav from "../admin/nav.js";
import { headers } from "next/headers";
import { getStore } from "../../lib/store.js";
import { areaById, stationByName } from "../../lib/directory.js";
import { URGENCY, TARGET, STATUSES } from "../../lib/triage.js";
import { updateCase } from "./actions.js";

export const dynamic = "force-dynamic";

const ist = (d) =>
  new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
const ageHours = (d) => (Date.now() - new Date(d).getTime()) / 3600000;
const LIMIT_H = { Critical: 0.25, High: 24, Medium: 72, Low: 168 };
const isOpen = (c) => !["Resolved", "Closed"].includes(c.status);

function forwardText(c, area) {
  return [
    `Jan Sampark Helpline: complaint ${c.id}`,
    `Date: ${ist(c.created_at)}`,
    `Citizen: ${c.name || "-"}, +${c.phone}`,
    `Area: ${area?.en || "-"}`,
    `Urgency: ${c.urgency}`,
    "",
    c.message,
  ].join("\n");
}

export default async function Desk({ searchParams }) {
  const sp = await searchParams;
  const status = sp.status || "open";
  const urgency = sp.urgency || null;
  const q = (sp.q || "").trim() || null;
  const store = getStore();
  let cases = await store.listCases({ urgency, q, status: ["open", "all"].includes(status) ? null : status });
  if (status === "open") cases = cases.filter(isOpen);
  const openAll = (await store.listCases({})).filter(isOpen);
  const count = (u) => openAll.filter((c) => c.urgency === u).length;

  const link = (params) => {
    const q2 = new URLSearchParams({ status, ...(urgency ? { urgency } : {}), ...(q ? { q } : {}), ...params });
    for (const [k, v] of [...q2]) if (!v) q2.delete(k);
    return `/desk?${q2}`;
  };

  const user = (await headers()).get("x-desk-user");
  return (
    <>
    <AdminNav user={user} active="/desk" />
    <main className="wrap">
      <header className="top">
        <div className="row">
          <h1>Case desk</h1>
          <a href="/desk/people" style={{ marginLeft: "auto" }}>People →</a>
        </div>
        <p className="muted">
          Targets: Critical {TARGET.Critical}, High {TARGET.High}, Medium {TARGET.Medium}, Low {TARGET.Low}.
          {store.kind === "memory" && <strong className="warn"> Test mode: no database connected, data is lost on restart.</strong>}
        </p>
        <form className="search" action="/desk">
          <input name="q" defaultValue={q || ""} placeholder="Search case no., phone, name, police station, text" />
          <input type="hidden" name="status" value="all" />
          <button>Search</button>
        </form>
        <nav className="chips">
          <a className={!urgency ? "on" : ""} href={link({ urgency: "" })}>All open ({openAll.length})</a>
          {URGENCY.map((u) => (
            <a key={u} className={`u-${u} ${urgency === u ? "on" : ""}`} href={link({ urgency: u })}>{u} ({count(u)})</a>
          ))}
        </nav>
        <nav className="chips small">
          {["open", ...STATUSES, "all"].map((s) => (
            <a key={s} className={status === s ? "on" : ""} href={link({ status: s })}>
              {s === "open" ? "Open" : s === "all" ? "Everything" : s}
            </a>
          ))}
        </nav>
      </header>

      {cases.length === 0 && <p className="empty">No cases here.</p>}

      {cases.map((c) => {
        const area = c.area_id ? areaById(c.area_id) : null;
        const st = c.police_station ? stationByName(c.police_station) : null;
        const late = isOpen(c) && ageHours(c.created_at) > LIMIT_H[c.urgency];
        const fwd = forwardText(c, area);
        return (
          <article key={c.id} className={`case u-${c.urgency}`}>
            <div className="row">
              <span className={`badge u-${c.urgency}`}>{c.urgency}</span>
              <strong>{c.id}</strong>
              <span className="muted">{ist(c.created_at)} · {c.channel === "web" ? "🌐 Website" : "💬 WhatsApp"}</span>
              {late && <span className="late">Past target</span>}
              {c.forwarded_at && <span className="fwd">Sent to police</span>}
              <span className="status">{c.status}</span>
            </div>
            <p className="who">
              {c.name || "Unknown name"} · <a href={`tel:+${c.phone}`}>+{c.phone}</a> ·{" "}
              <a href={`https://wa.me/${c.phone}`} target="_blank">WhatsApp</a> · {area ? area.en : "Area not given"}
              {c.category && <> · {c.category}</>}
              {c.assigned_to && <> · Assigned: {c.assigned_to}</>}
            </p>
            <p className="msg">{c.message}</p>
            {c.media_id && (
              <p>📎 <a href={`/api/media/${encodeURIComponent(c.media_id)}`} target="_blank">Open attachment ({c.media_type})</a></p>
            )}
            {st && (
              <p className="police">
                👮 Nearest police station: <strong>{st.name}</strong> · <a href={`tel:${st.phone}`}>{st.phone}</a>
                {" · "}<a href={`https://wa.me/91${st.phone}?text=${encodeURIComponent(fwd)}`} target="_blank">Forward on WhatsApp</a>
                {st.email && <>{" · "}<a href={`mailto:${st.email}?subject=${encodeURIComponent(`Complaint ${c.id} (${c.urgency})`)}&body=${encodeURIComponent(fwd)}`}>Forward by email</a></>}
              </p>
            )}
            {area && area.offices.length > 0 && (
              <p className="police">
                🏛️ Block / civic issues: {area.offices.slice(0, 3).map((o, i) => (
                  <span key={o.role}>{i > 0 && " · "}{o.role} <a href={`tel:${o.phone}`}>{o.phone}</a></span>
                ))}
              </p>
            )}
            <details>
              <summary>Update, reply, history</summary>
              <form action={updateCase} className="form">
                <input type="hidden" name="id" value={c.id} />
                <label>Status
                  <select name="status" defaultValue={c.status}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                </label>
                <label>Urgency
                  <select name="urgency" defaultValue={c.urgency}>{URGENCY.map((u) => <option key={u}>{u}</option>)}</select>
                </label>
                <label>Assigned to <input name="assigned_to" defaultValue={c.assigned_to || ""} /></label>
                {st && !c.forwarded_at && (
                  <label className="wide check"><input type="checkbox" name="forwarded" /> I have forwarded this to {st.name}</label>
                )}
                <label className="wide">Internal note <input name="note" placeholder="Visible to the team only" /></label>
                <label className="wide">Message to citizen
                  <textarea name="reply" rows={2} placeholder="Shown on their 'My complaints' page, and sent on WhatsApp if they messaged in the last 24 h" />
                </label>
                <button type="submit">Save</button>
              </form>
              <ol className="history">
                {(c.history || []).map((h, i) => (
                  <li key={i}>
                    <span className="muted">{ist(h.at)} · {h.by}:</span> {h.what}
                    {h.media_id && <> · <a href={`/api/media/${encodeURIComponent(h.media_id)}`} target="_blank">attachment</a></>}
                  </li>
                ))}
              </ol>
            </details>
          </article>
        );
      })}
    </main>
    </>
  );
}
