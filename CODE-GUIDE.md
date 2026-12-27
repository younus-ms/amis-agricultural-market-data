# CODE-GUIDE — how the AMIS app is built, part by part

The app is one HTML file assembled from four pieces: a shell (markup and CSS), an
engine (`build/app.js`), the analyses (`build/ana/*.js`), and the data snapshot
(`data/snapshot.json`). `build/build.py` glues them together. Nothing is fetched
at run time and no library is loaded.

```
build_snapshot.py  ──►  data/snapshot.json  ─┐
build/shell.html   ──────────────────────────┼──► build/build.py ──► app/AMIS-Food-Markets.html
build/app.js  +  build/ana/*.js  ────────────┘
```

## 1. `build_snapshot.py` — getting the data

- `COMMODITIES` = wheat 1, rice 4, maize 5, soybean 6. `YEARS` = 2010…2026.
- `fetch_all()` loops over (crop, season), five requests at a time, calling the
  catalog's own SQL through `https://api.data.apps.fao.org/api/v2/bigquery`.
  Every request uses `region=all`, so one call returns every entity.
- Rows are parsed into `{m49, country, product, commodity, year, season, units,
  <11 published columns>}`.
- Three audits run on the raw rows before anything is stored:
  `identity_supply`, `identity_closing`, `identity_domestic_split`, plus the
  `total_utilization` comparison, the all-zero placeholder scan and the suspect
  stock-zero scan. Their results go into `snapshot.audit` and are shown in the
  app's sources screen, so a reader can see what was checked rather than trust a claim.
- Series are stored as `series[crop][column][m49][season] = value`. A missing
  value is simply **absent** — there is no null and no zero stand-in, which is
  what makes gaps stay gaps all the way to the chart.
- All-zero rows whose series is positive elsewhere are dropped from the series
  (they become gaps) and recorded in `audit.placeholders`.

## 2. `build/shell.html` — the page around the app

Markup and CSS only: a sticky header with the language switch and the default
language selector, the tab bar, the position bar used on the analyses screen, the
view container, the footer, a toast, and two placeholders — `/*__DATA__*/` inside
a `<script type="application/json">` tag and `/*__APPJS__*/` inside a `<script>`.

The CSS defines the type and spacing scales, the card/table/chart styles, the
collapsed `<details class="explain">` look, the analysis card layout, the analysis
index, and the responsive rules. Arabic uses `dir="rtl"` on `<html>` and logical
properties (`margin-inline-start`, `inset-inline-end`) so one stylesheet serves
both directions.

## 3. `build/app.js` — the engine

Written as one IIFE in nine parts.

**Part 1 — data, language, numbers, series access.**
`SER[crop][indicator][entity][season]` is the only place data live.
`rawVal()` reads a published column; `dv()` computes the six derived indicators
and returns `null` — a gap — if any component is missing, rather than guessing.
`val()` dispatches between the two. `years()`, `latest()`, `earliest()`,
`coverage()`, `chg()`, `agg()`, `rankAt()` and `pearson()` are the only ways the
rest of the code touches data, so a rule such as "gaps are not zeros" is enforced
in one place.
`agg()` sums over every entity for one season; `rankAt()` deliberately skips
entities flagged `agg: true`, which is how the European Union stays out of
country rankings.

**Part 2 — plain explanations.** `EX` holds the four-field explanation for every
screen, chart, table and control, in Arabic and English. `explainHtml()` renders
one as a collapsed `<details>`.

**Part 3 — charts.** `svgLine()` draws one path per series and breaks the path at
every gap (`open = false`), which is the whole "missing seasons stay gaps" rule in
one line. `svgBars()` draws horizontal bars from zero. `svgStack()` draws the
food/feed/other composition. All three emit plain SVG with `<title>` tooltips.

**Part 4 — indicator explanations.** `INDEX` holds the four-field explanation for
each of the 16 indicators and the four crops.

**Part 5 — shell.** `TABS`, the `state` object (screen, crop, indicator, selected
entities, simulation settings, search text), `setHash()`/`readHash()` for deep
links such as `#series/1/production`, and the header/footer renderers.
`isProv()` and `latestActual()` implement the provisional-season rule.

**Part 6 — screens.** `viewOverview()`, `viewSeries()`, `viewCompare()`.
Each returns an HTML string; `render()` puts it into `#view` and re-binds nothing,
because all interaction goes through delegated listeners.

**Part 7 — simulation.** `project()` compounds the last measured value forward:
`value(t) = value(t0) × (1 + r)^(t − t0)`. The formula is printed with the real
numbers, the measured and projected series are drawn as two separate lines, and
the reverse calculation solves the same formula for `r`.

**Part 8 — analyses framework and sources screen.** `sec()` and `ana()` register
sections and analyses; `anaCard()` renders one. The sources screen prints the
published SQL, the actual request, the licence, the audit results and the limits.

**Part 9 — wiring.** One delegated `click` listener and one `change` listener
cover every control. `selfTest()` walks all six screens in both languages, opens
every explanation, and exercises every control, writing a JSON report into a
`<pre id="selftest">` so a headless browser can read it.

## 4. `build/ana/*.js` — the 105 analyses

Six files, one per section: `10-egypt-wheat.js` (1–11), `20-egypt-others.js`
(12–20), `30-amis-set.js` (21–31), `40-peers.js` (32–40), `50-risk.js` (41–47),
`60-quality.js` (48–55).

Added in this revision:
- `05-helpers.js` — the shared arithmetic for the new sections: `hhi()` (Herfindahl index with the 1,500 / 2,500 bands stated wherever it is used), `topShare()`, `across()` (one indicator across countries), `sumCrops()` (the four crops added, used only in the basket section), `cagr()`, `swings()`, `below()`, `solveRate()` (bisection for the reverse calculations) and `hhiBand()`.
- `70-basket.js` (56–63), `72-stocks.js` (64–71), `74-trade.js` (72–79), `76-concentration.js` (80–89), `78-stress.js` (90–97), `80-quality2.js` (98–105). Files are concatenated in name order, so the numbering follows the file order: 05, 10, 20, 30, 40, 50, 60, 70, 72, 74, 76, 78, 80.

Every analysis has the same shape: `t` (title AR/EN), `s` (subtitle), `ex` (what / analogy / where / why), and `run()` returning `html` (figure cards and tables built from the snapshot), `f` (the formula with the numbers substituted), `as` (the assumption) and `cn` (the conclusion). A conclusion may only use values the analysis computed in the same `run()`, so it cannot drift from the data; where a claim could flip (a share above or below half, a year that may not exist) the code branches on the computed value instead of asserting.

Each analysis is one `ana({...})` call:

```js
ana({ sec: "eg-wheat", inds: [["1", "production"]],
  t: ["title ar", "title en"],
  s: ["subtitle ar", "subtitle en"],
  ex: { what: ["ar","en"], ana: ["ar","en"], where: ["ar","en"], why: ["ar","en"] },
  run: function () {
    return { html: figs(...), f: "the formula with the real numbers",
             as: "the assumption", cn: "the plain conclusion" };
  }});
```

`run()` is called at render time, so every figure and every sentence inside a
conclusion is computed from the snapshot on the spot. Nothing is typed in by
hand, which is why a conclusion cannot drift away from the data when the snapshot
is rebuilt.

`inds` lists the crop and indicator pairs the analysis uses; the explanation
falls back to that list when an analysis does not write its own "where the
numbers come from" paragraph.

## 5. `verify.py` — the independent check

Deliberately shares no code with the app:

- It queries the API itself and parses the CSV itself.
- It re-implements the six derived formulas from the published columns.
- It renders the app in headless Chrome, opens `#series/<crop>/<indicator>`, and
  reads the number out of the table cell for that season and country.
- It compares all three (API, snapshot, rendered) and writes
  `data/verification.json`.

Run it with `python3 verify.py` from the project root; it needs internet and Chrome.

## 6. The simulation screen

`viewSimulate()` renders the seven named simulations as chips and dispatches on `state.sim.scn`; `#simulate/<id>` opens one directly. Each panel is a function — `simGrowth()`, `simImports()`, `simCover()`, `simSS()`, `simRunout()`, `simBasket()`, `simCross()` — and each does the same four things: prints its figures, draws the measured line solid and the projection dashed (and keeps them in separate table columns), prints the formula with the numbers substituted, and runs the reverse calculation (an analytic inversion where one exists, `solveRate()` bisection where it does not). All panel controls share the ids `simCom`, `simEnt`, `simHz` plus panel-specific fields, because only one panel is on screen at a time; `simReset()` clears every rate and target when the crop or country changes.

## 7. Rebuilding

```
python3 build_snapshot.py          # pull fresh data (needs internet + the tools CLI)
python3 build/build.py             # assemble the single-file app
google-chrome --headless=new --dump-dom "file://$PWD/app/AMIS-Food-Markets.html?selftest=1"
python3 verify.py                  # independent check (needs internet + Chrome)
```
