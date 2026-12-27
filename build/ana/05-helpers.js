/* ============================================================================
   Shared helpers for the added sections (56–103).
   Every one of them works on published columns only, or on the six derived
   indicators defined in the engine; none of them reads a number that is not
   in the stored snapshot.
   ========================================================================== */

/* Herfindahl-Hirschman index over a list of values, 0–10,000.
   Above 2,500 is normally called highly concentrated, 1,500–2,500 moderate,
   below 1,500 unconcentrated. The thresholds are stated in every analysis
   that uses the index. */
function hhi(vals) {
  var v = vals.filter(function (x) { return x !== null && x !== undefined && x > 0; });
  if (v.length < 2) return null;
  var tot = v.reduce(function (a, b) { return a + b; }, 0);
  if (!tot) return null;
  return v.reduce(function (a, x) { return a + (x / tot) * (x / tot); }, 0) * 10000;
}
/* share of the largest k values, in percent */
function topShare(vals, k) {
  var v = vals.filter(function (x) { return x !== null && x !== undefined && x > 0; })
    .sort(function (a, b) { return b - a; });
  if (!v.length) return null;
  var tot = v.reduce(function (a, b) { return a + b; }, 0);
  var s = v.slice(0, k || 5).reduce(function (a, b) { return a + b; }, 0);
  return tot ? 100 * s / tot : null;
}
/* every reporting entity's value for one crop, indicator and season */
function across(code, com, y, countriesOnly) {
  var out = [];
  (countriesOnly ? CTC : ENTS).forEach(function (x) {
    var id = (typeof x === "string") ? x : String(x.m49);   /* CTC holds ids, ENTS holds objects */
    var v = val(code, com, id, y);
    if (v !== null && v !== undefined) out.push({ e: id, v: v });
  });
  return out;
}
/* the four crops added up for one entity and season (imports, production, use).
   Only used where the analysis says it adds the four crops; the screens never
   add crops together in a single figure. */
function sumCrops(code, e, y) {
  var s = null;
  CMDS.forEach(function (c) {
    var v = val(code, c, e, y);
    if (v !== null) s = (s === null ? 0 : s) + v;
  });
  return s;
}
function sumCropsSeries(code, e) {
  var out = [];
  for (var y = META.y0; y <= META.y1; y++) out.push([y, sumCrops(code, e, y)]);
  return out;
}
/* compound annual rate between two values, null when a value is missing or <= 0 */
function cagr(a, b, n) {
  if (a === null || b === null || a <= 0 || b <= 0 || !n) return null;
  return Math.pow(b / a, 1 / n) - 1;
}
/* the largest and smallest single-season change in a series */
function swings(code, com, e) {
  var ys = years(code, com, e), up = null, dn = null;
  ys.forEach(function (y) {
    var pv = val(code, com, e, y - 1);
    if (pv === null) return;
    var d = val(code, com, e, y) - pv;
    if (!up || d > up.d) up = { y: y, d: d, from: pv, to: val(code, com, e, y) };
    if (!dn || d < dn.d) dn = { y: y, d: d, from: pv, to: val(code, com, e, y) };
  });
  return { up: up, dn: dn };
}
/* count of seasons where a series sits below a threshold */
function below(code, com, e, thr) {
  var ys = years(code, com, e), list = [];
  ys.forEach(function (y) { var v = val(code, com, e, y); if (v !== null && v < thr) list.push(y); });
  return list;
}
/* solve f(r) = target for r by bisection, on a bracket the caller supplies.
   Returns null when the target is not reached inside the bracket. */
function solveRate(f, target, lo, hi, steps) {
  var flo = f(lo) - target, fhi = f(hi) - target;
  if (flo === 0) return lo;
  if (fhi === 0) return hi;
  if (flo * fhi > 0) return null;
  var n = steps || 80, a = lo, b = hi;
  for (var i = 0; i < n; i++) {
    var m = (a + b) / 2, fm = f(m) - target;
    if (fm === 0) return m;
    if (flo * fm < 0) { b = m; fhi = fm; } else { a = m; flo = fm; }
  }
  return (a + b) / 2;
}
/* label for the concentration band the HHI falls in */
function hhiBand(v) {
  if (v === null) return "—";
  if (v >= 2500) return t("مركّز جداً", "highly concentrated");
  if (v >= 1500) return t("مركّز بدرجة متوسطة", "moderately concentrated");
  return t("غير مركّز", "unconcentrated");
}
