(function () {
  const u = VV.getUser();
  if (!u) location.href = "login.html";

  const totalEl = VV.qs("#total");
  const fullName = VV.qs("#fullName");
  const phone = VV.qs("#phone");
  const address = VV.qs("#address");
  const payCOD = VV.qs("#payCOD");
  const payCard = VV.qs("#payCard");
  const btn = VV.qs("#btnContinue");
  const status = VV.qs("#status");

  console.log("Checkout loaded. User:", u);
  console.log("Button element:", btn);

  if (!btn) {
    console.error("Continue button not found!");
  }

  const show = (m, bad = false) => {
    if (!status) return;
    status.style.display = "block";
    status.className = "notice" + (bad ? " bad" : "");
    status.textContent = m;
  };

  let CART = null;

  async function loadTotal() {
    try {
      const r = await VV.api("api_cart_get.php", "POST", { userId: u.userId });
      CART = r;
      if (totalEl) totalEl.textContent = VV.money(r.total || 0);
    } catch (e) {
      console.error("Error loading cart:", e);
      if (totalEl) totalEl.textContent = VV.money(0);
      show("Error loading cart: " + (e.message || e), true);
    }
  }

  function validate() {
    if (!fullName.value.trim()) return "Enter full name";
    if (!phone.value.trim()) return "Enter phone";
    if (!address.value.trim()) return "Enter address";
    if (!payCOD.checked && !payCard.checked) return "Select payment method";
    if (!CART || !CART.items || CART.items.length === 0) return "Cart is empty. Add items first.";
    return "";
  }

  btn.addEventListener("click", async () => {
    console.log("Continue button clicked!");
    status.style.display = "none";
    const err = validate();
    if (err) {
      console.log("Validation error:", err);
      return show(err, true);
    }

    console.log("Validation passed. Preparing order...");

    // save details for card page OR order placement
    const payload = {
      userId: u.userId,
      fullName: fullName.value.trim(),
      phone: phone.value.trim(),
      address: address.value.trim(),
      paymentMethod: payCard.checked ? "CARD" : "COD",
    };

    console.log("Order payload:", payload);

    // ✅ If CARD → go to card-payment page (NOT success)
    if (payload.paymentMethod === "CARD") {
      console.log("Card payment selected, redirecting to card payment page");
      localStorage.setItem("vv_checkout", JSON.stringify(payload));
      location.href = "card-payment.html";
      return;
    }

    // ✅ COD → place order now
    console.log("COD selected, placing order...");
    try {
      const r = await VV.api("api_place_order.php", "POST", payload);
      console.log("Order placed successfully:", r);
      // r.orderId
      location.href = "success.html?orderId=" + r.orderId;
    } catch (e) {
      console.error("Order failed:", e);
      show(e.message || "Order failed", true);
    }
  });

  document.addEventListener("DOMContentLoaded", async () => {
    await VV.updateNav();
    await loadTotal();
  });
})();