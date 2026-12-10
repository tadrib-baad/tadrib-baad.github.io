/* ObourPptx: client-side parents deck builder.
   Clones slide1 of assets/pptx/template.pptx per goal and fills the dotted
   fill-runs (الخدمة / المجال / الهدف / طريقة التطبيق). Design is preserved
   verbatim: fonts stay embedded, images and layout untouched. */
var ObourPptx = (function(){
  var TPL_URL = "assets/pptx/template.pptx";
  var RELS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout5.xml"/>' +
    '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image4.png"/>' +
    '</Relationships>';
  var CT_SLIDE = '<Override PartName="/ppt/slides/slide{N}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>';
  var PRES_REL = '<Relationship Id="rIdS{N}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide{N}.xml"/>';

  var TATBIQ_TEXT = "اختاروا مكانًا هادئًا بدون مشتتات، واجلسوا بجانب الطفل والجوال بيدكم لتطبيق البرنامج، في وقت ثابت كل يوم لمدة عشر إلى خمس عشرة دقيقة. ابدؤوا الجلسة بذكر الهدف بجملة بسيطة، ثم دعوا الطفل يستمع ويجرب وحده أولًا، وانتظروا قليلًا قبل التدخل. عزّزوا كل محاولة فورًا بكلمة مثل أحسنت وبابتسامة أو تصفيق، حتى لو كانت الإجابة غير صحيحة. وإذا تعثر الطفل فلا تصححوا بحدة، بل أعيدوا التعليمة بهدوء، ثم أشيروا إلى الإجابة، ثم ساعدوه بيده، وقللوا المساعدة تدريجيًا، وإن تعب فتوقفوا وأكملوا لاحقًا. وفي النهاية يحفظ التطبيق نتيجة الأنشطة ويراها الأخصائي، وإذا دربتم بدونه فدوّنوا التاريخ، وهل أنجز الطفل وحده أو بمساعدة، وأي صعوبة لاحظتموها.";
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  // a run whose text is only dots / ellipsis / spaces
  var DOTRUN = /<a:r><a:rPr(?:(?!<\/a:rPr>).)*?<\/a:rPr><a:t>[.…\s]+<\/a:t><\/a:r>/g;

  var BLACK = '<a:solidFill><a:srgbClr val="000000"/></a:solidFill>';
  var SPACERUN = '<a:r><a:rPr lang="ar-SA" sz="1400" dirty="0"><a:latin typeface="Sakkal Majalla" panose="02000000000000000000" pitchFamily="2" charset="-78"/><a:cs typeface="Sakkal Majalla" panose="02000000000000000000" pitchFamily="2" charset="-78"/></a:rPr><a:t> </a:t></a:r>';
  // Rewrite a dotted run's rPr for filled text: solid black, template body size
  // (14pt, the shape default), Arabic lang. Dots are accent5/lumMod 75% = faded gray.
  // keepBold: field values match their bold labels; tatbiq body is regular weight.
  function inkRpr(run, keepBold){
    var r = run
      .replace(/<a:solidFill>[\s\S]*?<\/a:solidFill>/, BLACK)
      .replace(/ sz="\d+"/, "")
      .replace(/lang="[^"]*"/, 'lang="ar-SA"');
    r = r.replace(/<a:rPr /, '<a:rPr sz="1400" ');
    if(!keepBold) r = r.replace(/ b="1"/, "");
    return r;
  }

  function fillSlide(xml, g){
    // bottom family-card: clean RTL right-aligned text with explicit sizes (template had default 18pt that overflowed)
    xml = xml.replace(/(name="مستطيل: زوايا مستديرة 33"(?:(?!<\/p:sp>)[\s\S])*?)<p:txBody>[\s\S]*?<\/p:txBody>/, function(m0, head){
      var F = '<a:latin typeface="Sakkal Majalla" panose="02000000000000000000" pitchFamily="2" charset="-78"/><a:cs typeface="Sakkal Majalla" panose="02000000000000000000" pitchFamily="2" charset="-78"/>';
      var GRAY = '<a:solidFill><a:schemeClr val="bg1"><a:lumMod val="25000"/></a:schemeClr></a:solidFill>';
      var TEAL = '<a:solidFill><a:schemeClr val="tx2"><a:lumMod val="50000"/></a:schemeClr></a:solidFill>';
      function P(txt, sz, b, fill, bef){
        return '<a:p><a:pPr algn="r" rtl="1"><a:lnSpc><a:spcPct val="98000"/></a:lnSpc><a:spcBef><a:spcPts val="' + bef + '"/></a:spcBef></a:pPr><a:r><a:rPr lang="ar-SA" sz="' + sz + '"' + (b ? ' b="1"' : '') + ' dirty="0">' + fill + F + '</a:rPr><a:t>' + txt + '</a:t></a:r></a:p>';
      }
      return head + '<p:txBody><a:bodyPr rtlCol="1" lIns="216000" rIns="216000" tIns="235000" bIns="30000" anchor="t"><a:noAutofit/></a:bodyPr><a:lstStyle/>' +
        P("الأسرة شريك النجاح في الرحلة التأهيلية", 1400, true, GRAY, 0) +
        P("نؤكد على أهمية دوركم في تطبيق الأهداف مع المستفيد/ة بشكل مستمر، والحرص على التواصل معنا ورفع أي صعوبات أو تحديات تواجهكم؛ لنتمكن من تقديم الدعم والتوجيه المناسب لتحقيق أهداف الخطة التأهيلية عن بُعد.", 1050, false, GRAY, 200) +
        P("كما نتيح لكم فرصة الالتحاق بالتدريب المباشر عبر رابط تطبيق زوم لتعزيز مهاراتكم وتطبيق الأهداف بفاعلية.", 1050, false, GRAY, 200) +
        P("«معًا نحقق التقدم ونصنع الفرق»", 1250, true, TEAL, 300) + '</p:txBody>';
    });
    // give the info box more room (moved up and taller) so the 5-step guide fits above the footer card
    xml = xml.replace('<a:off x="563270" y="1104571"/><a:ext cx="7566512" cy="1762988"/>', '<a:off x="563270" y="640000"/><a:ext cx="7566512" cy="2600000"/>');
    var fields = [["الخدمة", g.khidma], ["المجال", g.majal], ["الهدف", g.hadaf]];
    var fi = 0;
    var valueRuns = [];
    var tatbiqRpr = null;
    // Walk dotted runs in document order: 1=الخدمة 2=المجال 3=الهدف, then the طريقة التطبيق dots
    xml = xml.replace(DOTRUN, function(run){
      if(fi < 3){
        var val = esc(fields[fi++][1] || "");
        // build the value run now; it is re-inserted after its label below
        valueRuns.push(inkRpr(run, true).replace(/(<a:t>)[.…\s]+(<\/a:t>)/, "$1" + val + "$2"));
        return "";
      }
      // first طريقة التطبيق dotted run: mark with a sentinel, keep its run style; drop the rest
      if(!tatbiqRpr){
        tatbiqRpr = (inkRpr(run, false).match(/<a:rPr(?:(?!<\/a:rPr>).)*?<\/a:rPr>/) || [""])[0];
        return run.replace(/(<a:t>)[.…\s]+(<\/a:t>)/, "$1\u0001$2");
      }
      return "";
    });
    // Field rows: RTL paragraphs, label first in reading order, then space + value
    // ("الخدمة: التأهيلية"). With rtl=1 the first run renders rightmost, so the
    // colon stays attached between label and value in every renderer.
    fields.forEach(function(f, i){
      var re = new RegExp('(<a:p><a:pPr algn="r"/>(?:(?!</a:p>)[\\s\\S])*?<a:r><a:rPr(?:(?!</a:rPr>)[\\s\\S])*?</a:rPr><a:t>' + f[0] + ':</a:t></a:r>)');
      xml = xml.replace(re, function(para){
        para = para.replace('<a:pPr algn="r"/>', '<a:pPr algn="r" rtl="1"/>');
        return para + SPACERUN + (valueRuns[i] || "");
      });
    });
    // طريقة التطبيق: numbered step-by-step guide for the parent (generic, same for every goal),
    // plus an optional goal-specific line when the bank has one. Bold lead word, regular body.
    if(tatbiqRpr){
      var small = tatbiqRpr.replace(/ sz="\d+"/, "").replace(/<a:rPr /, '<a:rPr sz="1200" ');
      var own = (g.tatbiq || []).filter(function(l){ return String(l).trim() !== ""; });
      var body = (own.length ? own.join(" ") + " " : "") + TATBIQ_TEXT;
      var paras = '<a:p><a:pPr algn="just" rtl="1"><a:spcBef><a:spcPts val="900"/></a:spcBef></a:pPr><a:r>' + small + '<a:t>' + esc(body) + '</a:t></a:r></a:p>';
      xml = xml.replace(/<a:p>(?:(?!<\/a:p>)[\s\S])*?\u0001(?:(?!<\/a:p>)[\s\S])*?<\/a:p>/, paras);
    }
    return xml;
  }

  async function build(goals, filename){
    var buf = await (await fetch(TPL_URL)).arrayBuffer();
    var zip = await JSZip.loadAsync(buf);
    var slide1 = await zip.file("ppt/slides/slide1.xml").async("string");
    var n = goals.length, i;
    for(i = 0; i < n; i++){
      var k = i + 1;
      zip.file("ppt/slides/slide" + k + ".xml", fillSlide(slide1, goals[i]));
      zip.file("ppt/slides/_rels/slide" + k + ".xml.rels", RELS);
    }
    var ct = await zip.file("[Content_Types].xml").async("string");
    for(i = 2; i <= n; i++) ct = ct.replace("</Types>", CT_SLIDE.replace("{N}", i) + "</Types>");
    zip.file("[Content_Types].xml", ct);
    var pres = await zip.file("ppt/presentation.xml").async("string");
    var ids = "";
    for(i = 1; i <= n; i++) ids += '<p:sldId id="' + (256 + i) + '" r:id="rIdS' + i + '"/>';
    pres = pres.replace(/<p:sldIdLst>[\s\S]*?<\/p:sldIdLst>/, "<p:sldIdLst>" + ids + "</p:sldIdLst>");
    zip.file("ppt/presentation.xml", pres);
    var rels = await zip.file("ppt/_rels/presentation.xml.rels").async("string");
    rels = rels.replace(/<Relationship [^>]*slides\/slide1\.xml"\/>/, "");
    var add = "";
    for(i = 1; i <= n; i++) add += PRES_REL.split("{N}").join(i);
    rels = rels.replace("</Relationships>", add + "</Relationships>");
    zip.file("ppt/_rels/presentation.xml.rels", rels);
    var blob = await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 5000);
  }
  return { build: build, _fill: fillSlide };
})();
