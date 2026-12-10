/* PWA: service worker + install hint (ثبّت البرنامج). */
  /* Per-child install: the installed app must reopen on the SAME child link. Rewrite the manifest so start_url carries ?g=<code>
     (data: URL on iOS, blob elsewhere). The code is also remembered on this device as a fallback. */
  (function(){
    try{
      var qs=new URLSearchParams(location.search), g=qs.get("g"); if(!/index\.html$|\/$/.test(location.pathname)) return;
      if(g){ try{ localStorage.setItem("obour:gcode",g); }catch(e){} }
      else { var sv=""; try{ sv=localStorage.getItem("obour:gcode")||""; }catch(e){} if(sv && matchMedia("(display-mode: standalone)").matches){ location.replace(location.pathname+"?g="+encodeURIComponent(sv)+"&source=pwa"); return; } }
      if(!g) return;
      var link=document.querySelector('link[rel=manifest]'); if(!link) return;
      fetch(link.href).then(function(r){ return r.json(); }).then(function(m){
        var base=new URL(".",location.href).href;
        m.start_url=base+"index.html?g="+encodeURIComponent(g)+"&source=pwa"; m.scope=base; m.id=base+"index.html?g="+encodeURIComponent(g).slice(0,12);
        m.icons=(m.icons||[]).map(function(i){ i.src=new URL(i.src,base).href; return i; });
        var txt=JSON.stringify(m), ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
        link.href=ios? "data:application/manifest+json;charset=utf-8,"+encodeURIComponent(txt) : URL.createObjectURL(new Blob([txt],{type:"application/manifest+json"}));
      }).catch(function(){});
    }catch(e){}
  })();

(function(){
  if("serviceWorker" in navigator){
    var hadCtl=!!navigator.serviceWorker.controller, reloaded=false;
    navigator.serviceWorker.addEventListener("controllerchange",function(){ if(hadCtl&&!reloaded){ reloaded=true; location.reload(); } });
    try{ navigator.serviceWorker.getRegistration().then(function(r){ if(r) r.update(); }); }catch(e){}
    window.addEventListener("load",function(){ navigator.serviceWorker.register("sw.js").then(function(reg){
      reg.addEventListener("updatefound",function(){ var n=reg.installing; if(n) n.addEventListener("statechange",function(){ if(n.state==="installed"&&navigator.serviceWorker.controller){ n.postMessage("skip"); } }); });
    }).catch(function(){}); });
  }
  var BEN=!/dashboard|admin/.test(location.pathname), APPN=BEN?"تدريب عن بعد":"تدريب عن بعد للأخصائيين", ICON=BEN?"assets/icons/ben-icon-192.png":"assets/icons/spec-icon-192.png";
  var standalone=window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
  window.OPWA={standalone:standalone, show:function(){}};
  if(standalone) return;
  var DK="obour_pwa_dismissed", dismissed=false; try{ dismissed=Date.now()-(+localStorage.getItem(DK)||0) < 7*864e5; }catch(e){}
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  var evt=null, bar=null;
  function mk(html){
    if(bar||dismissed) return; bar=document.createElement("div"); bar.id="pwaBar"; bar.setAttribute("dir","rtl");
    bar.style.cssText="position:fixed;inset-inline:12px;bottom:12px;z-index:9999;background:#fff;color:#2b3538;border:1px solid #bfeaef;border-top:4px solid #23BFCB;border-radius:16px;box-shadow:0 8px 28px rgba(0,0,0,.18);padding:12px 14px;display:flex;gap:10px;align-items:center;font:500 .92rem/1.5 'Plex Arabic','Tajawal',Tahoma,sans-serif;max-width:520px;margin:0 auto";
    bar.innerHTML='<img src="'+ICON+'" alt="" style="width:44px;height:44px;border-radius:12px;flex:none"><div style="flex:1">'+html+'</div><button id="pwaX" aria-label="إغلاق" style="background:none;border:none;font-size:1.3rem;color:#6a777a;cursor:pointer;padding:4px 8px">×</button>';
    document.body.appendChild(bar);
    bar.querySelector("#pwaX").onclick=function(){ try{ localStorage.setItem(DK,String(Date.now())); }catch(e){} bar.remove(); };
    var b=bar.querySelector("#pwaGo"); if(b) b.onclick=function(){ if(!evt) return; evt.prompt(); evt.userChoice.finally(function(){ evt=null; if(bar) bar.remove(); }); };
  }
  window.addEventListener("beforeinstallprompt",function(e){ e.preventDefault(); evt=e;
    mk('<b>ثبّت «'+APPN+'» على هاتفك</b><br><button id="pwaGo" style="margin-top:6px;background:#0e8791;color:#fff;border:none;border-radius:10px;padding:7px 16px;font:700 .9rem inherit;font-family:inherit;cursor:pointer">ثبّت البرنامج</button>'); });
  /* Always-available install button (home screen): native prompt when Chrome offers it, otherwise clear manual steps. */
  window.OPWA.show=function(){
    if(evt){ evt.prompt(); evt.userChoice.finally(function(){ evt=null; }); return; }
    var old=document.getElementById("pwaHow"); if(old) old.remove();
    var d=document.createElement("div"); d.id="pwaHow"; d.setAttribute("dir","rtl");
    d.style.cssText="position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:18px;font-family:'Plex Arabic','Tajawal',Tahoma,sans-serif";
    var steps=ios?'١) اضغط زر المشاركة <b>⎙</b> في أسفل سفاري.<br>٢) اختر <b>«إضافة إلى الشاشة الرئيسية»</b>.<br>٣) اضغط <b>إضافة</b>.':'١) افتح قائمة المتصفح <b>⋮</b> (أعلى اليمين).<br>٢) اختر <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.<br>٣) أكّد التثبيت.';
    d.innerHTML='<div style="background:#fff;border-radius:18px;padding:20px;max-width:380px;width:100%;line-height:1.9;font-size:1rem;color:#2b3538"><img src="'+ICON+'" alt="" style="width:52px;height:52px;border-radius:14px"><h3 style="margin:8px 0">ثبّت «'+APPN+'» على هاتفك</h3><div>'+steps+'</div><button id="pwaHowX" style="margin-top:14px;width:100%;background:#0e8791;color:#fff;border:none;border-radius:12px;padding:11px;font:700 1rem inherit;font-family:inherit;cursor:pointer">تمام</button></div>';
    document.body.appendChild(d); d.onclick=function(e){ if(e.target===d||e.target.id==="pwaHowX") d.remove(); };
  };
  window.addEventListener("appinstalled",function(){ if(bar) bar.remove(); });
  if(ios) window.addEventListener("load",function(){ setTimeout(function(){ mk('<b>ثبّت «'+APPN+'» على الآيفون</b><br><span style="font-size:.84rem;color:#4a5659">اضغط زر المشاركة <span style="font-size:1.1rem">⎙</span> في سفاري ثم اختر «إضافة إلى الشاشة الرئيسية».</span>'); },1500); });
})();
