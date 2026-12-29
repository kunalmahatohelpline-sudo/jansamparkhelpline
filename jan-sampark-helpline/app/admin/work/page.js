import { headers } from "next/headers";
import { getStore } from "../../../lib/store.js";
import { getContent, img } from "../../../lib/content.js";
import { addWork, deleteWork } from "../actions.js";
import AdminNav from "../nav.js";

export default async function WorkAdmin({ searchParams }) {
  const sp = await searchParams;
  const user = (await headers()).get("x-desk-user");
  const [work, photos] = await Promise.all([getContent("initiatives"), getStore().listImages()]);
  return (
    <>
      <AdminNav user={user} active="/admin/work" />
      <main className="wrap narrow">
        <h1>Kunal Mahato's initiatives</h1>
        {sp?.added && <p className="ok">Added. It is now on the Initiatives page.</p>}
        {sp?.error && <p className="error">Please give a title.</p>}
        <form action={addWork} className="stack card">
          <h2>Add an initiative</h2>
          <label>Title<input name="title" required maxLength={200} placeholder="e.g. Football kits for Potka youth club" /></label>
          <label>Date or year<input name="date" maxLength={40} placeholder="e.g. March 2025" /></label>
          <label>Area / place<input name="area" maxLength={100} placeholder="e.g. Potka block" /></label>
          <label>Description<textarea name="description" rows={5} /></label>
          <label>Photo
            <select name="photo" defaultValue="">
              <option value="">— none —</option>
              {photos.map((p) => <option key={p.id} value={p.id}>{p.name || p.id}</option>)}
            </select>
          </label>
          <button>Add initiative</button>
        </form>
        {(work.items || []).map((w) => (
          <article key={w.id} className="card row">
            {w.photo && <img src={img(w.photo)} alt="" className="thumb" />}
            <div style={{ flex: 1 }}>
              <strong>{w.title}</strong>
              <div className="muted">{[w.date, w.area].filter(Boolean).join(" · ")}</div>
            </div>
            <form action={deleteWork}><input type="hidden" name="id" value={w.id} /><button className="link danger">Delete</button></form>
          </article>
        ))}
      </main>
    </>
  );
}
