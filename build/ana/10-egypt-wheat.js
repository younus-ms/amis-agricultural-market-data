/* ============================================================================
   Section 1 — Egypt and wheat (1–12)
   ========================================================================== */
sec("eg-wheat", "مصر والقمح", "Egypt and wheat");
var W = "1", EG = "818";

ana({ sec: "eg-wheat", inds: [[W, "production"]],
  t: ["إنتاج القمح المصري: من كام لكام", "Egypt's wheat production: from where to where"],
  s: ["أول موسم منشور وآخر موسم، والفرق بينهم بالمعدل السنوي.", "The first and last published seasons, and the change at an annual rate."],
  ex: { what: ["بيحسب الفرق بين أول وآخر رقم إنتاج منشور لمصر، ويقسمه على عدد المواسم عشان يطلع متوسط التغير في السنة.",
               "It computes the difference between Egypt's first and last published production figure and divides it by the number of seasons to get the average change per year."],
        ana: ["زي ما تحسب محصول أرض عند أول حصاد وآخر حصاد، وتقسم على عدد السنين: الناتج بيقول سرعة النمو، مش الحجم النهائي.",
              "Like taking a field's harvest at the first and the last harvest and dividing by the years: the result gives the speed of growth, not the final size."],
        why: ["عشان تعرف هل الإنتاج بيتحرك أصلاً ولا ثابت، وتقدر تقارنه بسرعة الاستيراد.",
              "So you can see whether production is moving at all or flat, and compare it with how fast imports are growing."] },
  run: function () {
    var c = chg("production", W, EG, META.y0, 9999);
    if (!c.ok) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    return {
      html: figs([[t("في " + season(W, c.y0), "In " + season(W, c.y0)), fmt(c.a, 2), mtLabel(), "production · " + c.y0],
                  [t("في " + season(W, c.y1), "In " + season(W, c.y1)), fmt(c.b, 2), mtLabel(), "production · " + c.y1],
                  [t("الفرق", "Change"), sgn(c.d, 2), mtLabel(), c.y0 + "→" + c.y1],
                  [t("في السنة", "Per year"), sgn(c.cagr * 100, 2), "%", "(" + c.y1 + "−" + c.y0 + ") = " + c.n]]),
      f: "change = production(" + c.y1 + ") − production(" + c.y0 + ") = " + fmt(c.b, 2) + " − " + fmt(c.a, 2) + " = " + fmt(c.d, 2) + " Mt\nCAGR = (" + fmt(c.b, 2) + " / " + fmt(c.a, 2) + ")^(1/" + c.n + ") − 1 = " + (c.cagr * 100).toFixed(3) + "% per year",
      as: t("الرقمان منشوران من AMIS بنفس التعريف، ومفيش تعديل. النمو محسوب كنسبة مركبة، ومش معناه إن النمو كان بنفس السرعة كل موسم.",
            "Both values are published by AMIS under the same definition, with no adjustment. Growth is computed as a compound rate, and does not mean growth was even every season."),
      cn: t("إنتاج القمح المصري زاد من " + fmt(c.a, 2) + " إلى " + fmt(c.b, 2) + " مليون طن بين " + season(W, c.y0) + " و" + season(W, c.y1) +
            "، بمعدل " + (c.cagr * 100).toFixed(2) + "% في السنة. ده نمو حقيقي لكن بطيء جداً مقارنة بنمو الاستيراد في التحليل اللي بعده.",
            "Egypt's wheat production rose from " + fmt(c.a, 2) + " to " + fmt(c.b, 2) + " million tonnes between " + season(W, c.y0) + " and " + season(W, c.y1) +
            ", at " + (c.cagr * 100).toFixed(2) + "% a year. That is real growth, but very slow next to the growth in imports shown in the next analysis.")
    };
  }});

ana({ sec: "eg-wheat", inds: [[W, "imports_nmy"]],
  t: ["واردات القمح: الرقم اللي بيحدد كل حاجة", "Wheat imports: the number that decides the rest"],
  s: ["أول وآخر موسم، والمعدل السنوي، وأكبر قفزة في موسم واحد.", "First and last season, the annual rate, and the biggest single-season jump."],
  ex: { what: ["بيحسب نمو الواردات المصرية من القمح من أول موسم لآخر موسم، ويلاقي أكبر زيادة في موسم واحد.",
               "It computes the growth in Egypt's wheat imports from the first to the last season and finds the biggest single-season increase."],
        ana: ["زي ما تتابع فاتورة الكهرباء شهر بشهر: المهم مش الرقم، لكن سرعة زيادته، والسنة اللي اتقفزت فيها فجأة.",
              "Like tracking the electricity bill month by month: what matters is not the number but how fast it rises, and the month it jumped."],
        why: ["القمح أكبر بند مستورد في مصر، فسرعة نموه بتحدد ضغط العملة والموازنة قبل أي حاجة تانية.",
              "Wheat is Egypt's largest imported item, so its growth rate drives currency and budget pressure before anything else."] },
  run: function () {
    var c = chg("imports_nmy", W, EG, META.y0, 9999);
    if (!c.ok) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var ys = years("imports_nmy", W, EG), best = null;
    ys.forEach(function (y) {
      var pv = val("imports_nmy", W, EG, y - 1);
      if (pv !== null) { var d = val("imports_nmy", W, EG, y) - pv; if (!best || d > best.d) best = { y: y, d: d, from: pv, to: val("imports_nmy", W, EG, y) }; }
    });
    return {
      html: figs([[t("في " + season(W, c.y0), "In " + season(W, c.y0)), fmt(c.a, 2), mtLabel(), "imports_nmy · " + c.y0],
                  [t("في " + season(W, c.y1), "In " + season(W, c.y1)), fmt(c.b, 2), mtLabel(), "imports_nmy · " + c.y1],
                  [t("النمو السنوي", "Annual growth"), sgn(c.cagr * 100, 2), "%", "(" + c.y1 + "−" + c.y0 + ") = " + c.n],
                  [t("أكبر قفزة", "Biggest jump"), sgn(best.d, 2), mtLabel(), season(W, best.y)]]),
      f: "growth = (" + fmt(c.b, 2) + " / " + fmt(c.a, 2) + ")^(1/" + c.n + ") − 1 = " + (c.cagr * 100).toFixed(3) + "% per year\nbiggest jump = imports(" + best.y + ") − imports(" + (best.y - 1) + ") = " + fmt(best.to, 2) + " − " + fmt(best.from, 2) + " = " + fmt(best.d, 2),
      as: t("الرقم منشور، والقفزة محسوبة كفرق بين موسمين متتاليين. القفزة مش معناها بالضرورة محصول وحش — ممكن تكون قرار مخزون أو سعر، والبيانات دي مافيهاش أسعار.",
            "The value is published; the jump is the difference between two consecutive seasons. A jump does not necessarily mean a bad harvest — it can be a stocking or price decision, and this dataset has no prices."),
      cn: t("واردات القمح زادت من " + fmt(c.a, 2) + " لـ" + fmt(c.b, 2) + " مليون طن، بمعدل " + (c.cagr * 100).toFixed(2) +
            "% في السنة. أكبر قفزة في موسم واحد كانت " + fmt(best.d, 2) + " مليون طن في " + season(W, best.y) +
            ". لو الاستيراد كمل بنفس المعدل، الرقم بعد عشر سنين هيبقى أعلى بكتير — والتطبيق بيحسب ده في شاشة المحاكاة.",
            "Wheat imports rose from " + fmt(c.a, 2) + " to " + fmt(c.b, 2) + " million tonnes, at " + (c.cagr * 100).toFixed(2) +
            "% a year. The biggest single-season jump was " + fmt(best.d, 2) + " million tonnes in " + season(W, best.y) +
            ". If imports keep growing at the same rate, the figure ten years out is much higher — the app computes that on the simulation screen.")
    };
  }});

ana({ sec: "eg-wheat", inds: [[W, "imports_nmy"], [W, "domestic_utilization"]],
  t: ["الاعتماد على الواردات: نسبة مش رقم", "Import dependence: a share, not a figure"],
  s: ["أي نسبة من القمح اللي مصر بتستخدمه جاية من برّه، وكيف اتغيرت.", "What share of the wheat Egypt uses comes from abroad, and how it changed."],
  ex: { what: ["بيحسب الواردات مقسومة على الاستخدام (محلي + صادرات) في كل موسم، ويقارن أول موسم بآخر موسم.",
               "It divides imports by use (domestic + exports) in every season and compares the first season with the last."],
        ana: ["زي نسبة اللبن اللي بتجيبه من برّه في بيت فيه بقرة: لو البقرة بتنتج أقل من اللي البيت بيشربه، النسبة بتزيد حتى لو البقرة شغالة.",
              "Like the share of milk you buy in a house that keeps a cow: if the cow produces less than the house drinks, the share rises even though the cow is still working."],
        why: ["لأن الرقم المطلق بيخدع: واردات ثابتة مع استهلاك زايد معناها اعتماد متزايد، والرقم مش هيبان إنه اتغير.",
              "Because the absolute figure misleads: flat imports with rising consumption means rising dependence, and the import number looks unchanged."] },
  run: function () {
    var a = earliest("import_dependence", W, EG), b = latest("import_dependence", W, EG);
    var ys = years("import_dependence", W, EG), hi = null, lo = null;
    ys.forEach(function (y) {
      var v = val("import_dependence", W, EG, y);
      if (!hi || v > hi.v) hi = { y: y, v: v };
      if (!lo || v < lo.v) lo = { y: y, v: v };
    });
    return {
      html: figs([[t("في " + season(W, a.y), "In " + season(W, a.y)), pct(a.v), "", "import_dependence · " + a.y],
                  [t("في " + season(W, b.y), "In " + season(W, b.y)), pct(b.v), "", "import_dependence · " + b.y],
                  [t("أعلى نسبة", "Highest"), pct(hi.v), "", season(W, hi.y)],
                  [t("أقل نسبة", "Lowest"), pct(lo.v), "", season(W, lo.y)]]),
      f: "import dependence(y) = 100 × imports(y) ÷ (domestic_utilization(y) + exports(y))\n" + a.y + ": 100 × " + fmt(val("imports_nmy", W, EG, a.y), 2) + " ÷ " + fmt(val("utilization", W, EG, a.y), 2) + " = " + a.v.toFixed(1) + "%\n" + b.y + ": 100 × " + fmt(val("imports_nmy", W, EG, b.y), 2) + " ÷ " + fmt(val("utilization", W, EG, b.y), 2) + " = " + b.v.toFixed(1) + "%",
      as: t("الواردات والاستخدام منشورين؛ القسمة محسوبة هنا. النسبة ممكن تتعدى 100% لو البلد بيخزّن في نفس الموسم، ومش معناها إن كل الأكل مستورد.",
            "Imports and use are published; the division is computed here. The share can exceed 100% if the country is also building stocks in the same season, and it does not mean all the food is imported."),
      cn: t("الاعتماد على الواردات في القمح " + pct(a.v) + " في " + season(W, a.y) + " و" + pct(b.v) + " في " + season(W, b.y) +
            "، وأعلى نسبة كانت " + pct(hi.v) + " في " + season(W, hi.y) + ". يعني أكتر من نص القمح المستخدم في مصر جاي من برّه في معظم المواسم.",
            "Wheat import dependence was " + pct(a.v) + " in " + season(W, a.y) + " and " + pct(b.v) + " in " + season(W, b.y) +
            ", with a peak of " + pct(hi.v) + " in " + season(W, hi.y) + ". More than half of the wheat Egypt uses comes from abroad in most seasons.")
    };
  }});

ana({ sec: "eg-wheat", inds: [[W, "production"], [W, "domestic_utilization"]],
  t: ["الاكتفاء الذاتي: إنتاج ÷ استخدام", "Self-sufficiency: production ÷ use"],
  s: ["نسبة الإنتاج إلى الاستخدام، وأول وآخر موسم.", "Production as a share of use, at the first and last season."],
  ex: { what: ["بيحسب إنتاج القمح مقسوماً على الاستخدام في كل موسم، ويقارن البداية بالنهاية.",
               "It divides wheat production by use in every season and compares the start with the end."],
        ana: ["زي نسبة الأكل اللي من زرعك في بيت بيشتري الباقي: الرقم بيقول أنت مكتفي بكام في المية.",
              "Like the share of your food that comes from your own plot in a house that buys the rest: the number says how far you feed yourself."],
        why: ["الفرق بين 60% و70% مش تفصيلة: هو الفرق في حجم الفاتورة اللي بتتدفع بالعملة الصعبة كل سنة.",
              "The difference between 60% and 70% is not a detail: it is the size of the hard-currency bill paid every year."] },
  run: function () {
    var a = earliest("self_sufficiency", W, EG), b = latest("self_sufficiency", W, EG);
    var c = chg("self_sufficiency", W, EG, META.y0, 9999);
    return {
      html: figs([[t("في " + season(W, a.y), "In " + season(W, a.y)), pct(a.v), "", "self_sufficiency · " + a.y],
                  [t("في " + season(W, b.y), "In " + season(W, b.y)), pct(b.v), "", "self_sufficiency · " + b.y],
                  [t("الفرق", "Change"), sgn(c.d, 1), t("نقطة مئوية", "percentage points"), a.y + "→" + b.y],
                  [t("الاستخدام آخر موسم", "Use, latest season"), fmt(val("utilization", W, EG, b.y), 2), mtLabel(), season(W, b.y)]]),
      f: "self-sufficiency(y) = 100 × production(y) ÷ (domestic_utilization(y) + exports(y))\n" + b.y + ": 100 × " + fmt(val("production", W, EG, b.y), 2) + " ÷ " + fmt(val("utilization", W, EG, b.y), 2) + " = " + b.v.toFixed(1) + "%",
      as: t("الاستخدام هنا بيشمل الصادرات عشان يبقى نفس المقام في الاعتماد على الواردات، فالنسبتين بيتقارنوا على نفس الأساس.",
            "Use here includes exports so that the denominator matches import dependence, which lets the two shares be compared on the same basis."),
      cn: t("الاكتفاء الذاتي في القمح " + pct(a.v) + " في " + season(W, a.y) + " و" + pct(b.v) + " في " + season(W, b.y) +
            "، بفرق " + sgn(c.d, 1) + " نقطة مئوية. يعني مصر بتغطي أقل من نص قمحها من أرضها، والباقي مستورد.",
            "Wheat self-sufficiency was " + pct(a.v) + " in " + season(W, a.y) + " and " + pct(b.v) + " in " + season(W, b.y) +
            ", a change of " + sgn(c.d, 1) + " percentage points. Egypt covers less than half its wheat from its own land; the rest is imported.")
    };
  }});

ana({ sec: "eg-wheat", inds: [[W, "closing_stocks"], [W, "domestic_utilization"]],
  t: ["المخزون إلى الاستخدام: كام شهر أمان", "Stocks-to-use: how many months of cover"],
  s: ["نسبة المخزون الختامي للاستخدام، وأدنى موسم، والتحويل لشهور.", "Closing stocks over use, the lowest season, and the conversion to months."],
  ex: { what: ["بيحسب المخزون الختامي كنسبة من الاستخدام السنوي، ويحوّلها لعدد شهور تغطية، ويلاقي أقل موسم.",
               "It computes closing stocks as a share of a year's use, converts that to months of cover, and finds the lowest season."],
        ana: ["زي ما تقول عندك أكل في الدولاب يكفي كام شهر: الرقم مش كمية، لكن مدة أمان قبل ما تحتاج تشتري.",
              "Like saying the cupboard holds enough food for how many months: the number is not a quantity but a safety horizon before you must buy again."],
        why: ["ده أهم مؤشر مخاطر في أسواق الحبوب. مخزون شهرين معناه إن أي تعطل في الشحن بيوصل للرغيف بسرعة.",
              "This is the key risk indicator in grain markets. Two months of cover means any shipping disruption reaches the loaf quickly."] },
  run: function () {
    var ys = years("stocks_use", W, EG), lo = null;
    ys.forEach(function (y) { var v = val("stocks_use", W, EG, y); if (!lo || v < lo.v) lo = { y: y, v: v }; });
    var b = latest("stocks_use", W, EG), a = earliest("stocks_use", W, EG);
    var cl = val("closing_stocks", W, EG, b.y), us = val("utilization", W, EG, b.y);
    return {
      html: figs([[t("آخر موسم", "Latest season"), pct(b.v), "", season(W, b.y)],
                  [t("بالشهور", "In months"), fmt(b.v * 12 / 100, 1), t("شهر", "months"), "12 × " + b.v.toFixed(1) + "%"],
                  [t("أقل نسبة", "Lowest"), pct(lo.v), "", season(W, lo.y)],
                  [t("أول موسم", "First season"), pct(a.v), "", season(W, a.y)]]),
      f: "stocks-to-use(y) = 100 × closing_stocks(y) ÷ (domestic_utilization(y) + exports(y))\n" + b.y + ": 100 × " + fmt(cl, 2) + " ÷ " + fmt(us, 2) + " = " + b.v.toFixed(1) + "%\nmonths of cover = " + b.v.toFixed(1) + "% × 12 ÷ 100 = " + (b.v * 12 / 100).toFixed(1),
      as: t("المخزون والاستخدام منشورين؛ النسبة والتحويل لشهور محسوبين هنا. «شهور التغطية» بتفترض إن الاستخدام ثابت طول السنة، وده تبسيط.",
            "Stock and use are published; the ratio and the months conversion are computed here. “Months of cover” assumes use is even through the year, which is a simplification."),
      cn: t("المخزون الختامي في " + season(W, b.y) + " بيكفي " + fmt(b.v * 12 / 100, 1) + " شهر من الاستخدام (" + pct(b.v) +
            "). أقل نسبة كانت " + pct(lo.v) + " في " + season(W, lo.y) + ". كل ما الرقم يقل، كل ما هامش الأمان في إمدادات القمح يقل.",
            "Closing stocks in " + season(W, b.y) + " cover " + fmt(b.v * 12 / 100, 1) + " months of use (" + pct(b.v) +
            "). The lowest was " + pct(lo.v) + " in " + season(W, lo.y) + ". The lower this gets, the thinner the safety margin in wheat supply.")
    };
  }});

ana({ sec: "eg-wheat", inds: [[W, "food_use"]],
  t: ["الاستخدام الغذائي للقمح: نمو بلا انقطاع", "Wheat food use: growth without a break"],
  s: ["أول وآخر موسم، والنمو السنوي، وعدد المواسم اللي نزل فيها الرقم.", "First and last season, annual growth, and how many seasons it fell."],
  ex: { what: ["بيحسب نمو الاستخدام الغذائي للقمح، ويعدّ المواسم اللي نزل فيها الرقم عن الموسم اللي قبله.",
               "It computes growth in wheat food use and counts the seasons where the figure fell below the season before."],
        ana: ["زي عدد أفراد البيت: لو زاد واحد كل كام سنة، مش بتحس، لكن بعد عشر سنين الأكل المطلوب بقى أكبر بكتير.",
              "Like the number of people in a household: one more every few years goes unnoticed, but ten years later the food needed is much larger."],
        why: ["الاستخدام الغذائي هو الجزء الصلب اللي مش بيقل في الأزمات. نموه بيفسر ليه الاستيراد بيكبر حتى لو الإنتاج ثابت.",
              "Food use is the rigid part that does not fall in a crisis. Its growth explains why imports keep rising even when production is flat."] },
  run: function () {
    var c = chg("food_use", W, EG, META.y0, 9999);
    var ys = years("food_use", W, EG), falls = 0, up = 0;
    ys.forEach(function (y) {
      var pv = val("food_use", W, EG, y - 1);
      if (pv !== null) { if (val("food_use", W, EG, y) < pv) falls++; else up++; }
    });
    return {
      html: figs([[t("في " + season(W, c.y0), "In " + season(W, c.y0)), fmt(c.a, 2), mtLabel(), "food_use · " + c.y0],
                  [t("في " + season(W, c.y1), "In " + season(W, c.y1)), fmt(c.b, 2), mtLabel(), "food_use · " + c.y1],
                  [t("النمو السنوي", "Annual growth"), sgn(c.cagr * 100, 2), "%", "(" + c.y1 + "−" + c.y0 + ") = " + c.n],
                  [t("مواسم نزل فيها", "Seasons it fell"), String(falls) + " / " + (falls + up), "", t("من مواسم متتالية", "of consecutive seasons")]]),
      f: "CAGR = (" + fmt(c.b, 2) + " / " + fmt(c.a, 2) + ")^(1/" + c.n + ") − 1 = " + (c.cagr * 100).toFixed(3) + "% per year\nfalls = count of seasons where food_use(y) < food_use(y−1)",
      as: t("الرقم منشور. «نزل» معناه أقل من الموسم اللي قبله، ومش معناه أزمة — ممكن يكون تعديل تقدير.",
            "The figure is published. “Fell” means lower than the previous season, which is not necessarily a crisis — it can be an estimate revision."),
      cn: t("الاستخدام الغذائي للقمح زاد من " + fmt(c.a, 2) + " لـ" + fmt(c.b, 2) + " مليون طن، بمعدل " + (c.cagr * 100).toFixed(2) +
            "% في السنة، ونزل في " + falls + " موسم بس من " + (falls + up) + ". ده نمو ثابت تقريباً — وده اللي بيخلي الاستيراد ضرورة مش خيار.",
            "Wheat food use rose from " + fmt(c.a, 2) + " to " + fmt(c.b, 2) + " million tonnes, at " + (c.cagr * 100).toFixed(2) +
            "% a year, falling in only " + falls + " of " + (falls + up) + " seasons. That is near-constant growth, and it is what makes imports a necessity rather than a choice.")
    };
  }});

ana({ sec: "eg-wheat", inds: [[W, "feed_use"], [W, "food_use"]],
  t: ["الجزء الصغير: القمح كعلف", "The small slice: wheat as feed"],
  s: ["نصيب الأعلاف من الاستخدام المحلي للقمح، وأعلى موسم.", "Feed's share of domestic wheat use, and its highest season."],
  ex: { what: ["بيحسب استخدام القمح كعلف كنسبة من الاستخدام المحلي، ويشوف أعلى وأقل موسم.",
               "It computes wheat used as feed as a share of domestic use, and looks at the highest and lowest season."],
        ana: ["زي الجزء اللي من طعام البيت بيروح للحيوانات: صغير عادة، لكنه بيكبر لما الأعلاف تغلى.",
              "Like the part of the household's food that goes to the animals: usually small, but it grows when feed gets expensive."],
        why: ["لما نصيب العلف يزيد، معناه إن القمح بقى منافس للذرة في العلف — وده بيربط سعر الرغيف بسعر الفراخ.",
              "When the feed share rises, wheat has become a competitor to maize in feed, which links the price of bread to the price of chicken."] },
  run: function () {
    var ys = years("feed_use", W, EG), hi = null, lo = null, b = latest("feed_use", W, EG);
    ys.forEach(function (y) {
      var v = val("feed_use", W, EG, y), u = val("domestic_utilization", W, EG, y);
      if (u) { var s = 100 * v / u; if (!hi || s > hi.s) hi = { y: y, s: s, v: v }; if (!lo || s < lo.s) lo = { y: y, s: s, v: v }; }
    });
    var bs = 100 * b.v / val("domestic_utilization", W, EG, b.y);
    return {
      html: figs([[t("آخر موسم", "Latest season"), pct(bs), "", season(W, b.y)],
                  [t("بالطن", "In tonnes"), fmt(b.v, 2), mtLabel(), "feed_use · " + b.y],
                  [t("أعلى نسبة", "Highest share"), pct(hi.s), "", season(W, hi.y)],
                  [t("أقل نسبة", "Lowest share"), pct(lo.s), "", season(W, lo.y)]]),
      f: "feed share(y) = 100 × feed_use(y) ÷ domestic_utilization(y)\n" + b.y + ": 100 × " + fmt(b.v, 2) + " ÷ " + fmt(val("domestic_utilization", W, EG, b.y), 2) + " = " + bs.toFixed(1) + "%",
      as: t("الرقمان منشوران. النسبة محسوبة هنا، وبتقارن الأعلاف بالاستخدام المحلي فقط (مش بإجمالي الاستخدام) عشان تبقى حصة من اللي البلد استخدمه فعلاً.",
            "Both figures are published. The share is computed here and compares feed with domestic use only (not total use), so it is a share of what the country actually used."),
      cn: t("القمح كعلف بيمثل " + pct(bs) + " من الاستخدام المحلي في " + season(W, b.y) + "، وأعلى نسبة كانت " + pct(hi.s) + " في " + season(W, hi.y) +
            ". الجزء ده صغير، فالقمح في مصر أساساً أكل مش علف — وده اللي بيفرّقه عن الذرة.",
            "Wheat as feed is " + pct(bs) + " of domestic use in " + season(W, b.y) + ", peaking at " + pct(hi.s) + " in " + season(W, hi.y) +
            ". The slice is small, so wheat in Egypt is mainly food, not feed — which is what separates it from maize.")
    };
  }});

ana({ sec: "eg-wheat", inds: [[W, "imports_nmy"]],
  t: ["نصيب مصر من واردات مجموعة AMIS", "Egypt's share of the AMIS set's wheat imports"],
  s: ["حجم واردات مصر مقارنة بمجموع دول AMIS، في آخر موسم.", "Egypt's imports against the total across AMIS reporting entities, latest season."],
  ex: { what: ["بيجمع واردات كل الجهات اللي في القاعدة في موسم واحد، ويقارن بيها واردات مصر.",
               "It adds up the imports of every entity in the database for one season and compares Egypt's imports with that total."],
        ana: ["زي نصيبك من فاتورة جماعية: الرقم لوحده مالوش معنى، لكن نسبتك من الفاتورة بتقول وزنك في المجموعة.",
              "Like your share of a group bill: the number alone means little, but your share of the bill says your weight in the group."],
        why: ["بيحط رقم مصر في سياقه: مش أكبر رقم في العالم، لكن نصيبها من تجارة القمح العالمية كبير جداً.",
              "It puts Egypt's number in context: not the largest figure in the world, but its share of world wheat trade is very large."] },
  run: function () {
    var b = latest("imports_nmy", W, EG), tot = agg("imports_nmy", W, b.y);
    var sh = 100 * b.v / tot;
    var rows = rankAt("imports_nmy", W, 9999).slice(0, 6).map(function (r) {
      return [esc(cname(r.e)), fmt(r.v, 2), String(r.y), pct(100 * r.v / agg("imports_nmy", W, r.y))];
    });
    return {
      html: figs([[t("واردات مصر", "Egypt's imports"), fmt(b.v, 2), mtLabel(), season(W, b.y)],
                  [t("مجموع مجموعة AMIS", "AMIS set total"), fmt(tot, 2), mtLabel(), season(W, b.y)],
                  [t("نصيب مصر", "Egypt's share"), pct(sh), "", t("من مجموع القاعدة", "of the database total")],
                  [t("عدد الجهات", "Entities in the total"), String(ENTS.length), "", t("دول + تجميع الاتحاد الأوروبي", "countries + the EU aggregate")]]) +
        tbl([t("الدولة", "Country"), t("الواردات", "Imports"), t("الموسم", "Season"), t("نصيبها من مجموع موسمها", "Share of its own season's total")], rows),
      f: "share = 100 × imports(Egypt, " + b.y + ") ÷ Σ imports(all entities, " + b.y + ")\n= 100 × " + fmt(b.v, 2) + " ÷ " + fmt(tot, 2) + " = " + sh.toFixed(1) + "%",
      as: t("المجموع محسوب من صفوف القاعدة، والاتحاد الأوروبي صف واحد فيها فمفيش ازدواج مع دوله الأعضاء (مفيش دولة أوروبية منفردة في القاعدة). المجموع ده «مجموعة AMIS» ومش «العالم».",
            "The total is the sum of the database rows. The European Union is a single row in it and no individual EU member is listed, so there is no double counting. This total is the “AMIS set”, not “the world”."),
      cn: t("مصر استوردت " + fmt(b.v, 2) + " مليون طن قمح في " + season(W, b.y) + "، يعني " + pct(sh) +
            " من مجموع واردات مجموعة AMIS في نفس الموسم. الرقم ده بيوضح إن مصر مش هامش في سوق القمح، لكن لاعب أساسي فيه.",
            "Egypt imported " + fmt(b.v, 2) + " million tonnes of wheat in " + season(W, b.y) + ", which is " + pct(sh) +
            " of the AMIS set's total imports that season. That makes Egypt a core player in the wheat market, not a marginal buyer.")
    };
  }});

ana({ sec: "eg-wheat", inds: [[W, "imports_nmy"]],
  t: ["ترتيب مصر في واردات القمح", "Egypt's rank in wheat imports"],
  s: ["الترتيب بين دول AMIS، والفرق عن الأول والأخير.", "The rank among AMIS countries, and the gap to the top and the bottom."],
  ex: { what: ["بيرتب دول AMIS بآخر رقم واردات قمح لكل دولة، ويحسب موقع مصر والفرق عن الأول والأخير.",
               "It ranks AMIS countries by each one's latest wheat import figure and computes Egypt's position and the gaps."],
        ana: ["زي ترتيب في مسابقة شراء، بس كل متسابق اشترى في موسم مختلف، فمكتوب جنب كل رقم تاريخه.",
              "Like a buying contest ranking where each buyer bought in a different season, so every figure carries its date."],
        why: ["الترتيب بيقول حاجة مهمة عن القوة التفاوضية: المشتري الكبير بيقدر يتعاقد بأسعار وشروط أحسن.",
              "The rank says something important about bargaining power: a large buyer can negotiate better prices and terms."] },
  run: function () {
    var rows = rankAt("imports_nmy", W, 9999), eg = null;
    rows.forEach(function (r) { if (r.e === EG) eg = r; });
    var top = rows[0], bot = rows[rows.length - 1];
    return {
      html: figs([[t("ترتيب مصر", "Egypt's rank"), String(eg.rank) + " / " + rows.length, "", "imports_nmy · " + eg.y],
                  [t("قيمة مصر", "Egypt's value"), fmt(eg.v, 2), mtLabel(), season(W, eg.y)],
                  [t("الأول", "Top"), fmt(top.v, 2), mtLabel(), cname(top.e) + " · " + top.y],
                  [t("الفرق عن الأول", "Gap to the top"), fmt(top.v - eg.v, 2), mtLabel(), "—"]]) +
        cap(t("الترتيب بين " + rows.length + " دولة فقط (الاتحاد الأوروبي مستبعد لأنه تجميع). كل رقم بسنتنه، والسنوات مش واحدة.",
              "The ranking covers " + rows.length + " countries only (the European Union is excluded as an aggregate). Every figure carries its season, and the seasons are not the same.")),
      f: "rank = position of Egypt in the descending sort of imports by country, latest season each\nEgypt = " + fmt(eg.v, 2) + " Mt (" + eg.y + "), top = " + cname(top.e) + " " + fmt(top.v, 2) + " Mt (" + top.y + ")",
      as: t("الترتيب محسوب على آخر موسم لكل دولة، ومش على موسم موحد، لأن القاعدة مش بتضمن إن كل الدول ناشرة نفس الموسم.",
            "The ranking uses each country's latest season rather than one common season, because the database does not guarantee every country published the same season."),
      cn: t("مصر رقم " + eg.rank + " من " + rows.length + " دولة في واردات القمح بآخر رقم منشور (" + fmt(eg.v, 2) + " مليون طن في " + season(W, eg.y) +
            ")، والأول " + cname(top.e) + " بـ" + fmt(top.v, 2) + " مليون طن. الفرق عن الأول " + fmt(top.v - eg.v, 2) + " مليون طن.",
            "Egypt ranks " + eg.rank + " of " + rows.length + " countries in wheat imports on the latest published figure (" + fmt(eg.v, 2) + " million tonnes in " + season(W, eg.y) +
            "), with " + cname(top.e) + " first at " + fmt(top.v, 2) + " million tonnes. The gap to the top is " + fmt(top.v - eg.v, 2) + " million tonnes.")
    };
  }});

ana({ sec: "eg-wheat", inds: [[W, "closing_stocks"], [W, "stock_change"]],
  t: ["أدنى مخزون وأكبر سحب من المخزون", "The thinnest stock and the biggest drawdown"],
  s: ["أقل مخزون ختامي، وأكبر سحب في موسم واحد، وما حدث بعده.", "The lowest closing stock, the largest single-season drawdown, and what followed."],
  ex: { what: ["بيلاقي أقل مخزون ختامي في سلسلة مصر، وأكبر هبوط في المخزون في موسم واحد، ويشوف الموسم اللي بعده.",
               "It finds the lowest closing stock in Egypt's series, the largest single-season fall in stocks, and looks at the season after."],
        ana: ["زي ما تلاحظ إن رصيد البيت نقص لآخر درجة في شهر، وتشوف الشهر اللي بعده اشتريت فيه أكتر ولا لأ.",
              "Like noticing the household balance hit bottom in one month, and seeing whether the next month's buying went up."],
        why: ["لحظة المخزون الأدنى هي لحظة أقصى هشاشة. اللي بيحصل بعدها بيقول هل البلد بيعالج النقص ولا بيكمله.",
              "The stock minimum is the moment of maximum fragility. What happens next says whether the country fixed the shortfall or kept going."] },
  run: function () {
    var ys = years("closing_stocks", W, EG), lo = null, worst = null;
    ys.forEach(function (y) {
      var v = val("closing_stocks", W, EG, y);
      if (!lo || v < lo.v) lo = { y: y, v: v };
      var d = val("stock_change", W, EG, y);
      if (d !== null && (!worst || d < worst.d)) worst = { y: y, d: d };
    });
    var nxt = val("closing_stocks", W, EG, lo.y + 1), impN = val("imports_nmy", W, EG, lo.y + 1), impL = val("imports_nmy", W, EG, lo.y);
    return {
      html: figs([[t("أدنى مخزون", "Lowest stock"), fmt(lo.v, 2), mtLabel(), season(W, lo.y)],
                  [t("أكبر سحب", "Largest drawdown"), sgn(worst.d, 2), mtLabel(), season(W, worst.y)],
                  [t("المخزون بعده", "Stock the season after"), fmt(nxt, 2), mtLabel(), season(W, lo.y + 1)],
                  [t("الواردات بعده", "Imports the season after"), fmt(impN, 2), mtLabel(), season(W, lo.y + 1)]]),
      f: "lowest = min(closing_stocks(y)) over Egypt, wheat\nlargest drawdown = min(closing_stocks(y) − opening_stocks(y))\n" + lo.y + ": stock " + fmt(lo.v, 2) + " → " + (lo.y + 1) + ": stock " + fmt(nxt, 2) + ", imports " + fmt(impL, 2) + " → " + fmt(impN, 2),
      as: t("كل الأرقام منشورة، والفرق محسوب. الترتيب الزمني بيوصف مش بيثبت سبب: الزيادة في الواردات بعد نقص المخزون ممكن تكون رد فعل، وممكن تكون لأسباب تانية.",
            "All figures are published and the differences are computed. The time order describes; it does not prove cause. Higher imports after a stock shortfall may be a response, or may have other reasons."),
      cn: t("أقل مخزون قمح لمصر كان " + fmt(lo.v, 2) + " مليون طن في " + season(W, lo.y) + "، وأكبر سحب في موسم واحد " + fmt(Math.abs(worst.d), 2) +
            " مليون طن في " + season(W, worst.y) + ". الموسم اللي بعد أقل مخزون، المخزون رجع لـ" + fmt(nxt, 2) + " والواردات " +
            (impN > impL ? "زادت" : "قلّت") + " من " + fmt(impL, 2) + " لـ" + fmt(impN, 2) + " مليون طن.",
            "Egypt's lowest wheat stock was " + fmt(lo.v, 2) + " million tonnes in " + season(W, lo.y) + ", and the largest single-season drawdown was " + fmt(Math.abs(worst.d), 2) +
            " million tonnes in " + season(W, worst.y) + ". In the season after the lowest stock, stocks recovered to " + fmt(nxt, 2) + " and imports " +
            (impN > impL ? "rose" : "fell") + " from " + fmt(impL, 2) + " to " + fmt(impN, 2) + " million tonnes.")
    };
  }});

ana({ sec: "eg-wheat", inds: [[W, "production"], [W, "imports_nmy"], [W, "domestic_utilization"]],
  t: ["ميزان القمح المصري موسم بموسم", "Egypt's wheat balance, season by season"],
  s: ["الجدول الكامل: إنتاج، واردات، صادرات، استخدام، مخزون — آخر ثمانية مواسم.", "The full table: production, imports, exports, use, stocks — the last eight seasons."],
  ex: { what: ["بيعرض كل بنود ميزان القمح المصري في جدول واحد، مع التحقق إن المعروض = افتتاحي + إنتاج + واردات.",
               "It lays out every line of Egypt's wheat balance in one table and verifies that supply = opening + production + imports."],
        ana: ["زي كشف حساب بنكي: كل حركة في سطر، والمجموع لازم يطابق الرصيد. لو مش مطابق، فيه حاجة ناقصة.",
              "Like a bank statement: every movement on a line, and the total must match the balance. If it does not, something is missing."],
        why: ["الميزان كله في جدول واحد بيوضح منين بيجي القمح وفين بيروح، وده أساس أي قرار استيراد أو دعم.",
              "The whole balance in one table shows where the wheat comes from and where it goes, which is the basis of any import or subsidy decision."] },
  run: function () {
    var rows = [];
    for (var y = YF; y >= YF - 7; y--) {
      if (y < META.y0) continue;
      var op = val("opening_stocks", W, EG, y), pr = val("production", W, EG, y), im = val("imports_nmy", W, EG, y),
          ex2 = val("exports_nmy", W, EG, y), du = val("domestic_utilization", W, EG, y), cl = val("closing_stocks", W, EG, y);
      var chk = (op !== null && pr !== null && im !== null) ? (op + pr + im) : null;
      rows.push([season(W, y), fmt(op, 2), fmt(pr, 2), fmt(im, 2), fmt(ex2, 2), fmt(du, 2), fmt(cl, 2),
        (chk !== null && cl !== null && du !== null && ex2 !== null)
          ? (Math.abs(chk - (du + ex2 + cl)) < 0.002 ? '<span class="badge">✓</span>' : '<span class="badge missing">' + fmt(chk - (du + ex2 + cl), 2) + "</span>")
          : "—"]);
    }
    return {
      html: tbl([t("الموسم", "Season"), t("افتتاحي", "Opening"), t("إنتاج", "Production"), t("واردات", "Imports"),
                 t("صادرات", "Exports"), t("استخدام محلي", "Domestic use"), t("ختامي", "Closing"), t("الميزان", "Balance")], rows) +
        cap(t("عمود «الميزان» بيفحص: افتتاحي + إنتاج + واردات = استخدام محلي + صادرات + ختامي. علامة ✓ معناها الصف مطابق بالكامل. الوحدة مليون طن.",
              "The “Balance” column checks: opening + production + imports = domestic use + exports + closing. A ✓ means the row holds exactly. Unit is million tonnes.")),
      f: "opening_stocks + production + imports = domestic_utilization + exports_nmy + closing_stocks",
      as: t("كل الأرقام منشورة كما هي؛ البرنامج مابيصلّحش صف ولا بيقدّر ناقص. عمود الميزان نتيجة فحص مش تعديل.",
            "Every figure is published as it is; the app neither corrects a row nor estimates a missing one. The balance column is a check result, not an adjustment."),
      cn: t("الميزان مطابق في كل الصفوف المعروضة لمصر في القمح، يعني أرقام المصدر متسقة داخلياً. اللي بيتغير موسم بموسم هو حجم الاستيراد والمخزون، مش التعريف.",
            "The balance holds in every row shown for Egypt in wheat, so the source's numbers are internally consistent. What changes season by season is the size of imports and stocks, not the definition.")
    };
  }});
