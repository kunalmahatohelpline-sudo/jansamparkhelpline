// Privacy notice: what the helpline collects, why, who sees it, and how to get it corrected or deleted.
export const metadata = { title: "Privacy · Jan Sampark Helpline" };

const CONTACT = () => process.env.PRIVACY_CONTACT || "";

export default function Privacy() {
  const contact = CONTACT();
  return (
    <main className="wrap prose">
      <h1>गोपनीयता सूचना / Privacy notice</h1>
      <p className="muted">Last updated: 24 December 2026</p>

      <h2>हम कौन हैं / Who we are</h2>
      <p>जन संपर्क हेल्पलाइन कुणाल महतो की पहल है और उनकी टीम इसे चलाती है। / Jan Sampark Helpline is an initiative of Kunal Mahato and is run by his team.</p>

      <h2>हम क्या जानकारी लेते हैं / What we collect</h2>
      <ul>
        <li>शिकायत या सुझाव: आपका नाम, फोन नंबर, क्षेत्र, आपकी लिखी बात और फोटो / वॉइस नोट। / Complaints and suggestions: your name, phone number, area, what you write, and any photo or voice note.</li>
        <li>WhatsApp पर: आपका नंबर, WhatsApp नाम और आपके संदेश। / On WhatsApp: your number, WhatsApp name and your messages.</li>
        <li>अगर आप JOIN भेजते हैं: सूचनाएं भेजने के लिए आपका नंबर। / If you send JOIN: your number, to send you updates.</li>
      </ul>

      <h2>क्यों / Why</h2>
      <p>केवल आपकी शिकायत पर काम करने, आपको जवाब देने, सही थाना या कार्यालय तक पहुंचाने, और (अगर आपने JOIN किया है) सूचनाएं भेजने के लिए। हम आपकी जानकारी किसी और काम के लिए इस्तेमाल नहीं करते और बेचते नहीं हैं। / Only to act on your complaint, reply to you, pass it to the right police station or office, and (if you sent JOIN) send you updates. We do not use your data for any other purpose and never sell it.</p>

      <h2>कौन देख सकता है / Who can see it</h2>
      <p>कुणाल महतो की हेल्पलाइन टीम। ज़रूरत होने पर संबंधित थाना या सरकारी कार्यालय को आपकी शिकायत भेजी जाती है। / Kunal Mahato's helpline team. When needed, your complaint is shared with the police station or government office concerned. WhatsApp messages pass through Meta (WhatsApp). Data is stored on secure servers (Render, Singapore).</p>

      <h2>कितने समय तक / How long</h2>
      <p>शिकायत बंद होने के बाद अधिकतम 2 वर्ष, फिर हटा दी जाती है। / Up to 2 years after a complaint is closed, then deleted.</p>

      <h2>आपके अधिकार / Your rights</h2>
      <p>आप अपनी जानकारी देखने, सुधारने या हटाने के लिए कह सकते हैं। सूचनाएं बंद करने के लिए WhatsApp पर STOP भेजें। / You can ask to see, correct or delete your data. Send STOP on WhatsApp to stop updates.</p>
      {contact && <p>संपर्क / Contact: {contact}</p>}
    </main>
  );
}
