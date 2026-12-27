/* ============================================================================
   Section 11 — Arithmetic stress tests and reverse calculations (90–97)
   Every analysis here is arithmetic on published numbers, labelled as such,
   and every one that has a target also runs the formula backwards.
   ========================================================================== */
sec("stress", "اختبارات حسابية بالعكس", "Arithmetic stress tests");

ana({ sec: "stress", inds: [["1", "imports_nmy"], ["1", "production"]],
  t: ["إيه نمو الإنتاج اللي يقلل واردات القمح 25%؟", "What production growth would cut wheat imports by 25%?"],
  s: ["حساب عكسي: النمو المطلوب في الإنتاج للوصول لواردات أقل بـ25% بحلول 2035.", "A reverse calculation: the production growth needed to reach imports 25% lower by 2035."],
  ex: { what: ["بياخد آخر موسم نهائي، ويحسب الواردات المستهدفة (أقل 25%)، ويسأل إيه نمو الإنتاج اللي يوصل لها لو الاستخدام كمل بمعدله.",
               "It takes the last final season, sets a target of imports 25% lower, and asks what production growth reaches it if use keeps its rate."],
        ana: ["زي ما تحسب إيه اللازم عشان تشتري ربع الفاتورة أقل: يا إنتاج أكتر، يا استهلاك أقل. الحساب بيمسك الإنتاج بس ويسيب الاستهلاك زي ما هو.",
              "Like working out what it takes to buy a quarter less: either grow more or consume less. The calculation holds production and leaves consumption where it is."],
        why: ["ده الرقم اللي بيتكلم بيه المخطط الزراعي: مش «زود الإنتاج»، لكن «زوده بنسبة كذا في السنة لمدة كذا».",
              "This is the number an agricultural planner works with: not “raise production” but “raise it by this much a year for this long”."] },
  run: function () {
    var I = latest("imports_nmy", "1", EG), P = latest("production", "1", EG), U = latest("utilization", "1", EG);
    var H = 2035, n = H - P.y;
    var target = I.v * 0.75;
    var need = (target + U.v * Math.pow(1 + 0.01, n)) - P.v;
    var rStar = Math.pow((target + U.v * Math.pow(1 + 0.01, n)) / P.v, 1 / n) - 1;
    var hist = cagr(P.v, val("production", "1", EG, YF), YF - P.y);
    return {
      html: figs([[t("الواردات " + P.y, "Imports " + P.y), fmt(I.v, 2), mtLabel(), season("1", I.y)],
                  [t("الهدف " + H, "Target " + H), fmt(target, 2), mtLabel(), t("أقل 25%", "25% lower")],
                  [t("نمو الإنتاج المطلوب", "Production growth needed"), pct(rStar * 100), t("في السنة", "per year"), H + " − " + P.y + " = " + n + " " + t("موسم", "seasons")],
                  [t("نمو الإنتاج التاريخي", "Historical production growth"), pct(hist * 100), t("في السنة", "per year"), t("للمقارنة", "for comparison")]]) +
        note(t("الحساب بيفترض إن الاستخدام بينمو 1% في السنة، وهو معدل قريب من معدل الاستخدام التاريخي في القمح. لو الاستخدام نما أسرع، النمو المطلوب في الإنتاج أعلى."),
               "The calculation assumes use grows 1% a year, close to wheat's historical use growth. If use grows faster, the production growth required is higher."),
      f: "target imports = 0.75 × " + fmt(I.v, 2) + " = " + fmt(target, 2) + " Mt\n" +
        "use(" + H + ") = " + fmt(U.v, 2) + " × 1.01^" + n + " = " + fmt(U.v * Math.pow(1.01, n), 2) + " Mt\n" +
        "required production = target + use = " + fmt(target, 2) + " + " + fmt(U.v * Math.pow(1.01, n), 2) + " = " + fmt(target + U.v * Math.pow(1.01, n), 2) + " Mt\n" +
        "growth = (" + fmt(target + U.v * Math.pow(1.01, n), 2) + " ÷ " + fmt(P.v, 2) + ")^(1/" + n + ") − 1 = " + (rStar * 100).toFixed(2) + "% per year",
      as: t("افتراضات صريحة: الاستخدام بينمو 1% ثابتة، المخزون مايتغيرش، وكل الفرق بيتعوض بإنتاج محلي مش باستيراد من مصدر تاني. ده حساب مش توصية ولا تقدير لإمكانية التنفيذ.",
            "Explicit assumptions: use grows at a flat 1%, stocks do not change, and the whole difference is met by domestic production rather than another import source. This is arithmetic, not a recommendation or a judgement on feasibility."),
      cn: t("تقليل واردات القمح 25% بحلول " + H + " (من " + fmt(I.v, 2) + " لـ" + fmt(target, 2) + " مليون طن) يحتاج نمو إنتاج " + pct(rStar * 100) +
            " في السنة، مقابل " + pct(hist * 100) + " تاريخياً. الفرق بين المعدلين هو حجم الجهد، والرقم بيقول إن الاستمرار على المعدل التاريخي مش هيوصل للهدف.",
            "Cutting wheat imports by 25% by " + H + " (from " + fmt(I.v, 2) + " to " + fmt(target, 2) + " million tonnes) needs production growth of " + pct(rStar * 100) +
            " a year against " + pct(hist * 100) + " historically. The gap between the two rates is the size of the effort, and the figure says the historical rate does not reach the target.")
    };
  }});

ana({ sec: "stress", inds: [["5", "imports_nmy"]],
  t: ["لو واردات الذرة كملت بنفس السرعة", "If maize imports keep their speed"],
  s: ["واردات الذرة في 2035 بالمعدل التاريخي، ونصيبها من السلة وقتها.", "Maize imports in 2035 at the historical rate, and their share of the basket then."],
  ex: { what: ["بياخد معدل نمو واردات الذرة من أول موسم لآخر موسم نهائي، ويسقطه لـ2035، ويحسب نصيب الذرة من السلة بالمعدلات نفسها للمحاصيل الأربعة.",
               "It takes maize import growth from the first to the last final season, projects it to 2035 and computes maize's share of the basket with all four crops at their own rates."],
        ana: ["زي ما تكمل خط في رسم: مش تنبؤ، لكن امتداد لنفس الاتجاه اللي كان ماشي.",
              "Like extending a line on a chart: not a forecast, but a continuation of the direction already running."],
        why: ["الذرة هي بند الأعلاف الأكبر، فمعرفة حجمها في 2035 بيقول أي نوع من السياسة الزراعية هيكون مطلوب: أعلاف ولا قمح.",
              "Maize is the largest feed line, so its 2035 size says what kind of agricultural policy will be needed: feed or wheat."] },
  run: function () {
    var f = earliest("imports_nmy", "5", EG), l = latest("imports_nmy", "5", EG);
    var r = cagr(f.v, l.v, l.y - f.y), H = 2035, n = H - l.y;
    var proj = l.v * Math.pow(1 + r, n);
    var basket = 0;
    CMDS.forEach(function (c) {
      var a = earliest("imports_nmy", c, EG), b = latest("imports_nmy", c, EG);
      var rr = cagr(a.v, b.v, b.y - a.y) || 0;
      basket += b.v * Math.pow(1 + rr, H - b.y);
    });
    var share = 100 * proj / basket;
    var shareNow = 100 * l.v / sumCrops("imports_nmy", EG, YF);
    return {
      html: figs([[t("الذرة " + l.y, "Maize " + l.y), fmt(l.v, 2), mtLabel(), season("5", l.y)],
                  [t("الذرة " + H, "Maize " + H), fmt(proj, 2), mtLabel(), t("إسقاط", "projection")],
                  [t("نصيبها الآن", "Its share now"), pct(shareNow), "", t("من السلة", "of the basket")],
                  [t("نصيبها " + H, "Its share " + H), pct(share), "", t("من السلة", "of the basket")]]) +
        note(t("السلة في " + H + " محسوبة بمعدل كل محصول على حدة، مش بمعدل واحد. الرقم ده امتداد خطي، ومش معناه إن الاستيراد هيكمل كده فعلاً."),
               "The " + H + " basket uses each crop's own rate, not one rate. This is a straight-line extension and does not mean imports will actually continue this way."),
      f: "rate = (" + fmt(l.v, 2) + " ÷ " + fmt(f.v, 2) + ")^(1/" + (l.y - f.y) + ") − 1 = " + (r * 100).toFixed(2) + "% per year\n" +
        "maize(" + H + ") = " + fmt(l.v, 2) + " × (1 + " + r.toFixed(4) + ")^" + n + " = " + fmt(proj, 2) + " Mt\n" +
        "basket(" + H + ") = " + fmt(basket, 2) + " Mt → share = " + share.toFixed(1) + "%",
      as: t("المعدل محسوب بين أول وآخر موسم نهائي، وسنته الأساس هي آخر موسم نهائي. مفيش أي افتراض عن تغير السياسة أو الأسعار أو الإنتاج المحلي.",
            "The rate runs from the first to the last final season and the base year is the last final season. There is no assumption about policy, prices or domestic production changing."),
      cn: t("لو واردات الذرة كملت بمعدل " + pct(r * 100) + " في السنة، هتوصل " + fmt(proj, 2) + " مليون طن في " + H + "، ونصيبها من السلة هيبقى " + pct(share) +
            " بدل " + pct(shareNow) + " دلوقتي. يعني بند الأعلاف هيكبر نصيبه من الفاتورة لو القمح كمل بمعدله الأبطأ.",
            "If maize imports keep growing " + pct(r * 100) + " a year they reach " + fmt(proj, 2) + " million tonnes in " + H + " and their share of the basket becomes " + pct(share) +
            " against " + pct(shareNow) + " now. The feed line takes a larger share of the bill if wheat keeps its slower rate.")
    };
  }});

ana({ sec: "stress", inds: [["1", "imports_nmy"], ["4", "imports_nmy"], ["5", "imports_nmy"], ["6", "imports_nmy"]],
  t: ["السلة في 2035: كام طن زيادة", "The basket in 2035: how many extra tonnes"],
  s: ["مجموع الواردات الأربعة في 2035 بالمعدلات التاريخية، والفرق عن آخر موسم نهائي.", "The four-crop total in 2035 at historical rates, and the gap to the last final season."],
  ex: { what: ["بيسقط كل محصول بمعدله التاريخي لـ2035، ويجمع الأربعة، ويقارن بالمجموع الحالي.",
               "It projects each crop at its historical rate to 2035, adds the four and compares with today's total."],
        ana: ["زي ما تمدد فاتورة الشهر بنفس معدل الزيادة لسنين: الرقم بيكبر بسرعة أكتر مما الناس بتتوقع، لأن الزيادة بتبقى على الزيادة.",
              "Like extending this month's bill at its growth rate for years: the number grows faster than people expect, because growth lands on growth."],
        why: ["حجم الزيادة بالطن هو اللي بيحدد سعة الموانئ والصوامع والتعاقدات المطلوبة، مش النسبة.",
              "The tonnage of the increase sets the port, silo and contracting capacity needed, not the percentage."] },
  run: function () {
    var H = 2035, base = YF, now = sumCrops("imports_nmy", EG, base), total = 0, rows = [];
    CMDS.forEach(function (c) {
      var a = earliest("imports_nmy", c, EG), b = latest("imports_nmy", c, EG);
      var r = cagr(a.v, b.v, b.y - a.y) || 0;
      var v = b.v * Math.pow(1 + r, H - b.y);
      total += v;
      rows.push([esc(comname(c)), pct(r * 100), fmt(b.v, 2), fmt(v, 2), sgn(v - b.v, 2)]);
    });
    return {
      html: figs([[t("السلة " + base, "Basket " + base), fmt(now, 2), mtLabel(), season("1", base)],
                  [t("السلة " + H, "Basket " + H), fmt(total, 2), mtLabel(), t("إسقاط", "projection")],
                  [t("الزيادة", "Increase"), sgn(total - now, 2), mtLabel(), H + " − " + base],
                  [t("في السنة", "Per year"), fmt((total - now) / (H - base), 2), mtLabel(), t("متوسط", "average")]]) +
        tbl([t("المحصول", "Crop"), t("المعدل", "Rate"), t("الآن", "Now"), t(H + "", H + ""), t("الفرق", "Change")], rows),
      f: "basket(" + H + ") = Σ imports(c, " + base + ") × (1 + r_c)^(" + H + " − " + base + ") = " + fmt(total, 2) + " Mt\n" +
        "increase = " + fmt(total, 2) + " − " + fmt(now, 2) + " = " + fmt(total - now, 2) + " Mt",
      as: t("كل محصول بمعدله، مفيش معدل موحد. الموسمان المبدئيان مش أساس الحساب، وآخر موسم نهائي هو نقطة البداية.",
            "Each crop uses its own rate, with no single rate imposed. The two provisional seasons are not the base; the last final season is the starting point."),
      cn: t("لو كل محصول كمل بمعدله التاريخي، سلة الواردات هتوصل " + fmt(total, 2) + " مليون طن في " + H + "، بزيادة " + fmt(total - now, 2) +
            " مليون طن عن " + season("1", base) + " — يعني " + fmt((total - now) / (H - base), 2) + " مليون طن كل موسم في المتوسط. الرقم امتداد حسابي مش تنبؤ.",
            "If each crop keeps its historical rate, the import basket reaches " + fmt(total, 2) + " million tonnes in " + H + ", up " + fmt(total - now, 2) +
            " million tonnes on " + season("1", base) + " — about " + fmt((total - now) / (H - base), 2) + " million tonnes a season on average. The figure is arithmetic, not a forecast.")
    };
  }});

ana({ sec: "stress", inds: [["1", "production"], ["1", "domestic_utilization"]],
  t: ["الاكتفاء الذاتي في 2035: الرقم وسنة 50%", "Self-sufficiency in 2035: the figure and the year it reaches 50%"],
  s: ["مسار الاكتفاء الذاتي في القمح بالمعدلات التاريخية، وإمتى يوصل 50% لو أبداً.", "The path of wheat self-sufficiency at historical rates, and when, if ever, it reaches 50%."],
  ex: { what: ["بيسقط الإنتاج والاستخدام بمعدلاتهم التاريخية، ويحسب نسبة الاكتفاء كل موسم، ويلاقي أول موسم توصل فيه 50%.",
               "It projects production and use at their historical rates, computes self-sufficiency each season and finds the first season it reaches 50%."],
        ana: ["زي ما تحسب نسبة اللي بتزرعه للي بتاكله بعد عشر سنين لو كل واحد كمل بنفس سرعته: النسبة بتحركها سرعتين مش واحدة.",
              "Like working out the share you grow against what you eat in ten years if each keeps its speed: the share is moved by two speeds, not one."],
        why: ["لو النسبة بتنزل مع إن الإنتاج بيزيد، فالمشكلة في سرعة الاستخدام مش في الإنتاج — وده بيغير أولوية السياسة كلها.",
              "If the share falls while production rises, the problem is the speed of use, not of production — and that changes the whole policy priority."] },
  run: function () {
    var P = latest("production", "1", EG), U = latest("utilization", "1", EG);
    var rp = cagr(earliest("production", "1", EG).v, P.v, P.y - earliest("production", "1", EG).y) || 0;
    var ru = cagr(earliest("utilization", "1", EG).v, U.v, U.y - earliest("utilization", "1", EG).y) || 0;
    var H = 2035;
    function ss(y) { return 100 * P.v * Math.pow(1 + rp, y - P.y) / (U.v * Math.pow(1 + ru, y - U.y)); }
    var reach = null;
    for (var y = P.y; y <= 2100; y++) { if (ss(y) >= 50) { reach = y; break; } }
    return {
      html: figs([[t("الآن", "Now"), pct(100 * P.v / U.v), "", season("1", P.y)],
                  [t("في " + H, "In " + H), pct(ss(H)), "", t("بالمعدلات التاريخية", "at historical rates")],
                  [t("نمو الإنتاج", "Production growth"), pct(rp * 100), t("في السنة", "per year"), ""],
                  [t("نمو الاستخدام", "Use growth"), pct(ru * 100), t("في السنة", "per year"), ""]]) +
        note(reach === null ?
          t("بالمعدلين الحاليين، النسبة مش بتوصل 50% قبل 2100 — الاستخدام بينمو بنفس سرعة الإنتاج أو أسرع.",
            "At the current rates the share does not reach 50% before 2100 — use grows at the same speed as production or faster.") :
          t("بالمعدلين الحاليين، النسبة توصل 50% في " + reach + " — والرقم بيتحرك بمعدل الاستخدام أكتر من معدل الإنتاج.",
            "At the current rates the share reaches 50% in " + reach + " — and the figure is moved more by the use rate than by the production rate.")),
      f: "ss(y) = 100 × " + fmt(P.v, 2) + " × (1 + " + rp.toFixed(4) + ")^(y − " + P.y + ") ÷ (" + fmt(U.v, 2) + " × (1 + " + ru.toFixed(4) + ")^(y − " + U.y + "))\n" +
        "ss(" + H + ") = " + ss(H).toFixed(1) + "%\n" + (reach === null ? "ss(y) < 50% for every y ≤ 2100" : "ss(" + reach + ") = " + ss(reach).toFixed(1) + "%"),
      as: t("المعدلان محسوبين بين أول وآخر موسم نهائي، وبيفترضوا إن الاتجاه مستمر بنفس السرعة. في الواقع أي تغيير في المساحة أو الإنتاجية أو الاستهلاك بيكسر الافتراض ده.",
            "Both rates run from the first to the last final season and assume the direction continues at the same speed. In reality any change in area, yields or consumption breaks that assumption."),
      cn: t("الاكتفاء الذاتي في القمح " + pct(100 * P.v / U.v) + " دلوقتي و" + pct(ss(H)) + " في " + H + " لو المعدلين كملوا. " +
            (reach === null ? "النسبة مش بتوصل 50% قبل 2100 بالمسار ده، لأن الاستخدام بيكبر بنفس سرعة الإنتاج." : "النسبة بتوصل 50% في " + reach + ".") +
            " يعني الزيادة في الإنتاج لوحدها مش كافية لو الاستخدام بيكبر معاها.",
            "Wheat self-sufficiency is " + pct(100 * P.v / U.v) + " now and " + pct(ss(H)) + " in " + H + " if both rates hold. " +
            (reach === null ? "The share does not reach 50% before 2100 on this path, because use grows as fast as production." : "The share reaches 50% in " + reach + ".") +
            " Growth in production alone is not enough while use grows with it.")
    };
  }});

ana({ sec: "stress", inds: [["1", "closing_stocks"], ["1", "domestic_utilization"]],
  t: ["رجّع التغطية لـ20%: كام طن كل موسم", "Rebuilding cover to 20%: how many tonnes a season"],
  s: ["الفرق بين المخزون الحالي والمخزون المطلوب لتغطية 20%، وعدد المواسم المطلوبة لسداده.", "The gap between the current stock and the stock needed for 20% cover, and how many seasons it takes to close."],
  ex: { what: ["بيحسب المخزون المطلوب لتغطية 20% من الاستخدام، ويقارنه بالمخزون الحالي، ويقسم الفرق على عدد مواسم لإعادة البناء.",
               "It computes the stock needed for 20% cover, compares it with the current stock and divides the gap across a chosen number of seasons."],
        ana: ["زي ما تحسب كام لازم تحوش كل شهر عشان توصل لرصيد شهرين: الفرق مقسوم على عدد الشهور.",
              "Like working out how much to set aside each month to reach two months of savings: the gap divided by the number of months."],
        why: ["إعادة بناء المخزون مش شعار: هي رقم بالطن في الموسم. الرقم ده بيقول إذا كان ممكن يتحقق من الفرق بين الإنتاج والاستخدام ولا لازم استيراد زيادة.",
              "Rebuilding stock is not a slogan: it is a tonnage per season. The figure says whether the difference between production and use can deliver it or extra imports are needed."] },
  run: function () {
    var CL = latest("closing_stocks", "1", EG), U = latest("utilization", "1", EG);
    var need = 0.20 * U.v, gap = need - CL.v, seasons = 5;
    var per = gap / seasons;
    var surplus = (val("production", "1", EG, CL.y) + val("imports_nmy", "1", EG, CL.y) - U.v);
    return {
      html: figs([[t("المخزون الآن", "Stock now"), fmt(CL.v, 2), mtLabel(), season("1", CL.y)],
                  [t("المطلوب لـ20%", "Needed for 20%"), fmt(need, 2), mtLabel(), t("0.20 × الاستخدام", "0.20 × use")],
                  [t("الفجوة", "Gap"), sgn(gap, 2), mtLabel(), t("مطلوب − حالي", "needed − now")],
                  [t("كل موسم على 5 مواسم", "Per season over five"), fmt(per, 2), mtLabel(), t("إعادة بناء", "rebuilding")]]) +
        note(t("الفائض/العجز الطبيعي في آخر موسم (إنتاج + واردات − استخدام) كان " + sgn(surplus, 2) + " مليون طن. لو الفجوة أكبر من الرقم ده كل موسم، إعادة البناء محتاجة استيراد زيادة أو تقليل استخدام."),
               "The season's natural surplus or deficit (production + imports − use) was " + sgn(surplus, 2) + " million tonnes. If the annual gap is larger than that, rebuilding needs extra imports or lower use."),
      f: "needed = 0.20 × " + fmt(U.v, 2) + " = " + fmt(need, 2) + " Mt\ngap = " + fmt(need, 2) + " − " + fmt(CL.v, 2) + " = " + fmt(gap, 2) + " Mt\nper season over " + seasons + " = " + fmt(gap, 2) + " ÷ " + seasons + " = " + fmt(per, 2) + " Mt",
      as: t("20% حد اختاره البرنامج لأنه رقم مألوف في أسواق الحبوب، مش حد رسمي لمصر. عدد المواسم (5) اختيار للعرض، والرقم بيتقسم عليه خطياً بلا فوائد ولا تكاليف تخزين.",
            "The 20% level is the app's choice because it is a familiar figure in grain markets, not an official target for Egypt. The five-season window is a presentation choice, and the gap is divided linearly with no financing or storage cost."),
      cn: t("الوصول لتغطية 20% يحتاج مخزون " + fmt(need, 2) + " مليون طن، أي فجوة " + sgn(gap, 2) + " مليون طن عن الحالي، بتتقسم على " + seasons +
            " مواسم = " + fmt(per, 2) + " مليون طن كل موسم. الفائض الطبيعي في آخر موسم كان " + sgn(surplus, 2) + " مليون طن، فالفرق بين الرقمين بيقول حجم الاستيراد الزيادة المطلوب.",
            "Reaching 20% cover needs " + fmt(need, 2) + " million tonnes of stock, a gap of " + sgn(gap, 2) + " million tonnes over today, spread over " + seasons +
            " seasons = " + fmt(per, 2) + " million tonnes a season. The season's natural surplus was " + sgn(surplus, 2) + " million tonnes, and the difference between the two numbers is the extra import needed.")
    };
  }});

ana({ sec: "stress", inds: [["1", "production"], ["1", "imports_nmy"]],
  t: ["لو محصول القمح نزل بأكبر هبوط تاريخي", "If the wheat harvest fell by its worst historical drop"],
  s: ["أكبر هبوط في موسم واحد في سلسلة الإنتاج، وتطبيقه على آخر موسم نهائي.", "The largest single-season fall in production, applied to the last final season."],
  ex: { what: ["بيلاقي أكبر هبوط في موسم واحد في إنتاج القمح المصري، ويطبّقه على آخر موسم نهائي، ويحسب الواردات المطلوبة لتعويضه.",
               "It finds the largest single-season fall in Egypt's wheat production, applies it to the last final season and computes the imports needed to cover it."],
        ana: ["زي ما تحسب أسوأ موسم حصل قبل كده، وتشوف لو حصل تاني السنة الجاية إيه اللي هيتطلب.",
              "Like taking the worst season that already happened and seeing what it would demand if it happened next year."],
        why: ["السيناريو ده مش افتراضي: هو رقم حصل فعلاً. لو حصل تاني بنفس الحجم، الواردات المطلوبة بتزيد بنفس المقدار تقريباً.",
              "This scenario is not hypothetical: the number already happened. If it happens again at the same size, the imports needed rise by about the same amount."] },
  run: function () {
    var sw = swings("production", "1", EG), worst = sw.dn;
    var P = latest("production", "1", EG), I = latest("imports_nmy", "1", EG);
    var drop = Math.abs(worst.d), need = I.v + drop;
    return {
      html: figs([[t("أسوأ هبوط", "Worst fall"), sgn(worst.d, 2), mtLabel(), season("1", worst.y)],
                  [t("نسبته", "Its size"), pct(100 * drop / worst.from), "", t("من " + season("1", worst.y - 1), "of " + season("1", worst.y - 1))],
                  [t("تطبيقه على " + season("1", P.y), "Applied to " + season("1", P.y)), sgn(-drop, 2), mtLabel(), t("نفس الحجم بالطن", "same tonnage")],
                  [t("الواردات المطلوبة", "Imports needed"), fmt(need, 2), mtLabel(), t("بدل " + fmt(I.v, 2), "instead of " + fmt(I.v, 2))]]) +
        note(t("<b>ده حساب مش توقع.</b> الرقم مش بيقول إن الهبوط هيحصل تاني، ولا إن الواردات هي اللي هتغطيه — ممكن المخزون أو الاستخدام يتغيروا. الرقم بيقول حجم الفرق بس."),
               "<b>This is arithmetic, not a forecast.</b> It does not claim the fall will repeat, nor that imports will cover it — stock or use could move instead. The figure gives the size of the gap only."),
      f: "worst fall = production(" + worst.y + ") − production(" + (worst.y - 1) + ") = " + fmt(worst.to, 3) + " − " + fmt(worst.from, 3) + " = " + fmt(worst.d, 3) + " Mt\n" +
        "imports needed = " + fmt(I.v, 2) + " + " + fmt(drop, 2) + " = " + fmt(need, 2) + " Mt\nincrease = " + fmt(100 * drop / I.v, 1) + "%",
      as: t("الحساب بيفترض إن كل النقص بيتعوض باستيراد، وإن حجم الهبوط بالطن هو اللي بيتكرر مش نسبته. لو الهبوط اتطبق كنسبة من إنتاج أكبر، الرقم يزيد.",
            "The calculation assumes the whole shortfall is met by imports and that the tonnage repeats rather than the percentage. Applied as a percentage of a larger harvest, the figure would be bigger."),
      cn: t("أكبر هبوط في إنتاج القمح كان " + fmt(drop, 2) + " مليون طن في " + season("1", worst.y) + " (" + pct(100 * drop / worst.from) + "). لو نفس الحجم حصل في " + season("1", P.y) +
            "، الواردات المطلوبة تبقى " + fmt(need, 2) + " مليون طن بدل " + fmt(I.v, 2) + " — زيادة " + pct(100 * drop / I.v) + ". ده حساب صريح، مش توقع.",
            "The largest fall in wheat production was " + fmt(drop, 2) + " million tonnes in " + season("1", worst.y) + " (" + pct(100 * drop / worst.from) + "). At the same tonnage in " + season("1", P.y) +
            ", imports needed would be " + fmt(need, 2) + " million tonnes instead of " + fmt(I.v, 2) + " — up " + pct(100 * drop / I.v) + ". That is explicit arithmetic, not a forecast.")
    };
  }});

ana({ sec: "stress", inds: [["1", "imports_nmy"], ["4", "imports_nmy"], ["5", "imports_nmy"], ["6", "imports_nmy"]],
  t: ["الاستيراد بالنهار: كام ألف طن في اليوم", "Imports per day: how many thousand tonnes a day"],
  s: ["مجموع واردات المحاصيل الأربعة مقسوماً على أيام السنة، أول وآخر موسم نهائي.", "The four-crop import total divided by the days in a year, first and last final season."],
  ex: { what: ["بيقسم مجموع واردات المحاصيل الأربعة على 365 يوم، ويقارن أول موسم بآخر موسم نهائي، ويحسب الفرق اليومي.",
               "It divides the four-crop import total by 365 days, compares the first and last final season and computes the daily difference."],
        ana: ["زي ما تحول ميزانية سنة لمصروف يوم: الرقم اليومي بيوضح الحجم اللي بيتحرك فعلاً في الموانئ.",
              "Like turning a yearly budget into a daily spend: the daily figure shows the volume actually moving through ports."],
        why: ["الأرقام السنوية بتخفي الحجم الحقيقي. ألف طن في اليوم رقم بيتحس في الشاحنات والصوامع والسفن، مش في الجداول.",
              "Yearly figures hide the real scale. A thousand tonnes a day is felt in trucks, silos and ships, not in tables."] },
  run: function () {
    var a = sumCrops("imports_nmy", EG, META.y0) / 365, b = sumCrops("imports_nmy", EG, YF) / 365;
    return {
      html: figs([[t("في " + META.y0, "In " + META.y0), fmt(a * 1000, 0), t("طن في اليوم", "tonnes a day"), t("أربعة محاصيل", "four crops")],
                  [t("في " + YF, "In " + YF), fmt(b * 1000, 0), t("طن في اليوم", "tonnes a day"), t("أربعة محاصيل", "four crops")],
                  [t("الفرق", "Difference"), sgn((b - a) * 1000, 0), t("طن في اليوم", "tonnes a day"), t("في المتوسط", "on average")],
                  [t("القمح " + YF, "Wheat " + YF), fmt(val("imports_nmy", "1", EG, YF) / 365 * 1000, 0), t("طن في اليوم", "tonnes a day"), t("منفرداً", "alone")]]) +
        note(t("القسمة على 365 بتفترض توزيعاً متساوياً على السنة، والاستيراد فعلياً بيجي في شحنات. الرقم مؤشر على المعدل اليومي المكافئ، مش جدول وصول."),
               "Dividing by 365 assumes an even spread through the year, while imports arrive in shipments. The figure is the equivalent daily rate, not an arrival schedule."),
      f: "per day = Σ imports(c, y) × 1,000 ÷ 365\n" + YF + ": " + fmt(sumCrops("imports_nmy", EG, YF), 2) + " × 1,000 ÷ 365 = " + fmt(b * 1000, 0) + " t/day\n" +
        META.y0 + ": " + fmt(sumCrops("imports_nmy", EG, META.y0), 2) + " × 1,000 ÷ 365 = " + fmt(a * 1000, 0) + " t/day",
      as: t("المجموع بيجمع محاصيل مختلفة، والرقم اليومي بيفترض توزيعاً متساوياً. الغرض توضيح الحجم، مش التخطيط اللوجستي.",
            "The total adds different crops and the daily figure assumes an even spread. Its purpose is to show scale, not to plan logistics."),
      cn: t("مصر بتستورد من المحاصيل الأربعة ما يعادل " + fmt(b * 1000, 0) + " طن في اليوم في " + season("1", YF) + "، مقابل " + fmt(a * 1000, 0) + " في " + season("1", META.y0) +
            " — فرق " + fmt(Math.abs((b - a) * 1000), 0) + " طن يومياً. القمح لوحده بياخد " + fmt(val("imports_nmy", "1", EG, YF) / 365 * 1000, 0) + " طن في اليوم.",
            "Egypt imports the equivalent of " + fmt(b * 1000, 0) + " tonnes a day of these four crops in " + season("1", YF) + ", against " + fmt(a * 1000, 0) + " in " + season("1", META.y0) +
            " — a difference of " + fmt(Math.abs((b - a) * 1000), 0) + " tonnes a day. Wheat alone takes " + fmt(val("imports_nmy", "1", EG, YF) / 365 * 1000, 0) + " tonnes a day.")
    };
  }});

ana({ sec: "stress", inds: [["1", "production"], ["1", "imports_nmy"]],
  t: ["إيه نمو الإنتاج اللي يثبّت الواردات؟", "What production growth would hold imports flat?"],
  s: ["النمو المطلوب في الإنتاج عشان الواردات تفضل عند مستوى آخر موسم نهائي لحد 2035.", "The production growth needed to keep imports at the last final season's level through 2035."],
  ex: { what: ["بيحسب الاستخدام في 2035 بمعدله التاريخي، ويسأل إيه نمو الإنتاج اللي يغطي الزيادة بدل الاستيراد.",
               "It projects use to 2035 at its historical rate and asks what production growth would cover the increase instead of imports."],
        ana: ["زي ما تقرر تغطي الزيادة في أكل البيت من الزرع بدل الشراء: السؤال هو كام محتاج تزرع أكتر كل سنة.",
              "Like deciding to cover the household's growing appetite from the plot instead of the shop: the question is how much more to grow each year."],
        why: ["تثبيت الواردات هدف سياسي شائع، والرقم بيقول إيه المطلوب في الإنتاج لتحقيقه — وبيقارنه بالمعدل التاريخي عشان يبان حجم الفرق.",
              "Holding imports flat is a common policy aim, and the figure gives the production growth it takes, compared with the historical rate so the size of the change is visible."] },
  run: function () {
    var P = latest("production", "1", EG), U = latest("utilization", "1", EG), I = latest("imports_nmy", "1", EG);
    var ru = cagr(earliest("utilization", "1", EG).v, U.v, U.y - earliest("utilization", "1", EG).y) || 0;
    var rp = cagr(earliest("production", "1", EG).v, P.v, P.y - earliest("production", "1", EG).y) || 0;
    var H = 2035, n = H - P.y;
    var useH = U.v * Math.pow(1 + ru, n);
    var needP = useH - I.v;
    var rStar = Math.pow(needP / P.v, 1 / n) - 1;
    return {
      html: figs([[t("الاستخدام " + H, "Use " + H), fmt(useH, 2), mtLabel(), t("بمعدل " + pct(ru * 100), "at " + pct(ru * 100))],
                  [t("الإنتاج المطلوب", "Production needed"), fmt(needP, 2), mtLabel(), t("مع تثبيت الواردات", "with flat imports")],
                  [t("النمو المطلوب", "Growth needed"), pct(rStar * 100), t("في السنة", "per year"), H + " − " + P.y],
                  [t("النمو التاريخي", "Historical growth"), pct(rp * 100), t("في السنة", "per year"), t("للمقارنة", "for comparison")]]) +
        note(t("المعادلة بتفترض إن الواردات بتفضل عند " + fmt(I.v, 2) + " مليون طن بالظبط، وإن المخزون مايتغيرش. أي سحب من المخزون بيقلل النمو المطلوب."),
               "The equation holds imports exactly at " + fmt(I.v, 2) + " million tonnes and keeps stocks unchanged. Any drawdown of stock lowers the growth required."),
      f: "use(" + H + ") = " + fmt(U.v, 2) + " × (1 + " + ru.toFixed(4) + ")^" + n + " = " + fmt(useH, 2) + " Mt\n" +
        "production needed = " + fmt(useH, 2) + " − " + fmt(I.v, 2) + " = " + fmt(needP, 2) + " Mt\n" +
        "growth = (" + fmt(needP, 2) + " ÷ " + fmt(P.v, 2) + ")^(1/" + n + ") − 1 = " + (rStar * 100).toFixed(2) + "% per year",
      as: t("معدل الاستخدام التاريخي محسوب بين أول وآخر موسم نهائي. لو الاستخدام نما أسرع في الفترة الأخيرة بس، الرقم المطلوب أعلى، والبرنامج بيستخدم المعدل الكامل مش الأخير.",
            "The historical use rate runs from the first to the last final season. If use grew faster only recently, the growth required is higher; the app uses the full-period rate, not the recent one."),
      cn: t("تثبيت واردات القمح عند " + fmt(I.v, 2) + " مليون طن لحد " + H + " يحتاج نمو إنتاج " + pct(rStar * 100) + " في السنة، مقابل " + pct(rp * 100) +
            " تاريخياً. يعني الإنتاج لازم يزيد " + fmt(needP - P.v, 2) + " مليون طن على الأقل بحلول " + H + " عشان الزيادة في الاستخدام تتفادى الاستيراد.",
            "Holding wheat imports at " + fmt(I.v, 2) + " million tonnes through " + H + " needs production growth of " + pct(rStar * 100) + " a year against " + pct(rp * 100) +
            " historically. Production would have to rise by at least " + fmt(needP - P.v, 2) + " million tonnes by " + H + " so the growth in use avoids imports.")
    };
  }});
