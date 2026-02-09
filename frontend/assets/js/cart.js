(function () {
  const { VV } = window;

  const cartList = VV.qs("#cartList");
  const totalEl = VV.qs("#total");
  const statusEl = VV.qs("#status");
  const btnCheckout = VV.qs("#btnCheckout");

  const fixPath = (p) => String(p || "").replaceAll("\\", "/");

  const showErr = (msg) => {
    if (!statusEl) return;
    statusEl.style.display = "block";
    statusEl.textContent = msg;
  };

  const hideErr = () => {
    if (!statusEl) return;
    statusEl.style.display = "none";
  };

  const money = (n) => VV.money(n);

  function imgSrc(img) {
    // DB can store: "assets/img/x.jpg" OR "assets\\img\\x.jpg"
    let s = fixPath(img);
    if (!s) return "assets/img/home-page.jpg";
    return s; // already contains assets/img/...
  }

  function render(items, total) {
    if (!cartList) return;

    if (!items || items.length === 0) {
      cartList.innerHTML = `<div class="notice">Your cart is empty.</div>`;
      if (totalEl) totalEl.textContent = money(0);
      if (btnCheckout) btnCheckout.style.display = "none";
      return;
    }

    if (btnCheckout) btnCheckout.style.display = "inline-flex";

    cartList.innerHTML = items
      .map((it) => {
        const lineTotal = Number(it.price || 0) * Number(it.qty || 0);

        return `
          <div class="cart-row" style="
            display:flex; align-items:center; justify-content:space-between;
            gap:18px; padding:16px; border:1px solid #e5e7eb; border-radius:18px;
            background:#fff; margin:14px 0;
          ">
            <div style="display:flex; gap:16px; align-items:center;">
              <img src="${imgSrc(it.image)}" alt="${it.title}" style="
                width:92px; height:92px; object-fit:cover; border-radius:16px;
                border:1px solid #e5e7eb;
              ">
              <div>
                <div style="font-size:22px; font-weight:800;">${it.title}</div>
                <div style="color:#6b7280; margin-top:2px;">
                  ${it.color} • Size: ${it.size}
                </div>
                <div style="color:#7c3aed; font-weight:800; margin-top:4px;">
                  ${money(it.price)}
                </div>
              </div>
            </div>

            <div style="display:flex; align-items:flex-end; gap:16px;">
              <div style="min-width:220px;">
                <div style="font-weight:800; margin-bottom:6px;">Qty</div>
                <input
                  type="number" min="1" value="${it.qty}"
                  data-id="${it.cartItemId}"
                  class="qtyInput input"
                  style="width:220px;"
                >
              </div>

              <div style="text-align:right; min-width:140px;">
                <div style="font-weight:900; font-size:20px;">${money(lineTotal)}</div>
                <button class="btn" style="background:#ff5a2f;margin-top:10px;"
                  data-remove="${it.cartItemId}">
                  Remove
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    if (totalEl) totalEl.textContent = money(total);

    // Qty change
    VV.qsa(".qtyInput").forEach((inp) => {
      inp.addEventListener("change", async () => {
        const u = VV.getUser();
        if (!u) return;

        const cartItemId = Number(inp.getAttribute("data-id"));
        const qty = Math.max(1, parseInt(inp.value || "1", 10));

        try {
          await VV.api("api_cart_update_qty.php", "POST", {
            userId: u.userId,
            cartItemId,
            qty,
          });

          await load();          // refresh list + total
          await VV.updateNav();  // refresh navbar count
        } catch (e) {
          showErr(e.message || "Failed to update qty");
        }
      });
    });

    // Remove
    VV.qsa("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const u = VV.getUser();
        if (!u) return;

        const cartItemId = Number(btn.getAttribute("data-remove"));

        try {
          // your backend remove endpoint name may differ:
          await VV.api("api_cart_remove.php", "POST", { userId: u.userId, cartItemId });
          await load();
          await VV.updateNav();
        } catch (e) {
          showErr(e.message || "Failed to remove item");
        }
      });
    });
  }

  async function load() {
    hideErr();

    const u = VV.getUser();
    if (!u) {
      showErr("Please login to view cart.");
      if (cartList) cartList.innerHTML = "";
      if (totalEl) totalEl.textContent = money(0);
      return;
    }

    const r = await VV.api("api_cart_get.php", { userId: u.userId }); // POST JSON
    render(r.items || [], Number(r.total || 0));
  }

  document.addEventListener("DOMContentLoaded", async () => {
    await VV.updateNav();
    load();
  });
})();
