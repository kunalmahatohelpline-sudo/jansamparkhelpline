// The WhatsApp conversation. Pure logic: takes one incoming message, returns the replies.
import {
  areaByNumber, areaById, findArea, areaMenu, areaContactsText, areaSectionText, statewideText, stationFor, AREAS,
} from "./directory.js";
import { triage, isSelfHarm } from "./triage.js";
import { historyEntry } from "./store.js";
import { findScheme, schemeText, schemeListText } from "./schemes.js";

const CASE_ID = /JH-\d{4}-\d{4}/i;

const NAME = () => process.env.HELPLINE_NAME || "जन संपर्क हेल्पलाइन / Jan Sampark Helpline";
const SITE = () => (process.env.PUBLIC_URL || "").replace(/\/$/, "");

const GREETING = /^(hi|hii+|hello|helo|hey|namaste|namaskar|start|menu|help|0|नमस्ते|नमस्कार|प्रणाम|मेनू|हेलो|हाय)$/i;
const REPORT = /^(r|report|complaint|shikayat|शिकायत|समस्या)$/i;
const JOIN = /^(join|subscribe|updates|alerts|जुड़ें|जुड़े|अपडेट|सूचना)$/i;
const LEAVE = /^(stop|unsubscribe|band|बंद|रोकें)$/i;
const HELPLINES = /^(h|helpline|helplines|numbers|हेल्पलाइन|नंबर)$/i;
const SCHEMES_CMD = /^(s|scheme|schemes|yojana|yojna|yojanaye|sarkari yojana|योजना|योजनाएं|सरकारी योजना)$/i;
// Words that mean "tell me about it", versus words that mean "I have a problem with it".
const INFO_WORDS = /(yojana|yojna|scheme|kaise|kya hai|apply|aavedan|avedan|form|eligib|patrata|jankari|details|योजना|कैसे|क्या है|आवेदन|पात्रता|जानकारी)/i;
const PROBLEM_WORDS = /(nahi|nhi|not|problem|band|ruk|delay|rishwat|bribe|नहीं|बंद|रुका|रिश्वत|परेशान)/i;

// "Simple requests": someone asking for a number, not reporting a problem.
const ASKS_NUMBER = /(number|\bno\.|contact|phone|mobile|nambar|sampark|नंबर|नम्बर|संपर्क|मोबाइल|फोन)/i;
const KIND_WORDS = {
  police: /(police|thana|thaana|\bps\b|daroga|पुलिस|थाना|दरोगा)/i,
  health: /(hospital|doctor|ambulance|aspatal|\bmo\b|moic|health|अस्पताल|डॉक्टर|एम्बुलेंस|स्वास्थ्य)/i,
  offices: /(\bbdo\b|\bco\b|block|office|anchal|prakhand|cdpo|anganwadi|प्रखंड|अंचल|ब्लॉक|कार्यालय|आंगनबाड़ी)/i,
};
function contactKind(text) {
  for (const [kind, re] of Object.entries(KIND_WORDS)) if (re.test(text)) return kind;
  return null;
}

export function welcomeText() {
  const lines = [
    `🙏 *${NAME()}*`,
    "पूर्वी सिंहभूम (East Singhbhum)",
    "कुणाल महतो की पहल / An initiative by Kunal Mahato",
    "",
    "🚨 जान का खतरा हो तो तुरंत *112* पर कॉल करें। एम्बुलेंस: *108*",
    "If life is in danger, call *112* now. Ambulance: *108*",
    "",
    "अपने क्षेत्र का नंबर भेजें / Send your area number:",
    areaMenu(),
    "",
    "या अपने थाना/मोहल्ले का नाम लिखें (जैसे Telco, Galudih)",
    "Or type your locality name (e.g. Telco, Galudih)",
    "आप पूछ भी सकते हैं: \"Potka thana number\" / You can also ask: \"Potka hospital number\"",
    "",
    "*R* = शिकायत / समस्या दर्ज करें / Report a problem or complaint",
    "*H* = सभी हेल्पलाइन / All helplines",
    "*S* = सरकारी योजनाएं / Government schemes",
    "*JOIN* = सूचना और अलर्ट पाएं / Get updates and alerts",
  ];
  if (SITE()) lines.push("", `🌐 ऑनलाइन शिकायत और स्थिति / File & track online: ${SITE()}/complaint`);
  return lines.join("\n");
}

const FOOTER = "\n\n*R* = शिकायत दर्ज करें / Report a problem\n*0* = मेनू / Menu";

const REPORT_PROMPT = [
  "📝 अपनी समस्या या शिकायत लिखें, या फोटो / वॉइस नोट भेजें। अपना गाँव/मोहल्ला और प्रखंड ज़रूर बताएं।",
  "Describe your problem or complaint, or send a photo / voice note. Please mention your village or locality and block.",
  "",
  "🚨 Emergency: 112",
].join("\n");

const ASK_AREA = (kind) =>
  [
    `किस क्षेत्र का ${kind === "police" ? "थाना" : kind === "health" ? "अस्पताल" : "कार्यालय"} नंबर चाहिए? क्षेत्र का नंबर भेजें:`,
    "Which area? Send the area number:",
    areaMenu(),
  ].join("\n");

function caseReply(row, station) {
  const lines = [
    `✅ आपकी शिकायत दर्ज हो गई है। केस नंबर: *${row.id}*`,
    `Your complaint is registered. Case number: *${row.id}*`,
    "",
    "हमारी टीम जल्द संपर्क करेगी। / Our team will contact you soon.",
  ];
  if (station) {
    lines.push(
      "",
      `👮 नज़दीकी थाना / Nearest police station: ${station.name}: *${station.phone}*`,
      "FIR के लिए थाने जाएं या 112 पर कॉल करें। / For an FIR, visit the police station or call 112."
    );
  }
  if (SITE()) lines.push("", `🌐 स्थिति देखें / Track: ${SITE()}/complaint`);
  if (row.urgency === "Critical") {
    lines.unshift(
      "🚨 *यह आपातकाल लगता है। अभी 112 पर कॉल करें। एम्बुलेंस 108।*",
      "*This looks like an emergency. Call 112 now. Ambulance 108.*",
      ""
    );
  }
  return lines.join("\n");
}

/** Creates a case from any channel. Used by the bot and the website. */
export async function createComplaint(store, { phone, name, text, areaId, channel, mediaId, mediaType, type, category }) {
  const found = findArea(text);
  const area_id = found?.area.id || areaId || null;
  const station = stationFor(text, area_id);
  const t = triage(text);
  await store.upsertCitizen(phone, name);
  const row = await store.createCase({
    phone,
    name,
    area_id,
    police_station: station?.name || null,
    channel,
    message: text || `[${type}]`,
    media_id: mediaId || null,
    media_type: mediaType || (mediaId ? type : null),
    urgency: t.urgency,
    category: category || t.category,
    triage_reason: t.reason,
  });
  return { row, station };
}

/**
 * @param {object} msg  { from, name, type: 'text'|'image'|'audio'|..., text, mediaId, mediaType }
 * @param {object} store  see lib/store.js
 * @returns {Promise<{replies: string[], caseRow?: object}>}
 */
export async function handleMessage(msg, store) {
  const session = await store.getSession(msg.from);
  const text = (msg.text || "").trim();
  const hasMedia = Boolean(msg.mediaId);
  const save = (state, area_id = session.area_id) => store.saveSession(msg.from, { state, area_id });

  const logCase = async () => {
    const { row, station } = await createComplaint(store, {
      phone: msg.from, name: msg.name, text, areaId: session.area_id, channel: "whatsapp",
      mediaId: msg.mediaId, mediaType: msg.mediaType, type: msg.type,
    });
    await save(null, row.area_id);
    const replies = [caseReply(row, station)];
    if (isSelfHarm(text)) replies.unshift("💙 आप अकेले नहीं हैं। अभी किसी से बात करें: Tele MANAS (मुफ़्त, 24x7) *14416*। जान का खतरा हो तो *112*।\nYou are not alone. Please talk to someone now: Tele MANAS (free, 24x7) *14416*. If your life is in danger, call *112*.");
    return { replies, caseRow: row };
  };

  const sendContacts = async (area, kind, station) => {
    await save(null, area.id);
    const body = kind ? areaSectionText(area, kind, station) : areaContactsText(area, station);
    return { replies: [body + FOOTER] };
  };

  // 0. A message with a case number: status check, or extra photo / details for that case.
  const caseId = text.match(CASE_ID)?.[0]?.toUpperCase();
  if (caseId) {
    const c = await store.getCase(caseId);
    if (!c || c.phone !== msg.from) {
      return { replies: [`केस ${caseId} आपके नंबर पर नहीं मिला। / Case ${caseId} was not found for your number.` + FOOTER] };
    }
    const extra = text.replace(CASE_ID, "").replace(/^\s*(status|स्थिति)\s*$/i, "").trim();
    if (hasMedia || extra.length > 3) {
      await store.updateCase(c.id, {}, historyEntry("citizen", `Added on WhatsApp: ${extra || `[${msg.type}]`}`, { media_id: msg.mediaId || null, media_type: msg.mediaType || null }));
      await save(null, c.area_id);
      return { replies: [`✅ केस ${c.id} में जोड़ दिया गया। / Added to case ${c.id}.`] };
    }
    const last = (c.history || []).filter((h) => h.public).at(-1);
    await save(null, c.area_id);
    return {
      replies: [
        [`📋 केस / Case *${c.id}*`, `स्थिति / Status: *${c.status}*`, last ? `\nताज़ा जानकारी / Latest update: ${last.text}` : ""].join("\n") + FOOTER,
      ],
    };
  }

  // 1. Waiting for a problem description: whatever arrives is the report.
  if (session.state === "awaiting_report") {
    if (GREETING.test(text)) {
      await save(null);
      return { replies: [welcomeText()] };
    }
    // Just a place name ("Jugsalai")? Note the area and wait for the actual problem.
    const placeOnly = !hasMedia && text.split(/\s+/).length <= 3 && triage(text).reason === "no keyword matched" && findArea(text);
    if (placeOnly) {
      await save("awaiting_report", placeOnly.area.id);
      return { replies: [`📍 ${placeOnly.area.hi} / ${placeOnly.area.en} नोट कर लिया। अब अपनी समस्या लिखें या फोटो भेजें।\nNoted ${placeOnly.area.en}. Now describe the problem or send a photo.`] };
    }
    return logCase();
  }

  // 2. Waiting for the area of a number request ("awaiting_area:police").
  if (session.state?.startsWith("awaiting_area:") && /^\d{1,2}$/.test(text) && text !== "0") {
    const area = areaByNumber(text);
    if (area) return sendContacts(area, session.state.split(":")[1] || null);
  }

  // 3. Commands.
  if (JOIN.test(text) && store.setSubscriber) {
    await store.setSubscriber(msg.from, true, session.area_id);
    await save(null);
    return { replies: ["✅ आप सूचनाओं से जुड़ गए हैं। ज़रूरी सूचना, कार्यक्रम और अलर्ट यहीं मिलेंगे। बंद करने के लिए STOP भेजें।\nYou will now get important updates, events and alerts here. Send STOP to stop."] };
  }
  if (LEAVE.test(text) && store.setSubscriber) {
    await store.setSubscriber(msg.from, false);
    await save(null);
    return { replies: ["आपको अब सूचनाएं नहीं भेजी जाएंगी। फिर से जुड़ने के लिए JOIN भेजें।\nYou will no longer get updates. Send JOIN to subscribe again."] };
  }
  if (REPORT.test(text)) {
    await save("awaiting_report");
    return { replies: [REPORT_PROMPT] };
  }
  if (HELPLINES.test(text)) {
    await save(null);
    return { replies: [statewideText() + FOOTER] };
  }
  if (SCHEMES_CMD.test(text)) {
    await save(null);
    return { replies: [schemeListText(SITE()) + FOOTER] };
  }
  if (/^\d{1,2}$/.test(text) && text !== "0") {
    const area = areaByNumber(text);
    if (area) return sendContacts(area, null);
    return { replies: [`कृपया 1 से ${AREAS.length} के बीच नंबर भेजें। / Please send a number from 1 to ${AREAS.length}.\n\n` + areaMenu()] };
  }
  if ((!text && !hasMedia) || GREETING.test(text)) {
    await save(null);
    return { replies: [welcomeText()] };
  }

  const t = triage(text);

  // 4. Photos, voice notes and emergencies are always reports.
  if (hasMedia || t.urgency === "Critical") return logCase();

  // 5a. Scheme questions: "ayushman card kaise banega", "pension yojana", "awas".
  const scheme = findScheme(text);
  if (scheme && !PROBLEM_WORDS.test(text) && (INFO_WORDS.test(text) || text.split(/\s+/).length <= 3)) {
    await save(null);
    return { replies: [schemeText(scheme, SITE()) + FOOTER] };
  }

  // 5. Simple requests: "Potka thana number", "hospital", "BDO ka number".
  //    Not when the message also names a problem ("phone chori ho gaya" is a complaint).
  const kind = contactKind(text);
  const keyword = t.reason.startsWith("keyword: ") ? t.reason.slice(9) : null;
  const namesProblem = keyword && !contactKind(keyword) && !/ambulance|doctor|hospital/.test(keyword);
  if (!namesProblem && text.length < 60 && (ASKS_NUMBER.test(text) || (kind && text.split(/\s+/).length <= 3))) {
    const found = findArea(text);
    const area = found?.area || (session.area_id && areaById(session.area_id));
    if (area) return sendContacts(area, kind, found?.station);
    await save(`awaiting_area:${kind || ""}`);
    return { replies: [ASK_AREA(kind)] };
  }

  // 6. Longer messages and messages with a problem word are reports.
  if (text.length >= 40 || t.reason !== "no keyword matched") return logCase();

  // 7. A short message naming a place: show that area's contacts.
  const found = findArea(text);
  if (found) return sendContacts(found.area, null, found.station);

  // 8. Anything else: show the menu, so nobody gets stuck.
  await save(null);
  const known = session.area_id ? areaById(session.area_id) : null;
  return {
    replies: [
      (known ? `आपका क्षेत्र / Your area: ${known.en}\n\n` : "") +
        "समझ नहीं पाए। / Sorry, I didn't understand.\n\n" +
        welcomeText(),
    ],
  };
}
