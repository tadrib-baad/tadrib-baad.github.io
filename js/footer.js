/* Single source for the copyright notice + About modal; injected into every page. */
(function(){
  var TXT="© 2026 Abdelrhman M. All rights reserved";
  var css=document.createElement("style");
  css.textContent=".site-foot{clear:both;text-align:center;direction:ltr;color:#6b7f7a;font:500 12px/1.4 'Segoe UI',Tahoma,sans-serif;padding:18px 12px 22px;opacity:.9}"
   +".site-foot .about-link{direction:rtl;display:inline-block;margin-bottom:6px;color:#0f766e;cursor:pointer;text-decoration:underline;font-weight:700;background:none;border:0;font:inherit}"
   +"#aboutOv{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px}"
   +"#aboutOv .card{background:#fff;border-radius:16px;max-width:420px;width:100%;padding:26px 22px 20px;text-align:center;direction:rtl;font-family:'Segoe UI',Tahoma,sans-serif;color:#1e293b;box-shadow:0 20px 50px rgba(0,0,0,.25)}"
   +"#aboutOv .card img{width:72px;height:72px;border-radius:18px;margin-bottom:10px}"
   +"#aboutOv .card h2{margin:0 0 4px;font-size:1.25rem;color:#0f766e}"
   +"#aboutOv .card p{margin:10px 0;font-size:.86rem;line-height:1.9;color:#475569}"
   +"#aboutOv .card .ind{border:1px dashed #e2e8f0;border-radius:10px;padding:10px 12px;background:#f8fafc;font-size:.8rem;color:#64748b}"
   +"#aboutOv .card .cr{font-size:.78rem;color:#6b7f7a;margin-top:14px}"
   +"#aboutOv .card button{margin-top:12px;background:#0f766e;color:#fff;border:0;border-radius:10px;padding:9px 26px;font:700 .9rem 'Segoe UI',Tahoma,sans-serif;cursor:pointer}";
  document.head.appendChild(css);
  function openAbout(){
    if(document.getElementById("aboutOv"))return;
    var ov=document.createElement("div"); ov.id="aboutOv";
    ov.innerHTML='<div class="card" role="dialog" aria-label="عن البرنامج">'
      +'<img src="assets/icons/icon-192.png" alt="">'
      +'<h2>تدريب عن بعد</h2>'
      +'<p>برنامج تدريب تفاعلي عن بُعد يمكّن ولي الأمر من متابعة أنشطة طفله وأهدافه التأهيلية أولًا بأول، ويمكّن الأخصائي من إسناد الأهداف ومتابعة التقدم وإصدار التقارير.</p>'
      +'<p class="ind">برنامج تدريب عن بعد هو عمل مستقل من تطوير عبدالرحمن محمود، وليس تابعًا لمركز عبور للرعاية والتأهيل ولا يمثله.</p>'
      +'<div class="cr">فكرة وتطوير عبدالرحمن محمود · أخصائي تربية خاصة<br>© 2026 Abdelrhman M. All rights reserved</div>'
      +'<button type="button" id="aboutClose">إغلاق</button></div>';
    document.body.appendChild(ov);
    function close(){ ov.remove(); }
    document.getElementById("aboutClose").onclick=close;
    ov.addEventListener("click",function(e){ if(e.target===ov) close(); });
  }
  function add(){
    if(document.querySelector(".site-foot"))return;
    var f=document.createElement("footer"); f.className="site-foot";
    var b=document.createElement("button"); b.type="button"; b.className="about-link"; b.textContent="عن البرنامج";
    b.onclick=openAbout;
    var d=document.createElement("div"); d.appendChild(b);
    f.appendChild(d);
    f.appendChild(document.createTextNode(TXT));
    document.body.appendChild(f);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",add); else add();
  /* keep footer last if the app re-renders root */
  setInterval(function(){ var f=document.querySelector(".site-foot"); if(f&&f!==document.body.lastElementChild) document.body.appendChild(f); },1500);
})();
