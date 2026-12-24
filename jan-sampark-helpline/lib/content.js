// Editable page content. Defaults live here; the admin panel saves changes in the database.
import { getStore } from "./store.js";

export const DEFAULTS = {
  site: {
    title_hi: "जन संपर्क हेल्पलाइन",
    title_en: "Jan Sampark Helpline",
    tagline_hi: "पूर्वी सिंहभूम के हर नागरिक की मदद, एक संदेश पर",
    tagline_en: "Help for every citizen of East Singhbhum, one message away",
    hero_photo: "",
    footer_note:
      "Public helpline run by the office of MP Bidyut Baran Mahato, sponsored by Kunal Mahato. Not an official Government of India or Government of Jharkhand website.",
  },
  mp: {
    name_hi: "श्री बिद्युत बरण महतो",
    name_en: "Shri Bidyut Baran Mahato",
    role_hi: "सांसद, जमशेदपुर लोकसभा",
    role_en: "Member of Parliament, Jamshedpur Lok Sabha",
    photo: "",
    intro:
      "Bidyut Baran Mahato has represented Jamshedpur in the Lok Sabha since 2014, winning in 2014, 2019 and 2024. Before that he was MLA for Baharagora in the Jharkhand Legislative Assembly and chaired its Committee on Public Undertakings (2012 to 2014).",
    body:
      "Born on 15 February 1963 in Krishnapur, Jharkhand, he studied at Tata College, Chaibasa, and lists agriculture as his occupation.\n\nIn the 18th Lok Sabha he serves on the Committee on Coal, Mines and Steel and the Committee on Welfare of Other Backward Classes.",
    facts: [
      { label: "Terms as MP", value: "3 (2014, 2019, 2024)" },
      { label: "Attendance, 18th Lok Sabha", value: "99%" },
      { label: "Questions asked", value: "312" },
      { label: "Debates", value: "43" },
    ],
    facts_source: "Lok Sabha record via PRS Legislative Research (prsindia.org), checked 24 Dec 2026.",
  },
  sponsor: {
    name_hi: "श्री कुणाल महतो",
    name_en: "Shri Kunal Mahato",
    role_hi: "इस हेल्पलाइन के प्रायोजक",
    role_en: "Sponsor of this helpline",
    photo: "",
    intro: "",
    body: "",
  },
  work: { items: [] },
  social: { facebook: "", instagram: "", x: "", youtube: "", whatsapp_channel: "", website: "" },
};

export async function getContent(key) {
  let saved = null;
  try {
    saved = await getStore().getContent(key);
  } catch (e) {
    console.error("content load failed", e);
  }
  return { ...DEFAULTS[key], ...(saved || {}) };
}

export const paragraphs = (text) =>
  String(text || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export const img = (id) => (id ? `/img/${encodeURIComponent(id)}` : "");

export const SOCIAL = [
  ["facebook", "Facebook", "f"],
  ["instagram", "Instagram", "◎"],
  ["x", "X (Twitter)", "𝕏"],
  ["youtube", "YouTube", "▶"],
  ["whatsapp_channel", "WhatsApp Channel", "✆"],
  ["website", "Website", "🌐"],
];

/** Only http(s) links are shown, so a typo or script link can never be rendered. */
export const safeUrl = (u) => (/^https:\/\/[^\s"'<>]+$/i.test(String(u || "").trim()) ? String(u).trim() : "");
