/* g-* activities: images, matching, sorting, connect, memory, true/false */
(function(){
var H;
function key(it){ return it.i||it.g||it.c||it.t; }
function clockSVG(t){
  var p=t.split(":"), h=+p[0]%12, m=+p[1];
  var ah=(h+m/60)*30, am=m*6, ns="http://www.w3.org/2000/svg";
  var s='<svg viewBox="0 0 100 100" width="96" height="96"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#0f766e" stroke-width="5"/>';
  for(var i=0;i<12;i++){ var a=i*30*Math.PI/180; s+='<line x1="'+(50+38*Math.sin(a))+'" y1="'+(50-38*Math.cos(a))+'" x2="'+(50+43*Math.sin(a))+'" y2="'+(50-43*Math.cos(a))+'" stroke="#0f766e" stroke-width="3"/>'; }
  s+='<line x1="50" y1="50" x2="'+(50+24*Math.sin(ah*Math.PI/180))+'" y2="'+(50-24*Math.cos(ah*Math.PI/180))+'" stroke="#134e4a" stroke-width="6" stroke-linecap="round"/>';
  s+='<line x1="50" y1="50" x2="'+(50+36*Math.sin(am*Math.PI/180))+'" y2="'+(50-36*Math.cos(am*Math.PI/180))+'" stroke="#e11d48" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#134e4a"/></svg>';
  return s;
}
var LET={"أ": {"i": "letters/ar0", "s": "ألف مثل أرنب"}, "ب": {"i": "letters/ar1", "s": "باء مثل بطة"}, "ت": {"i": "letters/ar2", "s": "تاء مثل تفاحة"}, "ث": {"i": "letters/ar3", "s": "ثاء مثل ثعلب"}, "ج": {"i": "letters/ar4", "s": "جيم مثل جمل"}, "ح": {"i": "letters/ar5", "s": "حاء مثل حصان"}, "خ": {"i": "letters/ar6", "s": "خاء مثل خروف"}, "د": {"i": "letters/ar7", "s": "دال مثل دجاجة"}, "ذ": {"i": "letters/ar8", "s": "ذال مثل ذرة"}, "ر": {"i": "letters/ar9", "s": "راء مثل رمان"}, "ز": {"i": "letters/ar10", "s": "زاي مثل زرافة"}, "س": {"i": "letters/ar11", "s": "سين مثل سمكة"}, "ش": {"i": "letters/ar12", "s": "شين مثل شمس"}, "ص": {"i": "letters/ar13", "s": "صاد مثل صقر"}, "ض": {"i": "letters/ar14", "s": "ضاد مثل ضفدع"}, "ط": {"i": "letters/ar15", "s": "طاء مثل طائرة"}, "ظ": {"i": "letters/ar16", "s": "ظاء مثل ظرف"}, "ع": {"i": "letters/ar17", "s": "عين مثل عنب"}, "غ": {"i": "letters/ar18", "s": "غين مثل غيمة"}, "ف": {"i": "letters/ar19", "s": "فاء مثل فيل"}, "ق": {"i": "letters/ar20", "s": "قاف مثل قمر"}, "ك": {"i": "letters/ar21", "s": "كاف مثل كتاب"}, "ل": {"i": "letters/ar22", "s": "لام مثل ليمون"}, "م": {"i": "letters/ar23", "s": "ميم مثل موز"}, "ن": {"i": "letters/ar24", "s": "نون مثل نخلة"}, "ه": {"i": "letters/ar25", "s": "هاء مثل هلال"}, "و": {"i": "letters/ar26", "s": "واو مثل وردة"}, "ي": {"i": "letters/ar27", "s": "ياء مثل يد"}, "A": {"i": "letters/enA", "s": "A"}, "a": {"i": "letters/enA", "s": "A"}, "B": {"i": "letters/enB", "s": "B"}, "b": {"i": "letters/enB", "s": "B"}, "C": {"i": "letters/enC", "s": "C"}, "c": {"i": "letters/enC", "s": "C"}, "D": {"i": "letters/enD", "s": "D"}, "d": {"i": "letters/enD", "s": "D"}, "E": {"i": "letters/enE", "s": "E"}, "e": {"i": "letters/enE", "s": "E"}, "F": {"i": "letters/enF", "s": "F"}, "f": {"i": "letters/enF", "s": "F"}, "G": {"i": "letters/enG", "s": "G"}, "g": {"i": "letters/enG", "s": "G"}, "H": {"i": "letters/enH", "s": "H"}, "h": {"i": "letters/enH", "s": "H"}, "I": {"i": "letters/enI", "s": "I"}, "i": {"i": "letters/enI", "s": "I"}, "J": {"i": "letters/enJ", "s": "J"}, "j": {"i": "letters/enJ", "s": "J"}, "K": {"i": "letters/enK", "s": "K"}, "k": {"i": "letters/enK", "s": "K"}, "L": {"i": "letters/enL", "s": "L"}, "l": {"i": "letters/enL", "s": "L"}, "M": {"i": "letters/enM", "s": "M"}, "m": {"i": "letters/enM", "s": "M"}, "N": {"i": "letters/enN", "s": "N"}, "n": {"i": "letters/enN", "s": "N"}, "O": {"i": "letters/enO", "s": "O"}, "o": {"i": "letters/enO", "s": "O"}, "P": {"i": "letters/enP", "s": "P"}, "p": {"i": "letters/enP", "s": "P"}, "Q": {"i": "letters/enQ", "s": "Q"}, "q": {"i": "letters/enQ", "s": "Q"}, "R": {"i": "letters/enR", "s": "R"}, "r": {"i": "letters/enR", "s": "R"}, "S": {"i": "letters/enS", "s": "S"}, "s": {"i": "letters/enS", "s": "S"}, "T": {"i": "letters/enT", "s": "T"}, "t": {"i": "letters/enT", "s": "T"}, "U": {"i": "letters/enU", "s": "U"}, "u": {"i": "letters/enU", "s": "U"}, "V": {"i": "letters/enV", "s": "V"}, "v": {"i": "letters/enV", "s": "V"}, "W": {"i": "letters/enW", "s": "W"}, "w": {"i": "letters/enW", "s": "W"}, "X": {"i": "letters/enX", "s": "X"}, "x": {"i": "letters/enX", "s": "X"}, "Y": {"i": "letters/enY", "s": "Y"}, "y": {"i": "letters/enY", "s": "Y"}, "Z": {"i": "letters/enZ", "s": "Z"}, "z": {"i": "letters/enZ", "s": "Z"}};
var DG={"٠":0,"١":1,"٢":2,"٣":3,"٤":4,"٥":5,"٦":6,"٧":7,"٨":8,"٩":9,"0":0,"1":1,"2":2,"3":3,"4":4,"5":5,"6":6,"7":7,"8":8,"9":9,"١٠":10,"١٢":12};
var DW=["صفر","واحد","اثنين","ثلاثة","أربعة","خمسة","ستة","سبعة","ثمانية","تسعة"];
var DCOL=["#ef4444","#f59e0b","#22c55e","#3b82f6","#a855f7"];
function dots(n,ci){ var d=document.createElement("span"); d.className="g8grp"; for(var i=0;i<n;i++){ var c=document.createElement("i"); c.style.background=DCOL[ci%5]; d.appendChild(c); } return d; }
function mathNode(g){
  var w=H.el("div","g8math"), parts=String(g).split(" "), ci=0, row=H.el("div","g8dots");
  w.appendChild(H.el("div","g8g g8mt",g));
  parts.forEach(function(t){ if(DG[t]!==undefined&&t.length<=2&&parts.length>1&&!(/^[=]$/.test(t))){ row.appendChild(dots(DG[t],ci++)); } else if(t==="+"||t==="\u2212"||t==="="){ row.appendChild(H.el("span","g8op",t)); } });
  w.appendChild(row); return w;
}
function sayTxt(text,pf){ sayQ(text,pf); }
function lettersAid(g){ return LET[g]; }
function digitText(g){ return DG[g]!==undefined&&DG[g]<10?DW[DG[g]]:null; }
function node(it,lab,big){
  var w=H.el("div","g8n");
  if(it.i){ var im=document.createElement("img"); im.src="assets/c/"+it.i+".jpg"; im.alt=it.t||""; im.draggable=false; w.appendChild(im);
    if(it.t){ im.addEventListener("click",function(){ sayTxt(it.t,"n-"); }); } }
  else if(it.c){ w.innerHTML=clockSVG(it.c); }
  else if(it.g!=null){
    var g=String(it.g), L=LET[g], dt=digitText(g), sp="";
    if(g.indexOf(" ")>0){ w.appendChild(mathNode(g)); }
    else {
      var gd=H.el("div","g8g"+(big?" g8big":""),g); w.appendChild(gd);
      if(L){ var im2=document.createElement("img"); im2.src="assets/c/"+L.i+".jpg"; im2.alt=""; im2.draggable=false; im2.className="g8lpic"; w.appendChild(im2); w.addEventListener("click",function(){ sayTxt(L.s,"l-"); },true); }
      else if(dt){ var dn=DG[g]; if(dn>0){ var r=H.el("div","g8dots"); r.appendChild(dots(dn,dn)); w.appendChild(r); } w.addEventListener("click",function(){ sayTxt(dt,"l-"); },true); }
    }
  }
  else w.appendChild(H.el("div","g8t",it.t));
  if(lab&&it.t&&(it.i||it.c)) w.appendChild(H.el("div","g8l",it.t));
  return w;
}
function btn(it,lab,big){ var b=H.el("button","choice g8"); b.appendChild(node(it,lab,big)); return b; }
function qid(s,pf){ var x=5381; for(var i=0;i<s.length;i++){ x=((x*33)^s.charCodeAt(i))>>>0; } return (pf||"q-")+("00000000"+x.toString(16)).slice(-8); }
var qa=null;
function sayQ(text,pf){ try{ if(window.__playShared){ window.__playShared(qid(text,pf)); return; } if(qa){ qa.pause(); } qa=new Audio("assets/audio/"+qid(text,pf)+".mp3"); var p=qa.play(); if(p&&p.catch) p.catch(function(){}); }catch(e){} }
function sayLater(fn,ms){ if(window.__laterPlay){ window.__laterPlay(fn,ms); } else { setTimeout(fn,ms); } }
function q(card,act){ window.__saytok=(window.__saytok||0)+1; if(!act.q) return; var d=H.el("div","q8",act.q); var sp=H.el("button","q8spk","<svg width='22' height='22' viewBox='0 0 24 24' fill='currentColor' style='vertical-align:-5px'><path d='M3 9v6h4l5 5V4L7 9H3z'/><path d='M16.5 8.5a5 5 0 010 7' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'/><path d='M19 5.5a9 9 0 010 13' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'/></svg>"); sp.type="button"; sp.setAttribute("aria-label","اسمع التعليمات"); sp.onclick=function(e){ e.stopPropagation(); sayQ(act.q); }; d.appendChild(sp); card.appendChild(d); sayLater(function(){ sayQ(act.q); },250); }
var LABELIMG={"من أدوات التنظيف والغسيل": "cleaning", "من أدوات الحرف والفن": "crafttools", "من أدوات الطباعة": "printing", "من أدوات النظافة الشخصية": "hygiene2", "من أشغال يدوية": "handicraft", "من أنواع الأقمشة": "fabrics", "من إعادة التدوير": "recycling", "من الأسماك": "fish2", "من الأمراض المزمنة": "chronic", "من الإسعافات الأولية": "firstaid", "من التفكير والبحث": "thinking", "من التواصل مع الآخرين": "communication", "من الثدييات": "mammals", "من الحديقة والزراعة": "garden", "من الحركات الرياضية": "sportsmove", "من الخزانة والأغراض": "wardrobe2", "من الرياضة والألعاب": "sportstoys", "من الزواحف": "reptiles", "من الزي السعودي": "saudidress", "من الصلاة والعبادة": "prayer", "من الضيافة والمجلس": "hospitality", "من الطين والمجسمات": "clay", "من الطيور": "birds2", "من العيد": "eid", "من القراءة والكتابة": "readwrite", "من المشاعر": "feelings", "من المشروبات": "drinks", "من المعلومات الشخصية": "idcard", "من الملابس": "clothes2", "من النباتات الموسمية": "plants2", "من النقود والتسوق": "money", "من الوقاية من الأمراض": "prevention", "من تجهيز السفرة": "tableset", "من ترتيب الملابس والخزانة": "folding", "من غرفة القياس": "fitting", "من غرفة النوم": "bedroom2", "من قبل الخروج من البيت": "beforeout", "من مكونات الساندويتش": "sandwich", "من ملابس المناسبات": "occasion", "من وجبة مفيدة": "healthy", "من يوم الجمعة": "friday", "إرشاد": "guide", "تحذير": "warn", "تصرف صحيح": "good", "تصرف غلط": "badact", "ممنوع": "forbidden", "له رجلان": "legs2", "نستخدمه للحواس": "senses", "نقدر نلمسه": "touch", "يخوّف": "scary", "يعمل داخل الجسم": "bodyinside", "ما له أجنحة": "wings!", "ما نلمسه": "touch!", "ما يخوّف": "scary!", "يعيش في الماء": "sea", "يعيش في المزرعة": "farm", "يعيش في البرية": "wild", "للصيف الحار": "summer", "للشتاء البارد": "winter", "فيه أشجار": "trees", "فيه رمل": "sand", "فيه ماء": "water", "يطير": "sky", "يمشي": "land", "يابسة": "land", "ماء": "water", "كوكب": "planet", "نجم": "star", "قمر": "moon", "يعطي ضوء": "light", "ما يعطي ضوء": "nolight", "نرى به": "see", "نسمع به": "hear", "نشم به": "smell", "نلمس به": "touch", "له أجنحة": "wings", "له أربع أرجل": "legs4", "ما له أرجل": "nolegs", "مو من أدوات التنظيف والغسيل": "cleaning!", "مو من أدوات الحرف والفن": "crafttools!", "مو من أدوات الطباعة": "printing!", "مو من أدوات النظافة الشخصية": "hygiene2!", "مو من أشغال يدوية": "handicraft!", "مو من أنواع الأقمشة": "fabrics!", "مو من إعادة التدوير": "recycling!", "مو من الأسماك": "fish2!", "مو من الأمراض المزمنة": "chronic!", "مو من الإسعافات الأولية": "firstaid!", "مو من التفكير والبحث": "thinking!", "مو من التواصل مع الآخرين": "communication!", "مو من الثدييات": "mammals!", "مو من الحديقة والزراعة": "garden!", "مو من الحركات الرياضية": "sportsmove!", "مو من الخزانة والأغراض": "wardrobe2!", "مو من الرياضة والألعاب": "sportstoys!", "مو من الزواحف": "reptiles!", "مو من الزي السعودي": "saudidress!", "مو من الصلاة والعبادة": "prayer!", "مو من الضيافة والمجلس": "hospitality!", "مو من الطين والمجسمات": "clay!", "مو من الطيور": "birds2!", "مو من العيد": "eid!", "مو من القراءة والكتابة": "readwrite!", "مو من المشاعر": "feelings!", "مو من المشروبات": "drinks!", "مو من المعلومات الشخصية": "idcard!", "مو من الملابس": "clothes2!", "مو من النباتات الموسمية": "plants2!", "مو من النقود والتسوق": "money!", "مو من الوقاية من الأمراض": "prevention!", "مو من تجهيز السفرة": "tableset!", "مو من ترتيب الملابس والخزانة": "folding!", "مو من غرفة القياس": "fitting!", "مو من غرفة النوم": "bedroom2!", "مو من قبل الخروج من البيت": "beforeout!", "مو من مكونات الساندويتش": "sandwich!", "مو من ملابس المناسبات": "occasion!", "مو من وجبة مفيدة": "healthy!", "مو من يوم الجمعة": "friday!", "من منتجات السوبر ماركت": "supermarket", "مو من منتجات السوبر ماركت": "supermarket!", "من معلومات المنتج": "productinfo", "مو من معلومات المنتج": "productinfo!", "من أدوات المطعم": "restaurant", "مو من أدوات المطعم": "restaurant!", "من السينما": "cinema", "مو من السينما": "cinema!", "من التسوق في المول": "mall", "مو من التسوق في المول": "mall!", "من المترو": "metro", "مو من المترو": "metro!", "من السفر بالطائرة": "flight", "مو من السفر بالطائرة": "flight!", "من النقل التشاركي": "rideapp", "مو من النقل التشاركي": "rideapp!", "من ركوب الدراجة": "bike", "مو من ركوب الدراجة": "bike!", "من الدراجة الرباعية": "atv", "مو من الدراجة الرباعية": "atv!", "سليمة": "fresh", "مو سليمة": "fresh!"};
var B={};
B["g-pick"]=function(a,st,card,ok,bad){
  q(card,a);
  if(a.mode==="name") card.appendChild(node(a.target,false,true));
  if(a.mode==="glyph") card.appendChild(node({g:a.show},false,true));
  var ch=H.el("div","choices"); var tk=key(a.target);
  H.shuffle(a.choices).forEach(function(c){
    var b;
    if(a.mode==="name"){ b=H.el("button","choice txt"); b.textContent=c.t; }
    else b=btn(c,a.mode==="lab",false);
    if(key(c)===tk) b.dataset.correct="1";
    b.onclick=function(){ if(key(c)===tk){ b.classList.add("correct"); ok(); } else bad(b); };
    ch.appendChild(b);
  });
  st.appendChild(ch);
};
B["g-count"]=function(a,st,card,ok,bad){
  q(card,a); var cs=H.el("div","count-stage");
  for(var i=0;i<a.n;i++){ var im=document.createElement("img"); im.src="assets/c/"+a.obj.i+".jpg"; im.style.cssText="width:56px;height:56px"; cs.appendChild(im); }
  card.appendChild(cs);
  var ch=H.el("div","choices");
  H.shuffle(a.choices).forEach(function(c){ var b=btn(c,false,true); if(c.g===a.ans) b.dataset.correct="1";
    b.onclick=function(){ if(c.g===a.ans){ b.classList.add("correct"); ok(); } else bad(b); }; ch.appendChild(b); });
  st.appendChild(ch);
};
B["g-tf"]=function(a,st,card,ok,bad){
  q(card,a); var n=0, holder=H.el("div","g8tf"); card.appendChild(holder);
  var bw=H.el("div","choices"); bw.style.gridTemplateColumns="1fr 1fr";
  function show(){
    holder.innerHTML=""; var r=a.rounds[n];
    var it=r.it||{g:r.g}; holder.appendChild(node(it,false,true));
    var stn=H.el("div","g8st",r.st); var sb=H.el("button","q8spk","<svg width='22' height='22' viewBox='0 0 24 24' fill='currentColor' style='vertical-align:-5px'><path d='M3 9v6h4l5 5V4L7 9H3z'/><path d='M16.5 8.5a5 5 0 010 7' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'/></svg>"); sb.type="button"; sb.setAttribute("aria-label","اسمع"); sb.onclick=function(e){ e.stopPropagation(); sayTxt(r.st,"s-"); }; stn.appendChild(sb); holder.appendChild(stn); var tk=window.__saytok; sayLater(function(){ if(window.__saytok===tk) sayTxt(r.st,"s-"); }, n===0?(a.q?3200:250):250);
    holder.appendChild(H.el("div","g8cnt",(n+1)+" / "+a.rounds.length));
  }
  [["صح",true],["غلط",false]].forEach(function(p){
    var b=H.el("button","choice txt g8yn "+(p[1]?"yes":"no"),p[0]);
    b.onclick=function(){
      if(a.rounds[n].ans===p[1]){ b.classList.add("correct"); n++; if(n>=a.rounds.length){ ok(); } else setTimeout(function(){ b.classList.remove("correct"); show(); },450); }
      else bad(null);
    };
    bw.appendChild(b);
  });
  show(); st.appendChild(bw);
};
B["g-odd"]=function(a,st,card,ok,bad){
  q(card,a); var ch=H.el("div","choices");
  H.shuffle(a.items).forEach(function(c){ var b=btn(c,!!a.lab,false); if(key(c)===a.odd) b.dataset.correct="1";
    b.onclick=function(){ if(key(c)===a.odd){ b.classList.add("correct"); ok(); } else bad(b); }; ch.appendChild(b); });
  st.appendChild(ch);
};
B["g-sort"]=function(a,st,card,ok,bad){
  q(card,a); var q8=H.shuffle(a.items), n=0; var cur=H.el("div","g8cur"); card.appendChild(cur);
  function show(){ cur.innerHTML=""; cur.appendChild(node(q8[n].it,!!a.lab,true)); cur.appendChild(H.el("div","g8cnt",(n+1)+" / "+q8.length)); }
  var bw=H.el("div","bins");
  (a.groups||[a.la,a.lb]).forEach(function(lbl,gi){
    var b=H.el("button","bin g8bin"); var LK=LABELIMG[lbl]; if(LK){ var neg=LK.slice(-1)==="!"; if(neg) LK=LK.slice(0,-1); var pi=document.createElement("img"); pi.src="assets/c/bins/"+LK+".jpg"; pi.alt=lbl; pi.className="g8pic"; pi.draggable=false; pi.addEventListener("click",function(e){ e.stopPropagation(); sayTxt(lbl,"b-"); }); if(neg){ var wp=H.el("span","g8negw"); wp.appendChild(pi); b.appendChild(wp); } else b.appendChild(pi); }
    var h4=H.el("h4","g8lbl",lbl||("المجموعة "+(gi+1))); h4.addEventListener("click",function(e){ e.stopPropagation(); sayTxt(lbl,"b-"); }); b.appendChild(h4);
    var placed=H.el("div","placed"); b.appendChild(placed);
    b.onclick=function(){
      if(n>=q8.length) return;
      if(q8[n].grp===gi){
        var m=node(q8[n].it,false,false); m.classList.add("g8mini"); placed.appendChild(m); n++;
        if(n>=q8.length){ cur.innerHTML=""; ok(); } else show();
      } else bad(null);
    };
    bw.appendChild(b);
  });
  show(); st.appendChild(bw);
};
B["g-connect"]=function(a,st,card,ok,bad){
  q(card,a); var wrap=H.el("div","g8conn"); st.appendChild(wrap);
  var svg=document.createElementNS("http://www.w3.org/2000/svg","svg"); svg.setAttribute("class","g8lines"); wrap.appendChild(svg);
  var cl=H.el("div","g8col"), cr=H.el("div","g8col"); wrap.appendChild(cl); wrap.appendChild(cr);
  var sel=null, left=a.pairs.length;
  a.pairs.forEach(function(p,i){
    var b=H.el("button","choice g8"); b.appendChild(node(p,false,false)); b.dataset.k=i;
    b.onclick=function(){ cl.querySelectorAll(".choice").forEach(function(x){x.classList.remove("selected");}); sel=i; b.classList.add("selected"); };
    cl.appendChild(b);
  });
  H.shuffle(a.pairs.map(function(p,i){return i;})).forEach(function(i){
    var p=a.pairs[i]; var b=H.el("button","choice txt g8r"); b.textContent=p.t; b.dataset.k=i;
    b.onclick=function(){
      if(sel===null){ H.toast("اختر من العمود الأول أولًا"); return; }
      if(sel===i){
        var l=cl.querySelector("[data-k='"+i+"']"); l.classList.add("correct"); b.classList.add("correct"); l.disabled=true; b.disabled=true;
        var w=wrap.getBoundingClientRect(), r1=l.getBoundingClientRect(), r2=b.getBoundingClientRect();
        var ln=document.createElementNS("http://www.w3.org/2000/svg","line");
        ln.setAttribute("x1",r1.left-w.left+(r1.width)); ln.setAttribute("y1",r1.top-w.top+r1.height/2);
        ln.setAttribute("x2",r2.left-w.left); ln.setAttribute("y2",r2.top-w.top+r2.height/2);
        ln.setAttribute("stroke","#16a34a"); ln.setAttribute("stroke-width","5"); ln.setAttribute("stroke-linecap","round"); svg.appendChild(ln);
        sel=null; cl.querySelectorAll(".choice").forEach(function(x){x.classList.remove("selected");});
        left--; if(!left) ok();
      } else { sel=null; cl.querySelectorAll(".choice").forEach(function(x){x.classList.remove("selected");}); bad(null); }
    };
    cr.appendChild(b);
  });
};
B["g-multi"]=function(a,st,card,ok,bad){
  q(card,a); var sel={}, ch=H.el("div","choices");
  H.shuffle(a.items).forEach(function(c){ var b=btn(c,!!a.lab,false); var k=key(c);
    if(a.good.indexOf(k)>=0) b.dataset.correct="1";
    b.onclick=function(){ if(sel[k]){ delete sel[k]; b.classList.remove("selected"); } else { sel[k]=1; b.classList.add("selected"); } };
    ch.appendChild(b); });
  st.appendChild(ch);
  var done=H.el("button","big-btn","خلصت الاختيار");
  done.onclick=function(){ var ks=Object.keys(sel); var good=ks.length===a.good.length&&ks.every(function(k){return a.good.indexOf(k)>=0;});
    if(good) ok(); else { st.querySelectorAll(".choice").forEach(function(x){x.classList.remove("selected");}); sel={}; bad(null); } };
  st.appendChild(done);
};
B["g-memory"]=function(a,st,card,ok,bad){
  q(card,a); var cards=[];
  a.pairs.forEach(function(p,i){ cards.push({p:p,i:i,side:0}); cards.push({p:p,i:i,side:1}); });
  cards=H.shuffle(cards); var open=[], left=a.pairs.length, lock=false;
  var ch=H.el("div","choices g8mem"); ch.style.gridTemplateColumns="repeat(3,1fr)";
  cards.forEach(function(c){
    var b=H.el("button","choice g8card"); var back=H.el("div","g8back","؟"); b.appendChild(back);
    function face(){ b.innerHTML=""; if(c.side===0) b.appendChild(node(c.p,false,false)); else { b.classList.add("txt"); b.appendChild(H.el("div","g8t",c.p.t)); } }
    b.onclick=function(){
      if(lock||b.classList.contains("open")||b.classList.contains("correct")) return;
      b.classList.add("open"); face(); open.push({b:b,c:c});
      if(open.length===2){
        lock=true; var x=open[0],y=open[1]; open=[];
        if(x.c.i===y.c.i&&x.c.side!==y.c.side){ x.b.classList.add("correct"); y.b.classList.add("correct"); lock=false; left--; if(!left) ok(); }
        else { H.toast("ما عليه، جرّب مرة ثانية"); setTimeout(function(){ [x,y].forEach(function(z){ z.b.classList.remove("open"); z.b.classList.remove("txt"); z.b.innerHTML=""; z.b.appendChild(H.el("div","g8back","؟")); }); lock=false; },900); }
      }
    };
    c.b=b; ch.appendChild(b);
  });
  st.appendChild(ch);
  /* v61: show every card face-up for a few seconds first, so the child sees where the pictures are. Mismatches in memory are not counted as wrong. */
  var pv=H.el("div","msg enc","شوف الصور وتذكر أماكنها"); st.insertBefore(pv,ch); lock=true;
  cards.forEach(function(c){ c.b.classList.add("open"); c.b.innerHTML=""; if(c.side===0) c.b.appendChild(node(c.p,false,false)); else { c.b.classList.add("txt"); c.b.appendChild(H.el("div","g8t",c.p.t)); } });
  setTimeout(function(){ cards.forEach(function(c){ c.b.classList.remove("open"); c.b.classList.remove("txt"); c.b.innerHTML=""; c.b.appendChild(H.el("div","g8back","؟")); }); pv.textContent="الآن اختر بطاقتين متشابهتين"; lock=false; },4000+400*a.pairs.length);
};
window.G8={ build:function(a,st,card,ok,bad,h){ H=h; var f=B[a.type]; if(f) f(a,st,card,ok,bad); } };
})();
