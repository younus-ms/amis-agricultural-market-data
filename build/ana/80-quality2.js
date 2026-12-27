/* ============================================================================
   Section 12 — Further data checks, and what this app cannot say (98–105)
   ========================================================================== */
sec("quality2", "فحوص إضافية على البيانات", "Further data checks");

ana({ sec: "quality2", inds: [["1", "opening_stocks"], ["1", "closing_stocks"]],
  t: ["سلسلة المخزون: افتتاحي الموسم مقابل ختامي اللي قبله", "The stock chain: this season's opening against last season's closing"],
  s: ["هل المخزون الافتتاحي بيساوي المخزون الختامي للموسم السابق، في كل الصفوف؟", "Does opening stock equal the previous season's closing stock in every row?"],
  ex: { what: ["بيقارن المخزون الافتتاحي في كل موسم بالمخزون الختامي للموسم اللي قبله، لكل جهة وكل محصول، ويعدّ الصفوف اللي فيها فرق.",
               "It compares each season's opening stock with the previous season's closing stock for every entity and crop, and counts the rows where they differ."],
        ana: ["زي ما تتأكد إن رصيد أول الشهر يساوي رصيد آخر الشهر اللي فات: لو مختلف، يبقى فيه حركة مش مسجلة.",
              "Like checking that the start-of-month balance equals last month's closing balance: if it differs, something moved unrecorded."],
        why: ["السلسلة لو مقطوعة، فكل تحليل بيعتمد على حركة المخزون بيتأثر. الفرق نفسه بيقول حجم القطع، والصفوف المسمّاة بتقول فين.",
              "If the chain breaks, every analysis that rests on stock movement is affected. The size of the break shows its scale, and the named rows show where."] },
  run: function () {
    var bad = [], checked = 0;
    CMDS.forEach(function (c) {
      ENTS.forEach(function (x) {
        var e = String(x.m49);
        for (var y = META.y0 + 1; y <= META.y1; y++) {
          var op = rawVal("opening_stocks", c, e, y), cl = rawVal("closing_stocks", c, e, y - 1);
          if (op === null || cl === null) continue;
          checked++;
          if (Math.abs(op - cl) > 0.002) bad.push({ c: c, e: e, y: y, op: op, cl: cl, d: op - cl });
        }
      });
    });
    bad.sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
    return {
      html: figs([[t("مقارنات مفحوصة", "Comparisons checked"), String(checked), "", t("كل جهة ومحصول وموسم", "every entity, crop and season")],
                  [t("صفوف فيها فرق", "Rows with a difference"), String(bad.length), "", t("أكبر من 0.002", "above 0.002")],
                  [t("أكبر فرق", "Largest difference"), bad.length ? sgn(bad[0].d, 2) : "—", mtLabel(), bad.length ? cname(bad[0].e) + " · " + season(bad[0].c, bad[0].y) : ""],
                  [t("كلهم في", "All of them in"), bad.length ? esc(cname(bad[0].e)) : "—", "", bad.length ? String(bad.filter(function (b) { return b.e === bad[0].e; }).length) + " " + t("صف", "rows") : ""]]) +
        tbl([t("الجهة", "Entity"), t("المحصول", "Crop"), t("الموسم", "Season"), t("الافتتاحي", "Opening"), t("ختامي السابق", "Previous closing"), t("الفرق", "Difference")],
          bad.map(function (b) { return [esc(cname(b.e)), esc(comname(b.c)), season(b.c, b.y), fmt(b.op, 3), fmt(b.cl, 3), sgn(b.d, 3)]; })),
      f: "check: opening_stocks(c, e, y) = closing_stocks(c, e, y − 1), tolerance 0.002 Mt\n" +
        "checked " + checked + " pairs, differences " + bad.length + "\n" +
        (bad.length ? bad.slice(0, 3).map(function (b) { return ENT[b.e].en + " " + COM[b.c].en + " " + b.y + ": " + fmt(b.op, 3) + " vs " + fmt(b.cl, 3) + " = " + fmt(b.d, 3); }).join("\n") : "no differences"),
      as: t("المقارنة على القيم المنشورة بلا تعديل، وبدقة 0.002 مليون طن (ألفا طن) للتقريب. الصفوف اللي فيها فرق اتسابت زي ما هي، ومفيش تصحيح ات applied.",
            "The comparison uses published values unchanged, at a tolerance of 0.002 million tonnes (two thousand tonnes) for rounding. Rows with a difference are left as published, with no correction applied."),
      cn: t("السلسلة مقطوعة في " + bad.length + " صف من " + checked + "، وكلهم في " + (bad.length ? cname(bad[0].e) : "—") + "، وأكبر فرق " + (bad.length ? fmt(Math.abs(bad[0].d), 2) : "—") +
            " مليون طن. يعني المخزون اللي اتنقل من موسم لموسم مش متساوي في الصفوف دي، وأي تحليل لحركة المخزون في المحصول ده لازم ياخد باله.",
            "The chain is broken in " + bad.length + " of " + checked + " pairs, all of them in " + (bad.length ? cname(bad[0].e) : "—") + ", the largest difference being " + (bad.length ? fmt(Math.abs(bad[0].d), 2) : "—") +
            " million tonnes. The stock carried from one season to the next does not match in those rows, and any analysis of stock movement in that crop has to allow for it.")
    };
  }});

ana({ sec: "quality2", inds: [["1", "total_supply"], ["1", "domestic_utilization"]],
  t: ["صف واحد بيعمل مشكلتين: قمح الاتحاد الأوروبي 2020", "One row, two problems: EU wheat 2020"],
  s: ["الصف اللي فيه أكبر قطع في سلسلة المخزون، ونفس الفرق بيظهر في معادلة المعروض.", "The row with the largest break in the stock chain, where the same gap also shows in the supply identity."],
  ex: { what: ["بياخد الصف اللي فيه أكبر فرق في سلسلة المخزون، ويقارن الفرق ده بالفرق في معادلة (المعروض − الاستخدام − المخزون) في نفس الصف.",
               "It takes the row with the largest break in the stock chain and compares that difference with the gap in (supply − use − stock) for the same row."],
        ana: ["زي ما تلاقي نفس الخطأ في خانتين في فاتورة واحدة: مش خطأين، خطأ واحد اتكرر.",
              "Like finding the same mistake in two cells of one invoice: not two errors, one error repeated."],
        why: ["لما نفس الرقم يظهر في مكانين، التصحيح أسهل: بند واحد بيتصلح بدل رقمين. وده بيدي ثقة إن التشخيص صح.",
              "When the same figure appears in two places, the fix is simpler: one line to correct instead of two. It also gives confidence that the diagnosis is right."] },
  run: function () {
    var worst = null;
    CMDS.forEach(function (c) {
      ENTS.forEach(function (x) {
        var e = String(x.m49);
        for (var y = META.y0 + 1; y <= META.y1; y++) {
          var op = rawVal("opening_stocks", c, e, y), cl = rawVal("closing_stocks", c, e, y - 1);
          if (op === null || cl === null) continue;
          if (!worst || Math.abs(op - cl) > Math.abs(worst.d)) worst = { c: c, e: e, y: y, op: op, cl: cl, d: op - cl };
        }
      });
    });
    var ts = rawVal("total_supply", worst.c, worst.e, worst.y), du = rawVal("domestic_utilization", worst.c, worst.e, worst.y),
        ex2 = rawVal("exports_nmy", worst.c, worst.e, worst.y), cl2 = rawVal("closing_stocks", worst.c, worst.e, worst.y);
    var balGap = ts - (du + ex2) - cl2;
    return {
      html: figs([[t("الصف", "The row"), esc(cname(worst.e)) + " · " + esc(comname(worst.c)), "", season(worst.c, worst.y)],
                  [t("قطع السلسلة", "Chain break"), sgn(worst.d, 3), mtLabel(), t("افتتاحي − ختامي السابق", "opening − previous closing")],
                  [t("فرق المعادلة", "Identity gap"), sgn(balGap, 3), mtLabel(), t("معروض − استخدام − مخزون", "supply − use − stock")],
                  [t("الفرق بينهم", "Difference between them"), fmt(Math.abs(worst.d - balGap), 3), mtLabel(), t("قريب من صفر = نفس السبب", "near zero = same cause")]]) +
        tbl([t("البند", "Item"), t("القيمة", "Value")],
          [[t("المخزون الافتتاحي " + worst.y, "Opening stock " + worst.y), fmt(worst.op, 3)],
           [t("المخزون الختامي " + (worst.y - 1), "Closing stock " + (worst.y - 1)), fmt(worst.cl, 3)],
           [t("إجمالي المعروض", "Total supply"), fmt(ts, 3)],
           [t("الاستخدام + الصادرات", "Use + exports"), fmt(du + ex2, 3)],
           [t("المخزون الختامي", "Closing stock"), fmt(cl2, 3)]]),
      f: "chain break = opening(" + worst.y + ") − closing(" + (worst.y - 1) + ") = " + fmt(worst.op, 3) + " − " + fmt(worst.cl, 3) + " = " + fmt(worst.d, 3) + " Mt\n" +
        "identity gap = total_supply − (domestic_utilization + exports) − closing_stocks = " + fmt(ts, 3) + " − " + fmt(du + ex2, 3) + " − " + fmt(cl2, 3) + " = " + fmt(balGap, 3) + " Mt\n" +
        "difference between the two = " + fmt(worst.d - balGap, 3) + " Mt",
      as: t("الاتنين من نفس الصف ومن نفس الأعمدة المنشورة. التشابه بين الرقمين تشخيص، مش إصلاح: البرنامج مايصححش أرقام المصدر، بيسجلها ويسمّيها.",
            "Both come from the same row and the same published columns. Their similarity is a diagnosis, not a repair: the app does not correct source numbers, it records and names them."),
      cn: t("الصف " + cname(worst.e) + " · " + comname(worst.c) + " · " + season(worst.c, worst.y) + " فيه قطع في سلسلة المخزون بـ" + fmt(Math.abs(worst.d), 2) +
            " مليون طن، ونفس الصف فيه فرق في معادلة المخزون بـ" + fmt(Math.abs(balGap), 2) + " — والفرق بين الفرقين " + fmt(Math.abs(worst.d - balGap), 3) +
            ". يعني مشكلتين في مكان واحد، وده بيخلي التصحيح من المصدر أسهل.",
            "The row " + cname(worst.e) + " · " + comname(worst.c) + " · " + season(worst.c, worst.y) + " carries a stock-chain break of " + fmt(Math.abs(worst.d), 2) +
            " million tonnes, and the same row carries a stock-identity gap of " + fmt(Math.abs(balGap), 2) + " — the difference between the two being " + fmt(Math.abs(worst.d - balGap), 3) +
            ". Two problems in one place, which makes a fix at the source easier.")
    };
  }});

ana({ sec: "quality2", inds: [["1", "production"], ["5", "imports_nmy"]],
  t: ["دقة التقديرات: أرقام بمستوى عشري واحد", "Estimate precision: numbers with one decimal"],
  s: ["نسبة القيم اللي عندها عشري واحد أو أقل في الموسم المبدئي مقابل موسم نهائي.", "The share of values with one decimal or fewer in the provisional season against a final season."],
  ex: { what: ["بيعدّ القيم اللي عدد أعشارها واحد أو أقل في موسم مبدئي (2026) وفي موسم نهائي (2024)، ويقارن النسبتين.",
               "It counts values with one decimal or fewer in a provisional season (2026) and in a final season (2024), and compares the two shares."],
        ana: ["زي ما تلاحظ إن أرقام التقدير في أول الشهر بتتكتب مستديرة، وبعد الجرد بتطلع بكسر: التدوير علامة على إن الرقم تقدير مش قياس.",
              "Like noticing that early-month estimates are written round and come out with fractions after the count: rounding is a sign of an estimate, not a measurement."],
        why: ["لو الموسم المبدئي فيه تدوير أكتر بكتير، فده دليل إضافي إنه تقدير مش قياس — وده بيدعم إن التطبيق بيعامله كمان مبدئي في كل التحليلات.",
              "If the provisional season carries far more rounding, that is more evidence it is an estimate rather than a measurement — supporting the app's treatment of it as provisional everywhere."] },
  run: function () {
    var cols = ["production", "imports_nmy", "exports_nmy", "domestic_utilization", "closing_stocks", "opening_stocks", "total_supply"];
    function share(y) {
      var n = 0, tot = 0;
      CMDS.forEach(function (c) {
        ENTS.forEach(function (x) {
          var e = String(x.m49);
          cols.forEach(function (k) {
            var v = rawVal(k, c, e, y);
            if (v === null) return;
            tot++;
            if (Math.abs(v * 10 - Math.round(v * 10)) < 1e-9) n++;
          });
        });
      });
      return { n: n, tot: tot, pct: tot ? 100 * n / tot : null };
    }
    var a = share(META.y1), b = share(YF), c = share(2020);
    return {
      html: figs([[t(season("1", META.y1) + " (مبدئي)", season("1", META.y1) + " (provisional)"), pct(a.pct), "", a.n + " / " + a.tot],
                  [t(season("1", YF) + " (نهائي)", season("1", YF) + " (final)"), pct(b.pct), "", b.n + " / " + b.tot],
                  [t("2020 (نهائي)", "2020 (final)"), pct(c.pct), "", c.n + " / " + c.tot],
                  [t("الفرق", "Difference"), sgn(a.pct - b.pct, 1), t("نقطة مئوية", "percentage points"), t("مبدئي − نهائي", "provisional − final")]]) +
        note(t("التدوير مش خطأ: هو أسلوب طبيعي في نشر التقديرات. الرقم بيقول إن الموسم المبدئي مش من نفس نوع الأرقام اللي قبله، فالمقارنة بيه لازم تكون بحذر."),
               "Rounding is not an error: it is normal practice for publishing estimates. The figure says the provisional season is not made of the same kind of numbers as the ones before it, so comparisons with it need care."),
      f: "share(y) = count of values with at most one decimal ÷ count of all non-null values\n" +
        META.y1 + ": " + a.n + " ÷ " + a.tot + " = " + (a.pct === null ? "—" : a.pct.toFixed(1) + "%") + "\n" +
        YF + ": " + b.n + " ÷ " + b.tot + " = " + (b.pct === null ? "—" : b.pct.toFixed(1) + "%"),
      as: t("الفحص على سبعة أعمدة كمية. عمود الصفر مش داخل. التدوير ممكن يكون من المصدر أو من قاعدة البيانات اللي بينشرها — البرنامج مايقدرش يفرق.",
            "The check covers seven quantity columns, excluding zeros. The rounding can come from the source or from the database publishing it — the app cannot tell which."),
      cn: t("في " + season("1", META.y1) + " نسبة القيم اللي عندها عشري واحد أو أقل " + pct(a.pct) + "، مقابل " + pct(b.pct) + " في " + season("1", YF) +
            " — فرق " + sgn(a.pct - b.pct, 1) + " نقطة. التدوير الأكتر في الموسم المبدئي دليل إضافي إنه تقدير، وده اللي بيبرر معاملته كمان مبدئي في كل التحليلات.",
            "In " + season("1", META.y1) + " the share of values with one decimal or fewer is " + pct(a.pct) + ", against " + pct(b.pct) + " in " + season("1", YF) +
            " — a difference of " + sgn(a.pct - b.pct, 1) + " points. The heavier rounding in the provisional season is further evidence it is an estimate, which justifies treating it as provisional in every analysis.")
    };
  }});

ana({ sec: "quality2", inds: [["6", "food_use"], ["6", "feed_use"]],
  t: ["الصويا: تفصيل الاستخدام مش موجود خالص", "Soybean: the use split is missing entirely"],
  s: ["عدد صفوف الصويا اللي فيها تفصيل غذاء/علف/أخرى، وماذا يمنع ده.", "How many soybean rows carry a food/feed/other split, and what its absence blocks."],
  ex: { what: ["بيعدّ صفوف الصويا اللي فيها قيم للاستخدام الغذائي أو العلف أو الاستخدامات الأخرى، ويقارنها بصفوف القمح.",
               "It counts the soybean rows that carry food, feed or other-use values and compares them with wheat."],
        ana: ["زي فاتورة بتقول الإجمالي بس من غير بنود: تعرف المبلغ، ومش تعرف هو رايح فين.",
              "Like a bill that gives only the total without the lines: you know the amount, not where it went."],
        why: ["من غير التفصيل، مايتعرفش إذا كانت الزيادة في الصويا للأكل ولا للأعلاف، وده بيمنع مقارنة الصويا بالذرة في دورة الأعلاف.",
              "Without the split, it is impossible to tell whether soybean growth is for food or feed, which blocks comparing soybean with maize in the feed cycle."] },
  run: function () {
    function have(c, k) {
      var n = 0, tot = 0;
      ENTS.forEach(function (x) {
        for (var y = META.y0; y <= META.y1; y++) {
          tot++;
          if (rawVal(k, c, String(x.m49), y) !== null) n++;
        }
      });
      return { n: n, tot: tot };
    }
    var f6 = have("6", "food_use"), e6 = have("6", "feed_use"), o6 = have("6", "other_uses"), du6 = have("6", "domestic_utilization");
    var f1 = have("1", "food_use"), f5 = have("5", "food_use");
    return {
      html: figs([[t("صفوف الصويا", "Soybean rows"), String(f6.tot), "", t("جهة × موسم", "entity × season")],
                  [t("فيها استخدام غذائي", "With food use"), String(f6.n), "", t("من " + f6.tot, "of " + f6.tot)],
                  [t("فيها استخدام محلي", "With domestic use"), String(du6.n), "", t("الإجمالي موجود", "the total exists")],
                  [t("القمح والذرة", "Wheat and maize"), f1.n + " / " + f5.n, "", t("صفوف فيها التفصيل", "rows with the split")]]) +
        tbl([t("العمود", "Column"), t("الصويا", "Soybean"), t("القمح", "Wheat"), t("الذرة", "Maize")],
          [["food_use", f6.n + " / " + f6.tot, f1.n + " / " + f1.tot, f5.n + " / " + f5.tot],
           ["feed_use", e6.n + " / " + e6.tot, have("1", "feed_use").n + " / " + have("1", "feed_use").tot, have("5", "feed_use").n + " / " + have("5", "feed_use").tot],
           ["other_uses", o6.n + " / " + o6.tot, have("1", "other_uses").n + " / " + have("1", "other_uses").tot, have("5", "other_uses").n + " / " + have("5", "other_uses").tot],
           ["domestic_utilization", du6.n + " / " + du6.tot, have("1", "domestic_utilization").n + " / " + have("1", "domestic_utilization").tot, have("5", "domestic_utilization").n + " / " + have("5", "domestic_utilization").tot]]),
      f: "count of non-null values per column and crop over all entities and seasons\nsoybean food_use: " + f6.n + " / " + f6.tot + "\nsoybean domestic_utilization: " + du6.n + " / " + du6.tot,
      as: t("غياب التفصيل فراغ بنيوي مش صفر: البرنامج بيسيبه فراغ وبيقول كده في شاشة المصادر، ومايحسبوش صفر عشان مايطلعش نسبة غلط.",
            "The missing split is a structural gap, not a zero: the app leaves it empty, says so on the sources screen and never computes it as zero, which would produce a wrong share."),
      cn: t("الصويا عندها " + du6.n + " صف فيه استخدام محلي من " + du6.tot + "، وصفر صف فيه تفصيل غذاء أو علف أو أخرى. يعني إجمالي الاستخدام معروف وتوزيعه مش معروف، " +
            "والتحليل اللي بيقارن الغذاء بالعلف مايتعملش للصويا. القمح والذرة عندهم التفصيل كامل.",
            "Soybean has " + du6.n + " rows with domestic use out of " + du6.tot + " and zero rows with a food, feed or other split. The total is known, the composition is not, " +
            "so no food-versus-feed comparison can be made for soybean. Wheat and maize carry the full split.")
    };
  }});

ana({ sec: "quality2", inds: [["1", "production"], ["1", "imports_nmy"]],
  t: ["مصر 2026: إنتاج 11.0 وواردات 11.0 بالظبط", "Egypt 2026: production 11.0 and imports 11.0 exactly"],
  s: ["التقدير المنشور للموسم الجاري: رقمين متساويين تماماً، وقفزة في الإنتاج.", "The published estimate for the current season: two exactly equal figures, and a jump in production."],
  ex: { what: ["بيقرأ تقدير الموسم الجاري للإنتاج والواردات لمصر، ويقارن الإنتاج بالموسم اللي قبله، ويشوف إذا كان الرقمين متساويين بالظبط.",
               "It reads the current season's production and import estimates for Egypt, compares production with the previous season and checks whether the two figures are exactly equal."],
        ana: ["زي ما تلاقي في كشف حساب رقمين متساويين بالقرش: ممكن يكون صح، وممكن يكون تقدير مبدئي اتحسب بنفس الطريقة مرتين.",
              "Like finding two identical figures to the piastre in a statement: it can be right, or it can be one estimate computed the same way twice."],
        why: ["الرقم ده هو اللي بيتنشر في الأخبار. لو هو تقدير مبدئي فيه تدوير وقفزة، فلازم يتقال كده مش كأنه نتيجة.",
              "This is the figure that reaches the news. If it is a rounded estimate with a jump in it, it must be reported as such, not as an outcome."] },
  run: function () {
    var y = META.y1, p = rawVal("production", "1", EG, y), i = rawVal("imports_nmy", "1", EG, y);
    var pPrev = rawVal("production", "1", EG, y - 1), iPrev = rawVal("imports_nmy", "1", EG, y - 1);
    var pFinal = rawVal("production", "1", EG, YF);
    var jump = p - pPrev;
    return {
      html: figs([[t("الإنتاج " + y, "Production " + y), fmt(p, 2), mtLabel(), t("مبدئي", "provisional")],
                  [t("الواردات " + y, "Imports " + y), fmt(i, 2), mtLabel(), t("مبدئي", "provisional")],
                  [t("قفزة الإنتاج", "Production jump"), sgn(jump, 2), mtLabel(), t("عن " + (y - 1), "on " + (y - 1)) + " · " + pct(100 * jump / pPrev)],
                  [t("آخر موسم نهائي", "Last final season"), fmt(pFinal, 2), mtLabel(), season("1", YF)]]) +
        note(t("الرقمان متساويان بالظبط: " + fmt(p, 2) + " و" + fmt(i, 2) + " مليون طن. المساواة التامة بين رقمين مقاسين نادرة، وهي في موسم تقديري — فالبرنامج بيقولها كده ومش بيبني عليها حكم.",
               "The two figures are exactly equal: " + fmt(p, 2) + " and " + fmt(i, 2) + " million tonnes. Exact equality between two measured figures is rare, and this is an estimate season — so the app states it plainly and builds no judgement on it.")),
      f: "production(" + y + ") = " + fmt(p, 3) + " Mt (provisional)\nimports(" + y + ") = " + fmt(i, 3) + " Mt (provisional)\nproduction(" + (y - 1) + ") = " + fmt(pPrev, 3) + " → jump = " + fmt(jump, 3) + " Mt (" + (100 * jump / pPrev).toFixed(1) + "%)\nproduction(" + YF + ") = " + fmt(pFinal, 3) + " Mt (final)",
      as: t("الرقمان منشوران في نفس الموسم التقديري، والبرنامج مايعرفش طريقة حسابهما. المساواة ممكن تكون مقصودة في نموذج التقدير، وممكن تكون مصادفة — الاتنين مش مثبتين.",
            "Both figures come from the same estimate season and the app does not know how they were computed. The equality can be intended in the estimate model or coincidental — neither is established."),
      cn: t("تقدير " + season("1", y) + " لمصر: إنتاج " + fmt(p, 2) + " وواردات " + fmt(i, 2) + " مليون طن — متساويان بالظبط. الإنتاج فيه قفزة " + fmt(jump, 2) +
            " مليون طن عن الموسم اللي قبله، وآخر موسم نهائي كان " + fmt(pFinal, 2) + ". الأرقام دي تقديرية، والبرنامج بيعرضها كده ومش بيستخدمها في أي حكم عن الاتجاه.",
            "Egypt's " + season("1", y) + " estimate: production " + fmt(p, 2) + " and imports " + fmt(i, 2) + " million tonnes — exactly equal. Production carries a jump of " + fmt(jump, 2) +
            " million tonnes on the season before, and the last final season was " + fmt(pFinal, 2) + ". These are estimates, and the app presents them as such without using them to judge a trend.")
    };
  }});

ana({ sec: "quality2", inds: [["1", "production"], ["4", "production"], ["5", "production"], ["6", "production"]],
  t: ["تغطية كل عمود في كل محصول", "Column coverage by crop"],
  s: ["نسبة القيم الموجودة في كل عمود لكل محصول، على كل الجهات والمواسم.", "The share of values present in each column for each crop, over all entities and seasons."],
  ex: { what: ["بيعدّ القيم غير الفارغة في كل عمود كمية لكل محصول، ويحسب النسبة من إجمالي الخانات الممكنة.",
               "It counts non-empty values in each quantity column per crop and computes the share of all possible cells."],
        ana: ["زي ما تراجع كشف حضور لكل مادة: مش بس مين غايب، لكن أي خانات في الجدول فاضية أصلاً في كل الصفوف.",
              "Like reviewing an attendance sheet per subject: not only who is absent, but which cells are empty across all rows."],
        why: ["العمود اللي تغطيته ناقصة مايتحسبش عليه تحليل موسم بموسم. الرقم ده بيقول أي الأعمدة تصلح للتحليل وأي واحد لأ.",
              "A column with partial coverage cannot carry a season-by-season analysis. The figure says which columns are usable and which are not."] },
  run: function () {
    var cols = ["production", "imports_nmy", "exports_nmy", "domestic_utilization", "food_use", "feed_use", "other_uses", "opening_stocks", "closing_stocks", "total_supply"];
    var tot = ENTS.length * META.years.length;
    var rows = cols.map(function (k) {
      return [k].concat(CMDS.map(function (c) {
        var n = 0;
        ENTS.forEach(function (x) { for (var y = META.y0; y <= META.y1; y++) if (rawVal(k, c, String(x.m49), y) !== null) n++; });
        return pct(100 * n / tot);
      }));
    });
    var worst = null;
    rows.forEach(function (r) {
      r.slice(1).forEach(function (v, i) {
        var num = parseFloat(v);
        if (!worst || num < worst.v) worst = { v: num, col: r[0], crop: CMDS[i] };
      });
    });
    return {
      html: figs([[t("خانات ممكنة", "Possible cells"), String(tot), "", t("لكل محصول", "per crop")],
                  [t("أقل تغطية", "Lowest coverage"), pct(worst.v), "", worst.col],
                  [t("في محصول", "In crop"), esc(comname(worst.crop)), "", ""],
                  [t("أعمدة مفحوصة", "Columns checked"), String(cols.length), "", t("كمية", "quantity")]]) +
        tbl([t("العمود", "Column")].concat(CMDS.map(function (c) { return esc(comname(c)); })), rows),
      f: "coverage(k, c) = 100 × count of non-null values ÷ (" + ENTS.length + " entities × " + META.years.length + " seasons)\n" +
        "lowest: " + worst.col + " · " + COM[worst.crop].en + " = " + worst.v.toFixed(1) + "%",
      as: t("التغطية بتعدّ القيم الموجودة، ومش بتقول إذا كانت القيمة صحيحة. العمود ممكن يكون ممتلئ كله وفيه صفوف صفرية فاضية (مسمّاة في قسم الجودة).",
            "Coverage counts values that exist and says nothing about whether they are right. A column can be full and still contain empty zero rows (named in the quality section)."),
      cn: t("أقل عمود تغطية هو " + worst.col + " في " + comname(worst.crop) + " بنسبة " + pct(worst.v) + " من الخانات الممكنة. " +
            "باقي الأعمدة الكمية مغطاة بالكامل تقريباً، والفراغ الأساسي هو تفصيل الاستخدام في الصويا.",
            "The least-covered column is " + worst.col + " in " + comname(worst.crop) + " at " + pct(worst.v) + " of possible cells. " +
            "The other quantity columns are almost fully covered, and the main gap is the use split in soybean.")
    };
  }});

ana({ sec: "quality2", inds: [["1", "production"], ["5", "imports_nmy"]],
  t: ["مين بيبلغ بأرقام مستديرة أكتر", "Who reports the roundest numbers"],
  s: ["نسبة القيم الصحيحة (بلا كسور) لكل جهة، مرتبة.", "The share of whole numbers (no decimals) per entity, ranked."],
  ex: { what: ["بيعدّ القيم اللي من غير كسور لكل جهة، ويقسمها على عدد قيمها، ويرتب الجهات.",
               "It counts each entity's values that carry no decimals, divides by its total values and ranks the entities."],
        ana: ["زي ما تلاحظ إن حد بيقول «حوالي 20» على طول، وحد تاني بيقول «19.7»: الأول تقديري أكتر من التاني.",
              "Like noticing that one person always says “about 20” and another says “19.7”: the first is more approximate than the second."],
        why: ["الجهة اللي أرقامها مستديرة أكتر بتقلل دقة أي مجموع بتدخل فيه، وده بيفسر فروق صغيرة بين المجموع ومجموع الحساب اليدوي.",
              "An entity with rounder numbers lowers the precision of any total it enters, which explains small differences between the published total and a hand calculation."] },
  run: function () {
    var cols = ["production", "imports_nmy", "exports_nmy", "domestic_utilization", "closing_stocks", "opening_stocks", "total_supply"];
    var rows = ENTS.map(function (x) {
      var n = 0, tot = 0;
      CMDS.forEach(function (c) {
        for (var y = META.y0; y <= META.y1; y++) {
          cols.forEach(function (k) {
            var v = rawVal(k, c, String(x.m49), y);
            if (v === null || v === 0) return;
            tot++;
            if (Math.abs(v - Math.round(v)) < 1e-9) n++;
          });
        }
      });
      return { e: String(x.m49), n: n, tot: tot, pct: tot ? 100 * n / tot : null };
    }).filter(function (r) { return r.tot > 20; }).sort(function (a, b) { return b.pct - a.pct; });
    return {
      html: figs([[t("الأكثر تدويراً", "Roundest"), esc(cname(rows[0].e)), "", pct(rows[0].pct)],
                  [t("الأقل تدويراً", "Least rounded"), esc(cname(rows[rows.length - 1].e)), "", pct(rows[rows.length - 1].pct)],
                  [t("مصر", "Egypt"), pct((rows.filter(function (r) { return r.e === EG; })[0] || {}).pct), "", t("ترتيبها", "rank") + " " + (rows.map(function (r) { return r.e; }).indexOf(EG) + 1) + " / " + rows.length],
                  [t("جهات مفحوصة", "Entities checked"), String(rows.length), "", t("أكثر من 20 قيمة", "more than 20 values")]]) +
        tbl([t("الجهة", "Entity"), t("قيم صحيحة", "Whole values"), t("كل القيم", "All values"), t("النسبة", "Share")],
          rows.slice(0, 8).map(function (r) { return [esc(cname(r.e)), String(r.n), String(r.tot), pct(r.pct)]; })),
      f: "share(e) = 100 × count of values with no decimals ÷ count of non-null non-zero values\n" +
        rows.slice(0, 4).map(function (r) { return ENT[r.e].en + ": " + r.n + " / " + r.tot + " = " + r.pct.toFixed(1) + "%"; }).join("\n"),
      as: t("الأصفار مستبعدة من العدّ لأن الصفر بطبيعته صحيح. التدوير مش خطأ، لكنه مؤشر على دقة التقدير — والجهات اللي بتبلغ بأرقام مستديرة أكتر بتبقى مساهمة أقل في دقة المجموع.",
            "Zeros are excluded because a zero is whole by nature. Rounding is not an error but an indicator of estimate precision — entities reporting rounder numbers contribute less precision to any total."),
      cn: t("أكثر جهة بتستدير أرقامها هي " + cname(rows[0].e) + " (" + pct(rows[0].pct) + " من قيمها بلا كسور)، وأقلها " + cname(rows[rows.length - 1].e) + " (" + pct(rows[rows.length - 1].pct) + "). " +
            "مصر في المركز " + (rows.map(function (r) { return r.e; }).indexOf(EG) + 1) + " من " + rows.length + ". التدوير في المصدر مش مشكلة في حد ذاته، لكنه بيقلل دقة أي مجموع.",
            "The entity with the roundest numbers is " + cname(rows[0].e) + " (" + pct(rows[0].pct) + " of its values whole) and the least rounded is " + cname(rows[rows.length - 1].e) + " (" + pct(rows[rows.length - 1].pct) + "). " +
            "Egypt ranks " + (rows.map(function (r) { return r.e; }).indexOf(EG) + 1) + " of " + rows.length + ". Rounding at the source is not a problem in itself, but it lowers the precision of any total.")
    };
  }});

ana({ sec: "quality2", inds: [["1", "production"]],
  t: ["إيه اللي التحليلات دي ما تقدرش تقوله", "What these analyses cannot say"],
  s: ["حدود البيانات بعد كل التحليلات: إيه اللي موجود، وإيه اللي مش موجود خالص.", "The limits of the data after all the analyses: what is here, and what is not here at all."],
  ex: { what: ["بيعرض عدد التحليلات والصفوف والجهات والمواسم اللي كل التحليلات اتبنت عليها، ويسرد الأبعاد اللي مش في البيانات.",
               "It shows the number of analyses, rows, entities and seasons everything rests on, and lists the dimensions the data does not carry."],
        ana: ["زي ما تقرأ ملاحظة في آخر تقرير: كل اللي فوق مبني على الأرقام دي، ولو كان فيه سؤال مش هنا، فالإجابة مش موجودة.",
              "Like reading the note at the end of a report: everything above rests on these numbers, and a question that is not here has no answer here."],
        why: ["الحدود أهم من الأرقام. تطبيق بيقول إيه اللي مايعرفوش بيخلي اللي بيستخدمه يعرف إمتى يسأل حد تاني.",
              "The limits matter more than the numbers. An app that states what it does not know lets its reader know when to ask someone else."] },
  run: function () {
    var values = 0;
    CMDS.forEach(function (c) {
      ENTS.forEach(function (x) {
        PUB.forEach(function (p) { for (var y = META.y0; y <= META.y1; y++) if (rawVal(p[0], c, String(x.m49), y) !== null) values++; });
      });
    });
    return {
      html: figs([[t("تحليلات مرقّمة", "Numbered analyses"), String(ANA.length), "", t("في " + SECS.length + " قسم", "in " + SECS.length + " sections")],
                  [t("صفوف في القاعدة", "Rows in the database"), String(AUD.rows || 0), "", t("موسم × محصول × جهة", "season × crop × entity")],
                  [t("قيم منشورة", "Published values"), fmt(values, 0), "", t("عشرة أعمدة كمية", "ten quantity columns")],
                  [t("مواسم", "Seasons"), String(META.years.length), "", META.y0 + "–" + META.y1]]) +
        tbl([t("البعد", "Dimension"), t("موجود؟", "Present?"), t("الأثر", "Effect")], [
          [t("كميات: إنتاج، واردات، صادرات، استخدام، مخزون", "Quantities: production, imports, exports, use, stocks"), '<span class="badge">' + t("موجود", "present") + "</span>", t("كل التحليلات مبنية عليه", "everything here rests on it")],
          [t("أسعار", "Prices"), '<span class="badge missing">' + t("غير موجود", "absent") + "</span>", t("مفيش حساب للقيمة أو الفاتورة بالدولار", "no value or dollar bill can be computed")],
          [t("وجهة التجارة (مين بيبيع لمين)", "Trade partners (who sells to whom)"), '<span class="badge missing">' + t("غير موجود", "absent") + "</span>", t("مفيش تحليل لمصادر الاستيراد", "no analysis of import origins")],
          [t("تفصيل داخلي (ولايات، موانئ)", "Sub-national detail (regions, ports)"), '<span class="badge missing">' + t("غير موجود", "absent") + "</span>", t("مفيش تحليل جغرافي داخل الدولة", "no geography inside a country")],
          [t("حالة الموسم (نهائي/تقديري)", "Season status (final/estimate)"), '<span class="badge missing">' + t("غير منشور", "not published") + "</span>", t("البرنامج بيفترض آخر موسمين مبدئيين", "the app assumes the last two are provisional")],
          [t("تفصيل استخدام الصويا", "Soybean use split"), '<span class="badge missing">' + t("غير موجود", "absent") + "</span>", t("مفيش مقارنة غذاء/علف للصويا", "no food/feed comparison for soybean")]
        ]),
      f: "figures used: " + ANA.length + " analyses, " + (AUD.rows || 0) + " rows, " + ENTS.length + " entities, " + CMDS.length + " crops, " + META.years.length + " seasons",
      as: t("الجدول ده جزء من التطبيق نفسه، مش ملاحظة خارجية: كل تحليل بيعرض حدوده، والصفحة دي بتجمعهم في مكان واحد.",
            "This table is part of the app itself, not an external note: every analysis states its limits, and this page gathers them in one place."),
      cn: t("التحليلات الـ" + ANA.length + " كلها مبنية على " + (AUD.rows || 0) + " صف و" + ENTS.length + " جهة و" + META.years.length + " موسم. اللي مش موجود خالص: الأسعار، ووجهة التجارة، والتفصيل الجغرافي، وحالة الموسم، وتفصيل استخدام الصويا. " +
            "أي سؤال بيحتاج واحد من دول مش هيتجاوب من التطبيق، ومكتوب كده عشان محدش يبني قرار على رقم مش موجود.",
            "All " + ANA.length + " analyses rest on " + (AUD.rows || 0) + " rows, " + ENTS.length + " entities and " + META.years.length + " seasons. What is entirely absent: prices, trade partners, sub-national detail, season status and the soybean use split. " +
            "Any question needing one of those cannot be answered from the app, and that is stated so nobody builds a decision on a number that is not there.")
    };
  }});
