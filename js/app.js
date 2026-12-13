/* تدريب عن بعد - محرك التطبيق */
(function(){
"use strict";
var PKG = window.OBOUR_PACKAGE || window.OBOUR_DEFAULT_PACKAGE;
var AUD = window.OBOUR_AUDIO_TEXT || {};
var OVR = {};
try{ OVR=(JSON.parse(localStorage.getItem("obour:admin:v1"))||{}).overrides||{}; }catch(e){}
if(OVR.audioText) AUD=OVR.audioText;
var root = document.getElementById("app");
var qs = new URLSearchParams(location.search);
/* Rotation (Riyadh week): until 2026-12-13 Sun-Mon set A (even-position), Tue-Wed set B (odd), Thu all, Fri-Sat off.
   From 2026-12-13 (16 activities per goal): Sun-Thu quarters (i%4), Thu all 16 review, Fri-Sat off. ?day=0..6 and ?date=YYYY-MM-DD are for testing. */
/* The app day rolls over at 08:00 Riyadh (not midnight): activity progress is keyed by this date,
   so every morning at 8 the child starts fresh while earlier days stay stored for the reports. */
function appDayNow(){ var s=new Date(Date.now()-5*3600*1000); /* Riyadh = UTC+3, minus 8h => UTC-5 */ return {date:s.toISOString().slice(0,10), day:s.getUTCDay()}; }
var ROT=(function(){
  var d=parseInt(qs.get("day"),10), test=!isNaN(d)&&d>=0&&d<=6;
  var n=appDayNow(); if(!test) d=n.day; else if(qs.get("date")) n={date:qs.get("date"), day:d};
  return {day:d, off:d>=5, set:(d<=1?"A":(d<=3?"B":"ALL")), rot16:n.date>="2026-12-13", date:n.date, test:test};
})();
if(!ROT.test) setInterval(function(){ if(appDayNow().date!==ROT.date) location.reload(); }, 60000);
var ROT_NAMES=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
function rotateGoals(goals){
  goals.forEach(function(g){
    var all=g.activities||[];
    var sel;
    if(ROT.rot16) sel=all.filter(function(a,i){ return ROT.day===4 || (all.length>=16 ? i%4===ROT.day : i%2===ROT.day%2); });
    else sel=all.filter(function(a,i){ return ROT.set==="ALL" || (ROT.set==="A" ? i%2===0 : i%2===1); });
    g.allActivities=all;
    g.activities=ROT.off?[]:sel.map(function(a){ var c=Object.assign({},a); c.baseId=a.id; c.id=a.id+"@"+ROT.date+(ROT.test?"t"+ROT.day:""); return c; });
  });
  return goals;
}
function weekDates(){ var p=ROT.date.split("-"), t=Date.UTC(+p[0],+p[1]-1,+p[2]); var out=[]; for(var i=0;i<5;i++){ out.push(new Date(t+(i-ROT.day)*86400000).toISOString().slice(0,10)); } return out; }
/* Obour production: guardian-link mode (?g=<code>) loads the weekly package
   from the guardian-api edge function and writes progress server-side. */
var GCODE = qs.get("g") || "";
var OBOUR_API = "https://fxspmllbukzfzdpsmdwt.supabase.co/functions/v1/guardian-api";
var OBOUR_PK = "sb_publishable_GNzU0XiNqiKMpE4_3xor8g_H3PQzXTH";
function apiPost(body){ body.code = GCODE; return fetch(OBOUR_API, {method:"POST", headers:{"Content-Type":"application/json","apikey":OBOUR_PK,"Authorization":"Bearer "+OBOUR_PK}, body:JSON.stringify(body)}).then(function(r){ return r.json(); }); }
var VIEW_ONLY = false;
function consentThen(cb){
  if(!GCODE) return cb();
  try{ if(localStorage.getItem("obour:consent:"+GCODE)==="v2") return cb(); }catch(e){}
  var ov=el("div"); ov.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99;display:flex;align-items:center;justify-content:center;padding:16px";
  var box=el("div"); box.style.cssText="background:#fff;border-radius:14px;max-width:430px;padding:20px;max-height:85vh;overflow:auto";
  var CONSENT_HTML="<h2 style='color:#0e8791;margin-bottom:8px'>خصوصية طفلك أولاً</h2><p style='margin-bottom:8px'>هذا التطبيق (تدريب عن بعد) يساعد طفلك على التعلم من المنزل، ويحفظ تقدمه على خوادم آمنة حتى يتابع الأخصائي أداءه اليومي ويطور خطته.</p><p style='margin-bottom:8px'><b>برنامج تدريب عن بعد هو عمل مستقل من تطوير عبدالرحمن محمود، وليس تابعًا لأي مركز أو جهة ولا يمثله.</b></p><p style='margin-bottom:8px'><b>ما نحفظه:</b> الاسم الأول واسم الأب فقط (لتمييز المستفيد داخل المركز)، ونتائج الأنشطة (ما أُنجز وعدد المحاولات)، وتقييمك كولي أمر. لا نحفظ رقم هوية ولا تاريخ ميلاد ولا تشخيصًا طبيًا ولا أي معرّف آخر. لا نحفظ صورًا ولا تسجيلات، ولا نستخدم إعلانات أو أي تتبع خارجي.</p><p style='margin-bottom:12px'>بضغطك «أوافق» تسمح بحفظ هذه البيانات لهذا الغرض فقط. يمكنك في أي وقت طلب تصدير بيانات طفلك أو حذفها نهائيًا من الأخصائي.</p>"; box.innerHTML=CONSENT_HTML;
  var okB=el("button","big-btn","أوافق — ابدأ التدريب");
  okB.onclick=function(){
    okB.disabled=true;
    var send=function(h){ apiPost({action:"event",kind:"consent",version:"v2",text_hash:h,code:GCODE}).then(function(r){
      if(!r||!r.ok) throw 0;
      try{localStorage.setItem("obour:consent:"+GCODE,"v2");}catch(e){}
      document.body.removeChild(ov); cb();
    }).catch(function(){ okB.disabled=false; toast("تعذّر حفظ الموافقة، تحقق من الاتصال وحاول مرة أخرى"); }); };
    if(window.crypto&&crypto.subtle&&window.TextEncoder){ try{ crypto.subtle.digest("SHA-256",new TextEncoder().encode(CONSENT_HTML)).then(function(b){ var h=""; new Uint8Array(b).forEach(function(x){ h+=("0"+x.toString(16)).slice(-2); }); send(h); },function(){ send(""); }); }catch(e){ send(""); } } else send("");
  };
  var noB=el("button","big-btn ghost","لا أوافق الآن"); noB.style.marginTop="8px";
  noB.onclick=function(){ VIEW_ONLY=true; document.body.removeChild(ov); cb(); };
  box.appendChild(okB); box.appendChild(noB); ov.appendChild(box); document.body.appendChild(ov);
}
function serverPackage(p){
  var base = window.OBOUR_DEFAULT_PACKAGE || {};
  var pkg = Object.assign({}, base);
  pkg.packageId = "obour-prod"; pkg.version = 4;
  delete pkg.demo;
  pkg.beneficiary = {firstName: p.name, fullName: "", token: GCODE};
  if(p.week && p.week.label) pkg.week = p.week.label;
  var icons = ["star","heart","sun","palette"], colors = ["#0e8791","#e53935","#8e24aa","#43a047"];
  pkg.goals = (p.goals||[]).map(function(sg, i){
    return { id: sg.code, code: sg.code, title: sg.title,
      icon: icons[i % icons.length], color: colors[i % colors.length],
      intro: "goal-" + sg.code + "-intro", criterion: sg.criterion || "",
      video: (sg.media && sg.media.video) || ({"21962":"warmup-5min.mp4","22025":"animals-classify.mp4"}[sg.code]) || null,
      steps: sg.steps || [], guidance: (sg.media && sg.media.guidance) || {why:"", tips:[]},
      activities: sg.activities || [] };
  });
  rotateGoals(pkg.goals);
  return pkg;
}
function bName(){ var t=(PKG.beneficiary&&PKG.beneficiary.token)||""; try{ var n=t&&localStorage.getItem("obour:name:"+t); if(n) return n; }catch(e){} return (PKG.beneficiary&&PKG.beneficiary.firstName)||""; }
var token = GCODE || (PKG.beneficiary && PKG.beneficiary.token) || "default";
var SKEY = "obour:v2:" + token;

/* data generation: test data before this moment was wiped on the server. A device whose local store is older
   (or has no epoch) clears its local progress/assessments on load and keeps only its settings. */
var DATA_EPOCH = "2026-12-09T14:37:00.000Z";
function loadStore(){
  try{ var s = JSON.parse(localStorage.getItem(SKEY));
    if(s){
      if(!s.epoch || s.epoch < DATA_EPOCH){ s = {prog:{}, assess:{}, settings:s.settings||{vol:1, muteFx:false, noFx:false, tts:true}, last:null, startedAt:new Date().toISOString(), epoch:DATA_EPOCH}; try{ localStorage.setItem(SKEY, JSON.stringify(s)); }catch(e){} }
      return s;
    }
  }catch(e){}
  return {prog:{}, assess:{}, settings:{vol:1, muteFx:false, noFx:false, tts:true}, last:null, startedAt:new Date().toISOString(), epoch:DATA_EPOCH};
}
var store = loadStore();
function save(){ try{ localStorage.setItem(SKEY, JSON.stringify(store)); }catch(e){} }

/* الصوت — one audio at a time: a generation counter invalidates stale clips, fallbacks and timers */
var curAudio = null, lastPraise = -1, encIdx = 0, audioGen = 0, fxSet = new Set(), audioTimers = new Set();
function stopAudio(){
  audioGen++;
  if(curAudio){ try{curAudio.pause();}catch(e){} curAudio=null; }
  fxSet.forEach(function(a){ try{a.pause();}catch(e){} }); fxSet.clear();
  audioTimers.forEach(function(t){ clearTimeout(t); }); audioTimers.clear();
  if(window.speechSynthesis) speechSynthesis.cancel();
}
function laterPlay(fn, ms){ var t = setTimeout(function(){ audioTimers.delete(t); fn(); }, ms); audioTimers.add(t); }
if(qs.has("audiodbg")) window.__oa = { get cur(){return curAudio;}, fx:fxSet, timers:audioTimers, get gen(){return audioGen;} };
function tts(text){
  if(!store.settings.tts || !window.speechSynthesis) return;
  var u = new SpeechSynthesisUtterance(text); u.lang="ar-SA"; u.rate=0.9; u.volume=store.settings.vol;
  speechSynthesis.speak(u);
}
function playClip(id, done, quiet){
  stopAudio();
  var gen = audioGen;
  var a = new Audio(OVR["audio:"+id] || ("assets/audio/"+id+".mp3")); a.volume = store.settings.vol; curAudio = a;
  var used = false;
  function stale(){ return gen !== audioGen || curAudio !== a; }
  function fallback(){ if(used || stale()) return; used=true; if(AUD[id]) tts(AUD[id]); else if(!quiet) toast("الصوت غير متوفر حاليًا"); if(done) done(); }
  a.onerror = fallback;
  a.onended = function(){ used=true; if(done) done(); };
  var p = a.play(); if(p && p.catch) p.catch(fallback);
}
/* shared voice bridges for act8.js: every spoken clip goes through playClip so stopAudio covers all speech */
window.__playShared = function(id, done){ playClip(id, done, true); };
window.__laterPlay = laterPlay;
function playFx(name, done){
  stopAudio();
  if(store.settings.muteFx){ if(done) done(); return; }
  var a = new Audio("assets/audio/fx/"+name+".mp3"); a.volume = store.settings.vol;
  var fin = false; function ended(){ if(fin) return; fin=true; fxSet.delete(a); if(done) done(); }
  fxSet.add(a); a.onended = ended;
  var p = a.play(); if(p && p.catch) p.catch(function(){ ended(); });
}
function playTracked(url){
  stopAudio();
  var a = new Audio(url); a.volume = store.settings.vol;
  fxSet.add(a); a.onended = function(){ fxSet.delete(a); };
  var p = a.play(); if(p && p.catch) p.catch(function(){ fxSet.delete(a); toast("ملف الصوت غير متوفر بعد"); });
}
function praiseIds(){ return ["praise-1g","praise-2","praise-3","praise-4","praise-5","praise-6","praise-7g","praise-8","praise-9","praise-10"]; }
function completeIds(){ return ["complete-1g","complete-2","complete-3g"]; }
function playPraise(){
  var ids = praiseIds(), i;
  do { i = Math.floor(Math.random()*ids.length); } while(i===lastPraise && ids.length>1);
  lastPraise = i; playClip(ids[i]);
}
function playEncourage(){ var ids=["encourage-1","encourage-2","encourage-3","encourage-4","encourage-5"]; playClip(ids[encIdx % ids.length]); encIdx++; }
function welcomeIds(){ return ["welcome-1g","welcome-2","welcome-3"]; }
function playWelcome(){ var ids=welcomeIds(); playClip(ids[Math.floor(Math.random()*ids.length)]); }


/* أيقونات SVG مضمنة - تعمل على كل الأجهزة */
var ICONS={
spk:"<path d='M3 9v6h4l5 5V4L7 9H3z'/><path d='M16.5 8.5a5 5 0 010 7' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'/>",
home:"<path d='M12 3l9 8h-3v9h-4v-6h-4v6H6v-9H3z'/>",
gear:"<path d='M4 7h16M4 12h16M4 17h16' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round'/><circle cx='9' cy='7' r='2.6'/><circle cx='15' cy='12' r='2.6'/><circle cx='7' cy='17' r='2.6'/>",
play:"<path d='M8 5v14l11-7z'/>",
refresh:"<path d='M17.65 6.35A8 8 0 1 0 19.73 14h-2.08a6 6 0 1 1-1.41-6.24L13 11h7V4z'/>",
check:"<path d='M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z'/>",
heart:"<path d='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'/>",
sun:"<circle cx='12' cy='12' r='4.5'/><path d='M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1' stroke='currentColor' stroke-width='2' stroke-linecap='round' fill='none'/>",
cal:"<path d='M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7zm-2 8h14v10H5V10z'/>",
star:"<path d='M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z'/>",
trophy:"<path d='M19 5h-2V3H7v2H5a2 2 0 0 0-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5 5 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5 5 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7a2 2 0 0 0-2-2zM5 8V7h2v3.8C5.8 10.4 5 9.3 5 8zm14 0c0 1.3-.8 2.4-2 2.8V7h2z'/>",
doc:"<path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm0 2 4 4h-4V4z'/>",
chart:"<path d='M3 3v18h18v-2H5V3H3zm5 14V9h3v8H8zm5 0V5h3v12h-3zm5 0v-6h3v6h-3z'/>",
dl:"<path d='M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z'/>",
share:"<path d='M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81a3 3 0 1 0-3-3c0 .24.04.47.09.7L8.04 9.81A3 3 0 1 0 8.04 14.19l7.12 4.16c-.05.21-.08.43-.08.65a2.92 2.92 0 1 0 2.92-2.92z'/>",
note:"<path d='M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z'/>",
save:"<path d='M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zm0 18v-8H7v8h10zM7 3v5h8V3H7z'/>",
film:"<path d='M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V4h-4z'/>",
people:"<path d='M16 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3zM8 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3zM8 13c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zM16 13c-.29 0-.62.02-.97.05A4.22 4.22 0 0 1 17 16.5V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z'/>",
palette:"<path d='M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.3-.5-.8-.5-1.3a2 2 0 0 1 2-2h2.4A4.6 4.6 0 0 0 22 8.9C21.5 5 17.2 2 12 2z'/><circle cx='6.5' cy='12' r='1.4' fill='#fff'/><circle cx='9.5' cy='7.5' r='1.4' fill='#fff'/><circle cx='14.5' cy='7.5' r='1.4' fill='#fff'/><circle cx='17' cy='11' r='1.4' fill='#fff'/>",
paw:"<ellipse cx='12' cy='15.5' rx='4.5' ry='4'/><circle cx='5.5' cy='10' r='1.9'/><circle cx='9.5' cy='7.2' r='1.9'/><circle cx='14.5' cy='7.2' r='1.9'/><circle cx='18.5' cy='10' r='1.9'/>",
tree:"<path d='M12 2 7 10h3l-4 6h4v6h4v-6h4l-4-6h3L12 2z'/>",
wave:"<path d='M2 16.5c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 11.5c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round'/>",
plate:"<circle cx='12' cy='12' r='9' fill='none' stroke='currentColor' stroke-width='2.2'/><circle cx='12' cy='12' r='4.5' fill='none' stroke='currentColor' stroke-width='2.2'/>",
bath:"<path d='M4 12h16v2a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6v-2zm2 0V7a2 2 0 0 1 4 0' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round'/>",
pin:"<path d='M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z'/>",
run:"<circle cx='13' cy='4.5' r='2'/><path d='M10.5 8.5l2.8 1.2 2.7 2.3 2.5 1-0.8 2-3.2-1.3-1.9-1.6-1.4 2.6 2.6 2.4 1 4.4h-2.2l-0.9-3.8-2.7-2.4 1.2-3.4-2.5 1.1-1.6 2.4-1.8-1.1 2-3.2z'/>",
card:"<rect x='2' y='5' width='20' height='14' rx='2.5' fill='none' stroke='currentColor' stroke-width='2'/><path d='M2 9h20' stroke='currentColor' stroke-width='2'/><rect x='5' y='13' width='5' height='3' rx='0.8'/>",
digits:"<path x='12' y='17' font-size='13' font-weight='700' text-anchor='middle' fill='currentColor'>١٢٣</text>"
};
function ic(n,s){ s=s||20; return "<svg width='"+s+"' height='"+s+"' viewBox='0 0 24 24' fill='currentColor' style='vertical-align:-4px'>"+(ICONS[n]||"")+"</svg>"; }
function icStars(){ return "<span style='color:#f5b50a'>"+ic("star",34)+ic("star",34)+ic("star",34)+"</span>"; }

/* أدوات */
function el(tag, cls, html){ var e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i];a[i]=a[j];a[j]=t; } return a; }
function toast(msg){ var t=el("div","toast",msg); document.body.appendChild(t); setTimeout(function(){ t.remove(); },2600); }
function colorById(id){ return PKG.colors.filter(function(c){return c.id===id;})[0]; }
function animalById(id){ return PKG.animals.filter(function(a){return a.id===id;})[0]; }
function toolById(id){ return PKG.tools.filter(function(t){return t.id===id;})[0]; }
function objectById(id){ return PKG.objects.filter(function(o){return o.id===id;})[0]; }
function habitatById(id){ return PKG.habitats.filter(function(h){return h.id===id;})[0]; }
function placeById(id){ return PKG.places.filter(function(p){return p.id===id;})[0]; }
function img(src, alt){ var i=el("img"); i.src="assets/img/"+src; i.alt=alt||""; i.draggable=false; return i; }
function goalById(id){ return PKG.goals.filter(function(g){return g.id===id;})[0]; }
function totalActs(){ var n=0; PKG.goals.forEach(function(g){ n+=g.activities.length; }); return n; }
function doneActs(){ var n=0; PKG.goals.forEach(function(g){ g.activities.forEach(function(a){ if(store.prog[a.id] && store.prog[a.id].done) n++; }); }); return n; }
function goalDone(g){ return g.activities.filter(function(a){ return store.prog[a.id] && store.prog[a.id].done; }).length; }
function goalWeekStats(g){
  var pre="g"+g.code+"-", wd=weekDates(), n=(g.allActivities||g.activities).length, s={done:0,total:0,first:0,retry:0,wrong:0};
  wd.forEach(function(dt,di){ s.total += ROT.rot16 ? ((di===4)? n : (n>=16?Math.round(n/4):Math.ceil(n/2))) : ((di===4)? n : Math.ceil(n/2)); });
  Object.keys(store.prog).forEach(function(k){ var p=store.prog[k]; if(k.indexOf(pre)!==0||!p||!p.done) return; var at=k.indexOf("@"); if(at<0) return; if(wd.indexOf(k.slice(at+1,at+11))<0) return; s.done++; if(p.firstTry) s.first++; else s.retry++; s.wrong+=(p.wrong||0); });
  return s;
}
function goalStats(g){
  var s={done:0,total:g.activities.length,first:0,retry:0,wrong:0};
  g.activities.forEach(function(a){ var p=store.prog[a.id]; if(p&&p.done){ s.done++; if(p.firstTry) s.first++; else s.retry++; s.wrong+=(p.wrong||0);} });
  return s;
}

function confetti(){
  if(store.settings.noFx) return;
  var c=el("div","confetti"); var cols=["#0e8791","#f5c542","#e53935","#1e88e5","#8e24aa","#43a047"];
  for(var i=0;i<60;i++){ var p=el("i"); p.style.right=Math.random()*100+"%"; p.style.background=cols[i%cols.length];
    p.style.animationDuration=(1.6+Math.random()*1.6)+"s"; p.style.animationDelay=(Math.random()*0.4)+"s"; c.appendChild(p); }
  document.body.appendChild(c); setTimeout(function(){ c.remove(); },3600);
}

function header(titleTxt, subTxt){
  var bar=el("div","topbar");
  var lg=el("img"); lg.src=OVR.logo||"assets/img/logo.png"; lg.alt="تدريب عن بعد"; lg.className="logo"; bar.appendChild(lg);
  bar.appendChild(el("div","titles","<h1>"+titleTxt+"</h1><p>"+subTxt+"</p>"));
  return bar;
}
function navRow(extra){
  var row=el("div","act-head");
  var home=el("button","icon-btn",ic("home",22)); home.title="الصفحة الرئيسية"; home.onclick=function(){ stopAudio(); renderHome(); };
  row.appendChild(home);
  row.appendChild(el("div","spacer"));
  if(extra) row.appendChild(extra);
  var set=el("button","icon-btn",ic("gear",22)); set.title="الإعدادات"; set.onclick=function(){ stopAudio(); renderSettings(); };
  row.appendChild(set);
  return row;
}

/* الأقسام: كل قسم له صورته الخاصة. لإضافة قسم جديد (التخاطب، الوظيفي، النفسي) أضف عنصرًا هنا مع صورته
   assets/img/dept-<id>.svg وعيّن hidden:false حين يصبح جاهزًا. */
var DEPTS=[
  {id:"rehab", title:"القسم التأهيلي", image:"assets/img/dept-rehab.svg", hidden:false}
  /* {id:"speech", title:"قسم التخاطب", image:"assets/img/dept-speech.svg", hidden:true},
     {id:"vocational", title:"القسم الوظيفي", image:"assets/img/dept-vocational.svg", hidden:true},
     {id:"psych", title:"القسم النفسي", image:"assets/img/dept-psych.svg", hidden:true} */
];
function renderDepartment(d){
  root.innerHTML="";
  var sc=el("div","screen");
  sc.appendChild(header("تدريب عن بعد", d.title));
  sc.appendChild(navRow());
  var hd=el("div","dept-head"); var im=el("img","dept-img"); im.src=d.image; im.alt=d.title; hd.appendChild(im);
  hd.appendChild(el("h2",null,d.title)); sc.appendChild(hd);
  deptBodyA(sc);
  var grid=el("div","goals");
  PKG.goals.forEach(function(g){
    var d=goalDone(g), card=el("button","goal-card");
    card.style.borderColor = d===g.activities.length ? "#22c55e" : "transparent";
    var gic=el("div","gicon",ic(g.icon,46)); gic.style.color=g.color||"#0e8791"; card.appendChild(gic);
    card.appendChild(el("h3",null,g.title));
    card.appendChild(el("div","counts","مكتمل: "+d+" • متبقٍ: "+(g.activities.length-d)));
    var mb=el("div","mini-bar"); var mi=el("i"); mi.style.width=(g.activities.length? Math.round(d/g.activities.length*100):0)+"%"; mb.appendChild(mi); card.appendChild(mb);
    if(d===g.activities.length) card.appendChild(el("span","badge-done",ic("check",12)+" مكتمل"));
    card.onclick=function(){ stopAudio(); renderGoalIntro(g); };
    grid.appendChild(card);
  });
  sc.appendChild(grid);
  deptBodyC(sc);
  var back=el("button","big-btn ghost",ic("home",18)+" الرجوع إلى الأقسام"); back.onclick=function(){ stopAudio(); renderHome(); }; sc.appendChild(back);
  root.appendChild(sc); window.scrollTo(0,0);
}

/* الصفحة الرئيسية */
function deptBodyA(sc){
  var hero=el("div","hero");
  hero.appendChild(el("h2",null,"أهلًا يا "+bName()+"، جاهز نتعلم ونبدع اليوم؟"));
  if(PKG.demo) hero.appendChild(el("p",null,"<span style='background:#f5c542;color:#5a4303;border-radius:99px;padding:3px 14px;font-size:.8rem;font-weight:700'>نسخة تجريبية للعرض</span>"));
  hero.appendChild(el("p",null,"هذه حقيبتك التدريبية لهذا الأسبوع. خذ وقتك، وأنت تقدر!"));
  var ls=el("button","listen",ic("spk",20)+" استمع إلى الترحيب");
  ls.onclick=function(){ playWelcome(); };
  hero.appendChild(ls);
  sc.appendChild(hero);
  var pct = totalActs()? Math.round(doneActs()/totalActs()*100) : 0;
  var pw=el("div","progress-wrap");
  pw.appendChild(el("div","label","<span>إنجاز اليوم</span><span>"+pct+"٪ ("+doneActs()+" من "+totalActs()+")</span>"));
  var bar=el("div","progress-bar"); var f=el("div","fill"); f.style.width=pct+"%"; bar.appendChild(f); pw.appendChild(bar);
  sc.appendChild(pw);

  if(store.last){
    var rb=el("button","big-btn gold",ic("play",16)+" استكمال التدريب من آخر نشاط");
    rb.onclick=function(){
      var g=goalById(store.last.goal); if(!g) return;
      var idx=g.activities.findIndex(function(a){return a.id===store.last.act;});
      renderActivity(g, idx<0?0:idx);
    };
    sc.appendChild(rb);
  }

  var isRot = !!GCODE;
  if(isRot){
    var dn=ROT_NAMES[ROT.day];
    var msg = ROT.off ? "اليوم "+dn+" إجازة، نشوفك يوم الأحد بإذن الله. هذا تقدمك هذا الأسبوع."
      : (ROT.day===4 ? "اليوم "+dn+": يوم المراجعة. نتدرب على كل الأنشطة ونشوف تقدمنا هذا الأسبوع."
      : (ROT.rot16 ? "اليوم "+dn+": أنشطة اليوم. الأنشطة تتغير كل يوم، ويوم الخميس نراجع الكل."
      : "اليوم "+dn+": أنشطة المجموعة "+(ROT.set==="A"?"الأولى":"الثانية")+". الأنشطة تتغير كل يومين، ويوم الخميس نراجع الكل."));
    var rb2=el("div","section"); rb2.appendChild(el("h3",null,ic("cal",22)+" "+msg)); sc.appendChild(rb2);
    if(ROT.off || ROT.set==="ALL"){
      var wd=weekDates(), wk=el("div","section"); wk.appendChild(el("h3",null,ic("chart",22)+" تقدم الأسبوع"));
      PKG.goals.forEach(function(g){
        var chips=wd.map(function(dt,di){
          var AL=(g.allActivities||[]).length, tot=ROT.rot16?((di===4)?AL:(AL>=16?Math.round(AL/4):Math.ceil(AL/2))):((di===4)?AL:Math.ceil(AL/2)), n=0, pre="g"+g.code+"-";
          Object.keys(store.prog).forEach(function(k){ if(k.indexOf(pre)===0 && k.indexOf("@"+dt)>0 && store.prog[k].done) n++; });
          var full=tot>0&&n>=tot;
          return "<span style='display:inline-block;margin:2px;padding:3px 8px;border-radius:99px;font-size:.78rem;background:"+(full?"#dcfce7":(n?"#fef3c7":"#f1f5f9"))+"'>"+ROT_NAMES[di]+" "+n+"/"+tot+"</span>";
        }).join("");
        wk.appendChild(el("div","result-row","<span>"+g.title+"</span><span>"+chips+"</span>"));
      });
      sc.appendChild(wk);
    }
  }
}
function deptBodyC(sc){
  var isRot = !!GCODE;
  if(GCODE && !VIEW_ONLY && window.OCall){
    var csec=el("div","section"); csec.appendChild(el("h3",null,ic("people",22)+" مكالمة فيديو مع الأخصائي"));
    csec.appendChild(el("p",null,"اطلب موعد مكالمة، والأخصائي يحدد الوقت في أوقات الدوام (٨ صباحًا إلى ٣ عصرًا)."));
    var cbtn=el("button","big-btn","طلب مكالمة"); cbtn.onclick=function(){ stopAudio(); OCall.guardianScreen({root:root,el:el,navRow:navRow,code:GCODE,toast:toast}); };
    csec.appendChild(cbtn); sc.appendChild(csec);
  }

  var gs=el("div","section");
  gs.appendChild(el("h3",null,ic("people",22)+" إرشادات ولي الأمر"));
  gs.appendChild(el("p",null,"كل هدف تدريبي يحتوي قسم إرشادات خاصًا به: شرح الهدف، طريقة التدريب في المنزل، الأدوات، وكيفية تقليل المساعدة والتعزيز. افتح الهدف ثم اضغط «إرشادات ولي الأمر»."));
  gs.appendChild(el("p",null,"تنبيه مهم: الأنشطة الإلكترونية وسيلة مساندة للتدريب العملي داخل المنزل وليست بديلًا عنه."));
  sc.appendChild(gs);

  var rs=el("div","section"); var offDay=(isRot&&ROT.off);
  rs.appendChild(el("h3",null,ic("chart",22)+" نتائج اليوم"));
  PKG.goals.forEach(function(g){
    var s=goalStats(g);
    rs.appendChild(el("div","result-row","<span>"+ic(g.icon,16)+" "+g.title+"</span><b>"+s.done+"/"+s.total+" نشاطًا</b>"));
  });
  var rep=el("button","big-btn",ic("doc",18)+" عرض التقرير الأسبوعي وتحميله PDF");
  rep.onclick=function(){ stopAudio(); renderReport(); };
  rs.appendChild(rep);
  if(!offDay) sc.appendChild(rs);

  if(!offDay && PKG.goals.every(function(g){ return goalDone(g)===g.activities.length; })){
    var cb=el("button","big-btn gold",ic("trophy",18)+" شاشة الإنجاز الختامية");
    cb.onclick=function(){ stopAudio(); renderClosing(); };
    sc.appendChild(cb);
  }

}

function renderHome(){
  root.innerHTML="";
  var sc=el("div","screen");
  sc.appendChild(header("تدريب عن بعد", PKG.pageTitle+" • "+PKG.week));

  {
    var dsec=el("div","section depts"); dsec.appendChild(el("h3",null,ic("people",22)+" الأقسام"));
    var dgrid=el("div","dept-grid");
    DEPTS.filter(function(d){ return !d.hidden; }).forEach(function(d){
      var gl=PKG.goals, dd=0, tot=0; gl.forEach(function(g){ dd+=goalDone(g); tot+=g.activities.length; });
      var t=el("button","dept-card");
      t.appendChild(el("img","dept-img")); t.firstChild.src=d.image; t.firstChild.alt=d.title; t.firstChild.draggable=false;
      t.appendChild(el("h3",null,d.title));
      t.appendChild(el("div","counts",gl.length+" أهداف • أنشطة اليوم "+dd+"/"+tot));
      t.onclick=function(){ stopAudio(); renderDepartment(d); };
      dgrid.appendChild(t);
    });
    dsec.appendChild(dgrid); sc.appendChild(dsec);
  }

  var stb=el("button","big-btn",ic("gear",18)+" الإعدادات واسم المستفيد"); stb.style.background="#eef5f4"; stb.style.color="var(--teal-dark)"; stb.onclick=function(){ stopAudio(); renderSettings(); }; sc.appendChild(stb);
  if(window.OPWA && !window.OPWA.standalone){ var ib=el("button","big-btn","ثبّت البرنامج على هاتفك"); ib.style.cssText="background:#0e8791;color:#fff;margin-top:10px"; ib.onclick=function(){ window.OPWA.show(); }; sc.appendChild(ib); }

  var al=el("a","admin-link","دخول الأخصائي"); al.href="admin.html"; sc.appendChild(al);
  sc.appendChild(el("div","footer-note","تدريب عن بعد"));
  root.appendChild(sc);
}

/* صفحة الهدف */
function renderGoalIntro(g){
  root.innerHTML="";
  var sc=el("div","screen");
  sc.appendChild(navRow());
  var sec=el("div","section");
  sec.appendChild(el("h3",null,ic(g.icon,22)+" "+g.title));
  var s=goalStats(g);
  sec.appendChild(el("p",null,"أكملت "+s.done+" من "+s.total+" نشاطًا في هذا الهدف."));
  var start=el("button","big-btn", s.done>0 && s.done<s.total ? ic("play",14)+" متابعة أنشطة الهدف" : ic("play",14)+" بدء أنشطة الهدف");
  start.onclick=function(){
    var idx=g.activities.findIndex(function(a){ return !(store.prog[a.id]&&store.prog[a.id].done); });
    if(idx<0) idx=0;
    playClip(g.intro);
    renderActivity(g, idx);
  };
  sec.appendChild(start);
  if(s.done===s.total){
    var re=el("button","big-btn ghost",ic("refresh",16)+" إعادة التدريب على هذا الهدف (دون حذف النتائج السابقة)");
    re.onclick=function(){ playClip(g.intro); renderActivity(g,0); };
    sec.appendChild(re);
  }
  sc.appendChild(sec);

  var gd=el("div","section");
  gd.appendChild(el("h3",null,ic("people",22)+" إرشادات ولي الأمر — "+g.title));
  var gpairs=[["كيف أطبّق هذا الهدف؟",g.guidance.how],["ما أهمية هذا الهدف؟",g.guidance.why],["كيف أدرّب في المنزل؟",g.guidance.home],["الأدوات المطلوبة",g.guidance.tools],["تقديم المساعدة وتقليلها تدريجيًا",g.guidance.help],["كيف أعزّز المستفيد؟",g.guidance.praise],["أمثلة لأنشطة منزلية",g.guidance.examples],["تنبيه",g.guidance.note]].filter(function(kv){ return kv[1]!==undefined && kv[1]!==null && String(kv[1]).trim()!==""; });
  gpairs.forEach(function(kv){ gd.appendChild(el("p",null,"<b>"+kv[0]+":</b> "+kv[1])); });
  if(g.criterion) gd.appendChild(el("p",null,"<b>المعيار:</b> يُتقن الهدف "+g.criterion));
  if(g.steps&&g.steps.length){ var ol=el("ol",null,g.steps.map(function(st){return "<li>"+st+"</li>";}).join("")); gd.appendChild(el("p",null,"<b>خطوات الهدف:</b>")); gd.appendChild(ol); }
  if(g.video){ var vw=el("div","video-wrap"); var vd=el("video"); vd.controls=true; vd.setAttribute("playsinline",""); vd.preload="metadata"; vd.src="assets/video/"+g.video; vd.style.width="100%"; vd.style.borderRadius="14px"; vd.onerror=function(){ vw.innerHTML="<div class=\"result-row\">"+ic("film",16)+" <span>الفيديو التوضيحي</span><b>يُضاف قريبًا</b></div>"; }; vw.appendChild(vd); var vdl=el("a","vid-dl",ic("dl",16)+" تحميل الفيديو"); vdl.href="assets/video/"+g.video; vdl.setAttribute("download",((bName()||"").replace(/[\\/:*?"<>|]/g,"")?(bName().replace(/[\\/:*?"<>|]/g,"")+"-"):"")+((g.title||g.video).replace(/[\\/:*?"<>|]/g,""))+".mp4"); vw.appendChild(vdl); gd.appendChild(vw); } else gd.appendChild(el("div","result-row",ic("film",16)+" <span>فيديو توضيحي للهدف</span><b>يُضاف قريبًا</b>"));
  if (g.video && /^\d{5}$/.test(String(g.code))) {
    var stepFigure=document.createElement("figure");
    stepFigure.style.cssText="margin:18px 0 0;";
    var stepCaption=document.createElement("figcaption");
    stepCaption.textContent="خطوات تنفيذ الهدف بالصور";
    stepCaption.style.cssText="font-weight:700;margin:0 0 8px;";
    var stepImg=document.createElement("img");
    stepImg.alt="شرح مصوّر لخطوات تنفيذ الهدف. الخطوات مكتوبة فوق الفيديو.";
    stepImg.decoding="async";
    stepImg.style.cssText="display:block;width:100%;height:auto;border-radius:14px;";
    stepFigure.append(stepCaption,stepImg);
    if (window.GoalStepImage) window.GoalStepImage.render(g).then(function(pic){
      if(!gd.isConnected) return;
      var src=URL.createObjectURL(pic.blob);
      stepImg.addEventListener("load",function(){URL.revokeObjectURL(src);},{once:true});
      stepImg.addEventListener("error",function(){URL.revokeObjectURL(src);stepFigure.remove();},{once:true});
      stepImg.width=pic.width; stepImg.height=pic.height; stepImg.src=src;
      gd.appendChild(stepFigure);
    }).catch(function(){});
  }
  sc.appendChild(gd);
  fetch("assets/worksheets/manifest.json").then(function(r){ return r.ok?r.json():{}; }).then(function(m){
    var w=m&&m[g.code]; if(!w||!w.n) return;
    var ws=el("div","section");
    ws.appendChild(el("h3",null,"ورقة عمل للطباعة"));
    ws.appendChild(el("p",null,"أوراق عمل تدعم هذا الهدف ("+w.n+"). اطبعوها على ورق A4 ودرّبوا الطفل عليها بجانب الأنشطة. تبدأ من الأسهل وتتدرج."));
    for(var i=1;i<=w.n;i++){
      var a=el("a","big-btn ghost","ورقة العمل "+i+" من "+w.n+" (PDF)");
      a.href="assets/worksheets/"+g.code+"-"+i+".pdf"; a.target="_blank"; a.rel="noopener"; a.style.display="block"; a.style.textAlign="center"; a.style.margin="6px 0"; a.style.textDecoration="none"; a.style.fontFamily="inherit"; a.style.color="var(--teal-deep)"; a.style.fontWeight="700";
      ws.appendChild(a);
    }
    sc.appendChild(ws);
  }).catch(function(){});
  root.appendChild(sc);
}

/* محرك الأنشطة */
function renderActivity(g, idx){
  var act=g.activities[idx];
  store.last={goal:g.id, act:act.id}; save();
  root.innerHTML="";
  var sc=el("div","screen");
  sc.appendChild(navRow(el("span","act-progress","النشاط "+(idx+1)+" من "+g.activities.length)));
  var card=el("div","prompt-card");
  var listen=el("button","listen",ic("spk",18)+" استمع للتعليمات");
  listen.style.cssText="background:#e6f4f2;color:var(--teal-deep);border-radius:99px;padding:10px 20px;font-weight:700";
  listen.onclick=function(){ playClip(act.ins); };
  if(act.ins) card.appendChild(listen);
  sc.appendChild(card);
  var stage=el("div"); sc.appendChild(stage);
  var fb=el("div","feedback"); sc.appendChild(fb);
  root.appendChild(sc);

  var st={wrong:0, answered:false};
  if(act.ins) laterPlay(function(){
    var a = curAudio, gen = audioGen;
    var fired = false;
    function go(){ if(fired) return; fired = true; if(gen === audioGen) playClip(act.ins); }
    if(a && !a.paused && !a.error){
      var h = function(){ a.removeEventListener("ended", h); a.removeEventListener("error", h); go(); };
      a.addEventListener("ended", h); a.addEventListener("error", h);
    } else go();
  },350);

  function record(){
    var prev=store.prog[act.id]||{};
    store.prog[act.id]={done:true,
      firstTry: prev.firstTry!==undefined ? (prev.firstTry||st.wrong===0) : st.wrong===0,
      wrong:(prev.wrong||0)+st.wrong, attempts:(prev.attempts||0)+1, at:new Date().toISOString()};
    save();
    if(GCODE && !VIEW_ONLY){ apiPost({action:"event", kind:"progress", goal_code:g.code||g.id, activity_id:(act.baseId||act.id), first_try:store.prog[act.id].firstTry, wrong:st.wrong}).catch(function(){}); }
  }
  function correct(){
    if(st.answered) return; st.answered=true;
    record();
    playFx("applause", function(){ playPraise(); }); confetti();
    fb.innerHTML="";
    fb.appendChild(el("div","stars",icStars()));
    fb.appendChild(el("div","msg","إجابة صحيحة! أحسنت "+ic("star",18)));
    var last = idx===g.activities.length-1;
    var nx=el("button","big-btn", last?ic("trophy",16)+" إنهاء الهدف":"التالي ◀");
    nx.onclick=function(){ stopAudio(); if(last){ celebrateGoal(g); } else { renderActivity(g, idx+1); } };
    fb.appendChild(nx);
    var retry=el("button","big-btn ghost",ic("refresh",16)+" إعادة النشاط");
    retry.onclick=function(){ stopAudio(); renderActivity(g, idx); };
    fb.appendChild(retry);
  }
  function wrong(tileEl){
    st.wrong++;
    if(tileEl){ tileEl.classList.add("wrong"); setTimeout(function(){ tileEl.classList.remove("wrong"); tileEl.disabled=true; },450); }
    playEncourage();
    fb.innerHTML="";
    fb.appendChild(el("div","msg enc","ما عليه، جرّب مرة ثانية"));
    if(st.wrong>=2){
      stage.querySelectorAll("[data-correct='1']").forEach(function(h){
        h.classList.add("hint"); setTimeout(function(){ h.classList.remove("hint"); },2500);
      });
    }
  }
  buildActivity(act, stage, card, correct, wrong);
}

function buildActivity(act, stage, card, correct, wrong){
  if(String(act.type).indexOf("g-")===0 && window.G8){ return G8.build(act,stage,card,correct,wrong,{el:el,shuffle:shuffle,toast:toast}); }
  var m={choose:buildChoose,"choose-multi":buildChooseMulti,"match-ref":buildMatchRef,count:buildCount,
    "match-pairs":buildPairs,place:buildPlace,sequence:buildSequence,missing:buildMissing,
    pattern:buildPattern,"odd-one-out":buildOdd,sort:buildSort,"sound-choose":buildSound}[act.type];
  if(m) m(act, stage, card, correct, wrong);
}

function digitTile(d){ return el("button","choice",d); }
function swatch(cid){
  var c=colorById(cid); var b=el("button","choice swatch");
  b.style.background=c.hex; b.title=c.name;
  if(cid==="white") b.style.border="4px solid #cfd8dc";
  return b;
}
function iconHTML(label){ return "<span class='cicon'>"+CICON(label)+"</span>"; }
function textTile(label){ var b=el("button","choice txt has-icon",iconHTML(label)+"<span class='ctxt'></span>"); b.querySelector(".ctxt").textContent=label; return b; }
function imgTile(src, alt){
  var b=el("button","choice"); b.appendChild(img(src,alt)); return b;
}
function habitatCard(hid){
  var h=habitatById(hid)||placeById(hid);
  var b=el("button","choice");
  b.appendChild(el("div",null,"<span style='font-size:2.4rem;color:var(--teal-deep)'>"+ic(h.icon||"pin",40)+"</span>"));
  b.appendChild(el("div","sub",h.name));
  return b;
}

function buildChoose(act, stage, card, correct, wrong){
  if(act.kind==="scene") card.appendChild(sceneSVG(act.scene, act.target));
  else if(act.kind==="color-name"){ var o=objectById(act.photo); var im=img(o.img,o.name); im.className="ref-img"; card.appendChild(im); }
  else if(act.kind==="habitat"){ var a=animalById(act.photo); var im2=img(a.img,a.name); im2.className="ref-img"; card.appendChild(im2); }
  var ch=el("div","choices");
  shuffle(act.choices).forEach(function(cid){
    var b;
    if(act.kind==="digit"||act.kind==="scene") b=digitTile(cid);
    else if(act.kind==="color"||act.kind==="color-name") b=swatch(cid);
    else if(act.kind==="animal"){ var an=animalById(cid); b=imgTile(an.img,an.name); }
    else if(act.kind==="tool"){ var tl=toolById(cid); b=imgTile(tl.img,tl.name); }
    else if(act.kind==="object"){ var ob=objectById(cid); b=imgTile(ob.img,ob.name); }
    else if(act.kind==="habitat") b=habitatCard(cid);
    else b=textTile(cid);
    if(cid===act.target) b.dataset.correct="1";
    b.onclick=function(){
      if(cid===act.target){ b.classList.add("correct"); correct(); }
      else wrong(b);
    };
    ch.appendChild(b);
  });
  stage.appendChild(ch);
}

function buildChooseMulti(act, stage, card, correct, wrong){
  var sel={};
  var ch=el("div","choices");
  shuffle(act.choices).forEach(function(cid){
    var b;
    if(act.kind==="text") b=textTile(cid);
    else { var an=animalById(cid); b=imgTile(an.img,an.name); }
    if(act.targets.indexOf(cid)>=0) b.dataset.correct="1";
    b.onclick=function(){
      if(sel[cid]){ delete sel[cid]; b.classList.remove("selected"); }
      else { sel[cid]=1; b.classList.add("selected"); }
    };
    ch.appendChild(b);
  });
  stage.appendChild(ch);
  var ok=el("button","big-btn",ic("check",16)+" خلصت الاختيار");
  ok.onclick=function(){
    var keys=Object.keys(sel);
    var good = keys.length===act.targets.length && keys.every(function(k){ return act.targets.indexOf(k)>=0; });
    if(good) correct();
    else { stage.querySelectorAll(".choice").forEach(function(c){ c.classList.remove("selected"); }); sel={}; wrong(null); }
  };
  stage.appendChild(ok);
}

function buildMatchRef(act, stage, card, correct, wrong){
  if(act.kind==="digit") card.appendChild(el("div","ref",act.target));
  else if(act.kind==="color"){ var s=swatch(act.target); s.style.pointerEvents="none"; s.style.margin="0 auto"; s.style.width="120px"; card.appendChild(s); }
  else if(act.kind==="tool"){ var tl=toolById(act.target); var im=img(tl.img,tl.name); im.className="ref-img"; card.appendChild(im); }
  var ch=el("div","choices");
  shuffle(act.choices).forEach(function(cid){
    var b;
    if(act.kind==="digit") b=digitTile(cid);
    else if(act.kind==="color") b=swatch(cid);
    else { var t2=toolById(cid); b=imgTile(t2.img,t2.name); }
    if(cid===act.target) b.dataset.correct="1";
    b.onclick=function(){ if(cid===act.target){ b.classList.add("correct"); correct(); } else wrong(b); };
    ch.appendChild(b);
  });
  stage.appendChild(ch);
}

function buildCount(act, stage, card, correct, wrong){
  var o=objectById(act.obj);
  var cs=el("div","count-stage");
  for(var i=0;i<act.n;i++) cs.appendChild(img(o.img,o.name));
  card.appendChild(cs);
  var ch=el("div","choices");
  shuffle(act.choices).forEach(function(d){
    var b=digitTile(d);
    if(d===PKG.digits[act.n-1]) b.dataset.correct="1";
    b.onclick=function(){ if(b.dataset.correct){ b.classList.add("correct"); correct(); } else wrong(b); };
    ch.appendChild(b);
  });
  stage.appendChild(ch);
}

function buildPairs(act, stage, card, correct, wrong){
  var leftSel=null, remaining=act.pairs.length;
  var wrap=el("div","choices"); wrap.style.gridTemplateColumns="1fr 1fr";
  var colL=el("div"), colR=el("div");
  colL.style.cssText="display:grid;gap:12px"; colR.style.cssText="display:grid;gap:12px";
  var rights=shuffle(act.pairs);
  act.pairs.forEach(function(p, i){
    var lb;
    if(act.kind==="num-qty") lb=el("button","tile",p.a);
    else if(act.kind==="text"){ lb=el("button","tile icon-tile",iconHTML(p.a)+"<span class='ctxt'></span>"); lb.querySelector(".ctxt").textContent=p.a; }
    else if(act.kind==="animal-habitat"){ var an=animalById(p.a); lb=el("button","tile"); lb.appendChild(img(an.img,an.name)); }
    else { var tl=toolById(p.a); lb=el("button","tile"); lb.appendChild(img(tl.img,tl.name)); }
    lb.dataset.k=i;
    lb.onclick=function(){
      colL.querySelectorAll(".tile").forEach(function(x){x.classList.remove("selected");});
      leftSel=i; lb.classList.add("selected");
    };
    colL.appendChild(lb);
  });
  rights.forEach(function(p){
    var i=act.pairs.indexOf(p);
    var rb;
    if(act.kind==="num-qty"){
      rb=el("button","tile");
      var box=el("div"); box.style.cssText="display:flex;flex-wrap:wrap;gap:3px;justify-content:center;max-width:90px";
      var o=objectById(p.b.obj);
      for(var k=0;k<p.b.n;k++){ var m=img(o.img,""); m.style.cssText="width:26px;height:26px;object-fit:contain"; box.appendChild(m); }
      rb.appendChild(box);
    }
    else if(act.kind==="animal-habitat") rb=habitatCard(p.b);
    else if(act.kind==="text"){ rb=el("button","tile icon-tile",iconHTML(p.b)+"<span class='ctxt'></span>"); rb.querySelector(".ctxt").textContent=p.b; }
    else rb=el("button","tile","<span style='font-size:1rem'>"+p.b+"</span>");
    rb.dataset.k=i;
    rb.onclick=function(){
      if(leftSel===null){ toast("اختر من العمود الأول أولًا"); return; }
      if(Number(leftSel)===i){
        var lt=colL.querySelector("[data-k='"+i+"']");
        lt.classList.add("correct"); rb.classList.add("correct");
        lt.disabled=true; rb.disabled=true;
        leftSel=null; remaining--;
        if(remaining===0) correct();
      } else { leftSel=null; colL.querySelectorAll(".tile").forEach(function(x){x.classList.remove("selected");}); wrong(null); }
    };
    colR.appendChild(rb);
  });
  wrap.appendChild(colL); wrap.appendChild(colR);
  stage.appendChild(wrap);
}

function buildPlace(act, stage, card, correct, wrong){
  var targetTile;
  if(act.kind==="digit-to-group") targetTile=el("div","tile",act.target);
  else if(act.kind==="animal-to-habitat"){ var an=animalById(act.target); targetTile=el("div","tile"); targetTile.appendChild(img(an.img,an.name)); }
  else { var tl=toolById(act.target); targetTile=el("div","tile"); targetTile.appendChild(img(tl.img,tl.name)); }
  targetTile.draggable=true;
  var tray=el("div","tray"); tray.appendChild(targetTile); stage.appendChild(tray);
  stage.appendChild(el("p",null,"اضغط العنصر ثم اضغط المكان المناسب، أو اسحبه إليه."));
  var bins=el("div","bins");
  act.groups.forEach(function(grp, gi){
    var bin=el("div","bin");
    if(act.kind==="digit-to-group"){
      var box=el("div","count-stage"); var o=objectById(grp.obj);
      for(var k=0;k<grp.n;k++){ var m=img(o.img,""); m.style.cssText="width:34px;height:34px"; box.appendChild(m); }
      bin.appendChild(box);
      if(gi===act.correct) bin.dataset.correct="1";
    } else {
      var h=habitatById(grp)||placeById(grp);
      bin.appendChild(el("h4",null,ic(h.icon||"pin",18)+" "+h.name));
      var expected = act.kind==="animal-to-habitat" ? animalById(act.target).habitat : toolById(act.target).place;
      if(grp===expected) bin.dataset.correct="1";
    }
    function placeIt(){
      if(bin.dataset.correct==="1"){
        bin.classList.add("over");
        var pl=bin.querySelector(".placed"); if(!pl){ pl=el("div","placed"); bin.appendChild(pl); }
        pl.appendChild(targetTile); correct();
      } else wrong(null);
    }
    bin.onclick=placeIt;
    bin.ondragover=function(e){ e.preventDefault(); };
    bin.ondrop=function(e){ e.preventDefault(); placeIt(); };
    bins.appendChild(bin);
  });
  stage.appendChild(bins);
}

function buildSequence(act, stage, card, correct, wrong){
  var slots=el("div","seq-row"+(act.items.some(function(d){return String(d).length>10;})?" seq-col":""));
  var order=[];
  act.items.forEach(function(){ slots.appendChild(el("div","seq-slot","؟")); });
  stage.appendChild(slots);
  var tray=el("div","tray");
  var pool=shuffle(act.items);
  pool.forEach(function(d){
    var t=el("button","tile icon-tile",iconHTML(d)+"<span class='ctxt'></span>"); t.querySelector(".ctxt").textContent=d;
    t.onclick=function(){
      var expected=act.items[order.length];
      if(d===expected){
        order.push(d); t.disabled=true; t.classList.add("correct");
        var sl=slots.children[order.length-1]; sl.textContent=d; sl.classList.add("filled");
        if(order.length===act.items.length) correct();
      } else wrong(null);
    };
    tray.appendChild(t);
  });
  stage.appendChild(tray);
  var isDigits=act.items.every(function(x){ return /^[٠-٩]+$/.test(x); });
  stage.appendChild(el("p",null,isDigits? "اضغط الأرقام بالترتيب من الأصغر إلى الأكبر." : "اضغط الخطوات بالترتيب الصحيح."));
}

function buildMissing(act, stage, card, correct, wrong){
  var row=el("div","seq-row"+(act.seq.some(function(d){return String(d).length>10;})?" seq-col":""));
  act.seq.forEach(function(d){
    var s=el("div","seq-slot"+(d==="?"?"":" filled"), d==="?"?"؟":d);
    row.appendChild(s);
  });
  card.appendChild(row);
  var isTxt=(act.kind==="text")||!/^[0-9٠-٩]+$/.test(String(act.answer));
  var ch=el("div","choices"+(isTxt?" txt-choices":""));
  shuffle(act.choices).forEach(function(d){
    var b=(isTxt?textTile(d):digitTile(d));
    if(d===act.answer) b.dataset.correct="1";
    b.onclick=function(){
      if(d===act.answer){ b.classList.add("correct"); row.querySelector(".seq-slot:not(.filled)").textContent=d; row.querySelector(".seq-slot:not(.filled)").classList.add("filled"); correct(); }
      else wrong(b);
    };
    ch.appendChild(b);
  });
  stage.appendChild(ch);
}

function buildPattern(act, stage, card, correct, wrong){
  var row=el("div","seq-row");
  act.seq.forEach(function(cid){
    var s=el("div","seq-slot");
    if(cid==="?"){ s.textContent="؟"; s.dataset.slot="1"; }
    else { s.style.background=colorById(cid).hex; s.classList.add("filled"); if(cid==="white") s.style.border="3px solid #cfd8dc"; }
    row.appendChild(s);
  });
  card.appendChild(row);
  var ch=el("div","choices");
  shuffle(act.choices).forEach(function(cid){
    var b=swatch(cid);
    if(cid===act.answer) b.dataset.correct="1";
    b.onclick=function(){
      if(cid===act.answer){
        b.classList.add("correct");
        var sl=row.querySelector("[data-slot='1']"); sl.textContent=""; sl.style.background=colorById(cid).hex; sl.classList.add("filled");
        correct();
      } else wrong(b);
    };
    ch.appendChild(b);
  });
  stage.appendChild(ch);
}

function buildOdd(act, stage, card, correct, wrong){
  var ch=el("div","choices");
  shuffle(act.items).forEach(function(cid){
    var b;
    if(act.kind==="text") b=textTile(cid);
    else { var an=animalById(cid); b=imgTile(an.img,an.name); }
    if(cid===act.answer) b.dataset.correct="1";
    b.onclick=function(){ if(cid===act.answer){ b.classList.add("correct"); correct(); } else wrong(b); };
    ch.appendChild(b);
  });
  stage.appendChild(ch);
}

function buildSort(act, stage, card, correct, wrong){
  var remaining=act.items.length, selected=null;
  var tray=el("div","tray"); stage.appendChild(tray);
  var bins=el("div","bins");
  act.bins.forEach(function(bid){
    var bin=el("div","bin");
    var label, emoji=ic("pin",18);
    if(act.kind==="text"){ label=bid[1]; bin.dataset.tid=bid[0]; emoji=CICON(bid[1]); }
    else if(act.kind==="color-obj"){ var c=colorById(bid); label=c.name; bin.style.borderColor=c.hex; bin.style.background=c.hex+"22"; }
    else if(act.kind==="animal-habitat"){ var h=habitatById(bid); label=h.name; emoji=ic(h.icon,18); }
    else { var p=placeById(bid); label=p.name; emoji=ic(p.icon,18); }
    bin.appendChild(el("h4",null,emoji+" "+label));
    bin.dataset.bin=(act.kind==="text")? bid[0] : bid;
    bin.onclick=function(){
      if(!selected){ toast("اختر عنصرًا من الأعلى أولًا"); return; }
      placeInto(bin, selected); selected=null;
      tray.querySelectorAll(".tile").forEach(function(x){x.classList.remove("selected");});
    };
    bin.ondragover=function(e){ e.preventDefault(); };
    bin.ondrop=function(e){ e.preventDefault(); if(currentDrag){ placeInto(bin, currentDrag); currentDrag=null; } };
    bins.appendChild(bin);
  });
  stage.appendChild(bins);
  var currentDrag=null;
  function placeInto(bin, tile){
    var itemId=tile.dataset.item;
    var right = act.kind==="text" ? tile.dataset.tbin : act.kind==="color-obj" ? objectById(itemId).color : act.kind==="animal-habitat" ? animalById(itemId).habitat : toolById(itemId).place;
    if(right===bin.dataset.bin){
      var pl=bin.querySelector(".placed"); if(!pl){ pl=el("div","placed"); bin.appendChild(pl); }
      pl.appendChild(tile); tile.classList.remove("selected");
      remaining--; if(remaining===0) correct();
    } else wrong(null);
  }
  shuffle(act.items).forEach(function(iid){
    var t=el("button","tile");
    if(act.kind==="text"){ t.classList.add("icon-tile"); t.innerHTML=iconHTML(iid[0])+"<span class='ctxt'></span>"; t.querySelector(".ctxt").textContent=iid[0]; t.dataset.tbin=iid[1]; t.dataset.item=iid[0]; }
    else { var node;
    if(act.kind==="color-obj") node=objectById(iid); else if(act.kind==="animal-habitat") node=animalById(iid); else node=toolById(iid);
    t.appendChild(img(node.img,node.name));
    t.dataset.item=iid; }
    t.draggable=true;
    t.dataset.correct="0";
    t.onclick=function(){
      if(selected===t){ selected=null; t.classList.remove("selected"); return; }
      tray.querySelectorAll(".tile").forEach(function(x){x.classList.remove("selected");});
      selected=t; t.classList.add("selected");
    };
    t.ondragstart=function(){ currentDrag=t; };
    tray.appendChild(t);
  });
  stage.appendChild(el("p",null,"اضغط عنصرًا ثم اضغط مجموعته، أو اسحبه إليها."));
}

function buildSound(act, stage, card, correct, wrong){
  var pb=el("button","big-btn gold",ic("spk",18)+" اسمع الصوت");
  pb.onclick=function(){ playTracked("assets/audio/sfx/"+act.sound); };
  card.appendChild(pb);
  var ch=el("div","choices");
  shuffle(act.choices).forEach(function(cid){
    var an=animalById(cid);
    var b=imgTile(an.img,an.name);
    if(cid===act.target) b.dataset.correct="1";
    b.onclick=function(){ if(cid===act.target){ b.classList.add("correct"); correct(); } else wrong(b); };
    ch.appendChild(b);
  });
  stage.appendChild(ch);
}

/* مشهد حياتي: باص برقم */
function sceneSVG(kind, digit){
  var w=el("div"); w.style.cssText="margin:10px auto;max-width:280px";
  w.innerHTML="<svg viewBox='0 0 280 170' xmlns='http://www.w3.org/2000/svg'>"+
    "<rect x='20' y='30' width='240' height='100' rx='18' fill='#0e8791'/>"+
    "<rect x='38' y='48' width='60' height='38' rx='8' fill='#bfe8e4'/>"+
    "<rect x='110' y='48' width='60' height='38' rx='8' fill='#bfe8e4'/>"+
    "<rect x='182' y='48' width='60' height='38' rx='8' fill='#ffffff'/>"+
    "<text x='212' y='80' font-size='34' font-weight='700' fill='#0e8791' text-anchor='middle' font-family='Tajawal,Arial'>"+digit+"</text>"+
    "<circle cx='75' cy='138' r='20' fill='#2b3538'/><circle cx='205' cy='138' r='20' fill='#2b3538'/>"+
    "<circle cx='75' cy='138' r='8' fill='#f5c542'/><circle cx='205' cy='138' r='8' fill='#f5c542'/>"+
    "</svg>";
  return w;
}

/* إكمال الهدف + تقييم ولي الأمر */
function celebrateGoal(g){
  var ids=completeIds(); var cid=ids[Math.floor(Math.random()*ids.length)];
  playFx("applause", function(){ playClip(cid); });
  confetti(); setTimeout(confetti, 900);
  root.innerHTML="";
  var sc=el("div","screen");
  sc.appendChild(navRow());
  var sec=el("div","section"); sec.style.textAlign="center";
  sec.appendChild(el("div",null,"<span style='color:#b8860b'>"+ic("trophy",72)+"</span>"));
  sec.appendChild(el("h3",null,"ما شاء الله! أكملت هدف: "+g.title));
  var s=goalStats(g);
  sec.appendChild(el("p",null,"أنجز "+bName()+" "+s.total+" نشاطًا • إجابات صحيحة من أول محاولة: "+s.first+" • بعد إعادة المحاولة: "+s.retry));
  sc.appendChild(sec);

  var as=el("div","section");
  as.appendChild(el("h3",null,ic("note",20)+" تقييم ولي الأمر لهذا الهدف"));
  as.appendChild(el("p",null,"ملاحظة: إكمال النشاط بعد عدة محاولات لا يعني بالضرورة إتقان المهارة. اختر درجة من ٠ إلى ٤ تصف أداء المستفيد فعلًا:"));
  var chosen=-1;
  PKG.assessmentOptions.forEach(function(opt, i){
    var b=el("button","assess-opt","<span class='dot'></span><span>"+opt+"</span>");
    b.onclick=function(){
      chosen=i;
      as.querySelectorAll(".assess-opt").forEach(function(x){x.classList.remove("selected");});
      b.classList.add("selected");
    };
    as.appendChild(b);
  });
  var ta=el("textarea"); ta.placeholder="ملاحظات ولي الأمر (اختياري)"; as.appendChild(ta);
  var sv=el("button","big-btn",ic("save",16)+" حفظ التقييم والمتابعة");
  sv.onclick=function(){
    if(chosen<0){ toast("اختر مستوى الأداء أولًا"); return; }
    store.assess[g.id]={level:chosen, notes:ta.value.trim(), at:new Date().toISOString()};
    save();
    if(GCODE && !VIEW_ONLY){ apiPost({action:"event", kind:"assessment", goal_code:g.code||g.id, level:chosen}).catch(function(){}); }
    toast("حُفظ التقييم"); renderHome();
  };
  as.appendChild(sv);
  var skip=el("button","big-btn ghost","تخطي الآن");
  skip.onclick=function(){ renderHome(); };
  as.appendChild(skip);
  sc.appendChild(as);
  root.appendChild(sc);
}

/* التقرير الأسبوعي */
function renderReport(){
  root.innerHTML="";
  var sc=el("div","screen");
  sc.appendChild(navRow());
  var sheet=el("div","report-sheet"); sheet.id="report-sheet";
  var lg=img("logo.png","تدريب عن بعد"); lg.style.cssText="height:64px;display:block;margin:0 auto";
  sheet.appendChild(lg);
  sheet.appendChild(el("h2",null,"التقرير الأسبوعي للمستفيد"));
  sheet.appendChild(el("p",null,"<div style='text-align:center;color:#5b7a76'>"+"تدريب عن بعد<br>"+PKG.pageTitle+" • "+PKG.week+"<br>تاريخ التقرير: "+new Date().toLocaleDateString("ar-SA")+"</div>"));
  var firstNameOnly = bName();
  sheet.appendChild(el("p",null,"<div style='text-align:center;font-weight:700'>المستفيد: "+firstNameOnly+"</div>"));
  var tb=el("table","report-table");
  tb.innerHTML="<colgroup><col class='c-goal'><col class='c-wide'><col class='c-num'><col class='c-num'><col class='c-num'><col class='c-num'><col class='c-wide'></colgroup><tr><th>الهدف</th><th>الأنشطة المكتملة</th><th>صحيح من أول محاولة</th><th>صحيح بعد إعادة</th><th>محاولات خاطئة</th><th>نسبة الإنجاز</th><th>تقييم ولي الأمر</th></tr>";
  PKG.goals.forEach(function(g){
    var s=GCODE?goalWeekStats(g):goalStats(g);
    var pct=s.total?Math.round(s.done/s.total*100):0;
    var a=store.assess[g.id];
    var lvl=a? PKG.assessmentOptions[a.level] : "—";
    tb.appendChild(el("tr",null,"<td style='text-align:right'>"+g.title+"</td><td>"+s.done+"/"+s.total+"</td><td>"+s.first+"</td><td>"+s.retry+"</td><td>"+s.wrong+"</td><td>"+pct+"٪</td><td>"+lvl+"</td>"));
  });
  sheet.appendChild(tb);
  var notes=PKG.goals.map(function(g){ var a=store.assess[g.id]; return a&&a.notes? "<p><b>"+g.title+":</b> "+a.notes.replace(/</g,"&lt;")+"</p>" : ""; }).join("");
  if(notes) sheet.appendChild(el("div",null,"<h3 style='color:#0b6b73'>ملاحظات ولي الأمر</h3>"+notes));
  sheet.appendChild(el("p",null,"<div style='color:#5b7a76;font-size:.85rem;text-align:center'>"+PKG.tagline+"</div>"));
  sc.appendChild(sheet);

  var dl=el("button","big-btn",ic("dl",18)+" تحميل التقرير PDF");
  dl.onclick=function(){ makePDF(dl); };
  sc.appendChild(dl);
  var sh=el("button","big-btn gold",ic("share",18)+" مشاركة عبر واتساب");
  sh.onclick=function(){ shareReport(sh); };
  sc.appendChild(sh);
  sc.appendChild(el("p",null,"<div style='font-size:.8rem;color:#5b7a76;text-align:center'>التقرير يُنشأ ويُحفظ على جهازك فقط ولا يُرسل لأي جهة دون أن تشاركه بنفسك.</div>"));
  root.appendChild(sc);
}

var pdfBlobCache=null;
function makePDF(btn, cb){
  btn.disabled=true; btn.innerHTML="جاري إنشاء الملف...";
  var sheet=document.getElementById("report-sheet");
  html2canvas(sheet,{scale:2,backgroundColor:"#ffffff",useCORS:true}).then(function(canvas){
    var imgData=canvas.toDataURL("image/jpeg",0.92);
    var wmm=210, hmm=Math.max(297, 20 + canvas.height*(wmm-20)/canvas.width);
    var pdf=new jspdf.jsPDF({orientation:"p",unit:"mm",format:[wmm,hmm]});
    pdf.addImage(imgData,"JPEG",10,10,wmm-20,hmm-20);
    pdfBlobCache=pdf.output("blob");
    btn.disabled=false; btn.innerHTML=ic("dl",18)+" تحميل التقرير PDF";
    if(cb){ cb(pdfBlobCache); return; }
        pdf.save("تقرير-"+(PKG.week||"أسبوعي")+"-"+bName()+".pdf");
  }).catch(function(e){
    btn.disabled=false; btn.innerHTML=ic("dl",18)+" تحميل التقرير PDF";
    toast("تعذر إنشاء PDF على هذا الجهاز");
  });
}
function shareReport(btn){
  var text="تقرير "+PKG.pageTitle+" ("+PKG.week+") للمستفيد "+bName()+" — تدريب عن بعد";
  makePDF(btn, function(blob){
    var file=new File([blob],"تقرير-أسبوعي.pdf",{type:"application/pdf"});
    if(navigator.canShare && navigator.canShare({files:[file]})){
      navigator.share({files:[file], text:text}).catch(function(){});
    } else {
      var url=URL.createObjectURL(blob);
      var a=el("a"); a.href=url; a.download="تقرير-أسبوعي.pdf"; a.click();
      window.open("https://wa.me/?text="+encodeURIComponent(text+" (أرفق ملف الـPDF الذي تم تحميله)"),"_blank");
    }
  });
}

/* الإعدادات */
function renderSettings(){
  root.innerHTML="";
  var sc=el("div","screen");
  sc.appendChild(navRow());
  var sec=el("div","section");
  sec.appendChild(el("h3",null,ic("gear",20)+" الإعدادات"));
  var nm=el("div","settings-row");
  nm.appendChild(el("span",null,"<div>اسم المستفيد</div><div style='font-size:.78rem;color:#5b7a76'>يُحفظ على هذا الجهاز فقط، ويظهر في الترحيب والتقرير</div>"));
  var nwrap=el("div"); nwrap.style.cssText="display:flex;gap:8px;align-items:center";
  var inp=el("input"); inp.type="text"; inp.maxLength=30; inp.placeholder="الاسم الأول"; inp.value=bName(); inp.setAttribute("aria-label","اسم المستفيد");
  inp.style.cssText="font-family:inherit;font-size:1rem;padding:10px 12px;border-radius:12px;border:1.5px solid #cfe3e0;width:128px;text-align:right;background:#fbfdfd;color:var(--ink)";
  function saveName(){ var t=(PKG.beneficiary&&PKG.beneficiary.token)||""; var v=inp.value.trim(); try{ if(t){ if(v) localStorage.setItem("obour:name:"+t,v); else localStorage.removeItem("obour:name:"+t); } }catch(e){} toast("تم حفظ الاسم"); }
  inp.onchange=saveName; inp.onfocus=function(){ inp.select(); };
  var svb=el("button",null,"حفظ"); svb.style.cssText="background:var(--teal);color:#fff;border-radius:99px;padding:10px 18px;font-weight:700;font-size:.9rem"; svb.onclick=saveName;
  nwrap.appendChild(inp); nwrap.appendChild(svb); nm.appendChild(nwrap); sec.appendChild(nm);
  function sw(label, key, desc){
    var row=el("div","settings-row");
    row.appendChild(el("span",null,"<div>"+label+"</div><div style='font-size:.78rem;color:#5b7a76'>"+desc+"</div>"));
    var b=el("button","switch"+(store.settings[key]?" on":"")); b.setAttribute("aria-label",label);
    b.onclick=function(){ store.settings[key]=!store.settings[key]; b.classList.toggle("on"); save(); };
    row.appendChild(b);
    return row;
  }
  var vr=el("div","settings-row");
  vr.appendChild(el("span",null,ic("spk",18)+" مستوى الصوت"));
  var rng=el("input"); rng.type="range"; rng.min=0; rng.max=100; rng.value=Math.round(store.settings.vol*100);
  rng.oninput=function(){ store.settings.vol=rng.value/100; save(); };
  vr.appendChild(rng); sec.appendChild(vr);
  sec.appendChild(sw("كتم المؤثرات الصوتية","muteFx","يوقف التصفيق والمؤثرات، ويبقي صوت التعليمات"));
  sec.appendChild(sw("إيقاف الاحتفالات البصرية","noFx","للمستفيدين ذوي الحساسية الحسية: بلا نجوم ولا قصاصات"));
  sec.appendChild(sw("الصوت البديل (قراءة المتصفح)","tts","يُستخدم فقط عند غياب ملف صوتي مسجل"));
  if(GCODE){
    var REM_VAPID="BGyx9s_3HWCvEzbrGYLA9P2CDRt2IYv2G1tihzRq8R7ygkKq3omFObbpSFW8iJYj07Myd1wHygYJVDQE3B1L5zY";
    function u8rem(b64){ var p="=".repeat((4-b64.length%4)%4), sx=atob((b64+p).replace(/-/g,"+").replace(/_/g,"/")); return Uint8Array.from(sx,function(c){return c.charCodeAt(0);}); }
    function pushOk(){ return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }
    var iosDev=/iphone|ipad|ipod/i.test(navigator.userAgent), isStd=window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
    var rr=el("div","settings-row");
    var hint=(iosDev&&!isStd)?"على آيفون: ثبّت البرنامج على الشاشة الرئيسية أولًا، ثم فعّل التذكير من داخله":"إشعار صوتي يوميًا ٩ صباحًا و٤ عصرًا إذا لم يتدرّب طفلك بعد، ويصل حتى والتطبيق مغلق";
    rr.appendChild(el("span",null,"<div>تذكير بوقت التدريب</div><div style='font-size:.78rem;color:#5b7a76'>"+hint+"</div>"));
    var rbtn=el("button","switch"); rbtn.setAttribute("aria-label","تذكير بوقت التدريب");
    var rbusy=false;
    if(pushOk()){ navigator.serviceWorker.ready.then(function(reg){ return reg.pushManager.getSubscription(); }).then(function(sub){ rbtn.classList.toggle("on",!!(sub&&Notification.permission==="granted")); }).catch(function(){}); }
    rbtn.onclick=function(){
      if(rbusy) return;
      if(!pushOk()){ toast((iosDev&&!isStd)?"ثبّت البرنامج على الشاشة الرئيسية أولًا":"هذا المتصفح لا يدعم الإشعارات"); return; }
      rbusy=true;
      navigator.serviceWorker.ready.then(function(reg){
        return reg.pushManager.getSubscription().then(function(sub){
          if(sub){ var ep=sub.endpoint;
            return sub.unsubscribe().then(function(){ return apiPost({action:"push-unsub",endpoint:ep}); }).then(function(){ rbtn.classList.remove("on"); toast("توقف تذكير وقت التدريب"); });
          }
          return Notification.requestPermission().then(function(perm){
            if(perm!=="granted"){ toast("لم يتم السماح بالإشعارات"); return; }
            return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8rem(REM_VAPID)}).then(function(s2){
              return apiPost({action:"push-sub",sub:s2.toJSON()}).then(function(r){ if(!r||!r.ok) throw 0; rbtn.classList.add("on"); toast("تم تفعيل التذكير — يصلك ٩ صباحًا و٤ عصرًا إذا لم يتدرّب طفلك بعد"); });
            });
          });
        });
      }).catch(function(){ toast("تعذر التفعيل، جرّب مرة أخرى"); }).then(function(){ rbusy=false; });
    };
    rr.appendChild(rbtn); sec.appendChild(rr);
  }
  var rs=el("div","settings-row");
  rs.appendChild(el("span",null,"<div>إعادة البدء من الصفر</div><div style='font-size:.78rem;color:#5b7a76'>يمسح كل التقدم والإجابات والتقييمات، ويبقي الاسم والإعدادات</div>"));
  var rb=el("button",null,"إعادة البدء");
  rb.setAttribute("aria-label","إعادة البدء من الصفر");
  rb.style.cssText="background:#fff;color:#c0392b;border:1.5px solid #c0392b;border-radius:99px;padding:10px 18px;font-weight:700;font-size:.9rem;font-family:inherit;white-space:nowrap";
  var armed=false, armTimer=null;
  function disarm(){ armed=false; rb.textContent="إعادة البدء"; rb.style.background="#fff"; rb.style.color="#c0392b"; }
  rb.onclick=function(){
    if(!armed){ armed=true; rb.textContent="متأكد؟ اضغط مرة ثانية"; rb.style.background="#c0392b"; rb.style.color="#fff";
      armTimer=setTimeout(disarm,4000); return; }
    clearTimeout(armTimer);
    store={prog:{}, assess:{}, settings:store.settings, last:null, startedAt:new Date().toISOString(), epoch:DATA_EPOCH};
    save();
    toast("تم مسح التقدم — نبدأ من جديد");
    renderHome();
  };
  rs.appendChild(rb); sec.appendChild(rs);
  sc.appendChild(sec);
  var back=el("button","big-btn","رجوع ←");
  back.onclick=function(){ renderHome(); };
  sc.appendChild(back);
  root.appendChild(sc);
}

/* الشاشة الختامية */
function renderClosing(){
  root.innerHTML="";
  var sc=el("div","screen");
  var ch=el("div","closing-hero");
  var bn=img("banner.jpg","تدريب عن بعد - معاً نواصل رحلة التعلم أينما كنا"); bn.className="banner"; ch.appendChild(bn);
  ch.appendChild(el("div","tagline-frame",PKG.tagline));
  var ls=el("button","listen",ic("spk",18)+" استمع"); ls.style.cssText="background:var(--gold-soft);color:#5a4303;border-radius:99px;padding:12px 26px;font-weight:700";
  ls.onclick=function(){ playClip("closing-tagline"); };
  ch.appendChild(ls);
  sc.appendChild(ch);
  var back=el("button","big-btn",ic("home",18)+" العودة للصفحة الرئيسية");
  back.onclick=function(){ renderHome(); };
  sc.appendChild(back);
  root.appendChild(sc);
  laterPlay(function(){ playClip("closing-tagline"); },600);
}

function boot(){
/* روابط عميقة للاختبار والمعاينة */
var dg=qs.get("g"), da=qs.get("a"), dsc=qs.get("screen");
if(dsc==="closing") renderClosing();
else if(dsc==="report") renderReport();
else if(dg){ var g0=goalById(dg); if(g0){ if(dsc==="intro") renderGoalIntro(g0); else renderActivity(g0, Math.min(parseInt(da||"0",10)||0, g0.activities.length-1)); } else renderHome(); }
else renderHome();
}
  function linkRequired(unavailable){
    root.textContent = "";
    var sc = el("div", "screen");
    var title = el("h2", null, unavailable ? "تعذّر فتح رابط التدريب" : "افتحوا رابط التدريب الخاص بكم");
    var message = el("p", null, unavailable
      ? "تأكدوا من الاتصال وافتحوا الرابط الكامل اللي وصلكم من الأخصائي. لو لسه مش بيفتح، تواصلوا مع الأخصائي."
      : "الحقيبة التدريبية بتفتح من الرابط اللي وصلكم من الأخصائي فقط.");
    sc.appendChild(title);
    sc.appendChild(message);
    if (!unavailable) {
      var a = el("a", "big-btn ghost", "دخول الأخصائيين");
      a.href = "dashboard.html";
      sc.appendChild(a);
    }
    root.appendChild(sc);
  }
  if(!GCODE){ linkRequired(false); return; }
  consentThen(function(){
    apiPost({action:"package"}).then(function(p){
      if(!p || !p.name || !Array.isArray(p.goals)) throw new Error("Package unavailable");
      PKG = serverPackage(p);
      boot();
    }).catch(function(){ linkRequired(true); });
  });
})();
