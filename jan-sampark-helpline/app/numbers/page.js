// Public page: area-wise helpline numbers (same data the WhatsApp bot uses).
import { AREAS, STATEWIDE, LAST_CHECKED } from "../../lib/directory.js";

export default function Numbers() {
  const wa = process.env.WHATSAPP_PUBLIC_NUMBER;
  const name = process.env.HELPLINE_NAME || "जन संपर्क हेल्पलाइन / Jan Sampark Helpline";
  return (
    <main className="wrap">
      <header className="top">
        <h1>{name}</h1>
        <p>पूर्वी सिंहभूम के ज़रूरी नंबर / Important numbers for East Singhbhum</p>
        <p className="sos">🚨 आपातकाल / Emergency: <a href="tel:112">112</a> · 🚑 Ambulance: <a href="tel:108">108</a></p>
        {wa && (
          <p>
            <a className="wa" href={`https://wa.me/${wa}?text=Hi`}>WhatsApp पर मदद लें / Get help on WhatsApp</a>
          </p>
        )}
      </header>

      <section className="card">
        <h2>ज़रूरी हेल्पलाइन / Helplines</h2>
        <ul className="list">
          {STATEWIDE.map((h) => (
            <li key={h.phone + h.en}><span>{h.hi} / {h.en}</span> <a href={`tel:${h.phone}`}>{h.phone}</a></li>
          ))}
        </ul>
      </section>

      <nav className="chips">
        {AREAS.map((a) => <a key={a.id} href={`#${a.id}`}>{a.hi}</a>)}
      </nav>

      {AREAS.map((a) => (
        <section key={a.id} id={a.id} className="card">
          <h2>{a.hi} / {a.en}</h2>
          {[["👮 Police", a.police.map((p) => [p.name, p.phone])],
            ["🏥 Health", a.health.map((h) => [h.role, h.phone])],
            ["🏛️ Offices", a.offices.map((o) => [o.role, o.phone])]]
            .filter(([, rows]) => rows.length)
            .map(([title, rows]) => (
              <div key={title}>
                <h3>{title}</h3>
                <ul className="list">
                  {rows.map(([label, phone]) => (
                    <li key={label}><span>{label}</span> <a href={`tel:${phone}`}>{phone}</a></li>
                  ))}
                </ul>
              </div>
            ))}
        </section>
      ))}
      <footer className="muted">
        Numbers from official East Singhbhum district pages (jamshedpur.nic.in), last checked {LAST_CHECKED}. Officers change with transfers; if a number is wrong, tell us on WhatsApp.
      </footer>
    </main>
  );
}
