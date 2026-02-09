(function () {
  const fixPath = (p) => (p ? String(p).replaceAll("\\", "/") : "");
  const money = (n) => (window.VV?.money ? VV.money(n) : `Rs. ${Number(n || 0).toFixed(2)}`);

  const params = new URLSearchParams(location.search);
  const id = params.get("id");

  const status = document.querySelector("#status");
  const mainImg = document.querySelector("#mainImg");
  const pName = document.querySelector("#pName");
  const pPrice = document.querySelector("#pPrice");
  const pDesc = document.querySelector("#pDesc");
  const colorChips = document.querySelector("#colorChips");
  const sizeSelect = document.querySelector("#sizeSelect");
  const qtyEl = document.querySelector("#qty");
  const btnAdd = document.querySelector("#btnAdd");
  const loginHint = document.querySelector("#loginHint");

  const show = (msg, bad = false) => {
    status.style.display = "block";
    status.className = "notice " + (bad ? "bad" : "");
    status.textContent = msg;
  };

  const hide = () => (status.style.display = "none");

  let product = null;
  let selectedVariant = null;

  function renderSizes(sizesStr) {
    const sizes = String(sizesStr || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    sizeSelect.innerHTML =
      `<option value="">Select Size</option>` +
      sizes.map((s) => `<option value="${s}">${s}</option>`).join("");
  }

  function renderColors() {
    colorChips.innerHTML = "";
    product.variants.forEach((v) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (v.variantId === selectedVariant?.variantId ? " active" : "");
      b.textContent = v.color;
      b.onclick = () => setVariant(v);
      colorChips.appendChild(b);
    });
  }

  function setVariant(v) {
    selectedVariant = v;

    // ✅ FIX: v.image already contains "assets/img/xxx.jpg"
    const imgPath = v.image ? fixPath(v.image) : "assets/img/home-page.jpg";
    mainImg.src = imgPath;

    pPrice.textContent = money(v.price);

    renderColors();
    renderSizes(v.sizes);
    sizeSelect.value = "";
  }

  function checkLogin() {
    const u = VV.getUser?.();
    const guest = !u;
    loginHint.style.display = guest ? "block" : "none";
    btnAdd.disabled = guest;
  }

  async function getProductById(productId) {
    // ✅ Works even if api_products.php doesn't support ?id=
    const res = await VV.api("api_products.php");
    const list = res.products || [];
    return list.find((p) => String(p.productId) === String(productId)) || null;
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (!window.VV?.api) return show("VV.api missing. Check app.js.", true);
    if (!id) return show("Missing product id", true);

    try {
      hide();

      // ✅ Get product from list (most reliable)
      product = await getProductById(id);
      if (!product) return show("Product not found", true);

      // ✅ FIX: API uses title not name
      pName.textContent = product.title || "Product";
      pDesc.textContent = product.description || "";

      if (!product.variants?.length) return show("No variants found. Add variants in Admin.", true);

      // Fix paths + numbers
      product.variants = product.variants.map((v) => ({
        ...v,
        variantId: Number(v.variantId),
        price: Number(v.price),
        image: fixPath(v.image),
      }));

      setVariant(product.variants[0]);

      checkLogin();
      VV.updateNav?.();
      VV.updateNavUser?.();
      VV.updateNavCartCount?.();

      btnAdd.addEventListener("click", async () => {
        hide();

        const size = sizeSelect.value;
        const qty = Math.max(1, parseInt(qtyEl.value || "1", 10));

        if (!selectedVariant) return show("Please select a color.", true);
        if (!size) return show("Please select a size.", true);

        const u = VV.getUser?.();
        if (!u) return show("Please login to buy.", true);

        await VV.api("api_cart_add.php", "POST", {
          userId: u.userId,
          productId: product.productId,
          variantId: selectedVariant.variantId,
          size,
          qty,
        });

        VV.updateNav?.();

        show("Added to cart ✅");
      });
    } catch (e) {
      console.error(e);
      show("Error: " + (e.message || e), true);
    }
  });
})();
