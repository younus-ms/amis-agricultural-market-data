#!/usr/bin/env python3
"""Build the offline snapshot from the FAO catalog's AMIS database (smart-csv API).

One request per (commodity, marketing year); region=all returns every AMIS
reporting entity at once. The SQL the API runs is the catalog's own
parameterised query, quoted in meta below.

    python3 build_snapshot.py            # fetch from the API
    python3 build_snapshot.py --cached   # reuse a previous raw pull
"""
import json, os, subprocess, sys, datetime, collections

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "amis_raw.json")
OUT = os.path.join(HERE, "snapshot.json")

SQL = ("https://data.apps.fao.org/catalog/dataset/10d3d4ae-120d-4f55-90f5-34d36fc9f922"
       "/resource/1f2b85b1-837e-4a11-ba5b-fc85b4680769/download/amis-parameterized-query.sql")
BASE = "https://api.data.apps.fao.org/api/v2/bigquery?sql_url=" + SQL

COMMODITIES = [(1, "القمح", "Wheat"), (4, "الأرز", "Rice"), (5, "الذرة", "Maize"), (6, "فول الصويا", "Soybean")]
YEARS = list(range(2010, 2027))

# published columns kept (total_utilization is excluded: see audit below)
INDICATORS = [
    ("production", "الإنتاج", "Production", 2),
    ("imports_nmy", "الواردات (سنة تسويقية وطنية)", "Imports (NMY)", 2),
    ("exports_nmy", "الصادرات (سنة تسويقية وطنية)", "Exports (NMY)", 2),
    ("domestic_utilization", "الاستخدام المحلي", "Domestic utilization", 2),
    ("food_use", "الاستخدام الغذائي", "Food use", 2),
    ("feed_use", "استخدام الأعلاف", "Feed use", 2),
    ("other_uses", "استخدامات أخرى", "Other uses", 2),
    ("opening_stocks", "المخزون الافتتاحي", "Opening stocks", 2),
    ("closing_stocks", "المخزون الختامي", "Closing stocks", 2),
    ("total_supply", "إجمالي المعروض", "Total supply", 2),
]
COLS = [c for c, _, _, _ in INDICATORS]
RAWCOLS = ["total_supply", "opening_stocks", "production", "imports_nmy", "total_utilization",
           "domestic_utilization", "food_use", "feed_use", "other_uses", "exports_nmy", "closing_stocks"]

ENT_AR = {
    818: "مصر", 682: "السعودية", 792: "تركيا", 710: "جنوب أفريقيا",
    32: "الأرجنتين", 36: "أستراليا", 76: "البرازيل", 124: "كندا", 150: "الاتحاد الأوروبي",
    156: "الصين (البر الرئيسي)", 356: "الهند", 360: "إندونيسيا", 392: "اليابان",
    398: "كازاخستان", 410: "كوريا الجنوبية", 484: "المكسيك", 566: "نيجيريا",
    608: "الفلبين", 643: "روسيا", 704: "فيتنام", 764: "تايلاند", 804: "أوكرانيا",
    826: "المملكة المتحدة", 840: "الولايات المتحدة",
}
AGGREGATE = {150}          # the European Union row is an aggregate, not a country
FIRST = [818, 682, 792, 710]   # Egypt first, then the requested peer countries


def fetch_all():
    jobs = [(p, y) for p, _, _ in COMMODITIES for y in YEARS]
    rows, counts = [], {}
    for i in range(0, len(jobs), 5):
        chunk = jobs[i:i + 5]
        cmd = ["tools", "web_fetch", "--json"]
        for p, y in chunk:
            cmd += ["--url", BASE + "&database=CBS&product=%d&region=all&year=%d" % (p, y)]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
        if res.returncode != 0:
            raise RuntimeError("web_fetch failed: " + res.stderr[:400])
        for (p, y), item in zip(chunk, json.loads(res.stdout)):
            if item.get("error"):
                raise RuntimeError("API error %d %d: %s" % (p, y, item["error"]))
            got = 0
            for line in (item.get("text") or "").split("\n"):
                if not line.startswith("| CBS"):
                    continue
                c = [x.strip() for x in line.split("|")]
                rec = {"m49": int(c[3]), "country": c[4], "product": int(c[5]), "commodity": c[6],
                       "year": int(c[8]), "season": c[9], "units": c[10]}
                for k, col in enumerate(RAWCOLS):
                    v = c[11 + k]
                    rec[col] = None if v in ("", "null", "NULL", "NaN") else float(v)
                rows.append(rec)
                got += 1
            counts["%d-%d" % (p, y)] = got
        print("fetched %d/%d" % (min(i + 5, len(jobs)), len(jobs)), flush=True)
    json.dump({"rows": rows, "counts": counts}, open(RAW, "w"), ensure_ascii=False)
    return rows, counts


def main():
    if "--cached" in sys.argv and os.path.exists(RAW):
        d = json.load(open(RAW))
        rows, counts = d["rows"], d.get("counts", {})
        print("reused cached pull:", len(rows), "rows")
    else:
        rows, counts = fetch_all()

    # ---------- audit 1: the identity behind the balance sheet ----------
    ident_supply_bad, ident_close_bad, split_bad, tu_diff = [], [], [], []
    for r in rows:
        s = (r["opening_stocks"] or 0) + (r["production"] or 0) + (r["imports_nmy"] or 0)
        if abs(s - (r["total_supply"] or 0)) > 0.002:
            ident_supply_bad.append([r["country"], r["commodity"], r["year"], round(s, 6), r["total_supply"]])
        u = (r["domestic_utilization"] or 0) + (r["exports_nmy"] or 0)
        if abs((r["total_supply"] or 0) - u - (r["closing_stocks"] or 0)) > 0.002:
            ident_close_bad.append([r["country"], r["commodity"], r["year"],
                                    round((r["total_supply"] or 0) - u, 6), r["closing_stocks"]])
        if r["food_use"] is not None:
            d3 = (r["food_use"] or 0) + (r["feed_use"] or 0) + (r["other_uses"] or 0)
            if abs(d3 - (r["domestic_utilization"] or 0)) > 0.002:
                split_bad.append([r["country"], r["commodity"], r["year"], round(d3, 6), r["domestic_utilization"]])
        if abs((r["total_utilization"] or 0) - (r["total_supply"] or 0)) > 1e-9:
            tu_diff.append([r["country"], r["commodity"], r["year"], r["total_supply"], r["total_utilization"]])

    # ---------- audit 2: all-zero rows (placeholders, not measurements) ----------
    by_key = collections.defaultdict(dict)
    for r in rows:
        by_key[(r["m49"], r["product"])][r["year"]] = r
    placeholders = []
    for (m, p), yy in by_key.items():
        for y, r in yy.items():
            if (r["total_supply"] or 0) == 0 and all((r[c] or 0) == 0 for c in RAWCOLS if c != "total_utilization"):
                positive_elsewhere = any((o["total_supply"] or 0) > 0 for oy, o in yy.items() if oy != y)
                placeholders.append({"m49": m, "country": r["country"], "commodity": r["commodity"],
                                     "year": y, "positive_elsewhere": positive_elsewhere})

    # ---------- audit 3: a zero stock between two positive years ----------
    suspect = []
    for (m, p), yy in by_key.items():
        ys = sorted(yy)
        for i in range(1, len(ys) - 1):
            for col in ("opening_stocks", "closing_stocks"):
                a, b, c = yy[ys[i - 1]][col], yy[ys[i]][col], yy[ys[i + 1]][col]
                if a and c and a > 0.01 and c > 0.01 and b == 0:
                    suspect.append({"m49": m, "country": yy[ys[i]]["country"], "commodity": yy[ys[i]]["commodity"],
                                    "indicator": col, "year": ys[i], "prev": a, "next": c})

    # ---------- build series (placeholders become gaps) ----------
    ph = {(x["m49"], x["commodity"], x["year"]) for x in placeholders if x["positive_elsewhere"]}
    series = {}
    for p, _, _ in COMMODITIES:
        series[str(p)] = {c: {} for c in COLS}
    seasons = {}
    for r in rows:
        if (r["m49"], r["commodity"], r["year"]) in ph:
            continue
        for c in COLS:
            v = r[c]
            if v is None:
                continue
            series[str(r["product"])][c].setdefault(str(r["m49"]), {})[str(r["year"])] = round(v, 6)
        seasons.setdefault(str(r["product"]), {})[str(r["year"])] = r["season"]

    ents = sorted({(r["m49"], r["country"]) for r in rows}, key=lambda x: (0 if x[0] in FIRST else 1,
                                                                          FIRST.index(x[0]) if x[0] in FIRST else 0,
                                                                          x[1]))
    entities = [{"m49": m, "ar": ENT_AR.get(m, en), "en": en, "agg": m in AGGREGATE} for m, en in ents]

    snap = {
        "meta": {
            "app": "AMIS food markets", "app_ar": "أسواق الغذاء والحبوب", "app_en": "AMIS food and feed markets",
            "publisher_ar": "منظمة الأغذية والزراعة للأمم المتحدة (الفاو) — قاعدة بيانات نظام معلومات الأسواق الزراعية (AMIS)",
            "publisher_en": "Food and Agriculture Organization of the United Nations (FAO) — Agricultural Market Information System (AMIS) database",
            "portal": "https://data.apps.fao.org/catalog/dataset/amis-database",
            "amis_site": "https://www.amis-outlook.org/",
            "api": BASE, "sql_url": SQL,
            "request_pattern": BASE + "&database=CBS&product={product}&region=all&year={year}",
            "licence": "CC BY 4.0", "licence_url": "https://creativecommons.org/licenses/by/4.0/",
            "dataset_modified": "2025-11-13T14:10:53Z",
            "retrieved_utc": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
            "commodities": [{"code": c, "ar": a, "en": e} for c, a, e in COMMODITIES],
            "entities": entities,
            "indicators": [{"code": c, "ar": a, "en": e, "dec": d, "unit_ar": "مليون طن", "unit_en": "million tonnes"}
                           for c, a, e, d in INDICATORS],
            "years": YEARS, "y0": min(YEARS), "y1": max(YEARS),
            "seasons": seasons,
        },
        "series": series,
        "audit": {
            "rows": len(rows),
            "identity_supply": {"checked": len(rows), "violations": ident_supply_bad},
            "identity_closing": {"checked": len(rows), "violations": ident_close_bad},
            "identity_domestic_split": {"checked": len(rows) - sum(1 for r in rows if r["food_use"] is None),
                                        "violations": split_bad},
            "total_utilization_equals_supply": {"n": len(rows) - len(tu_diff), "of": len(rows), "differences": tu_diff},
            "placeholders": placeholders,
            "placeholder_keys": sorted("%s|%s|%d" % (x["country"], x["commodity"], x["year"]) for x in placeholders),
            "suspect_zeros": suspect,
            "nulls": {c: sum(1 for r in rows if r[c] is None) for c in RAWCOLS},
            "counts": counts,
        },
    }
    json.dump(snap, open(OUT, "w"), ensure_ascii=False, separators=(",", ":"))
    print("rows", len(rows), "entities", len(entities), "bytes", os.path.getsize(OUT))
    print("identity_supply violations", len(ident_supply_bad))
    print("identity_closing violations", len(ident_close_bad))
    print("domestic split violations", len(split_bad))
    print("total_utilization == total_supply in %d of %d rows" % (len(rows) - len(tu_diff), len(rows)))
    print("all-zero placeholder rows", len(placeholders), "treated as gaps", len(ph))
    print("suspect stock zeros", len(suspect))


if __name__ == "__main__":
    main()
