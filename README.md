# أسواق الغذاء والحبوب — AMIS food and feed markets

![لقطة من البرنامج / Screenshot](shots/overview-ar.png)

**أسئلة يجيبها:** هل يكفي إنتاج القمح؟ وكيف تغيّر الاعتماد على الواردات؟
**Questions it answers:** Does wheat output keep up, and how did import dependence change?

### تطبيق تحليل ومحاكاة من قاعدة بيانات AMIS المنشورة على كتالوج الفاو — ملف HTML واحد يعمل بدون إنترنت

---

## بالعربي

### إيه ده؟
تطبيق واحد، ملف HTML واحد، بيفتح بالدبل كليك من غير إنترنت ومن غير تثبيت. جواه لقطة من **قاعدة بيانات نظام معلومات الأسواق الزراعية (AMIS)** اللي بتنشرها منظمة الأغذية والزراعة (الفاو) على كتالوجها العام: أربعة محاصيل — القمح والأرز والذرة وفول الصويا — لكل واحد ميزان كامل (إنتاج، واردات، صادرات، استخدام محلي، مخزون) لـ24 جهة (23 دولة + الاتحاد الأوروبي كتجميع)، من موسم 2010/11 لـ2026/27.

**الملف:** `AMIS-Food-Markets.html` (حوالي 600 كيلوبايت، البيانات مخزّنة جواه).

### الشاشات
| الشاشة | فيها إيه |
|---|---|
| نظرة عامة | آخر رقم لمصر في المحاصيل الأربعة، جمل محسوبة من الأرقام، رسم مؤشر تختاره، تقسيم الاستخدام (غذاء/علف/أخرى)، وجدول تغطية البيانات |
| السلاسل الزمنية | محصول ومؤشر ودول تختارها، موسم بموسم، رسم + جدول + قائمة المواسم الناقصة |
| مقارنة الدول | نفس المؤشر ونفس المحصول في كل دول AMIS بآخر موسم لكل دولة، أعمدة أفقية + جدول بالفرق |
| محاكاة | **7 محاكاات مسماة** تختار منها: نمو بمعدل ثابت، الواردات كفجوة استخدام−إنتاج، تغطية المخزون، الاكتفاء الذاتي، توقف الاستيراد، سلة الأربعة، وتقاطع الواردات مع الإنتاج. كل واحدة بمعادلة بأرقامها، ومقاس مفصول عن إسقاط، وحساب عكسي لهدف |
| التحليلات | **105 تحليلات مرقّمة** في 12 قسماً، كل واحد بأرقامه ومعادلته بأرقام حقيقية وافتراضه وخلاصة مستخرجة من البيانات |
| المصادر والمنهج | المصدر، الترخيص، الاستعلام المستخدم، فحص الاتساق على كل صف، الأخطاء المعروفة، والحدود |

### اللي طلبته وموجود
- **ملف واحد يفتح بالدبل كليك ويعمل أوفلاين** — البيانات كلها مخزّنة جوه الملف، مفيش أي طلب شبكة وقت التشغيل، والرسوم SVG مكتوبة بإيد ومفيش أي مكتبة خارجية.
- **عربي وإنجليزي** بزر تبديل، **مع لغة افتراضية قابلة للتحديد** بتتحفظ في المتصفح، واتجاه RTL كامل.
- **شرح مبسط** (مطوي، يفتح بكليك) على **كل شاشة وكل رسم وكل جدول وكل مؤشر وكل تحليل**: بيقيس إيه، مثال من الحياة، من أين تأتي الأرقام، وليه يهم. الإنجليزي مكتوب كامل مش مختصر.
- **مصر أولاً** في كل شاشة وكل تحليل، وبعدها السعودية وتركيا وجنوب أفريقيا، وبعدهم باقي دول AMIS.
- **كل رقم بيسمّي محصوله ومؤشره وموسمه**، مكتوب تحته.
- **السنوات الناقصة فراغ مش صفر**: الخط بيقف عند الموسم الناقص ويكمل بعده، والجدول بيسمّي المواسم الناقصة.
- **المواسمان الأخيران معلَّمان «مبدئي»**، والجمل اللي بتتكلم عن اللي حصل بتستخدم آخر موسم نهائي، مش التقدير.
- **الإسقاطات مكتوب عليها «إسقاط»** والمعادلة ظاهرة، ومفيش أي رقم إسقاط منسوب للفاو.
- **تصدير CSV** من كل شاشة.
- **مفيش ادعاء سببي** من تحرك رقمين مع بعض: كل ارتباط مكتوب جنبه إنه وصف مش سبب.

### التحليلات (105)
1. **مصر والقمح (1–11):** نمو الإنتاج، نمو الواردات وأكبر قفزة، الاعتماد على الواردات، الاكتفاء الذاتي، المخزون إلى الاستخدام بالشهور، نمو الاستخدام الغذائي، القمح كعلف، نصيب مصر من واردات المجموعة، ترتيب مصر، أدنى مخزون وأكبر سحب، وميزان القمح موسم بموسم.
2. **الأرز والذرة والصويا (12–20):** صعود إنتاج الأرز وهبوطه، انهيار الصادرات، الاكتفاء الذاتي للأرز، نمو واردات الذرة مقابل القمح، اعتماد الذرة، مضاعف واردات الصويا، إنتاج الصويا شبه المعدوم، أسرع محصول نمواً في الواردات، والذرة والصويا كمحرك واحد.
3. **مجموعة AMIS كوحدة (21–31):** إنتاج المجموعة من الأربعة، تركيز إنتاج القمح، تركيز الصادرات، تركيز الواردات، تغطية المخزون للمجموعة، مين بيمسك المخزون، الميزان التجاري لكل محصول، نمو الإنتاج، الذرة علف ولا أكل، مصدّرو الأرز، والعلاقة بين الإنتاج والمخزون.
4. **مصر مقابل النظراء (32–40):** واردات القمح مقارنة، ترتيب مصر في ستة مؤشرات، مصر وتركيا، مصر وجنوب أفريقيا في الذرة، مين حسّن اعتماده، مصر في الأرز، حجم مصر في المجموعة، تغطية المخزون، ومصر والسعودية في الأعلاف.
5. **المخاطر والتقلب (41–47):** استقرار الحصاد، أكبر تقلبات الاستيراد، هل الحصاد الضعيف بيرفع الاستيراد، مواسم السحب من المخزون، الإنتاج والصادرات، أي محصول أخطر، وحساب نقص 10% في المحصول.
6. **جودة البيانات والحدود (48–55):** فحص الاتساق، الصفوف الصفرية، عمود الاستخدام المكرر، تغطية كل جهة، فروق المخزون، اللي البيانات مش بتقوله، المدى الزمني، والمجموعة مش العالم.
7. **سلة الواردات المصرية (56–63):** فاتورة الأربعة بالطن، القمح مش أغلبية بعد اليوم، الأعلاف بقت أغلبية الطن، أسرع محصول نمواً، أكبر قفزة في موسم واحد، 1.3 طن مستورد لكل طن منتج، تركيز السلة، وأي محصول بيهزها سنة بسنة.
8. **المخزون والتغطية (64–71):** تغطية القمح من 30% لـ5%، المواسم تحت 10%، أي محصول أرفع مخزوناً، السحب التراكمي، مين بيمسك مخزون المجموعة، تركيز المخزون مقابل تركيز الإنتاج، حجم مصر في المخزون، والذرة تحت 10% دايماً.
9. **بنية التجارة (72–79):** الأرز اللي قلبه اتقلب، قمح بيصدّر وهو بيستورد، المجموعة بتبيع ضعف اللي بتشتري، عجز في الأربعة معاً، مين غيّر مركزه، نصيب مصر نزل وحجمها زاد، الأرز من ست دول، ونصيب التصدير من إنتاج الأرز.
10. **التركيز في السوق (80–89):** مشتري كتير وبايع قليل، نصيب الخمسة بينزل، مشترو الذرة اتوزعوا، تركيز إنتاج كل محصول، الصويا الأكثر تركيزاً، مصر أكبر مشتري قمح، عدد الدول اللي بترفع بياناتها، وزن مصر في الشراء، مسار تركيز الجانبين، وتركيز المخزون لكل محصول.
11. **اختبارات حسابية بالعكس (90–97):** النمو المطلوب لتقليل الواردات 25%، واردات الذرة في 2035، السلة في 2035، الاكتفاء الذاتي وسنة 50%، إعادة بناء التغطية لـ20%، أسوأ هبوط تاريخي، الاستيراد بالنهار، والنمو اللي يثبّت الواردات.
12. **فحوص إضافية على البيانات (98–105):** سلسلة المخزون مقطوعة في صفوف، صف واحد بمشكلتين، دقة التقديرات، الصويا بلا تفصيل استخدام، مصر 2026 برقمين متساويين، تغطية كل عمود، مين بيستدير أرقامه، وإيه اللي التحليلات ما تقدرش تقوله.

### البيانات والمنهج
- **المصدر:** الفاو — قاعدة بيانات AMIS على كتالوج البيانات المفتوحة `https://data.apps.fao.org/catalog/dataset/amis-database`.
- **الواجهة البرمجية:** `https://api.data.apps.fao.org/api/v2/bigquery?sql_url=<الاستعلام المنشور في الكتالوج>`، بمعاملات `database=CBS` و`product=1/4/5/6` و`region=all` و`year=2010…2026`. الطلب بيرجّع CSV، والبرنامج بيخزّنه كما هو.
- **الترخيص كما يعلنه الكتالوج:** CC BY 4.0 — نسبة العمل للفاو، ويسمح بالاستخدام التجاري. **مفيش شرط «غير تجاري»** في الترخيص ده.
- **تاريخ سحب اللقطة:** 2026-12-26، وآخر تحديث للبيانات في الكتالوج 2025-11-13. الاتنين مكتوبين في صفحة المصادر جوه البرنامج.
- **الأعمدة المنشورة:** إنتاج، واردات (NMY)، صادرات (NMY)، استخدام محلي، غذاء، أعلاف، استخدامات أخرى، مخزون افتتاحي، مخزون ختامي، إجمالي المعروض. الوحدة مليون طن، والسنة سنة تسويقية وطنية (NMY = national marketing year).
- **الأعمدة المحسوبة هنا (6):** إجمالي الاستخدام، المخزون إلى الاستخدام، الاعتماد على الواردات، الاكتفاء الذاتي، الصادرات من الإنتاج، تغيّر المخزون. كل واحدة معادلتها مكتوبة في صفحة المصادر، ومكتوب عليها «محسوب» في كل قائمة اختيار.
- **الفراغات:** أي موسم أو عمود مش منشور بيفضل فراغ، ومفيش أي ملء أو استيفاء.

### التحقق
**67 رقماً** اتراجعوا **مستقلين**: 32 رقماً في جدول السلاسل (24 منشوراً و8 محسوبين) بطلب جديد لكل محصول وموسم من الواجهة البرمجية، و**35 رقماً** من كروت التحليلات الجديدة — كل واحد اتحسب تاني في `verify.py` من الأعمدة المنشورة بس، واتقارن بالرقم اللي التطبيق بيعرضه فعلاً في متصفح حقيقي: **67/67 مطابق**. التفاصيل في `data/verification.json`.

**الاختبار الذاتي** (`?selftest=1`) بيدخل كل شاشة وكل محاكاة من السبعة وكل تحليل من الـ105 وكل زرار وقائمة وخانة — 438 إجراء تحكم و1102 خطوة في اللغتين — **صفر أخطاء JavaScript**، و105 تحليلات كلها بمعادلة وخلاصة وأرقام.

المراجعة دي كشفت أخطاء حقيقية قبل التسليم:
1. **عمود Total Utilization في المصدر مكرر**: بيساوي Total Supply بالحرف في 1592 صف من 1605. لو استُخدم كاستخدام، المخزون كان هيطلع صفر في كل صف. البرنامج بيحسب الاستخدام من الاستخدام المحلي + الصادرات بدل ما يستخدم العمود المكرر.
2. **15 صفاً صفرياً كامل**: كل أرقامها صفر (المملكة المتحدة 2019/20 في القمح والأرز والذرة، والمملكة المتحدة في الصويا 2010–2019، والسعودية في الصويا 2010–2011) — صفوف فاضية مش قياسات، لأن نفس السلسلة موجبة في المواسم المجاورة. اتعاملت كفراغ واتسمّت.
3. **صفران مشكوك فيهما في المخزون** (كوريا الجنوبية، فول الصويا، 2021/22) اتعاملا كفراغ، لأن مخزون صفر بالظبط بين رقمين موجبين مش قياس معقول.
4. **9 صفوف** مخزونها الختامي مش مطابق للميزان (أغلبها الاتحاد الأوروبي) — البرنامج بيستخدم المنشور زي ما هو وبيسمّيها، ومابيصلّحهاش.

### الملفات
```
AMIS-Food-Markets.html     التطبيق (افتحه بالدبل كليك)
shots/                     12 صورة حقيقية من التطبيق (6 شاشات × عربي/إنجليزي)
build/shell.html           الهيكل والتنسيق
build/app.js               المحرك (بيانات، لغة، رسوم، شاشات، CSV، اختبار ذاتي)
build/ana/*.js             التحليلات (13 ملفاً، 105 تحليلات)
build/build.py             تجميع الملف الواحد
build_snapshot.py          سحب البيانات من الواجهة البرمجية وبناء اللقطة
data/snapshot.json         اللقطة المخزّنة (نفسها المدمجة في الملف)
data/verification.json     نتيجة التحقق المستقل
verify.py                  سكربت التحقق (API + المتصفح)
CODE-GUIDE.md              شرح كل جزء من الكود
LOG.md                     سجل المشروع
```

### ملاحظات تشغيل
- يفتح في Chrome أو Edge أو Firefox حديث. مفيش أي تثبيت.
- الأرقام كلها إنجليزية (1234.5) في الاتنين عربي وإنجليزي عشان النقل لـExcel مايتلغبطش.
- زر «تنزيل CSV» بينزّل ملف بترميز UTF-8 بعلامة BOM عشان يفتح عربي صح في Excel.

---

## English

### What this is
One HTML file that opens with a double click, works fully offline, and holds a snapshot of the **Agricultural Market Information System (AMIS) database** published by FAO on its public catalog: four crops — wheat, rice, maize and soybean — each with a full balance sheet (production, imports, exports, domestic use, stocks) for 24 entities (23 countries plus the European Union as one aggregate), from 2010/11 to 2026/27.

**File:** `AMIS-Food-Markets.html` (~600 KB, data embedded).

### Screens
| Screen | What it holds |
|---|---|
| Overview | Egypt's latest figure for each of the four crops, sentences computed from the numbers, a chart for an indicator you pick, the domestic-use split (food/feed/other), and a data-coverage table |
| Series | Pick a crop, an indicator and countries; every season with its number, chart + table + a named list of missing seasons |
| Country comparison | The same indicator and crop across AMIS countries at each country's latest season; horizontal bars and a gap table |
| Simulation | **Seven named simulations** to choose from: constant-rate growth, imports as the use–production gap, stock cover, self-sufficiency, imports stopped, the four-crop basket, and when imports meet production. Each prints its formula with the numbers, keeps measured apart from projected, and runs the reverse calculation for a target |
| Analyses | **105 numbered analyses** in twelve sections, each with its figures, its formula with the real numbers substituted, its assumption and a conclusion drawn from the data |
| Sources & method | Source, licence, the query used, the consistency check on every row, the known errors, and the limits |

### What was asked for, and is here
- **One file, double-click, offline** — the data are stored inside the file, there is no network request at run time, and the charts are hand-written SVG with no external library.
- **Arabic and English** with a switch, **plus a configurable default language** remembered by the browser, and full RTL.
- **A collapsed “Plain explanation” block** on every screen, chart, table, indicator and analysis: what it measures, an everyday analogy, where the numbers come from, why it matters. English written in full.
- **Egypt first** on every screen and in every section, then Saudi Arabia, Türkiye and South Africa, then the rest of the AMIS countries.
- **Every figure names its crop, its indicator and its season** underneath it.
- **Missing seasons stay gaps**: the line stops at a missing season and resumes after it, and the table names the missing seasons.
- **The last two seasons are marked provisional**, and statements about what happened use the last final season, not the estimate.
- **Projections are labelled as projections** with the formula visible; no projected number is attributed to FAO.
- **CSV export** from every screen.
- **No causal claims** from co-movement: every correlation states that it describes, not explains.

### Analyses (105)
1. **Egypt and wheat (1–11):** production growth, import growth and the largest jump, import dependence, self-sufficiency, stocks-to-use in months, food-use growth, wheat as feed, Egypt's share of the set's imports, Egypt's rank, the thinnest stock and largest drawdown, and the wheat balance season by season.
2. **Rice, maize and soybean (12–20):** the rise and fall of rice production, the collapse in rice exports, rice self-sufficiency, maize imports growing faster than wheat, maize dependence, the soybean import multiple, near-zero soybean production, the fastest-growing import, and maize and soybean as one engine.
3. **The AMIS set as a whole (21–31):** production of the four crops, wheat production concentration, export concentration, import concentration, the set's stock cover, who holds the stocks, the trade balance per crop, production growth, maize as feed or food, rice exporters, and the production/stocks link.
4. **Egypt against the peers (32–40):** wheat imports compared, Egypt's rank on six indicators, Egypt and Türkiye, Egypt and South Africa on maize, who improved their dependence, Egypt in rice, Egypt's size in the set, stock cover, and Egypt and Saudi Arabia on feed.
5. **Risk and volatility (41–47):** harvest stability, the largest import swings, whether a weak harvest raises imports, drawdown seasons, production and exports, which crop is riskiest, and the arithmetic of a 10% harvest shortfall.
6. **Data quality and limits (48–55):** the consistency check, the all-zero rows, the duplicated utilization column, coverage by entity, the stock differences, what the data do not say, the time span, and the set is not the world.
7. **Egypt's import basket (56–63):** the four-crop bill in tonnes, wheat no longer a majority, feed now most of the tonnage, the fastest-growing crop, the largest single-season jump, 1.3 imported tonnes per tonne grown, basket concentration, and which crop shakes the basket.
8. **Stocks and cover (64–71):** wheat cover from 30% to 5%, the seasons below 10%, which crop runs thinnest, the cumulative drawdown, who holds the set's stocks, stock concentration against production concentration, Egypt's size in stocks, and maize under 10% throughout.
9. **Trade structure (72–79):** the rice position that reversed, wheat exported while imported, the set selling twice what it buys, a deficit in all four, who changed position, Egypt's falling share against rising tonnage, rice from six countries, and the rice export share.
10. **Market concentration (80–89):** many buyers and few sellers, the top five's falling share, maize buyers spreading, production concentration by crop, soybean as the most concentrated, Egypt as the largest wheat buyer, how many countries report, Egypt's weight as a buyer, the path of both sides, and stock concentration per crop.
11. **Arithmetic stress tests (90–97):** the growth needed to cut imports 25%, maize imports in 2035, the basket in 2035, self-sufficiency and the year it reaches 50%, rebuilding cover to 20%, the worst historical fall, imports per day, and the growth that holds imports flat.
12. **Further data checks (98–105):** the stock chain broken in named rows, one row with two problems, estimate precision, soybean with no use split, Egypt 2026 with two equal figures, column coverage, who reports roundest, and what these analyses cannot say.

### Data and method
- **Source:** FAO — AMIS database on the open data catalog `https://data.apps.fao.org/catalog/dataset/amis-database`.
- **API:** `https://api.data.apps.fao.org/api/v2/bigquery?sql_url=<the query published in the catalog>`, with `database=CBS`, `product=1/4/5/6`, `region=all` and `year=2010…2026`. The request returns CSV, and the app stores it unchanged.
- **Licence as the catalog states it:** CC BY 4.0 — attribution to FAO, commercial use permitted. **There is no non-commercial condition** in this licence.
- **Snapshot date:** 2026-12-26; the dataset's last update in the catalog was 2025-11-13. Both are shown on the sources screen inside the app.
- **Published columns:** production, imports (NMY), exports (NMY), domestic utilization, food use, feed use, other uses, opening stocks, closing stocks, total supply. Unit is million tonnes and the year is a national marketing year (NMY = national marketing year).
- **Columns computed here (6):** total utilization, stocks-to-use, import dependence, self-sufficiency, exports as a share of production, change in stocks. Each formula is written on the sources screen and labelled “computed” in every selector.
- **Gaps:** a season or a column the source did not publish stays a gap; nothing is filled or imputed.

### Verification
**67 figures** were checked **independently**: 32 in the series table (24 published and 8 computed) with a fresh request per crop and season to the API, and **35 figures** from the figure cards of the new analyses — each recomputed in `verify.py` from the published columns only and compared with the number the app actually renders in a real browser: **67/67 match**. Details in `data/verification.json`.

**The self-test** (`?selftest=1`) enters every screen, all seven simulations, all 105 analyses and every button, list and field — 438 control actions and 1,102 steps in both languages — with **zero JavaScript errors**, and all 105 analyses carry a formula, a conclusion and figures.

That check caught real errors before delivery:
1. **The source's Total Utilization column is a duplicate**: it equals Total Supply exactly in 1,592 of 1,605 rows. Used as utilization, closing stock would come out as zero in every row. The app computes utilization as domestic use plus exports instead.
2. **15 all-zero rows**: every figure zero (the United Kingdom 2019/20 in wheat, rice and maize; the United Kingdom in soybean 2010–2019; Saudi Arabia in soybean 2010–2011) — empty rows rather than measurements, because the same series is positive in the neighbouring seasons. Treated as gaps and named.
3. **Two suspect zeros in the stock columns** (Republic of Korea, soybean, 2021/22) treated as gaps, because a stock of exactly zero between two positive numbers is not a credible measurement.
4. **9 rows** whose closing stock does not match the balance (mostly the European Union) — the app uses the published figure as it is, names them, and does not correct them.

### Files
```
AMIS-Food-Markets.html     the app (double-click to open)
shots/                     12 real screenshots (6 screens × Arabic/English)
build/shell.html           shell and styles
build/app.js               engine (data, language, charts, screens, CSV, self-test)
build/ana/*.js             the analyses (13 files, 105 analyses)
build/build.py             single-file build
build_snapshot.py          API fetch and snapshot build
data/snapshot.json         stored snapshot (the same one embedded in the app)
data/verification.json     independent verification result
verify.py                  verification script (API + browser)
CODE-GUIDE.md              a walk through every part of the code
LOG.md                     project log
```

### Running notes
- Opens in a current Chrome, Edge or Firefox. No installation.
- Numbers use Latin digits (1234.5) in both languages so they paste into Excel cleanly.
- “Download CSV” writes UTF-8 with a BOM so Arabic opens correctly in Excel.

## لينكس / Linux

```bash
bash run.sh
# ثم افتح http://localhost:8000/app/AMIS-Food-Markets.html في المتصفح
```

نفس الخطوات من شِل: السكربت يبدأ سيرفر محلي على المنفذ 8000 (غيّره بـ `PORT=9000 bash run.sh`).

```bash
bash run.sh
# then open http://localhost:8000/app/AMIS-Food-Markets.html in the browser
```

The same steps from a shell: the script starts a local server on port 8000 (change it with `PORT=9000 bash run.sh`).
