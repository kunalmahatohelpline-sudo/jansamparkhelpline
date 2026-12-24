import { login } from "../actions.js";
import { staffUsers } from "../../../lib/staff.js";

export const metadata = { title: "Staff login · Jan Sampark Helpline" };

export default async function Login({ searchParams }) {
  const sp = await searchParams;
  const configured = Object.keys(staffUsers()).length > 0;
  return (
    <main className="login-wrap">
      <form action={login} className="login-card stack">
        <div className="login-head">
          <span className="brand-mark">जन</span>
          <div><h1>स्टाफ लॉगिन</h1><p className="muted">Staff login · Case desk and admin panel</p></div>
        </div>
        {!configured && <p className="error">No staff logins are set. Add DESK_USERS in Render → Environment.</p>}
        {sp?.error && <p className="error">गलत यूज़रनेम या पासवर्ड / Wrong username or password.</p>}
        <input type="hidden" name="next" value={sp?.next || "/admin"} />
        <label>यूज़रनेम / Username<input name="user" autoComplete="username" required autoFocus /></label>
        <label>पासवर्ड / Password<input name="pass" type="password" autoComplete="current-password" required /></label>
        <button type="submit">लॉगिन / Log in</button>
      </form>
    </main>
  );
}
