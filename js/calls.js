/* Video calls (guardian side). Scheduled only: the guardian requests, the specialist approves a time, both join inside the app. */
(function(){
var API="https://fxspmllbukzfzdpsmdwt.supabase.co/functions/v1/call-api", PK="sb_publishable_GNzU0XiNqiKMpE4_3xor8g_H3PQzXTH";
function post(body){ return fetch(API,{method:"POST",headers:{"Content-Type":"application/json","apikey":PK,"Authorization":"Bearer "+PK},body:JSON.stringify(body)}).then(function(r){ return r.json().then(function(j){ j._status=r.status; return j; }); }); }
function fmt(iso){ try{ return new Date(iso).toLocaleString("ar-SA",{timeZone:"Asia/Riyadh",weekday:"long",day:"numeric",month:"long",hour:"numeric",minute:"2-digit"}); }catch(e){ return iso; } }
function esc(s){ var d=document.createElement("div"); d.textContent=s==null?"":String(s); return d.innerHTML; }
function riyadhNow(){ var p=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Riyadh",hour:"2-digit",minute:"2-digit",hour12:false,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()),o={}; p.forEach(function(x){o[x.type]=x.value;}); return {min:(+o.hour%24)*60+(+o.minute), date:o.year+"-"+o.month+"-"+o.day}; }
window.OCall={ fmt:fmt, esc:esc, riyadhNow:riyadhNow,
  openFrame:function(url,onClose){
    var ov=document.createElement("div"); ov.id="callOv"; ov.style.cssText="position:fixed;inset:0;z-index:10000;background:#0b1c1e;display:flex;flex-direction:column";
    var bar=document.createElement("div"); bar.style.cssText="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;color:#fff;font:700 1rem 'Plex Arabic',Tahoma,sans-serif";
    bar.innerHTML="<span>مكالمة تدريب عن بعد</span>"; var x=document.createElement("button"); x.textContent="إنهاء"; x.style.cssText="background:#c0392b;color:#fff;border:none;border-radius:12px;padding:8px 18px;font:700 .95rem inherit;font-family:inherit;cursor:pointer"; bar.appendChild(x);
    var f=document.createElement("iframe"); f.src=url; f.setAttribute("allow","camera;microphone;fullscreen;display-capture;autoplay;speaker-selection"); f.style.cssText="flex:1;border:0;width:100%";
    ov.appendChild(bar); ov.appendChild(f); document.body.appendChild(ov);
    x.onclick=function(){ ov.remove(); if(onClose) onClose(); };
  },
  guardianScreen:function(ctx){ /* ctx: {root, el, navRow, code, toast, home} */
    var el=ctx.el, root=ctx.root; root.innerHTML=""; var sc=el("div","screen"); sc.appendChild(ctx.navRow());
    var sec=el("div","section"); sec.appendChild(el("h3",null,"مكالمة فيديو مع الأخصائي")); sc.appendChild(sec);
    var status=el("p",null,""); status.style.cssText="margin:6px 0 10px;font-weight:700"; sec.appendChild(status);
    var form=el("div"); sec.appendChild(form);
    var list=el("div"); sc.appendChild(list); root.appendChild(sc);
    var rs=document.createElement("textarea"); rs.maxLength=400; rs.placeholder="سبب المكالمة (مثال: أريد أسأل عن تدريب هذا الأسبوع)"; rs.rows=3; rs.style.cssText="width:100%;font:inherit;padding:10px 12px;border-radius:12px;border:1.5px solid #cfe3e0;margin:6px 0;box-sizing:border-box";
    var row=el("div"); row.style.cssText="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0";
    var dt=document.createElement("input"); dt.type="date"; var n=riyadhNow(); dt.min=n.date; dt.value=n.date; dt.style.cssText="font:inherit;padding:9px;border-radius:12px;border:1.5px solid #cfe3e0;flex:1;min-width:140px";
    var tm=document.createElement("select"); tm.style.cssText="font:inherit;padding:9px;border-radius:12px;border:1.5px solid #cfe3e0;flex:1;min-width:120px";
    tm.innerHTML="<option value=''>أي وقت مناسب</option>"; for(var m=480;m<=870;m+=30){ var h=Math.floor(m/60),mm=m%60,hh=(h>12?h-12:h),lab=hh+":"+(mm?"30":"00")+(h<12?" صباحًا":" ظهرًا/عصرًا"); tm.innerHTML+="<option value='"+(("0"+h).slice(-2)+":"+("0"+mm).slice(-2))+"'>"+lab+"</option>"; }
    row.appendChild(dt); row.appendChild(tm);
    var send=el("button","big-btn","إرسال طلب المكالمة");
    form.appendChild(rs); form.appendChild(el("div",null,"<small style='color:#5b7a76'>الوقت المفضل (اختياري). الأخصائي هو من يحدد الموعد النهائي.</small>")); form.appendChild(row); form.appendChild(send);
    var alive=true, timer=null;
    function load(){
      post({action:"g_list",code:ctx.code}).then(function(d){
        if(!alive||!document.body.contains(sc)) { alive=false; return; }
        if(d.error){ status.textContent="تعذّر تحميل الطلبات"; return; }
        status.textContent=d.open?"الطلبات متاحة الآن (الطلبات من ٨ لـ٣ عصرًا، الأحد للخميس، بتوقيت الرياض).":"الطلبات متاحة فقط من ٨ لـ٣ عصرًا، الأحد للخميس (الجمعة والسبت إجازة)، بتوقيت الرياض.";
        status.style.color=d.open?"#0e8791":"#b45309"; send.disabled=!d.open; send.style.opacity=d.open?1:.5; rs.disabled=!d.open;
        list.innerHTML="";
        (d.requests||[]).forEach(function(q){
          var c=el("div","section"); var h="<b>"+(q.status==="approved"?"تمت الموافقة":"بانتظار موافقة الأخصائي")+"</b><br><span style='color:#5b7a76'>"+esc(q.reason)+"</span>";
          if(q.status==="approved") h+="<br>الموعد: <b>"+esc(fmt(q.appointment_at))+"</b>"; else if(q.preferred_at) h+="<br>الوقت المفضل: "+esc(fmt(q.preferred_at));
          if(q.specialist_note) h+="<br>ملاحظة الأخصائي: "+esc(q.specialist_note);
          c.innerHTML=h;
          if(q.status==="approved"){
            var j=el("button","big-btn gold","انضمام إلى المكالمة"); j.disabled=q.join!=="open"; j.style.opacity=q.join==="open"?1:.5;
            if(q.join==="early"){ c.appendChild(el("div",null,"<small style='color:#5b7a76'>يفتح زر الانضمام قبل الموعد بخمس دقائق.</small>")); }
            if(q.join==="late"){ c.appendChild(el("div",null,"<small style='color:#b45309'>انتهى وقت هذا الموعد. أرسل طلبًا جديدًا.</small>")); }
            j.onclick=function(){ j.disabled=true; post({action:"g_join",id:q.id,code:ctx.code}).then(function(r){ if(r.url){ OCall.openFrame(r.url,load); } else { ctx.toast(r.error==="not_open"?"لم يحن وقت المكالمة بعد":"تعذّر الانضمام الآن، حاول بعد قليل"); } j.disabled=false; }); };
            c.appendChild(j);
          }
          var cb=el("button","big-btn ghost","إلغاء الطلب"); cb.onclick=function(){ post({action:"g_cancel",id:q.id,code:ctx.code}).then(load); }; c.appendChild(cb);
          list.appendChild(c);
        });
      }).catch(function(){ status.textContent="تعذّر الاتصال، تحقق من الإنترنت"; });
    }
    send.onclick=function(){
      var reason=rs.value.trim(); if(reason.length<2){ ctx.toast("اكتب سبب المكالمة"); return; }
      var body={action:"g_request",code:ctx.code,reason:reason};
      if(tm.value) body.preferred_at=dt.value+"T"+tm.value+":00+03:00";
      send.disabled=true;
      post(body).then(function(r){
        if(r.ok){ ctx.toast("تم إرسال الطلب. سيحدد الأخصائي الموعد."); rs.value=""; }
        else if(r.error==="closed") ctx.toast("الطلبات متاحة فقط من ٨ لـ٣ عصرًا، الأحد للخميس");
        else if(r.error==="preferred_hours") ctx.toast("اختر وقتًا بين ٨ صباحًا و٣ عصرًا من الأحد للخميس ولم يمر");
        else if(r.error==="too_many") ctx.toast("لديك طلبان مفتوحان بالفعل");
        else ctx.toast("تعذّر إرسال الطلب");
        load();
      });
    };
    load(); timer=setInterval(function(){ if(!alive||!document.body.contains(sc)){ clearInterval(timer); alive=false; return; } load(); },30000);
  }
};
})();
