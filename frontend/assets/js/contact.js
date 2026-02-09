(function(){
  const { VV } = window;
  const name = VV.qs("#name");
  const email = VV.qs("#email");
  const subject = VV.qs("#subject");
  const message = VV.qs("#message");
  const btn = VV.qs("#btnSend");
  const msg = VV.qs("#msg");

  const show = (t,bad=false)=>{
    msg.style.display="block";
    msg.className="notice "+(bad?"bad":"");
    msg.textContent=t;
  };

  document.addEventListener("DOMContentLoaded", async ()=>{
    await VV.updateNav();

    const u = VV.getUser();
    if (u) {
      name.value = u.fullName;
      email.value = u.email;
    }

    btn.addEventListener("click", async ()=>{
      msg.style.display="none";
      try{
        await VV.api("api_contact.php", "POST", {
          name: name.value.trim(),
          email: email.value.trim(),
          subject: subject.value.trim(),
          message: message.value.trim()
        });
        show("Message sent ✅ We will contact you soon.");
        subject.value = "";
        message.value = "";
      }catch(e){
        show(e.message, true);
      }
    });
  });
})();


