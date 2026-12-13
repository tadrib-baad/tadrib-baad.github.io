/* Standalone canvas renderer for an authorized goal already loaded in the current session. */
(() => {
  'use strict';
  const W = 720;
  const COLORS = { bg:'#eaf8fa', white:'#ffffff', stroke:'#d6edef', ink:'#203739', deep:'#12494e', rail:'#a8dde1', teal:'#08626b', tile:'#e2f4f5', gold:'#f8d774' };
  const NUM = '٠١٢٣٤٥٦٧٨٩';
  const imageLoads = new Map();
  const V = '"Plex Arabic", "IBM Plex Sans Arabic", Arial, sans-serif';
  function image(url) {
    if (!imageLoads.has(url)) {
      const task = new Promise((res, rej) => {
        const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('Image could not be loaded')); im.src = url;
      });
      imageLoads.set(url, task);
      task.catch(() => imageLoads.delete(url));
    }
    return imageLoads.get(url);
  }
  function rect(c, x, y, w, h, r, color, stroke) {
    c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = color; c.fill();
    if (stroke) {c.strokeStyle = stroke; c.lineWidth = 2; c.stroke();}
  }
  function lines(c, t, max) {
    const out = []; let line = '';
    for (const word of t.trim().split(/\s+/u)) {
      if (line && c.measureText(line + ' ' + word).width > max) {out.push(line);line = word;}
      else line += (line ? ' ' : '') + word;
    }
    if (line) out.push(line);
    if (out.some(ln => c.measureText(ln).width > max)) throw new Error('A word does not fit the readable image width');
    return out;
  }
  function text(c, t, x, y, font, color, align='right') {
    c.direction = 'rtl'; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.font = font; c.fillText(t,x,y);
  }
  function photo(c, im, sx, sy, sw, sh, x, y, w, h) {
    const r = Math.max(w/sw,h/sh), cw = w/r, ch = h/r;
    c.save(); c.beginPath(); c.roundRect(x,y,w,h,17); c.clip();
    c.drawImage(im,sx+(sw-cw)/2,sy+(sh-ch)/2,cw,ch,x,y,w,h);
    c.restore();
  }
  function glyph(c, im, x, y, size) { c.drawImage(im,x-size/2,y-size/2,size,size); }
  // The source of each small crop is an already-published programme video. No video is fetched by the renderer.
  // If its basename changes, use the matching pictogram instead of a thumbnail from a different video.
  async function framesFor(rows, videoName, art) {
    const out = new Map();
    await Promise.all(rows.map(async (row, i) => {
      const f=row.frame, src=f && f.src==='assets/video/'+videoName && art.thumbnails?.[f.thumb];
      if (!src || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(src)) return;
      try {out.set(i,await image(src));} catch (_) { /* fall back to the pictogram */ }
    }));
    return out;
  }
  async function render(goal, art, settings={}) {
    if (!goal || typeof goal.title !== 'string' || !goal.title.trim() || !Array.isArray(goal.steps) || goal.steps.length<1 || goal.steps.length>9 || goal.steps.some(s=>typeof s!=='string'||!s.trim())) throw new Error('Goal steps are missing');
    const rows = art?.goals?.[String(goal.code)];
    if (!rows || rows.length!==goal.steps.length || rows.some(r=>!Array.isArray(r.icons)||!r.icons.length||r.icons.some(id=>!art.icons[id]))) throw new Error('Step illustration map does not match goal');
    const body = '400 38px '+V, headline = '700 46px '+V, label = '700 28px '+V, numeral = '700 34px '+V;
    if (document.fonts) await Promise.all([document.fonts.load(body,'تدريب عن بعد'),document.fonts.load(headline,'خطوات تنفيذ الهدف')]);
    const [logo, icons, frames] = await Promise.all([
      image(settings.logoURL || 'assets/img/logo.png').catch(()=>null),
      Promise.all(rows.map(r=>Promise.all(r.icons.map(id=>image('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art.icons[id])))))),
      settings.useFrames!==false ? framesFor(rows, String(goal.video||''), art) : Promise.resolve(new Map())
    ]);
    const canvas=document.createElement('canvas'); canvas.width=W;
    const c=canvas.getContext('2d',{alpha:false}); c.direction='rtl'; c.font=headline;
    const title=lines(c,goal.title,632), top=113+57*title.length+35;
    let y=top+8;c.font=body;
    const layout=goal.steps.map(step=>{const ls=lines(c,step,424),h=Math.max(174,50+52*ls.length),q={y,h,ls};y+=h+16;return q;});
    canvas.height=y+12; c.fillStyle=COLORS.bg;c.fillRect(0,0,W,canvas.height);
    rect(c,12,12,696,top-20,26,COLORS.deep);
    if (logo) {
      rect(c,35,30,84,69,18,COLORS.white);
      // The mark in the existing square file has transparent padding.
      c.drawImage(logo,77-38,64-38,76,76);
    }
    text(c,'خطوات تنفيذ الهدف',668,64,label,COLORS.gold);
    title.forEach((ln,i)=>text(c,ln,668,112+57*(i+.5),headline,COLORS.white));
    layout.forEach(({y,h,ls},i)=>{
      rect(c,12,y,696,h,26,COLORS.white,COLORS.stroke);
      const cy=y+h/2;
      c.beginPath();c.arc(656,cy,24,0,2*Math.PI);c.fillStyle=COLORS.teal;c.fill();
      text(c,NUM[i+1],656,cy,numeral,COLORS.white,'center');
      ls.forEach((ln,j)=>text(c,ln,612,cy-26*ls.length+52*(j+.5),body,COLORS.ink));
      if (frames.has(i)) {const f=frames.get(i);photo(c,f,0,0,f.width,f.height,29,cy-49,137,98);return;}
      rect(c,29,cy-53,132,106,17,COLORS.tile);
      if(icons[i].length===1) glyph(c,icons[i][0],95,cy,64);
      else {
        glyph(c,icons[i][0],122,cy,58);glyph(c,icons[i][1],59,cy,40);
        c.beginPath();c.moveTo(86,cy-21);c.lineTo(86,cy+21);c.strokeStyle=COLORS.rail;c.lineWidth=2;c.stroke();
      }
    });
    const blob = await new Promise((resolve,reject)=>canvas.toBlob(b=>b?.size ? resolve(b) : reject(new Error('Could not export goal image')),'image/webp',.84));
    return {blob,extension:blob.type==='image/webp'?'webp':'png',width:canvas.width,height:canvas.height,renderedFrames:frames.size};
  }
  window.TadribGoalStepImage=Object.freeze({render});
})();

/* Load only art; the caller supplies authorized goal text from its current session. */
(() => {
  'use strict';
  let artPromise;
  const getJson = path => fetch(path).then(r=>{if(!r.ok) throw new Error('Goal art unavailable'); return r.json();});
  const art = () => artPromise || (artPromise=Promise.all([
    getJson('assets/goal-step-art.json?v=2'),
    getJson('assets/goal-step-thumbnails.json?v=2').catch(()=>({}))
  ]).then(([map,thumbnails])=>Object.assign(map,{thumbnails})).catch(err=>{artPromise=null;throw err;}));
  window.GoalStepImage=Object.freeze({render:async g=>{
    const result=await window.TadribGoalStepImage.render({code:g.code,title:g.title,steps:g.steps,video:g.video||g.file||g.media?.video},await art());
    return {...result,ext:result.extension};
  }});
})();
