import { headers } from "next/headers";
import { getStore } from "../../../lib/store.js";
import { AREAS } from "../../../lib/directory.js";
import { setSuggestionStatus } from "../actions.js";
import AdminNav from "../nav.js";

export default async function SuggestionsAdmin({ searchParams }) {
  const sp = await searchParams;
  const user = (await headers()).get("x-desk-user");
  const all = await getStore().listSuggestions();
  const shown = sp?.s ? all.filter((x) => x.status === sp.s) : all;
  const areaName = (id) => AREAS.find((a) => a.id === id)?.en || "";
  return (
    <>
      <AdminNav user={user} active="/admin/suggestions" />
      <main className="wrap">
        <h1>Suggestions</h1>
        <nav className="chips">
          {[["", "All"], ["New", "New"], ["Read", "Read"], ["Acted on", "Acted on"]].map(([v, l]) => (
            <a key={l} href={v ? `?s=${encodeURIComponent(v)}` : "?"} className={(sp?.s || "") === v ? "on" : ""}>
              {l} ({v ? all.filter((x) => x.status === v).length : all.length})
            </a>
          ))}
        </nav>
        {shown.length === 0 && <p className="empty">No suggestions yet.</p>}
        {shown.map((x) => (
          <article key={x.id} className={`case ${x.status === "New" ? "u-Medium" : ""}`}>
            <div className="row">
              <strong>{x.topic || "Suggestion"}</strong>
              {x.area_id && <span className="tag">{areaName(x.area_id)}</span>}
              <span className="muted">{new Date(x.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</span>
              <span className="status">{x.status}</span>
            </div>
            <p className="msg">{x.message}</p>
            <div className="row muted">
              {x.name && <span>{x.name}</span>}
              {x.phone && <a href={`tel:+${x.phone.replace(/\D/g, "")}`}>{x.phone}</a>}
              <form action={setSuggestionStatus} className="row" style={{ marginLeft: "auto" }}>
                <input type="hidden" name="id" value={x.id} />
                {["Read", "Acted on"].filter((s) => s !== x.status).map((s) => (
                  <button key={s} name="status" value={s} className="link">Mark {s.toLowerCase()}</button>
                ))}
              </form>
            </div>
          </article>
        ))}
      </main>
    </>
  );
}
