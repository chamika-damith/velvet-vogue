(function () {
  const $ = (id) => document.getElementById(id);

  const grid = $("grid");
  const status = $("status");
  const q = $("q");
  const btnClear = $("btnClear");

  let ALL = [];

  function fixPath(p) {
    if (!p) return "";
    return String(p).replaceAll("\\", "/");
  }

  function show(msg, type = "info") {
    if (!status) return;
    status.style.display = "block";
    status.textContent = msg;
    status.className = "notice " + type;
  }

  function hideStatus() {
    if (!status) return;
    status.style.display = "none";
  }

  function money(n) {
    return (window.VV && VV.money) ? VV.money(n) : `Rs. ${Number(n || 0).toFixed(2)}`;
  }

  function cardHTML(p) {
    const v0 = (p.variants && p.variants[0]) ? p.variants[0] : null;
    const img = v0 && v0.image ? fixPath(v0.image) : "assets/img/home-page.jpg";
    const price = v0 ? money(v0.price) : money(0);

    return `
      <div class="p-card">
        <div class="p-card-img">
          <img src="${img}" alt="${p.title}">
        </div>

        <div class="p-card-body">
          <h3 class="p-title">${p.title}</h3>
          <div class="p-cat">${p.category || ""}</div>
          <p class="p-desc">${p.description || ""}</p>

          <div class="p-bottom">
            <div class="p-price">${price}</div>
            <a class="p-view" href="product-details.html?id=${p.productId}">View</a>
          </div>
        </div>
      </div>
    `;
  }

  function render(list) {
    if (!grid) return;

    if (!list || list.length === 0) {
      grid.innerHTML = "";
      show("No products found.", "warn");
      return;
    }

    hideStatus();
    grid.innerHTML = list.map(cardHTML).join("");
  }

  async function load() {
    try {
      show("Loading products...", "info");
      const res = await VV.api("api_products.php");

      ALL = (res.products || []).map(p => ({
        ...p,
        productId: Number(p.productId),
        variants: (p.variants || []).map(v => ({
          ...v,
          image: fixPath(v.image)
        }))
      }));

      render(ALL);
    } catch (e) {
      console.error(e);
      render([]);
      show("Server error. Check XAMPP + backend path.", "err");
    }
  }

  function applySearch() {
    const term = (q?.value || "").trim().toLowerCase();
    if (!term) return render(ALL);

    const filtered = ALL.filter(p =>
      (p.title || "").toLowerCase().includes(term) ||
      (p.category || "").toLowerCase().includes(term) ||
      (p.description || "").toLowerCase().includes(term)
    );

    render(filtered);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!window.VV || !VV.api) {
      console.error("VV.api is missing. Check app.js load order.");
      return;
    }

    load();

    if (q) q.addEventListener("input", applySearch);
    if (btnClear) btnClear.addEventListener("click", () => {
      q.value = "";
      render(ALL);
    });
  });
})();
