(function(){
  const { VV } = window;

  const list = VV.qs("#list");
  const pid = VV.qs("#pid");
  const name = VV.qs("#name");
  const category = VV.qs("#category");
  const description = VV.qs("#description");
  const variants = VV.qs("#variants");
  const btnNew = VV.qs("#btnNew");
  const btnSave = VV.qs("#btnSave");
  const btnDelete = VV.qs("#btnDelete");
  const msg = VV.qs("#msg");

  const show = (t,bad=false)=>{
    msg.style.display="block";
    msg.className="notice "+(bad?"bad":"");
    msg.textContent=t;
  };

  const requireAdmin = ()=>{
    const u = VV.getUser();
    if (!u || u.role !== "admin") location.href = "login.html";
  };

  const loadProducts = async ()=>{
    const r = await VV.api("api_products.php");
    const items = r.products || [];
    console.log("Loaded products:", items.length);
    list.innerHTML = items.map(p=>`
      <div class="panel" style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <div style="font-weight:900;font-size:18px;">${p.title} <span style="color:#6b7280;font-weight:700;">(${p.category})</span></div>
          </div>
          <button class="btn" data-edit="${p.productId}">Edit</button>
        </div>
      </div>
    `).join("");

    const editButtons = list.querySelectorAll("button[data-edit]");
    console.log("Found edit buttons:", editButtons.length);
    
    editButtons.forEach(b=>{
      b.addEventListener("click", async ()=>{
        console.log("Edit button clicked for product:", b.dataset.edit);
        const id = Number(b.dataset.edit);
        try {
          const one = await VV.api(`api_products.php?id=${id}`);
          console.log("Product data received:", one);
          const pr = one.product || (one.products && one.products[0]) || null;
          if (!pr) return show("Product not found", true);
          pid.value = pr.productId;
          name.value = pr.title;
          category.value = pr.category;
          description.value = pr.description || "";

          variants.value = (pr.variants||[]).map(v=>
            `${v.color}|${v.image}|${v.price}|${v.sizes}|${v.stock}`
          ).join("\n");

          msg.style.display="none";
        } catch(e) {
          console.error("Error loading product:", e);
          show("Error loading product: " + e.message, true);
        }
      });
    });
  };

  const clearForm = ()=>{
    pid.value="";
    name.value="";
    category.value="";
    description.value="";
    variants.value="";
    msg.style.display="none";
  };

  document.addEventListener("DOMContentLoaded", async ()=>{
    await VV.updateNav();
    requireAdmin();

    await loadProducts();

    btnNew.addEventListener("click", clearForm);

    btnSave.addEventListener("click", async ()=>{
      msg.style.display="none";
      try{
        await VV.api("api_admin_product_save.php", "POST", {
          productId: pid.value ? Number(pid.value) : 0,
          name: name.value.trim(),
          category: category.value.trim(),
          description: description.value.trim(),
          variantsText: variants.value
        });
        show("Saved ✅");
        clearForm();
        await loadProducts();
      }catch(e){
        show(e.message, true);
      }
    });

    btnDelete.addEventListener("click", async ()=>{
      if (!pid.value) return show("Select a product first.", true);
      msg.style.display="none";
      try{
        await VV.api("api_admin_product_delete.php", "POST", { productId: Number(pid.value) });
        show("Deleted ✅");
        clearForm();
        await loadProducts();
      }catch(e){
        show(e.message, true);
      }
    });
  });
})();
