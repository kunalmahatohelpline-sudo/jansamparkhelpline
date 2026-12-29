import { headers } from "next/headers";
import { getContent, img, SOCIAL } from "../../../lib/content.js";
import { getStore } from "../../../lib/store.js";
import { savePage } from "../actions.js";
import AdminNav from "../nav.js";

function PhotoPicker({ name, value, photos }) {
  return (
    <label>Photo
      <select name={name} defaultValue={value || ""}>
        <option value="">— none —</option>
        {photos.map((p) => <option key={p.id} value={p.id}>{p.name || p.id}</option>)}
      </select>
      {value && <img src={img(value)} alt="" className="thumb" />}
    </label>
  );
}

export default async function Pages({ searchParams }) {
  const sp = await searchParams;
  const user = (await headers()).get("x-desk-user");
  const [site, k, social, photos] = await Promise.all([getContent("site"), getContent("kunal"), getContent("social"), getStore().listImages()]);
  const Saved = ({ k }) => (sp?.saved === k ? <p className="ok">Saved. The live page is updated.</p> : null);
  return (
    <>
      <AdminNav user={user} active="/admin/pages" />
      <main className="wrap narrow">
        <h1>Page text</h1>
        <p className="muted">Upload photos first under <a href="/admin/photos">Photos</a>, then pick them here. Leave a blank line between paragraphs.</p>

        <form action={savePage} className="stack card" id="kunal">
          <input type="hidden" name="key" value="kunal" />
          <h2>About Kunal Mahato</h2><Saved k="kunal" />
          <label>Name (Hindi)<input name="name_hi" defaultValue={k.name_hi} /></label>
          <label>Name (English)<input name="name_en" defaultValue={k.name_en} /></label>
          <label>Role (Hindi)<input name="role_hi" defaultValue={k.role_hi} /></label>
          <label>Role (English)<input name="role_en" defaultValue={k.role_en} /></label>
          <label>Tagline (Hindi)<input name="tagline_hi" defaultValue={k.tagline_hi} /></label>
          <label>Tagline (English)<input name="tagline_en" defaultValue={k.tagline_en} /></label>
          <label>Motto (Hindi)<input name="motto_hi" defaultValue={k.motto_hi} /></label>
          <label>Motto (English)<input name="motto_en" defaultValue={k.motto_en} /></label>
          <PhotoPicker name="photo" value={k.photo} photos={photos} />
          <label>Short introduction (shown on the home page)<textarea name="intro" rows={4} defaultValue={k.intro} /></label>
          <label>Life and journey<textarea name="body" rows={12} defaultValue={k.body} /></label>
          <label>Key facts (one per line: label | value)
            <textarea name="facts" rows={5} defaultValue={(k.facts || []).map((f) => `${f.label} | ${f.value}`).join("\n")} />
          </label>
          <label>What he stands for (one per line: icon | title | text)
            <textarea name="pillars" rows={5} defaultValue={(k.pillars || []).map((p) => `${p.icon} | ${p.title} | ${p.text}`).join("\n")} />
          </label>
          <label>Family note (one short line at the end of the About page)<input name="family_note" defaultValue={k.family_note} /></label>
          <button>Save About Kunal</button>
        </form>

        <form action={savePage} className="stack card" id="social">
          <input type="hidden" name="key" value="social" />
          <h2>Social media pages</h2><Saved k="social" />
          <p className="muted">Paste full links starting with https://. Leave empty to hide. They show in the footer and on the Updates page.</p>
          {SOCIAL.map(([k, label]) => (
            <label key={k}>{label}<input name={k} type="url" defaultValue={social[k]} placeholder="https://" /></label>
          ))}
          <button>Save social links</button>
        </form>

        <form action={savePage} className="stack card" id="site">
          <input type="hidden" name="key" value="site" />
          <h2>Home page and footer</h2><Saved k="site" />
          <label>Title (Hindi)<input name="title_hi" defaultValue={site.title_hi} /></label>
          <label>Title (English)<input name="title_en" defaultValue={site.title_en} /></label>
          <label>Tagline (Hindi)<input name="tagline_hi" defaultValue={site.tagline_hi} /></label>
          <label>Tagline (English)<input name="tagline_en" defaultValue={site.tagline_en} /></label>
          <PhotoPicker name="hero_photo" value={site.hero_photo} photos={photos} />
          <label>Footer note<textarea name="footer" rows={3} defaultValue={site.footer} /></label>
          <button>Save home page</button>
        </form>
      </main>
    </>
  );
}
