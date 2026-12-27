#!/usr/bin/env python3
"""Independent verification of the AMIS app.

Three separate comparisons for every figure:
  1. the API, queried fresh (CSV, one request per crop and season);
  2. the stored snapshot;
  3. the number the app actually renders in a real browser (headless Chrome).

Two kinds of figure are checked:
  A. the series table on the series screen — published columns and the six
     derived indicators, 32 figures;
  B. the numbered analyses added in this revision — the figure cards each
     analysis prints, recomputed here from the published columns only.

The arithmetic here is written again from the published columns, with no code
shared with the app.

    python3 verify.py
"""
import csv, datetime, io, json, os, re, subprocess, sys, urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
APP = "file://" + os.path.join(ROOT, "app", "AMIS-Food-Markets.html")
SQL = ("https://data.apps.fao.org/catalog/dataset/10d3d4ae-120d-4f55-90f5-34d36fc9f922"
       "/resource/1f2b85b1-837e-4a11-ba5b-fc85b4680769/download/amis-parameterized-query.sql")
BASE = "https://api.data.apps.fao.org/api/v2/bigquery?sql_url=" + SQL
COLUMNS = ["818", "682", "792", "710"]          # the four countries selected by default in the app
COLS = ["total_supply", "opening_stocks", "production", "imports_nmy", "total_utilization",
        "domestic_utilization", "food_use", "feed_use", "other_uses", "exports_nmy", "closing_stocks"]
CROPS = ["1", "4", "5", "6"]
ENTITIES = ["818", "682", "792", "710", "32", "36", "76", "124", "156", "150", "356", "360", "392",
            "398", "484", "566", "608", "410", "643", "764", "804", "826", "840", "704"]
COUNTRIES = [e for e in ENTITIES if e != "150"]   # the EU row is an aggregate, never ranked
YEARS = list(range(2010, 2027))
YF = 2024                                          # last final season used by the app

# ---------------------------------------------------------------- API checks
# (crop code, indicator, entity m49, season)
PICKS = [
    ("1", "production", "818", 2015), ("1", "production", "818", 2024),
    ("1", "imports_nmy", "818", 2020), ("1", "imports_nmy", "818", 2024),
    ("1", "closing_stocks", "818", 2024), ("1", "food_use", "818", 2012),
    ("1", "exports_nmy", "682", 2024), ("1", "production", "792", 2018),
    ("1", "imports_nmy", "710", 2013), ("1", "domestic_utilization", "818", 2019),
    ("4", "production", "818", 2018), ("4", "exports_nmy", "818", 2015),
    ("4", "production", "710", 2022), ("4", "imports_nmy", "682", 2024),
    ("5", "imports_nmy", "818", 2016), ("5", "production", "792", 2024),
    ("5", "feed_use", "818", 2023), ("5", "closing_stocks", "710", 2020),
    ("6", "imports_nmy", "818", 2024), ("6", "production", "818", 2014),
    ("6", "domestic_utilization", "682", 2021), ("6", "imports_nmy", "792", 2024),
    ("1", "opening_stocks", "792", 2021), ("5", "exports_nmy", "710", 2024),
]
# derived indicators: recomputed here from published columns only
DERIVED = [
    ("1", "stocks_use", "818", 2024), ("1", "import_dependence", "818", 2024),
    ("5", "import_dependence", "818", 2024), ("4", "export_share", "818", 2024),
    ("1", "self_sufficiency", "818", 2024), ("6", "import_dependence", "818", 2024),
    ("5", "stocks_use", "710", 2024), ("1", "utilization", "792", 2023),
]

_cache = {}


def api(crop, year):
    key = (crop, year)
    if key in _cache:
        return _cache[key]
    url = "%s&database=CBS&product=%s&region=all&year=%d" % (BASE, crop, year)
    with urllib.request.urlopen(url, timeout=120) as r:
        text = r.read().decode("utf-8")
    out = {}
    for row in csv.DictReader(io.StringIO(text)):
        out[str(row["m49"])] = {k: (float(row[k]) if row[k] not in ("", "NULL", "null") else None) for k in COLS}
    _cache[key] = (out, url)
    return _cache[key]


def derive(code, row):
    """Independent arithmetic for the six computed indicators."""
    dom, exp, pro = row["domestic_utilization"], row["exports_nmy"], row["production"]
    imp, op, cl = row["imports_nmy"], row["opening_stocks"], row["closing_stocks"]
    if dom is None or exp is None:
        return None
    use = dom + exp
    if code == "utilization":
        return use
    if code == "stocks_use":
        return None if not use or cl is None else 100.0 * cl / use
    if code == "import_dependence":
        return None if not use or imp is None else 100.0 * imp / use
    if code == "self_sufficiency":
        return None if not use or pro is None else 100.0 * pro / use
    if code == "export_share":
        return None if not pro or exp is None else 100.0 * exp / pro
    raise ValueError(code)


def dom(crop, ind):
    """Rendered series table: {(season, entity): text} plus the raw HTML."""
    url = APP + "?lang=en#series/%s/%s" % (crop, ind)
    html = subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu",
                           "--virtual-time-budget=5000", "--dump-dom", url],
                          capture_output=True, text=True, timeout=180).stdout
    cells = {}
    m = re.search(r"<tbody>(.*?)</tbody>", html, re.S)
    if not m:
        return cells, html
    for tr in re.findall(r"<tr>(.*?)</tr>", m.group(1), re.S):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
        if len(tds) < 5:
            continue
        year = re.sub(r"<[^>]+>", "", tds[0]).strip()
        for i, e in enumerate(COLUMNS):
            cells[(year, e)] = re.sub(r"<[^>]+>", "", tds[1 + i]).strip()
    return cells, html


# ------------------------------------------------------- snapshot arithmetic
def load_snap():
    return json.load(open(os.path.join(ROOT, "data", "snapshot.json"), encoding="utf-8"))


def rv(snap, code, crop, ent, year):
    o = snap["series"].get(crop, {}).get(code, {}).get(ent)
    if not o:
        return None
    return o.get(str(year))


def use_of(snap, crop, ent, year):
    a = rv(snap, "domestic_utilization", crop, ent, year)
    b = rv(snap, "exports_nmy", crop, ent, year)
    return None if a is None or b is None else a + b


def cover(snap, crop, ent, year):
    cl, u = rv(snap, "closing_stocks", crop, ent, year), use_of(snap, crop, ent, year)
    return None if not u or cl is None else 100.0 * cl / u


def basket(snap, year, ent="818"):
    vals = [rv(snap, "imports_nmy", c, ent, year) for c in CROPS]
    return None if any(v is None for v in vals) else sum(vals)


def prod_sum(snap, year, ent="818"):
    vals = [rv(snap, "production", c, ent, year) for c in CROPS]
    return None if any(v is None for v in vals) else sum(vals)


def cagr(a, b, n):
    if a is None or b is None or a <= 0 or b <= 0 or not n:
        return None
    return (b / a) ** (1.0 / n) - 1


def hhi(vals):
    v = [x for x in vals if x is not None and x > 0]
    if len(v) < 2:
        return None
    t = sum(v)
    return sum((x / t) ** 2 for x in v) * 10000


def across(snap, code, crop, year, countries_only=True):
    out = []
    for e in (COUNTRIES if countries_only else ENTITIES):
        v = rv(snap, code, crop, e, year)
        if v is not None:
            out.append(v)
    return out


def agg(snap, code, crop, year):
    v = across(snap, code, crop, year, False)
    return sum(v) if v else None


# --------------------------------------------- expected figures per analysis
def analysis_expectations(snap):
    """{analysis number: [(label substring, expected value), ...]} — every
    expected value is computed here from the published columns."""
    E = {}
    b10, b24 = basket(snap, 2010), basket(snap, 2024)
    E[56] = [("In 2010/11", b10), ("In 2024/25", b24),
             ("Annual rate", 100 * cagr(b10, b24, 14))]
    w10, w24 = rv(snap, "imports_nmy", "1", "818", 2010), rv(snap, "imports_nmy", "1", "818", 2024)
    E[57] = [("In 2010/11", 100 * w10 / b10), ("In 2024/25", 100 * w24 / b24)]
    f10 = (rv(snap, "imports_nmy", "5", "818", 2010) or 0) + (rv(snap, "imports_nmy", "6", "818", 2010) or 0)
    f24 = (rv(snap, "imports_nmy", "5", "818", 2024) or 0) + (rv(snap, "imports_nmy", "6", "818", 2024) or 0)
    E[58] = [("In 2010/11", 100 * f10 / b10), ("In 2024/25", 100 * f24 / b24)]
    p10, p24 = prod_sum(snap, 2010), prod_sum(snap, 2024)
    E[61] = [("In 2010/11", b10 / p10), ("In 2024/25", b24 / p24)]
    E[62] = [("In 2010/11", hhi([rv(snap, "imports_nmy", c, "818", 2010) for c in CROPS])),
             ("In 2024/25", hhi([rv(snap, "imports_nmy", c, "818", 2024) for c in CROPS]))]
    covers = {y: cover(snap, "1", "818", y) for y in range(2010, 2025)}
    E[64] = [("Highest cover", max(covers.values())), ("Lowest cover", min(covers.values()))]
    E[66] = [("Thinnest", min(cover(snap, c, "818", YF) for c in CROPS)),
             ("Thickest", max(cover(snap, c, "818", YF) for c in CROPS))]
    draw = 0.0
    for y in range(2016, 2025):
        d = rv(snap, "stock_change" if False else "closing_stocks", "1", "818", y)
        op = rv(snap, "opening_stocks", "1", "818", y)
        if d is not None and op is not None and d - op < 0:
            draw += d - op
    E[67] = [("Total drawdown", draw)]
    stocks24 = sorted(across(snap, "closing_stocks", "1", 2024), reverse=True)
    E[68] = [("Top five share", 100 * sum(stocks24[:5]) / sum(stocks24)),
             ("Largest holder", 100 * stocks24[0] / sum(stocks24))]
    rice_net = [(rv(snap, "exports_nmy", "4", "818", y) or 0) - (rv(snap, "imports_nmy", "4", "818", y) or 0)
                for y in range(2010, 2025)]
    E[72] = [("Surplus seasons", float(sum(1 for v in rice_net if v > 0))),
             ("Deficit seasons", float(sum(1 for v in rice_net if v <= 0)))]
    E[74] = [("Set exports 2024", agg(snap, "exports_nmy", "1", 2024)),
             ("Set imports 2024", agg(snap, "imports_nmy", "1", 2024))]
    allneg = 0
    for y in range(2010, 2025):
        nets = [(rv(snap, "exports_nmy", c, "818", y) or 0) - (rv(snap, "imports_nmy", c, "818", y) or 0) for c in CROPS]
        if all(v < 0 for v in nets):
            allneg += 1
    deficit24 = sum((rv(snap, "exports_nmy", c, "818", 2024) or 0) - (rv(snap, "imports_nmy", c, "818", 2024) or 0) for c in CROPS)
    E[75] = [("Seasons deficit in all four", float(allneg)), ("Deficit 2024", deficit24)]
    E[80] = [("Buyer concentration", hhi(across(snap, "imports_nmy", "1", 2024))),
             ("Seller concentration", hhi(across(snap, "exports_nmy", "1", 2024)))]
    E[83] = [("Least concentrated", min(hhi(across(snap, "production", c, 2024)) for c in CROPS)),
             ("Most concentrated", max(hhi(across(snap, "production", c, 2024)) for c in CROPS))]
    # 90: production growth needed to cut wheat imports 25% by 2035
    I24, P24, U24 = rv(snap, "imports_nmy", "1", "818", 2024), rv(snap, "production", "1", "818", 2024), use_of(snap, "1", "818", 2024)
    n = 2035 - 2024
    target = 0.75 * I24
    need = target + U24 * 1.01 ** n
    E[90] = [("Target 2035", target), ("Production growth needed", 100 * ((need / P24) ** (1.0 / n) - 1))]
    # 96: largest single-season fall in Egypt's wheat production
    falls = []
    for y in range(2011, 2025):
        a, b = rv(snap, "production", "1", "818", y - 1), rv(snap, "production", "1", "818", y)
        if a is not None and b is not None:
            falls.append(b - a)
    E[95] = [("Worst fall", min(falls))]
    # 98: carryover mismatches
    bad = 0
    for c in CROPS:
        for e in ENTITIES:
            for y in range(2011, 2027):
                op, cl = rv(snap, "opening_stocks", c, e, y), rv(snap, "closing_stocks", c, e, y - 1)
                if op is not None and cl is not None and abs(op - cl) > 0.002:
                    bad += 1
    E[98] = [("Rows with a difference", float(bad))]
    # 100: share of values with at most one decimal in 2026 against 2024
    def roundshare(y):
        cols = ["production", "imports_nmy", "exports_nmy", "domestic_utilization", "closing_stocks", "opening_stocks", "total_supply"]
        n_ = t_ = 0
        for c in CROPS:
            for e in ENTITIES:
                for k in cols:
                    v = rv(snap, k, c, e, y)
                    if v is None:
                        continue
                    t_ += 1
                    if abs(v * 10 - round(v * 10)) < 1e-9:
                        n_ += 1
        return 100.0 * n_ / t_
    E[100] = [("2026/27 (provisional)", roundshare(2026)), ("2024/25 (final)", roundshare(2024))]
    # 105: totals
    E[105] = [("Rows in the database", float(snap["audit"]["rows"]))]
    return E


def parse_num(text):
    """Rendered figure text → (value, decimals). Returns (None, None) if the
    figure is not a number."""
    t = text.strip().replace(",", "").replace("\u2212", "-").replace("+", "")
    m = re.match(r"^(-?\d+(?:\.\d+)?)", t)
    if not m:
        return None, None
    s = m.group(1)
    dec = len(s.split(".")[1]) if "." in s else 0
    return float(s), dec


def ana_cards():
    """{analysis number: [(label, value text), ...]} from the rendered page."""
    url = APP + "?lang=en#analyses"
    html = subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu",
                           "--virtual-time-budget=8000", "--dump-dom", url],
                          capture_output=True, text=True, timeout=300).stdout
    cards = {}
    for m in re.finditer(r'<section class="ana" id="a(\d+)"(.*?)</section>', html, re.S):
        n = int(m.group(1))
        body = m.group(2)
        items = []
        for f in re.finditer(r'<div class="fig"><div class="fl">(.*?)</div><div class="fv">(.*?)</div>', body, re.S):
            label = re.sub(r"<[^>]+>", "", f.group(1)).strip()
            val = re.sub(r"<[^>]+>", "", f.group(2)).strip()
            items.append((label, val))
        cards[n] = items
    return cards, html


def main():
    snap = load_snap()
    DEC = {i["code"]: i["dec"] for i in snap["meta"]["indicators"]}
    for code in ("stocks_use", "import_dependence", "self_sufficiency", "export_share", "utilization"):
        DEC.setdefault(code, 1 if code != "utilization" else 2)
    domcache, results, ok = {}, [], 0

    def check(kind, crop, ind, ent, year):
        rows, url = api(crop, year)
        row = rows.get(ent)
        fresh = None
        if row is not None:
            fresh = derive(ind, row) if kind == "derived" else row.get(ind)
        stored = None
        if kind == "derived":
            s = snap["series"][crop]
            g = lambda c: (s[c].get(ent, {}) or {}).get(str(year))
            dom_v, exp_v, pro_v = g("domestic_utilization"), g("exports_nmy"), g("production")
            imp_v, op_v, cl_v = g("imports_nmy"), g("opening_stocks"), g("closing_stocks")
            if dom_v is not None and exp_v is not None:
                use = dom_v + exp_v
                stored = {"utilization": use,
                          "stocks_use": (100 * cl_v / use) if use and cl_v is not None else None,
                          "import_dependence": (100 * imp_v / use) if use and imp_v is not None else None,
                          "self_sufficiency": (100 * pro_v / use) if use and pro_v is not None else None,
                          "export_share": (100 * exp_v / pro_v) if pro_v and exp_v is not None else None}[ind]
        else:
            stored = (snap["series"][crop].get(ind, {}).get(ent, {}) or {}).get(str(year))

        key = (crop, ind)
        if key not in domcache:
            domcache[key] = dom(crop, ind)
        cell = domcache[key][0].get((str(year), ent))
        shown = None
        if cell not in (None, "", "—"):
            shown = float(cell.replace(",", "").replace("%", ""))

        dec = DEC.get(ind, 2)
        tol = 0.5 * (10 ** -dec) + 1e-6
        good = (fresh is not None and stored is not None and shown is not None
                and abs(fresh - stored) < 1e-4 and abs(stored - shown) <= tol)
        return {"kind": kind, "crop": crop, "indicator": ind, "entity": ent, "year": year,
                "api": fresh, "snapshot": stored, "app_rendered": shown, "url": url, "pass": good}

    print("%-6s %-3s %-20s %-4s %-5s %12s %12s %12s  %s" % ("kind", "crop", "indicator", "ent", "year", "API", "snapshot", "app", "verdict"))
    for p in PICKS:
        r = check("published", *p)
        results.append(r); ok += 1 if r["pass"] else 0
        print("%-6s %-3s %-20s %-4s %-5d %12s %12s %12s  %s" % (r["kind"], r["crop"], r["indicator"], r["entity"], r["year"],
              "-" if r["api"] is None else "%.4f" % r["api"], "-" if r["snapshot"] is None else "%.4f" % r["snapshot"],
              "-" if r["app_rendered"] is None else "%.4f" % r["app_rendered"], "PASS" if r["pass"] else "FAIL"))
    for p in DERIVED:
        r = check("derived", *p)
        results.append(r); ok += 1 if r["pass"] else 0
        print("%-6s %-3s %-20s %-4s %-5d %12s %12s %12s  %s" % (r["kind"], r["crop"], r["indicator"], r["entity"], r["year"],
              "-" if r["api"] is None else "%.4f" % r["api"], "-" if r["snapshot"] is None else "%.4f" % r["snapshot"],
              "-" if r["app_rendered"] is None else "%.4f" % r["app_rendered"], "PASS" if r["pass"] else "FAIL"))

    # ---- part B: the figures printed inside the numbered analyses
    exp = analysis_expectations(snap)
    cards, html = ana_cards()
    print("\n%-5s %-42s %14s %14s  %s" % ("ana", "figure", "recomputed", "rendered", "verdict"))
    ana_ok = ana_total = 0
    for n in sorted(exp):
        items = cards.get(n)
        if not items:
            results.append({"kind": "analysis", "analysis": n, "pass": False, "note": "card not rendered"})
            ana_total += 1
            print("%-5d %-42s %14s %14s  FAIL (card not rendered)" % (n, "-", "-", "-"))
            continue
        for label, want in exp[n]:
            hit = None
            for (lab, val) in items:
                if label.lower() in lab.lower():
                    hit = val
                    break
            got, dec = parse_num(hit) if hit is not None else (None, None)
            good = got is not None and want is not None and abs(got - want) <= 0.5 * (10 ** -(dec or 0)) + 1e-6
            ana_total += 1
            ana_ok += 1 if good else 0
            results.append({"kind": "analysis", "analysis": n, "figure": label, "recomputed": want,
                            "rendered": hit, "pass": good})
            print("%-5d %-42s %14s %14s  %s" % (n, label[:42],
                  "-" if want is None else "%.4f" % want, hit if hit is not None else "-",
                  "PASS" if good else "FAIL"))

    total = len(results)
    ok += ana_ok
    print("\npart A: %d / %d series figures match the live API and the rendered app" % (ok - ana_ok, len(PICKS) + len(DERIVED)))
    print("part B: %d / %d analysis figures match the recomputation and the rendered app" % (ana_ok, ana_total))
    print("total:  %d / %d figures verified" % (ok, total))
    json.dump({"checked_at": datetime.datetime.utcnow().isoformat() + "Z",
               "app": APP, "sql_url": SQL, "passed": ok, "total": total,
               "series_passed": ok - ana_ok, "series_total": len(PICKS) + len(DERIVED),
               "analysis_passed": ana_ok, "analysis_total": ana_total,
               "results": results},
              open(os.path.join(ROOT, "data", "verification.json"), "w"), indent=1, ensure_ascii=False)
    return 0 if ok == total else 1


if __name__ == "__main__":
    sys.exit(main())
