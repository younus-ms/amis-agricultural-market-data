/* ============================================================================
   أسواق الغذاء والحبوب — AMIS food and feed markets
   Single-file offline app built from the FAO catalog's AMIS database snapshot.
   Part 1: data, language, formatting, series access, derived indicators.
   ========================================================================== */
(function () {
"use strict";

var D = JSON.parse(document.getElementById("amis-data").textContent);
var META = D.meta, SER = D.series, AUD = D.audit || {};
var COM = {}, CMDS = [], ENT = {}, ENTS = [], CTC = [];
META.commodities.forEach(function (c) { COM[c.code] = c; CMDS.push(String(c.code)); });
META.entities.forEach(function (e) { ENT[e.m49] = e; ENTS.push(e); if (!e.agg) CTC.push(String(e.m49)); });

/* ---------- language ---------- */
var LS = window.localStorage;
function lsGet(k, d) { try { var v = LS.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function lsSet(k, v) { try { LS.setItem(k, v); } catch (e) {} }
var DEFLANG = lsGet("amis.deflang", "ar") === "en" ? "en" : "ar";
var LANG = lsGet("amis.lang", DEFLANG) === "en" ? "en" : "ar";
function isAr() { return LANG === "ar"; }
function t(a, b) { return LANG === "ar" ? a : b; }
function cname(e) { var x = ENT[e]; return LANG === "ar" ? x.ar : x.en; }
function comname(c) { var x = COM[c]; return LANG === "ar" ? x.ar : x.en; }

/* ---------- DOM ---------- */
function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s === null || s === undefined ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function nd(s) { return '<bdi class="nd">' + s + "</bdi>"; }

/* ---------- numbers ---------- */
function fmt(v, dec) {
  if (v === null || v === undefined || (typeof v === "number" && !isFinite(v))) return "—";
  var d = dec === undefined ? 2 : dec;
  var x = Number(v);
  if (Math.abs(x) >= 1000) d = 0;
  return x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function sgn(v, dec) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  return (v > 0 ? "+" : v < 0 ? "−" : "") + fmt(Math.abs(v), dec);
}
function pct(v, dec) { return v === null || v === undefined || !isFinite(v) ? "—" : fmt(v, dec === undefined ? 1 : dec) + "%"; }

/* ---------- indicator registry ----------
   published columns come straight from the source; the derived ones are
   computed here from published columns and are labelled as such everywhere. */
var PUB = [
  ["production", "الإنتاج", "Production", 2],
  ["imports_nmy", "الواردات (NMY)", "Imports (NMY)", 2],
  ["exports_nmy", "الصادرات (NMY)", "Exports (NMY)", 2],
  ["domestic_utilization", "الاستخدام المحلي", "Domestic utilization", 2],
  ["food_use", "الاستخدام الغذائي", "Food use", 2],
  ["feed_use", "استخدام الأعلاف", "Feed use", 2],
  ["other_uses", "استخدامات أخرى", "Other uses", 2],
  ["opening_stocks", "المخزون الافتتاحي", "Opening stocks", 2],
  ["closing_stocks", "المخزون الختامي", "Closing stocks", 2],
  ["total_supply", "إجمالي المعروض", "Total supply", 2]
];
var DER = [
  ["utilization", "إجمالي الاستخدام", "Total utilization", 2, "mt"],
  ["stocks_use", "المخزون إلى الاستخدام", "Stocks-to-use ratio", 1, "pct"],
  ["import_dependence", "الاعتماد على الواردات", "Import dependence", 1, "pct"],
  ["self_sufficiency", "الاكتفاء الذاتي", "Self-sufficiency", 1, "pct"],
  ["export_share", "الصادرات من الإنتاج", "Exports as a share of production", 1, "pct"],
  ["stock_change", "تغيّر المخزون", "Change in stocks", 2, "mt"]
];
var IND = {}, INDS = [];
PUB.forEach(function (r) {
  IND[r[0]] = { code: r[0], ar: r[1], en: r[2], dec: r[3], kind: "pub",
    unit_ar: "مليون طن", unit_en: "million tonnes" };
  INDS.push(r[0]);
});
DER.forEach(function (r) {
  IND[r[0]] = { code: r[0], ar: r[1], en: r[2], dec: r[3], kind: "der",
    unit_ar: r[4] === "pct" ? "%" : "مليون طن", unit_en: r[4] === "pct" ? "%" : "million tonnes" };
  INDS.push(r[0]);
});
function iname(code) { var i = IND[code]; return LANG === "ar" ? i.ar : i.en; }
function iunit(code) { var i = IND[code]; return LANG === "ar" ? i.unit_ar : i.unit_en; }
function isPct(code) { return IND[code].unit_en === "%"; }

/* ---------- raw series access ---------- */
function raw(code, com, e) { return (SER[com] && SER[com][code] && SER[com][code][e]) || null; }
function rawVal(code, com, e, y) {
  var o = raw(code, com, e); if (!o) return null;
  var v = o[y]; return v === undefined ? null : v;
}
/* ---------- derived indicators ----------
   A derived value needs every component present for that entity-year;
   otherwise it is a gap, not a guess. */
function dv(code, com, e, y) {
  var dom = rawVal("domestic_utilization", com, e, y),
      exp = rawVal("exports_nmy", com, e, y),
      pro = rawVal("production", com, e, y),
      imp = rawVal("imports_nmy", com, e, y),
      op = rawVal("opening_stocks", com, e, y),
      cl = rawVal("closing_stocks", com, e, y);
  var use = (dom === null || exp === null) ? null : dom + exp;
  switch (code) {
    case "utilization": return use;
    case "stocks_use": return (use && use > 0 && cl !== null) ? 100 * cl / use : null;
    case "import_dependence": return (use && use > 0 && imp !== null) ? 100 * imp / use : null;
    case "self_sufficiency": return (use && use > 0 && pro !== null) ? 100 * pro / use : null;
    case "export_share": return (pro && pro > 0 && exp !== null) ? 100 * exp / pro : null;
    case "stock_change": return (cl === null || op === null) ? null : cl - op;
  }
  return null;
}
function val(code, com, e, y) { return IND[code].kind === "der" ? dv(code, com, e, y) : rawVal(code, com, e, y); }
function years(code, com, e) {
  var out = [];
  for (var y = META.y0; y <= META.y1; y++) if (val(code, com, e, y) !== null) out.push(y);
  return out;
}
function latestAny(code, com, e, yMax) {
  var ys = years(code, com, e);
  if (yMax !== undefined) ys = ys.filter(function (y) { return y <= yMax; });
  if (!ys.length) return null;
  var y = ys[ys.length - 1];
  return { y: y, v: val(code, com, e, y) };
}
/* Analyses and comparisons rest on the last FINAL season by default: the last
   two seasons are AMIS estimates and forecasts, and a comparison built on them
   would be a comparison of forecasts. latestAny() reaches the provisional ones. */
function latest(code, com, e, yMax) {
  var cap = (yMax === undefined || yMax > META.y1 - 2) ? META.y1 - 2 : yMax;
  return latestAny(code, com, e, cap);
}
function earliest(code, com, e, yMin) {
  var ys = years(code, com, e);
  if (yMin !== undefined) ys = ys.filter(function (y) { return y >= yMin; });
  if (!ys.length) return null;
  var y = ys[0];
  return { y: y, v: val(code, com, e, y) };
}
function coverage(code, com, e) {
  var ys = years(code, com, e);
  if (!ys.length) return { n: 0, y0: null, y1: null, missing: [], span: 0 };
  var y0 = ys[0], y1 = ys[ys.length - 1], miss = [];
  for (var y = y0; y <= y1; y++) if (val(code, com, e, y) === null) miss.push(y);
  return { n: ys.length, y0: y0, y1: y1, missing: miss, span: y1 - y0 + 1 };
}
function chg(code, com, e, y0, y1) {
  var a = earliest(code, com, e, y0), b = latest(code, com, e, y1);
  if (!a || !b || a.y === b.y) return { ok: false };
  var n = b.y - a.y;
  return { ok: true, a: a.v, b: b.v, y0: a.y, y1: b.y, n: n, d: b.v - a.v,
    pct: a.v !== 0 ? ((b.v - a.v) / Math.abs(a.v)) * 100 : null,
    cagr: a.v > 0 && b.v > 0 ? Math.pow(b.v / a.v, 1 / n) - 1 : null };
}
/* sum over every reporting entity (Egypt + the other countries + the EU aggregate).
   Only used in analyses that say so; charts never add entities together. */
function agg(code, com, y) {
  var s = null;
  ENTS.forEach(function (x) {
    var v = val(code, com, String(x.m49), y);
    if (v !== null) s = (s === null ? 0 : s) + v;
  });
  return s;
}
function aggSeries(code, com) {
  var out = [];
  for (var y = META.y0; y <= META.y1; y++) out.push([y, agg(code, com, y)]);
  return out;
}
/* ranking over countries only — the European Union row is an aggregate, never ranked */
function rankAt(code, com, yMax, dir) {
  var rows = [];
  CTC.forEach(function (e) {
    var L = latest(code, com, e, yMax);
    if (L && L.v !== null) rows.push({ e: e, y: L.y, v: L.v });
  });
  rows.sort(function (a, b) { return dir === "asc" ? a.v - b.v : b.v - a.v; });
  rows.forEach(function (r, i) { r.rank = i + 1; });
  return rows;
}
function rankOf(code, com, e, yMax, dir) {
  var rows = rankAt(code, com, yMax, dir);
  for (var i = 0; i < rows.length; i++) if (rows[i].e === e) return rows[i];
  return null;
}
function pearson(pairs) {
  var n = pairs.length; if (n < 3) return null;
  var sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
  pairs.forEach(function (p) { sx += p[0]; sy += p[1]; sxx += p[0] * p[0]; syy += p[1] * p[1]; sxy += p[0] * p[1]; });
  var num = n * sxy - sx * sy;
  var den = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
  return den === 0 ? null : num / den;
}
function median(arr) {
  var a = arr.slice().sort(function (x, y) { return x - y; });
  if (!a.length) return null;
  var m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
function mean(arr) {
  if (!arr.length) return null;
  return arr.reduce(function (a, b) { return a + b; }, 0) / arr.length;
}
function stdev(arr) {
  if (arr.length < 2) return null;
  var m = mean(arr);
  return Math.sqrt(arr.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / (arr.length - 1));
}
function season(com, y) {
  var s = (META.seasons[com] || {})[String(y)];
  return s || (y + "/" + String((y + 1) % 100).padStart(2, "0"));
}
function mtLabel() { return t("مليون طن", "million tonnes"); }
/* AMIS publishes estimates and forecasts for the current and next marketing
   year. The database carries no status column, so the app treats the last two
   seasons as provisional everywhere and says so. */
var YF = META.y1 - 2;   /* last final season */
function isProv(y) { return y !== null && y !== undefined && y >= META.y1 - 1; }
function latestActual(code, com, e) { return latest(code, com, e); }
function provBadge(y) { return isProv(y) ? ' <span class="badge proj">' + t("مبدئي", "provisional") + "</span>" : ""; }

/* ---------- fragments ---------- */
function prov(code, com, e, y, extra) {
  var s = nd(comname(com)) + " · " + esc(iname(code)) + " · " + (y ? nd(season(com, y)) : t("كل السنوات", "all years")) +
    " · " + esc(t("الفاو — AMIS", "FAO — AMIS"));
  if (e) s = nd(cname(e)) + " · " + s;
  if (extra) s += " · " + extra;
  return '<div class="prov">' + s + "</div>";
}
function figs(items) {
  var h = '<div class="figs">';
  items.forEach(function (f) {
    h += '<div class="fig"><div class="fl">' + f[0] + '</div><div class="fv">' + f[1] +
      (f[2] ? '<span class="fu">' + f[2] + "</span>" : "") + "</div>" +
      (f[3] ? '<div class="fn">' + f[3] + "</div>" : "") + "</div>";
  });
  return h + "</div>";
}
function formula(txt) { return '<div class="formula">' + esc(txt) + "</div>"; }
function note(txt, cls) { return '<div class="note' + (cls ? " " + cls : "") + '">' + txt + "</div>"; }
function concl(txt) { return '<div class="concl"><span class="cl">' + t("الخلاصة", "Conclusion") + "</span>" + txt + "</div>"; }
function cap(txt) { return '<div class="cap">' + txt + "</div>"; }
function tbl(headers, rows, cls) {
  var h = '<div class="scroll"><table' + (cls ? ' class="' + cls + '"' : "") + "><thead><tr>";
  headers.forEach(function (x) { h += "<th>" + x + "</th>"; });
  h += "</tr></thead><tbody>";
  rows.forEach(function (r) {
    h += "<tr>";
    r.forEach(function (cell, i) {
      if (cell && typeof cell === "object" && cell.html !== undefined) h += "<td" + (cell.cls ? ' class="' + cell.cls + '"' : "") + ">" + cell.html + "</td>";
      else h += "<td" + (i > 0 ? ' class="num"' : "") + ">" + cell + "</td>";
    });
    h += "</tr>";
  });
  return h + "</tbody></table></div>";
}
function toast(msg) {
  var box = el("toast"); if (!box) return;
  box.textContent = msg; box.classList.add("on");
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { box.classList.remove("on"); }, 2600);
}
function csvDownload(name, rows) {
  var out = rows.map(function (r) {
    return r.map(function (c) {
      var s = c === null || c === undefined ? "" : String(c);
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(",");
  }).join("\r\n");
  var blob = new Blob(["\ufeff" + out], { type: "text/csv;charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast(t("تم تنزيل الملف: ", "File downloaded: ") + name);
}

/* ============================================================================
   Part 2: plain explanations for every screen, chart, table and control
   ========================================================================== */
var EX = {
 "screen:overview": {
  what: ["الصفحة دي بتعرض آخر أرقام مصر في المحاصيل الأربعة اللي بتغطيها قاعدة AMIS — القمح والأرز والذرة وفول الصويا — مع اسم المحصول والسنة تحت كل رقم.",
         "This screen shows Egypt's latest numbers for the four crops the AMIS database covers — wheat, rice, maize and soybean — with the crop and the year under every figure."],
  ana: ["زي لوحة في مخبز: كل محصول له خانة، وفي كل خانة الرقم وتاريخه. تعرف من نظرة واحدة إيه اللي البلد بتزرعه وإيه اللي بتستورده.",
        "Like the board in a bakery: one box per product, and in each box the number and its date. One look tells you what the country grows and what it buys in."],
  where: ["كل الأرقام من قاعدة بيانات AMIS المنشورة على كتالوج الفاو، ومكتوب تحت كل كارت المحصول والسنة والناشر. تاريخ سحب البيانات مكتوب في صفحة المصادر والمنهج.",
          "Every number comes from the AMIS database published on FAO's catalog, and each card names the crop, the year and the publisher. The download date is on the sources-and-method screen."],
  why: ["عشان تاخد صورة سريعة عن موقف مصر الغذائي في نص دقيقة، وفي نفس الوقت تقدر تتأكد من أي رقم بنفسك في صفحة المصادر.",
        "So you get a quick picture of Egypt's food position in half a minute, while still being able to check any number yourself on the sources screen."]
 },
 "screen:series": {
  what: ["الصفحة دي بتعرض المؤشر اللي تختاره، لمحصول تختاره، سنة بسنة، لأي مجموعة دول تحددها.",
         "This screen shows the indicator you pick, for the crop you pick, year by year, for any set of countries you choose."],
  ana: ["زي كشف حساب لمحصول: الرسم بيوريك الاتجاه، والجدول بيوريك كل موسم برقمه. الاتنين من نفس البيانات.",
        "Like a bank statement for one crop: the chart shows the trend, the table shows every season with its number. Both come from the same data."],
  where: ["من قاعدة AMIS مباشرة بلا أي تعديل. لو المصدر مش ناشر رقم لموسم معين، الخلية تبقى «—» والخط يقف عند الموسم ده ويكمل بعديه.",
          "Straight from the AMIS database with no adjustment. If the source published no number for a season, the cell shows a dash and the line stops there and resumes after the gap."],
  why: ["الاتجاه أهم من رقم موسم واحد. الرسم بيوريك هل الرقم بيتحسن ولا بيتدهور، والجدول بيديك الرقم اللي تنقله أو تحسب بيه.",
        "The trend matters more than a single season. The chart shows whether the number is improving or slipping, and the table gives you the figure to quote or compute with."]
 },
 "screen:compare": {
  what: ["نفس المؤشر ونفس المحصول في كل دول AMIS جانب بعض، كل دولة بآخر موسم عندها. الرسم أفقى عشان الأسماء تتقرأ، والجدول تحته فيه الرقم وسنته.",
         "The same indicator and crop across the AMIS countries side by side, each country at its own latest season. The chart is horizontal so the names are readable; the table below gives the value and its year."],
  ana: ["زي ما تحط عربيات على ميزان واحد، كل واحدة بآخر قراءة عندها، وتكتب جنب كل قراءة تاريخ القياس.",
        "Like putting several vehicles on one scale, each with its most recent reading, and writing the date of each reading next to it."],
  where: ["قاعدة AMIS، مؤشر واحد ومحصول واحد لكل الدول. سنة كل دولة مكتوبة جنب رقمها لأن السنوات مش واحدة دايماً.",
          "The AMIS database, one indicator and one crop for all countries. Each country's year is written next to its value because the years are not always the same."],
  why: ["عشان تعرف موقع مصر الحقيقي بالنسبة لدول بتشتري وتبيع نفس المحصول، بدل ما تشوف رقمها لوحده من غير مرجع.",
        "So you can see where Egypt really stands next to the countries that buy and sell the same crop, instead of reading its number with no reference point."]
 },
 "screen:simulate": {
  what: ["القسم ده بياخد آخر رقم مقاس ويطبّق عليه معدل تغيير تختاره أنت، لمواسم جاية. مش بيانات: ده حساب ظاهر بالمعادلة، ومكتوب عليه «إسقاط» في كل مكان.",
         "This section takes the latest measured value and applies a rate of change you choose, forward in time. It is not data: it is arithmetic with the formula shown, and it is labelled a projection everywhere."],
  ana: ["زي ما تحسب ميعاد وصولك لو مشيت بنفس السرعة الحالية: الرقم مفيد للتخطيط، لكنه مش وعد — لو السرعة اتغيرت، الوصول يتغير.",
        "Like working out your arrival time if you keep your current speed: useful for planning, but not a promise. If the speed changes, the arrival time changes."],
  where: ["نقطة البداية رقم حقيقي من AMIS (محصول ومؤشر وموسم مكتوبين). باقي الأرقام حساب البرنامج من المعدل اللي اخترته، ومفيش أي رقم منها منشور من الفاو.",
          "The starting point is a real AMIS number (crop, indicator and season named). Every later number is this app's arithmetic from the rate you chose; none of them is published by FAO."],
  why: ["عشان تشوف أثر معدل معين: لو الاستيراد كمل بنفس السرعة، فين نكون بعد عشر سنين؟ ولو بطّأ، إيه الفرق؟",
        "So you can see what a given rate does: if imports keep growing at the same speed, where do we land in ten years, and what changes if they slow?"]
 },
 "screen:analyses": {
  what: ["الصفحة دي فيها التحليلات المرقّمة: كل واحد بيحسب أرقامه من البيانات المخزّنة، ويكتب المعادلة والافتراض والخلاصة بالكلام العادي.",
         "This screen holds the numbered analyses: each one computes its figures from the stored data and writes the formula, the assumption and a plain-language conclusion."],
  ana: ["زي تقرير طبيب: قياس، ثم شرح إزاي اتقاس، ثم جملة واحدة معناها إيه. مش جدول أرقام من غير تفسير.",
        "Like a doctor's note: a measurement, then how it was measured, then one sentence on what it means. Not a table of numbers with no reading."],
  where: ["من نفس اللقطة المخزّنة من قاعدة AMIS. كل تحليل بيسمّي المحصول والمؤشر والموسم جوه أرقامه.",
          "From the same stored AMIS snapshot. Every analysis names the crop, the indicator and the season inside its own figures."],
  why: ["عشان تعرف مش بس الرقم، لكن إيه اللي بيقوله وإيه اللي مايقولهوش. التحليل بيقف عند الوصف، ومابيدّعيش سبب.",
        "So you get not just the number but what it does and does not say. The analyses stop at description and do not claim causes."]
 },
 "screen:sources": {
  what: ["الصفحة دي بتقول المصدر بالظبط: مين نشر البيانات، بأي ترخيص، إزاي البرنامج سحبها، وإيه حدودها وأخطاؤها المعروفة.",
         "This screen states the source exactly: who published the data, under which licence, how the app downloaded it, and what its limits and known errors are."],
  ana: ["زي الملصق على علبة دواء: المادة، الجرعة، والتحذيرات. لو مش عارف المصدر، مش تقدر تعتمد على الرقم.",
        "Like the label on a medicine box: the ingredient, the dose, and the warnings. Without the source, you cannot rely on the number."],
  where: ["فيها اسم كل عمود كما هو في المصدر، والرابط اللي اتسحبت منه البيانات، وتاريخ السحب، ونتيجة فحص الاتساق على كل صف.",
          "It lists each column as the source names it, the link the data was downloaded from, the download date, and the result of the consistency check on every row."],
  why: ["عشان أي حد يقدر يعيد نفس الأرقام بنفسه، ويعرف إيه اللي البرنامج ماعندهوش إجابة عليه.",
        "So anyone can reproduce the same numbers, and know what this app does not answer."]
 },
 "chart:overview": {
  what: ["خط لمصر في المحصول المختار: إما الإنتاج أو الواردات أو الاستخدام، من أول موسم لآخر موسم منشور.",
         "One line for Egypt in the chosen crop: production, imports or use, from the first to the last published season."],
  ana: ["زي ما ترسم إنتاج حديقة كل سنة: النقطة بتاعة كل سنة، والخط بينهم بيوضح إذا كانت بتكبر بسرعة ولا واقفة.",
        "Like plotting a garden's harvest every year: one point per year, and the line shows whether it is growing fast or has stalled."],
  where: ["قاعدة AMIS، سنة بسنة، بلا أي ملء للفراغات. الموسم مكتوب بصيغة 2024/25 كما في المصدر.",
          "The AMIS database, season by season, with no gap filling. The season is written as 2024/25 exactly as in the source."],
  why: ["أقصر طريقة تشوف بيها هل البلد بتعتمد على نفسها أكتر ولا أقل، وإمتى اتغير الاتجاه.",
        "The shortest way to see whether the country is relying on itself more or less, and when the direction changed."]
 },
 "chart:series": {
  what: ["خط لكل دولة مختارة، موسم بموسم. لو موسم ناقص، الخط بيقف عنده ويكمل بعده من غير ما يوصّل النقطتين.",
         "One line per selected country, season by season. If a season is missing, the line stops there and resumes after it without joining the two points."],
  ana: ["زي صورة فيها جزء مقطوع: بنشوف الجزء الموجود، وبنسيب الفراغ فاضي بدل ما نلوّن عليه.",
        "Like a photo with a torn strip: you see what exists, and you leave the gap empty instead of painting over it."],
  where: ["البيانات المخزّنة من قاعدة AMIS. الفراغ معناه «المصدر مش ناشر رقم»، ومش معناه صفر.",
          "The stored AMIS data. A gap means the source published no number, not that the value was zero."],
  why: ["عشان ماتقارنش نقطتين بينهم فراغ كبير كأنهم متصلين، وتعرف بالظبط أي مواسم فيها دليل وأي مواسم مافيهاش.",
        "So you do not read two points across a big gap as if they were connected, and you know exactly which seasons have evidence and which do not."]
 },
 "chart:compare": {
  what: ["أعمدة أفقية: طول العمود هو قيمة المؤشر، وكل عمود مكتوب جنبه الرقم وسنته.",
         "Horizontal bars: the bar length is the indicator value, and each bar is labelled with its number and year."],
  ana: ["زي ما تصفّ مساطر جنب بعض على حيطة واحدة، كل واحدة بعلامة عند آخر قياس ليها.",
        "Like rulers lined up on one wall, each with a mark at its most recent measurement."],
  where: ["قاعدة AMIS، آخر موسم متاح لكل دولة على حدة. الاتحاد الأوروبي مستبعد لأنه تجميع مش دولة.",
          "The AMIS database, each country's own latest available season. The European Union is left out because it is an aggregate, not a country."],
  why: ["المقارنة البصرية أسرع من جدول، بشرط إنك تفضل شايف سنة كل عمود.",
        "Visual comparison is faster than a table, provided you keep seeing each bar's year."]
 },
 "chart:sim": {
  what: ["الجزء المتصل هو التاريخ المقاس، والجزء المتقطع هو الإسقاط المحسوب من المعدل اللي اخترته.",
         "The solid part is measured history; the dashed part is the projection computed from the rate you chose."],
  ana: ["زي خط مرسوم على الأرض: الجزء اللي اتخط فعلاً بلون، والجزء المتوقع تكملة بخط متقطع — لو المشية اتغيرت، التكملة تتغير.",
        "Like a line drawn on the floor: the part already walked is solid, the expected continuation is dashed. If the pace changes, the continuation changes."],
  where: ["نقطة البداية رقم منشور من AMIS؛ كل ما بعدها حساب البرنامج.",
          "The starting point is a published AMIS number; everything after it is this app's arithmetic."],
  why: ["عشان تفرّق بالعين بين اللي اتقاس واللي اتوقع، من غير ما تحتاج تقرا الأرقام.",
        "So your eye separates what was measured from what was projected without reading the numbers."]
 },
 "chart:stack": {
  what: ["شريط لكل موسم، مقسوم إلى استخدام غذائي وأعلاف واستخدامات أخرى. مجموع الأجزاء هو الاستخدام المحلي.",
         "One bar per season, split into food use, feed use and other uses. The parts add up to domestic utilization."],
  ana: ["زي ما تقسم مصروف البيت لطعام وفواتير وأشياء أخرى: الشريط بيوريك المجموع، والتقسيم بيوريك هو رايح فين.",
        "Like splitting a household budget into food, bills and other things: the bar shows the total, the split shows where it goes."],
  where: ["ثلاثة أعمدة منشورة في AMIS. المصدر نفسه بيضمن إن مجموعهم يساوي الاستخدام المحلي، والبرنامج بيفحص ده في كل صف.",
          "Three published AMIS columns. The source itself guarantees that they add up to domestic utilization, and the app checks that on every row."],
  why: ["عشان تعرف هل الزيادة في الاستهلاك جاية من أكل الناس ولا من أعلاف الحيوانات — الاتنين بيستوردوا، لكن بطرق مختلفة.",
        "So you know whether rising use comes from people eating or from animal feed — both import, but in different ways."]
 },
 "table:coverage": {
  what: ["جدول بيقول لكل محصول: أول موسم، آخر موسم، عدد المواسم اللي فيها رقم، والمواسم الناقصة في النص.",
         "A table that says, for each crop: the first season, the last season, how many seasons carry a number, and how many are missing in between."],
  ana: ["زي كشف حضور: مش بس الدرجات، لكن كام حصة اتسجلت وكام حصة فاضية.",
        "Like an attendance sheet: not only the marks, but how many sessions were recorded and how many are blank."],
  where: ["محسوب من اللقطة المخزّنة نفسها، محصول بمحصول، لمصر.",
          "Computed from the stored snapshot itself, crop by crop, for Egypt."],
  why: ["عشان تعرف قبل ما تبني على رقم: بياناته كاملة ولا فيها فراغات؟ المؤشرات اللي فيها فراغات كبيرة ماينفعش ترسم عليها خط موسم بموسم.",
        "So you know before relying on a number whether its data is complete or has holes. Series with big holes are not suitable for a season-by-season line."]
 },
 "table:series": {
  what: ["كل صف موسم، وكل عمود دولة، والخلية فيها الرقم أو «—» لو مفيش رقم منشور.",
         "Each row is a season, each column a country, and each cell holds the number or a dash when none was published."],
  ana: ["زي جدول مباريات: التقاطع بين الفريق والموسم بيقول النتيجة، ولو الماتش ماتلعبش بتلاقي شرطة.",
        "Like a fixture table: the crossing of team and season gives the result, and a match that was not played leaves a dash."],
  where: ["اللقطة المخزّنة من قاعدة AMIS بلا تعديل.",
          "The stored AMIS snapshot, unmodified."],
  why: ["عشان تنقل رقم محدد بدقته، وتعرف إذا كان الموسم اللي بتتكلم عنه موجود أصلاً.",
        "So you can quote a specific number precisely, and know whether the season you are talking about exists at all."]
 },
 "table:compare": {
  what: ["لكل دولة: القيمة، الموسم، والفرق عن أعلى دولة وعن أقل دولة في نفس المؤشر ونفس المحصول.",
         "For each country: the value, the season, and the gap to the highest and the lowest on the same indicator and crop."],
  ana: ["زي ترتيب في مسابقة مع توضيح إن كل متسابق جرى في يوم مختلف.",
        "Like a race ranking that notes each runner ran on a different day."],
  where: ["قاعدة AMIS، وكل رقم بموسمه.",
          "The AMIS database, and every number with its season."],
  why: ["عشان المقارنة تبقى عادلة وواضحة: مين أعلى، بكم، وموسم كام.",
        "So the comparison is fair and clear: who is higher, by how much, and in which season."]
 },
 "table:sim": {
  what: ["القيم كل خمس سنين: عمود للموسم، وعمود للرقم المقاس، وعمود للإسقاط، وعمود للفرق عن الأساس.",
         "Values every five years: one column for the season, one for the measured number, one for the projection, one for the change from the base."],
  ana: ["زي جدول رحلة: عمود للحتة اللي مشيتها فعلاً، وعمود للحتة اللي متوقع تمشيها لو كمّلت بنفس السرعة.",
        "Like a journey table: one column for the part actually travelled, one for the part you would cover if you kept the same speed."],
  where: ["عمود «مقاس» من AMIS؛ عمود «إسقاط» حساب البرنامج.",
          "The “measured” column is from AMIS; the “projection” column is this app's arithmetic."],
  why: ["عشان تشوف الأرقام نفسها مش بس الخط، وتقدر تنسخ أي واحد منهم في ملف.",
        "So you see the numbers themselves and not only the line, and can copy any of them into a file."]
 },
 "ctl:lang": {
  what: ["زرار بيغيّر لغة العرض بين العربي والإنجليزي، والقائمة اللي جنبه بتحدد اللغة اللي البرنامج يفتح بيها في المرة الجاية.",
         "A button that switches the display language between Arabic and English, and the list beside it sets the language the app opens with next time."],
  ana: ["زي ما تختار لغة القائمة في التلفزيون: التغيير فوري، والاختيار بيفضل محفوظ.",
        "Like choosing the menu language on a TV: the change is instant and the choice is remembered."],
  where: ["إعداد محلي على جهازك، محفوظ في المتصفح، ومش بيتبعت لأي مكان.",
          "A local setting on your device, stored by the browser, not sent anywhere."],
  why: ["عشان تفتح البرنامج باللغة اللي تريحك، وتغيّرها في أي لحظة من غير ما تفقد مكانك.",
        "So you can open the app in the language you prefer and switch at any moment without losing your place."]
 },
 "ctl:commodity": {
  what: ["أزرار المحاصيل الأربعة: القمح والأرز والذرة وفول الصويا. كل محصول له ميزانه المستقل، والأرقام مش بتتخلط بينهم.",
         "Buttons for the four crops: wheat, rice, maize and soybean. Each crop has its own balance sheet, and the numbers are never mixed between them."],
  ana: ["زي أربع درج في مطبخ واحد: كل درج فيه حاجة مختلفة، ومجموعهم مش معناه حاجة واحدة.",
        "Like four drawers in one kitchen: each holds something different, and their total means nothing on its own."],
  where: ["أسماء المحاصيل من المصدر، وأكوادها 1 و4 و5 و6 كما في قاعدة AMIS.",
          "Crop names come from the source, with codes 1, 4, 5 and 6 exactly as in the AMIS database."],
  why: ["عشان ماتجمعش قمح وأرز في رقم واحد: المحاصيل الأربعة بتتاجر في أسواق مختلفة وبأسعار مختلفة.",
        "So you never add wheat and rice into one number: the four crops trade in different markets at different prices."]
 },
 "ctl:indicator": {
  what: ["قائمة المؤشرات المتاحة: عشرة أعمدة منشورة من المصدر، وستة محسوبة هنا من الأعمدة المنشورة.",
         "The list of available indicators: ten columns published by the source, and six computed here from the published columns."],
  ana: ["زي اختيار القناة: كل قناة محتوى مختلف، لكن نفس الشاشة.",
        "Like changing the channel: different content, same screen."],
  where: ["الأعمدة المنشورة منقولة بأسمائها كما في المصدر. المحسوبة معادلتها مكتوبة في صفحة المصادر والمنهج.",
          "The published columns keep the source's own names. The computed ones have their formulas written on the sources screen."],
  why: ["عشان تتنقل بين الإنتاج والاستيراد والمخزون بسرعة، وتشوف نفس الدولة من زوايا مختلفة.",
        "So you can move between production, imports and stocks quickly, and see the same country from different angles."]
 },
 "ctl:entities": {
  what: ["أزرار بتضيف أو تشيل دولة من الرسم والجدول. مصر موجودة في القايمة الأول، وبعدها السعودية وتركيا وجنوب أفريقيا.",
         "Buttons that add or remove a country from the chart and table. Egypt comes first in the list, then Saudi Arabia, Türkiye and South Africa."],
  ana: ["زي ما تختار مين يقف في الصورة: كل ما قللت الناس، الصورة بقت أوضح.",
        "Like choosing who stands in the photo: the fewer people, the clearer the picture."],
  where: ["قائمة الدول جزء من البرنامج؛ البيانات لكل دولة من قاعدة AMIS. الاتحاد الأوروبي مكتوب عليه إنه تجميع.",
          "The country list is part of the app; each country's data comes from AMIS. The European Union row is marked as an aggregate."],
  why: ["عشان ماتزحمش الرسم بأربعة وعشرين خط لما تكون مهتم بأربع دول.",
        "So you are not crowding the chart with twenty-four lines when you care about four."]
 },
 "ctl:export": {
  what: ["زرار بيحمّل البيانات اللي على الشاشة كملف CSV يفتح في Excel، بكل رقم وموسمه.",
         "A button that downloads the data on screen as a CSV file that opens in Excel, with every number and its season."],
  ana: ["زي ما تصوّر الصفحة، لكن بدل صورة بتاخد الجدول نفسه قابل للتعديل.",
        "Like taking a photo of the page, except you get the table itself, editable."],
  where: ["من نفس البيانات المخزّنة، بنفس الدقة المعروضة.",
          "From the same stored data, at the same precision shown."],
  why: ["عشان تكمل شغلك في Excel من غير ما تكتب رقم بإيدك — والكتابة بالإيد هي أشهر مصدر للغلط.",
        "So you can carry on in Excel without retyping numbers by hand — and retyping by hand is the most common source of error."]
 },
 "method:formula": {
  what: ["بيوضح المعادلة اللي حسب بيها الإسقاط، وكل رقم فيها، والافتراضات اللي بقت عليها.",
         "It shows the formula behind the projection, every number in it, and the assumptions it rests on."],
  ana: ["زي وصفة مكتوبة: لو نفّصت نفس الخطوات بنفس المقادير، تطلع نفس النتيجة.",
        "Like a written recipe: run the same steps with the same amounts and you get the same result."],
  where: ["نقطة البداية رقم منشور؛ المعدل اختيارك؛ الناتج حساب.",
          "The starting point is a published number; the rate is your choice; the result is arithmetic."],
  why: ["عشان الرقم مايبقاش صندوق أسود. لو مش مقتنع بالافتراض، تقدر تغيّره وتشوف الفرق.",
        "So the number is not a black box. If you disagree with the assumption, you can change it and see the difference."]
 },
 "method:source": {
  what: ["بيوصف من أين جاءت البيانات بالضبط: الكتالوج، والواجهة البرمجية، والاستعلام اللي اتشغّل.",
         "It describes exactly where the data came from: the catalog, the API, and the query that was run."],
  ana: ["زي رقم فاتورة مع رقم الطلب: تقدر ترجع لنفس المصدر وتتأكد.",
        "Like an invoice with an order number: you can go back to the same source and check."],
  where: ["روابط حقيقية قابلة للفتح، وتاريخ سحب محفوظ في الملف نفسه.",
          "Real links you can open, and a download date stored inside the file itself."],
  why: ["عشان أي رقم هنا يبقى قابل للتحقق، مش كلام مكتوب في تطبيق.",
        "So every number here is verifiable, not just a claim written in an app."]
 },
 "method:derived": {
  what: ["النسب المحسوبة (المخزون إلى الاستخدام، الاعتماد على الواردات، الاكتفاء الذاتي، نصيب الصادرات) محسوبة هنا من أعمدة منشورة.",
         "The computed ratios (stocks-to-use, import dependence, self-sufficiency, export share) are computed here from published columns."],
  ana: ["زي ما تحسب نسبة الإيجار من مرتبك: الرقمين من كشف الحساب، والنسبة حسابك أنت.",
        "Like working out rent as a share of your salary: both numbers come from the statement, the ratio is your own arithmetic."],
  where: ["البسط والمقام منشورين في AMIS؛ النسبة مش منشورة ومحسوبة هنا، ومكتوب عليها كده.",
          "Numerator and denominator are published in AMIS; the ratio is not published and is computed here, and labelled as such."],
  why: ["عشان تقارن دول بحجم مختلف: 2 مليون طن مخزون معناها حاجة مختلفة لدولة بتستهلك 4 وأخرى بتستهلك 40.",
        "So you can compare countries of different sizes: 2 million tonnes of stocks means something different for a country that uses 4 and one that uses 40."]
 },
 "method:limits": {
  what: ["الحدود المعروفة في البيانات نفسها: أخطاء في صفوف، أعمدة ناقصة، تجميعات مخلوطة بدول، وتقديرات في المواسم الأخيرة.",
         "The known limits in the data itself: faulty rows, missing columns, aggregates mixed in with countries, and estimates in the latest seasons."],
  ana: ["زي خريطة قديمة شوية: مفيدة جداً، لكن فيه طرق مرسومة غلط، وطرق جديدة مش موجودة.",
        "Like a slightly old map: very useful, but some roads are drawn wrong and new ones are missing."],
  where: ["كل حد منها مكتوب مع الأرقام اللي بتثبته: عدد الصفوف، والموسم، والدولة.",
          "Every limit is written next to the figures that establish it: the row count, the season and the country."],
  why: ["عشان تعرف إمتى تثق في الرقم وإمتى تسأل. تطبيق بيقول حدوده أصدق من تطبيق بيقول إنه كامل.",
        "So you know when to trust a number and when to ask. An app that states its limits is more honest than one that claims to be complete."]
 },
 "ctl:scenario": {
  what: ["أزرار بتختار المحاكاة: كل زرار بيعرض حساب مختلف على نفس البيانات، من نمو بمعدل ثابت لحد سيناريو توقف الاستيراد.",
         "Buttons that choose the simulation: each one shows a different calculation on the same data, from constant-rate growth to an import stop."],
  ana: ["زي ما تختار مسطرة مختلفة لنفس الحيطة: كل واحدة بتقيس حاجة، والحيطة زي ما هي.",
        "Like picking a different ruler for the same wall: each measures something else, and the wall does not change."],
  where: ["كل المحاكاات من نفس اللقطة المخزّنة. الأرقام المقاسة مكتوب عليها «مقاس»، والباقي «إسقاط».",
          "Every simulation uses the same stored snapshot. Measured numbers are labelled “measured”; the rest are labelled “projection”."],
  why: ["عشان تشوف نفس السؤال من أكتر من ناحية: كام طن، وكام شهر، وكام في المية، وإيه المعدل المطلوب.",
        "So you can see the same question from several sides: how many tonnes, how many months, what percentage, and what rate is needed."]
 },
 "sim:imports": {
  what: ["بيحسب الفجوة بين الاستخدام والإنتاج في كل موسم، ويعرضها جنب الواردات المنشورة، ويسقط الاتنين لقدام بمعدلين تختارهم.",
         "It computes the gap between use and production every season, shows it next to published imports, and projects both forward at two rates you choose."],
  ana: ["زي الفرق بين مصروف البيت ودخله: لو المصروف أكبر، الفرق لازم يتغطى من برّه — قرض أو تحويل. هنا الفرق بيتغطى بواردات.",
        "Like the gap between a household's spending and its income: if spending is larger, the difference must come from outside — a loan or a transfer. Here the difference is covered by imports."],
  where: ["الاستخدام والإنتاج منشورين في AMIS؛ الطرح محسوب هنا. الإسقاط حساب البرنامج من المعدلين.",
          "Use and production are published in AMIS; the subtraction is computed here. The projection is the app's arithmetic from the two rates."],
  why: ["بيقول حجم الفرق بالطن لو الاستخدام كمل بنفس سرعته والإنتاج بنفس سرعته، وبيوضح إن تقليل الواردات مش قرار استيراد، لكن قرار إنتاج أو استخدام.",
        "It gives the size of the gap in tonnes if use and production keep their speeds, and shows that cutting imports is not an import decision but a production or use decision."]
 },
 "sim:cover": {
  what: ["بيحسب المخزون الختامي موسم بموسم من الفرق بين المعروض والاستخدام، ويحوّله لتغطية بالنسبة المئوية.",
         "It computes closing stock season by season from the difference between supply and use, and turns it into cover as a percentage."],
  ana: ["زي رصيد في حساب بنكي بتسحب منه كل شهر: لو السحب أكبر من الإيداع، الرصيد بينزل، والرقم بيقول بعد كام شهر يخلص.",
        "Like a bank balance you draw on every month: if the withdrawal exceeds the deposit, the balance falls, and the number says after how many months it runs out."],
  where: ["المخزون والاستخدام منشورين؛ حركة المخزون والإسقاط حساب البرنامج.",
          "Stock and use are published; the stock movement and the projection are the app's arithmetic."],
  why: ["التغطية هي رقم الأمان في أي سوق حبوب: مخزون قليل معناه إن أي تعطل في الاستيراد بيوصل للسعر بسرعة.",
        "Cover is the safety number in any grain market: a thin stock means any disruption to imports reaches the price quickly."]
 },
 "sim:ss": {
  what: ["بيحسب نسبة الإنتاج للاستخدام كل موسم، ويسقطها لقدام بمعدل نمو إنتاج ومعدل نمو استخدام تختارهم.",
         "It computes production as a share of use every season and projects it forward with a production growth rate and a use growth rate you choose."],
  ana: ["زي نسبة اللي بتزرعه للي بتاكله في البيت: لو أكل البيت بيكبر أسرع من الزرع، النسبة بتنزل حتى لو الزرع زاد.",
        "Like the share of what you grow to what the household eats: if the household's appetite grows faster than the plot, the share falls even though the harvest rose."],
  where: ["الإنتاج والاستخدام منشورين؛ النسبة والإسقاط حساب البرنامج.",
          "Production and use are published; the ratio and the projection are the app's arithmetic."],
  why: ["بيوضح إن النسبة بتتحرك بحركتين مش واحدة، وإن معدل نمو صغير في الاستخدام بياكل نمو كبير في الإنتاج.",
        "It shows that the ratio moves with two speeds, not one, and that a small growth in use eats a large growth in production."]
 },
 "sim:runout": {
  what: ["بيحسب كام شهر المخزون الحالي يكفي لو الاستيراد وقف تماماً، والإنتاج والاستخدام كمعدلهم الشهري.",
         "It computes how many months the current stock lasts if imports stopped completely, with production and use at their monthly averages."],
  ana: ["زي ما تسأل: لو السوق قفل، الأكل اللي في البيت يكفي كام يوم؟ السؤال مش عن الكمية، لكن عن المدة.",
        "Like asking how many days the food at home lasts if the market closed. The question is not the quantity but the duration."],
  where: ["المخزون والإنتاج والاستخدام منشورين؛ القسمة على 12 والعدّ محسوبين هنا.",
          "Stock, production and use are published; dividing by 12 and counting the months are computed here."],
  why: ["ده الرقم اللي بيتحول لحظة أزمة: مش كام طن عندنا، لكن بكرة ولا بعد شهرين.",
        "This is the number that matters in a crisis: not how many tonnes we hold, but whether it lasts until next week or two months."]
 },
 "sim:basket": {
  what: ["بيجمع واردات المحاصيل الأربعة لمصر في رقم واحد بالطن، ويسقط كل محصول بمعدله.",
         "It adds Egypt's imports of the four crops into one tonnage and projects each crop at its own rate."],
  ana: ["زي فاتورة مشتريات الشهر: البنود مختلفة، لكن المجموع هو اللي بيدفع، والتوزيع بيقول الفلوس رايحة فين.",
        "Like a month's shopping bill: the lines differ, but the total is what gets paid, and the split says where the money goes."],
  where: ["الواردات منشورة لكل محصول على حدة؛ الجمع والإسقاط حساب البرنامج. الجمع هنا فقط — باقي الشاشات ما بتجمعش محاصيل.",
          "Imports are published per crop; the sum and the projection are the app's arithmetic. The sum appears only here — the other screens never add crops."],
  why: ["عشان تعرف حجم الطلب المصري على الأسواق الخارجية بالطن، وإذا كان بيتوسع من ناحية القمح ولا من ناحية الأعلاف.",
        "So you see the size of Egypt's demand on foreign markets in tonnes, and whether it is expanding on the wheat side or the feed side."]
 },
 "sim:cross": {
  what: ["بيحسب إمتى الواردات هتساوي الإنتاج لو كل واحد كمل بمعدله، ويعرض الخطين مع بعض.",
         "It computes when imports would equal production if each kept its rate, and shows the two lines together."],
  ana: ["زي عدادين بيمشوا بسرعتين: واحد بيكبر أسرع من التاني، والسؤال إمتى يلاقيه. الرقم لحظة التقاء، مش حكم على المستقبل.",
        "Like two counters moving at different speeds: one grows faster, and the question is when it catches the other. The figure is the meeting point, not a verdict on the future."],
  where: ["الواردات والإنتاج منشورين؛ الخطين المتوقعين حساب البرنامج.",
          "Imports and production are published; the two projected lines are the app's arithmetic."],
  why: ["بيوضح إن الفارق بين معدلين صغيرين بيتحول لفرق كبير مع السنين، وإن سنة التقاطع حساسة لأي تغيير في المعدل.",
        "It shows how a small gap between two rates becomes a large gap over the years, and how sensitive the crossing year is to any change in a rate."]
 }
};

/* ============================================================================
   Part 3: charts — hand-written inline SVG, no libraries, no network
   ========================================================================== */
var COLORS = ["#0d6b62", "#1f4e79", "#a9551a", "#6b4c9a", "#2b7a3d", "#8c2f39"];
function entColor(e) { var i = CTC.indexOf(String(e)); return COLORS[(i < 0 ? 0 : i) % COLORS.length]; }
function niceTicks(min, max, count) {
  var span = max - min;
  if (span <= 0) span = Math.abs(max) || 1;
  var step = Math.pow(10, Math.floor(Math.log(span / count) / Math.LN10));
  var err = (span / count) / step;
  if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
  var out = [], v = Math.ceil(min / step) * step;
  for (; v <= max + step * 0.001; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}
function svgLine(lines, opts) {
  opts = opts || {};
  var W = 940, H = opts.height || 330, ml = 58, mr = 18, mt = 14, mb = 34;
  var y0 = opts.y0, y1 = opts.y1, dec = opts.dec === undefined ? 2 : opts.dec;
  var all = [];
  lines.forEach(function (L) { L.pts.forEach(function (p) { if (p[1] !== null && p[1] !== undefined) all.push(p[1]); }); });
  if (!all.length) return '<div class="note">' + t("لا توجد بيانات للرسم.", "No data to plot.") + "</div>";
  var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
  var pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.08 || 1;
  lo = lo - pad; hi = hi + pad;
  /* a line chart of quantities starts at zero: a truncated axis exaggerates change */
  if (opts.zero !== false && lo > 0) lo = 0;
  if (hi < 0) hi = 0;
  var adec = (hi - lo) < 4 ? 2 : (hi - lo) < 40 ? 1 : 0;
  var ticks = niceTicks(lo, hi, 5);
  lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
  function X(y) { return ml + ((y - y0) / Math.max(1, y1 - y0)) * (W - ml - mr); }
  function Y(v) { return mt + (1 - (v - lo) / (hi - lo || 1)) * (H - mt - mb); }
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  ticks.forEach(function (v) {
    s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#e4e9ec" stroke-width="1"/>';
    var vt = Math.abs(v) < 1e-9 ? 0 : v;   /* never print a negative zero on the axis */
    s += '<text x="' + (ml - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5a6a76">' + fmt(vt, Math.abs(vt) < 10 ? 1 : 0) + "</text>";
  });
  var steps = [1, 2, 5, 10, 20, 25, 50], step = steps[steps.length - 1];
  for (var si = 0; si < steps.length; si++) { if ((y1 - y0) / steps[si] <= 9) { step = steps[si]; break; } }
  for (var yy = y0; yy <= y1; yy += step) {
    s += '<text x="' + X(yy).toFixed(1) + '" y="' + (H - mb + 18) + '" text-anchor="middle" font-size="11" fill="#5a6a76">' + yy + "</text>";
  }
  lines.forEach(function (L) {
    var d = "", open = false;
    L.pts.forEach(function (p) {
      if (p[1] === null || p[1] === undefined) { open = false; return; }
      d += (open ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1) + " ";
      open = true;
    });
    if (d) s += '<path d="' + d + '" fill="none" stroke="' + L.color + '" stroke-width="' + (L.width || 2.2) + '"' +
      (L.dash ? ' stroke-dasharray="6 5"' : "") + ' stroke-linejoin="round" stroke-linecap="round"/>';
    L.pts.forEach(function (p) {
      if (p[1] === null || p[1] === undefined) return;
      s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="' + (L.dot === false ? 0 : 2.4) + '" fill="' + L.color + '">' +
        "<title>" + esc(L.label + " · " + p[0] + ": " + fmt(p[1], dec)) + "</title></circle>";
    });
  });
  s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function legend(lines) {
  var h = '<div class="legend">';
  lines.forEach(function (L) {
    h += '<span><i style="background:' + L.color + (L.dash ? ";background:repeating-linear-gradient(90deg," + L.color + " 0 5px,transparent 5px 9px)" : "") + '"></i>' + esc(L.label) + "</span>";
  });
  return h + "</div>";
}
function svgBars(items, opts) {
  opts = opts || {};
  var dec = opts.dec === undefined ? 2 : opts.dec;
  var W = 940, rowH = 30, ml = opts.ml || 168, mr = 104, mt = 8, mb = 26;
  var H = mt + items.length * rowH + mb;
  var hi = Math.max.apply(null, items.map(function (x) { return x.v; }));
  var lo = Math.min(0, Math.min.apply(null, items.map(function (x) { return x.v; })));
  var span = hi - lo || 1;
  var zeroX = ml + ((0 - lo) / span) * (W - ml - mr);
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  items.forEach(function (it, i) {
    var y = mt + i * rowH + 5;
    var x = it.v >= 0 ? zeroX : zeroX + ((it.v - 0) / span) * (W - ml - mr);
    var w = Math.max(1, Math.abs(it.v / span) * (W - ml - mr));
    s += '<text x="' + (ml - 10) + '" y="' + (y + 14) + '" text-anchor="end" font-size="12" fill="#0f1d26">' + esc(it.label) + "</text>";
    s += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="18" rx="3" fill="' + it.color + '"><title>' +
      esc(it.label + " · " + it.year + ": " + fmt(it.v, dec)) + "</title></rect>";
    s += '<text x="' + (Math.max(x, zeroX) + w + 8).toFixed(1) + '" y="' + (y + 14) + '" font-size="12" fill="#2f404b">' + fmt(it.v, dec) +
      ' <tspan fill="#5a6a76" font-size="10.5">' + esc(String(it.year)) + "</tspan></text>";
  });
  s += '<line x1="' + zeroX.toFixed(1) + '" x2="' + zeroX.toFixed(1) + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
/* stacked composition bars: one bar per season, parts add up to the total */
function svgStack(rows, parts, opts) {
  opts = opts || {};
  var W = 940, rowH = 26, ml = 74, mr = 96, mt = 6, mb = 24;
  var H = mt + rows.length * rowH + mb;
  var max = 0;
  rows.forEach(function (r) { var s = 0; parts.forEach(function (p) { s += (r.v[p.code] || 0); }); if (s > max) max = s; });
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  rows.forEach(function (r, i) {
    var y = mt + i * rowH + 4, x = ml, tot = 0;
    parts.forEach(function (p) { tot += (r.v[p.code] || 0); });
    parts.forEach(function (p) {
      var v = r.v[p.code] || 0;
      var w = max ? (v / max) * (W - ml - mr) : 0;
      if (w > 0.4) s += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="17" fill="' + p.color + '"><title>' +
        esc(r.y + " · " + p.label + ": " + fmt(v, 2)) + "</title></rect>";
      x += w;
    });
    s += '<text x="' + (ml - 8) + '" y="' + (y + 13) + '" text-anchor="end" font-size="11" fill="#5a6a76">' + r.y + "</text>";
    s += '<text x="' + (ml + (max ? (tot / max) * (W - ml - mr) : 0) + 8).toFixed(1) + '" y="' + (y + 13) + '" font-size="11" fill="#2f404b">' + fmt(tot, 2) + "</text>";
  });
  return s + "</svg>";
}
function explainHtml(e) {
  if (!e) return "";
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(e.ana[0], e.ana[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" + t(e.where[0], e.where[1]) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(e.why[0], e.why[1]) + "</p>" +
    "</div></details>";
}
function ex(key) { return explainHtml(EX[key]); }
function indEx(code) { return explainHtml(INDEX[code]); }

/* ============================================================================
   Part 4: what each indicator measures, in plain words
   ========================================================================== */
var INDEX = {};
INDEX.production = {
 what: ["كمية المحصول اللي اتزرعت واتحصّلت في البلد خلال الموسم، بالمليون طن. رقم واحد لكل دولة ولكل موسم، ومش مقسوم لولايات ولا لمزارعين.",
        "How much of the crop the country grew and harvested during the season, in million tonnes. One number per country per season, not split by region or by farmer."],
 ana: ["زي محصول جنينة: كل اللي اتجمع في السنة، مكتوب في رقم واحد، من غير ما تقول كل شجرة انتجت كام.",
       "Like a garden's harvest: everything gathered in the year written as one number, without saying what each tree produced."],
 where: ["عمود Production في قاعدة AMIS المنشورة على كتالوج الفاو. الرقم تقدير وطني، مش عدّ لكل شيكارة.",
         "The Production column in the AMIS database published on FAO's catalog. It is a national estimate, not a count of every sack."],
 why: ["أول رقم في أي ميزان غذائي: منه بنعرف هل البلد بتنتج اللي بتاكله ولا محتاجة تستورد.",
       "The first number in any food balance: from it we learn whether the country grows what it eats or has to import."]
};
INDEX.imports_nmy = {
 what: ["كمية المحصول اللي دخلت البلد من الخارج خلال السنة التسويقية الوطنية للمحصول ده، بالمليون طن.",
        "How much of the crop entered the country from abroad during that crop's national marketing year, in million tonnes."],
 ana: ["زي كمية الطلبات اللي وصلت البيت من برّه خلال السنة: مش المخزون، لكن اللي دخل فعلاً.",
       "Like the deliveries that arrived at the house from outside during the year: not the stock, but what actually came in."],
 where: ["عمود Imports (NMY) في AMIS. NMY اختصار السنة التسويقية الوطنية، والمصدر مش بيشرح تعريفها أكثر من كده، فالبرنامج بيحتفظ بالاسم كما هو.",
         "The Imports (NMY) column in AMIS. NMY stands for national marketing year; the source does not define it further, so the app keeps the label as published."],
 why: ["لمصر بالذات، القمح المستورد هو الفرق بين الخبز المدعوم وسعره الحقيقي. الرقم ده أهم رقم في الميزان.",
       "For Egypt in particular, imported wheat is the difference between subsidised bread and its real cost. This is the most important number in the balance."]
};
INDEX.exports_nmy = {
 what: ["كمية المحصول اللي خرجت من البلد للخارج خلال السنة التسويقية الوطنية، بالمليون طن.",
        "How much of the crop left the country during the national marketing year, in million tonnes."],
 ana: ["زي اللي بيبيع من محصوله لجيرانه: بيقلل اللي عنده، لكن بيجيب فلوس.",
       "Like selling part of your harvest to the neighbours: it reduces what you keep, but brings in money."],
 where: ["عمود Exports (NMY) في AMIS، بنفس تعريف الواردات.",
         "The Exports (NMY) column in AMIS, defined the same way as imports."],
 why: ["بلد بيصدّر معناه عنده فايض. لما الصادرات تنزل فجأة، ده غالباً قرار سياسة مش محصول وحش.",
       "A country that exports has a surplus. When exports suddenly fall, that is usually a policy decision, not a bad harvest."]
};
INDEX.domestic_utilization = {
 what: ["كل اللي البلد استخدمته من المحصول خلال الموسم: أكل الناس، أعلاف، بذور، تصنيع، وفاقد. بالمليون طن.",
        "Everything the country used of the crop during the season: food, feed, seed, processing and waste. In million tonnes."],
 ana: ["زي إجمالي مصروف البيت في الشهر: مش شرط كله أكل، لكن كله خرج من الجيب.",
       "Like a household's total monthly spending: not all of it is food, but all of it left the pocket."],
 where: ["عمود Domestic Utilization في AMIS، وهو مجموع الاستخدام الغذائي والأعلاف والاستخدامات الأخرى — والبرنامج بيفحص المجموع ده في كل صف.",
         "The Domestic Utilization column in AMIS, which is the sum of food, feed and other uses — and the app checks that sum on every row."],
 why: ["ده الرقم اللي بيقول حجم السوق الحقيقي. لو الاستخدام أكبر من الإنتاج، الفرق لازم يجي من المخزون أو من الاستيراد.",
       "This is the number that gives the real size of the market. If use exceeds production, the difference must come from stocks or imports."]
};
INDEX.food_use = {
 what: ["الجزء اللي اتصرف كغذاء للإنسان: دقيق، أرز، ذرة للأكل، زيوت. بالمليون طن.",
        "The part that went to human food: flour, rice, food maize, oils. In million tonnes."],
 ana: ["زي الجزء اللي بيتطبخ فعلاً من مشتريات البيت، مش اللي في الدولاب.",
       "Like the part of the household's shopping that actually gets cooked, not what sits in the cupboard."],
 where: ["عمود Food Use في AMIS. للصويا المصدر مش بينشره، فالخانة فاضية والبرنامج بيسيبها فراغ مش صفر.",
         "The Food Use column in AMIS. For soybean the source does not publish it, so the cell is empty and the app leaves it a gap, not a zero."],
 why: ["بيقول كم بتاكل البلد فعلاً. مقارنته بالإنتاج بتقول هل البلد بتوصل للأكل من أرضها ولا من برّه.",
       "It says how much the country actually eats. Comparing it with production says whether the country feeds itself from its own land or from abroad."]
};
INDEX.feed_use = {
 what: ["الجزء اللي اتصرف علف للحيوانات والدواجن. بالمليون طن.",
        "The part that went to animal feed. In million tonnes."],
 ana: ["زي الحاجة اللي بتشتريها للحيوانات في البيت: مش بتاكلها أنت، لكن بتاكلها لحمة أو لبن بعدين.",
       "Like what you buy for the animals at home: you do not eat it, but you eat meat or milk later."],
 where: ["عمود Feed Use في AMIS، ومش منشور للصويا.",
         "The Feed Use column in AMIS, not published for soybean."],
 why: ["العلف بيربط سوق الحبوب بسوق اللحوم. لما الذرة تبقى علف أكتر، سعر الفراخ بيتحرك بعدها.",
       "Feed links the grain market to the meat market. When more maize goes to feed, poultry prices move after it."]
};
INDEX.other_uses = {
 what: ["بذور وتصنيع وفاقد واستخدامات صناعية. بالمليون طن.",
        "Seed, processing, waste and industrial uses. In million tonnes."],
 ana: ["زي الفاقد والمقاس اللي بيضيع في المطبخ: مش أكل ولا علف، لكنه موجود في الحساب.",
       "Like the trimmings and spoilage in a kitchen: neither food nor feed, but still in the account."],
 where: ["عمود Other Uses في AMIS، ومش منشور للصويا.",
         "The Other Uses column in AMIS, not published for soybean."],
 why: ["بيقفل الميزان: من غيره مجموع الأجزاء مش هيطلع مساوي للاستخدام المحلي.",
       "It closes the balance: without it the parts do not add up to domestic utilization."]
};
INDEX.opening_stocks = {
 what: ["المخزون اللي كان موجود أول الموسم، اللي اتنقل من الموسم اللي قبله. بالمليون طن.",
        "The stock that existed at the start of the season, carried over from the previous one. In million tonnes."],
 ana: ["زي اللي فاضل في الدولاب أول الشهر من مشتريات الشهر اللي فات.",
       "Like what is left in the cupboard at the start of the month from last month's shopping."],
 where: ["عمود Opening Stocks في AMIS. المفروض يساوي المخزون الختامي للموسم اللي قبله، والبرنامج بيفحص ده.",
         "The Opening Stocks column in AMIS. It should equal the previous season's closing stock, and the app checks that."],
 why: ["المخزون القديم بيمتص الصدمات. لو كبير، سنة وحشة مش هتبان في السعر.",
       "Carried-over stock absorbs shocks. If it is large, one bad season does not show up in prices."]
};
INDEX.closing_stocks = {
 what: ["المخزون اللي فاضل آخر الموسم، اللي هيتنقل للموسم الجاي. بالمليون طن.",
        "The stock left at the end of the season, carried into the next one. In million tonnes."],
 ana: ["زي اللي بيفضل في الدولاب آخر الشهر، وبيبقى أول الشهر الجاي.",
       "Like what is left in the cupboard at the end of the month, which becomes the start of the next."],
 where: ["عمود Closing Stocks في AMIS. المفروض يساوي إجمالي المعروض ناقص الاستخدام، والبرنامج بيفحص ده على كل صف ويسمّي الصفوف اللي مظبوطش فيها.",
         "The Closing Stocks column in AMIS. It should equal total supply minus use; the app checks that on every row and names the rows where it does not hold."],
 why: ["ده رقم الأمان. مخزون قليل معناه إن أي مشكلة في الاستيراد هتوصل للسعر بسرعة.",
       "This is the safety number. A thin stock means any disruption to imports reaches the price quickly."]
};
INDEX.total_supply = {
 what: ["كل اللي كان متاح للبلد في الموسم: المخزون الافتتاحي + الإنتاج + الواردات. بالمليون طن.",
        "Everything available to the country in the season: opening stocks + production + imports. In million tonnes."],
 ana: ["زي إجمالي اللي في البيت الشهر ده: اللي فاضل من الشهر اللي فات + اللي اشتريته + اللي جالك هدية.",
       "Like everything in the house this month: what was left from last month, what you bought, and what was given to you."],
 where: ["عمود Total Supply في AMIS. البرنامج بيفحص إنه يساوي مجموع التلاتة على كل صف، والنتيجة مكتوبة في صفحة المصادر.",
         "The Total Supply column in AMIS. The app checks that it equals the sum of the three on every row, and the result is written on the sources screen."],
 why: ["بيحدد سقف اللي ممكن يتستخدم. لو الاستخدام قرب من السقف، مفيش هامش للأخطاء.",
       "It sets the ceiling on what can be used. If use gets close to the ceiling, there is no room for error."]
};
INDEX.utilization = {
 what: ["محسوب هنا: الاستخدام المحلي + الصادرات. يعني كل اللي خرج من المعروض في الموسم. بالمليون طن.",
        "Computed here: domestic utilization + exports. That is everything that left the available supply in the season. In million tonnes."],
 ana: ["زي ما تجمع اللي اتصرف في البيت واللي اتبعت لجيرانك: الاتنين خرجوا من المخزون.",
       "Like adding what the household used and what you sent to the neighbours: both left the stock."],
 where: ["المكوّنان منشورين في AMIS، والمجموع محسوب هنا. البرنامج مش بيستخدم عمود Total Utilization في المصدر لأنه بيساوي Total Supply في 1592 صف من 1605 — يعني مش استخدام فعلي.",
         "Both components are published in AMIS; the sum is computed here. The app does not use the source's Total Utilization column because it equals Total Supply in 1,592 of 1,605 rows — so it is not a real utilization figure."],
 why: ["لازم تعرف اللي خرج فعلاً عشان تعرف المخزون الحقيقي. لو حسبتها غلط، المخزون هيطلع رقم مش حقيقي.",
       "You need what actually left in order to know the real stock. Get it wrong and the stock comes out as a number that is not real."]
};
INDEX.stocks_use = {
 what: ["محسوب هنا: المخزون الختامي مقسوماً على الاستخدام (محلي + صادرات)، في المية. بيقول المخزون يكفي كام من الاستهلاك.",
        "Computed here: closing stocks divided by use (domestic + exports), in percent. It says how much of a year's use the stock covers."],
 ana: ["زي ما تقول عندك في الدولاب أكل يكفي شهرين ولا أسبوعين: الرقم مش كمية، لكن مدة أمان.",
       "Like saying you have two months or two weeks of food in the cupboard: the number is not a quantity but a safety horizon."],
 where: ["البسط والمقام منشورين في AMIS؛ القسمة محسوبة هنا.",
         "Numerator and denominator are published in AMIS; the division is computed here."],
 why: ["أهم مؤشر للمخاطر في أسواق الحبوب. 20% معناها شهرين ونص تقريباً، وأقل من 10% معناها هامش ضيق جداً.",
       "The key risk indicator in grain markets. 20% is roughly two and a half months; under 10% is a very thin margin."]
};
INDEX.import_dependence = {
 what: ["محسوب هنا: الواردات مقسومة على الاستخدام، في المية. بيقول أي نسبة من اللي البلد بتستخدمه جاية من برّه.",
        "Computed here: imports divided by use, in percent. It says what share of what the country uses comes from abroad."],
 ana: ["زي نسبة اللي بتشتريه من برّه في أكل البيت: لو النسبة عالية، أي مشكلة في الطريق بتوصل للمطبخ.",
       "Like the share of the household's food that is bought from outside: if it is high, any problem on the road reaches the kitchen."],
 where: ["من الواردات والاستخدام المنشورين في AMIS؛ النسبة محسوبة هنا.",
         "From the imports and use published in AMIS; the ratio is computed here."],
 why: ["بيحوّل رقم الاستيراد لدرجة اعتماد. 50% معناها نص الأكل من برّه، وده مش نفس 5%.",
       "It turns an import figure into a degree of dependence. 50% means half the food comes from outside, which is not the same as 5%."]
};
INDEX.self_sufficiency = {
 what: ["محسوب هنا: الإنتاج مقسوم على الاستخدام، في المية. 100% معناها البلد بيغطي استخدامه من أرضه، وأقل من 100% معناها بيكمل من برّه.",
        "Computed here: production divided by use, in percent. 100% means the country covers its own use from its own land; below 100% it tops up from abroad."],
 ana: ["زي ما تقول نسبة الأكل اللي من زرعك أنت: 100% يعني مش محتاج حد، و60% يعني لازم تشتري الباقي.",
       "Like the share of your food that comes from your own plot: 100% means you need nobody, 60% means you must buy the rest."],
 where: ["من الإنتاج والاستخدام المنشورين في AMIS؛ النسبة محسوبة هنا.",
         "From the production and use published in AMIS; the ratio is computed here."],
 why: ["بيقول هل البلد مكتفي ولا معتمد. الفرق بين 95% و60% هو الفرق بين مشكلة موسم وأزمة سنين.",
       "It says whether the country is self-sufficient or dependent. The gap between 95% and 60% is the gap between one bad season and a multi-year crisis."]
};
INDEX.export_share = {
 what: ["محسوب هنا: الصادرات مقسومة على الإنتاج، في المية. بيقول أي جزء من المحصول بيطلع برّه.",
        "Computed here: exports divided by production, in percent. It says what share of the crop leaves the country."],
 ana: ["زي نسبة محصولك اللي بتبيعه في السوق بدل ما تحتفظ بيه: بتجيب فلوس، لكن بتقلل اللي عندك.",
       "Like the share of your harvest you sell at the market instead of keeping: it brings money but reduces what you have."],
 where: ["من الصادرات والإنتاج المنشورين في AMIS؛ النسبة محسوبة هنا.",
         "From the exports and production published in AMIS; the ratio is computed here."],
 why: ["بيوضح البلدان اللي بتصدّر فعلاً. لما النسبة تنزل فجأة من 15% لـ1%، ده قرار مش محصول.",
       "It shows which countries really export. When the share falls suddenly from 15% to 1%, that is a decision, not a harvest."]
};
INDEX.stock_change = {
 what: ["محسوب هنا: المخزون الختامي ناقص المخزون الافتتاحي. بالمليون طن. رقم موجب معناه البلد خزّن، وسالب معناه سحب من المخزون.",
        "Computed here: closing stocks minus opening stocks, in million tonnes. Positive means the country added to stock; negative means it drew stock down."],
 ana: ["زي الفرق بين اللي في الدولاب آخر الشهر وأوله: لو قل، يبقى الشهر ده سحب من الرصيد.",
       "Like the difference between the cupboard at the end and the start of the month: if it fell, the month drew on the balance."],
 where: ["من المخزونين المنشورين في AMIS؛ الطرح محسوب هنا.",
         "From the two published stock columns in AMIS; the subtraction is computed here."],
 why: ["بيوضح هل البلد عايش على المخزون ولا بيبنيه. السحب المتكرر علامة إنذار قبل ما يبان في السعر.",
       "It shows whether the country is living off its stock or building it. Repeated drawdowns are a warning before prices show it."]
};
INDEX["com:1"] = {
 what: ["القمح: المحصول اللي بيتعمل منه الخبز والمكرونة. مصر من أكبر مستورديه في العالم، وقاعدة AMIS بتتابعه لأن سعره بيحرك سعر الخبز في بلاد كثيرة.",
        "Wheat: the crop behind bread and pasta. Egypt is one of the world's largest importers, and the AMIS database tracks it because its price drives bread prices in many countries."],
 ana: ["زي الدقيق في مطبخ كبير: لو نقص، كل حاجة بعديه بتتأثر — الخبز والمكرونة والحلويات.",
       "Like flour in a large kitchen: if it runs short, everything downstream is affected — bread, pasta, pastries."],
 where: ["عمود Wheat في AMIS، كود المحصول 1. الوحدة مليون طن، والسنة سنة تسويقية وطنية (2024/25 مثلاً).",
         "The Wheat rows in AMIS, crop code 1. The unit is million tonnes and the year is a national marketing year (2024/25, for example)."],
 why: ["لأنه أكبر بند في فاتورة الغذاء المستورد لمصر، وأي تغير في سعره بيوصل للموازنة والرغيف.",
       "Because it is the largest line in Egypt's imported food bill, and any change in its price reaches the budget and the loaf."]
};
INDEX["com:4"] = {
 what: ["الأرز: محصول بيتم زراعته في مصر بكميات كبيرة، وبتصدّر منه. قاعدته في AMIS بتغطي الإنتاج والاستخدام والتجارة.",
        "Rice: a crop Egypt grows in large quantities and exports. Its AMIS balance covers production, use and trade."],
 ana: ["زي محصول بيتباع في السوق المحلي وبرّه في نفس الوقت: أي قرار بمنع التصدير بيبان في الأرقام في سنة واحدة.",
       "Like a crop sold at home and abroad at the same time: any export ban shows up in the numbers within one season."],
 where: ["صفوف Rice في AMIS، كود المحصول 4، بالمليون طن.",
         "The Rice rows in AMIS, crop code 4, in million tonnes."],
 why: ["لأنه المحصول الوحيد من الأربعة اللي مصر بتصدّره بكميات، فهو مؤشر على السياسة التجارية مش على الحاجة للاستيراد.",
       "Because it is the only one of the four that Egypt exports in volume, so it is a signal of trade policy rather than of import need."]
};
INDEX["com:5"] = {
 what: ["الذرة: أهم محصول للأعلاف في مصر والعالم. معظم اللي بيتستورد بيروح للدواجن والمواشي.",
        "Maize: the main feed crop in Egypt and worldwide. Most of what is imported goes to poultry and livestock."],
 ana: ["زي العلف في مزرعة: مش بيتاكل مباشرة، لكن من غيره مفيش لحمة ولا بيض.",
       "Like feed on a farm: not eaten directly, but without it there is no meat or eggs."],
 where: ["صفوف Maize في AMIS، كود المحصول 5، بالمليون طن.",
         "The Maize rows in AMIS, crop code 5, in million tonnes."],
 why: ["لأن واردات الذرة بقت أسرع من واردات القمح في النمو، وده معناه إن فاتورة الغذاء بتتوسع من ناحية اللحوم.",
       "Because maize imports have grown faster than wheat imports, which means the food bill is expanding on the meat side."]
};
INDEX["com:6"] = {
 what: ["فول الصويا: محصول زيتي، بيتعصر لزيت وبيتبقى منه كسب بروتيني للعلف. مصر بتستورد منه كميات كبيرة ومش بتزرعه تقريباً.",
        "Soybean: an oilseed crushed for oil, leaving a protein meal for feed. Egypt imports large volumes and grows almost none."],
 ana: ["زي حبة فيها زيت وكسب: الجزء الزيتي للطبخ، والباقي علف. عشان كده بيتحاسب عليه سوقين.",
       "Like a seed with oil and meal inside: the oil for cooking, the rest for feed. That is why two markets price it."],
 where: ["صفوف Soybean في AMIS، كود المحصول 6، بالمليون طن. المصدر مش بينشر تفصيل الاستخدام الغذائي/العلف/الأخرى للصويا، والبرنامج بيسيبها فراغ.",
         "The Soybean rows in AMIS, crop code 6, in million tonnes. The source does not publish the food/feed/other split for soybean, and the app leaves it as a gap."],
 why: ["لأنه أسرع بند نمواً في الواردات المصرية، وبيعتمد على سوق عالمي واحد، فأي صدمة فيه بتوصل للأسعار بسرعة.",
       "Because it is the fastest-growing item in Egyptian imports, depends on a single world market, and any shock reaches prices quickly."]
};

/* ============================================================================
   Part 5: shell — tabs, header, language, routing
   ========================================================================== */
var TABS = [
 { id: "overview", ar: "نظرة عامة", en: "Overview" },
 { id: "series", ar: "السلاسل الزمنية", en: "Series" },
 { id: "compare", ar: "مقارنة الدول", en: "Country comparison" },
 { id: "simulate", ar: "محاكاة", en: "Simulation" },
 { id: "analyses", ar: "التحليلات", en: "Analyses" },
 { id: "sources", ar: "المصادر والمنهج", en: "Sources & method" }
];
var FOCUS = ["818", "682", "792", "710"];
var state = {
 screen: "overview",
 com: "1",
 ind: "production",
 sel: {},
 sim: { scn: "growth", com: "1", ind: "imports_nmy", ent: "818", horizon: 2032, rate: null, target: null,
         rateP: null, rateU: null, rateI: null, cap: null, months: null, cross: null },
 anaQ: "", jump: null, from: undefined
};
FOCUS.forEach(function (e) { state.sel[e] = true; });
function setHash() {
  var h = "#" + state.screen;
  if (state.screen === "simulate") h += "/" + simScn();
  if (state.screen === "series" || state.screen === "compare") h += "/" + state.com + "/" + state.ind;
  try { history.replaceState(null, "", h); } catch (e) {}
}
function readHash() {
  var h = (location.hash || "").replace(/^#/, "");
  if (!h) return;
  var p = h.split("/");
  if (p[0] === "a" && p[1]) { state.screen = "analyses"; state.jump = Number(p[1]); return; }
  var aj = /^a(\d+)$/.exec(p[0]);            /* #a64 and #a/64 both open analysis 64 */
  if (aj) { state.screen = "analyses"; state.jump = Number(aj[1]); return; }
  if (p[0] === "simulate" && p[1]) {
    state.screen = "simulate";
    SIMS.forEach(function (x) { if (x.id === p[1]) state.sim.scn = x.id; });
    return;
  }
  for (var i = 0; i < TABS.length; i++) if (TABS[i].id === p[0]) state.screen = p[0];
  if (p[1] && COM[p[1]]) state.com = p[1];
  if (p[2] && IND[p[2]]) state.ind = p[2];
}
function renderTabs() {
  var box = el("tabs"); if (!box) return;
  box.innerHTML = TABS.map(function (x) {
    return '<button type="button" role="tab" id="tab-' + x.id + '" data-tab="' + x.id + '" aria-selected="' +
      (state.screen === x.id ? "true" : "false") + '">' + esc(t(x.ar, x.en)) + "</button>";
  }).join("");
}
function renderHead() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = isAr() ? "rtl" : "ltr";
  document.title = t("أسواق الغذاء والحبوب — قاعدة AMIS من الفاو", "AMIS food and feed markets — FAO database");
  var ti = el("appTitle"); if (ti) ti.textContent = t("أسواق الغذاء والحبوب", "AMIS food and feed markets");
  var sub = el("appSub");
  if (sub) sub.textContent = t("الفاو · قاعدة بيانات نظام معلومات الأسواق الزراعية (AMIS) · لقطة " + META.retrieved_utc.slice(0, 10),
                              "FAO · Agricultural Market Information System (AMIS) database · snapshot " + META.retrieved_utc.slice(0, 10));
  var lbl = el("lblDefault"); if (lbl) lbl.textContent = t("اللغة الافتراضية", "Default language");
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === LANG ? "true" : "false");
  });
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
}
function setLang(l) {
  LANG = l === "en" ? "en" : "ar";
  lsSet("amis.lang", LANG);
  render();
}
function setDefLang(l) {
  DEFLANG = l === "en" ? "en" : "ar";
  lsSet("amis.deflang", DEFLANG);
  setLang(DEFLANG);
}
function renderFoot() {
  var f = el("foot"); if (!f) return;
  f.innerHTML = '<div class="foot-in">' + t(
    "المصدر: منظمة الأغذية والزراعة (الفاو) — قاعدة بيانات AMIS، ترخيص CC BY 4.0. اللقطة: " + META.retrieved_utc.slice(0, 10) +
    ". البرنامج يعمل بالكامل بدون إنترنت من بيانات مخزّنة داخله، وكل رقم فيه يحمل اسم محصوله ومؤشره وموسمه.",
    "Source: Food and Agriculture Organization (FAO) — AMIS database, licence CC BY 4.0. Snapshot: " + META.retrieved_utc.slice(0, 10) +
    ". The app runs fully offline from data stored inside it, and every figure names its crop, indicator and season.") + "</div>";
}

/* ============================================================================
   Part 6: screens — overview and series
   ========================================================================== */
function comCard(c) {
  var p = latestAny("production", c, "818"), i = latestAny("imports_nmy", c, "818"),
      d = latestAny("import_dependence", c, "818"), u = latestAny("domestic_utilization", c, "818");
  var pa = latestActual("production", c, "818"), ia = latestActual("imports_nmy", c, "818");
  var yr = p ? p.y : (i ? i.y : null);
  return '<div class="card kpi">' +
    '<div class="n">' + esc(comname(c)) + provBadge(yr) + "</div>" +
    '<div class="v">' + (p ? fmt(p.v, 2) : "—") + '<span class="u">' + mtLabel() + "</span></div>" +
    '<div class="prov">' + t("الإنتاج", "Production") + " · " + nd(season(c, yr)) + "</div>" +
    '<div class="prov">' + t("الواردات", "Imports") + ": " + nd(i ? fmt(i.v, 2) : "—") +
    " · " + t("الاستخدام", "Use") + ": " + nd(u ? fmt(u.v, 2) : "—") + "</div>" +
    '<div class="prov">' + t("الاعتماد على الواردات", "Import dependence") + ": " + nd(d ? pct(d.v) : "—") +
    (d ? " · " + nd(season(c, d.y)) : "") + "</div>" +
    (pa && isProv(yr) ? '<div class="prov">' + t("آخر موسم نهائي", "Last final season") + " (" + nd(season(c, pa.y)) + "): " +
      t("إنتاج", "production") + " " + nd(fmt(pa.v, 2)) + " · " + t("واردات", "imports") + " " + nd(ia ? fmt(ia.v, 2) : "—") + "</div>" : "") +
    '<div class="explain">' + indEx("com:" + c) + "</div></div>";
}
function overviewFacts() {
  var items = [];
  var w = latestActual("imports_nmy", "1", "818"), wp = latestActual("production", "1", "818");
  if (w && wp) items.push(t(
    "في موسم " + season("1", w.y) + "، وهو آخر موسم نهائي، مصر استوردت " + fmt(w.v, 2) + " مليون طن قمح وأنتجت " + fmt(wp.v, 2) +
      " — " + (w.v > wp.v
        ? "الاستيراد أكبر من الإنتاج المحلي بـ" + fmt(w.v - wp.v, 2) + " مليون طن."
        : "الإنتاج المحلي أكبر من الاستيراد بـ" + fmt(wp.v - w.v, 2) + " مليون طن."),
    "In " + season("1", w.y) + ", the last final season, Egypt imported " + fmt(w.v, 2) + " million tonnes of wheat and grew " + fmt(wp.v, 2) +
      " — " + (w.v > wp.v
        ? "imports were " + fmt(w.v - wp.v, 2) + " million tonnes larger than its own harvest."
        : "its own harvest was " + fmt(wp.v - w.v, 2) + " million tonnes larger than imports.")));
  var dep = latestActual("import_dependence", "1", "818");
  if (dep) items.push(t(
    "الاعتماد على الواردات في القمح " + pct(dep.v) + " من الاستخدام في موسم " + season("1", dep.y) + "؛ يعني " +
      (dep.v >= 50 ? "أكثر من نص اللي مصر بتستخدمه من القمح جاي من برّه."
                   : "أقل من نص اللي مصر بتستخدمه من القمح جاي من برّه، والباقي من أرضها."),
    "Wheat import dependence is " + pct(dep.v) + " of use in " + season("1", dep.y) + ": " +
      (dep.v >= 50 ? "more than half of the wheat Egypt uses comes from abroad."
                   : "less than half of the wheat Egypt uses comes from abroad, and the rest from its own land.")));
  var su = latestActual("stocks_use", "1", "818");
  if (su) items.push(t(
    "المخزون الختامي في القمح يكفي " + pct(su.v) + " من الاستخدام السنوي (" + season("1", su.y) + ")، يعني " + fmt(su.v * 12 / 100, 1) + " شهر.",
    "Closing wheat stocks cover " + pct(su.v) + " of a year's use (" + season("1", su.y) + "), about " + fmt(su.v * 12 / 100, 1) + " months."));
  var sx = latestActual("export_share", "4", "818");
  if (sx) items.push(t(
    "الأرز: الصادرات " + pct(sx.v) + " من الإنتاج في موسم " + season("4", sx.y) + "، وهو المحصول الوحيد من الأربعة اللي مصر بتصدّر منه بكميات.",
    "Rice: exports are " + pct(sx.v) + " of production in " + season("4", sx.y) + ", the only one of the four crops Egypt exports in volume."));
  var mz = chg("imports_nmy", "5", "818", META.y0, META.y1 - 2);
  if (mz.ok) items.push(t(
    "واردات الذرة زادت من " + fmt(mz.a, 2) + " مليون طن في " + season("5", mz.y0) + " لـ" + fmt(mz.b, 2) + " في " + season("5", mz.y1) +
      "، بمعدل " + pct(mz.cagr * 100) + " في السنة.",
    "Maize imports rose from " + fmt(mz.a, 2) + " million tonnes in " + season("5", mz.y0) + " to " + fmt(mz.b, 2) + " in " + season("5", mz.y1) +
      ", at " + pct(mz.cagr * 100) + " a year."));
  var sb = chg("imports_nmy", "6", "818", META.y0, META.y1 - 2);
  if (sb.ok) items.push(t(
    "واردات فول الصويا زادت من " + fmt(sb.a, 2) + " لـ" + fmt(sb.b, 2) + " مليون طن بين " + season("6", sb.y0) + " و" + season("6", sb.y1) + ".",
    "Soybean imports rose from " + fmt(sb.a, 2) + " to " + fmt(sb.b, 2) + " million tonnes between " + season("6", sb.y0) + " and " + season("6", sb.y1) + "."));
  var pw = latestAny("imports_nmy", "1", "818");
  if (pw && isProv(pw.y)) items.push(t(
    "الموسم " + season("1", pw.y) + " لسه مبدئي: AMIS بينشر تقديرات وتوقعات للموسم الجاري والقادم، والرقم المنشور للاستيراد " + fmt(pw.v, 2) +
      " مليون طن — تقدير بيتعدّل، مش رقم اتقاس.",
    "The " + season("1", pw.y) + " season is still provisional: AMIS publishes estimates and forecasts for the current and coming season, and the published import figure of " + fmt(pw.v, 2) +
      " million tonnes is an estimate open to revision, not a measured outcome."));
  return items;
}
function viewOverview() {
  var h = "<h2>" + t("مصر في أسواق الغذاء", "Egypt in the food markets") + "</h2>" +
    '<p class="lede">' + t("آخر رقم نشرته قاعدة AMIS لكل محصول، مع المحصول والموسم تحت كل رقم. اضغط «شرح مبسط» تحت أي رقم لو عايز تعرف هو بيقيس إيه.",
      "The latest number the AMIS database published for each crop, with the crop and season under every figure. Open “Plain explanation” under any figure to see what it measures.") + "</p>" +
    ex("screen:overview");
  h += '<div class="grid g4">' + CMDS.map(comCard).join("") + "</div>";

  var items = overviewFacts();
  if (items.length) {
    h += '<div class="card"><h3>' + t("جمل محسوبة من الأرقام فوق", "Sentences computed from the numbers above") + "</h3>" +
      '<ul class="plain">' + items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
      cap(t("كل جملة محسوبة من اللقطة المخزّنة؛ مفيش استنتاج عن الأسباب، ومفيش جمع بين محصولين مختلفين في رقم واحد.",
            "Each sentence is computed from the stored snapshot; none infers a cause, and none adds two different crops into one number.")) + "</div>";
  }

  /* one line for Egypt, indicator and crop chosen here */
  var c0 = state.com, i0 = state.ind;
  var pts = [];
  for (var y = META.y0; y <= META.y1; y++) pts.push([y, val(i0, c0, "818", y)]);
  h += '<div class="card"><div class="controls"><div class="ctl-h">' + t("الرسم ده بيوضح", "This chart shows") + "</div>" +
    '<div class="ctl-row">' +
    '<div class="fld"><label for="ovCom">' + t("المحصول", "Crop") + '</label><select id="ovCom">' +
    CMDS.map(function (c) { return '<option value="' + c + '"' + (c === c0 ? " selected" : "") + ">" + esc(comname(c)) + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="ovInd">' + t("المؤشر", "Indicator") + '</label><select id="ovInd">' +
    INDS.map(function (c) { return '<option value="' + c + '"' + (c === i0 ? " selected" : "") + ">" + esc(iname(c)) + (IND[c].kind === "der" ? " ·" + t("محسوب", "computed") : "") + "</option>"; }).join("") + "</select></div>" +
    "</div><div class=\"ctl-notes\">" + ex("ctl:commodity") + ex("ctl:indicator") + "</div></div>" +
    "<h3>" + esc(comname(c0)) + " — " + esc(iname(i0)) + " · " + esc(t("مصر", "Egypt")) + "</h3>" +
    svgLine([{ label: t("مصر", "Egypt"), color: COLORS[0], pts: pts }], { y0: META.y0, y1: META.y1, dec: IND[i0].dec, aria: iname(i0) }) +
    cap(t("محصول " + comname(c0) + "، مؤشر «" + iname(i0) + "»، مصر، " + META.y0 + "–" + META.y1 + ". النقط هي المواسم المنشورة فقط، والمحور الأفقي بالسنة التسويقية.",
          "Crop " + comname(c0) + ", indicator “" + iname(i0) + "”, Egypt, " + META.y0 + "–" + META.y1 + ". Dots are published seasons only, and the horizontal axis is the marketing year.")) +
    prov(i0, c0, "818", null) + ex("chart:overview") + "</div>";

  /* composition of domestic use */
  var comp = [];
  for (var yy = META.y0; yy <= META.y1; yy++) {
    var v = { food_use: val("food_use", c0, "818", yy), feed_use: val("feed_use", c0, "818", yy), other_uses: val("other_uses", c0, "818", yy) };
    if (v.food_use !== null || v.feed_use !== null || v.other_uses !== null) comp.push({ y: yy, v: v });
  }
  h += '<div class="card"><h3>' + t("الاستخدام المحلي مقسوماً في ", "Domestic use split, ") + esc(comname(c0)) + "</h3>";
  if (comp.length) {
    h += '<div class="stk-key"><span><b style="background:#0d6b62"></b>' + t("غذاء", "Food") + '</span><span><b style="background:#a9551a"></b>' +
      t("أعلاف", "Feed") + '</span><span><b style="background:#6b4c9a"></b>' + t("استخدامات أخرى", "Other") + "</span></div>" +
      svgStack(comp.slice(-10), [
        { code: "food_use", label: t("غذاء", "Food"), color: "#0d6b62" },
        { code: "feed_use", label: t("أعلاف", "Feed"), color: "#a9551a" },
        { code: "other_uses", label: t("استخدامات أخرى", "Other"), color: "#6b4c9a" }
      ], { aria: t("تقسيم الاستخدام", "Use split") }) +
      cap(t("آخر عشرة مواسم، مصر، محصول " + comname(c0) + ". مجموع الأجزاء = الاستخدام المحلي كما ينشره المصدر، والبرنامج بيتحقق من المجموع في كل صف.",
            "The last ten seasons, Egypt, crop " + comname(c0) + ". The parts add up to domestic utilization as the source publishes it, and the app checks that sum on every row."));
  } else {
    h += note(t("المصدر مش بينشر تفصيل الاستخدام الغذائي/العلف/الأخرى لمحصول " + comname(c0) + "، فالجزء ده فراغ مش صفر — والفراغ مكتوب في صفحة المصادر.",
                "The source does not publish the food/feed/other split for " + comname(c0) + ", so this is a gap, not a zero — and the gap is named on the sources screen."));
  }
  h += ex("chart:stack") + "</div>";

  /* coverage table */
  var rows = CMDS.map(function (c) {
    var cv = coverage("production", c, "818");
    return [esc(comname(c)), cv.y0 === null ? "—" : String(cv.y0), cv.y1 === null ? "—" : String(cv.y1), String(cv.n),
      cv.missing.length ? '<span class="badge missing">' + cv.missing.length + "</span>" : '<span class="badge">0</span>',
      cv.missing.length ? cv.missing.join(", ") : t("لا يوجد", "none")];
  });
  h += '<div class="card"><h3>' + t("تغطية البيانات لمصر", "Data coverage for Egypt") + "</h3>" +
    tbl([t("المحصول", "Crop"), t("أول موسم", "First season"), t("آخر موسم", "Last season"),
         t("مواسم فيها رقم", "Seasons with a number"), t("مواسم ناقصة", "Missing seasons"), t("المواسم الناقصة", "The missing seasons")], rows) +
    cap(t("محسوب من اللقطة المخزّنة على مؤشر الإنتاج. «مواسم ناقصة» هي المواسم بين أول وآخر موسم منشور وليس فيها رقم.",
          "Computed from the stored snapshot on the production indicator. “Missing seasons” are seasons between the first and last published one that carry no number.")) +
    ex("table:coverage") + '<div class="ctl-notes">' + ex("ctl:export") +
    '<button type="button" class="dl" data-csv="overview">' + t("تنزيل جدول التغطية CSV", "Download coverage CSV") + "</button></div></div>";
  return h;
}

/* ---------------- series ---------------- */
function viewSeries() {
  var code = state.ind, c0 = state.com;
  var from = state.from !== undefined && state.from >= META.y0 ? state.from : META.y0;
  var sel = ENTS.filter(function (e) { return state.sel[String(e.m49)]; }).map(function (e) { return String(e.m49); });
  if (!sel.length) sel = ["818"];
  var lines = sel.map(function (e) {
    var pts = [];
    for (var y = from; y <= META.y1; y++) pts.push([y, val(code, c0, e, y)]);
    return { label: cname(e), color: entColor(e), pts: pts };
  });
  var h = "<h2>" + t("السلاسل الزمنية", "Time series") + "</h2>" +
    '<p class="lede">' + t("اختر محصولاً ومؤشراً ودولاً، وشوف كل موسم برقمه. الفراغات بتفضل فراغات.",
      "Pick a crop, an indicator and countries, and see every season with its number. Gaps stay gaps.") + "</p>" + ex("screen:series");
  h += '<div class="card"><div class="controls">' +
    '<div class="ctl-h">' + t("اختيارات هذا الرسم", "This chart's settings") + "</div>" +
    '<div class="ctl-row"><div class="fld"><label>' + t("المحصول", "Crop") + '</label><div class="chips" id="comChips">' +
    CMDS.map(function (c) { return '<button type="button" class="chip" data-com="' + c + '" aria-pressed="' + (c === c0 ? "true" : "false") + '">' + esc(comname(c)) + "</button>"; }).join("") +
    "</div></div>" +
    '<div class="fld"><label for="indSel">' + t("المؤشر", "Indicator") + '</label><select id="indSel">' +
    INDS.map(function (c) { return '<option value="' + c + '"' + (c === code ? " selected" : "") + ">" + esc(iname(c)) + " (" + esc(iunit(c)) + ")" + (IND[c].kind === "der" ? " ·" + t("محسوب", "computed") : "") + "</option>"; }).join("") +
    "</select></div>" +
    '<div class="fld"><label for="fromSel">' + t("من موسم", "From season") + '</label><select id="fromSel">' +
    [META.y0, 2013, 2016, 2019, 2022].filter(function (y) { return y >= META.y0 && y <= META.y1; }).map(function (y) { return '<option value="' + y + '"' + (y === from ? " selected" : "") + ">" + y + "</option>"; }).join("") +
    "</select></div></div>" +
    '<div class="ctl-row"><div class="fld" style="flex:1 1 100%"><label>' + t("الدول", "Countries") + '</label><div class="chips" id="ctyChips">' +
    ENTS.map(function (e) {
      var k = String(e.m49);
      return '<button type="button" class="chip" data-cty="' + k + '" aria-pressed="' + (state.sel[k] ? "true" : "false") + '">' +
        esc(cname(k)) + (e.agg ? " (" + t("تجميع", "aggregate") + ")" : "") + "</button>";
    }).join("") + "</div></div></div>" +
    '<div class="ctl-notes">' + ex("ctl:indicator") + ex("ctl:entities") + ex("ctl:export") + "</div></div>" +
    '<div class="metric-pick"><span class="prov">' + nd(comname(c0)) + " · " + esc(iname(code)) + " · " + esc(iunit(code)) +
    (IND[code].kind === "der" ? " · " + t("محسوب في البرنامج من أعمدة منشورة", "computed in the app from published columns") : "") + "</span></div>" +
    legend(lines) + svgLine(lines, { y0: from, y1: META.y1, dec: IND[code].dec, aria: iname(code) }) +
    cap(t("محصول " + comname(c0) + "، مؤشر «" + iname(code) + "»، " + from + "–" + META.y1 + "، الفاو — AMIS. النقط هي المواسم المنشورة فقط؛ الخط بيقف عند الموسم الناقص ويكمل بعده.",
          "Crop " + comname(c0) + ", indicator “" + iname(code) + "”, " + from + "–" + META.y1 + ", FAO — AMIS. Dots are published seasons only; the line stops at a missing season and resumes after it.")) +
    ex("chart:series") + "</div>";

  var head = [t("الموسم", "Season")].concat(sel.map(function (e) { return esc(cname(e)); }));
  var rows = [];
  for (var y = from; y <= META.y1; y++) {
    var r = [String(y)];
    sel.forEach(function (e) {
      var v = val(code, c0, e, y);
      r.push(v === null ? { html: "—", cls: "miss" } : { html: fmt(v, IND[code].dec), cls: "num" });
    });
    rows.push(r);
  }
  h += '<div class="card"><h3>' + t("نفس الأرقام في جدول", "The same numbers in a table") + "</h3>" + tbl(head, rows) + ex("table:series");
  var missNotes = sel.map(function (e) {
    var cv = coverage(code, c0, e);
    if (!cv.missing.length) return null;
    return "<li><b>" + esc(cname(e)) + "</b>: " + cv.missing.length + " " + t("موسم ناقص بين " + cv.y0 + " و" + cv.y1 + " — ", "missing seasons between " + cv.y0 + " and " + cv.y1 + " — ") + cv.missing.join(", ") + "</li>";
  }).filter(Boolean);
  if (missNotes.length) h += note(t("مواسم بلا رقم منشور (لم تُملأ ولم تُقدَّر هنا):", "Seasons with no published number (not filled, not estimated here):") + '<ul class="plain">' + missNotes.join("") + "</ul>");
  h += note(t("المواسمان " + season(c0, META.y1 - 1) + " و" + season(c0, META.y1) + " مبدئيان: AMIS بينشر تقديرات وتوقعات للموسم الجاري والقادم، والقاعدة مش فيها عمود بيقول أي صف نهائي وأي صف تقدير. البرنامج بيعرضهم زي ما هم ومكتوب عليهم «مبدئي».",
                "The " + season(c0, META.y1 - 1) + " and " + season(c0, META.y1) + " seasons are provisional: AMIS publishes estimates and forecasts for the current and coming season, and the database has no column saying which row is final. The app shows them as published and marks them “provisional”."), "proj");
  h += '<div class="ctl-notes"><button type="button" class="dl" data-csv="series">' + t("تنزيل هذه السلسلة CSV", "Download this series CSV") + "</button></div></div>";
  return h;
}

/* ---------------- compare ---------------- */
function viewCompare() {
  var code = state.ind, c0 = state.com;
  var rows = rankAt(code, c0, 9999);
  if (!rows.length) return "<h2>" + t("مقارنة الدول", "Country comparison") + "</h2>" + note(t("لا توجد بيانات لهذا المؤشر في هذا المحصول.", "No data for this indicator in this crop."));
  var top = rows[0], bot = rows[rows.length - 1];
  var h = "<h2>" + t("مقارنة الدول", "Country comparison") + "</h2>" +
    '<p class="lede">' + t("نفس المؤشر ونفس المحصول في دول AMIS، كل دولة بآخر موسم نهائي عندها. موسم كل رقم مكتوب جنبه.",
      "The same indicator and crop across AMIS countries, each at its own latest final season. Every number carries its season.") + "</p>" + ex("screen:compare");
  h += '<div class="card"><div class="controls"><div class="ctl-h">' + t("اختيار المحصول والمؤشر", "Crop and indicator") + "</div>" +
    '<div class="ctl-row"><div class="fld"><label>' + t("المحصول", "Crop") + '</label><div class="chips" id="comChipsC">' +
    CMDS.map(function (c) { return '<button type="button" class="chip" data-comc="' + c + '" aria-pressed="' + (c === c0 ? "true" : "false") + '">' + esc(comname(c)) + "</button>"; }).join("") +
    "</div></div>" +
    '<div class="fld"><label for="indSelC">' + t("المؤشر", "Indicator") + '</label><select id="indSelC">' +
    INDS.map(function (c) { return '<option value="' + c + '"' + (c === code ? " selected" : "") + ">" + esc(iname(c)) + (IND[c].kind === "der" ? " ·" + t("محسوب", "computed") : "") + "</option>"; }).join("") +
    "</select></div></div><div class=\"ctl-notes\">" + ex("ctl:commodity") + ex("ctl:indicator") + ex("ctl:export") + "</div></div>" +
    '<div class="metric-pick"><span class="prov">' + nd(comname(c0)) + " · " + esc(iname(code)) + " · " + esc(iunit(code)) + "</span></div>" +
    svgBars(rows.map(function (r) { return { label: cname(r.e), v: r.v, year: r.y, color: entColor(r.e) }; }), { dec: IND[code].dec, aria: iname(code) }) +
    cap(t("آخر موسم نهائي متاح لكل دولة على حدة، محصول " + comname(c0) + "، مؤشر «" + iname(code) + "». الأعمدة مش كلها من نفس الموسم، والمحور بيبدأ من الصفر. المواسمان المبدئيان مش داخلين في المقارنة عشان تبقى على أرقام نهائية. الاتحاد الأوروبي مش في الرسم لأنه تجميع مش دولة.",
          "Each country's own latest final season, crop " + comname(c0) + ", indicator “" + iname(code) + "”. The bars are not all from the same season, and the axis starts at zero. The two provisional seasons are left out so the comparison rests on final figures. The European Union is not in the chart because it is an aggregate, not a country.")) +
    ex("chart:compare") + "</div>";

  var trows = rows.map(function (r) {
    return ["<b>" + esc(cname(r.e)) + "</b>", fmt(r.v, IND[code].dec) + ' <span class="prov">' + esc(iunit(code)) + "</span>",
      String(r.y) + (isProv(r.y) ? " *" : ""), fmt(r.v - bot.v, IND[code].dec), fmt(top.v - r.v, IND[code].dec)];
  });
  h += '<div class="card"><h3>' + t("الأرقام والفرق", "The numbers and the gaps") + "</h3>" +
    tbl([t("الدولة", "Country"), t("القيمة", "Value"), t("الموسم", "Season"),
         t("الفرق عن الأقل", "Gap to lowest"), t("الفرق عن الأعلى", "Gap to highest")], trows) +
    cap(t("الفرق محسوب من القيم المعروضة في نفس الجدول، مش من موسم واحد موحد. المؤشرات اللي رقمها أعلى أفضل (زي الاكتفاء الذاتي) واللي رقمها أعلى أسوأ (زي الاعتماد على الواردات) الاتنين معروضين بنفس الشكل، والاتجاه مكتوب في شرح المؤشر.",
          "Gaps are computed from the values shown in this table, not from one common season. Indicators where higher is better (self-sufficiency) and where higher is worse (import dependence) are shown the same way; the direction is stated in the indicator's explanation.")) +
    cap(t("* الموسم المعلَّم بنجمة مبدئي: AMIS بينشر تقديرات وتوقعات للموسم الجاري والقادم، فمينفعش يتقارن كأنه رقم نهائي.",
          "* A season marked with a star is provisional: AMIS publishes estimates and forecasts for the current and coming season, so it cannot be compared as a final figure.")) +
    ex("table:compare") + '<div class="ctl-notes"><button type="button" class="dl" data-csv="compare">' +
    t("تنزيل المقارنة CSV", "Download comparison CSV") + "</button></div></div>";
  return h;
}

/* ============================================================================
   Part 7: simulation — arithmetic projections, labelled as such
   ========================================================================== */
function histRate(code, c0, e) {
  var c = chg(code, c0, e, META.y0, 9999);
  if (!c.ok || c.cagr === null) return null;
  return { r: c.cagr, c: c };
}
/* changing the crop or the country invalidates every rate and target the panel
   had, because each of them was derived from that crop and country */
function simReset() {
  state.sim.rate = null; state.sim.target = null; state.sim.rateP = null; state.sim.rateU = null;
  state.sim.rateI = null; state.sim.cap = null; state.sim.months = null; state.sim.cross = null;
  CMDS.forEach(function (c) { state.sim["r" + c] = null; });
}
function project(code, c0, e, horizon, rate) {
  var L = latest(code, c0, e);
  if (!L) return null;
  var out = [];
  for (var y = L.y; y <= horizon; y++) {
    var v = L.v * Math.pow(1 + rate, y - L.y);
    if (v < 0) v = 0;
    out.push([y, Math.round(v * 1000) / 1000]);
  }
  return { base: L.v, t0: L.y, pts: out };
}
function simGrowth() {
  var code = state.sim.ind, c0 = state.sim.com, e = state.sim.ent, horizon = state.sim.horizon;
  var L = latest(code, c0, e), hr = histRate(code, c0, e);
  if (state.sim.rate === null || state.sim.rate === undefined) state.sim.rate = hr ? hr.r : 0;
  var rate = state.sim.rate;
  var pr = project(code, c0, e, horizon, rate);
  var h = "";
  if (!L || !pr) return h + note(t("لا توجد بيانات لهذا المؤشر في هذا المحصول لهذه الدولة.", "No data for this indicator, crop and country."));

  h += '<div class="card"><div class="controls">' +
    '<div class="ctl-h">' + t("إعدادات المحاكاة", "Simulation settings") + "</div>" +
    '<div class="ctl-row">' +
    '<div class="fld"><label for="simCom">' + t("المحصول", "Crop") + '</label><select id="simCom">' +
    CMDS.map(function (c) { return '<option value="' + c + '"' + (c === c0 ? " selected" : "") + ">" + esc(comname(c)) + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="simInd">' + t("المؤشر", "Indicator") + '</label><select id="simInd">' +
    INDS.map(function (c) { return '<option value="' + c + '"' + (c === code ? " selected" : "") + ">" + esc(iname(c)) + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="simEnt">' + t("الدولة", "Country") + '</label><select id="simEnt">' +
    ENTS.map(function (x) { var k = String(x.m49); return '<option value="' + k + '"' + (k === e ? " selected" : "") + ">" + esc(cname(k)) + (x.agg ? " (" + t("تجميع", "aggregate") + ")" : "") + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="simRate">' + t("المعدل السنوي", "Annual rate") + ' (%)</label><input id="simRate" type="number" step="0.1" value="' + (rate * 100).toFixed(2) + '" style="width:110px"></div>' +
    '<div class="fld"><label for="simHz">' + t("لسنة", "Until") + '</label><select id="simHz">' +
    [2028, 2030, 2032, 2035, 2040].filter(function (y) { return y > L.y; }).map(function (y) { return '<option value="' + y + '"' + (y === horizon ? " selected" : "") + ">" + y + "</option>"; }).join("") + "</select></div>" +
    (hr ? '<div class="fld"><label>&nbsp;</label><button type="button" class="chip" id="simHist">' + t("استخدم المعدل التاريخي (" + (hr.r * 100).toFixed(2) + "%)", "Use the historical rate (" + (hr.r * 100).toFixed(2) + "%)") + "</button></div>" : "") +
    "</div><div class=\"ctl-notes\">" + ex("ctl:indicator") + ex("ctl:entities") + ex("ctl:export") + "</div></div>" +
    '<div class="metric-pick"><span class="prov">' + nd(comname(c0)) + " · " + esc(iname(code)) + " · " + esc(iunit(code)) + " · " +
    esc(t("أساس الإسقاط: ", "projection base: ")) + nd(season(c0, L.y)) + "</span></div>";

  var hist = [];
  for (var y = META.y0; y <= L.y; y++) hist.push([y, val(code, c0, e, y)]);
  var proj = pr.pts.filter(function (p) { return p[0] >= L.y; });
  var lines = [
    { label: t("مقاس", "Measured") + " · " + cname(e), color: COLORS[0], pts: hist },
    { label: t("إسقاط", "Projection") + " · " + cname(e), color: COLORS[2], pts: proj, dash: true }
  ];
  h += legend(lines) + svgLine(lines, { y0: META.y0, y1: horizon, dec: IND[code].dec, aria: t("إسقاط", "Projection") }) +
    cap(t("الخط المتصل بيانات منشورة؛ المتقطع حساب من المعدل اللي في الخانة. موسم الأساس " + season(c0, L.y) + " هو آخر رقم مقاس.",
          "The solid line is published data; the dashed line is arithmetic from the rate in the box. The base season " + season(c0, L.y) + " is the last measured value.")) +
    ex("chart:sim") + "</div>";

  var end = pr.pts[pr.pts.length - 1];
  var formulaTxt = "value(t) = value(" + L.y + ") × (1 + r)^(t − " + L.y + ")\nvalue(" + L.y + ") = " + fmt(L.v, IND[code].dec) + "   r = " + (rate * 100).toFixed(2) + "% per year\nvalue(" + horizon + ") = " + fmt(L.v, IND[code].dec) + " × (1 + " + rate.toFixed(4) + ")^" + (horizon - L.y) + " = " + fmt(end[1], IND[code].dec);
  h += '<div class="card"><h3>' + t("المعادلة والافتراضات", "The formula and the assumptions") + "</h3>" +
    formula(formulaTxt) +
    '<ul class="assump">' +
    '<li><span class="k">' + t("نقطة البداية", "Starting point") + '</span><span class="val">' + fmt(L.v, IND[code].dec) + " " + esc(iunit(code)) + " · " + esc(iname(code)) + " · " + esc(season(c0, L.y)) + (isProv(L.y) ? " · " + esc(t("مبدئي", "provisional")) : "") + "</span></li>" +
    '<li><span class="k">' + t("المعدل المستخدم", "Rate used") + '</span><span class="val">' + (rate * 100).toFixed(2) + " % " + t("في السنة", "per year") + "</span></li>" +
    '<li><span class="k">' + t("الأفق", "Horizon") + '</span><span class="val">' + horizon + " (" + (horizon - L.y) + " " + t("موسم", "seasons") + ")</span></li>" +
    '<li><span class="k">' + t("القيمة عند الأفق", "Value at the horizon") + '</span><span class="val">' + fmt(end[1], IND[code].dec) + " " + esc(iunit(code)) + "</span></li>" +
    '<li><span class="k">' + t("الفرق عن الأساس", "Change from the base") + '</span><span class="val">' + sgn(end[1] - L.v, IND[code].dec) + "</span></li>" +
    "</ul>" +
    note(t("<b>افتراضات صريحة:</b> المعدل ثابت طول المدة، ومفيش حروب أو أزمات أو تغيير في السياسة التجارية، ومفيش تغيير في تعريف المؤشر أو طريقة تقديره. أي واحد من دول يتغير، الرقم يتغير. ده مش إسقاط من الفاو ومش تنبؤ إحصائي.",
           "<b>Explicit assumptions:</b> the rate stays constant for the whole period; there are no wars, crises or changes in trade policy; and the indicator's definition and estimation method do not change. If any of those change, the number changes. This is not an FAO projection and not a statistical forecast."), "proj") +
    ex("method:formula") + "</div>";

  var trows = pr.pts.filter(function (p) { return (p[0] - L.y) % 2 === 0 || p[0] === L.y; }).map(function (p) {
    var measured = val(code, c0, e, p[0]);
    return [String(p[0]), measured === null ? { html: "—", cls: "miss" } : { html: fmt(measured, IND[code].dec), cls: "num" },
      p[0] === L.y ? { html: "—", cls: "miss" } : { html: fmt(p[1], IND[code].dec), cls: "num" },
      p[0] === L.y ? "—" : sgn(p[1] - L.v, IND[code].dec)];
  });
  h += '<div class="card"><h3>' + t("القيم كل موسمين", "Values every two seasons") + "</h3>" +
    tbl([t("الموسم", "Season"), t("مقاس", "Measured"), t("إسقاط", "Projection"), t("الفرق عن الأساس", "Change from base")], trows) +
    cap(t("عمود «مقاس» فيه رقم منشور فقط. عمود «إسقاط» حساب البرنامج، ومكتوب «—» عند موسم الأساس لأنه مش إسقاط.",
          "The “measured” column holds published numbers only. The “projection” column is the app's arithmetic, and shows a dash at the base season because that season is not a projection.")) +
    '<div class="ctl-notes"><button type="button" class="dl" data-csv="sim">' + t("تنزيل الإسقاط CSV", "Download projection CSV") + "</button></div></div>";

  var target = state.sim.target;
  if (target === null || target === undefined) target = Math.round(L.v * (isPct(code) ? 1 : 1.15) * 100) / 100;
  var need = (L.v > 0 && target > 0) ? Math.pow(target / L.v, 1 / Math.max(1, horizon - L.y)) - 1 : null;
  h += '<div class="card"><h3>' + t("بالعكس: إيه المعدل المطلوب للوصول لهدف؟", "In reverse: what rate reaches a target?") + "</h3>" +
    '<div class="controls"><div class="ctl-row"><div class="fld"><label for="simTarget">' +
    t("الهدف في " + horizon, "Target in " + horizon) + " (" + esc(iunit(code)) + ')</label><input id="simTarget" type="number" step="0.1" value="' + target + '" style="width:130px"></div></div></div>' +
    (need === null ? note(t("الهدف لازم يكون أكبر من صفر لهذا المؤشر.", "The target must be above zero for this indicator.")) :
      figs([[t("الهدف", "Target"), fmt(target, IND[code].dec), iunit(code), horizon + ""],
            [t("المعدل المطلوب", "Required rate"), (need * 100).toFixed(2), "% " + t("في السنة", "per year"), t("محسوب", "computed")],
            [t("المعدل الحالي في الخانة", "Rate in the box"), (rate * 100).toFixed(2), "% " + t("في السنة", "per year"), t("اختيارك", "your choice")]]) +
      concl(t("لو الهدف " + fmt(target, IND[code].dec) + " " + iunit(code) + " في " + horizon + "، فالمعدل المطلوب " + (need * 100).toFixed(2) +
        "% في السنة، مقابل " + (rate * 100).toFixed(2) + "% في الخانة. الرقم محسوب من نفس المعادلة بالعكس، ومش معناه إن المعدل ده ممكن أو مستدام — ده حساب رياضي فقط.",
        "If the target is " + fmt(target, IND[code].dec) + " " + iunit(code) + " in " + horizon + ", the required rate is " + (need * 100).toFixed(2) +
        "% a year, against " + (rate * 100).toFixed(2) + "% in the box. The number comes from the same formula run backwards; it does not mean that rate is achievable or sustainable — it is arithmetic only.")));
  return h;
}

/* ============================================================================
   Part 7b: the simulation screen — seven named simulations, one at a time.
   Every one of them prints its formula with the numbers substituted, keeps the
   measured and the projected in separate columns and a separate line style,
   and offers a reverse calculation where a target makes sense.
   ========================================================================== */
var SIMS = [
  { id: "growth", ar: "نمو بمعدل ثابت", en: "Constant-rate growth" },
  { id: "imports", ar: "الواردات = الاستخدام − الإنتاج", en: "Imports as the use–production gap" },
  { id: "cover", ar: "تغطية المخزون", en: "Stock cover" },
  { id: "ss", ar: "الاكتفاء الذاتي", en: "Self-sufficiency" },
  { id: "runout", ar: "لو الاستيراد وقف", en: "If imports stopped" },
  { id: "basket", ar: "سلة الواردات الأربعة", en: "The four-crop import basket" },
  { id: "cross", ar: "إمتى تتقاطع الواردات مع الإنتاج؟", en: "When do imports meet production?" }
];
function simScn() {
  var ok = false;
  SIMS.forEach(function (s) { if (s.id === state.sim.scn) ok = true; });
  if (!ok) state.sim.scn = "growth";
  return state.sim.scn;
}
function simYears(base) {
  return [2028, 2030, 2032, 2035, 2040].filter(function (y) { return y > base; });
}
/* the shared crop / country / horizon row: same ids in every panel, because
   only one panel is on screen at a time */
function simPick(base, opts) {
  opts = opts || {};
  var c0 = state.sim.com, e = state.sim.ent;
  var h = '<div class="ctl-row">' +
    '<div class="fld"><label for="simCom">' + t("المحصول", "Crop") + '</label><select id="simCom">' +
    CMDS.map(function (c) { return '<option value="' + c + '"' + (c === c0 ? " selected" : "") + ">" + esc(comname(c)) + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="simEnt">' + t("الدولة", "Country") + '</label><select id="simEnt">' +
    ENTS.map(function (x) { var k = String(x.m49); return '<option value="' + k + '"' + (k === e ? " selected" : "") + ">" + esc(cname(k)) + (x.agg ? " (" + t("تجميع", "aggregate") + ")" : "") + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="simHz">' + t("لسنة", "Until") + '</label><select id="simHz">' +
    simYears(base).map(function (y) { return '<option value="' + y + '"' + (y === state.sim.horizon ? " selected" : "") + ">" + y + "</option>"; }).join("") + "</select></div>";
  (opts.extra || []).forEach(function (f) {
    h += '<div class="fld"><label for="' + f.id + '">' + f.label + '</label><input id="' + f.id + '" type="number" step="' + (f.step || 0.1) +
      '" value="' + f.value + '" style="width:' + (f.w || 110) + 'px"></div>';
  });
  if (opts.chip) h += '<div class="fld"><label>&nbsp;</label>' + opts.chip + "</div>";
  return h + "</div>";
}
function simTable(headers, rows, capTxt) {
  return tbl(headers, rows) + (capTxt ? cap(capTxt) : "");
}
function viewSimulate() {
  var scn = simScn();
  var h = "<h2>" + t("محاكاة", "Simulation") + "</h2>" +
    '<p class="lede">' + t("مش تنبؤ. كل محاكاة هنا حساب: أرقام مقاسة من المصدر، ومعدلات تختارها أنت، والنتيجة معادلة ظاهرة. كل شاشة بتفصل المقاس عن الإسقاط، وبتقول المعادلة بالأرقام.",
      "Not a forecast. Every simulation here is arithmetic: measured numbers from the source, rates you choose, and the result is a visible formula. Each one keeps the measured separate from the projected and prints the formula with the numbers in it.") + "</p>" +
    ex("screen:simulate");
  h += '<div class="card"><div class="ctl-h">' + t("المحاكاة", "The simulation") + '</div><div class="ctl-row sim-tabs">' +
    SIMS.map(function (s) {
      return '<button type="button" class="chip' + (s.id === scn ? " on" : "") + '" data-scn="' + s.id + '" aria-pressed="' + (s.id === scn ? "true" : "false") + '">' +
        esc(t(s.ar, s.en)) + "</button>";
    }).join("") + "</div>" + ex("ctl:scenario") + "</div>";
  switch (scn) {
    case "imports": return h + simImports();
    case "cover": return h + simCover();
    case "ss": return h + simSS();
    case "runout": return h + simRunout();
    case "basket": return h + simBasket();
    case "cross": return h + simCross();
    default: return h + simGrowth();
  }
}

/* ---------------- simulation 2: imports as the use–production gap ---------------- */
function simImports() {
  var c0 = state.sim.com, e = state.sim.ent;
  var U = latest("utilization", c0, e), P = latest("production", c0, e);
  if (!U || !P) return note(t("لا توجد بيانات كافية لهذا المحصول وهذه الدولة.", "Not enough data for this crop and country."));
  var base = Math.max(U.y, P.y), horizon = state.sim.horizon;
  if (horizon <= base) horizon = simYears(base)[0];
  var hp = histRate("production", c0, e), hu = histRate("utilization", c0, e);
  if (state.sim.rateP === null || state.sim.rateP === undefined) state.sim.rateP = hp ? hp.r : 0;
  if (state.sim.rateU === null || state.sim.rateU === undefined) state.sim.rateU = hu ? hu.r : 0;
  var rp = state.sim.rateP, ru = state.sim.rateU;
  var gapBase = U.v - P.v;
  if (state.sim.target === null || state.sim.target === undefined) state.sim.target = 20;
  var cut = state.sim.target;
  var gapTarget = gapBase * (1 - cut / 100);
  function prod(t) { return P.v * Math.pow(1 + rp, t - P.y); }
  function use(t) { return U.v * Math.pow(1 + ru, t - U.y); }
  function gap(t) { return use(t) - prod(t); }
  var pts = [], rows = [];
  for (var yr = base; yr <= horizon; yr++) {
    var measGap = val("utilization", c0, e, t) === null || val("production", c0, e, t) === null ? null :
      val("utilization", c0, e, t) - val("production", c0, e, t);
    pts.push([t, measGap]);
    var measImp = val("imports_nmy", c0, e, t);
    rows.push([String(yr), measGap === null ? { html: "—", cls: "miss" } : { html: fmt(measGap, 2), cls: "num" },
      measImp === null ? { html: "—", cls: "miss" } : { html: fmt(measImp, 2), cls: "num" },
      { html: fmt(gap(yr), 2), cls: "num" }]);
  }
  var projPts = [];
  for (var t2 = base; t2 <= horizon; t2++) projPts.push([t2, gap(t2)]);
  var rpStar = solveRate(function (r) {
    return use(horizon) - P.v * Math.pow(1 + r, horizon - P.y);
  }, gapTarget, -0.30, 0.60);
  var h = '<div class="card"><div class="controls"><div class="ctl-h">' + t("إعدادات المحاكاة", "Simulation settings") + "</div>" +
    simPick(base, { extra: [
      { id: "simRateP", label: t("نمو الإنتاج", "Production growth") + " (%)", value: (rp * 100).toFixed(2) },
      { id: "simRateU", label: t("نمو الاستخدام", "Use growth") + " (%)", value: (ru * 100).toFixed(2) },
      { id: "simTarget", label: t("تخفيض الفجوة", "Cut the gap") + " (%)", value: cut, w: 90 }
    ] }) + '<div class="ctl-notes">' + ex("ctl:commodity") + ex("ctl:entities") + "</div></div>" +
    '<div class="metric-pick"><span class="prov">' + nd(comname(c0)) + " · " + nd(cname(e)) + " · " +
    esc(t("الفجوة = الاستخدام − الإنتاج", "gap = use − production")) + "</span></div>" +
    figs([[t("الاستخدام " + season(c0, U.y), "Use " + season(c0, U.y)), fmt(U.v, 2), mtLabel(), "utilization"],
          [t("الإنتاج " + season(c0, P.y), "Production " + season(c0, P.y)), fmt(P.v, 2), mtLabel(), "production"],
          [t("الفجوة الآن", "Gap now"), fmt(gapBase, 2), mtLabel(), "use − production"],
          [t("الفجوة في " + horizon, "Gap in " + horizon), fmt(gap(horizon), 2), mtLabel(), t("إسقاط", "projection")]]) +
    legend([{ label: t("مقاس", "Measured"), color: COLORS[0], pts: pts },
            { label: t("إسقاط", "Projection"), color: COLORS[2], pts: projPts, dash: true }]) +
    svgLine([{ label: t("مقاس", "Measured"), color: COLORS[0], pts: pts },
             { label: t("إسقاط", "Projection"), color: COLORS[2], pts: projPts, dash: true }],
            { y0: base, y1: horizon, dec: 2, aria: t("الفجوة", "Gap"), zero: false }) +
    cap(t("الخط المتصل فجوة محسوبة من أرقام منشورة (استخدام − إنتاج). الخط المتقطع حساب البرنامج من المعدلين اللي في الخانتين. الفجوة ممكن تكون سالبة، ومعناها إن الإنتاج أكبر من الاستخدام.",
          "The solid line is the gap computed from published numbers (use − production). The dashed line is the app's arithmetic from the two rates in the boxes. The gap can be negative, which means production exceeds use.")) +
    simTable([t("الموسم", "Season"), t("الفجوة المقاسة", "Measured gap"), t("الواردات المنشورة", "Published imports"), t("الفجوة المتوقعة", "Projected gap")],
      rows, t("عمودا «مقاس» و«منشورة» فيهما أرقام من المصدر فقط؛ عمود «متوقعة» حساب البرنامج، ومكتوب أيضاً في المواسم اللي فاتت عشان المقارنة تبقى على نفس التعريف.",
             "The “measured” and “published” columns hold source numbers only; the “projected” column is the app's arithmetic, shown for past seasons too so the comparison uses the same definition.")) +
    formula("gap(t) = use(t) − production(t)\nuse(t) = " + fmt(U.v, 2) + " × (1 + " + ru.toFixed(4) + ")^(t − " + U.y + ")\nproduction(t) = " + fmt(P.v, 2) + " × (1 + " + rp.toFixed(4) + ")^(t − " + P.y + ")\ngap(" + horizon + ") = " + fmt(use(horizon), 2) + " − " + fmt(prod(horizon), 2) + " = " + fmt(gap(horizon), 2) + " Mt") +
    note(t("<b>افتراضات صريحة:</b> المعدلان ثابتان، ومفيش تغيير في المخزون (الفجوة بتتغطى بالاستيراد بالكامل)، ومفيش صدمات. لو المخزون اتسحب، الواردات المطلوبة أقل من الفجوة.",
           "<b>Explicit assumptions:</b> both rates are constant, stocks do not change (the gap is covered entirely by imports), and there are no shocks. If stocks are drawn down, the imports needed are smaller than the gap."), "proj") +
    ex("sim:imports") + "</div>";
  h += '<div class="card"><h3>' + t("بالعكس: إيه نمو الإنتاج اللي يحقق الهدف؟", "In reverse: what production growth reaches the target?") + "</h3>" +
    (rpStar === null ?
      note(t("الهدف مش ممكن الوصول له بأي معدل إنتاج بين −30% و+60% في السنة خلال الفترة دي. جرّب هدف أقل أو أفق أبعد.",
             "The target is not reachable with any production rate between −30% and +60% a year over this period. Try a smaller target or a later horizon.")) :
      figs([[t("الفجوة المستهدفة", "Target gap"), fmt(gapTarget, 2), mtLabel(), t("تخفيض " + cut + "%", cut + "% cut")],
            [t("نمو الإنتاج المطلوب", "Production growth needed"), (rpStar * 100).toFixed(2), "% " + t("في السنة", "per year"), t("محسوب", "computed")],
            [t("نمو الإنتاج الحالي", "Production growth now"), (rp * 100).toFixed(2), "% " + t("في السنة", "per year"), t("اختيارك", "your choice")],
            [t("نمو الاستخدام", "Use growth"), (ru * 100).toFixed(2), "% " + t("في السنة", "per year"), t("اختيارك", "your choice")]]) +
      formula("solve for r: use(" + horizon + ") − production(" + P.y + ") × (1 + r)^(" + horizon + " − " + P.y + ") = " + fmt(gapTarget, 2) + "\n" +
        "→ r = " + (rpStar * 100).toFixed(3) + "% per year") +
      concl(t("لو الهدف تخفيض الفجوة " + cut + "% بحلول " + horizon + "، فالإنتاج لازم ينمو " + (rpStar * 100).toFixed(2) + "% في السنة بدل " + (rp * 100).toFixed(2) +
        "% — بشرط إن الاستخدام ينمو " + (ru * 100).toFixed(2) + "% زي ما هو. الفرق بين المعدلين هو حجم الجهد المطلوب، والرقم حساب مش توصية.",
        "If the goal is to cut the gap by " + cut + "% by " + horizon + ", production would have to grow " + (rpStar * 100).toFixed(2) + "% a year instead of " + (rp * 100).toFixed(2) +
        "%, provided use grows at " + (ru * 100).toFixed(2) + "% as assumed. The difference between the two rates is the size of the effort, and the number is arithmetic, not a recommendation.")) +
      ex("method:formula")) + "</div>";
  return h;
}

/* ---------------- simulation 3: stock cover ---------------- */
function simCover() {
  var c0 = state.sim.com, e = state.sim.ent;
  var CL = latest("closing_stocks", c0, e), U = latest("utilization", c0, e), P = latest("production", c0, e), I = latest("imports_nmy", c0, e);
  if (!CL || !U || !P || !I) return note(t("لا توجد بيانات كافية لهذا المحصول وهذه الدولة.", "Not enough data for this crop and country."));
  var base = Math.max(CL.y, U.y, P.y, I.y), horizon = state.sim.horizon;
  if (horizon <= base) horizon = simYears(base)[0];
  var hI = histRate("imports_nmy", c0, e), hP = histRate("production", c0, e), hU = histRate("utilization", c0, e);
  if (state.sim.rateI === null || state.sim.rateI === undefined) state.sim.rateI = hI ? hI.r : 0;
  if (state.sim.rateP === null || state.sim.rateP === undefined) state.sim.rateP = hP ? hP.r : 0;
  if (state.sim.rateU === null || state.sim.rateU === undefined) state.sim.rateU = hU ? hU.r : 0;
  var ri = state.sim.rateI, rp = state.sim.rateP, ru = state.sim.rateU;
  if (state.sim.target === null || state.sim.target === undefined) state.sim.target = 20;
  var target = state.sim.target;
  function imp(t) { return I.v * Math.pow(1 + ri, t - I.y); }
  function prod(t) { return P.v * Math.pow(1 + rp, t - P.y); }
  function use(t) { return U.v * Math.pow(1 + ru, t - U.y); }
  function closeAt(t) {
    var c = CL.v;
    for (var y = base + 1; y <= t; y++) { c = c + prod(y) + imp(y) - use(y); if (c < 0) c = 0; }
    return c;
  }
  function coverAt(t) { var u = use(t); return u > 0 ? 100 * closeAt(t) / u : null; }
  var pts = [], proj = [], rows = [];
  for (var yr = base; yr <= horizon; yr++) {
    pts.push([t, val("stocks_use", c0, e, t)]);
    proj.push([yr, coverAt(yr)]);
    rows.push([String(yr), val("stocks_use", c0, e, yr) === null ? { html: "—", cls: "miss" } : { html: pct(val("stocks_use", c0, e, yr)), cls: "num" },
      { html: pct(coverAt(yr)), cls: "num" }, { html: fmt(closeAt(yr), 2), cls: "num" }]);
  }
  var riStar = solveRate(function (r) {
    var c = CL.v;
    for (var y = base + 1; y <= horizon; y++) { c = c + prod(y) + I.v * Math.pow(1 + r, y - I.y) - use(y); if (c < 0) c = 0; }
    return use(horizon) > 0 ? 100 * c / use(horizon) : -1e9;
  }, target, -0.90, 1.50);
  var h = '<div class="card"><div class="controls"><div class="ctl-h">' + t("إعدادات المحاكاة", "Simulation settings") + "</div>" +
    simPick(base, { extra: [
      { id: "simRateI", label: t("نمو الواردات", "Import growth") + " (%)", value: (ri * 100).toFixed(2) },
      { id: "simRateP", label: t("نمو الإنتاج", "Production growth") + " (%)", value: (rp * 100).toFixed(2) },
      { id: "simRateU", label: t("نمو الاستخدام", "Use growth") + " (%)", value: (ru * 100).toFixed(2) },
      { id: "simTarget", label: t("تغطية مستهدفة", "Target cover") + " (%)", value: target, w: 90 }
    ] }) + '<div class="ctl-notes">' + ex("ctl:commodity") + ex("ctl:entities") + "</div></div>" +
    figs([[t("المخزون " + season(c0, CL.y), "Stock " + season(c0, CL.y)), fmt(CL.v, 2), mtLabel(), "closing_stocks"],
          [t("التغطية الآن", "Cover now"), pct(100 * CL.v / U.v), "", t("مخزون ÷ استخدام", "stock ÷ use")],
          [t("التغطية في " + horizon, "Cover in " + horizon), pct(coverAt(horizon)), "", t("إسقاط", "projection")],
          [t("المخزون في " + horizon, "Stock in " + horizon), fmt(closeAt(horizon), 2), mtLabel(), t("إسقاط", "projection")]]) +
    legend([{ label: t("مقاس", "Measured"), color: COLORS[0], pts: pts },
            { label: t("إسقاط", "Projection"), color: COLORS[2], pts: proj, dash: true }]) +
    svgLine([{ label: t("مقاس", "Measured"), color: COLORS[0], pts: pts },
             { label: t("إسقاط", "Projection"), color: COLORS[2], pts: proj, dash: true }],
            { y0: base, y1: horizon, dec: 1, aria: t("تغطية المخزون", "Stock cover") }) +
    cap(t("التغطية = 100 × المخزون الختامي ÷ الاستخدام. الخط المتصل محسوب من أرقام منشورة؛ المتقطع حساب البرنامج: المخزون بيتحرك كل موسم بمقدار (إنتاج + واردات − استخدام). الإسقاط بيبدأ من آخر موسم نهائي (" + season(c0, CL.y) + ")؛ الموسمان المبدئيان بعده بيظهروا على الخط المتصل ومش أساس الإسقاط.",
          "Cover = 100 × closing stock ÷ use. The solid line is computed from published numbers; the dashed line is the app's arithmetic: the stock moves every season by (production + imports − use). The projection starts at the last final season (" + season(c0, CL.y) + "); the two provisional seasons after it appear on the measured line and are not the base of the projection.")) +
    simTable([t("الموسم", "Season"), t("التغطية المقاسة", "Measured cover"), t("التغطية المتوقعة", "Projected cover"), t("المخزون المتوقع", "Projected stock")],
      rows, t("المخزون المتوقع بالمليون طن، والتغطية بالنسبة المئوية من الاستخدام في نفس الموسم.",
             "Projected stock is in million tonnes; cover is a percentage of the same season's use.")) +
    formula("cover(t) = 100 × closing(t) ÷ use(t)\nclosing(t) = closing(" + base + ") + Σ [production(y) + imports(y) − use(y)], y = " + (base + 1) + "…t\nclosing(" + base + ") = " + fmt(CL.v, 2) + " Mt,  imports(" + I.y + ") = " + fmt(I.v, 2) + " × (1 + " + ri.toFixed(4) + ")^(y − " + I.y + ")\ncover(" + horizon + ") = 100 × " + fmt(closeAt(horizon), 2) + " ÷ " + fmt(use(horizon), 2) + " = " + (coverAt(horizon) === null ? "—" : coverAt(horizon).toFixed(1) + "%")) +
    note(t("<b>افتراضات صريحة:</b> المعدلات ثابتة، والمخزون بيتحرك بالفرق بين المعروض والاستخدام فقط، ومفيش فاقد أو تعديل جرد. المخزون ممكن يوصل صفر — والبرنامج بيوقّف الرقم عند الصفر بدل ما يطلع مخزون سالب.",
           "<b>Explicit assumptions:</b> the rates are constant, the stock moves only by the difference between supply and use, and there is no waste or stock revision. The stock can reach zero — the app stops the figure at zero instead of showing a negative stock."), "proj") +
    ex("sim:cover") + "</div>";
  h += '<div class="card"><h3>' + t("بالعكس: إيه نمو الواردات اللي يحافظ على التغطية المستهدفة؟", "In reverse: what import growth holds the target cover?") + "</h3>" +
    (riStar === null ?
      note(t("التغطية المستهدفة مش ممكنة بأي معدل واردات بين −90% و+150% في السنة خلال الفترة دي. جرّب هدف أقل أو أفق أبعد.",
             "The target cover is not reachable with any import rate between −90% and +150% a year over this period. Try a lower target or a later horizon.")) :
      figs([[t("التغطية المستهدفة", "Target cover"), pct(target), "", horizon + ""],
            [t("نمو الواردات المطلوب", "Import growth needed"), (riStar * 100).toFixed(2), "% " + t("في السنة", "per year"), t("محسوب", "computed")],
            [t("نمو الواردات الحالي", "Import growth now"), (ri * 100).toFixed(2), "% " + t("في السنة", "per year"), t("اختيارك", "your choice")],
            [t("الواردات في " + horizon, "Imports in " + horizon), fmt(I.v * Math.pow(1 + riStar, horizon - I.y), 2), mtLabel(), t("بالمعدل المطلوب", "at the required rate")]]) +
      formula("solve for r: 100 × closing(" + horizon + "; imports grow at r) ÷ use(" + horizon + ") = " + target + "\n→ r = " + (riStar * 100).toFixed(3) + "% per year") +
      concl(t("للوصول لتغطية " + pct(target) + " في " + horizon + "، الواردات لازم تنمو " + (riStar * 100).toFixed(2) + "% في السنة بدل " + (ri * 100).toFixed(2) +
        "%، مع إنتاج بينمو " + (rp * 100).toFixed(2) + "% واستخدام بينمو " + (ru * 100).toFixed(2) + "%. الرقم محسوب من نفس المعادلة بالعكس، ومش معناه إن المعدل ده ممكن أو مستدام.",
        "To reach " + pct(target) + " cover in " + horizon + ", imports would have to grow " + (riStar * 100).toFixed(2) + "% a year instead of " + (ri * 100).toFixed(2) +
        "%, with production growing " + (rp * 100).toFixed(2) + "% and use " + (ru * 100).toFixed(2) + "%. The figure comes from the same formula run backwards; it does not mean that rate is achievable or sustainable.")) +
      ex("method:formula")) + "</div>";
  return h;
}

/* ---------------- simulation 4: self-sufficiency ---------------- */
function simSS() {
  var c0 = state.sim.com, e = state.sim.ent;
  var P = latest("production", c0, e), U = latest("utilization", c0, e);
  if (!P || !U) return note(t("لا توجد بيانات كافية لهذا المحصول وهذه الدولة.", "Not enough data for this crop and country."));
  var base = Math.max(P.y, U.y), horizon = state.sim.horizon;
  if (horizon <= base) horizon = simYears(base)[0];
  var hP = histRate("production", c0, e), hU = histRate("utilization", c0, e);
  if (state.sim.rateP === null || state.sim.rateP === undefined) state.sim.rateP = hP ? hP.r : 0;
  if (state.sim.rateU === null || state.sim.rateU === undefined) state.sim.rateU = hU ? hU.r : 0;
  var rp = state.sim.rateP, ru = state.sim.rateU;
  if (state.sim.target === null || state.sim.target === undefined) state.sim.target = 50;
  var target = state.sim.target;
  function prod(t) { return P.v * Math.pow(1 + rp, t - P.y); }
  function use(t) { return U.v * Math.pow(1 + ru, t - U.y); }
  function ss(t) { var u = use(t); return u > 0 ? 100 * prod(t) / u : null; }
  var pts = [], proj = [], rows = [];
  for (var yr = base; yr <= horizon; yr++) {
    pts.push([t, val("self_sufficiency", c0, e, t)]);
    proj.push([yr, ss(yr)]);
    rows.push([String(yr), val("self_sufficiency", c0, e, yr) === null ? { html: "—", cls: "miss" } : { html: pct(val("self_sufficiency", c0, e, yr)), cls: "num" },
      { html: pct(ss(yr)), cls: "num" }, { html: fmt(prod(yr), 2), cls: "num" }, { html: fmt(use(yr), 2), cls: "num" }]);
  }
  var rpStar = null;
  if (use(horizon) > 0 && P.v > 0) rpStar = Math.pow((target / 100) * use(horizon) / P.v, 1 / Math.max(1, horizon - P.y)) - 1;
  var h = '<div class="card"><div class="controls"><div class="ctl-h">' + t("إعدادات المحاكاة", "Simulation settings") + "</div>" +
    simPick(base, { extra: [
      { id: "simRateP", label: t("نمو الإنتاج", "Production growth") + " (%)", value: (rp * 100).toFixed(2) },
      { id: "simRateU", label: t("نمو الاستخدام", "Use growth") + " (%)", value: (ru * 100).toFixed(2) },
      { id: "simTarget", label: t("اكتفاء مستهدف", "Target self-sufficiency") + " (%)", value: target, w: 90 }
    ] }) + '<div class="ctl-notes">' + ex("ctl:commodity") + ex("ctl:entities") + "</div></div>" +
    figs([[t("الاكتفاء الآن", "Self-sufficiency now"), pct(100 * P.v / U.v), "", season(c0, base)],
          [t("في " + horizon, "In " + horizon), pct(ss(horizon)), "", t("إسقاط", "projection")],
          [t("الإنتاج في " + horizon, "Production in " + horizon), fmt(prod(horizon), 2), mtLabel(), t("إسقاط", "projection")],
          [t("الاستخدام في " + horizon, "Use in " + horizon), fmt(use(horizon), 2), mtLabel(), t("إسقاط", "projection")]]) +
    legend([{ label: t("مقاس", "Measured"), color: COLORS[0], pts: pts },
            { label: t("إسقاط", "Projection"), color: COLORS[2], pts: proj, dash: true }]) +
    svgLine([{ label: t("مقاس", "Measured"), color: COLORS[0], pts: pts },
             { label: t("إسقاط", "Projection"), color: COLORS[2], pts: proj, dash: true }],
            { y0: base, y1: horizon, dec: 1, aria: t("الاكتفاء الذاتي", "Self-sufficiency") }) +
    cap(t("الاكتفاء الذاتي = 100 × الإنتاج ÷ الاستخدام. الخط المتصل محسوب من أرقام منشورة، والمتقطع من المعدلين في الخانتين. خط 100% معناه إن البلد بيغطي استخدامه من أرضه.",
          "Self-sufficiency = 100 × production ÷ use. The solid line is computed from published numbers, the dashed one from the two rates in the boxes. The 100% line is where a country covers its own use from its own land.")) +
    simTable([t("الموسم", "Season"), t("مقاس", "Measured"), t("متوقع", "Projected"), t("الإنتاج المتوقع", "Projected production"), t("الاستخدام المتوقع", "Projected use")],
      rows, t("عمود «مقاس» فيه نسبة محسوبة من أرقام منشورة؛ الأعمدة التانية حساب البرنامج.",
             "The “measured” column is a ratio computed from published numbers; the other columns are the app's arithmetic.")) +
    formula("self_sufficiency(t) = 100 × production(t) ÷ use(t)\nproduction(t) = " + fmt(P.v, 2) + " × (1 + " + rp.toFixed(4) + ")^(t − " + P.y + ")\nuse(t) = " + fmt(U.v, 2) + " × (1 + " + ru.toFixed(4) + ")^(t − " + U.y + ")\nself_sufficiency(" + horizon + ") = 100 × " + fmt(prod(horizon), 2) + " ÷ " + fmt(use(horizon), 2) + " = " + (ss(horizon) === null ? "—" : ss(horizon).toFixed(1) + "%")) +
    note(t("<b>افتراضات صريحة:</b> المعدلان ثابتان، والاستخدام هنا = الاستخدام المحلي + الصادرات زي باقي التطبيق، فالنسبة تتقارن بنفس أساس الاعتماد على الواردات.",
           "<b>Explicit assumptions:</b> both rates are constant, and use here = domestic use + exports, as everywhere else in the app, so the ratio compares on the same basis as import dependence."), "proj") +
    ex("sim:ss") + "</div>";
  h += '<div class="card"><h3>' + t("بالعكس: إيه نمو الإنتاج اللي يوصل للاكتفاء المستهدف؟", "In reverse: what production growth reaches the target?") + "</h3>" +
    (rpStar === null || !isFinite(rpStar) ?
      note(t("الهدف مش ممكن حسابه بهذه الأرقام: الإنتاج أو الاستخدام صفر.", "The target cannot be computed from these numbers: production or use is zero.")) :
      figs([[t("الاكتفاء المستهدف", "Target"), pct(target), "", horizon + ""],
            [t("نمو الإنتاج المطلوب", "Production growth needed"), (rpStar * 100).toFixed(2), "% " + t("في السنة", "per year"), t("محسوب", "computed")],
            [t("نمو الإنتاج الحالي", "Production growth now"), (rp * 100).toFixed(2), "% " + t("في السنة", "per year"), t("اختيارك", "your choice")],
            [t("الإنتاج المطلوب", "Production needed"), fmt((target / 100) * use(horizon), 2), mtLabel(), horizon + ""]]) +
      formula("required production(" + horizon + ") = " + (target / 100).toFixed(2) + " × use(" + horizon + ") = " + (target / 100).toFixed(2) + " × " + fmt(use(horizon), 2) + " = " + fmt((target / 100) * use(horizon), 2) + " Mt\nrequired growth = (required ÷ production(" + P.y + "))^(1/" + Math.max(1, horizon - P.y) + ") − 1 = " + (rpStar * 100).toFixed(3) + "% per year") +
      concl(t("الوصول لاكتفاء " + pct(target) + " في " + horizon + " يحتاج إنتاج " + fmt((target / 100) * use(horizon), 2) + " مليون طن، أي نمو " + (rpStar * 100).toFixed(2) +
        "% في السنة بدل " + (rp * 100).toFixed(2) + "%. ده حساب للفجوة بين المعدلين، ومش تقدير لإمكانية تحقيقه.",
        "Reaching " + pct(target) + " self-sufficiency in " + horizon + " needs " + fmt((target / 100) * use(horizon), 2) + " million tonnes of production, which is " + (rpStar * 100).toFixed(2) +
        "% growth a year instead of " + (rp * 100).toFixed(2) + "%. This is arithmetic on the gap between the two rates, not a judgement on whether it is achievable.")) +
      ex("method:formula")) + "</div>";
  return h;
}

/* ---------------- simulation 5: if imports stopped ---------------- */
function simRunout() {
  var c0 = state.sim.com, e = state.sim.ent;
  var CL = latest("closing_stocks", c0, e), U = latest("utilization", c0, e), P = latest("production", c0, e);
  if (!CL || !U || !P) return note(t("لا توجد بيانات كافية لهذا المحصول وهذه الدولة.", "Not enough data for this crop and country."));
  var base = Math.max(CL.y, U.y, P.y);
  if (state.sim.months === null || state.sim.months === undefined) state.sim.months = 6;
  var months = state.sim.months;
  var monthlyUse = U.v / 12, monthlyProd = P.v / 12;
  var net = monthlyUse - monthlyProd;
  var monthsNow = net > 0 ? CL.v / net : null;
  var pts = [[base, CL.v]], proj = [[base, CL.v]], rows = [];
  var c = CL.v;
  for (var m = 1; m <= 36; m++) {
    c = c - net;
    if (c < 0) c = 0;
    proj.push([base + m / 12, c]);
    if (m % 3 === 0) rows.push([t("بعد " + m + " شهر", "After " + m + " months"), { html: fmt(c, 2), cls: "num" }]);
  }
  var stockNeeded = monthlyUse * months - monthlyProd * months;
  var h = '<div class="card"><div class="controls"><div class="ctl-h">' + t("إعدادات المحاكاة", "Simulation settings") + "</div>" +
    simPick(base, { extra: [{ id: "simMonths", label: t("شهور مطلوبة", "Months needed"), value: months, step: 1, w: 90 }] }) +
    '<div class="ctl-notes">' + ex("ctl:commodity") + ex("ctl:entities") + "</div></div>" +
    figs([[t("المخزون الآن", "Stock now"), fmt(CL.v, 2), mtLabel(), season(c0, CL.y)],
          [t("الاستخدام الشهري", "Monthly use"), fmt(monthlyUse, 3), mtLabel(), t("سنوي ÷ 12", "annual ÷ 12")],
          [t("الإنتاج الشهري", "Monthly production"), fmt(monthlyProd, 3), mtLabel(), t("سنوي ÷ 12", "annual ÷ 12")],
          [t("الشهور المتاحة", "Months available"), monthsNow === null ? t("بلا حد", "unlimited") : fmt(monthsNow, 1), t("شهر", "months"),
            monthsNow === null ? t("الإنتاج بيغطي الاستخدام", "production covers use") : t("الاستيراد = صفر", "imports = zero")]]) +
    legend([{ label: t("المخزون", "Stock"), color: COLORS[2], pts: proj, dash: true }]) +
    svgLine([{ label: t("المخزون", "Stock"), color: COLORS[2], pts: proj, dash: true, dot: false }],
            { y0: base, y1: base + 3, dec: 2, aria: t("المخزون", "Stock"), height: 260 }) +
    cap(t("المحور الأفقي بالسنوات، والخط بيبدأ من المخزون المنشور وبيتحرك كل شهر بالفرق بين الاستخدام والإنتاج، مع واردات = صفر. الرقم ده حساب أسوأ حالة، مش توقع إن الاستيراد هيقف.",
          "The horizontal axis is in years; the line starts at the published stock and moves every month by the difference between use and production, with imports set to zero. This is worst-case arithmetic, not a forecast that imports will stop.")) +
    simTable([t("الوقت", "Time"), t("المخزون المتبقي", "Stock left")], rows,
      t("المخزون المتبقي بالمليون طن لو الاستيراد وقف تماماً من موسم الأساس، والإنتاج والاستخدام كمعدلهم الشهري في آخر موسم نهائي.",
        "Stock left in million tonnes if imports stopped completely at the base season, with production and use at their monthly averages from the last final season.")) +
    formula("monthly use = " + fmt(U.v, 2) + " ÷ 12 = " + fmt(monthlyUse, 3) + " Mt\nmonthly production = " + fmt(P.v, 2) + " ÷ 12 = " + fmt(monthlyProd, 3) + " Mt\nnet drawdown per month = " + fmt(monthlyUse, 3) + " − " + fmt(monthlyProd, 3) + " = " + fmt(net, 3) + " Mt\nmonths to empty = " + fmt(CL.v, 2) + " ÷ " + fmt(net, 3) + " = " + (monthsNow === null ? "—" : fmt(monthsNow, 1))) +
    note(t("<b>افتراضات صريحة:</b> الإنتاج الشهري ثابت على متوسط الموسم، والاستخدام كذلك، ومفيش سحب من مخزون تاني أو تحويل بين المحاصيل. الموسمية الحقيقية أقوى من كده بكتير، فالرقم مؤشر على الحجم مش جدول توزيع.",
           "<b>Explicit assumptions:</b> monthly production and use are flat at the season's average, and there is no other stock or switching between crops. Real seasonality is far sharper, so the figure is an indication of scale, not a distribution schedule."), "proj") +
    ex("sim:runout") + "</div>";
  h += '<div class="card"><h3>' + t("بالعكس: إيه المخزون المطلوب لعدد شهور محدد؟", "In reverse: what stock is needed for a given number of months?") + "</h3>" +
    figs([[t("الشهور المطلوبة", "Months needed"), fmt(months, 0), t("شهر", "months"), t("اختيارك", "your choice")],
          [t("المخزون المطلوب", "Stock needed"), fmt(stockNeeded, 2), mtLabel(), t("محسوب", "computed")],
          [t("المخزون الحالي", "Stock now"), fmt(CL.v, 2), mtLabel(), season(c0, CL.y)],
          [t("الفرق", "Difference"), sgn(stockNeeded - CL.v, 2), mtLabel(), t("مطلوب − حالي", "needed − now")]]) +
    formula("stock needed = " + fmt(months, 0) + " × (" + fmt(monthlyUse, 3) + " − " + fmt(monthlyProd, 3) + ") = " + fmt(stockNeeded, 2) + " Mt\nstock now = " + fmt(CL.v, 2) + " Mt\ngap = " + fmt(stockNeeded - CL.v, 2) + " Mt") +
    concl(t("تغطية " + fmt(months, 0) + " شهور بالاستيراد الصفري تحتاج مخزون " + fmt(stockNeeded, 2) + " مليون طن، والحالي " + fmt(CL.v, 2) +
      " — فرق " + sgn(stockNeeded - CL.v, 2) + " مليون طن. الحساب بيستخدم متوسط الإنتاج، فالرقم بيقول حجم المخزون المطلوب مش إن المخزون ده موجود.",
      "Covering " + fmt(months, 0) + " months with zero imports needs " + fmt(stockNeeded, 2) + " million tonnes of stock, against " + fmt(CL.v, 2) +
      " today — a gap of " + sgn(stockNeeded - CL.v, 2) + " million tonnes. The calculation uses average production, so it states the stock required, not that such a stock exists.")) +
    ex("method:formula") + "</div>";
  return h;
}

/* ---------------- simulation 6: the four-crop import basket (Egypt) ---------------- */
function simBasket() {
  var e = "818", horizon = state.sim.horizon;
  var last = YF;
  var tot = sumCrops("imports_nmy", e, last);
  if (tot === null) return note(t("لا توجد بيانات كافية.", "Not enough data."));
  if (horizon <= last) horizon = simYears(last)[0];
  var rates = {}, bases = {}, first = null;
  CMDS.forEach(function (c) {
    var f = earliest("imports_nmy", c, e), l = latest("imports_nmy", c, e);
    if (!f || !l) return;
    rates[c] = state.sim["r" + c];
    if (rates[c] === null || rates[c] === undefined) {
      rates[c] = cagr(f.v, l.v, l.y - f.y);
      if (rates[c] === null) rates[c] = 0;
    }
    bases[c] = l;
    if (first === null || l.y < first) first = l.y;
  });
  function total(t) {
    var s = 0;
    CMDS.forEach(function (c) { if (bases[c]) s += bases[c].v * Math.pow(1 + rates[c], t - bases[c].y); });
    return s;
  }
  var pts = sumCropsSeries("imports_nmy", e), proj = [], rows = [];
  for (var yr = last; yr <= horizon; yr++) {
    proj.push([yr, total(yr)]);
    rows.push([String(yr), sumCrops("imports_nmy", e, yr) === null ? { html: "—", cls: "miss" } : { html: fmt(sumCrops("imports_nmy", e, yr), 2), cls: "num" },
      { html: fmt(total(yr), 2), cls: "num" },
      { html: bases["1"] ? fmt(bases["1"].v * Math.pow(1 + rates["1"], t - bases["1"].y), 2) : "—", cls: "num" }]);
  }
  var h = '<div class="card"><div class="controls"><div class="ctl-h">' + t("إعدادات المحاكاة", "Simulation settings") + "</div>" +
    '<div class="ctl-row">' +
    '<div class="fld"><label>&nbsp;</label><span class="prov">' + t("الدولة: مصر · المحاصيل الأربعة", "Country: Egypt · all four crops") + "</span></div>" +
    '<div class="fld"><label for="simHz">' + t("لسنة", "Until") + '</label><select id="simHz">' +
    simYears(last).map(function (y) { return '<option value="' + y + '"' + (y === horizon ? " selected" : "") + ">" + y + "</option>"; }).join("") + "</select></div>" +
    CMDS.map(function (c) {
      return '<div class="fld"><label for="simR' + c + '">' + esc(comname(c)) + " (%)</label><input id=\"simR" + c + '" type="number" step="0.1" value="' + (rates[c] * 100).toFixed(2) + '" style="width:96px"></div>';
    }).join("") +
    "</div>" + '<div class="ctl-notes">' + ex("ctl:commodity") + "</div></div>" +
    figs([[t("السلة " + season("1", last), "Basket " + season("1", last)), fmt(tot, 2), mtLabel(), t("أربعة محاصيل", "four crops")],
          [t("السلة في " + horizon, "Basket in " + horizon), fmt(total(horizon), 2), mtLabel(), t("إسقاط", "projection")],
          [t("الفرق", "Change"), sgn(total(horizon) - tot, 2), mtLabel(), last + "→" + horizon],
          [t("عدد المحاصيل", "Crops"), String(CMDS.length), "", t("مجموعها في رقم واحد هنا فقط", "summed into one figure here only")]]) +
    legend([{ label: t("مقاس", "Measured"), color: COLORS[0], pts: pts },
            { label: t("إسقاط", "Projection"), color: COLORS[2], pts: proj, dash: true }]) +
    svgLine([{ label: t("مقاس", "Measured"), color: COLORS[0], pts: pts },
             { label: t("إسقاط", "Projection"), color: COLORS[2], pts: proj, dash: true }],
            { y0: META.y0, y1: horizon, dec: 2, aria: t("سلة الواردات", "Import basket") }) +
    cap(t("مجموع واردات المحاصيل الأربعة لمصر، مليون طن. الرقم ده بيجمع محاصيل مختلفة، وبيعرض هنا فقط عشان يبان حجم فاتورة الاستيراد بالطن — الشاشات التانية ما بتجمعش محاصيل. الخط المتصل بيانات منشورة، والمتقطع حساب كل محصول بمعدله.",
          "Egypt's imports of the four crops added up, in million tonnes. This figure adds different crops and appears only here, to show the size of the import tonnage — no other screen adds crops. The solid line is published data; the dashed line projects each crop at its own rate.")) +
    simTable([t("الموسم", "Season"), t("السلة المقاسة", "Measured basket"), t("السلة المتوقعة", "Projected basket"), t("القمح المتوقع", "Projected wheat")], rows,
      t("عمود «مقاسة» فيه مجموع أرقام منشورة؛ «متوقعة» حساب كل محصول بمعدله؛ عمود القمح جزء من المجموع مش رقم إضافي.",
        "The “measured” column sums published numbers; “projected” applies each crop's own rate; the wheat column is part of the total, not an extra figure.")) +
    formula("basket(t) = Σ crops imports(c, t)\nimports(c, t) = imports(c, " + last + ") × (1 + r_c)^(t − " + last + ")\n" +
      CMDS.map(function (c) { return "r_" + COM[c].en.toLowerCase() + " = " + (rates[c] * 100).toFixed(2) + "%"; }).join(", ") + "\n" +
      "basket(" + horizon + ") = " + CMDS.map(function (c) { return bases[c] ? fmt(bases[c].v * Math.pow(1 + rates[c], horizon - bases[c].y), 2) : "—"; }).join(" + ") + " = " + fmt(total(horizon), 2) + " Mt") +
    note(t("<b>افتراضات صريحة:</b> كل محصول بينمو بمعدله التاريخي بلا تغيير، ومفيش تحول بين المحاصيل. الموسم " + season("1", last) + " آخر موسم نهائي؛ الموسمان اللي بعده مبدئيان ومش أساس الحساب.",
           "<b>Explicit assumptions:</b> each crop grows at its own historical rate with no change, and there is no switching between crops. " + season("1", last) + " is the last final season; the two after it are provisional and not the base of this calculation."), "proj") +
    ex("sim:basket") + "</div>";
  if (state.sim.cap === null || state.sim.cap === undefined) state.sim.cap = Math.round(total(horizon) * 0.9);
  var capV = state.sim.cap;
  var rStar = tot > 0 ? Math.pow(capV / tot, 1 / Math.max(1, horizon - last)) - 1 : null;
  h += '<div class="card"><h3>' + t("بالعكس: إيه المعدل اللي يحافظ على السلة تحت سقف؟", "In reverse: what rate keeps the basket under a cap?") + "</h3>" +
    '<div class="controls"><div class="ctl-row"><div class="fld"><label for="simCap">' +
    t("السقف في " + horizon, "Cap in " + horizon) + " (" + esc(t("مليون طن", "million tonnes")) + ')</label><input id="simCap" type="number" step="0.1" value="' + capV + '" style="width:130px"></div></div></div>' +
    (rStar === null ? note(t("السقف لازم يكون أكبر من صفر.", "The cap must be above zero.")) :
      figs([[t("السقف", "Cap"), fmt(capV, 2), mtLabel(), horizon + ""],
            [t("المعدل المطلوب", "Rate needed"), (rStar * 100).toFixed(2), "% " + t("في السنة", "per year"), t("لكل المحاصيل", "all crops together")],
            [t("السلة بالمعدلات الحالية", "Basket at current rates"), fmt(total(horizon), 2), mtLabel(), t("إسقاط", "projection")],
            [t("الفرق عن السقف", "Gap to the cap"), sgn(total(horizon) - capV, 2), mtLabel(), t("حالي − سقف", "now − cap")]]) +
      formula("solve for r: " + fmt(tot, 2) + " × (1 + r)^(" + horizon + " − " + last + ") = " + fmt(capV, 2) + "\n→ r = " + (rStar * 100).toFixed(3) + "% per year") +
      concl(t("لو السقف " + fmt(capV, 2) + " مليون طن في " + horizon + "، فمجموع السلة لازم ينمو " + (rStar * 100).toFixed(2) + "% في السنة. المعدلات التاريخية للمحاصيل لوحدها بتوصل لـ" +
        fmt(total(horizon), 2) + " مليون طن، أي " + sgn(total(horizon) - capV, 2) + " فوق السقف. الرقم معدل موحّد على الأربعة، ومش بيقول أي محصول يتقلّص.",
        "If the cap is " + fmt(capV, 2) + " million tonnes in " + horizon + ", the whole basket would have to grow " + (rStar * 100).toFixed(2) + "% a year. The crops' own historical rates land at " +
        fmt(total(horizon), 2) + " million tonnes, which is " + sgn(total(horizon) - capV, 2) + " above the cap. The figure is one uniform rate across the four crops and does not say which crop should shrink.")) +
      ex("method:formula")) + "</div>";
  return h;
}

/* ---------------- simulation 7: when do imports meet production? ---------------- */
function simCross() {
  var c0 = state.sim.com, e = state.sim.ent;
  var I = latest("imports_nmy", c0, e), P = latest("production", c0, e);
  if (!I || !P) return note(t("لا توجد بيانات كافية لهذا المحصول وهذه الدولة.", "Not enough data for this crop and country."));
  var base = Math.max(I.y, P.y), horizon = state.sim.horizon;
  if (horizon <= base) horizon = simYears(base)[0];
  var hI = histRate("imports_nmy", c0, e), hP = histRate("production", c0, e);
  if (state.sim.rateI === null || state.sim.rateI === undefined) state.sim.rateI = hI ? hI.r : 0;
  if (state.sim.rateP === null || state.sim.rateP === undefined) state.sim.rateP = hP ? hP.r : 0;
  var ri = state.sim.rateI, rp = state.sim.rateP;
  function imp(t) { return I.v * Math.pow(1 + ri, t - I.y); }
  function prod(t) { return P.v * Math.pow(1 + rp, t - P.y); }
  var crossYear = null;
  for (var yr = base; yr <= 2100; yr++) { if (imp(yr) >= prod(yr)) { crossYear = yr; break; } }
  var pts = [], projI = [], projP = [], rows = [];
  for (var y = base; y <= horizon; y++) {
    pts.push([y, val("imports_nmy", c0, e, y)]);
    projI.push([y, imp(y)]); projP.push([y, prod(y)]);
    rows.push([String(y), val("imports_nmy", c0, e, y) === null ? { html: "—", cls: "miss" } : { html: fmt(val("imports_nmy", c0, e, y), 2), cls: "num" },
      val("production", c0, e, y) === null ? { html: "—", cls: "miss" } : { html: fmt(val("production", c0, e, y), 2), cls: "num" },
      { html: fmt(imp(y), 2), cls: "num" }, { html: fmt(prod(y), 2), cls: "num" }]);
  }
  if (state.sim.cross === null || state.sim.cross === undefined) state.sim.cross = Math.max(horizon, 2040);
  var tYear = state.sim.cross;
  var rpStar = P.v > 0 ? Math.pow(imp(tYear) / P.v, 1 / Math.max(1, tYear - P.y)) - 1 : null;
  var h = '<div class="card"><div class="controls"><div class="ctl-h">' + t("إعدادات المحاكاة", "Simulation settings") + "</div>" +
    simPick(base, { extra: [
      { id: "simRateI", label: t("نمو الواردات", "Import growth") + " (%)", value: (ri * 100).toFixed(2) },
      { id: "simRateP", label: t("نمو الإنتاج", "Production growth") + " (%)", value: (rp * 100).toFixed(2) }
    ] }) + '<div class="ctl-notes">' + ex("ctl:commodity") + ex("ctl:entities") + "</div></div>" +
    figs([[t("الواردات " + season(c0, I.y), "Imports " + season(c0, I.y)), fmt(I.v, 2), mtLabel(), "imports_nmy"],
          [t("الإنتاج " + season(c0, P.y), "Production " + season(c0, P.y)), fmt(P.v, 2), mtLabel(), "production"],
          [t("سنة التقاطع", "Crossing year"), crossYear === null ? t("مفيش قبل 2100", "none before 2100") : String(crossYear), "", t("الواردات = الإنتاج", "imports = production")],
          [t("الفرق في " + horizon, "Gap in " + horizon), sgn(imp(horizon) - prod(horizon), 2), mtLabel(), t("واردات − إنتاج", "imports − production")]]) +
    legend([{ label: t("واردات مقاسة", "Imports, measured"), color: COLORS[0], pts: pts },
            { label: t("واردات متوقعة", "Imports, projected"), color: COLORS[0], pts: projI, dash: true },
            { label: t("إنتاج متوقع", "Production, projected"), color: COLORS[4], pts: projP, dash: true }]) +
    svgLine([{ label: t("واردات مقاسة", "Imports, measured"), color: COLORS[0], pts: pts },
             { label: t("واردات متوقعة", "Imports, projected"), color: COLORS[0], pts: projI, dash: true },
             { label: t("إنتاج متوقع", "Production, projected"), color: COLORS[4], pts: projP, dash: true }],
            { y0: base, y1: horizon, dec: 2, aria: t("واردات وإنتاج", "Imports and production") }) +
    cap(t("خط الواردات المتصل بيانات منشورة، والخطان المتقطعان حساب من المعدلين. لو الواردات بتكبر أسرع من الإنتاج، الخطين بيتقاربوا، وسنة التقاطع مكتوبة فوق — ولو مش بيتقاربوا في القرن ده، البرنامج بيقول كده.",
          "The solid import line is published data; the two dashed lines are arithmetic from the rates. If imports grow faster than production the lines converge, and the crossing year is stated above — and if they do not converge this century, the app says so.")) +
    simTable([t("الموسم", "Season"), t("واردات مقاسة", "Measured imports"), t("إنتاج مقاس", "Measured production"), t("واردات متوقعة", "Projected imports"), t("إنتاج متوقع", "Projected production")], rows,
      t("عمودان مقاسان فيهما أرقام منشورة فقط، وعمودان متوقعان حساب البرنامج من المعدلين.",
        "Two measured columns hold published numbers only; two projected columns are the app's arithmetic from the rates.")) +
    formula("imports(t) = " + fmt(I.v, 2) + " × (1 + " + ri.toFixed(4) + ")^(t − " + I.y + ")\nproduction(t) = " + fmt(P.v, 2) + " × (1 + " + rp.toFixed(4) + ")^(t − " + P.y + ")\n" +
      "imports(" + horizon + ") = " + fmt(imp(horizon), 2) + " Mt, production(" + horizon + ") = " + fmt(prod(horizon), 2) + " Mt\n" +
      "crossing: " + (crossYear === null ? "none before 2100" : "imports ≥ production in " + crossYear)) +
    note(t("<b>افتراضات صريحة:</b> المعدلان ثابتان، ومفيش سقف على الاستيراد ولا تغيير في السياسة. التقاطع مش حدث حقيقي — هو نتيجة حسابية لخطين، وممكن يتغير كله لو المعدل اتغير بنقطة واحدة.",
           "<b>Explicit assumptions:</b> both rates are constant, with no import ceiling and no policy change. The crossing is not a real event — it is the arithmetic result of two lines, and can move entirely if a rate shifts by a point."), "proj") +
    ex("sim:cross") + "</div>";
  h += '<div class="card"><h3>' + t("بالعكس: إيه نمو الإنتاج اللي يأجل التقاطع لسنة تختارها؟", "In reverse: what production growth delays the crossing to a year you pick?") + "</h3>" +
    '<div class="controls"><div class="ctl-row"><div class="fld"><label for="simCross">' +
    t("سنة التقاطع المطلوبة", "Crossing year wanted") + '</label><input id="simCross" type="number" step="1" value="' + tYear + '" style="width:110px"></div></div></div>' +
    (rpStar === null || !isFinite(rpStar) ? note(t("مش ممكن حساب المعدل بهذه الأرقام.", "The rate cannot be computed from these numbers.")) :
      figs([[t("السنة المطلوبة", "Target year"), String(tYear), "", t("اختيارك", "your choice")],
            [t("نمو الإنتاج المطلوب", "Production growth needed"), (rpStar * 100).toFixed(2), "% " + t("في السنة", "per year"), t("محسوب", "computed")],
            [t("نمو الإنتاج الحالي", "Production growth now"), (rp * 100).toFixed(2), "% " + t("في السنة", "per year"), t("اختيارك", "your choice")],
            [t("الإنتاج المطلوب " + tYear, "Production needed " + tYear), fmt(imp(tYear), 2), mtLabel(), t("= الواردات وقتها", "= imports then")]]) +
      formula("production(" + tYear + ") = imports(" + tYear + ") = " + fmt(imp(tYear), 2) + " Mt\n" +
        "required growth = (" + fmt(imp(tYear), 2) + " ÷ " + fmt(P.v, 2) + ")^(1/" + Math.max(1, tYear - P.y) + ") − 1 = " + (rpStar * 100).toFixed(3) + "% per year") +
      concl(t("لو التقاطع مطلوب يتأجل لـ" + tYear + "، فالإنتاج لازم ينمو " + (rpStar * 100).toFixed(2) + "% في السنة، مقابل " + (rp * 100).toFixed(2) +
        "% الآن، والواردات بتنمو " + (ri * 100).toFixed(2) + "%. الرقم بيقول الفرق بين المعدلين اللي بيحرك سنة التقاطع، ومش بيقول إنه ممكن.",
        "To push the crossing to " + tYear + ", production would have to grow " + (rpStar * 100).toFixed(2) + "% a year against " + (rp * 100).toFixed(2) +
        "% now, with imports growing " + (ri * 100).toFixed(2) + "%. The figure shows the gap between the rates that moves the crossing year; it does not claim it is achievable.")) +
      ex("method:formula")) + "</div>";
  return h;
}

/* ============================================================================
   Part 8: the numbered analyses — framework
   ========================================================================== */
var SECS = [], ANA = [];
function sec(id, ar, en) { SECS.push({ id: id, ar: ar, en: en }); }
function ana(o) { o.n = ANA.length + 1; ANA.push(o); return o; }
function secName(id) { for (var i = 0; i < SECS.length; i++) if (SECS[i].id === id) return t(SECS[i].ar, SECS[i].en); return ""; }

/*__ANALYSES__*/

function anaBody(a) {
  var r = a.run();
  var h = r.html || "";
  if (r.f) h += formula(r.f);
  if (r.as) h += cap("<b>" + t("الافتراض", "Assumption") + ":</b> " + r.as);
  if (r.cn) h += concl(r.cn);
  return h;
}
function provInline(inds) {
  if (!inds || !inds.length) return "";
  return inds.map(function (x) {
    return nd(comname(x[0])) + " · " + esc(iname(x[1])) + " · " + esc(t("الفاو — AMIS", "FAO — AMIS"));
  }).join(" · ");
}
function anaExplain(a) {
  var e = a.ex;
  if (!e) return "";
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(e.ana[0], e.ana[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" +
      (e.where ? t(e.where[0], e.where[1]) : provInline(a.inds)) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(e.why[0], e.why[1]) + "</p>" +
    "</div></details>";
}
function anaCard(a) {
  var lbl = t("نسخ رابط التحليل ", "Copy link to analysis ");
  return '<section class="ana" id="a' + a.n + '" data-n="' + a.n + '" data-sec="' + a.sec + '">' +
    '<div class="ana-h"><span class="ana-n" aria-hidden="true">' + a.n + "</span>" +
    '<div class="ana-ht"><div class="ana-t">' + esc(t(a.t[0], a.t[1])) + "</div>" +
    '<div class="ana-s">' + esc(t(a.s[0], a.s[1])) + "</div></div>" +
    '<button type="button" class="ana-link" data-copy="' + a.n + '" title="' + esc(lbl + a.n) + '" aria-label="' + esc(lbl + a.n) + '">' +
    t("رابط", "Link") + "</button></div>" +
    '<div class="ana-b">' + anaBody(a) + "</div>" + anaExplain(a) + "</section>";
}
function normQ(s) {
  return String(s || "").toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/\s+/g, " ").trim();
}
function viewAnalyses() {
  var h = "<h2>" + t("التحليلات المرقّمة", "Numbered analyses") + "</h2>" +
    '<p class="lede">' + t("كل تحليل بيحسب أرقامه من اللقطة المخزّنة، وبيعرض المعادلة والافتراض والخلاصة. مفيش استنتاج عن الأسباب.",
      "Each analysis computes its figures from the stored snapshot and shows the formula, the assumption and the conclusion. None of them infers causes.") + "</p>" + ex("screen:analyses");
  h += '<div class="card"><div class="controls"><div class="ctl-row"><div class="fld" style="flex:1 1 320px">' +
    '<label for="anaQ">' + t("ابحث في التحليلات", "Search the analyses") + '</label>' +
    '<input id="anaQ" type="search" value="' + esc(state.anaQ) + '" placeholder="' +
    esc(t("مثال: قمح، مخزون، استيراد، 12", "e.g. wheat, stocks, imports, 12")) + '" style="width:100%"></div></div>' +
    '<div class="ctl-notes">' + ex("ctl:export") + "</div></div>";
  h += '<div class="toc">';
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="toc-s"><div class="toc-h">' + esc(t(s.ar, s.en)) + " · " + list.length + '</div><div class="toc-l">' +
      list.map(function (a) { return '<a href="#a' + a.n + '" data-goto="' + a.n + '"><span class="toc-n">' + a.n + "</span>" + esc(t(a.t[0], a.t[1])) + "</a>"; }).join("") +
      "</div></div>";
  });
  h += "</div></div>";
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="sec-h"><h3>' + esc(t(s.ar, s.en)) + "</h3><span><bdi>" + list[0].n + "–" + list[list.length - 1].n + "</bdi></span></div>";
    list.forEach(function (a) {
      a._q = normQ([a.n, a.t[0], a.t[1], a.s[0], a.s[1], (a.inds || []).map(function (x) { return x.join(" "); }).join(" ")].join(" "));
      h += anaCard(a);
    });
  });
  return h;
}
function applyAnaFilter() {
  var q = normQ(state.anaQ);
  ANA.forEach(function (a) {
    var card = el("a" + a.n); if (!card) return;
    var show = !q || (a._q && a._q.indexOf(q) >= 0);
    card.style.display = show ? "" : "none";
  });
  document.querySelectorAll(".sec-h").forEach(function (sh) {
    var nx = sh.nextElementSibling, any = false;
    while (nx && nx.classList && nx.classList.contains("ana")) {
      if (nx.style.display !== "none") any = true;
      nx = nx.nextElementSibling;
    }
    sh.style.display = any ? "" : "none";
  });
}

/* ---------------- sources & method ---------------- */
function viewSources() {
  var nvals = 0, nrows = AUD.rows || 0;
  CMDS.forEach(function (c) { ENTS.forEach(function (x) { PUB.forEach(function (p) { nvals += years(p[0], c, String(x.m49)).length; }); }); });
  var h = "<h2>" + t("المصادر والمنهج", "Sources and method") + "</h2>" +
    '<p class="lede">' + t("مين نشر البيانات، إزاي اتسحبت، وإيه اللي هي مش بتقوله.", "Who published the data, how it was downloaded, and what it does not say.") + "</p>" +
    ex("screen:sources");
  h += '<div class="card"><h3>' + t("المصدر", "The source") + "</h3>" +
    '<ul class="assump">' +
    '<li><span class="k">' + t("الناشر", "Publisher") + '</span><span class="val">' + esc(t(META.publisher_ar, META.publisher_en)) + "</span></li>" +
    '<li><span class="k">' + t("الكتالوج", "Catalog") + '</span><span class="val"><a href="' + esc(META.portal) + '" target="_blank" rel="noopener">' + esc(META.portal) + "</a></span></li>" +
    '<li><span class="k">' + t("موقع AMIS", "AMIS site") + '</span><span class="val"><a href="' + esc(META.amis_site) + '" target="_blank" rel="noopener">' + esc(META.amis_site) + "</a></span></li>" +
    '<li><span class="k">' + t("الواجهة البرمجية", "API") + '</span><span class="val">' + esc(META.api) + "</span></li>" +
    '<li><span class="k">' + t("الترخيص كما يعلنه الكتالوج", "Licence as the catalog states it") + '</span><span class="val"><a href="' + esc(META.licence_url) + '" target="_blank" rel="noopener">' + esc(META.licence) + "</a></span></li>" +
    '<li><span class="k">' + t("آخر تحديث للبيانات في الكتالوج", "Dataset last updated in the catalog") + '</span><span class="val">' + esc(META.dataset_modified.slice(0, 10)) + "</span></li>" +
    '<li><span class="k">' + t("تاريخ سحب اللقطة", "Snapshot downloaded") + '</span><span class="val">' + esc(META.retrieved_utc) + "</span></li>" +
    '<li><span class="k">' + t("حجم اللقطة", "Snapshot size") + '</span><span class="val">' + nrows + " " + t("صفاً · ", "rows · ") + ENTS.length + " " + t("جهة · ", "entities · ") +
      CMDS.length + " " + t("محاصيل · ", "crops · ") + nvals + " " + t("قيمة", "values") + "</span></li>" +
    "</ul>" +
    note(t("<b>الترخيص CC BY 4.0:</b> يسمح بالاستخدام التجاري وغير التجاري بشرط نسبة العمل إلى الفاو. مفيش شرط «غير تجاري» في هذا الترخيص (وهو مختلف عن ترخيص منظمة الصحة العالمية في مشروع GHO في نفس المجلد، اللي هو CC BY-NC-SA 3.0 IGO وغير تجاري).",
           "<b>The CC BY 4.0 licence</b> allows commercial and non-commercial use provided FAO is attributed. There is no non-commercial condition in this licence — unlike the WHO GHO project in the same folder, which is CC BY-NC-SA 3.0 IGO and non-commercial.")) +
    ex("method:source") + "</div>";

  h += '<div class="card"><h3>' + t("إزاي اتسحبت البيانات", "How the data were downloaded") + "</h3>" +
    "<p>" + t("الكتالوج بينشر الاستعلام اللي بيشغّله هو نفسه، والبرنامج بيستخدمه بالحرف: استعلام واحد لكل محصول وكل موسم تسويقي، مع region=all عشان كل الدول ترجع في طلب واحد. كل الأرقام اتخزنت في الملف، ومفيش أي طلب شبكة وقت التشغيل.",
      "The catalog publishes the query it runs itself, and the app uses it literally: one request per crop and marketing year, with region=all so every country comes back in one call. Every number is stored inside the file, and there is no network request at run time.") + "</p>" +
    formula("SELECT * FROM `fao-maps.fao_amis.vw_amis_data`\nWHERE database_code = @database\n  AND CAST(product_code AS string) = @product\n  AND (@region = 'all' or CAST(m49 AS string) = @region)\n  AND CAST(year AS string) = @year") +
    cap(t("ده نص الاستعلام المنشور في الكتالوج نفسه، مش نسخة من عندنا. البرنامج بيمرّر database=CBS و product=1/4/5/6 و region=all و year=2010…2026.",
          "This is the query text published in the catalog itself, not our own version. The app passes database=CBS, product=1/4/5/6, region=all and year=2010…2026.")) +
    formula("GET " + META.api + "?sql_url=" + META.sql_url + "\n    &database=CBS&product=1&region=all&year=2024") +
    cap(t("الطلب ده بينفّذ الاستعلام أعلاه ويرجّع جدولاً نصياً. البرنامج بيقرأ الأعمدة ويخزّنها كما هي.",
          "This request runs the query above and returns a text table. The app reads the columns and stores them unchanged.")) + "</div>";

  var list = PUB.map(function (p) {
    var c = p[0], cv = coverage(c, "1", "818");
    return '<div class="ind-row"><div><b>' + esc(p[2]) + '</b><div class="prov">' + nd(c) + " · " + esc(mtLabel()) +
      '</div><div class="prov">' + esc(p[1]) + "</div></div>" +
      '<div class="prov">' + t("قيم لمصر (قمح)", "Egypt values (wheat)") + ": " + cv.n + "<br>" +
      t("مواسم ناقصة", "Missing seasons") + ": " + (cv.missing.length ? cv.missing.join(", ") : t("لا يوجد", "none")) + "</div>" +
      '<div class="prov">' + esc(IND[c].kind === "pub" ? t("عمود منشور في المصدر", "published column") : t("محسوب هنا", "computed here")) + "</div></div>";
  }).join("");
  var dlist = DER.map(function (p) {
    var f = { utilization: "domestic_utilization + exports_nmy",
      stocks_use: "100 × closing_stocks ÷ (domestic_utilization + exports_nmy)",
      import_dependence: "100 × imports_nmy ÷ (domestic_utilization + exports_nmy)",
      self_sufficiency: "100 × production ÷ (domestic_utilization + exports_nmy)",
      export_share: "100 × exports_nmy ÷ production",
      stock_change: "closing_stocks − opening_stocks" }[p[0]];
    return '<div class="ind-row"><div><b>' + esc(p[2]) + '</b><div class="prov">' + nd(p[0]) + '</div><div class="prov">' + esc(p[1]) + "</div></div>" +
      '<div class="prov">' + esc(f) + '</div><div class="prov">' + t("محسوب في البرنامج من أعمدة منشورة", "computed in the app from published columns") + "</div></div>";
  }).join("");
  h += '<div class="card"><h3>' + t("الأعمدة كما يسميها المصدر", "The columns, as the source names them") + "</h3>" +
    '<div class="ind-list">' + list + "</div>" +
    cap(t("الأسماء الرسمية منقولة كما هي. الوحدة مليون طن في كل الأعمدة، والسنة سنة تسويقية وطنية مكتوبة بصيغة 2024/25.",
          "Official names are copied as they are. The unit is million tonnes in every column, and the year is a national marketing year written as 2024/25.")) + "</div>";
  h += '<div class="card"><h3>' + t("الأعمدة المحسوبة هنا ومعادلاتها", "The columns computed here, and their formulas") + "</h3>" +
    '<div class="ind-list">' + dlist + "</div>" +
    cap(t("النسب مش منشورة في المصدر؛ محسوبة هنا من الأعمدة المنشورة، ومكتوب عليها «محسوب» في كل قائمة اختيار وفي كل رقم. القسمة على صفر بترجع فراغ مش صفر.",
          "These ratios are not published by the source; they are computed here from the published columns, and are labelled “computed” in every selector and every figure. Division by zero returns a gap, not a zero.")) +
    ex("method:derived") + "</div>";

  var idc = AUD.identity_supply || { violations: [] }, icc = AUD.identity_closing || { violations: [] },
      ids = AUD.identity_domestic_split || { violations: [], checked: 0 }, tu = AUD.total_utilization_equals_supply || { n: 0, of: 0 };
  h += '<div class="card"><h3>' + t("فحص الاتساق اللي عمله البرنامج على كل صف", "The consistency check the app ran on every row") + "</h3>" +
    tbl([t("الفحص", "Check"), t("الصفوف", "Rows"), t("صفوف مظبوطة", "Rows that hold"), t("صفوف فيها فرق", "Rows with a difference")], [
      [t("إجمالي المعروض = افتتاحي + إنتاج + واردات", "Total supply = opening + production + imports"),
        String(nrows), String(nrows - idc.violations.length), String(idc.violations.length)],
      [t("المخزون الختامي = المعروض − (استخدام محلي + صادرات)", "Closing stocks = supply − (domestic use + exports)"),
        String(nrows), String(nrows - icc.violations.length), String(icc.violations.length)],
      [t("الاستخدام المحلي = غذاء + أعلاف + أخرى", "Domestic use = food + feed + other"),
        String(ids.checked || 0), String((ids.checked || 0) - ids.violations.length), String(ids.violations.length)],
      [t("عمود Total Utilization في المصدر = Total Supply", "Source Total Utilization column = Total Supply"),
        String(tu.of), String(tu.n), String(tu.of - tu.n)]
    ]) +
    cap(t("الفحص محسوب على كل صف سُحب من الواجهة البرمجية، مش على عيّنة. النتيجة محفوظة في الملف نفسه وفي data/snapshot.json.",
          "The check runs on every row pulled from the API, not a sample. The result is stored inside the file and in data/snapshot.json.")) + "</div>";

  if (icc.violations.length) {
    h += '<div class="card"><h3>' + t("الصفوف اللي مخزونها الختامي مش مطابق للميزان", "The rows whose closing stock does not match the balance") + "</h3>" +
      tbl([t("الدولة", "Entity"), t("المحصول", "Crop"), t("الموسم", "Season"), t("المعروض − الاستخدام", "Supply − use"), t("المخزون المنشور", "Published stock")],
        icc.violations.map(function (v) { return [esc(v[0]), esc(v[1]), String(v[2]), fmt(v[3], 3), fmt(v[4], 3)]; })) +
      note(t("دي فروق صغيرة بين رقمين منشورين، والبرنامج بيستخدم المخزون المنشور كما هو ومش بيصلّحه. أغلبها في الاتحاد الأوروبي، وأكبرها 2.4 مليون طن في صف قمح الاتحاد الأوروبي 2020/21.",
             "These are small differences between two published numbers. The app uses the published stock as it is and does not correct it. Most are in the European Union, the largest being 2.4 million tonnes in the EU wheat row for 2020/21.")) + "</div>";
  }

  var ph = (AUD.placeholders || []);
  if (ph.length) {
    h += '<div class="card"><h3>' + t("صفوف صفرية اتعاملت معاها كفراغ", "All-zero rows treated as gaps") + "</h3>" +
      "<p>" + t("فيه " + ph.length + " صفاً في المصدر كل أرقامه صفر. الصفوف دي مش قياسات: نفس الدولة ونفس المحصول عندها أرقام موجبة في المواسم اللي جنبها، ومستحيل تكون صفر في الموسم اللي في النص. البرنامج بيسيبها فراغ ويسمّيها هنا بدل ما يرسمها على إنها صفر حقيقي.",
        ph.length + " rows in the source carry a zero in every column. Those are not measurements: the same entity and crop carry positive numbers in the neighbouring seasons, so a zero in the middle is impossible. The app leaves them as gaps and names them here instead of drawing them as real zeros.") + "</p>" +
      tbl([t("الدولة", "Entity"), t("المحصول", "Crop"), t("الموسم", "Season"), t("التعامل", "Treatment")],
        ph.map(function (x) { return [esc(x.country), esc(x.commodity), String(x.year),
          x.positive_elsewhere ? t("فراغ (أرقام موجبة في مواسم أخرى)", "gap (positive in other seasons)") : t("صفر محفوظ", "zero kept")]; })) +
      note(t("أوضح مثال: المملكة المتحدة 2019/20 — كل الأعمدة صفر في القمح والأرز والذرة، والإنتاج في المواسم المجاورة بين 9.7 و15.5 مليون طن. الصفر ده مش محصول، ده صف فاضي.",
             "The clearest case: the United Kingdom 2019/20 — every column is zero for wheat, rice and maize, while production in the neighbouring seasons is between 9.7 and 15.5 million tonnes. That zero is not a harvest, it is an empty row.")) + "</div>";
  }
  var sz = AUD.suspect_zeros || [];
  if (sz.length) {
    h += '<div class="card"><h3>' + t("أصفار مشكوك فيها في المخزون", "Suspect zeros in the stock columns") + "</h3>" +
      "<p>" + t("صفر منشور بين موسمين موجبين في المخزون بيتعامل معاه كفراغ، لأن مخزون صفر بالظبط بين رقمين موجبين مش قياس معقول. الأصفار في الواردات والصادرات بتفضل زي ما هي، لأن سنة بلا تجارة ممكنة فعلاً.",
        "A published zero between two positive seasons in a stock column is treated as a gap, because a stock of exactly zero between two positive numbers is not a credible measurement. Zeros in imports and exports stay as published, because a year without trade is genuinely possible.") + "</p>" +
      tbl([t("الدولة", "Entity"), t("المحصول", "Crop"), t("العمود", "Column"), t("الموسم", "Season"), t("قبله", "Before"), t("بعده", "After")],
        sz.map(function (x) { return [esc(x.country), esc(x.commodity), esc(x.indicator), String(x.year), fmt(x.prev, 3), fmt(x.next, 3)]; })) + "</div>";
  }

  var cov = ENTS.map(function (x) {
    var k = String(x.m49), n = 0;
    CMDS.forEach(function (c) { n += years("production", c, k).length; });
    return [esc(cname(k)) + (x.agg ? ' <span class="badge">' + t("تجميع", "aggregate") + "</span>" : ""), String(n),
      n < CMDS.length * (META.y1 - META.y0 + 1) ? '<span class="badge missing">' + t("ناقص", "partial") + "</span>" : '<span class="badge">' + t("كامل", "full") + "</span>"];
  });
  h += '<div class="card"><h3>' + t("تغطية كل جهة", "Coverage by entity") + "</h3>" +
    tbl([t("الجهة", "Entity"), t("قيم إنتاج للمحاصيل الأربعة", "Production values across the four crops"), t("الحالة", "Status")], cov) +
    cap(t("العدد الأقصى " + (CMDS.length * (META.y1 - META.y0 + 1)) + " قيمة (أربعة محاصيل × " + (META.y1 - META.y0 + 1) + " موسماً). المملكة المتحدة أقل من غيرها لأنها ظهرت في القمح والأرز والذرة من 2019/20 بس.",
          "The maximum is " + (CMDS.length * (META.y1 - META.y0 + 1)) + " values (four crops × " + (META.y1 - META.y0 + 1) + " seasons). The United Kingdom is lower because it appears in wheat, rice and maize only from 2019/20.")) + "</div>";

  h += '<div class="card"><h3>' + t("حدود لازم تعرفها", "Limits you should know") + "</h3>" +
    '<ul class="plain">' +
    "<li>" + t("<b>مصر موجودة:</b> مصر من دول AMIS الأساسية وبتظهر في المحاصيل الأربعة من 2010/11 لـ2026/27، فكل التحليلات هنا لمصر حقيقية مش استنتاج.",
               "<b>Egypt is covered:</b> Egypt is a core AMIS participant and appears in all four crops from 2010/11 to 2026/27, so the Egypt analyses here are real, not inference.") + "</li>" +
    "<li>" + t("<b>المغرب والأردن مش موجودين:</b> الدولتين مش من دول AMIS، فمفيش لهم صفوف في القاعدة أصلاً — يعني غياب مش رقم ناقص. اللي عايز أرقام المغرب والأردن في المحاصيل يلاقيها في مشروع «فاوستات — FAOSTAT» في نفس المجلد.",
               "<b>Morocco and Jordan are not covered:</b> neither is an AMIS participant, so they have no rows in the database at all — an absence, not a missing value. Anyone who needs Morocco and Jordan crop data will find it in the “FAOSTAT” project in the same folder.") + "</li>" +
    "<li>" + t("<b>مش العالم:</b> القاعدة بتغطي دول AMIS، اللي بيمثلوا عادة 80–90% من الإنتاج والتجارة في المحاصيل الأربعة. أي مجموع في البرنامج مكتوب عليه «مجموعة AMIS» ومش مكتوب عليه «العالم».",
               "<b>Not the world:</b> the database covers the AMIS countries, which typically account for 80–90% of production and trade in these four crops. Every total in the app is labelled “the AMIS set” and never “the world”.") + "</li>" +
    "<li>" + t("<b>الاتحاد الأوروبي تجميع:</b> صف الاتحاد الأوروبي مجموع دول، مش دولة. البرنامج بيعرضه في السلاسل الزمنية ومكتوب عليه «تجميع»، ومش بيرتّبه مع الدول ولا بيرسمه في المقارنات.",
               "<b>The European Union is an aggregate:</b> the EU row is a sum of countries, not a country. The app shows it in time series marked “aggregate”, and never ranks it with countries or charts it in comparisons.") + "</li>" +
    "<li>" + t("<b>الصويا بلا تفصيل استخدام:</b> المصدر مش بينشر غذاء/علف/أخرى للصويا في 408 صفوف، فالخانة فراغ مش صفر، والرسم المقسّم بيتوقف.",
               "<b>Soybean has no use split:</b> the source publishes no food/feed/other split for soybean in 408 rows, so those cells are gaps, not zeros, and the split chart stops.") + "</li>" +
    "<li>" + t("<b>الموسمان الأخيران تقدير:</b> AMIS بينشر تقديرات وتوقعات للموسم الجاري والقادم، والقاعدة مش فيها عمود بيقول أي صف تقدير وأي صف نهائي. تعامل مع 2025/26 و2026/27 كأرقام مبدئية قابلة للتعديل.",
               "<b>The last two seasons are provisional:</b> AMIS publishes estimates and forecasts for the current and coming season, and the database carries no column saying which row is final. Treat 2025/26 and 2026/27 as provisional numbers that can be revised.") + "</li>" +
    "<li>" + t("<b>مفيش أسعار:</b> القاعدة دي ميزان كميات. أسعار الحبوب مش موجودة فيها، فأي كلام عن السعر هنا مش مدعوم برقم من المصدر.",
               "<b>No prices:</b> this database is a quantity balance. Grain prices are not in it, so any statement about price here is not backed by a source number.") + "</li>" +
    "<li>" + t("<b>مفيش تفصيل داخلي:</b> كل رقم على مستوى الدولة، مفيش محافظات ولا موانئ ولا شحنات.",
               "<b>No sub-national detail:</b> every number is country-level; there are no governorates, ports or shipments.") + "</li>" +
    "<li>" + t("<b>مفيش سبب:</b> البرنامج بيوصف وبيحسب، ومابيقولش إن حاجة سببت حاجة. ارتباط رقمين مش دليل إن واحد سبب التاني.",
               "<b>No causes:</b> the app describes and computes; it does not say one thing caused another. Two numbers moving together is not evidence of cause.") + "</li>" +
    "</ul>" + ex("method:limits") + "</div>";

  h += '<div class="card"><h3>' + t("تحقق بنفسك", "Check it yourself") + "</h3>" +
    "<p>" + t("أي رقم في البرنامج تقدر تتأكد منه في دقيقة: افتح رابط الواجهة البرمجية للمحصول والموسم، دوّر على الدولة، وقارن. جدول التغطية في صفحة النظرة العامة بيقول أي مواسم موجودة.",
      "Any number in the app can be checked in a minute: open the API link for the crop and season, find the entity, and compare. The coverage table on the overview screen says which seasons exist.") + "</p>" +
    '<div class="ctl-notes"><button type="button" class="dl" data-csv="sources">' + t("تنزيل كل البيانات CSV", "Download all data as CSV") + "</button></div></div>";
  return h;
}

/* ---------------- CSV builders ---------------- */
function csvRows(which) {
  var rows = [];
  if (which === "sources") {
    rows.push(["crop_code", "crop_ar", "crop_en", "indicator", "entity_m49", "entity_en", "season", "value"]);
    CMDS.forEach(function (c) {
      ENTS.forEach(function (x) {
        PUB.forEach(function (p) {
          years(p[0], c, String(x.m49)).forEach(function (y) {
            rows.push([c, COM[c].ar, COM[c].en, p[0], x.m49, x.en, season(c, y), val(p[0], c, String(x.m49), y)]);
          });
        });
      });
    });
    return rows;
  }
  if (which === "overview") {
    rows.push(["crop_code", "crop_en", "indicator", "first_season", "last_season", "seasons_with_value", "missing_seasons"]);
    CMDS.forEach(function (c) {
      var cv = coverage("production", c, "818");
      rows.push([c, COM[c].en, "production", cv.y0 === null ? "" : cv.y0, cv.y1 === null ? "" : cv.y1, cv.n, cv.missing.join(" ")]);
    });
    return rows;
  }
  if (which === "series") {
    var from = state.from || META.y0;
    rows.push(["crop_code", "crop_en", "indicator", "entity_m49", "entity_en", "season", "value"]);
    ENTS.filter(function (x) { return state.sel[String(x.m49)]; }).forEach(function (x) {
      for (var y = from; y <= META.y1; y++) {
        var v = val(state.ind, state.com, String(x.m49), y);
        rows.push([state.com, COM[state.com].en, state.ind, x.m49, x.en, season(state.com, y), v === null ? "" : v]);
      }
    });
    return rows;
  }
  if (which === "compare") {
    rows.push(["crop_code", "crop_en", "indicator", "entity_m49", "entity_en", "season", "value"]);
    rankAt(state.ind, state.com, 9999).forEach(function (r) {
      rows.push([state.com, COM[state.com].en, state.ind, ENT[r.e].m49, ENT[r.e].en, season(state.com, r.y), r.v]);
    });
    return rows;
  }
  if (which === "sim") {
    var code = state.sim.ind, c0 = state.sim.com, e = state.sim.ent;
    var L = latest(code, c0, e), hr = histRate(code, c0, e);
    var rate = state.sim.rate === null || state.sim.rate === undefined ? (hr ? hr.r : 0) : state.sim.rate;
    var pr = project(code, c0, e, state.sim.horizon, rate);
    rows.push(["crop_code", "crop_en", "indicator", "entity_m49", "entity_en", "season", "measured", "projection", "rate_per_year_pct"]);
    pr.pts.forEach(function (p) {
      var m = val(code, c0, e, p[0]);
      rows.push([c0, COM[c0].en, code, ENT[e].m49, ENT[e].en, season(c0, p[0]), m === null ? "" : m, p[0] === L.y ? "" : p[1], (rate * 100).toFixed(3)]);
    });
    return rows;
  }
  return rows;
}
function view() {
  switch (state.screen) {
    case "series": return viewSeries();
    case "compare": return viewCompare();
    case "simulate": return viewSimulate();
    case "analyses": return viewAnalyses();
    case "sources": return viewSources();
    default: return viewOverview();
  }
}
var ERRORS = [];
window.addEventListener("error", function (e) { ERRORS.push(String(e.message || e.error || "error")); });
function render() {
  renderHead();
  renderTabs();
  var v = el("view");
  v.innerHTML = view();
  renderFoot();
  if (state.screen === "analyses") {
    applyAnaFilter();
    var q = el("anaQ");
    if (q) q.addEventListener("input", function () { state.anaQ = q.value; applyAnaFilter(); });
    if (state.jump) {
      var card = el("a" + state.jump);
      if (card) setTimeout(function () { card.scrollIntoView({ block: "start" }); }, 30);
      state.jump = null;
    }
  }
  setHash();
}

/* ============================================================================
   Part 9: events, boot, self-test
   ========================================================================== */
document.addEventListener("click", function (ev) {
  var b = ev.target.closest ? ev.target.closest("[data-tab],[data-lang],[data-cty],[data-com],[data-comc],[data-csv],[data-goto],[data-copy],[data-scn]") : null;
  if (!b) return;
  if (b.hasAttribute("data-scn")) {
    state.sim.scn = b.getAttribute("data-scn");
    state.sim.target = null; state.sim.cap = null; state.sim.cross = null;
    render(); return;
  }
  if (b.hasAttribute("data-tab")) { state.screen = b.getAttribute("data-tab"); render(); window.scrollTo(0, 0); return; }
  if (b.hasAttribute("data-lang")) { setLang(b.getAttribute("data-lang")); return; }
  if (b.hasAttribute("data-com")) { state.com = b.getAttribute("data-com"); render(); return; }
  if (b.hasAttribute("data-comc")) { state.com = b.getAttribute("data-comc"); render(); return; }
  if (b.hasAttribute("data-cty")) {
    var c = b.getAttribute("data-cty");
    state.sel[c] = !state.sel[c];
    var any = Object.keys(state.sel).some(function (k) { return state.sel[k]; });
    if (!any) state.sel["818"] = true;
    render(); return;
  }
  if (b.hasAttribute("data-csv")) {
    var w = b.getAttribute("data-csv");
    csvDownload("amis-" + w + "-" + new Date().toISOString().slice(0, 10) + ".csv", csvRows(w));
    return;
  }
  if (b.hasAttribute("data-goto")) {
    var n = b.getAttribute("data-goto"), card2 = el("a" + n);
    if (card2) card2.scrollIntoView({ block: "start" });
    return;
  }
  if (b.hasAttribute("data-copy")) {
    var nn = b.getAttribute("data-copy");
    var url = location.href.split("#")[0] + "#a" + nn;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast(t("تم نسخ الرابط", "Link copied")); }, function () { toast(url); });
    else toast(url);
    return;
  }
});
document.addEventListener("change", function (ev) {
  var x = ev.target;
  if (x.id === "indSel") { state.ind = x.value; state.from = undefined; render(); return; }
  if (x.id === "indSelC") { state.ind = x.value; render(); return; }
  if (x.id === "fromSel") { state.from = Number(x.value); render(); return; }
  if (x.id === "ovCom") { state.com = x.value; render(); return; }
  if (x.id === "ovInd") { state.ind = x.value; render(); return; }
  if (x.id === "simCom") { state.sim.com = x.value; simReset(); render(); return; }
  if (x.id === "simInd") { state.sim.ind = x.value; simReset(); render(); return; }
  if (x.id === "simEnt") { state.sim.ent = x.value; simReset(); render(); return; }
  if (x.id === "simHz") { state.sim.horizon = Number(x.value); state.sim.target = null; state.sim.cap = null; state.sim.cross = null; render(); return; }
  if (x.id === "simRate") { state.sim.rate = Number(x.value) / 100; render(); return; }
  if (x.id === "simRateP") { state.sim.rateP = Number(x.value) / 100; render(); return; }
  if (x.id === "simRateU") { state.sim.rateU = Number(x.value) / 100; render(); return; }
  if (x.id === "simRateI") { state.sim.rateI = Number(x.value) / 100; render(); return; }
  if (x.id === "simTarget") { state.sim.target = Number(x.value); render(); return; }
  if (x.id === "simCap") { state.sim.cap = Number(x.value); render(); return; }
  if (x.id === "simCross") { state.sim.cross = Number(x.value); render(); return; }
  if (x.id === "simMonths") { state.sim.months = Number(x.value); render(); return; }
  if (/^simR[0-9]$/.test(x.id)) { state.sim["r" + x.id.slice(4)] = Number(x.value) / 100; render(); return; }
  if (x.hasAttribute("data-deflang")) { setDefLang(x.value); return; }
});
document.addEventListener("click", function (ev) {
  var b = ev.target.closest ? ev.target.closest("#simHist") : null;
  if (!b) return;
  var hr = histRate(state.sim.ind, state.sim.com, state.sim.ent);
  if (hr) { state.sim.rate = hr.r; render(); }
});
window.addEventListener("hashchange", function () { readHash(); render(); });

function boot() {
  var m = /[?&]lang=(ar|en)/.exec(location.search);
  if (m) { LANG = m[1]; lsSet("amis.lang", LANG); }
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });
  if (dl) dl.addEventListener("change", function () { setDefLang(dl.value); });
  readHash();
  render();
  if (/[?&]selftest=1/.test(location.search)) selfTest();
}
function exerciseControls(rep) {
  var ids = [];
  el("view").querySelectorAll("input[id],select[id]").forEach(function (x) { if (ids.indexOf(x.id) < 0) ids.push(x.id); });
  ids.forEach(function (id) {
    render();
    var x = el(id);
    if (!x) return;
    if (x.tagName === "SELECT" && x.options.length) {
      x.value = x.options[x.options.length - 1].value;
      x.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; rep.controls++;
      render();
      var y = el(id);
      if (y && y.options.length) { y.value = y.options[0].value; y.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; rep.controls++; }
    } else if (x.type === "number") {
      x.value = String(Number(x.value) + 1);
      x.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; rep.controls++;
    } else if (x.type === "search") {
      x.value = "wheat";
      x.dispatchEvent(new Event("input", { bubbles: true })); rep.steps++; rep.controls++;
    }
  });
  render();
  var n = el("view").querySelectorAll("button").length;
  for (var i = 0; i < n; i++) {
    render();
    var b = el("view").querySelectorAll("button")[i];
    if (b) { b.click(); rep.steps++; rep.controls++; }
  }
  render();
}
function selfTest() {
  var rep = { errors: [], steps: 0, controls: 0, langs: {} };
  var tabIds = TABS.map(function (x) { return x.id; });
  ["ar", "en"].forEach(function (lg) {
    LANG = lg; render();
    var r = { screens: {}, analyses: 0, details: 0, charts: 0, tables: 0, formulas: 0, conclusions: 0, figures: 0, sims: 0 };
    tabIds.forEach(function (id) {
      state.screen = id; render();
      if (id === "analyses") return;          /* exercised below, card by card */
      if (id === "simulate") { exerciseControls(rep); return; }
      exerciseControls(rep);
      var v = el("view"), txt = v.textContent || "";
      r.screens[id] = { chars: txt.length, charts: v.querySelectorAll("svg.chart").length,
        tables: v.querySelectorAll("table").length, expl: v.querySelectorAll("details.explain").length };
      r.charts += v.querySelectorAll("svg.chart").length;
      r.tables += v.querySelectorAll("table").length;
      rep.steps++;
    });
    /* every simulation, in both languages */
    SIMS.forEach(function (sc) {
      state.screen = "simulate"; state.sim.scn = sc.id; render();
      exerciseControls(rep);
      var v = el("view");
      var ok = v.querySelectorAll(".formula").length > 0 && v.querySelectorAll("table").length > 0;
      if (ok) r.sims++;
      r.charts += v.querySelectorAll("svg.chart").length;
      r.tables += v.querySelectorAll("table").length;
      rep.steps++;
    });
    state.sim.scn = "growth";
    /* every numbered analysis, card by card */
    state.screen = "analyses"; render();
    ANA.forEach(function (a) {
      var card = el("a" + a.n);
      if (!card) return;
      if ((card.textContent || "").length > 120) r.analyses++;
      r.details += card.querySelectorAll("details.explain").length;
      r.formulas += card.querySelectorAll(".formula").length ? 1 : 0;
      r.conclusions += card.querySelectorAll(".concl").length ? 1 : 0;
      r.figures += card.querySelectorAll(".fig").length;
      var cp = card.querySelector("[data-copy]");
      if (cp) { cp.click(); rep.steps++; }
      card.querySelectorAll("details.explain").forEach(function (d) { d.open = true; rep.steps++; });
      rep.steps++;
    });
    var toc = document.querySelectorAll(".toc-l a");
    for (var i = 0; i < Math.min(toc.length, 6); i++) { toc[i].click(); rep.steps++; }
    var q = el("anaQ");
    if (q) { q.value = "wheat"; q.dispatchEvent(new Event("input", { bubbles: true })); rep.steps++; rep.controls++; }
    state.screen = "series"; state.ind = "stocks_use"; state.com = "1"; render();
    exerciseControls(rep);
    state.screen = "compare"; render();
    exerciseControls(rep);
    state.screen = "overview"; render();
    exerciseControls(rep);
    rep.langs[lg] = r;
  });
  rep.errors = ERRORS.slice();
  rep.counts = { analyses: ANA.length, sections: SECS.length, indicators: INDS.length, entities: ENTS.length,
                 crops: CMDS.length, simulations: SIMS.length, seasons: META.years.length, rows: AUD.rows || 0 };
  var pre = document.createElement("pre");
  pre.id = "selftest";
  pre.textContent = "SELFTEST " + JSON.stringify(rep);
  document.body.appendChild(pre);
  window.__SELFTEST__ = rep;
}
/* a read-only hook for the checks: the analyses, the sections and the metadata,
   so a test page can run every analysis in isolation and report which one fails */
window.__AMIS = { ana: ANA, secs: SECS, meta: META, lang: function (l) { LANG = l === "en" ? "en" : "ar"; } };
boot();
})();
