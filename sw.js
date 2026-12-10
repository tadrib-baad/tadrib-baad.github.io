/* تدريب عن بعد SW. 20261210125856 is stamped by deploy.sh on every deploy, so a new build gets a new cache
   and old caches are deleted. Pages/JS/CSS are network-first (never stale after a deploy);
   only fonts, logo and icons are cache-first. API (Supabase), video and audio bypass the SW. */
var V="obour-20261210125856";
var SHELL=["assets/img/logo.png","assets/icons/icon-192.png","assets/icons/icon-512.png","assets/icons/maskable-512.png","assets/icons/apple-touch-icon.png",
  "assets/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2","assets/fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2","assets/fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(V).then(function(c){ return Promise.all(SHELL.map(function(u){ return c.add(u).catch(function(){}); })); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k.indexOf("obour-")===0&&k!==V; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("message",function(e){ if(e.data==="skip") self.skipWaiting(); });
function staticAsset(p){ return /\/assets\/(fonts|icons)\//.test(p)||/\/assets\/img\/logo\.png$/.test(p); }
self.addEventListener("fetch",function(e){
  var r=e.request; if(r.method!=="GET") return;
  var u=new URL(r.url); if(u.origin!==location.origin) return;           // Supabase / CDN: straight to network
  if(/\.(mp4|mp3|wav)$/i.test(u.pathname)||r.headers.has("range")) return; // media: no SW
  if(staticAsset(u.pathname)){
    e.respondWith(caches.match(r).then(function(h){ return h||fetch(r).then(function(n){ var c=n.clone(); caches.open(V).then(function(ch){ ch.put(r,c); }); return n; }); }));
    return;
  }
  // everything else same-origin: network-first, cache only as offline fallback
  e.respondWith(fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(function(n){
    if(n&&n.ok&&n.type==="basic"){ var c=n.clone(); caches.open(V).then(function(ch){ ch.put(r,c); }); }
    return n;
  }).catch(function(){ return caches.match(r).then(function(h){ return h||(r.mode==="navigate"?caches.match("index.html"):Response.error()); }); }));
});

// Web Push: show the notification and tell open pages to refresh their feed
self.addEventListener("push",function(e){
  var d={}; try{ d=e.data?e.data.json():{}; }catch(x){ d={title:"تدريب عن بعد",body:e.data?e.data.text():""}; }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title||"تدريب عن بعد",{body:d.body||"",icon:"assets/icons/icon-192.png",badge:"assets/icons/icon-192.png",tag:d.tag||"obour",renotify:true,dir:"rtl",lang:"ar",data:{url:d.url||"dashboard.html"}}),
    self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(cs){ cs.forEach(function(c){ c.postMessage({t:"push"}); }); })
  ]));
});
self.addEventListener("notificationclick",function(e){
  e.notification.close();
  var url=(e.notification.data&&e.notification.data.url)||"dashboard.html";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){ if(cs[i].url.indexOf("dashboard.html")>=0&&"focus" in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
