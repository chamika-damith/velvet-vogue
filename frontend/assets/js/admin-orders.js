(function(){
  const { VV } = window;
  const ordersEl = VV.qs("#orders");
  const detailsEl = VV.qs("#details");
  const status = VV.qs("#status");

  const show = (m,bad=false)=>{
    status.style.display="block";
    status.className="notice "+(bad?"bad":"");
    status.textContent=m;
  };

  const requireAdmin = ()=>{
    const u = VV.getUser();
    if (!u || u.role !== "admin") location.href="login.html";
  };

  const load = async ()=>{
    const r = await VV.api("api_admin_orders.php");
    const orders = r.orders || [];
    if (!orders.length) return show("No orders yet.");

    status.style.display="none";
    ordersEl.innerHTML = orders.map(o=>`
      <div class="panel" style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <b>Order #${o.orderId}</b>
            <div style="color:#6b7280;margin-top:4px;">${o.fullName} • ${o.phone}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:900;">${VV.money(o.total)}</div>
            <div style="color:#6b7280;margin-top:4px;">${o.paymentMethod} • ${o.status}</div>
            <button class="btn" data-view="${o.orderId}" style="margin-top:8px;">View</button>
          </div>
        </div>
      </div>
    `).join("");

    VV.qsa("button[data-view]").forEach(b=>{
      b.addEventListener("click", async ()=>{
        const id = Number(b.dataset.view);
        const d = await VV.api("api_admin_order_details.php", { orderId: id });
        const o = d.order;
        const items = d.items || [];

        detailsEl.innerHTML = `
          <div class="panel" style="margin-bottom:12px;">
            <b>Order #${o.orderId}</b>
            <div style="color:#6b7280;margin-top:6px;">${o.createdAt}</div>
            <div style="margin-top:8px;"><b>Customer:</b> ${o.fullName} (${o.phone})</div>
            <div style="margin-top:6px;"><b>Address:</b> ${o.address}</div>
            <div style="margin-top:6px;"><b>Payment:</b> ${o.paymentMethod}</div>
            <div style="margin-top:6px;"><b>Status:</b> ${o.status}</div>
            <div style="margin-top:6px;"><b>Total:</b> ${VV.money(o.total)}</div>
          </div>

          ${items.map(x=>`
            <div class="panel" style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
              <img src="assets/img/${x.image}" style="width:70px;height:70px;border-radius:14px;border:1px solid #e5e7eb;object-fit:cover;background:#fff">
              <div style="flex:1;">
                <div style="font-weight:900;">${x.name}</div>
                <div style="color:#6b7280;">${x.color} | Size: ${x.size} | Qty: ${x.qty}</div>
              </div>
              <div style="font-weight:900;">${VV.money(x.price)}</div>
            </div>
          `).join("")}
        `;
      });
    });
  };

  document.addEventListener("DOMContentLoaded", async ()=>{
    await VV.updateNav();
    requireAdmin();
    try{ await load(); }
    catch(e){ show(e.message,true); }
  });
})();

