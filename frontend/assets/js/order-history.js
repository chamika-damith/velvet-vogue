(function(){
  const { VV } = window;
  const list = VV.qs("#list");
  const status = VV.qs("#status");

  const show = (m, bad=false)=>{
    status.style.display="block";
    status.className="notice "+(bad?"bad":"");
    status.textContent=m;
  };

  document.addEventListener("DOMContentLoaded", async ()=>{
    await VV.updateNav();
    const u = VV.getUser();
    if (!u) return show("Please login first.", true);

    try{
      const r = await VV.api("api_user_orders.php", { userId: u.userId });
      const orders = r.orders || [];
      if (!orders.length) return show("No orders yet.");

      status.style.display="none";

      list.innerHTML = orders.map(o=>`
        <div class="panel" style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <b>Order #${o.orderId}</b>
              <div style="color:#6b7280;margin-top:4px;">${o.createdAt}</div>
            </div>
            <div>
              <div style="font-weight:900;">${VV.money(o.total)}</div>
              <div style="color:#6b7280;margin-top:4px;">${o.status}</div>
            </div>
          </div>
        </div>
      `).join("");
    }catch(e){
      show(e.message, true);
    }
  });
})();

