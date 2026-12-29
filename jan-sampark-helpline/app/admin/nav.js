import { logout } from "./actions.js";

export default function AdminNav({ user, active }) {
  const links = [
    ["/admin", "Dashboard"], ["/desk", "Cases"], ["/desk/people", "People"], ["/admin/updates", "Updates & WhatsApp"], ["/admin/suggestions", "Suggestions"],
    ["/admin/pages", "Page text"], ["/admin/work", "Initiatives"], ["/admin/photos", "Photos"],
  ];
  return (
    <div className="adminbar">
      <div className="wrap row">
        {links.map(([href, label]) => (
          <a key={href} href={href} className={active === href ? "on" : ""}>{label}</a>
        ))}
        <form action={logout} className="logout">
          <span className="muted">{user}</span> <button className="link">Log out</button>
        </form>
      </div>
    </div>
  );
}
