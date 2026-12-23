// Area-wise contact directory and the WhatsApp text built from it.
import directory from "../data/directory.json" with { type: "json" };

// Numbers that are not a valid 10-digit mobile, STD landline or short code are never shown to the public
// (e.g. an entry copied with a missing digit). Fix them in data/directory.json.
const VALID = /^(\d{10}|0\d{3}-\d{7}|\d{3,5})$/;
const ok = (x) => VALID.test(x.phone);
export const AREAS = directory.areas.map((a) => ({
  ...a, police: a.police.filter(ok), offices: a.offices.filter(ok), health: a.health.filter(ok),
}));
export const STATEWIDE = directory.statewide;
export const LAST_CHECKED = directory.lastChecked;

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

export function areaByNumber(n) {
  const i = Number(n);
  return Number.isInteger(i) && i >= 1 && i <= AREAS.length ? AREAS[i - 1] : null;
}

export function areaById(id) {
  return AREAS.find((a) => a.id === id) || null;
}

/** Finds an area (and a specific police station, if named) in free text. */
export function findArea(text) {
  const t = ` ${norm(text)} `;
  if (!t.trim()) return null;
  for (const area of AREAS) {
    for (const alias of area.aliases) {
      if (t.includes(` ${norm(alias)} `)) {
        const station = area.police.find((p) => norm(p.name).startsWith(norm(alias)));
        return { area, station: station || null };
      }
    }
  }
  return null;
}

export function areaMenu() {
  return AREAS.map((a, i) => `${i + 1}. ${a.hi} / ${a.en}`).join("\n");
}

const line = (label, phone) => `• ${label}: ${phone}`;

/** The police station a complaint should go to: the one named in the text, else the area's main station. */
export function stationFor(text, areaId) {
  const found = findArea(text);
  if (found?.station) return found.station;
  const area = found?.area || (areaId && areaById(areaId));
  return area?.police[0] || null;
}

export function stationByName(name) {
  for (const a of AREAS) for (const p of a.police) if (p.name === name) return { ...p, area: a };
  return null;
}

/** Only one kind of contact (police, health or offices) for an area. */
export function areaSectionText(area, kind, station) {
  const title = { police: "👮 *पुलिस / Police*", health: "🏥 *स्वास्थ्य / Health*", offices: "🏛️ *कार्यालय / Offices*" }[kind];
  const rows =
    kind === "police"
      ? (station ? [station, ...area.police.filter((p) => p !== station)] : area.police).map((p) => line(p.name, p.phone))
      : area[kind].map((x) => line(x.role, x.phone));
  const extra =
    kind === "health" ? ["• Ambulance: 108", "• MGM Hospital Superintendent: 9431340596", "• Sadar Hospital Dy. Superintendent: 9431362705"] : [];
  return [`📍 *${area.hi} / ${area.en}*`, "", title, ...rows, ...extra, "", "🚨 Emergency: 112"].join("\n");
}

export function areaContactsText(area, station) {
  const parts = [`📍 *${area.hi} / ${area.en}*`];
  if (station) parts.push(`\n⭐ Nearest police: ${station.name}: ${station.phone}`);
  parts.push("\n🚨 आपातकाल / Emergency: 112  |  🚑 Ambulance: 108");
  if (area.police.length) {
    parts.push("\n👮 *पुलिस / Police*");
    parts.push(...area.police.map((p) => line(p.name, p.phone)));
  }
  if (area.health.length) {
    parts.push("\n🏥 *स्वास्थ्य / Health*");
    parts.push(...area.health.map((h) => line(h.role, h.phone)));
  }
  if (area.offices.length) {
    parts.push("\n🏛️ *कार्यालय / Offices*");
    parts.push(...area.offices.map((o) => line(o.role, o.phone)));
  }
  parts.push("\n👩 Women 181 | 👧 Child 1098 | 💻 Cyber fraud 1930");
  return parts.join("\n");
}

export function statewideText() {
  return [
    "☎️ *ज़रूरी हेल्पलाइन / Important helplines*",
    "",
    ...STATEWIDE.map((h) => line(`${h.hi} / ${h.en}`, h.phone)),
  ].join("\n");
}
