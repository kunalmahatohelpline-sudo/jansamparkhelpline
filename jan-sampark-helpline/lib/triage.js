// Keyword-based urgency sorting. A person on the desk always reviews it.
// Rule: the bot can only raise urgency, never lower it; only staff can lower it.

export const URGENCY = ["Critical", "High", "Medium", "Low"];

// Response targets shown on the desk.
export const TARGET = { Critical: "15 min", High: "24 h", Medium: "3 days", Low: "7 days" };

const RULES = [
  {
    urgency: "Critical",
    category: "Emergency",
    words: [
      "emergency", "accident", "fire", "murder", "rape", "assault", "attack", "kidnap", "abduct",
      "missing child", "dying", "unconscious", "bleeding", "suicide", "kill myself", "flood",
      "drowning", "snake", "elephant", "mob", "riot", "gun", "knife", "life in danger",
      "दुर्घटना", "हादसा", "आग", "हत्या", "बलात्कार", "रेप", "हमला", "अपहरण", "लापता",
      "बेहोश", "खून", "आत्महत्या", "बाढ़", "डूब", "सांप", "हाथी", "जान का खतरा", "बचाओ", "मदद करो",
      // Hindi typed in English letters
      "aag", "durghatna", "hadsa", "hatya", "khoon", "khun", "behosh", "atmahatya", "bachao", "bachaao",
      "maar rahe", "maar raha", "mar rahe", "maar diya", "maar dala", "chaku", "chaaku", "churi", "goli", "pistol", "talwar",
      "jaldi madad", "madad karo", "help me", "jaan se", "jeena nahi", "jina nahi", "marna chahta", "marna chahti", "mar jaunga",
      "mar jaungi", "khudkushi", "zeher", "jahar kha", "end my life", "want to die",
      "मार रहे", "मार डाला", "चाकू", "गोली", "जीना नहीं", "मरना चाहत", "खुदकुशी", "ज़हर", "जहर",
      "apharan", "laapata", "lapata", "gayab", "baadh", "badh", "doob", "saanp", "sanp", "hathi", "jaan ka khatra",
    ],
  },
  {
    urgency: "High",
    category: "Safety / Health",
    words: [
      "threat", "harass", "domestic violence", "beating", "fight", "sick", "ill", "hospital",
      "treatment", "doctor", "medicine", "pregnant", "delivery", "ambulance", "no water",
      "no electricity", "ration", "food", "hungry", "police not",
      "धमकी", "छेड़छाड़", "मारपीट", "बीमार", "इलाज", "अस्पताल", "डॉक्टर", "दवा", "गर्भवती",
      "प्रसव", "पानी नहीं", "बिजली नहीं", "राशन", "भूख",
      "theft", "stolen", "robbery", "loot", "fraud", "chori", "thagi", "चोरी", "लूट", "ठगी", "धोखा",
      "dhamki", "chhedkhani", "chedkhani", "maarpeet", "marpit", "maar peet", "beemar", "bimar", "ilaj", "ilaaj",
      "aspatal", "dawa", "dawai", "garbhvati", "pani nahi", "paani nahi", "pani nhi", "bijli nahi", "bijli nhi",
      "bijali nahi", "bhookh", "bhukh",
    ],
  },
  {
    urgency: "Medium",
    category: "Public service",
    words: [
      "pension", "road", "certificate", "scholarship", "land", "drain", "streetlight", "school",
      "job", "salary", "bribe", "aadhaar", "awas", "house",
      "पेंशन", "सड़क", "प्रमाण पत्र", "छात्रवृत्ति", "जमीन", "नाली", "स्कूल", "नौकरी", "रिश्वत",
      "आधार", "आवास", "मकान",
      "sadak", "naali", "nali", "zameen", "jameen", "jamin", "naukri", "rishwat", "praman patra", "chhatravritti",
    ],
  },
];

export function triage(text) {
  const t = String(text || "").toLowerCase();
  // English words match at word starts ("ill" must not match "village"); Hindi matches anywhere.
  // Short English words must match whole ("gun" not "begun").
  const has = (w) =>
    /^[a-z ]+$/.test(w)
      ? new RegExp(w.length < 5 ? `\\b${w}(s|ed|ing)?\\b` : `\\b${w}`).test(t)
      : t.includes(w);
  for (const rule of RULES) {
    const hit = rule.words.find(has);
    if (hit) return { urgency: rule.urgency, category: rule.category, reason: `keyword: ${hit}` };
  }
  // Unknown messages go to Medium so that a person looks at them within 3 days.
  return { urgency: "Medium", category: "General", reason: "no keyword matched" };
}

export const isSelfHarm = (text) =>
  /suicide|kill myself|end my life|want to die|atmahatya|khudkushi|jee?na nahi|jina nhi|marna chaht|mar jaung|zeher|jahar kha|sab khatam kar|आत्महत्या|खुदकुशी|जीना नहीं|मरना चाहत|मर जाऊं|ज़हर|जहर खा|सब खत्म कर/i.test(String(text || ""));

export const STATUSES = ["New", "In progress", "Waiting on citizen", "Resolved", "Closed"];
