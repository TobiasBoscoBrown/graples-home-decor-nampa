/* Graples Home Decor Outlet - shared behavior */
(function(){
  "use strict";
  var PHONE = "+12089072135";
  var EMAIL = "graples2021@gmail.com";
  var KEY = "graples_holdlist_v1";

  /* ---------- helpers ---------- */
  function $(s, r){ return (r||document).querySelector(s); }
  function $all(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }
  function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch(e){ return []; } }
  function save(list){ try { localStorage.setItem(KEY, JSON.stringify(list)); } catch(e){} }

  /* ---------- mobile menu ---------- */
  var menuBtn = $("#menuBtn"), mobMenu = $("#mobMenu");
  if(menuBtn && mobMenu){
    menuBtn.addEventListener("click", function(){
      var open = mobMenu.classList.toggle("hidden") === false;
      menuBtn.setAttribute("aria-expanded", open ? "true":"false");
    });
  }

  /* ---------- hold list (cart) ---------- */
  var drawer = $("#cartDrawer"), ovl = $("#cartOvl");
  function openDrawer(){
    if(!drawer) return;
    drawer.classList.remove("closed");
    if(ovl){ ovl.classList.add("opacity-100"); ovl.classList.remove("pointer-events-none"); }
    document.body.style.overflow="hidden";
  }
  function closeDrawer(){
    if(!drawer) return;
    drawer.classList.add("closed");
    if(ovl){ ovl.classList.remove("opacity-100"); ovl.classList.add("pointer-events-none"); }
    document.body.style.overflow="";
  }
  function addItem(name){
    var list = load(); var found=false;
    for(var i=0;i<list.length;i++){ if(list[i].name===name){ list[i].qty++; found=true; break; } }
    if(!found) list.push({name:name, qty:1});
    save(list); render(); openDrawer();
  }
  function setQty(name, delta){
    var list = load();
    for(var i=0;i<list.length;i++){
      if(list[i].name===name){ list[i].qty += delta; if(list[i].qty<=0) list.splice(i,1); break; }
    }
    save(list); render();
  }
  function summaryText(){
    var list = load(); if(!list.length) return "";
    var lines = list.map(function(it){ return "- " + it.name + (it.qty>1? " (x"+it.qty+")":""); });
    return "Hi Graples! I'd like to put these on hold:\n" + lines.join("\n") + "\n\nCan you let me know availability and pricing? Thank you!";
  }
  function render(){
    var list = load();
    var count = list.reduce(function(a,b){ return a+b.qty; },0);
    var badge = $("#cartCount");
    if(badge){ if(count>0){ badge.classList.remove("hidden"); badge.textContent=count; } else { badge.classList.add("hidden"); } }
    var box = $("#cartItems"), empty = $("#cartEmpty"), foot = $("#cartFoot");
    if(!box) return;
    if(!list.length){
      box.innerHTML=""; if(empty) empty.classList.remove("hidden"); if(empty) empty.classList.add("flex");
      if(foot) foot.classList.add("hidden"); box.classList.add("hidden");
      return;
    }
    if(empty){ empty.classList.add("hidden"); empty.classList.remove("flex"); }
    if(foot) foot.classList.remove("hidden");
    box.classList.remove("hidden");
    box.innerHTML = list.map(function(it){
      var n = it.name.replace(/"/g,"&quot;");
      return '<div class="flex items-center gap-3 border border-line rounded-xl p-3">'+
        '<div class="flex-1"><div class="font-600 text-[14px] leading-snug">'+it.name+'</div><div class="text-[11px] text-sub">Call or text for pricing</div></div>'+
        '<div class="flex items-center gap-1.5">'+
          '<button class="qtyBtn w-7 h-7 rounded-full border border-line flex items-center justify-center text-ink hover:border-ink" data-n="'+n+'" data-d="-1" aria-label="Decrease">&minus;</button>'+
          '<span class="w-6 text-center font-600 text-[14px]">'+it.qty+'</span>'+
          '<button class="qtyBtn w-7 h-7 rounded-full border border-line flex items-center justify-center text-ink hover:border-ink" data-n="'+n+'" data-d="1" aria-label="Increase">+</button>'+
        '</div></div>';
    }).join("");
    $all(".qtyBtn", box).forEach(function(b){
      b.addEventListener("click", function(){ setQty(b.getAttribute("data-n"), parseInt(b.getAttribute("data-d"),10)); });
    });
    var body = summaryText();
    var sms = $("#cartSms"), mail = $("#cartMail"), call = $("#cartCall");
    if(sms) sms.setAttribute("href", "sms:"+PHONE+"?&body="+encodeURIComponent(body));
    if(mail) mail.setAttribute("href", "mailto:"+EMAIL+"?subject="+encodeURIComponent("Hold list from the Graples website")+"&body="+encodeURIComponent(body));
    if(call) call.setAttribute("href", "tel:"+PHONE);
  }

  $all(".addBtn").forEach(function(b){
    b.addEventListener("click", function(){ var n=b.getAttribute("data-item"); if(n) addItem(n); });
  });
  var cartBtn=$("#cartBtn"); if(cartBtn) cartBtn.addEventListener("click", openDrawer);
  var openCart2=$("#openCart2"); if(openCart2) openCart2.addEventListener("click", openDrawer);
  var cartClose=$("#cartClose"); if(cartClose) cartClose.addEventListener("click", closeDrawer);
  if(ovl) ovl.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function(e){ if(e.key==="Escape") closeDrawer(); });
  var cartClear=$("#cartClear"); if(cartClear) cartClear.addEventListener("click", function(){ save([]); render(); });
  var cartCopy=$("#cartCopy"); if(cartCopy) cartCopy.addEventListener("click", function(){
    var t=summaryText(); if(!t) return;
    if(navigator.clipboard){ navigator.clipboard.writeText(t).then(function(){ cartCopy.textContent="Copied"; setTimeout(function(){cartCopy.textContent="Copy";},1500); }); }
  });
  render();

  /* ---------- shop filter chips ---------- */
  var chips = $all(".filterChip");
  if(chips.length){
    chips.forEach(function(ch){
      ch.addEventListener("click", function(){
        var f = ch.getAttribute("data-f");
        chips.forEach(function(c){
          c.classList.remove("bg-ink","text-cream");
          c.classList.add("bg-paper","border","border-line");
        });
        ch.classList.add("bg-ink","text-cream"); ch.classList.remove("bg-paper","border","border-line");
        $all(".catGroup").forEach(function(g){
          g.style.display = (f==="all" || g.getAttribute("data-cat")===f) ? "" : "none";
        });
      });
    });
  }

  /* ---------- SIGNATURE FEATURE: live open/closed + next-open countdown ---------- */
  var HOURS = {4:[10,19], 6:[11,15]}; // Thu, Sat (24h)
  var DAYNAME = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  function boiseNow(){
    try { return new Date(new Date().toLocaleString("en-US",{timeZone:"America/Boise"})); }
    catch(e){ return new Date(); }
  }
  function fmtHour(h){ var ap=h>=12?"PM":"AM"; var hh=h%12; if(hh===0) hh=12; return hh+":00 "+ap; }
  function nextOpen(now){
    for(var add=0; add<=7; add++){
      var d=(now.getDay()+add)%7;
      if(HOURS[d]){
        var dt=new Date(now); dt.setDate(now.getDate()+add); dt.setHours(HOURS[d][0],0,0,0);
        if(dt>now) return {dt:dt, day:d};
      }
    }
    return null;
  }
  function updateStatus(){
    var box=$("#statusBox"); if(!box) return;
    var pill=$("#openPill"), pillTxt=$("#openPillTxt");
    var now=boiseNow(); var day=now.getDay(); var cur=now.getHours()+now.getMinutes()/60;
    var dot=$("#statusDot"), label=$("#statusLabel"), sub=$("#statusSub"), cw=$("#countWrap"), cl=$("#countLabel"), cg=$("#countGrid");
    var open = HOURS[day] && cur>=HOURS[day][0] && cur<HOURS[day][1];
    if(open){
      var closeH=HOURS[day][1];
      if(dot){ dot.className="w-3 h-3 rounded-full bg-green-400"; }
      if(label) label.textContent="Open now";
      if(sub) sub.textContent="Closes today at "+fmtHour(closeH)+". Come on in!";
      var closeDt=new Date(now); closeDt.setHours(closeH,0,0,0);
      renderCount(cw,cl,cg,closeDt-now,"Closes in");
      if(pill){ pill.classList.remove("hidden"); }
      if(pillTxt){ pillTxt.textContent="Open now"; }
      if(pill){ pill.className="hidden md:inline-flex items-center gap-1.5 text-[12px] font-600 px-2.5 py-1.5 rounded-full bg-green-50 text-green-700 border border-green-200"; }
      var pd=pill?pill.querySelector("span"):null; if(pd) pd.className="w-1.5 h-1.5 rounded-full bg-green-500";
    } else {
      var nx=nextOpen(now);
      if(dot){ dot.className="w-3 h-3 rounded-full bg-rose"; }
      if(label) label.textContent="Closed right now";
      if(nx){
        var dn = (nx.dt.toDateString()===now.toDateString()) ? "today" : DAYNAME[nx.day];
        if(sub) sub.textContent="Opens "+dn+" at "+fmtHour(HOURS[nx.day][0])+".";
        renderCount(cw,cl,cg,nx.dt-now,"Opens in");
        if(pill){ pill.classList.remove("hidden"); pill.className="hidden md:inline-flex items-center gap-1.5 text-[12px] font-600 px-2.5 py-1.5 rounded-full bg-soft text-sub border border-line"; }
        if(pillTxt) pillTxt.textContent="Opens "+(dn==="today"?"today":DAYNAME[nx.day].slice(0,3));
        var pd2=pill?pill.querySelector("span"):null; if(pd2) pd2.className="w-1.5 h-1.5 rounded-full bg-rose";
      }
    }
  }
  function renderCount(cw,cl,cg,ms,lbl){
    if(!cw||!cg) return;
    cw.classList.remove("hidden"); if(cl) cl.textContent=lbl;
    var s=Math.max(0,Math.floor(ms/1000));
    var d=Math.floor(s/86400); s-=d*86400;
    var h=Math.floor(s/3600); s-=h*3600;
    var m=Math.floor(s/60); var sec=s-m*60;
    var units=[];
    if(d>0) units.push([d,"days"]);
    units.push([h,"hrs"]); units.push([m,"min"]); units.push([sec,"sec"]);
    cg.innerHTML = units.map(function(u){
      return '<div class="bg-cream/10 rounded-xl px-3.5 py-2.5 text-center min-w-[58px]"><div class="font-display text-2xl font-600 text-cream">'+String(u[0]).padStart(2,"0")+'</div><div class="text-[10px] uppercase tracking-widest text-cream/55">'+u[1]+'</div></div>';
    }).join("");
  }
  if($("#statusBox") || $("#openPill")){ updateStatus(); setInterval(updateStatus, 1000); }

  /* ---------- gallery lightbox ---------- */
  var lb=$("#lightbox"), lbImg=$("#lbImg"); var galItems=$all(".galItem"); var gi=0;
  function showLb(i){
    if(!lb||!galItems.length) return;
    gi=(i+galItems.length)%galItems.length;
    var el=galItems[gi];
    lbImg.src=el.getAttribute("data-src"); lbImg.alt=el.getAttribute("data-alt")||"";
    lb.classList.remove("hidden"); lb.classList.add("flex");
  }
  function hideLb(){ if(lb){ lb.classList.add("hidden"); lb.classList.remove("flex"); } }
  galItems.forEach(function(el,i){ el.addEventListener("click", function(){ showLb(i); }); });
  var lbClose=$("#lbClose"); if(lbClose) lbClose.addEventListener("click", hideLb);
  var lbNext=$("#lbNext"); if(lbNext) lbNext.addEventListener("click", function(){ showLb(gi+1); });
  var lbPrev=$("#lbPrev"); if(lbPrev) lbPrev.addEventListener("click", function(){ showLb(gi-1); });
  if(lb) lb.addEventListener("click", function(e){ if(e.target===lb) hideLb(); });
  document.addEventListener("keydown", function(e){
    if(lb && !lb.classList.contains("hidden")){
      if(e.key==="Escape") hideLb();
      if(e.key==="ArrowRight") showLb(gi+1);
      if(e.key==="ArrowLeft") showLb(gi-1);
    }
  });
})();
