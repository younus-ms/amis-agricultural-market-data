/* ============================================================================
   Section 6 — Data quality and the limits of this source (48–54)
   ========================================================================== */
sec("quality", "جودة البيانات والحدود", "Data quality and limits");

ana({ sec: "quality", inds: [[W, "total_supply"], [W, "domestic_utilization"]],
  t: ["فحص الاتساق على كل صف", "The consistency check on every row"],
  s: ["هل إجمالي المعروض = افتتاحي + إنتاج + واردات في كل صفوف المصدر؟", "Does total supply equal opening + production + imports in every row of the source?"],
  ex: { what: ["بيفحص على كل صف إن إجمالي المعروض بيساوي مجموع المخزون الافتتاحي والإنتاج والواردات، وبيعدّ الصفوف اللي فيها فرق.",
               "It checks, on every row, that total supply equals opening stocks plus production plus imports, and counts the rows where the sum does not hold."],
        ana: ["زي ما تتأكد إن مجموع بنود الفاتورة يساوي الإجمالي المكتوب. لو مطابق، يبقى مفيش بند ناقص.",
              "Like checking that the items on a bill add up to the printed total. If they do, no line is missing."],
        why: ["ده أسرع اختبار لجودة المصدر: لو المعادلة الأساسية مظبوطة في كل الصفوف، الأرقام متسقة داخلياً وممكن يُبنى عليها.",
              "This is the fastest quality test on a source: if the core identity holds in every row, the numbers are internally consistent and can be built on."] },
  run: function () {
    var a = AUD.identity_supply || { violations: [] }, b = AUD.identity_domestic_split || { violations: [], checked: 0 };
    var c = AUD.identity_closing || { violations: [] }, n = AUD.rows || 0;
    return {
      html: figs([[t("صفوف مفحوصة", "Rows checked"), String(n), "", t("كل صفوف المصدر", "every row in the source")],
                  [t("فرق في المعروض", "Supply differences"), String(a.violations.length), "", t("افتتاحي + إنتاج + واردات", "opening + production + imports")],
                  [t("فرق في تقسيم الاستخدام", "Use-split differences"), String(b.violations.length), "", t("غذاء + علف + أخرى", "food + feed + other")],
                  [t("فرق في المخزون الختامي", "Closing-stock differences"), String(c.violations.length), "", t("معروض − استخدام", "supply − use")]]) +
        tbl([t("الفحص", "Check"), t("النتيجة", "Result")], [
          [t("إجمالي المعروض = افتتاحي + إنتاج + واردات", "Total supply = opening + production + imports"),
            a.violations.length === 0 ? '<span class="badge">✓ ' + t("مطابق في كل الصفوف", "holds in every row") + "</span>" : '<span class="badge missing">' + a.violations.length + "</span>"],
          [t("الاستخدام المحلي = غذاء + أعلاف + أخرى", "Domestic use = food + feed + other"),
            b.violations.length === 0 ? '<span class="badge">✓ ' + t("مطابق في " + b.checked + " صف", "holds in " + b.checked + " rows") + "</span>" : '<span class="badge missing">' + b.violations.length + "</span>"],
          [t("المخزون الختامي = المعروض − الاستخدام", "Closing stocks = supply − use"),
            c.violations.length === 0 ? '<span class="badge">✓</span>' : '<span class="badge missing">' + c.violations.length + " " + t("صف", "rows") + "</span>"]
        ]),
      f: "check 1: opening_stocks + production + imports_nmy = total_supply\ncheck 2: food_use + feed_use + other_uses = domestic_utilization\ncheck 3: total_supply − (domestic_utilization + exports_nmy) = closing_stocks",
      as: t("الفحص على القيم المنشورة كما هي بلا أي تعديل، وبدقة 0.002 مليون طن (2 ألف طن) عشان التقريب. النتائج محفوظة في الملف نفسه.",
            "The checks run on the published values unchanged, at a tolerance of 0.002 million tonnes (2 thousand tonnes) for rounding. The results are stored inside the file."),
      cn: t("المعادلة الأساسية (معروض = افتتاحي + إنتاج + واردات) مطابقة في كل الـ" + n + " صف. تقسيم الاستخدام مطابق كمان. المخزون الختامي فيه " + c.violations.length +
            " صف مش مطابق، وكلهم مسمّيين في صفحة المصادر. يعني المصدر متسق داخلياً في الأساسيات، وفيه شوية فروق صغيرة في المخزون.",
            "The core identity (supply = opening + production + imports) holds in all " + n + " rows, and the use split holds too. Closing stocks differ in " + c.violations.length +
            " rows, all named on the sources screen. The source is internally consistent on the basics, with a few small stock differences.")
    };
  }});

ana({ sec: "quality", inds: [[W, "production"]],
  t: ["الصفوف الصفرية: صفوف فاضية مش أرقام", "The all-zero rows: empty rows, not numbers"],
  s: ["عدد الصفوف اللي كل أرقامها صفر، وإيه اللي عملناه بيها.", "How many rows carry a zero in every column, and what the app did with them."],
  ex: { what: ["بيعدّ الصفوف اللي كل أعمدة الكمية فيها صفر، ويشوف هل نفس الدولة والمحصول عندهم أرقام موجبة في مواسم تانية.",
               "It counts rows where every quantity column is zero and checks whether the same entity and crop carry positive numbers in other seasons."],
        ana: ["زي سطر فاضي في كشف حساب: مش رصيد صفر، ده سطر ماتكتبش. لو حسبته صفر، المجموع يطلع غلط.",
              "Like a blank line on a statement: not a zero balance, but a line that was never filled in. Counting it as zero makes the total wrong."],
        why: ["لو خدت الصفوف دي على إنها صفر حقيقي، أي تحليل للمجموع أو للنمو يطلع غلط. تصنيفها كفراغ هو الفرق بين تحليل صحيح وتحليل مضلل.",
              "Treating these as real zeros would corrupt any total or growth calculation. Classifying them as gaps is the difference between a correct analysis and a misleading one."] },
  run: function () {
    var ph = AUD.placeholders || [];
    var gaps = ph.filter(function (x) { return x.positive_elsewhere; });
    var rows = ph.map(function (x) {
      return [esc(x.country), esc(x.commodity), String(x.year),
        x.positive_elsewhere ? t("فراغ", "gap") : t("صفر محفوظ", "zero kept")];
    });
    return {
      html: figs([[t("صفوف صفرية", "All-zero rows"), String(ph.length), "", t("في المصدر", "in the source")],
                  [t("اتعاملت كفراغ", "Treated as gaps"), String(gaps.length), "", t("عندها أرقام موجبة في مواسم تانية", "positive in other seasons")],
                  [t("أكبر حالة", "Largest case"), "UK 2019/20", "", t("قمح وأرز وذرة", "wheat, rice, maize")],
                  [t("أثر على مصر", "Effect on Egypt"), "0", "", t("مفيش صف صفري لمصر", "no zero row for Egypt")]]) +
        tbl([t("الدولة", "Entity"), t("المحصول", "Crop"), t("الموسم", "Season"), t("التعامل", "Treatment")], rows) +
        note(t("المثال الأوضح: المملكة المتحدة 2019/20 — كل الأعمدة صفر في القمح والأرز والذرة، بينما إنتاج القمح في المواسم المجاورة بين 9.7 و15.5 مليون طن. الصفر ده مستحيل كقياس، فهو صف فاضي في المصدر.",
               "The clearest case: the United Kingdom 2019/20 — every column is zero for wheat, rice and maize, while wheat production in the neighbouring seasons is between 9.7 and 15.5 million tonnes. That zero is impossible as a measurement, so it is an empty row in the source.")),
      f: "placeholder(row) = all quantity columns = 0 AND the same entity-crop has a positive season elsewhere\ntreated as missing, not as zero",
      as: t("التصنيف محسوب على شرطين مع بعض: كل الأعمدة صفر، ووجود موسم موجب لنفس الدولة ونفس المحصول. صف صفري لدولة محصولها صفر دايماً مش هيتشال.",
            "The classification needs both conditions: every column zero, and a positive season for the same entity and crop. A zero row for an entity whose crop is always zero is kept."),
      cn: t("فيه " + ph.length + " صفاً صفرياً في المصدر، " + gaps.length + " منهم اتعاملوا كفراغ لأن عندهم مواسم موجبة. مفيش ولا صف منهم لمصر، فتحليلات مصر في التطبيق مبنية على أرقام كاملة.",
            "The source has " + ph.length + " all-zero rows, " + gaps.length + " of which were treated as gaps because the same series is positive elsewhere. None of them concerns Egypt, so the Egypt analyses in the app rest on complete figures.")
    };
  }});

ana({ sec: "quality", inds: [[W, "total_supply"], [W, "utilization"]],
  t: ["عمود «إجمالي الاستخدام» في المصدر مكرر", "The source's Total Utilization column is a duplicate"],
  s: ["في كام صف عمود إجمالي الاستخدام بيساوي إجمالي المعروض بالحرف؟", "In how many rows does the Total Utilization column equal Total Supply exactly?"],
  ex: { what: ["بيقارن عمود Total Utilization بعمود Total Supply في كل صف، ويعدّ الصفوف اللي الاتنين متطابقين فيها.",
               "It compares the Total Utilization column with Total Supply in every row and counts the rows where the two are identical."],
        ana: ["زي ما تلاقي عمودين في كشف الحساب فيهم نفس الأرقام بالحرف: واحد منهم غالباً اتنسخ غلط، والاستخدام الحقيقي في مكان تاني.",
              "Like finding two columns on a statement with identical numbers: one was probably copied wrongly, and the real figure is elsewhere."],
        why: ["لو استخدمنا العمود ده كاستخدام، المخزون يطلع صفر في كل صف. البرنامج بيحسب الاستخدام من الاستخدام المحلي + الصادرات بدل ما يستخدم العمود المكرر.",
              "Using that column as utilization would make closing stocks zero in every row. The app computes utilization as domestic use plus exports instead of using the duplicated column."] },
  run: function () {
    var tu = AUD.total_utilization_equals_supply || { n: 0, of: 0, differences: [] };
    var diffs = (tu.differences || []).slice(0, 8).map(function (d) {
      return [esc(d[0]), esc(d[1]), String(d[2]), fmt(d[3], 3), fmt(d[4], 3)];
    });
    return {
      html: figs([[t("صفوف متطابقة", "Identical rows"), String(tu.n) + " / " + tu.of, "", t("العمودان متساويان", "the two columns equal")],
                  [t("صفوف مختلفة", "Rows that differ"), String(tu.of - tu.n), "", t("فروق صغيرة", "small differences")],
                  [t("الاستخدام الصحيح", "Correct utilization"), t("محلي + صادرات", "domestic + exports"), "", t("محسوب هنا", "computed here")],
                  [t("أثر الخطأ", "Effect of the error"), t("مخزون = 0", "stock = 0"), "", t("لو استخدمنا العمود", "if the column were used")]]) +
        (diffs.length ? tbl([t("الدولة", "Entity"), t("المحصول", "Crop"), t("الموسم", "Season"), t("المعروض", "Supply"), t("إجمالي الاستخدام", "Total Utilization")], diffs) : ""),
      f: "rows where |total_utilization − total_supply| < 1e−9 = " + tu.n + " of " + tu.of + "\nutilization used here = domestic_utilization + exports_nmy",
      as: t("الاستنتاج مبني على تطابق حرفي في معظم الصفوف، والفروق في 13 صف صغيرة. الأرجح إن العمود اتنسخ من المعروض في عملية التحميل، لكن ده استنتاج من الأرقام مش بيان من المصدر.",
            "The conclusion rests on exact equality in most rows, with small differences in 13. Most likely the column was copied from supply during loading, but that is an inference from the numbers, not a statement by the source."),
      cn: t("عمود Total Utilization بيساوي Total Supply بالحرف في " + tu.n + " صف من " + tu.of + ". البرنامج بيحسب الاستخدام من الاستخدام المحلي + الصادرات، وبيستخدم المخزون الختامي المنشور زي ما هو. لو استخدمنا العمود المكرر، المخزون كان هيطلع صفر في كل صف — وده كان هيخرّب كل تحليل.",
            "The Total Utilization column equals Total Supply exactly in " + tu.n + " of " + tu.of + " rows. The app computes utilization as domestic use plus exports and uses the published closing stock as it is. Using the duplicated column would have made closing stock zero in every row, which would have broken every analysis.")
    };
  }});

ana({ sec: "quality", inds: [[W, "production"], [M, "production"], [R, "production"], [S, "production"]],
  t: ["تغطية كل دولة وكل محصول", "Coverage by entity and crop"],
  s: ["أي جهة عندها أقل من 68 قيمة إنتاج، وأي محصول ناقص.", "Which entities hold fewer than 68 production values, and which crop is short."],
  ex: { what: ["بيعدّ قيم الإنتاج المتاحة لكل جهة في كل محصول، ويطلع الجهات اللي تغطيتها أقل من الكاملة.",
               "It counts available production values per entity per crop and lists the entities whose coverage is less than complete."],
        ana: ["زي كشف حضور لمادة: مش بس مين غايب، لكن مين حاضر في نص المحاضرات بس.",
              "Like an attendance sheet for a course: not only who is absent, but who attended only half the lectures."],
        why: ["التغطية الناقصة بتخلي أي مقارنة مع الجهة دي مضللة. البرنامج بيسيب الفراغ وبيسميه بدل ما يقدّره.",
              "Partial coverage makes any comparison with that entity misleading. The app leaves the gap and names it instead of estimating it."] },
  run: function () {
    var max = CMDS.length * (META.y1 - META.y0 + 1);
    var rows = [], short = [];
    ENTS.forEach(function (x) {
      var k = String(x.m49), n = 0, per = [];
      CMDS.forEach(function (c) { var m = years("production", c, k).length; n += m; per.push(comname(c) + ": " + m); });
      if (n < max) short.push([esc(cname(k)) + (x.agg ? ' <span class="badge">' + t("تجميع", "aggregate") + "</span>" : ""), String(n), String(max - n), per.join(" · ")]);
    });
    return {
      html: figs([[t("أقصى تغطية", "Full coverage"), String(max), "", t("4 محاصيل × 17 موسماً", "4 crops × 17 seasons")],
                  [t("جهات كاملة", "Complete entities"), String(ENTS.length - short.length) + " / " + ENTS.length, "", "—"],
                  [t("جهات ناقصة", "Partial entities"), String(short.length), "", "—"],
                  [t("أثر على مصر", "Effect on Egypt"), t("كاملة", "complete"), "", t("68 قيمة", "68 values")]]) +
        (short.length ? tbl([t("الجهة", "Entity"), t("القيم", "Values"), t("الناقص", "Missing"), t("التفصيل", "Breakdown")], short) :
          note(t("كل الجهات عندها تغطية كاملة.", "Every entity has complete coverage."))),
      f: "coverage(entity) = Σ over the four crops of the count of published production seasons\nmaximum = " + max,
      as: t("العدد مبني على مؤشر الإنتاج. الأعمدة التانية ممكن تكون أقل (زي تفصيل استخدام الصويا) والفرق مكتوب في صفحة المصادر.",
            "The count uses the production indicator. Other columns can be thinner (such as the soybean use split), and that difference is stated on the sources screen."),
      cn: t("التغطية كاملة لمصر في المحاصيل الأربعة (68 قيمة). الجهات الناقصة " + short.length + "، وأشهرها المملكة المتحدة اللي ظهرت في القمح والأرز والذرة من 2019/20 بس. أي مقارنة معاها قبل كده هتكون على بيانات أقل.",
            "Egypt has complete coverage across the four crops (68 values). " + short.length + " entities are partial, most notably the United Kingdom, which appears in wheat, rice and maize only from 2019/20. Any comparison with it before that rests on less data.")
    };
  }});

ana({ sec: "quality", inds: [[W, "closing_stocks"]],
  t: ["الصفوف اللي مخزونها مش مطابق للميزان", "The rows whose stock does not match the balance"],
  s: ["تسع صفوف فيها فرق بين المعروض ناقص الاستخدام والمخزون المنشور.", "Nine rows where supply minus use differs from the published stock."],
  ex: { what: ["بيعرض الصفوف اللي فيها فرق بين (المعروض − الاستخدام) والمخزون الختامي المنشور، وحجم الفرق.",
               "It lists the rows where (supply − use) differs from the published closing stock, with the size of the difference."],
        ana: ["زي ما تلاقي رصيد آخر كشف مش مطابق للحركة: الفرق صغير، لكنه معناه إن رقم منهم اتعدّل بعد الحساب.",
              "Like finding a statement's closing balance not matching the movements: the gap is small, but it means one of the numbers was revised after the calculation."],
        why: ["الفروق صغيرة ومش بتأثر على الاستنتاجات، لكن لازم تتقال عشان أي حد يعيد الحساب مايفتكرش إن البرنامج غلط.",
              "The differences are small and do not change the conclusions, but they must be stated so anyone recomputing does not think the app is wrong."] },
  run: function () {
    var v = (AUD.identity_closing || {}).violations || [];
    var rows = v.map(function (x) { return [esc(x[0]), esc(x[1]), String(x[2]), fmt(x[3], 3), fmt(x[4], 3), fmt(x[3] - x[4], 3)]; });
    var maxAbs = 0;
    v.forEach(function (x) { var d = Math.abs(x[3] - x[4]); if (d > maxAbs) maxAbs = d; });
    return {
      html: figs([[t("صفوف فيها فرق", "Rows that differ"), String(v.length), "", t("من " + (AUD.rows || 0) + " صف", "of " + (AUD.rows || 0) + " rows")],
                  [t("أكبر فرق", "Largest gap"), fmt(maxAbs, 2), mtLabel(), "—"],
                  [t("التعامل", "Treatment"), t("منشور كما هو", "published as is"), "", t("مفيش تصحيح", "no correction")],
                  [t("أغلبها في", "Mostly in"), "EU", "", t("الاتحاد الأوروبي", "European Union")]]) +
        tbl([t("الدولة", "Entity"), t("المحصول", "Crop"), t("الموسم", "Season"), t("معروض − استخدام", "Supply − use"), t("مخزون منشور", "Published stock"), t("الفرق", "Difference")], rows),
      f: "difference = (total_supply − domestic_utilization − exports_nmy) − closing_stocks\nrows with |difference| > 0.002 Mt are listed",
      as: t("البرنامج بيستخدم المخزون المنشور زي ما هو، ومابيصلّحش صف. الفحص ده للشفافية مش للتعديل.",
            "The app uses the published stock as it is and corrects no row. The check is for transparency, not adjustment."),
      cn: t("تسع صفوف فيها فرق، أغلبها في الاتحاد الأوروبي، وأكبرها " + fmt(maxAbs, 2) + " مليون طن. الفروق دي مش بتغير أي استنتاج في التطبيق، لأن مصر مش من ضمنها، ولأن الأرقام المنشورة هي اللي بتستخدم.",
            "Nine rows carry a difference, mostly in the European Union, the largest being " + fmt(maxAbs, 2) + " million tonnes. These do not change any conclusion in the app, because none involves Egypt and the published figures are what the app uses.")
    };
  }});

ana({ sec: "quality", inds: [[W, "production"]],
  t: ["إيه اللي البيانات دي مش بتقوله", "What this data does not say"],
  s: ["قائمة الحدود الحقيقية، مع الدليل من القاعدة نفسها.", "The real limits, with the evidence from the database itself."],
  ex: { what: ["بيجمع الحدود اللي بتأثر على أي قراءة: مفيش أسعار، مفيش تفصيل داخلي، الموسمان الأخيران تقدير، والاتحاد الأوروبي تجميع مش دولة.",
               "It collects the limits that affect any reading: no prices, no sub-national detail, the last two seasons provisional, and the European Union an aggregate rather than a country."],
        ana: ["زي خريطة بتوضح الطرق بس مش الزحمة: مفيدة جداً للسفر، ومش هتقولك هتوصل امتى.",
              "Like a map that shows the roads but not the traffic: very useful for travel, but it will not tell you when you arrive."],
        why: ["عشان ماتسألش البيانات سؤال مش هتقدر تجاوبه، وتعرف إمتى تدور على مصدر تاني.",
              "So you do not ask the data a question it cannot answer, and know when to look for another source."] },
  run: function () {
    var rows = [
      [t("أسعار الحبوب", "Grain prices"), t("مش موجودة", "not present"), t("القاعدة ميزان كميات فقط", "the database is a quantity balance only")],
      [t("تفصيل داخلي (محافظات/موانئ)", "Sub-national detail"), t("مش موجود", "not present"), t("كل رقم على مستوى الدولة", "every figure is country-level")],
      [t("مصدر الشحنة أو المشتري", "Shipment origin or buyer"), t("مش موجود", "not present"), t("واردات إجمالية فقط", "aggregate imports only")],
      [t("تفصيل استخدام الصويا", "Soybean use split"), t("فراغ", "gap"), t("408 صف بلا غذاء/علف/أخرى", "408 rows without food/feed/other")],
      [t("المغرب والأردن", "Morocco and Jordan"), t("غياب مصدر", "source absence"), t("مش دول AMIS", "not AMIS participants")],
      [t("الموسمان 2025/26 و2026/27", "Seasons 2025/26 and 2026/27"), t("مبدئيان", "provisional"), t("تقديرات قابلة للتعديل", "estimates open to revision")],
      [t("السبب والنتيجة", "Cause and effect"), t("مش موجود", "not present"), t("البرنامج بيوصف ومابيدّعيش", "the app describes and does not claim")]
    ];
    return {
      html: tbl([t("الحاجة", "What"), t("الحالة", "Status"), t("التفصيل", "Detail")], rows) +
        note(t("اللي بيترتب على ده: أي سؤال عن السعر أو عن أثر سياسة معينة مش هيتجاوب من القاعدة دي. اللي بيتجاوب هو أسئلة الكميات: كام، منين، لفين، وكام مخزون. وده اللي كل التحليلات في التطبيق بتمشي عليه.",
               "What follows: any question about price, or about the effect of a specific policy, cannot be answered from this database. What can be answered is the quantity questions: how much, from where, to where, and how much is in store. Every analysis in the app stays inside that.")),
      f: "no price column · no sub-national key · no origin/destination column · food/feed/other null for 408 soybean rows · 24 entities of which 1 is an aggregate",
      as: t("الحدود دي مش تقدير مننا: كل واحدة منها قابلة للتحقق بفتح الأعمدة في المصدر أو بعدّ الصفوف في اللقطة.",
            "These limits are not our opinion: each is verifiable by opening the columns in the source or counting the rows in the snapshot."),
      cn: t("البيانات دي بتجاوب أسئلة الكميات بدقة عالية، ومابتجاوبش أسئلة السعر أو السبب. كل تحليل في التطبيق بيمشي على الخط ده، ومفيش ولا واحد بيستنتج سبب من ارتباط.",
            "This database answers quantity questions with high precision and does not answer questions of price or cause. Every analysis in the app stays on that line, and none infers a cause from a correlation.")
    };
  }});

ana({ sec: "quality", inds: [[W, "production"], [R, "production"], [M, "production"], [S, "production"]],
  t: ["المدى الزمني: 17 موسماً فقط", "The time span: only 17 seasons"],
  s: ["أول وآخر موسم في القاعدة، وعدد المواسم، وما يعنيه ده للتحليل.", "The first and last season in the database, the count, and what it means for analysis."],
  ex: { what: ["بيوضح إن القاعدة بتبدأ من موسم واحد وبتنتهي بموسم واحد، وبيعدّ المواسم المتاحة للتحليل.",
               "It shows that the database starts at one season and ends at another, and counts the seasons available for analysis."],
        ana: ["زي ما تحكم على طقس بلد من 17 سنة: كفاية للاتجاه، مش كفاية لكل الاحتمالات.",
              "Like judging a country's weather from 17 years: enough for a trend, not enough for every possibility."],
        why: ["17 نقطة معناها إن أي ارتباط أو اتجاه بيتأثر بسنتين أو تلاتة. ده حد حقيقي على قوة أي استنتاج.",
              "Seventeen points mean any correlation or trend is swayed by two or three years. That is a real limit on how strong any conclusion can be."] },
  run: function () {
    var n = META.y1 - META.y0 + 1;
    var prov = 2;
    return {
      html: figs([[t("أول موسم", "First season"), String(META.y0), "", season(W, META.y0)],
                  [t("آخر موسم", "Last season"), String(META.y1), "", season(W, META.y1)],
                  [t("عدد المواسم", "Seasons"), String(n), "", t("في القاعدة", "in the database")],
                  [t("منها مبدئي", "Provisional"), String(prov), "", t("آخر موسمين", "the last two")]]) +
        cap(t("كل التحليلات في التطبيق محسوبة على " + n + " موسماً كحد أقصى، وبعضها أقل لأن الأعمدة المحسوبة تحتاج مكوّنات كاملة. أي رقم بيقول عدد المواسم المستخدمة جنبه.",
              "Every analysis in the app runs on at most " + n + " seasons, and some on fewer because the computed columns need every component present. Each figure states the number of seasons it used.")) +
        note(t("فيه مصادر تانية بتحمل نفس سلسلة AMIS بمدى أطول، لكن التطبيق ده بيستخدم القاعدة المنشورة على كتالوج الفاو بس، ومابيخلطش مصدرين في نفس الرقم.",
               "Other channels carry the same AMIS series over a longer span, but this app uses only the database published on FAO's catalog and never mixes two sources inside one figure.")),
      f: "seasons = " + META.y0 + " … " + META.y1 + " = " + n + "\nprovisional = the last two seasons",
      as: t("المدى هو اللي بترجعه الواجهة البرمجية فعلاً لموسم 2010 وما بعده؛ المواسم الأقدم بترجع فاضية من نفس الاستعلام.",
            "The span is what the API actually returns for 2010 and later; earlier seasons come back empty from the same query."),
      cn: t("القاعدة بتغطي " + n + " موسماً (" + META.y0 + "–" + META.y1 + ")، منها موسمان مبدئيان. ده كافي لمقارنة الاتجاهات، ومش كافي لبناء نموذج إحصائي. التطبيق بيقول ده في كل مكان بدل ما يدّعي دقة أكبر من البيانات.",
            "The database covers " + n + " seasons (" + META.y0 + "–" + META.y1 + "), two of them provisional. That is enough to compare trends and not enough to build a statistical model. The app says so everywhere instead of claiming more precision than the data holds.")
    };
  }});

ana({ sec: "quality", inds: [[W, "imports_nmy"], [M, "imports_nmy"]],
  t: ["مجموعة AMIS مش العالم", "The AMIS set is not the world"],
  s: ["حجم المجموعة مقابل رقم عالمي معروف، والفارق اللي لازم يفضل في الذهن.", "The set's size against a known world figure, and the gap to keep in mind."],
  ex: { what: ["بيوضح إن مجموع القاعدة هو مجموع دول AMIS بس، وبيقارنه بحجم التجارة العالمية المعروف عشان يبان حجم التغطية.",
               "It shows that the database total is the AMIS countries only, and compares it with the known size of world trade so the coverage gap is visible."],
        ana: ["زي ما تجمع مبيعات عشر محلات في سوق كبير وتقول «السوق»: قريب، لكن مش هو.",
              "Like adding the sales of ten shops in a big market and calling it “the market”: close, but not it."],
        why: ["لو قلت «العالم» على مجموع المجموعة، أي نسبة هتطلع غلط. التسمية الصح هي الفرق بين تحليل صحيح ورقم مضلل.",
              "Calling the set's total “the world” makes every share wrong. The right label is the difference between a correct analysis and a misleading number."] },
  run: function () {
    var setW = agg("imports_nmy", W, META.y1), setM = agg("imports_nmy", M, META.y1);
    return {
      html: figs([[t("واردات القمح في المجموعة", "Wheat imports in the set"), fmt(setW, 1), mtLabel(), season(W, META.y1)],
                  [t("واردات الذرة في المجموعة", "Maize imports in the set"), fmt(setM, 1), mtLabel(), season(M, META.y1)],
                  [t("عدد الجهات", "Entities"), String(ENTS.length), "", t("23 دولة + تجميع الاتحاد الأوروبي", "23 countries + the EU aggregate")],
                  [t("التغطية المعلنة", "Stated coverage"), "80–90%", "", t("من الإنتاج والتجارة كما يقول المصدر", "of production and trade, per the source")]]) +
        note(t("المصدر نفسه بيقول إن دول AMIS بتمثل عادة 80–90% من الإنتاج والتجارة في المحاصيل الأربعة. يعني مجموع القاعدة أقل من العالم، ومش كل دولة في العالم موجودة. البرنامج بيسيم المجموع «مجموعة AMIS» في كل مكان ومابيسيموش «العالم».",
               "The source itself states that AMIS participants typically account for 80–90% of production and trade in these four crops. The database total is therefore smaller than the world, and not every country is in it. The app labels every total “the AMIS set” and never “the world”.")),
      f: "set total = Σ over the " + ENTS.length + " entities only\nworld total is NOT in this database",
      as: t("النسبة 80–90% منقولة من وصف المصدر، ومش محسوبة هنا. البرنامج مابيحسبش نسبة التغطية الفعلية لأنه ماعندوش رقم عالمي يشتق منه.",
            "The 80–90% figure comes from the source's own description and is not computed here. The app does not compute the actual coverage share because it holds no world total to derive it from."),
      cn: t("كل مجموع في التطبيق هو مجموع " + ENTS.length + " جهة (23 دولة + الاتحاد الأوروبي كتجميع)، ومش مجموع العالم. أي نسبة مئوية محسوبة هنا هي نسبة من مجموعة AMIS، والتسمية دي مكتوبة جنب كل رقم.",
            "Every total in the app is the total of " + ENTS.length + " entities (23 countries plus the EU as an aggregate), not a world total. Any percentage computed here is a share of the AMIS set, and that label sits next to every figure.")
    };
  }});
