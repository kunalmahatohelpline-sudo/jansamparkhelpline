import { headers } from "next/headers";
import AdminNav from "../../admin/nav.js";
import { getStore } from "../../../lib/store.js";

export const dynamic = "force-dynamic";
const ist = (d) => (d ? new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" }) : "-");

export default async function People({ searchParams }) {
  const q = ((await searchParams).q || "").trim() || null;
  const people = await getStore().listCitizens({ q });
  const user = (await headers()).get("x-desk-user");
  return (
    <>
    <AdminNav user={user} active="/desk/people" />
    <main className="wrap">
      <div className="row"><h1>People</h1><a href="/desk" style={{ marginLeft: "auto" }}>← Cases</a></div>
      <p className="muted">Everyone who has contacted the helpline on WhatsApp or the website.</p>
      <form className="search" action="/desk/people">
        <input name="q" defaultValue={q || ""} placeholder="Search name or phone" />
        <button>Search</button>
      </form>
      <table className="table">
        <thead><tr><th>Name</th><th>Phone</th><th>Cases</th><th>Open</th><th>Last case</th><th>First contact</th></tr></thead>
        <tbody>
          {people.map((p) => (
            <tr key={p.phone}>
              <td>{p.name || "-"}</td>
              <td><a href={`tel:+${p.phone}`}>+{p.phone}</a> · <a href={`https://wa.me/${p.phone}`} target="_blank">WA</a></td>
              <td><a href={`/desk?status=all&q=${p.phone}`}>{p.cases}</a></td>
              <td>{p.open_cases}</td>
              <td>{ist(p.last_case_at)}</td>
              <td>{ist(p.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!people.length && <p className="empty">Nobody yet.</p>}
    </main>
    </>
  );
}
