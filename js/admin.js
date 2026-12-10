/* لوحة تحكم الأخصائي - تدريب عن بعد */
(function(){
"use strict";
var DEF = window.OBOUR_DEFAULT_PACKAGE;
var AUD = window.OBOUR_AUDIO_TEXT || {};
var root = document.getElementById("adm");
var AKEY="obour:admin:v1";
function loadAdm(){ try{ var s=JSON.parse(localStorage.getItem(AKEY)); if(s) return s; }catch(e){}
  return {passHash:null, beneficiaries:[], overrides:{}, packages:{}, gh:null};
}
var ADM=loadAdm();
function save(){ try{ localStorage.setItem(AKEY,JSON.stringify(ADM)); }catch(e){ toast("مساحة التخزين ممتلئة"); } }
function el(t,c,h){ var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e; }
function toast(m){ var t=el("div","toast",m); document.body.appendChild(t); setTimeout(function(){t.remove();},2600); }
function sha(s){ return crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)).then(function(b){
  return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0");}).join(""); }); }
function uid(){ return "b-"+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4); }
function getPkg(tok){
  if(ADM.packages[tok]) return ADM.packages[tok];
  var p=JSON.parse(JSON.stringify(DEF));
  return p;
}
function appUrl(tok){ return location.href.replace(/admin\.html.*$/,"index.html?b="+tok); }

/* حارس كلمة المرور (حماية على الجهاز - انظر التنبيه) */
function gate(){
  root.innerHTML="";
  var sc=el("div","screen");
  var box=el("div","section"); box.style.maxWidth="420px"; box.style.margin="40px auto";
  var lg=el("img"); lg.src="assets/img/logo.png"; lg.style.cssText="height:70px;display:block;margin:0 auto 10px";
  box.appendChild(lg);
  box.appendChild(el("h3",null,"لوحة تحكم الأخصائي"));
  if(!ADM.passHash){
    box.appendChild(el("p",null,"أول دخول: أنشئ كلمة مرور لهذه اللوحة على هذا الجهاز."));
    var i1=el("input"); i1.type="password"; i1.placeholder="كلمة مرور جديدة";
    var i2=el("input"); i2.type="password"; i2.placeholder="تأكيد كلمة المرور";
    box.appendChild(i1); box.appendChild(i2);
    var b=el("button","big-btn","إنشاء ودخول");
    b.onclick=function(){
      if(i1.value.length<6){ toast("٦ أحرف على الأقل"); return; }
      if(i1.value!==i2.value){ toast("غير متطابقتين"); return; }
      sha(i1.value).then(function(h){ ADM.passHash=h; save(); render(); });
    };
    box.appendChild(b);
  } else {
    var i=el("input"); i.type="password"; i.placeholder="كلمة المرور";
    box.appendChild(i);
    var b=el("button","big-btn","دخول");
    b.onclick=function(){ sha(i.value).then(function(h){ if(h===ADM.passHash) render(); else toast("كلمة مرور غير صحيحة"); }); };
    box.appendChild(b);
    i.addEventListener("keydown",function(e){ if(e.key==="Enter") b.click(); });
  }
  box.appendChild(el("div","warn","تنبيه تقني: الاستضافة ثابتة، لذا الحماية هنا على مستوى هذا الجهاز والمتصفح. لا تشارك رابط اللوحة، واستخدم كلمة مرور قوية. للحماية الكاملة على الخادم راجع ملاحظات التسليم."));
  sc.appendChild(box);
  root.appendChild(sc);
}

function render(tab){
  tab=tab||"bens";
  root.innerHTML="";
  var sc=el("div","screen");
  var top=el("div","topbar");
  var lg=el("img"); lg.src=ADM.overrides.logo||"assets/img/logo.png"; lg.className="logo"; top.appendChild(lg);
  top.appendChild(el("div","titles","<h1>لوحة تحكم الأخصائي</h1><p>تدريب عن بعد</p>"));
  var out=el("button","icon-btn","🚪"); out.onclick=gate; top.appendChild(out);
  sc.appendChild(top);
  var tabs=el("div","adm-tabs");
  [["bens","👥 المستفيدون"],["pkg","🎒 الحقيبة"],["media","🖼️ الوسائط"],["results","📊 النتائج"],["publish","🚀 النشر"]].forEach(function(t){
    var b=el("button","adm-tab"+(tab===t[0]?" on":""),t[1]); b.onclick=function(){ render(t[0]); }; tabs.appendChild(b);
  });
  sc.appendChild(tabs);
  var body=el("div"); sc.appendChild(body);
  root.appendChild(sc);
  ({bens:tabBens, pkg:tabPkg, media:tabMedia, results:tabResults, publish:tabPublish})[tab](body);
}

/* المستفيدون */
function tabBens(body){
  if(!ADM.beneficiaries.length){
    var tok=DEF.beneficiary.token;
    ADM.beneficiaries.push({token:tok, firstName:DEF.beneficiary.firstName, fullName:DEF.beneficiary.fullName, pkgFrom:null});
    save();
  }
  ADM.beneficiaries.forEach(function(b){
    var row=el("div","adm-row");
    row.appendChild(el("label",null,"الاسم الأول (يظهر في التطبيق)"));
    var fn=el("input"); fn.type="text"; fn.value=b.firstName; row.appendChild(fn);
    row.appendChild(el("label",null,"الاسم الكامل (سجلات داخلية فقط، لا يظهر في الرابط)"));
    var fl=el("input"); fl.type="text"; fl.value=b.fullName||""; row.appendChild(fl);
    var sv=el("button","big-btn","💾 حفظ الاسم");
    sv.onclick=function(){ b.firstName=fn.value.trim()||b.firstName; b.fullName=fl.value.trim(); save(); toast("حُفظ"); };
    row.appendChild(sv);
    row.appendChild(el("label",null,"رابط ولي الأمر (خاص وغير قابل للتخمين — شاركه مع ولي الأمر فقط)"));
    row.appendChild(el("span","link-chip",appUrl(b.token)));
    var cp=el("button","big-btn ghost","📋 نسخ الرابط");
    cp.onclick=function(){ navigator.clipboard&&navigator.clipboard.writeText(appUrl(b.token)).then(function(){toast("نُسخ");},function(){toast("انسخه يدويًا من الأعلى");}); };
    row.appendChild(cp);
    var wa=el("a","big-btn gold","📤 إرسال الرابط عبر واتساب");
    wa.href="https://wa.me/?text="+encodeURIComponent("رابط الحقيبة التدريبية الأسبوعية: "+appUrl(b.token)); wa.target="_blank";
    wa.style.textAlign="center"; wa.style.textDecoration="none"; row.appendChild(wa);
    body.appendChild(row);
  });
  var add=el("button","big-btn","➕ إضافة مستفيد جديد (نسخ الحقيبة الحالية له)");
  add.onclick=function(){
    var t=uid();
    ADM.beneficiaries.push({token:t, firstName:"مستفيد جديد", fullName:"", pkgFrom:"default"});
    ADM.packages[t]=JSON.parse(JSON.stringify(DEF));
    ADM.packages[t].beneficiary={firstName:"مستفيد جديد", fullName:"", token:t};
    save(); render("bens"); toast("أُضيف — عدّل اسمه ثم شارك رابطه");
  };
  body.appendChild(add);
}

/* الحقيبة */
function tabPkg(body){
  var sel=el("select");
  ADM.beneficiaries.forEach(function(b){ var o=el("option",null,b.firstName); o.value=b.token; sel.appendChild(o); });
  var cur=ADM.beneficiaries[0].token;
  var holder=el("div");
  body.appendChild(el("div","adm-row")).appendChild(el("label",null,"المستفيد")).appendChild;
  var r0=el("div","adm-row"); r0.appendChild(el("label",null,"اختر المستفيد لتحرير حقيبته")); r0.appendChild(sel);
  body.appendChild(r0); body.appendChild(holder);
  sel.onchange=function(){ cur=sel.value; drawPkg(holder, cur); };
  drawPkg(holder, cur);
}
function drawPkg(holder, tok){
  holder.innerHTML="";
  var pkg=getPkg(tok);
  var wk=el("div","adm-row");
  wk.appendChild(el("label",null,"الأسبوع التدريبي"));
  var wi=el("input"); wi.type="text"; wi.value=pkg.week; wk.appendChild(wi);
  var wsv=el("button","big-btn","💾 حفظ الأسبوع");
  wsv.onclick=function(){ pkg.week=wi.value; ADM.packages[tok]=pkg; save(); toast("حُفظ"); };
  wk.appendChild(wsv);
  var cp=el("button","big-btn ghost","📑 نسخ حقيبة هذا الأسبوع كأسبوع جديد");
  cp.onclick=function(){
    var np=JSON.parse(JSON.stringify(pkg)); np.packageId=pkg.packageId+"-copy"; np.week=pkg.week+" (نسخة)";
    ADM.packages[tok]=np; save(); toast("نُسخت — عدّلها ثم انشر"); render("pkg");
  };
  wk.appendChild(cp);
  holder.appendChild(wk);
  pkg.goals.forEach(function(g,gi){
    var row=el("div","adm-row");
    row.appendChild(el("h3",null,g.title));
    row.appendChild(el("label",null,"عنوان الهدف"));
    var gt=el("input"); gt.type="text"; gt.value=g.title; row.appendChild(gt);
    g.activities.forEach(function(a,ai){
      var ar=el("div"); ar.style.cssText="border-top:1px solid #e2efed;padding:8px 0";
      ar.appendChild(el("div",null,"<b>نشاط "+(ai+1)+"</b> ("+a.type+") — صعوبة: "));
      var df=el("select"); [1,2,3].forEach(function(d){ var o=el("option",null,d===1?"سهل":d===2?"متوسط":"متقدم"); o.value=d; if(a.diff===d)o.selected=true; df.appendChild(o); });
      df.onchange=function(){ a.diff=Number(df.value); };
      ar.appendChild(df);
      ar.appendChild(el("label",null,"نص التعليمات الصوتية"));
      var tx=el("input"); tx.type="text"; tx.value=(AUD[a.ins]||""); tx.dataset.clip=a.ins;
      ar.appendChild(tx);
      row.appendChild(ar);
    });
    var sv=el("button","big-btn","💾 حفظ تعديلات هذا الهدف");
    sv.onclick=function(){
      g.title=gt.value;
      row.querySelectorAll("input[data-clip]").forEach(function(inp){
        AUD[inp.dataset.clip]=inp.value; // يسري على الصوت البديل
      });
      pkg.goals[gi]=g; ADM.packages[tok]=pkg;
      ADM.overrides.audioText=AUD; save(); toast("حُفظت التعديلات");
    };
    row.appendChild(sv);
    holder.appendChild(row);
  });
  var ex=el("button","big-btn ghost","⬇️ تنزيل الحقيبة كملف JSON (نسخة احتياطية)");
  ex.onclick=function(){
    var blob=new Blob([JSON.stringify(getPkg(tok),null,2)],{type:"application/json"});
    var a=el("a"); a.href=URL.createObjectURL(blob); a.download="package-"+tok+".json"; a.click();
  };
  holder.appendChild(ex);
}

/* الوسائط */
function tabMedia(body){
  var lg=el("div","adm-row");
  lg.appendChild(el("h3",null,"شعار البرنامج"));
  var cur=el("img"); cur.src=ADM.overrides.logo||"assets/img/logo.png"; cur.style.height="60px"; lg.appendChild(cur);
  var fi=el("input"); fi.type="file"; fi.accept="image/*";
  fi.onchange=function(){
    var f=fi.files[0]; if(!f) return;
    var r=new FileReader();
    r.onload=function(){ ADM.overrides.logo=r.result; save(); toast("حُدّث الشعار على هذا الجهاز"); render("media"); };
    r.readAsDataURL(f);
  };
  lg.appendChild(fi);
  lg.appendChild(el("p",null,"<small>ارفع صورة الشعار الأصلي ليظهر في واجهة التطبيق.</small>"));
  body.appendChild(lg);
  var au=el("div","adm-row");
  au.appendChild(el("h3",null,"الملفات الصوتية للعبارات"));
  au.appendChild(el("p",null,"<small>استبدل أي عبارة بتسجيل احترافي خاص بك. يُحفظ على هذا الجهاز، ولنشره لجميع الأجهزة ارفعه من تبويب النشر.</small>"));
  var clips=Object.keys(AUD);
  var pick=el("select");
  clips.forEach(function(c){ var o=el("option",null,c+" — "+AUD[c].slice(0,40)); o.value=c; pick.appendChild(o); });
  au.appendChild(pick);
  var af=el("input"); af.type="file"; af.accept="audio/*";
  af.onchange=function(){
    var f=af.files[0]; if(!f) return;
    var r=new FileReader();
    r.onload=function(){ ADM.overrides["audio:"+pick.value]=r.result; save(); toast("حُفظ التسجيل للعبارة "+pick.value); };
    r.readAsDataURL(f);
  };
  au.appendChild(af);
  body.appendChild(au);
  var vd=el("div","adm-row");
  vd.appendChild(el("h3",null,"الفيديوهات التوضيحية للأهداف"));
  vd.appendChild(el("p",null,"<small>ارفع فيديو توضيحيًا لكل هدف (يظهر في قسم إرشادات ولي الأمر).</small>"));
  DEF.goals.forEach(function(g){
    vd.appendChild(el("label",null,g.title));
    var vf=el("input"); vf.type="file"; vf.accept="video/*";
    vf.onchange=function(){ toast("الفيديوهات الكبيرة تحتاج استضافة خارجية (يوتيوب غير مدرج) — ارفعها من تبويب النشر"); };
    vd.appendChild(vf);
  });
  body.appendChild(vd);
}

/* النتائج */
function tabResults(body){
  body.appendChild(el("div","warn","النتائج تُحفظ على جهاز ولي الأمر وتصلك عبر التقرير الأسبوعي (PDF/واتساب). هنا ترى نتائج من استخدموا هذا الجهاز."));
  var found=false;
  for(var i=0;i<localStorage.length;i++){
    var k=localStorage.key(i);
    if(k && k.indexOf("obour:v2:")===0){
      found=true;
      var tok=k.replace("obour:v2:","");
      var st=JSON.parse(localStorage.getItem(k)||"{}");
      var row=el("div","adm-row");
      var done=Object.keys(st.prog||{}).filter(function(a){return st.prog[a].done;}).length;
      var first=0,retry=0,wrong=0;
      Object.keys(st.prog||{}).forEach(function(a){ var p=st.prog[a]; if(p.done){ if(p.firstTry)first++; else retry++; wrong+=(p.wrong||0);} });
      row.appendChild(el("h3",null,"المستفيد: "+tok));
      row.appendChild(el("p",null,"أنشطة مكتملة: "+done+" • من أول محاولة: "+first+" • بعد إعادة: "+retry+" • محاولات خاطئة: "+wrong));
      var assess=Object.keys(st.assess||{}).map(function(g){ return g+": "+(DEF.assessmentOptions[st.assess[g].level]||"—"); }).join("<br>");
      if(assess) row.appendChild(el("p",null,"<b>تقييمات ولي الأمر:</b><br>"+assess));
      var dl=el("button","big-btn ghost","⬇️ تنزيل البيانات الخام JSON");
      (function(st2,tok2){ dl.onclick=function(){
        var blob=new Blob([JSON.stringify(st2,null,2)],{type:"application/json"});
        var a=el("a"); a.href=URL.createObjectURL(blob); a.download="results-"+tok2+".json"; a.click();
      }; })(st,tok);
      row.appendChild(dl);
      body.appendChild(row);
    }
  }
  if(!found) body.appendChild(el("p",null,"لا توجد نتائج على هذا الجهاز بعد."));
}

/* النشر */
function tabPublish(body){
  body.appendChild(el("div","warn","النشر للمستفيدين على أجهزتهم يتم عبر رفع ملفات الحقيبة إلى مستودع GitHub المتصل بالاستضافة المجانية (GitHub Pages). أدخل بيانات المستودع ورمز الوصول الشخصي (PAT) مرة واحدة على جهازك فقط."));
  var row=el("div","adm-row");
  row.appendChild(el("h3",null,"إعداد النشر (GitHub)"));
  var gh=ADM.gh||{};
  [["owner","اسم حساب GitHub"],["repo","اسم المستودع"],["branch","الفرع (main عادة)"],["token","رمز الوصول الشخصي PAT"]].forEach(function(f){
    row.appendChild(el("label",null,f[1]));
    var i=el("input"); i.type=f[0]==="token"?"password":"text"; i.value=gh[f[0]]||""; i.dataset.f=f[0];
    row.appendChild(i);
  });
  var sv=el("button","big-btn","💾 حفظ الإعداد على هذا الجهاز");
  sv.onclick=function(){
    var o={};
    row.querySelectorAll("input[data-f]").forEach(function(i){ o[i.dataset.f]=i.value.trim(); });
    o.branch=o.branch||"main"; ADM.gh=o; save(); toast("حُفظ");
  };
  row.appendChild(sv);
  body.appendChild(row);
  var pub=el("div","adm-row");
  pub.appendChild(el("h3",null,"نشر حقيبة مستفيد"));
  var sel=el("select");
  ADM.beneficiaries.forEach(function(b){ var o=el("option",null,b.firstName+" ("+b.token+")"); o.value=b.token; sel.appendChild(o); });
  pub.appendChild(sel);
  var log=el("pre",null,""); log.style.cssText="direction:ltr;font-size:.75rem;background:#f4faf9;padding:10px;border-radius:10px;white-space:pre-wrap";
  var pb=el("button","big-btn gold","🚀 نشر الحقيبة الآن");
  pb.onclick=function(){
    if(!ADM.gh||!ADM.gh.token){ toast("أدخل بيانات GitHub أولًا"); return; }
    publishPackage(sel.value, log);
  };
  pub.appendChild(pb); pub.appendChild(log);
  pub.appendChild(el("p",null,"<small>بعد النشر يعمل رابط المستفيد مباشرة: <span dir='ltr'>"+location.href.replace(/admin\.html.*$/,"index.html?b=TOKEN")+"</span></small>"));
  body.appendChild(pub);
}
function ghPut(path, contentB64, log){
  var gh=ADM.gh;
  return fetch("https://api.github.com/repos/"+gh.owner+"/"+gh.repo+"/contents/"+path, {
    method:"PUT",
    headers:{Authorization:"Bearer "+gh.token, "Content-Type":"application/json", Accept:"application/vnd.github+json"},
    body: JSON.stringify({message:"obour update "+path, branch:gh.branch, content:contentB64})
  }).then(function(r){
    if(r.status===422) return fetch("https://api.github.com/repos/"+gh.owner+"/"+gh.repo+"/contents/"+path,{headers:{Authorization:"Bearer "+gh.token}}).then(function(g){ return g.json(); }).then(function(j){
      return fetch("https://api.github.com/repos/"+gh.owner+"/"+gh.repo+"/contents/"+path,{method:"PUT",
        headers:{Authorization:"Bearer "+gh.token,"Content-Type":"application/json",Accept:"application/vnd.github+json"},
        body:JSON.stringify({message:"obour update "+path, branch:gh.branch, content:contentB64, sha:j.sha})});
    });
    return r;
  }).then(function(r){ log.textContent+=path+" -> "+r.status+"\n"; return r; });
}
function b64utf8(s){ return btoa(unescape(encodeURIComponent(s))); }
function publishPackage(tok, log){
  var pkg=getPkg(tok);
  pkg.beneficiary.token=tok;
  log.textContent="publishing...\n";
  ghPut("packages/"+tok+".json", b64utf8(JSON.stringify(pkg)), log).then(function(){
    var jobs=[];
    Object.keys(ADM.overrides).forEach(function(k){
      if(k.indexOf("audio:")===0){
        var clip=k.slice(6);
        var dataUrl=ADM.overrides[k];
        jobs.push(ghPut("assets/audio/"+clip+".mp3", dataUrl.split(",")[1], log));
      }
    });
    if(ADM.overrides.logo && ADM.overrides.logo.indexOf("data:image")===0)
      jobs.push(ghPut("assets/img/logo-custom.png", ADM.overrides.logo.split(",")[1], log));
    return Promise.all(jobs);
  }).then(function(){ log.textContent+="done. الرابط: "+appUrl(tok)+"\n"; toast("تم النشر ✓"); })
  .catch(function(e){ log.textContent+="error: "+e; });
}

/* تطبيق تعديلات محلية على الحزمة عند فتح index من نفس الجهاز */
gate();
})();
