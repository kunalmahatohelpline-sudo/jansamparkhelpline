// Welfare schemes (data/schemes.json) for the website and the bot.
import data from "../data/schemes.json" with { type: "json" };

export const SCHEMES = data.schemes;
export const SCHEMES_CHECKED = data.lastChecked;
export const SCHEMES_GENERAL = data.general;
export const SCHEME_CATEGORIES = [...new Set(SCHEMES.map((s) => s.category))];

const low = (s) => String(s || "").toLowerCase();

export function searchSchemes({ q, level, category } = {}) {
  const t = low(q).trim();
  return SCHEMES.filter(
    (s) =>
      (!level || s.level === level) &&
      (!category || s.category === category) &&
      (!t || [s.en, s.hi, s.category, s.benefit_en, s.who_en, ...s.keywords].some((v) => low(v).includes(t)))
  );
}

/** A scheme named in a message, by its keywords. */
export function findScheme(text) {
  const t = ` ${low(text).replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")} `;
  return SCHEMES.find((s) => s.keywords.some((k) => t.includes(` ${low(k)}`))) || null;
}

export function schemeText(s, site) {
  return [
    `📘 *${s.hi}*`,
    `*${s.en}* (${s.level === "Central" ? "केंद्र सरकार / Central" : "झारखंड सरकार / Jharkhand"})`,
    "",
    `💰 ${s.benefit_hi}`,
    `${s.benefit_en}`,
    "",
    `👤 कौन / Who: ${s.who_hi}`,
    "",
    `📝 कैसे / How: ${s.apply_hi}`,
    s.helpline ? `\n☎️ Helpline: ${s.helpline}${s.helpline_note ? ` (${s.helpline_note})` : ""}` : "",
    `🔗 ${s.link}`,
    "",
    `⚠️ ${SCHEMES_GENERAL.hi}`,
    site ? `\nसभी योजनाएं / All schemes: ${site}/schemes` : "",
  ].filter((l) => l !== "").join("\n");
}

export function schemeListText(site) {
  const lines = ["📘 *सरकारी योजनाएं / Government schemes*", "", "योजना का नाम लिखें (जैसे \"pension\", \"awas\", \"ayushman\") / Type a scheme name:", ""];
  for (const s of SCHEMES) lines.push(`• ${s.hi} (${s.level === "Central" ? "केंद्र" : "झारखंड"})`);
  if (site) lines.push("", `पूरी जानकारी / Full details: ${site}/schemes`);
  return lines.join("\n");
}
