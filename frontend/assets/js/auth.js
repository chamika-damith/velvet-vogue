(function () {
  const { VV } = window;

  const loginEmail = VV.qs("#loginEmail");
  const loginPass = VV.qs("#loginPass");
  const btnDoLogin = VV.qs("#btnDoLogin");
  const loginMsg = VV.qs("#loginMsg");

  const regName = VV.qs("#regName");
  const regEmail = VV.qs("#regEmail");
  const regPass = VV.qs("#regPass");
  const btnDoRegister = VV.qs("#btnDoRegister");
  const regMsg = VV.qs("#regMsg");

  const show = (el, msg, bad = false) => {
    el.style.display = "block";
    el.className = "notice " + (bad ? "bad" : "");
    el.textContent = msg;
  };

  document.addEventListener("DOMContentLoaded", async () => {
    await VV.updateNav();

    // if already logged in, go products
    const u = VV.getUser();
    if (u) location.href = "products.html";

    btnDoRegister.addEventListener("click", async () => {
      regMsg.style.display = "none";
      try {
        const r = await VV.api("api_register.php", "POST", {
          fullName: regName.value.trim(),
          email: regEmail.value.trim(),
          password: regPass.value
        });
        show(regMsg, "Account created! Now login ✅", false);
        loginEmail.value = regEmail.value.trim();
        loginPass.value = "";
      } catch (e) {
        show(regMsg, e.message, true);
      }
    });

    btnDoLogin.addEventListener("click", async () => {
      loginMsg.style.display = "none";
      try {
        const r = await VV.api("api_login.php", "POST", {
          email: loginEmail.value.trim(),
          password: loginPass.value
        });
        VV.setUser(r.user);
        await VV.updateNav();

        // admin -> admin dashboard
        if (r.user.role === "admin") location.href = "admin.html";
        else location.href = "products.html";
      } catch (e) {
        show(loginMsg, e.message || "Login failed", true);
      }
    });
  });
})();



