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
    footer:
      "Jan Sampark Helpline is an initiative of Kunal Mahato for the people of East Singhbhum. Not an official Government of India or Government of Jharkhand website.",
  },
  // The person the helpline is about. Facts below come from Kunal Mahato's team (29 Dec 2026); do not add others without them.
  kunal: {
    name_hi: "कुणाल महतो",
    name_en: "Kunal Mahato",
    role_hi: "समाजसेवी · युवा नेता · उद्यमी",
    role_en: "Social activist · Youth leader · Entrepreneur",
    motto_hi: "मेरे लिए राजनीति सिर्फ सेवा है।",
    motto_en: "For me, politics is only service.",
    tagline_hi: "नई पीढ़ी, AI से जुड़ती हुई",
    tagline_en: "Next generation, connecting through AI",
    photo: "",
    intro:
      "कुणाल महतो तकनीक और AI के ज़रिए पूर्वी सिंहभूम के हर नागरिक को सही मदद से जोड़ना चाहते हैं।\nKunal Mahato wants to use technology and AI to connect every citizen of East Singhbhum with the right help.",
    body:
      "कुणाल ने लोयोला स्कूल, जमशेदपुर से पढ़ाई की और KIIT, भुवनेश्वर से मैकेनिकल इंजीनियरिंग में बी.टेक किया।\nKunal studied at Loyola School, Jamshedpur, and earned a B.Tech in Mechanical Engineering from KIIT, Bhubaneswar.\n\nखेल उनके जीवन का अहम हिस्सा है। उन्हें खेलना पसंद है और वे हर खिलाड़ी को आगे बढ़ाने और उसकी मदद करने में लगे रहते हैं।\nSport is a big part of his life. He loves to play, and works to promote and support every athlete.\n\nजन संपर्क हेल्पलाइन उनकी पहल है: WhatsApp और इस वेबसाइट से कोई भी नागरिक अपने क्षेत्र के ज़रूरी नंबर पा सकता है, शिकायत दर्ज कर सकता है और सरकारी योजनाओं की जानकारी ले सकता है।\nJan Sampark Helpline is his initiative: through WhatsApp and this website, any citizen can find the right numbers for their area, file a complaint and learn about government schemes.",
    facts: [
      { label: "School", value: "Loyola School, Jamshedpur" },
      { label: "College", value: "KIIT, Bhubaneswar" },
      { label: "Degree", value: "B.Tech, Mechanical" },
      { label: "Passion", value: "Sports and athletes" },
    ],
    pillars: [
      { icon: "🤝", title: "सेवा / Service", text: "हर नागरिक की मदद, एक संदेश पर। / Help for every citizen, one message away." },
      { icon: "🤖", title: "तकनीक और AI / Technology and AI", text: "WhatsApp और AI से सही जानकारी, सही व्यक्ति तक। / The right information to the right person, through WhatsApp and AI." },
      { icon: "🏅", title: "खेल / Sports", text: "हर खिलाड़ी को आगे बढ़ाना और उसकी मदद करना। / Promoting and supporting every athlete." },
      { icon: "🌱", title: "युवा / Youth", text: "नई पीढ़ी को साथ लेकर झारखंड का भविष्य। / Building Jharkhand's future with the next generation." },
    ],
    family_note: "Kunal is the son of Bidyut Baran Mahato, Member of Parliament for Jamshedpur.",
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
  initiatives: { items: [] },
  social: {
    facebook: "https://www.facebook.com/kunalkmahato1",
    instagram: "https://www.instagram.com/kunalkmahato",
    x: "https://x.com/kunalkmahato",
    youtube: "", whatsapp_channel: "", website: "",
  },
};

export async function getContent(key) {
  let saved = null;
  try {
    saved = await getStore().getContent(key);
  } catch (e) {
    console.error("content load failed", e);
  }
  // Social links saved blank before the defaults existed would hide Kunal's pages; keep the default then.
  const kept = Object.fromEntries(Object.entries(saved || {}).filter(([, v]) => !(key === "social" && v === "")));
  return { ...DEFAULTS[key], ...kept };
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
