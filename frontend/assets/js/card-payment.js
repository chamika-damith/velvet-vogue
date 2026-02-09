(function () {
  const u = VV.getUser();
  if (!u) location.href = "login.html";

  const status = VV.qs("#status");
  const btnPay = VV.qs("#btnPay");

  const show = (m, bad = false) => {
    status.style.display = "block";
    status.className = "notice" + (bad ? " bad" : "");
    status.textContent = m;
  };

  btnPay.addEventListener("click", async () => {
    status.style.display = "none";

    const raw = localStorage.getItem("vv_checkout");
    if (!raw) return show("Missing checkout data. Go back to checkout.", true);

    const payload = JSON.parse(raw);
    payload.userId = u.userId;
    payload.paymentMethod = "CARD";

    try {
      const r = await VV.api("api_place_order.php", "POST", payload);
      localStorage.removeItem("vv_checkout");
      location.href = "success.html?orderId=" + r.orderId;
    } catch (e) {
      show(e.message || "Payment failed", true);
    }
  });

  document.addEventListener("DOMContentLoaded", VV.updateNav);
})();


