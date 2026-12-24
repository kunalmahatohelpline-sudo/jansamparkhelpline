import { headers } from "next/headers";
import { getStore } from "../../../lib/store.js";
import { img } from "../../../lib/content.js";
import { uploadPhoto, deletePhoto } from "../actions.js";
import AdminNav from "../nav.js";

export default async function Photos({ searchParams }) {
  const sp = await searchParams;
  const user = (await headers()).get("x-desk-user");
  const photos = await getStore().listImages();
  return (
    <>
      <AdminNav user={user} active="/admin/photos" />
      <main className="wrap">
        <h1>Photos</h1>
        {sp?.uploaded !== undefined && (
          <p className={Number(sp.skipped) ? "error" : "ok"}>
            Uploaded {sp.uploaded}.{Number(sp.skipped) ? ` Skipped ${sp.skipped} (only JPG, PNG, WebP or GIF up to 4 MB).` : ""}
          </p>
        )}
        <form action={uploadPhoto} className="stack card">
          <label>Choose photos (JPG, PNG or WebP, up to 4 MB each, 10 at a time)
            <input type="file" name="photo" accept="image/jpeg,image/png,image/webp,image/gif" multiple required />
          </label>
          <button>Upload</button>
        </form>
        <div className="photo-grid">
          {photos.map((p) => (
            <figure key={p.id} className="card">
              <img src={img(p.id)} alt="" />
              <figcaption className="muted">{p.name || p.id} · {Math.round((p.size || 0) / 1024)} KB</figcaption>
              <form action={deletePhoto}><input type="hidden" name="id" value={p.id} /><button className="link danger">Delete</button></form>
            </figure>
          ))}
        </div>
        {photos.length === 0 && <p className="empty">No photos yet.</p>}
      </main>
    </>
  );
}
