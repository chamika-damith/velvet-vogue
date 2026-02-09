(function () {
  const VV = (window.VV = window.VV || {});

  VV.KEY_USER = "vv_user";
  VV.API = "http://localhost:8000";

  VV.qs = (s, r = document) => r.querySelector(s);
  VV.qsa = (s, r = document) => [...r.querySelectorAll(s)];
  VV.money = (n) => `Rs. ${Number(n || 0).toFixed(2)}`;

  VV.getUser = () => {
    try { return JSON.parse(localStorage.getItem(VV.KEY_USER)) || null; }
    catch { return null; }
  };
  VV.setUser = (u) => localStorage.setItem(VV.KEY_USER, JSON.stringify(u));

  VV.logout = () => {
    localStorage.removeItem(VV.KEY_USER);
    location.href = "login.html";
  };

  VV.api = async (path, method = "GET", data = null) => {
    if (typeof method === "object") { data = method; method = "POST"; }
    const opt = { method, headers: {} };
    if (data) {
      opt.headers["Content-Type"] = "application/json";
      opt.body = JSON.stringify(data);
    }

    const res = await fetch(`${VV.API}/${path}`, opt);
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}

    if (!res.ok) throw new Error((json && json.error) ? json.error : `Request failed: ${res.status}`);
    return json ?? {};
  };

  VV.updateNav = async () => {
    const u = VV.getUser();

    const navUser = VV.qs("#navUser");
    const navCartCount = VV.qs("#navCartCount");
    const btnLogin = VV.qs("#btnLogin");
    const btnLogout = VV.qs("#btnLogout");
    const navOrders = VV.qs("#navOrders");

    if (navUser) navUser.textContent = u ? u.fullName + ` (${u.role})` : "Guest";
    if (btnLogin) btnLogin.style.display = u ? "none" : "inline-flex";
    if (btnLogout) btnLogout.style.display = u ? "inline-flex" : "none";
    if (navOrders) navOrders.style.display = u ? "inline-flex" : "none";

    try {
      if (!u) { if (navCartCount) navCartCount.textContent = "0"; return; }
      const r = await VV.api("api_cart_get.php", { userId: u.userId });
      const total = (r.items || []).reduce((a, x) => a + Number(x.qty || 0), 0);
      if (navCartCount) navCartCount.textContent = String(total);
    } catch {
      if (navCartCount) navCartCount.textContent = "0";
    }
  };

  document.addEventListener("DOMContentLoaded", VV.updateNav);
})();
