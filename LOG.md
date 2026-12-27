# Project log — AMIS food and feed markets (Open Data, one source of the hundred)

**Date:** 26 December 2026
**Requested by:** Mohamed, via Instinct — one full bilingual analysis-and-simulation app per source, in the «Open Data» Drive folder, matching the WHO pilot's shape.
**Delivered:** `AMIS-Food-Markets.html` + source zip + README (AR/EN) + this log + CODE-GUIDE, in its own folder inside «Open Data».

## 1. Source check (before building)
- `https://data.apps.fao.org/catalog/dataset/amis-database` answered on 26 Dec 2026. The catalog (CKAN) metadata gives licence **CC BY 4.0**, dataset last modified **2025-11-13**, and four resources: a `smart-csv` resource, a TerriaJS config, the parameterised SQL, and a schema.
- The smart-csv resource is a BigQuery proxy: `https://api.data.apps.fao.org/api/v2/bigquery?sql_url=<catalog sql>` with parameters `database`, `product`, `region`, `year`. It returns **CSV**.
- The published SQL is `SELECT * FROM fao-maps.fao_amis.vw_amis_data WHERE database_code=@database AND product_code=@product AND (@region='all' OR m49=@region) AND year=@year`. The app runs exactly this query; it did not write its own.
- Coverage probed season by season: 2009 and earlier return no rows, 2010–2026 return rows, 2027 returns none. Products 1 (wheat), 4 (rice), 5 (maize), 6 (soybean) exist; 2, 3, 9, 10 do not; 7 (coarse grains) and 8 (total cereals) are aggregates and were **excluded** to avoid double counting.
- Egypt is covered (m49 818) in all four crops for every season. Morocco and Jordan are **not** AMIS participants and have no rows — recorded as an absence, not a gap, and pointed at the FAOSTAT project in the same folder.
- Fallback was not needed: the API answered every request.

## 2. Data pulled
- 4 crops × 17 seasons = **68 requests**, `region=all` so every entity came back in one call. 1,605 rows, 24 entities (23 countries + the European Union as one aggregate).
- Snapshot: 215 KB, `data/snapshot.json`, embedded in the app.

## 3. Data errors caught before delivery (the reason the checks exist)
1. **`total_utilization` is a duplicate of `total_supply`.** It equals total supply exactly in **1,592 of 1,605** rows (the 13 exceptions differ in the third decimal or less). It is not a utilization figure. Used as utilization, `closing_stocks` would have come out as zero in every row, and every stock, stock-cover and drawdown analysis would have been wrong. **Fix:** the app never reads that column; it computes utilization as `domestic_utilization + exports_nmy`, and says so on the sources screen and in the indicator's explanation.
2. **15 all-zero rows.** United Kingdom 2019/20 in wheat, rice and maize; United Kingdom in soybean 2010–2019; Saudi Arabia in soybean 2010–2011. Every column zero. The same series carries positive values in the neighbouring seasons — UK wheat production in the adjacent seasons is 9.7–15.5 Mt — so a zero is impossible as a measurement. **Fix:** classified as empty rows, stored as gaps, and named on the sources screen (analysis 49).
3. **Two suspect zeros in the stock columns.** Republic of Korea, soybean: closing stock 0.000 in 2021 between 0.030 and 0.015, and opening stock 0.000 in 2022. A stock of exactly zero between two positive numbers is not credible. **Fix:** treated as gaps for the stock columns. Zeros in imports and exports were **kept as published**, because a year without trade is genuinely possible — the rule is stated in the app.
4. **9 rows where closing stock does not match the balance** (supply − domestic use − exports), mostly the European Union, largest 2.4 Mt in EU wheat 2020/21. **Decision:** use the published stock as it is, name the rows, correct nothing.

## 4. What the audit found that holds
- `total_supply = opening_stocks + production + imports_nmy` in **all 1,605 rows**.
- `domestic_utilization = food_use + feed_use + other_uses` in **all 1,197 rows where the split is published** (soybean has no split in 408 rows — a structural gap, not a zero).
- No negative values anywhere. No duplicate entity-crop-season keys.

## 5. Build
- Single self-contained HTML (~600 KB): shell + engine + 55 analyses + snapshot embedded as JSON. No libraries, no fonts, no network at run time.
- Same visual language as the WHO pilot in the same folder (same CSS system, same card/analysis/explanation patterns), with a crop selector added because this source has a fourth dimension.
- Bilingual AR/EN with a configurable default language (localStorage) and full RTL.
- Six screens: overview, series, comparison, simulation, 55 numbered analyses, sources and method.
- Plain explanations on every screen, chart, table, control, indicator and analysis (what it measures, everyday analogy, where the numbers come from, why it matters), in both languages.
- Line charts start at zero, because a truncated axis exaggerates change; bars also start at zero.
- Provisional seasons: the source has no status column, so the app treats the last two seasons as provisional, badges them, and uses the last final season for statements about what happened.

## 6. Checks performed
1. **Self-test in headless Chrome (`?selftest=1`):** 0 JS errors; 6 screens × 2 languages; 55 analyses rendered; 55 explanation blocks per language; 5 charts; 36 tables; 158 control actions exercised.
2. **Independent figure check (`verify.py`):** 32 figures — 24 published and 8 computed — each pulled fresh from the API (one request per crop and season), compared with the stored snapshot and with the number the app renders in a real browser. **32/32 match** (`data/verification.json`).
3. **Visual check:** 12 screenshots (6 screens × AR/EN) inspected. Fixed after inspection: the overview headline used the provisional 2026/27 season and produced a degenerate sentence ("imports 0.00 Mt larger than its own harvest") — now the headline carries a provisional badge, the sentences use the last final season, and the provisional season gets its own sentence; a hard-coded "more than half" claim that read 47.3% on the provisional season — now conditional on the computed value; inconsistent axis decimals (11 / 9.0) — now one decimal rule per chart; line charts with a truncated axis — now start at zero.
4. **Comparison basis fixed after inspection:** the country-comparison screen was ranking every country on its 2026/27 forecast, so the whole comparison rested on provisional estimates. Every analysis and comparison now defaults to the **last final season** (2024/25); the provisional seasons stay visible on the overview card (badged) and in the series screen, and `latestAny()` still reaches them when an analysis needs the published latest.
5. **Text check:** every figure in every analysis is computed at render time from the snapshot, and conclusions interpolate those computed values, so no conclusion can drift from the data. No causal claim is made anywhere.

## 7. Known limits (stated in the app too)
- The database is a **quantity balance**: no prices, no sub-national detail, no shipment origin or buyer.
- The set is **not the world**: AMIS participants cover roughly 80–90% of production and trade in these four crops, and every total is labelled “the AMIS set”.
- The **European Union is an aggregate**, not a country; it is shown in series marked as an aggregate and never ranked with countries.
- **Soybean has no food/feed/other split** (408 rows), so that chart stops for soybean.
- The **last two seasons are provisional**; AMIS publishes estimates and forecasts for the current and coming season and the database carries no status flag.
- **17 seasons only**; a correlation over 17 points swings easily, and the app says so next to each one.
- **Morocco and Jordan are absent** because they are not AMIS participants.

## 8. Files
`AMIS-Food-Markets.html`, `README.md`, `LOG.md`, `CODE-GUIDE.md`, `shots/` (12 PNG), `build/` (shell, app.js, ana/*.js, build.py), `build_snapshot.py`, `data/snapshot.json`, `data/verification.json`, `verify.py`, and the source zip.

## 9. Next
- Mohamed to open the file and say whether this is the shape he wants for the remaining sources.
- Same treatment for the next source in the hundred, one folder each inside «Open Data».

## 10. Revision — upgraded to 105 analyses and seven simulations (26 December 2026)

**Why:** the standard for the whole Open Data set rose after delivery. This revision raises this project to it rather than building anything new.

**Analyses: 55 → 105, in 12 sections.** The 55 delivered ones are unchanged. Six new sections were added, each analysis with its computed figures, its formula with the real numbers substituted, its assumption and a conclusion drawn from the data:
- **Egypt's import basket (56–63)** — the four crops added into one tonnage (only in this section, and said so): 17.69 → 26.81 Mt, wheat's share 57.3% → 47.5% with the first season below half in 2019/20, feed's share 42.4% → 52.0%, 1.03 → 1.30 imported tonnes per tonne grown, basket HHI 4,452 → 3,758.
- **Stocks and cover (64–71)** — wheat cover 30.8% (2011/12) → 5.0% (2024/25), six weeks; eight of nine seasons drawing stock down for 5.2 Mt net; China holds 55% of the set's wheat stocks; stock concentration 1,715 → 3,491 against production 1,490 → 1,405; Egypt holds 0.44% of the set's wheat stocks and grows 1.36% of its wheat; maize cover never above 9.8% in 17 seasons.
- **Trade structure (72–79)** — rice flipped from net exporter to net importer in 2018/19 and stayed; wheat exports rose to 12.9% of wheat imports; the set exports 1.97× what it imports; Egypt has run a deficit in all four crops in 9 seasons; only two countries flipped their wheat position 2010→2024; Egypt's share of set wheat imports fell 15.9% → 13.0% while its tonnage rose; rice exports come from six countries (HHI 3,160).
- **Market concentration (80–89)** — buyers HHI 756 against sellers 1,535; the top five sellers' share 85.0% → 80.0%; maize buyers spreading 1,951 → 1,368; soybean the most concentrated crop on both sides (imports 5,458); Egypt the largest wheat buyer in the set and 16th in rice; import-share to production-share multiplier 9.6×.
- **Arithmetic stress tests (90–97)** — every one prints the formula with the numbers and runs the reverse: growth needed to cut wheat imports 25% by 2035, maize imports in 2035, the basket in 2035, self-sufficiency and the year it reaches 50%, rebuilding cover to 20%, the worst historical fall applied to the latest season, imports per day, and the growth that holds imports flat.
- **Further data checks (98–105)** — the stock chain is broken in six rows, all the European Union, largest 2.44 Mt (EU wheat 2020/21), and the same 2.44 Mt shows in the supply identity of the same row; the 2026/27 estimate carries one-decimal-or-fewer values in 33.8% of its cells against 18.2% in 2024/25; soybean has no use split in any of its 408 rows; Egypt's 2026/27 estimate has production 11.0 and imports 11.0 exactly; column coverage by crop; the roundest reporters; and a closing list of what the data cannot answer.

**Simulations: one → seven**, each with its own controls, its formula with numbers, measured and projected kept apart in the chart and in the table, and a reverse calculation where a target makes sense: constant-rate growth, imports as the use–production gap, stock cover, self-sufficiency, imports stopped (stock run-out in months), the four-crop basket with a cap, and when imports meet production.

**Checks after the upgrade**
1. **Self-test** (`?selftest=1`): every screen, all seven simulations, all 105 analyses card by card (copy link, explanation, TOC link), and every select, field and button — 438 control actions, 1,102 steps, both languages, **0 JS errors**. All 105 analyses carry a formula, a conclusion and figure cards (105/105).
2. **Independent figures** (`verify.py`): 32 series figures re-queried from the API and compared with the snapshot and the rendered page, plus **35 figures from the new analyses** recomputed from the published columns and compared with what the page prints: **67/67 match**.
3. **Screenshots**: 12 new (6 screens × AR/EN), with the analyses shot on the new sections and the simulation shot on the new stock-cover simulation. Inspection fixed two things: the axis printed a negative zero (−0.0) when every value was zero, and the stock-cover projection needed its base stated — it starts at the last final season, and the two provisional seasons shown on the measured line are not its base.
4. **Deep links**: `#a64` and `#simulate/cover` now open a single analysis and a single simulation, which the checks use.

**Files:** the app and the source zip were replaced in the same Drive folder with the same filenames; `shots/` was replaced with the 12 new screenshots; README, LOG and CODE-GUIDE updated. Nothing outside the folder was touched.
