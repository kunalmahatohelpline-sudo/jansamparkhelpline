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
  const [site, mp, sponsor, social, photos] = await Promise.all([getContent("site"), getContent("mp"), getContent("sponsor"), getContent("social"), getStore().listImages()]);
  const Saved = ({ k }) => (sp?.saved === k ? <p className="ok">Saved. The live page is updated.</p> : null);
  return (
    <>
      <AdminNav user={user} active="/admin/pages" />
      <main className="wrap narrow">
        <h1>Page text</h1>
        <p className="muted">Upload photos first under <a href="/admin/photos">Photos</a>, then pick them here. Leave a blank line between paragraphs.</p>

        <form action={savePage} className="stack card" id="mp">
          <input type="hidden" name="key" value="mp" />
          <h2>About the MP</h2><Saved k="mp" />
          <label>Name (Hindi)<input name="name_hi" defaultValue={mp.name_hi} /></label>
          <label>Name (English)<input name="name_en" defaultValue={mp.name_en} /></label>
          <label>Role (Hindi)<input name="role_hi" defaultValue={mp.role_hi} /></label>
          <label>Role (English)<input name="role_en" defaultValue={mp.role_en} /></label>
          <PhotoPicker name="photo" value={mp.photo} photos={photos} />
          <label>Introduction<textarea name="intro" rows={4} defaultValue={mp.intro} /></label>
          <label>Full text<textarea name="body" rows={10} defaultValue={mp.body} /></label>
          <label>Key facts (one per line: label | value)
            <textarea name="facts" rows={5} defaultValue={(mp.facts || []).map((f) => `${f.label} | ${f.value}`).join("\n")} />
          </label>
          <label>Source line<input name="facts_source" defaultValue={mp.facts_source} /></label>
          <button>Save MP page</button>
        </form>

        <form action={savePage} className="stack card" id="sponsor">
          <input type="hidden" name="key" value="sponsor" />
          <h2>About Kunal Mahato (sponsor)</h2><Saved k="sponsor" />
          <label>Name (Hindi)<input name="name_hi" defaultValue={sponsor.name_hi} /></label>
          <label>Name (English)<input name="name_en" defaultValue={sponsor.name_en} /></label>
          <label>Role (Hindi)<input name="role_hi" defaultValue={sponsor.role_hi} /></label>
          <label>Role (English)<input name="role_en" defaultValue={sponsor.role_en} /></label>
          <PhotoPicker name="photo" value={sponsor.photo} photos={photos} />
          <label>Short introduction (shown on the home page)<textarea name="intro" rows={3} defaultValue={sponsor.intro} /></label>
          <label>Life and journey<textarea name="body" rows={12} defaultValue={sponsor.body} /></label>
          <button>Save sponsor page</button>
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
          <label>Footer note<textarea name="footer_note" rows={3} defaultValue={site.footer_note} /></label>
          <button>Save home page</button>
        </form>
      </main>
    </>
  );
}
