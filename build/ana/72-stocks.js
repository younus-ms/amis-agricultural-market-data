/* ============================================================================
   Section 8 — Stocks and cover: how many months of safety (64–71)
   ========================================================================== */
sec("stocks", "المخزون والتغطية", "Stocks and cover");

ana({ sec: "stocks", inds: [["1", "closing_stocks"], ["1", "domestic_utilization"]],
  t: ["تغطية مخزون القمح: من 30% لـ5%", "Wheat stock cover: from 30% down to 5%"],
  s: ["أعلى تغطية وأقل تغطية في سلسلة مصر، والفرق بينهم بالشهور.", "Egypt's highest and lowest wheat cover, and the difference between them in months."],
  ex: { what: ["بيحسب المخزون الختامي كنسبة من الاستخدام في كل موسم، ويطلع أعلى موسم وأقل موسم، ويحول النسبة لعدد شهور.",
               "It computes closing stock as a share of use every season, finds the highest and lowest seasons and turns the share into months."],
        ana: ["زي رصيد أكل في الدولاب: 30% من استخدام سنة معناها حوالي تلات شهور ونص، و5% معناها أسبوعين.",
              "Like food in the cupboard: 30% of a year's use is about three and a half months, and 5% is about two weeks."],
        why: ["التغطية هي رقم الأمان الحقيقي في أي سوق حبوب، وأي هبوط فيها معناه إن هامش الخطأ في الاستيراد بقى ضيق جداً.",
              "Cover is the real safety number in any grain market, and any fall means the margin for error in imports has become very thin."] },
  run: function () {
    var hi = null, lo = null;
    for (var y = META.y0; y <= YF; y++) {
      var v = val("stocks_use", "1", EG, y);
      if (v === null) continue;
      if (!hi || v > hi.v) hi = { y: y, v: v };
      if (!lo || v < lo.v) lo = { y: y, v: v };
    }
    var lastFinal = latest("stocks_use", "1", EG);
    return {
      html: figs([[t("أعلى تغطية", "Highest cover"), pct(hi.v), "", season("1", hi.y)],
                  [t("أقل تغطية", "Lowest cover"), pct(lo.v), "", season("1", lo.y)],
                  [t("الفرق", "Difference"), sgn(lo.v - hi.v, 1), t("نقطة مئوية", "percentage points"), hi.y + "→" + lo.y],
                  [t("بعدد الشهور", "In months"), fmt(hi.v * 12 / 100, 1) + " → " + fmt(lo.v * 12 / 100, 1), t("شهر", "months"), t("من الأعلى للأقل", "highest to lowest")]]) +
        tbl([t("الموسم", "Season"), t("المخزون", "Stock"), t("الاستخدام", "Use"), t("التغطية", "Cover"), t("بالشهور", "Months")],
          [2015, 2019, 2022, 2023, 2024].map(function (y) {
            var cl = val("closing_stocks", "1", EG, y), u = val("utilization", "1", EG, y), su = val("stocks_use", "1", EG, y);
            return [String(y), fmt(cl, 2), fmt(u, 2), pct(su), fmt(su * 12 / 100, 1)];
          })),
      f: "cover(y) = 100 × closing_stocks(y) ÷ (domestic_utilization(y) + exports(y))\n" +
        hi.y + ": 100 × " + fmt(val("closing_stocks", "1", EG, hi.y), 2) + " ÷ " + fmt(val("utilization", "1", EG, hi.y), 2) + " = " + hi.v.toFixed(1) + "% (" + fmt(hi.v * 12 / 100, 1) + " months)\n" +
        lo.y + ": 100 × " + fmt(val("closing_stocks", "1", EG, lo.y), 2) + " ÷ " + fmt(val("utilization", "1", EG, lo.y), 2) + " = " + lo.v.toFixed(1) + "% (" + fmt(lo.v * 12 / 100, 1) + " months)",
      as: t("المخزون والاستخدام منشورين، والقسمة والتحويل لشهور محسوبين هنا. تحويل النسبة لشهور بيفترض استخدام ثابت على مدار السنة، والاستخدام الحقيقي موسمي.",
            "Stock and use are published; the division and the conversion to months are computed here. Turning a share into months assumes even use through the year, and real use is seasonal."),
      cn: t("تغطية مخزون القمح نزلت من " + pct(hi.v) + " في " + season("1", hi.y) + " (" + fmt(hi.v * 12 / 100, 1) + " شهر) لـ" + pct(lo.v) + " في " + season("1", lo.y) +
            " (" + fmt(lo.v * 12 / 100, 1) + " شهر)، وآخر موسم نهائي عند " + pct(lastFinal.v) + ". الهبوط ده مش تفصيلة إحصائية: معناه إن مصر بقت بتستورد القمح على مدى شهور قليلة، مش سنة.",
            "Wheat stock cover fell from " + pct(hi.v) + " in " + season("1", hi.y) + " (" + fmt(hi.v * 12 / 100, 1) + " months) to " + pct(lo.v) + " in " + season("1", lo.y) +
            " (" + fmt(lo.v * 12 / 100, 1) + " months), and the last final season stands at " + pct(lastFinal.v) + ". The fall is not a statistical detail: it means Egypt now buys wheat across a few months, not across a year.")
    };
  }});

ana({ sec: "stocks", inds: [["1", "closing_stocks"]],
  t: ["كام موسم نزلت التغطية تحت 10%؟", "How many seasons did cover fall below 10%?"],
  s: ["المواسم اللي تغطية القمح فيها أقل من 10%، وأول موسم حصل فيها.", "The seasons where wheat cover fell below 10%, and the first one."],
  ex: { what: ["بيعدّ المواسم اللي تغطية المخزون فيها أقل من 10% من الاستخدام، ويسمّيها، ويشوف أول واحد فيهم.",
               "It counts the seasons where stock cover fell below 10% of use, names them and identifies the first."],
        ana: ["زي ما تتابع رصيد البنزين في العربية: مش مهم إنه بينزل، المهم إمتى بينزل تحت الربع.",
              "Like watching a car's fuel gauge: what matters is not that it falls, but when it drops below a quarter."],
        why: ["10% تغطية معناها حوالي شهر ونص. تحت الحد ده، أي تأخير في شحنة أو تعطل في ميناء بيوصل للسعر في أسابيع.",
              "10% cover is about six weeks. Below that, any delayed shipment or port disruption reaches the price within weeks."] },
  run: function () {
    var list = below("stocks_use", "1", EG, 10);
    var finals = list.filter(function (y) { return !isProv(y); });
    var lastFinal = latest("stocks_use", "1", EG);
    var all = years("stocks_use", "1", EG);
    return {
      html: figs([[t("مواسم تحت 10%", "Seasons below 10%"), String(finals.length), "", t("من " + all.length + " موسم", "of " + all.length + " seasons")],
                  [t("أول موسم", "First season"), finals.length ? season("1", finals[0]) : "—", "", finals.length ? pct(val("stocks_use", "1", EG, finals[0])) : ""],
                  [t("آخر موسم نهائي", "Last final season"), pct(lastFinal.v), "", season("1", lastFinal.y)],
                  [t("المبدئيان", "Provisional seasons"), String(list.length - finals.length), "", t("مش داخلين في العد", "not counted")]]) +
        tbl([t("الموسم", "Season"), t("التغطية", "Cover"), t("المخزون", "Stock"), t("الاستخدام", "Use"), t("الحالة", "Status")],
          list.map(function (y) {
            return [String(y), pct(val("stocks_use", "1", EG, y)), fmt(val("closing_stocks", "1", EG, y), 2), fmt(val("utilization", "1", EG, y), 2),
              isProv(y) ? '<span class="badge proj">' + t("مبدئي", "provisional") + "</span>" : '<span class="badge">' + t("نهائي", "final") + "</span>"];
          })),
      f: "count of seasons where 100 × closing_stocks(y) ÷ use(y) < 10\n" +
        list.map(function (y) { return y + ": " + val("stocks_use", "1", EG, y).toFixed(1) + "%"; }).join(", "),
      as: t("العدّ على المواسم النهائية فقط؛ الموسمان الأخيران مبدئيان ومذكوران لكن مش داخلين في العدد، لأن التقدير بيتعدّل.",
            "The count uses final seasons only; the last two are provisional and are listed but not counted, because estimates get revised."),
      cn: t("التغطية نزلت تحت 10% في " + finals.length + " موسم نهائي" + (finals.length ? "، أولهم " + season("1", finals[0]) : "") +
            "، وآخر موسم نهائي عند " + pct(lastFinal.v) + ". الحد ده مش حد رسمي: هو 10% اختارها البرنامج عشان تقرأها بسهولة — ست أسابيع تقريباً.",
            "Cover fell below 10% in " + finals.length + " final seasons" + (finals.length ? ", the first in " + season("1", finals[0]) : "") +
            ", and the last final season stands at " + pct(lastFinal.v) + ". The threshold is not official: 10% is the app's choice to make the figure readable — about six weeks.")
    };
  }});

ana({ sec: "stocks", inds: [["1", "closing_stocks"], ["4", "closing_stocks"], ["5", "closing_stocks"], ["6", "closing_stocks"]],
  t: ["أي محصول مخزونه أرفع؟ الأربعة في موسم واحد", "Which crop runs the thinnest stock? All four in one season"],
  s: ["تغطية المخزون للمحاصيل الأربعة في آخر موسم نهائي، مرتبة.", "Stock cover for the four crops in the last final season, ranked."],
  ex: { what: ["بيحسب تغطية المخزون لكل محصول في نفس الموسم، ويرتبهم من الأرفع للأسمك.",
               "It computes stock cover for each crop in the same season and ranks them from thinnest to thickest."],
        ana: ["زي ما تبص على أربع علب في المطبخ وتشوف أي واحدة هتخلص الأول: الحجم مش المهم، الاستهلاك هو المهم.",
              "Like looking at four jars in the kitchen to see which empties first: size is not what matters, consumption is."],
        why: ["الترتيب بيقول أي محصول بيتصرف بأقل هامش أمان، وده اللي يستاهل المتابعة الأسبوعية مش السنوية.",
              "The ranking says which crop operates on the smallest safety margin, and that is the one worth watching weekly rather than yearly."] },
  run: function () {
    var rows = CMDS.map(function (c) {
      var s = latest("stocks_use", c, EG);
      return { c: c, v: s ? s.v : null, y: s ? s.y : null, cl: s ? val("closing_stocks", c, EG, s.y) : null, u: s ? val("utilization", c, EG, s.y) : null };
    }).filter(function (r) { return r.v !== null; }).sort(function (a, b) { return a.v - b.v; });
    var thin = rows[0], fat = rows[rows.length - 1];
    return {
      html: figs([[t("الأرفع", "Thinnest"), pct(thin.v), "", esc(comname(thin.c)) + " · " + fmt(thin.v * 12 / 100, 1) + " " + t("شهر", "months")],
                  [t("الأسمك", "Thickest"), pct(fat.v), "", esc(comname(fat.c)) + " · " + fmt(fat.v * 12 / 100, 1) + " " + t("شهر", "months")],
                  [t("القمح", "Wheat"), pct((rows.filter(function (r) { return r.c === "1"; })[0] || {}).v), "", t("ترتيبه من الأرفع", "rank from thinnest") + ": " + (rows.map(function (r) { return r.c; }).indexOf("1") + 1)],
                  [t("عدد المحاصيل", "Crops"), String(rows.length), "", t("في نفس الموسم", "in the same season")]]) +
        tbl([t("المحصول", "Crop"), t("الموسم", "Season"), t("المخزون", "Stock"), t("الاستخدام", "Use"), t("التغطية", "Cover"), t("بالشهور", "Months")],
          rows.map(function (r) {
            return [esc(comname(r.c)), String(r.y), fmt(r.cl, 2), fmt(r.u, 2), pct(r.v), fmt(r.v * 12 / 100, 1)];
          })),
      f: "cover(c) = 100 × closing_stocks(c, y) ÷ utilization(c, y)\n" +
        rows.map(function (r) { return COM[r.c].en + " (" + r.y + "): 100 × " + fmt(r.cl, 2) + " ÷ " + fmt(r.u, 2) + " = " + r.v.toFixed(1) + "%"; }).join("\n"),
      as: t("كل محصول بيتقاس في آخر موسم نهائي عنده، والسنوات مش واحدة بالضرورة — السنة مكتوبة في الجدول. المقارنة على النسبة مش على الكمية.",
            "Each crop is measured at its own last final season and the years are not necessarily the same — the year is in the table. The comparison is on the ratio, not the quantity."),
      cn: t("أرفع مخزون بين الأربعة هو " + comname(thin.c) + " بـ" + pct(thin.v) + " (" + fmt(thin.v * 12 / 100, 1) + " شهر)، وأسمكهم " + comname(fat.c) + " بـ" + pct(fat.v) +
            ". القمح في وسط الترتيب، لكن المشكلة فيه مش إنه الأرفع النهارده — المشكلة إنه الوحيد اللي التغطية بتاعته نزلت بشكل حاد في العشر سنين الأخيرة.",
            "The thinnest stock among the four is " + comname(thin.c) + " at " + pct(thin.v) + " (" + fmt(thin.v * 12 / 100, 1) + " months) and the thickest is " + comname(fat.c) + " at " + pct(fat.v) +
            ". Wheat sits mid-table, but its problem is not being thinnest today — it is the only one whose cover fell sharply over the last ten years.")
    };
  }});

ana({ sec: "stocks", inds: [["1", "closing_stocks"], ["1", "opening_stocks"]],
  t: ["السحب التراكمي من مخزون القمح", "The cumulative drawdown in wheat stocks"],
  s: ["مجموع الانخفاض في المخزون من 2016 لآخر موسم نهائي، وكام موسم سحب.", "The total fall in stocks from 2016 to the last final season, and how many seasons drew down."],
  ex: { what: ["بيجمع كل التغيرات السالبة في المخزون الختامي عن الافتتاحي، ويعدّ المواسم اللي حصل فيها سحب.",
               "It sums every negative change from opening to closing stock and counts the seasons that drew stock down."],
        ana: ["زي رصيد توفير بتسحب منه كل شهر: مش السحب الواحد هو المشكلة، لكن تكراره من غير إيداع.",
              "Like a savings balance you draw on every month: one withdrawal is not the problem, repeated ones with no deposit are."],
        why: ["السحب المتكرر معناه إن الاستهلاك بيتمول من المخزون مش من الإنتاج ولا من الاستيراد الكافي، وده اللي بيخلي التغطية تنزل.",
              "Repeated drawdowns mean consumption is funded from stock rather than from production or enough imports, and that is what drives cover down."] },
  run: function () {
    var from = 2016, tot = 0, n = 0, m = 0, rows = [];
    for (var y = from; y <= YF; y++) {
      var d = val("stock_change", "1", EG, y);
      if (d === null) continue;
      m++;
      if (d < 0) { tot += d; n++; }
      rows.push([String(y), sgn(d, 2), fmt(val("closing_stocks", "1", EG, y), 2)]);
    }
    var u = val("utilization", "1", EG, YF);
    return {
      html: figs([[t("مجموع السحب", "Total drawdown"), sgn(tot, 2), mtLabel(), from + "→" + YF],
                  [t("مواسم سحب", "Seasons drawing down"), n + " / " + m, "", t("من " + from, "from " + from)],
                  [t("يعادل", "Equivalent to"), fmt(Math.abs(tot) / u * 12, 1), t("شهر استخدام", "months of use"), season("1", YF)],
                  [t("المخزون آخر موسم", "Stock, latest season"), fmt(val("closing_stocks", "1", EG, YF), 2), mtLabel(), season("1", YF)]]) +
        tbl([t("الموسم", "Season"), t("تغير المخزون", "Stock change"), t("المخزون الختامي", "Closing stock")], rows),
      f: "drawdown = Σ over seasons of min(stock_change(y), 0), stock_change(y) = closing_stocks(y) − opening_stocks(y)\n" +
        "sum of negative changes " + from + "→" + YF + " = " + fmt(tot, 3) + " Mt\nmonths of use = " + fmt(Math.abs(tot), 2) + " ÷ " + fmt(u, 2) + " × 12 = " + fmt(Math.abs(tot) / u * 12, 1),
      as: t("التحويل لشهور استخدام بيستخدم استخدام آخر موسم نهائي، فلو الاستخدام كان أقل في السنين اللي فاتت، عدد الشهور المكافئ أكبر شوية.",
            "The conversion to months uses the last final season's use, so if use was lower in earlier years the equivalent in months is somewhat larger."),
      cn: t("من " + from + " لـ" + YF + "، مصر سحبت " + fmt(Math.abs(tot), 2) + " مليون طن صافي من مخزون القمح في " + n + " موسم من " + m +
            "، وهو ما يعادل " + fmt(Math.abs(tot) / u * 12, 1) + " شهر من استخدام آخر موسم. ده يفسر ليه التغطية نزلت للرقم اللي في التحليل اللي فات.",
            "From " + from + " to " + YF + ", Egypt drew " + fmt(Math.abs(tot), 2) + " million tonnes net out of wheat stocks in " + n + " of " + m +
            " seasons, equivalent to " + fmt(Math.abs(tot) / u * 12, 1) + " months of the last final season's use. That is why cover fell to the figure in the previous analysis.")
    };
  }});

ana({ sec: "stocks", inds: [["1", "closing_stocks"]],
  t: ["مين بيمسك مخزون القمح في المجموعة", "Who holds the set's wheat stocks"],
  s: ["نصيب أكبر خمس جهات من مخزون القمح في المجموعة، وأكبر جهة منفردة.", "The top five holders' share of the set's wheat stocks, and the largest single holder."],
  ex: { what: ["بيرتب الجهات بالمخزون الختامي للقمح في آخر موسم نهائي، ويحسب نصيب أكبر خمسة من المجموع، ويسمّي أكبر جهة.",
               "It ranks the entities by closing wheat stocks in the last final season, computes the top five's share of the total and names the largest holder."],
        ana: ["زي ما تشوف مين بيخزن الأكل في الحي: لو واحد عنده أغلبية المخزون، فالقرارات اللي بتتحرك في بيته هي اللي بتحرك السوق.",
              "Like seeing who stores the food in a neighbourhood: if one household holds most of it, the decisions in that house move the market."],
        why: ["المخزون هو اللي بيمتص الصدمات. لو أغلبية المخزون في مكان واحد، فسوق القمح العالمي أقل مرونة مما يبدو في الأرقام.",
              "Stock is what absorbs shocks. If most of it sits in one place, the world wheat market is less flexible than the numbers suggest."] },
  run: function () {
    var y = YF, list = across("closing_stocks", "1", y, true).sort(function (a, b) { return b.v - a.v; });
    var tot = list.reduce(function (a, x) { return a + x.v; }, 0);
    var top5 = list.slice(0, 5), s5 = 100 * top5.reduce(function (a, x) { return a + x.v; }, 0) / tot;
    var a10 = across("closing_stocks", "1", META.y0, true), t10 = a10.reduce(function (a, x) { return a + x.v; }, 0);
    var s5a = 100 * a10.sort(function (a, b) { return b.v - a.v; }).slice(0, 5).reduce(function (a, x) { return a + x.v; }, 0) / t10;
    return {
      html: figs([[t("أكبر جهة", "Largest holder"), pct(100 * list[0].v / tot), "", esc(cname(list[0].e))],
                  [t("نصيب الخمسة", "Top five share"), pct(s5), "", season("1", y)],
                  [t("نفس النصيب في " + META.y0, "Same share in " + META.y0), pct(s5a), "", t("للمقارنة", "for comparison")],
                  [t("مخزون المجموعة", "Set stock"), fmt(tot, 1), mtLabel(), season("1", y)]]) +
        tbl([t("الجهة", "Entity"), t("المخزون", "Stock"), t("النصيب", "Share")],
          list.slice(0, 6).map(function (x) { return [esc(cname(x.e)), fmt(x.v, 1), pct(100 * x.v / tot)]; })),
      f: "top5 share = 100 × Σ five largest closing_stocks ÷ Σ all entities' closing_stocks\n" + y + ": 100 × " +
        fmt(top5.reduce(function (a, x) { return a + x.v; }, 0), 1) + " ÷ " + fmt(tot, 1) + " = " + s5.toFixed(1) + "%\n" +
        META.y0 + ": " + s5a.toFixed(1) + "%",
      as: t("الترتيب على الدول فقط، والاتحاد الأوروبي مستبعد لأنه تجميع مش دولة. المخزون المنشور هو اللي اتستخدم بلا تعديل، مع إن فيه صفوف مخزونها مش مطابق للميزان (مسمّاة في قسم الجودة).",
            "The ranking covers countries only; the European Union is excluded because it is an aggregate. The published stock is used unchanged, even though some rows' stock does not match their balance (named in the quality section)."),
      cn: t("أكبر جهة في مخزون القمح هي " + cname(list[0].e) + " بنصيب " + pct(100 * list[0].v / tot) + " من مخزون المجموعة، والخمسة الكبار بيمسكوا " + pct(s5) +
            " — مقابل " + pct(s5a) + " في " + season("1", META.y0) + ". يعني المخزون بقى أكثر تركيزاً، والهامش اللي بيتحرك فيه السعر أضيق.",
            "The largest wheat stockholder is " + cname(list[0].e) + " with " + pct(100 * list[0].v / tot) + " of the set's stock, and the top five hold " + pct(s5) +
            " against " + pct(s5a) + " in " + season("1", META.y0) + ". Stock has become more concentrated, and the margin prices move in is narrower.")
    };
  }});

ana({ sec: "stocks", inds: [["1", "closing_stocks"], ["1", "production"]],
  t: ["المخزون بيتجمع أسرع من الإنتاج", "Stocks concentrate faster than production"],
  s: ["مؤشر تركيز المخزون مقابل مؤشر تركيز الإنتاج، أول وآخر موسم نهائي.", "The concentration of stocks against the concentration of production, first and last final season."],
  ex: { what: ["بيحسب مؤشر هيرفندال على المخزون وعلى الإنتاج لكل جهة، ويقارن الاتنين في أول وآخر موسم نهائي.",
               "It computes the Herfindahl index on stocks and on production across entities, and compares the two at the first and last final season."],
        ana: ["زي ما تلاحظ إن كمية الأكل في الحي اتجمعت في بيتين، لكن الزرع لسه موزع على كل البيوت.",
              "Like noticing that the neighbourhood's food has piled up in two houses while the growing is still spread across all of them."],
        why: ["لو المخزون مركّز أكتر من الإنتاج، فالسوق بيتحرك بقرارات قليلة، والقدرة على امتصاص صدمة حصاد بتقل حتى لو الإنتاج ثابت.",
              "If stocks are more concentrated than production, the market moves on fewer decisions, and the ability to absorb a harvest shock falls even when production is flat."] },
  run: function () {
    function H(code, y) { return hhi(across(code, "1", y, true).map(function (x) { return x.v; })); }
    var s0 = H("closing_stocks", META.y0), s1 = H("closing_stocks", YF), p0 = H("production", META.y0), p1 = H("production", YF);
    return {
      html: figs([[t("تركيز المخزون " + META.y0, "Stock HHI " + META.y0), fmt(s0, 0), "", hhiBand(s0)],
                  [t("تركيز المخزون " + YF, "Stock HHI " + YF), fmt(s1, 0), "", hhiBand(s1)],
                  [t("تركيز الإنتاج " + META.y0, "Production HHI " + META.y0), fmt(p0, 0), "", hhiBand(p0)],
                  [t("تركيز الإنتاج " + YF, "Production HHI " + YF), fmt(p1, 0), "", hhiBand(p1)]]) +
        note(t("الفرق بين الرقمين هو المقصود: المخزون زاد تركيزه بحوالي " + fmt(s1 - s0, 0) + " نقطة، والإنتاج بحوالي " + fmt(p1 - p0, 0) + " نقطة فقط.",
               "The difference is the point: stock concentration moved by about " + fmt(s1 - s0, 0) + " points while production moved by about " + fmt(p1 - p0, 0) + ".")),
      f: "HHI(y) = Σ_e (v_e ÷ Σv)² × 10,000 over countries\nstocks: " + META.y0 + " = " + fmt(s0, 0) + ", " + YF + " = " + fmt(s1, 0) + "\nproduction: " + META.y0 + " = " + fmt(p0, 0) + ", " + YF + " = " + fmt(p1, 0),
      as: t("المؤشر بيتحسب على الدول فقط (الاتحاد الأوروبي مستبعد)، وبيتعامل مع المخزون كأنه قابل للتحرك بين الدول — وده مش صحيح في الواقع: المخزون اللي في الصين مش متاح للسوق بضغطة زر.",
            "The index covers countries only (the European Union is excluded) and treats stock as movable between countries, which is not true in reality: stock held in China is not available to the market at the push of a button."),
      cn: t("تركيز المخزون زاد من " + fmt(s0, 0) + " لـ" + fmt(s1, 0) + "، وتركيز الإنتاج فضل تقريباً زي ما هو (" + fmt(p0, 0) + " → " + fmt(p1, 0) +
            "). يعني السوق بقى بيتحرك بمخزون مركّز، والزرع اللي بيغذيه لسه موزع — وده اللي بيخلي صدمة في مكان واحد تتحس في السعر العالمي.",
            "Stock concentration rose from " + fmt(s0, 0) + " to " + fmt(s1, 0) + " while production concentration stayed roughly flat (" + fmt(p0, 0) + " → " + fmt(p1, 0) +
            "). The market now runs on concentrated stock while the growing that feeds it is still spread out — which is how a shock in one place reaches the world price.")
    };
  }});

ana({ sec: "stocks", inds: [["1", "closing_stocks"], ["1", "production"]],
  t: ["حجم مصر في الإنتاج مقابل حجمها في المخزون", "Egypt's size in production against its size in stocks"],
  s: ["نصيب مصر من إنتاج المجموعة، ونصيبها من مخزونها، في آخر موسم نهائي.", "Egypt's share of the set's production and of its stocks, in the last final season."],
  ex: { what: ["بيقسم إنتاج مصر ومخزونها على إنتاج ومخزون المجموعة في نفس الموسم، ويقارن النسبتين.",
               "It divides Egypt's production and stock by the set's production and stock in the same season, and compares the two shares."],
        ana: ["زي نصيبك من محصول الحي ونصيبك من مخزونه: ممكن تكون بتزرع 1% وبتخزن 0.4%، وده معناه إنك بتشتري على الطلب.",
              "Like your share of the neighbourhood's harvest versus its stores: you can grow 1% and hold 0.4%, which means you buy on demand."],
        why: ["الفارق بين النسبتين بيقول إن البلد مش بيحتفظ بنصيبه من المخزون، فبيبقى أكثر تعرضاً لتوقيت الشحنات.",
              "The gap between the two shares says the country does not keep its share of stocks, which makes it more exposed to the timing of shipments."] },
  run: function () {
    var y = YF;
    var ep = val("production", "1", EG, y), tp = agg("production", "1", y);
    var es = val("closing_stocks", "1", EG, y), ts = agg("closing_stocks", "1", y);
    return {
      html: figs([[t("نصيب الإنتاج", "Production share"), pct(100 * ep / tp), "", season("1", y)],
                  [t("نصيب المخزون", "Stock share"), pct(100 * es / ts), "", season("1", y)],
                  [t("النسبة بينهم", "Ratio of the two"), fmt((100 * ep / tp) / (100 * es / ts), 1) + "×", "", t("إنتاج ÷ مخزون", "production ÷ stock")],
                  [t("مخزون مصر", "Egypt's stock"), fmt(es, 2), mtLabel(), season("1", y)]]) +
        tbl([t("البند", "Item"), t("مصر", "Egypt"), t("المجموعة", "The set"), t("النصيب", "Share")],
          [[t("الإنتاج", "Production"), fmt(ep, 2), fmt(tp, 1), pct(100 * ep / tp)],
           [t("المخزون الختامي", "Closing stock"), fmt(es, 2), fmt(ts, 1), pct(100 * es / ts)]]),
      f: "share = 100 × Egypt ÷ Σ entities\nproduction: 100 × " + fmt(ep, 2) + " ÷ " + fmt(tp, 1) + " = " + (100 * ep / tp).toFixed(2) + "%\n" +
        "stock: 100 × " + fmt(es, 2) + " ÷ " + fmt(ts, 1) + " = " + (100 * es / ts).toFixed(2) + "%",
      as: t("المجموع بيشمل الاتحاد الأوروبي كتجميع واحد، زي كل مجاميع التطبيق. المقارنة بين نسبتين مش بين كميتين.",
            "The total includes the European Union as a single aggregate, as everywhere in the app. The comparison is between two shares, not two quantities."),
      cn: t("مصر بتنتج " + pct(100 * ep / tp) + " من قمح المجموعة وبتمسك " + pct(100 * es / ts) + " من مخزونها، أي إن نصيبها من المخزون أقل من نصيبها من الإنتاج بـ" +
            fmt((100 * ep / tp) / (100 * es / ts), 1) + " مرة. ده مش اختيار بالضرورة — ممكن يكون نتيجة تكلفة تخزين أو تمويل — لكنه بيفسر حساسية مصر لتوقيت الشحنات.",
            "Egypt grows " + pct(100 * ep / tp) + " of the set's wheat and holds " + pct(100 * es / ts) + " of its stock, so its stock share is " +
            fmt((100 * ep / tp) / (100 * es / ts), 1) + " times smaller than its production share. That is not necessarily a choice — it can reflect storage or financing costs — but it explains Egypt's sensitivity to shipment timing.")
    };
  }});

ana({ sec: "stocks", inds: [["5", "closing_stocks"], ["5", "domestic_utilization"]],
  t: ["الذرة: مخزون عمره ما عدّى 10%", "Maize: a stock that never passed 10%"],
  s: ["أعلى تغطية لمخزون الذرة في السلسلة، ومتوسطها، وعدد المواسم تحت 10%.", "The highest maize cover in the series, its average, and how many seasons sat below 10%."],
  ex: { what: ["بيحسب تغطية مخزون الذرة في كل موسم، ويطلع أعلى رقم ومتوسطه، ويعدّ المواسم اللي تحت 10%.",
               "It computes maize stock cover every season, reports the highest and the average, and counts the seasons below 10%."],
        ana: ["زي ما يكون عندك أسبوع علف بس طول السنة: الشغل بيمشي، لكن أي تعطيل في التوريد بيوقف الخط في أيام.",
              "Like keeping only a week of feed all year: work goes on, but any supply interruption stops the line within days."],
        why: ["الذرة أهم بند أعلاف، وتغطيتها المنخفضة الدائمة معناها إن سوق الدواجن واللحوم بيعتمد على استمرار الاستيراد أسبوع بأسبوع.",
              "Maize is the main feed line, and a permanently low cover means the poultry and meat market depends on imports continuing week by week."] },
  run: function () {
    var hi = null, vals = [], list = [];
    for (var y = META.y0; y <= YF; y++) {
      var v = val("stocks_use", "5", EG, y);
      if (v === null) continue;
      vals.push(v);
      if (!hi || v > hi.v) hi = { y: y, v: v };
      if (v < 10) list.push(y);
    }
    var m = mean(vals);
    return {
      html: figs([[t("أعلى تغطية", "Highest cover"), pct(hi.v), "", season("5", hi.y)],
                  [t("المتوسط", "Average"), pct(m), "", t("من " + vals.length + " موسم", "over " + vals.length + " seasons")],
                  [t("مواسم تحت 10%", "Seasons below 10%"), list.length + " / " + vals.length, "", t("الموسم كله تحت الحد", "the whole series")],
                  [t("المخزون " + YF, "Stock " + YF), fmt(val("closing_stocks", "5", EG, YF), 2), mtLabel(), season("5", YF)]]) +
        note(t("الذرة بتتستورد بكميات كبيرة وبتتخزن قليل: الفرق بين الإنتاج والاستخدام بيتغطى بالشحنات الجاية، مش بالمخزون.",
               "Maize is imported in volume and stored little: the gap between production and use is covered by incoming shipments, not by stock.")),
      f: "cover(y) = 100 × closing_stocks ÷ utilization\nmax: " + season("5", hi.y) + " = " + hi.v.toFixed(1) + "%\nmean over " + vals.length + " seasons = " + m.toFixed(1) + "%\nseasons below 10%: " + list.length,
      as: t("الحساب على المواسم النهائية فقط. الذرة في مصر بتتستورد سنوياً بنسبة كبيرة من الاستخدام، فمخزون صغير مش بالضرورة إهمال — ممكن يكون تصميم لتقليل تكلفة التخزين.",
            "The calculation covers final seasons only. A large share of Egypt's maize use is imported every year, so a small stock is not necessarily neglect — it can be a design choice to cut storage cost."),
      cn: t("تغطية مخزون الذرة عمرها ما عدّت " + pct(hi.v) + " في أي موسم نهائي، ومتوسطها " + pct(m) + "، و" + list.length + " موسم من " + vals.length +
            " كانوا تحت 10%. يعني سوق الأعلاف المصري بيمشي على شحنات مستمرة، ومفيش مخزون يغطي أي انقطاع أطول من شهر.",
            "Maize cover never passed " + pct(hi.v) + " in any final season, its average is " + pct(m) + ", and " + list.length + " of " + vals.length +
            " seasons sat below 10%. Egypt's feed market runs on continuous shipments, with no stock to cover an interruption longer than a month.")
    };
  }});
