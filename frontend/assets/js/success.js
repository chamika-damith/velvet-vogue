(function(){
  const { VV } = window;
  const msg = VV.qs("#msg");
  const qp = new URLSearchParams(location.search);
  const mode = qp.get("mode") || "";

  async function placeCOD(){
    const u = VV.getUser();
    if(!u){ location.href="login.html"; return; }
    const checkout = JSON.parse(localStorage.getItem(VV.KEY_CHECKOUT)||"null");
    if(!checkout){ location.href="checkout.html"; return; }

    const r = await VV.api("api_order_create.php", {
      userId: u.userId,
      customerName: checkout.customerName,
      phone: checkout.phone,
      address: checkout.address,
      paymentMethod: "COD"
    });
    localStorage.setItem(VV.KEY_LAST_ORDER, JSON.stringify(r));
    await VV.updateNav();
    return r;
  }

  document.addEventListener("DOMContentLoaded", async ()=>{
    try{
      if(mode==="cod"){
        const r = await placeCOD();
        msg.textContent = `Your COD order #${r.orderId} placed successfully. Total: ${VV.money(r.total)}.`;
      } else {
        const r = JSON.parse(localStorage.getItem(VV.KEY_LAST_ORDER)||"null");
        if(r) msg.textContent = `Your card order #${r.orderId} placed successfully. Total: ${VV.money(r.total)}.`;
        else msg.textContent = "Order placed successfully.";
      }
    }catch(e){
      msg.textContent = e.message;
    }
  });
})();
