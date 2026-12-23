import "./globals.css";

export const metadata = {
  title: process.env.HELPLINE_NAME || "Jan Sampark Helpline",
  description: "East Singhbhum helpline numbers, complaints and government schemes",
};

export default function RootLayout({ children }) {
  return (
    <html lang="hi">
      <body>
        <nav className="sitenav">
          <a href="/">📞 ज़रूरी नंबर / Numbers</a>
          <a href="/schemes">📘 योजनाएं / Schemes</a>
          <a href="/complaint">📝 शिकायत / Complaint</a>
        </nav>
        {children}
      </body>
    </html>
  );
}
