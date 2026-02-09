(function () {
  const VV = window.VV;

  const elLoginEmail = VV.qs("#loginEmail");
  const elLoginPass = VV.qs("#loginPassword");
  const elLoginBtn = VV.qs("#btnLogin");
  const elLoginStatus = VV.qs("#loginStatus");

  const elRegName = VV.qs("#regName");
  const elRegEmail = VV.qs("#regEmail");
  const elRegPass = VV.qs("#regPassword");
  const elRegBtn = VV.qs("#btnRegister");
  const elRegStatus = VV.qs("#regStatus");

  function show(el, msg, bad = true) {
    if (!el) return;
    el.style.display = "block";
    el.className = "notice " + (bad ? "bad" : "");
    el.textContent = msg;
  }
  function hide(el) {
    if (!el) return;
    el.style.display = "none";
  }

  document.addEventListener("DOMContentLoaded", () => {
    VV.updateNav();

    elLoginBtn?.addEventListener("click", async () => {
      hide(elLoginStatus);

      try {
        const email = (elLoginEmail?.value || "").trim();
        const password = elLoginPass?.value || "";

        if (!email || !password) return show(elLoginStatus, "Enter email and password");

        const r = await VV.api("api_login.php", "POST", { email, password });

        // ✅ important: check response
        if (!r || !r.user) return show(elLoginStatus, "Login failed. No user returned.");

        VV.setUser(r.user);
        await VV.updateNav();

        // ✅ role safe
        const role = r.user.role || "customer";
        location.href = role === "admin" ? "admin.html" : "products.html";
      } catch (e) {
        show(elLoginStatus, e.message || "Login failed");
      }
    });

    elRegBtn?.addEventListener("click", async () => {
      hide(elRegStatus);

      try {
        const fullName = (elRegName?.value || "").trim();
        const email = (elRegEmail?.value || "").trim();
        const password = elRegPass?.value || "";

        if (!fullName || !email || !password) return show(elRegStatus, "Fill all fields");
        if (password.length < 6) return show(elRegStatus, "Password must be at least 6 characters");

        const r = await VV.api("api_register.php", "POST", { fullName, email, password });

        if (!r || !r.user) return show(elRegStatus, "Register failed. No user returned.");

        VV.setUser(r.user);
        await VV.updateNav();

        location.href = "products.html";
      } catch (e) {
        show(elRegStatus, e.message || "Register failed");
      }
    });
  });
})();
