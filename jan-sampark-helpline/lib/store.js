// Data storage. Uses Postgres when DATABASE_URL is set (any provider: Neon, Supabase,
// Render, Railway, a VPS). Without it, data is kept in memory, which is only for local testing.
import postgres from "postgres";
import crypto from "node:crypto";

const SCHEMA = `
create table if not exists cases (
  id text primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  phone text not null,
  name text,
  area_id text,
  channel text not null default 'whatsapp',
  message text,
  media_id text,
  media_type text,
  urgency text not null,
  category text,
  triage_reason text,
  status text not null default 'New',
  assigned_to text,
  history jsonb not null default '[]'::jsonb
);
alter table cases add column if not exists police_station text;
alter table cases add column if not exists forwarded_at timestamptz;
create index if not exists cases_open_idx on cases (status, urgency, created_at desc);
create index if not exists cases_phone_idx on cases (phone, created_at desc);
create table if not exists citizens (
  phone text primary key,
  name text,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
create table if not exists wa_sessions (
  phone text primary key,
  state text,
  area_id text,
  last_inbound_at timestamptz,
  updated_at timestamptz not null default now()
);
create table if not exists wa_seen (
  message_id text primary key,
  seen_at timestamptz not null default now()
);
create table if not exists site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);
create table if not exists images (
  id text primary key,
  mime text not null,
  data bytea not null,
  name text,
  created_at timestamptz not null default now()
);
create table if not exists suggestions (
  id serial primary key,
  created_at timestamptz not null default now(),
  name text,
  phone text,
  area_id text,
  topic text,
  message text not null,
  status text not null default 'New'
);
create table if not exists announcements (
  id serial primary key,
  created_at timestamptz not null default now(),
  created_by text,
  kind text not null default 'News',
  title text not null,
  body text,
  event_date text,
  area_id text,
  photo text,
  published boolean not null default true
);
create table if not exists subscribers (
  phone text primary key,
  area_id text,
  subscribed boolean not null default true,
  changed_at timestamptz not null default now()
);
create table if not exists broadcasts (
  id serial primary key,
  announcement_id int,
  created_at timestamptz not null default now(),
  created_by text,
  audience text,
  sent int not null default 0,
  failed int not null default 0
);
create table if not exists otp_codes (
  phone text primary key,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts int not null default 0,
  window_start timestamptz not null default now(),
  sends int not null default 1
);`;

export function istDayMonth(d = new Date()) {
  const ist = new Date(d.getTime() + 330 * 60 * 1000);
  return String(ist.getUTCDate()).padStart(2, "0") + String(ist.getUTCMonth() + 1).padStart(2, "0");
}

const hash = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");
const historyEntry = (by, what, extra = {}) => ({ at: new Date().toISOString(), by, what, ...extra });
const URGENCY_ORDER = { Critical: 0, High: 1, Medium: 2, Low: 3 };
const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_MAX_SENDS_PER_HOUR = 5;
const OTP_MAX_ATTEMPTS = 5;

function pgStore(url) {
  // SSL: "prefer" works with Neon, Supabase and Render. Set DATABASE_SSL=disable or =require to force.
  const mode = process.env.DATABASE_SSL;
  const ssl = mode === "disable" ? false : mode || (/localhost|127\.0\.0\.1/.test(url) ? false : "prefer");
  const sql = postgres(url, { ssl, max: 5, onnotice: () => {} });
  let ready;
  const init = () => (ready ??= sql.unsafe(SCHEMA));
  return {
    kind: "postgres",
    async markSeen(messageId) {
      await init();
      const r = await sql`insert into wa_seen (message_id) values (${messageId}) on conflict do nothing returning message_id`;
      return r.length === 1;
    },
    async getSession(phone) {
      await init();
      const [s] = await sql`select * from wa_sessions where phone = ${phone}`;
      return s || { phone, state: null, area_id: null };
    },
    async saveSession(phone, { state = null, area_id = null }) {
      await init();
      await sql`insert into wa_sessions (phone, state, area_id, last_inbound_at, updated_at)
        values (${phone}, ${state}, ${area_id}, now(), now())
        on conflict (phone) do update set state = excluded.state, area_id = excluded.area_id,
          last_inbound_at = now(), updated_at = now()`;
    },
    async upsertCitizen(phone, name) {
      await init();
      await sql`insert into citizens (phone, name) values (${phone}, ${name || null})
        on conflict (phone) do update set name = coalesce(excluded.name, citizens.name), last_seen = now()`;
    },
    async listCitizens({ q } = {}) {
      await init();
      const like = q ? `%${q}%` : null;
      return sql`select c.phone, c.name, c.created_at, c.last_seen,
          count(k.id)::int as cases,
          (count(k.id) filter (where k.status not in ('Resolved','Closed')))::int as open_cases,
          max(k.created_at) as last_case_at
        from citizens c left join cases k on k.phone = c.phone
        where (${like}::text is null or c.phone ilike ${like} or c.name ilike ${like})
        group by c.phone order by max(k.created_at) desc nulls last limit 500`;
    },
    async createCase(c) {
      await init();
      const prefix = `JH-${istDayMonth()}-`;
      for (let attempt = 0; attempt < 5; attempt++) {
        const [{ n }] = await sql`select count(*)::int as n from cases where id like ${prefix + "%"}`;
        const id = prefix + String(n + 1 + attempt).padStart(4, "0");
        const history = [historyEntry("bot", `Created from ${c.channel} as ${c.urgency} (${c.triage_reason})`)];
        const r = await sql`insert into cases (id, phone, name, area_id, police_station, channel, message, media_id,
            media_type, urgency, category, triage_reason, history)
          values (${id}, ${c.phone}, ${c.name || null}, ${c.area_id || null}, ${c.police_station || null},
            ${c.channel || "whatsapp"}, ${c.message || null}, ${c.media_id || null}, ${c.media_type || null},
            ${c.urgency}, ${c.category || null}, ${c.triage_reason || null}, ${sql.json(history)})
          on conflict (id) do nothing returning *`;
        if (r.length) return r[0];
      }
      throw new Error("Could not allocate a case id");
    },
    async listCases({ status, urgency, q, phone, limit = 300 } = {}) {
      await init();
      const like = q ? `%${q}%` : null;
      return sql`select * from cases
        where (${status || null}::text is null or status = ${status || null})
          and (${urgency || null}::text is null or urgency = ${urgency || null})
          and (${phone || null}::text is null or phone = ${phone || null})
          and (${like}::text is null or id ilike ${like} or phone ilike ${like} or name ilike ${like}
               or message ilike ${like} or police_station ilike ${like})
        order by case urgency when 'Critical' then 0 when 'High' then 1 when 'Medium' then 2 else 3 end,
          created_at desc
        limit ${limit}`;
    },
    async getCase(id) {
      await init();
      const [c] = await sql`select * from cases where id = ${id}`;
      return c || null;
    },
    async updateCase(id, fields, entry) {
      await init();
      const { status = null, urgency = null, assigned_to = null, forwarded = false } = fields;
      await sql`update cases set
          status = coalesce(${status}, status),
          urgency = coalesce(${urgency}, urgency),
          assigned_to = coalesce(${assigned_to}, assigned_to),
          forwarded_at = case when ${forwarded} then now() else forwarded_at end,
          history = history || ${sql.json([entry])}::jsonb,
          updated_at = now()
        where id = ${id}`;
    },
    async lastInbound(phone) {
      await init();
      const [s] = await sql`select last_inbound_at from wa_sessions where phone = ${phone}`;
      return s?.last_inbound_at || null;
    },

    async getContent(key) {
      await init();
      const [r] = await sql`select value from site_content where key = ${key}`;
      return r?.value ?? null;
    },
    async setContent(key, value, by) {
      await init();
      await sql`insert into site_content (key, value, updated_at, updated_by) values (${key}, ${sql.json(value)}, now(), ${by || null})
        on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = excluded.updated_by`;
    },
    async saveImage(mime, data, name) {
      await init();
      const id = crypto.randomBytes(8).toString("hex");
      await sql`insert into images (id, mime, data, name) values (${id}, ${mime}, ${data}, ${name || null})`;
      return id;
    },
    async getImage(id) {
      await init();
      const [r] = await sql`select mime, data from images where id = ${id}`;
      return r || null;
    },
    async listImages() {
      await init();
      return sql`select id, mime, name, created_at, length(data)::int as size from images order by created_at desc`;
    },
    async deleteImage(id) {
      await init();
      await sql`delete from images where id = ${id}`;
    },
    async addSuggestion(x) {
      await init();
      const [r] = await sql`insert into suggestions (name, phone, area_id, topic, message)
        values (${x.name || null}, ${x.phone || null}, ${x.area_id || null}, ${x.topic || null}, ${x.message}) returning id`;
      return r.id;
    },
    async listSuggestions() {
      await init();
      return sql`select * from suggestions order by created_at desc limit 500`;
    },
    async setSuggestionStatus(id, status) {
      await init();
      await sql`update suggestions set status = ${status} where id = ${id}`;
    },
    async addAnnouncement(a) {
      await init();
      const [r] = await sql`insert into announcements (created_by, kind, title, body, event_date, area_id, photo)
        values (${a.created_by || null}, ${a.kind}, ${a.title}, ${a.body || null}, ${a.event_date || null}, ${a.area_id || null}, ${a.photo || null})
        returning *`;
      return r;
    },
    async listAnnouncements({ limit = 100 } = {}) {
      await init();
      return sql`select a.*, (select coalesce(sum(sent), 0)::int from broadcasts b where b.announcement_id = a.id) as sent_count
        from announcements a where published order by created_at desc limit ${limit}`;
    },
    async getAnnouncement(id) {
      await init();
      const [r] = await sql`select * from announcements where id = ${id}`;
      return r || null;
    },
    async deleteAnnouncement(id) {
      await init();
      await sql`update announcements set published = false where id = ${id}`;
    },
    async setSubscriber(phone, subscribed, area_id) {
      await init();
      await sql`insert into subscribers (phone, area_id, subscribed, changed_at) values (${phone}, ${area_id || null}, ${subscribed}, now())
        on conflict (phone) do update set subscribed = excluded.subscribed, changed_at = now(),
          area_id = coalesce(excluded.area_id, subscribers.area_id)`;
    },
    async listSubscribers({ area_id } = {}) {
      await init();
      return sql`select phone, area_id from subscribers where subscribed
        and (${area_id || null}::text is null or area_id = ${area_id || null} or area_id is null)`;
    },
    async countSubscribers() {
      await init();
      const [r] = await sql`select count(*) filter (where subscribed)::int as n from subscribers`;
      return r.n;
    },
    async logBroadcast(b) {
      await init();
      await sql`insert into broadcasts (announcement_id, created_by, audience, sent, failed)
        values (${b.announcement_id}, ${b.created_by || null}, ${b.audience || null}, ${b.sent}, ${b.failed})`;
    },
    async listBroadcasts() {
      await init();
      return sql`select b.*, a.title from broadcasts b left join announcements a on a.id = b.announcement_id order by b.created_at desc limit 50`;
    },
    /** Returns a new code, or null if too many codes were sent this hour. */
    async createOtp(phone) {
      await init();
      const [row] = await sql`select * from otp_codes where phone = ${phone}`;
      const inWindow = Boolean(row) && Date.now() - new Date(row.window_start).getTime() < 3600_000;
      if (inWindow && row.sends >= OTP_MAX_SENDS_PER_HOUR) return null;
      const code = String(crypto.randomInt(100000, 1000000));
      const expires = new Date(Date.now() + OTP_TTL_MS);
      await sql`insert into otp_codes (phone, code_hash, expires_at, attempts, window_start, sends)
        values (${phone}, ${hash(phone + code)}, ${expires}, 0, now(), 1)
        on conflict (phone) do update set code_hash = excluded.code_hash, expires_at = excluded.expires_at,
          attempts = 0,
          window_start = case when ${inWindow} then otp_codes.window_start else now() end,
          sends = case when ${inWindow} then otp_codes.sends + 1 else 1 end`;
      return code;
    },
    async checkOtp(phone, code) {
      await init();
      const [row] = await sql`update otp_codes set attempts = attempts + 1 where phone = ${phone} returning *`;
      if (!row || row.attempts > OTP_MAX_ATTEMPTS || new Date(row.expires_at) < new Date()) return false;
      if (row.code_hash !== hash(phone + code)) return false;
      await sql`update otp_codes set expires_at = now() where phone = ${phone}`;
      return true;
    },
  };
}

function memoryStore() {
  const cases = new Map();
  const sessions = new Map();
  const citizens = new Map();
  const otps = new Map();
  const content = new Map();
  const images = new Map();
  const suggestions = [];
  const announcements = [];
  const subscribers = new Map();
  const broadcasts = [];
  const seen = new Set();
  const open = (c) => !["Resolved", "Closed"].includes(c.status);
  return {
    kind: "memory",
    async markSeen(id) {
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    },
    async getSession(phone) {
      return sessions.get(phone) || { phone, state: null, area_id: null };
    },
    async saveSession(phone, s) {
      sessions.set(phone, { phone, state: s.state ?? null, area_id: s.area_id ?? null, last_inbound_at: new Date() });
    },
    async upsertCitizen(phone, name) {
      const c = citizens.get(phone) || { phone, created_at: new Date() };
      citizens.set(phone, { ...c, name: name || c.name || null, last_seen: new Date() });
    },
    async listCitizens({ q } = {}) {
      const ql = (q || "").toLowerCase();
      return [...citizens.values()]
        .filter((c) => !ql || c.phone.includes(ql) || (c.name || "").toLowerCase().includes(ql))
        .map((c) => {
          const mine = [...cases.values()].filter((k) => k.phone === c.phone);
          return { ...c, cases: mine.length, open_cases: mine.filter(open).length, last_case_at: mine.at(-1)?.created_at || null };
        });
    },
    async createCase(c) {
      const prefix = `JH-${istDayMonth()}-`;
      const n = [...cases.keys()].filter((k) => k.startsWith(prefix)).length;
      const id = prefix + String(n + 1).padStart(4, "0");
      const row = {
        police_station: null, forwarded_at: null, assigned_to: null, ...c, id, status: "New",
        created_at: new Date(), updated_at: new Date(),
        history: [historyEntry("bot", `Created from ${c.channel} as ${c.urgency} (${c.triage_reason})`)],
      };
      cases.set(id, row);
      return row;
    },
    async listCases({ status, urgency, q, phone } = {}) {
      const ql = (q || "").toLowerCase();
      return [...cases.values()]
        .filter((c) => (!status || c.status === status) && (!urgency || c.urgency === urgency) && (!phone || c.phone === phone))
        .filter((c) => !ql || [c.id, c.phone, c.name, c.message, c.police_station].some((v) => (v || "").toLowerCase().includes(ql)))
        .sort((a, b) => URGENCY_ORDER[a.urgency] - URGENCY_ORDER[b.urgency] || b.created_at - a.created_at);
    },
    async getCase(id) {
      return cases.get(id) || null;
    },
    async updateCase(id, fields, entry) {
      const c = cases.get(id);
      if (!c) return;
      for (const k of ["status", "urgency", "assigned_to"]) if (fields[k]) c[k] = fields[k];
      if (fields.forwarded) c.forwarded_at = new Date();
      c.history.push(entry);
      c.updated_at = new Date();
    },
    async lastInbound(phone) {
      return sessions.get(phone)?.last_inbound_at || null;
    },

    async getContent(key) {
      return content.get(key) ?? null;
    },
    async setContent(key, value) {
      content.set(key, value);
    },
    async saveImage(mime, data, name) {
      const id = crypto.randomBytes(8).toString("hex");
      images.set(id, { id, mime, data, name, created_at: new Date(), size: data.length });
      return id;
    },
    async getImage(id) {
      return images.get(id) || null;
    },
    async listImages() {
      return [...images.values()].reverse();
    },
    async deleteImage(id) {
      images.delete(id);
    },
    async addSuggestion(x) {
      const id = suggestions.length + 1;
      suggestions.unshift({ ...x, id, status: "New", created_at: new Date() });
      return id;
    },
    async listSuggestions() {
      return suggestions;
    },
    async setSuggestionStatus(id, status) {
      const x = suggestions.find((s) => s.id === Number(id));
      if (x) x.status = status;
    },
    async addAnnouncement(a) {
      const r = { ...a, id: announcements.length + 1, created_at: new Date(), published: true };
      announcements.unshift(r);
      return r;
    },
    async listAnnouncements({ limit = 100 } = {}) {
      return announcements.filter((a) => a.published).slice(0, limit).map((a) => ({
        ...a, sent_count: broadcasts.filter((b) => b.announcement_id === a.id).reduce((n, b) => n + b.sent, 0),
      }));
    },
    async getAnnouncement(id) {
      return announcements.find((a) => a.id === Number(id)) || null;
    },
    async deleteAnnouncement(id) {
      const a = announcements.find((x) => x.id === Number(id));
      if (a) a.published = false;
    },
    async setSubscriber(phone, subscribed, area_id) {
      const old = subscribers.get(phone);
      subscribers.set(phone, { phone, subscribed, area_id: area_id || old?.area_id || null });
    },
    async listSubscribers({ area_id } = {}) {
      return [...subscribers.values()].filter((s) => s.subscribed && (!area_id || !s.area_id || s.area_id === area_id));
    },
    async countSubscribers() {
      return [...subscribers.values()].filter((s) => s.subscribed).length;
    },
    async logBroadcast(b) {
      broadcasts.unshift({ ...b, id: broadcasts.length + 1, created_at: new Date() });
    },
    async listBroadcasts() {
      return broadcasts.map((b) => ({ ...b, title: announcements.find((a) => a.id === b.announcement_id)?.title }));
    },
    async createOtp(phone) {
      const row = otps.get(phone);
      const inWindow = Boolean(row) && Date.now() - row.window_start < 3600_000;
      if (inWindow && row.sends >= OTP_MAX_SENDS_PER_HOUR) return null;
      const code = String(crypto.randomInt(100000, 1000000));
      otps.set(phone, {
        code_hash: hash(phone + code), expires_at: Date.now() + OTP_TTL_MS, attempts: 0,
        window_start: inWindow ? row.window_start : Date.now(), sends: inWindow ? row.sends + 1 : 1,
      });
      return code;
    },
    async checkOtp(phone, code) {
      const row = otps.get(phone);
      if (!row) return false;
      row.attempts++;
      if (row.attempts > OTP_MAX_ATTEMPTS || row.expires_at < Date.now() || row.code_hash !== hash(phone + code)) return false;
      row.expires_at = 0;
      return true;
    },
  };
}

let store;
export function getStore() {
  if (!store) {
    const url = process.env.DATABASE_URL;
    if (!url) console.warn("DATABASE_URL is not set: using in-memory storage (data is lost on restart).");
    store = url ? pgStore(url) : memoryStore();
  }
  return store;
}

export { memoryStore, historyEntry };
