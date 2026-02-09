(function () {
  const { VV } = window;

  const grid = VV.qs("#featuredGrid");
  const st = VV.qs("#featuredStatus");

  const show = (msg, bad=false) => {
    st.style.display = "block";
    st.className = "notice " + (bad ? "bad" : "");
    st.textContent = msg;
  };

  document.addEventListener("DOMContentLoaded", async () => {
    try {
      const r = await VV.api("api_products.php");
      const items = (r.items || []).slice(0, 3);

      if (!items.length) return show("No products yet. Add products in Admin.", true);

      grid.innerHTML = items.map(p => `
        <div class="card">
          <div class="imgwrap">
            <img src="assets/img/${p.image || "home-page.jpg"}" alt="">
          </div>
          <div class="body">
            <h3>${p.name}</h3>
            <p>${p.description || ""}</p>
            <div class="actions" style="justify-content:space-between;align-items:center">
              <div class="price">${VV.money(p.price || 0)}</div>
              <a class="btn" href="product-details.html?id=${p.productId}">View</a>
            </div>
          </div>
        </div>
      `).join("");

      st.style.display="none";
    } catch (e) {
      show(e.message, true);
    }
  });
})();

