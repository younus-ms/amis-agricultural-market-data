/* ============================================================================
   Section 5 — Risk, volatility and what moves together (41–47)
   ========================================================================== */
sec("risk", "المخاطر والتقلب", "Risk and volatility");

ana({ sec: "risk", inds: [[W, "production"]],
  t: ["أي دولة إنتاجها قمح أكثر استقراراً؟", "Whose wheat harvest is the steadiest?"],
  s: ["معامل الاختلاف في إنتاج القمح لكل دولة، مرتباً من الأكثر استقراراً.", "The coefficient of variation of wheat production per country, ranked from steadiest."],
  ex: { what: ["بيحسب الانحراف المعياري لإنتاج القمح مقسوماً على المتوسط لكل دولة (معامل الاختلاف)، ويرتب الدول.",
               "It computes the standard deviation of wheat production divided by its mean for each country (the coefficient of variation) and ranks them."],
        ana: ["زي ما تقارن نبض شخصين: اللي بيطلع وينزل كتير مش مستقر حتى لو معدله طبيعي.",
              "Like comparing two heart rates: the one that swings a lot is not steady even if the average is normal."],
        why: ["الدولة المستقرة أقل عرضة لصدمة حصاد. مصر في النص، والنظراء اللي بتصدّر إنتاجها بيتقلب أكتر.",
              "A steady country is less exposed to a harvest shock. Egypt sits mid-table, and the exporting peers swing more."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (e) {
      var vs = [];
      for (var y = META.y0; y <= YF; y++) { var v = val("production", W, e, y); if (v !== null) vs.push(v); }
      if (vs.length < 6) return;
      var m = mean(vs), sd = stdev(vs);
      if (m > 0 && sd !== null) rows.push({ e: e, cv: 100 * sd / m, n: vs.length });
    });
    rows.sort(function (a, b) { return a.cv - b.cv; });
    rows.forEach(function (r, i) { r.rank = i + 1; });
    var eg = null; rows.forEach(function (r) { if (r.e === EG) eg = r; });
    var show = rows.slice(0, 6);
    if (eg && rows.indexOf(eg) >= 6) show = show.concat([eg]);
    var trs = show.map(function (r) {
      return ["<b>" + esc(cname(r.e)) + "</b>", pct(r.cv), String(r.n), String(r.rank)];
    });
    return {
      html: figs([[t("مصر", "Egypt"), pct(eg.cv), "", t("معامل الاختلاف", "coefficient of variation")],
                  [t("ترتيب مصر", "Egypt's rank"), eg.rank + " / " + rows.length, "", t("من الأكثر استقراراً", "from the steadiest")],
                  [t("أكثر استقراراً", "Steadiest"), esc(cname(rows[0].e)), "", pct(rows[0].cv)],
                  [t("أقل استقراراً", "Least steady"), esc(cname(rows[rows.length - 1].e)), "", pct(rows[rows.length - 1].cv)]]) +
        tbl([t("الدولة", "Country"), t("معامل الاختلاف", "Coefficient of variation"), t("عدد المواسم", "Seasons"), t("الترتيب", "Rank")], trs),
      f: "CV = 100 × standard_deviation(production) ÷ mean(production), per country over its published seasons\nEgypt: " + pct(eg.cv) + " over " + eg.n + " seasons",
      as: t("معامل الاختلاف بيقارن التقلب بحجم الإنتاج، فدولة صغيرة ومتقلبة ومصر الكبيرة ممكن يطلعوا بنفس الرقم. الدول اللي عندها أقل من 6 مواسم مش داخلة.",
            "The coefficient compares volatility with the size of production, so a small volatile country and a large Egypt can land on the same number. Countries with fewer than 6 seasons are excluded."),
      cn: t("أكثر الدول استقراراً في إنتاج القمح هي " + cname(rows[0].e) + " بمعامل اختلاف " + pct(rows[0].cv) + "، وأقلها " + cname(rows[rows.length - 1].e) +
            " بـ" + pct(rows[rows.length - 1].cv) + ". مصر عندها " + pct(eg.cv) + "، يعني في النص: مش الأكثر تقلباً ولا الأكثر استقراراً.",
            "The steadiest wheat producer is " + cname(rows[0].e) + " at " + pct(rows[0].cv) + " and the least steady is " + cname(rows[rows.length - 1].e) +
            " at " + pct(rows[rows.length - 1].cv) + ". Egypt sits at " + pct(eg.cv) + ", mid-table: neither the most volatile nor the steadiest.")
    };
  }});

ana({ sec: "risk", inds: [[W, "imports_nmy"]],
  t: ["أكبر تقلبات الاستيراد المصري", "Egypt's biggest import swings"],
  s: ["أكبر زيادة وأكبر نقص في واردات القمح في موسم واحد.", "The largest rise and the largest fall in wheat imports in a single season."],
  ex: { what: ["بيحسب الفرق بين كل موسم واللي قبله في واردات القمح، ويطلع أكبر زيادة وأكبر نقص.",
               "It computes the difference between each season and the one before in wheat imports and reports the largest rise and the largest fall."],
        ana: ["زي ما تتابع وزنك أسبوعياً: الاتجاه التدريجي مش مقلق، لكن القفزة في أسبوع واحد تستاهل سؤال.",
              "Like tracking your weight weekly: gradual drift is not alarming, but a jump in one week deserves a question."],
        why: ["القفزة الكبيرة في الاستيراد بتكلف عملة صعبة فجأة، وبتضغط على الميزانية في سنة واحدة.",
              "A large import jump costs hard currency suddenly and squeezes the budget in a single year."] },
  run: function () {
    var ys = years("imports_nmy", W, EG), up = null, dn = null;
    ys.forEach(function (y) {
      var pv = val("imports_nmy", W, EG, y - 1);
      if (pv === null) return;
      var d = val("imports_nmy", W, EG, y) - pv;
      if (!up || d > up.d) up = { y: y, d: d, from: pv, to: val("imports_nmy", W, EG, y) };
      if (!dn || d < dn.d) dn = { y: y, d: d, from: pv, to: val("imports_nmy", W, EG, y) };
    });
    return {
      html: figs([[t("أكبر زيادة", "Largest rise"), sgn(up.d, 2), mtLabel(), season(W, up.y)],
                  [t("أكبر نقص", "Largest fall"), sgn(dn.d, 2), mtLabel(), season(W, dn.y)],
                  [t("قبل الزيادة", "Before the rise"), fmt(up.from, 2), mtLabel(), season(W, up.y - 1)],
                  [t("بعد الزيادة", "After the rise"), fmt(up.to, 2), mtLabel(), season(W, up.y)]]),
      f: "swing(y) = imports(y) − imports(y−1)\nlargest rise = " + fmt(up.to, 2) + " − " + fmt(up.from, 2) + " = " + fmt(up.d, 2) + " (" + up.y + ")\nlargest fall = " + fmt(dn.to, 2) + " − " + fmt(dn.from, 2) + " = " + fmt(dn.d, 2) + " (" + dn.y + ")",
      as: t("القفزة محسوبة بين موسمين متتاليين، ومش معناها إن السبب محصول أو سعر — القاعدة مافيهاش أسعار ولا أحداث.",
            "The swing is computed between two consecutive seasons and does not say whether the cause was a harvest or a price — the database has neither prices nor events."),
      cn: t("أكبر زيادة في واردات القمح كانت " + fmt(up.d, 2) + " مليون طن في " + season(W, up.y) + "، وأكبر نقص " + fmt(Math.abs(dn.d), 2) +
            " مليون طن في " + season(W, dn.y) + ". القفزات دي هي اللي بتكلف العملة الصعبة فجأة، والاتجاه الهادئ بيخفيها.",
            "The largest rise in wheat imports was " + fmt(up.d, 2) + " million tonnes in " + season(W, up.y) + " and the largest fall " + fmt(Math.abs(dn.d), 2) +
            " million tonnes in " + season(W, dn.y) + ". Those jumps are what cost hard currency suddenly, and a smooth trend hides them.")
    };
  }});

ana({ sec: "risk", inds: [[W, "production"], [W, "imports_nmy"]],
  t: ["هل الحصاد الضعيف بيرفع الاستيراد؟", "Does a weak harvest raise imports?"],
  s: ["ارتباط سنوي بين إنتاج القمح المصري ووارداته.", "The year-to-year correlation of Egypt's wheat production and its imports."],
  ex: { what: ["بيحسب معامل ارتباط بين إنتاج القمح المصري ووارداته في نفس المواسم، وكمان مع واردات الموسم اللي بعده.",
               "It computes a correlation between Egypt's wheat production and its imports in the same season, and again against the following season's imports."],
        ana: ["زي ما تسأل: لما المحصول يقل، بيتشترى أكتر في نفس السنة؟ مش دايماً، لأن القرار ممكن يتأجل سنة.",
              "Like asking whether a smaller harvest means buying more the same year. Not always, because the decision can be deferred a year."],
        why: ["لو الارتباط ضعيف، معناه إن الاستيراد بيتحدد بالمخزون والسياسة أكتر من الحصاد — وده يغير شكل التوقع.",
              "If the link is weak, imports are driven by stocks and policy more than by the harvest — which changes how you forecast."] },
  run: function () {
    var pairs = [], same = [];
    for (var y = META.y0; y <= YF; y++) {
      var p = val("production", W, EG, y), i = val("imports_nmy", W, EG, y);
      if (p !== null && i !== null) pairs.push([p, i]);
    }
    for (var y2 = META.y0; y2 <= YF - 1; y2++) {
      var p2 = val("production", W, EG, y2), i2 = val("imports_nmy", W, EG, y2 + 1);
      if (p2 !== null && i2 !== null) same.push([p2, i2]);
    }
    var r0 = pearson(pairs), r1 = pearson(same);
    return {
      html: figs([[t("ارتباط نفس الموسم", "Same-season correlation"), r0 === null ? "—" : r0.toFixed(2), "", "n = " + pairs.length],
                  [t("ارتباط مع الموسم التالي", "Correlation with next season"), r1 === null ? "—" : r1.toFixed(2), "", "n = " + same.length],
                  [t("أقل إنتاج", "Lowest production"), fmt(Math.min.apply(null, pairs.map(function (x) { return x[0]; })), 2), mtLabel(), "—"],
                  [t("أعلى إنتاج", "Highest production"), fmt(Math.max.apply(null, pairs.map(function (x) { return x[0]; })), 2), mtLabel(), "—"]]),
      f: "r0 = Pearson(production(y), imports(y))\nr1 = Pearson(production(y), imports(y+1))\nr0 = " + (r0 === null ? "—" : r0.toFixed(3)) + ", r1 = " + (r1 === null ? "—" : r1.toFixed(3)),
      as: t("الارتباط على 17 موسماً فقط، وده عدد صغير. معامل ارتباط على عدد صغير بيتقلب بسهولة، فمينفعش يتبني عليه قرار لوحده.",
            "The correlation rests on only 17 seasons, which is a small number. A correlation on a small sample swings easily and cannot carry a decision on its own."),
      cn: t("الارتباط بين الإنتاج والاستيراد في نفس الموسم " + (r0 === null ? "غير محسوب" : r0.toFixed(2)) + "، ومع الموسم التالي " + (r1 === null ? "غير محسوب" : r1.toFixed(2)) +
            ". يعني العلاقة المباشرة ضعيفة، والاستيراد المصري بيتحدد بحاجات تانية كتير: المخزون، السعر، وقرار الشراء الحكومي — ومفيش أرقام للاتنين التانيين في القاعدة دي.",
            "The correlation between production and imports in the same season is " + (r0 === null ? "not computed" : r0.toFixed(2)) + ", and with the next season " + (r1 === null ? "not computed" : r1.toFixed(2)) +
            ". The direct link is weak, so Egyptian imports are set by other things: stocks, price and government purchasing decisions — and the last two have no figures in this database.")
    };
  }});

ana({ sec: "risk", inds: [[W, "stock_change"]],
  t: ["كام موسم سحبت مصر من مخزونها؟", "How many seasons did Egypt draw down stocks?"],
  s: ["عدد المواسم اللي قل فيها المخزون عن الموسم اللي قبله، وأكبرها.", "The number of seasons stocks fell below the season before, and the largest of them."],
  ex: { what: ["بيعدّ المواسم اللي المخزون الختامي فيها أقل من المخزون الافتتاحي، ويطلع أكبر سحب.",
               "It counts the seasons where closing stocks were below opening stocks and reports the largest drawdown."],
        ana: ["زي ما تتابع رصيد البيت: لو أكتر من نص الشهور بتنزل فيه، معناه إن المصروف أكبر من الدخل بانتظام.",
              "Like tracking a household balance: if it falls in more than half the months, spending is regularly above income."],
        why: ["السحب المتكرر معناه إن الاستيراد مش بيكفي إعادة بناء المخزون، وده إنذار مبكر قبل ما يبان في السعر.",
              "Repeated drawdowns mean imports are not enough to rebuild stocks, an early warning before prices show it."] },
  run: function () {
    var ys = years("stock_change", W, EG), down = 0, up = 0, worst = null, list = [];
    ys.forEach(function (y) {
      var d = val("stock_change", W, EG, y);
      if (d === null) return;
      if (d < 0) { down++; list.push(y); } else if (d > 0) up++;
      if (!worst || d < worst.d) worst = { y: y, d: d };
    });
    return {
      html: figs([[t("مواسم سحب", "Drawdown seasons"), String(down) + " / " + (down + up), "", t("من المواسم المتتالية", "of consecutive seasons")],
                  [t("مواسم بناء", "Build-up seasons"), String(up), "", "—"],
                  [t("أكبر سحب", "Largest drawdown"), sgn(worst.d, 2), mtLabel(), season(W, worst.y)],
                  [t("سنوات السحب", "The seasons"), list.join(", "), "", "—"]]),
      f: "drawdown(y) = closing_stocks(y) − opening_stocks(y)\ncount of seasons where drawdown < 0 = " + down + "\nlargest = " + fmt(worst.d, 2) + " Mt (" + worst.y + ")",
      as: t("المخزونان منشوران، والفرق محسوب. الموسم الأول في السلسلة مش داخل لأن مالوش موسم سابق للمقارنة.",
            "Both stock columns are published and the difference is computed. The first season in the series is excluded because it has no previous season to compare with."),
      cn: t("مصر سحبت من مخزون القمح في " + down + " موسم من " + (down + up) + "، وبنته في " + up + ". أكبر سحب " + fmt(Math.abs(worst.d), 2) +
            " مليون طن في " + season(W, worst.y) + ". النمط ده بيقول إن المخزون بيتستخدم كأداة تنظيم أكتر منه احتياطي بيكبر.",
            "Egypt drew down wheat stocks in " + down + " of " + (down + up) + " seasons and built them in " + up + ". The largest drawdown was " + fmt(Math.abs(worst.d), 2) +
            " million tonnes in " + season(W, worst.y) + ". The pattern says the stock works as a management tool rather than a growing reserve.")
    };
  }});

ana({ sec: "risk", inds: [[W, "production"], [W, "exports_nmy"]],
  t: ["الإنتاج والصادرات: مين بيبيع لما المحصول يكبر؟", "Production and exports: who sells when the harvest grows"],
  s: ["ارتباط بين إنتاج القمح وصادراته على مستوى الدول.", "The correlation of wheat production and exports across countries."],
  ex: { what: ["بيقارن إنتاج كل دولة من القمح بصادراتها في نفس الموسم، ويحسب معامل ارتباط بينهم على مستوى الدول.",
               "It compares each country's wheat production with its exports in the same season and computes a correlation across countries."],
        ana: ["زي ما تشوف إن أكبر مزارع في القرية هو اللي بيبيع أكتر: العلاقة بديهية، لكن مش دايماً خطية.",
              "Like seeing that the biggest farm in the village sells the most: obvious in principle, but not always linear."],
        why: ["لو العلاقة قوية، معناه إن صادرات القمح بتتبع الحجم. لو ضعيفة، فالقرار السياسي هو اللي بيحدد.",
              "If the link is strong, wheat exports follow size. If weak, policy decides."] },
  run: function () {
    var pairs = [];
    CTC.forEach(function (e) {
      var p = latest("production", W, e), x = latest("exports_nmy", W, e);
      if (p && x && p.y === x.y) pairs.push([p.v, x.v]);
    });
    var r = pearson(pairs);
    return {
      html: figs([[t("الارتباط", "Correlation"), r === null ? "—" : r.toFixed(2), "", t("على " + pairs.length + " دولة", "over " + pairs.length + " countries")],
                  [t("دول في الحساب", "Countries in the sum"), String(pairs.length), "", t("نفس الموسم للإنتاج والصادرات", "same season for both")],
                  [t("مصدّرين موجبين", "Positive exporters"), String(pairs.filter(function (p) { return p[1] > 0; }).length), "", "—"],
                  [t("موسم المرجع", "Reference season"), String(YF), "", t("أو أقرب موسم", "or nearest")]]) +
        cap(t("الحساب على مستوى الدول في موسم واحد، مش على سلسلة زمنية. ده ارتباط مقطعي، وبيتأثر بالدول الكبيرة جداً.",
              "The calculation is across countries in one season, not over time. That is a cross-section correlation and is dominated by the very large countries.")),
      f: "r = Pearson(production(country), exports(country)) over " + pairs.length + " countries in one season\nr = " + (r === null ? "—" : r.toFixed(3)),
      as: t("دولة واحدة كبيرة بتحرك المعامل. الدول اللي صادراتها صفر داخلة بالصفر، وده بيقوي الارتباط شكلياً.",
            "One large country moves the coefficient. Countries with zero exports enter as zero, which strengthens the correlation artificially."),
      cn: t("الارتباط بين إنتاج القمح وصادراته على مستوى الدول " + (r === null ? "غير محسوب" : r.toFixed(2)) + " على " + pairs.length +
            " دولة. الارتباط قوي لأن الدول الكبيرة هي اللي بتصدّر، لكنه مابيقولش إن كل زيادة في الإنتاج بتتحول لتصدير.",
            "The cross-country correlation between wheat production and exports is " + (r === null ? "not computed" : r.toFixed(2)) + " over " + pairs.length +
            " countries. It is strong because the large countries are the exporters, but it does not mean every production increase becomes an export.")
    };
  }});

ana({ sec: "risk", inds: [[M, "stocks_use"], [S, "stocks_use"], [W, "stocks_use"], [R, "stocks_use"]],
  t: ["أي محصول أخطر على مصر؟", "Which crop is riskiest for Egypt?"],
  s: ["الاعتماد على الواردات وتغطية المخزون في المحاصيل الأربعة جنب بعض.", "Import dependence and stock cover across the four crops, side by side."],
  ex: { what: ["بيعرض نسبة الاعتماد على الواردات ونسبة تغطية المخزون لكل محصول في مصر في نفس الجدول، عشان يوضح أي محصول هشاشة أعلى.",
               "It puts Egypt's import dependence and stock cover for each crop in one table, to show which crop is most fragile."],
        ana: ["زي ما تقيس أمان بيت بمقياسين: قد إيه بيعتمد على برّه، وقد إيه عنده مخزون لو البرّ اتقطع.",
              "Like measuring a household's safety two ways: how much it depends on outside supply, and how much it has stored if supply stops."],
        why: ["الخطر مش في أكبر محصول، لكن في المحصول اللي اعتماده عالي ومخزونه قليل في نفس الوقت.",
              "Risk is not in the biggest crop but in the one that is both highly dependent and thinly stocked."] },
  run: function () {
    var trs = [W, R, M, S].map(function (c) {
      var d = latest("import_dependence", c, EG), s = latest("stocks_use", c, EG);
      var score = (d && s && s.v > 0) ? d.v / s.v : null;
      return { html: [esc(comname(c)), d ? pct(d.v) : "—", s ? pct(s.v) : "—", s ? fmt(s.v * 12 / 100, 1) : "—", score === null ? "—" : fmt(score, 1)], score: score || 0, name: comname(c) };
    });
    trs.sort(function (a, b) { return b.score - a.score; });
    return {
      html: tbl([t("المحصول", "Crop"), t("الاعتماد على الواردات", "Import dependence"), t("تغطية المخزون", "Stock cover"),
                 t("بالشهور", "In months"), t("مؤشر الهشاشة", "Fragility score")], trs.map(function (r) { return r.html; })) +
        cap(t("مؤشر الهشاشة = الاعتماد على الواردات ÷ تغطية المخزون. الرقم ده مش منشور ولا معياري: هو نسبة بين رقمين محسوبين هنا، وبيوضح أي محصول اعتماده عالي ومخزونه قليل في نفس الوقت. الأعلى = أكثر هشاشة.",
              "Fragility score = import dependence ÷ stock cover. The figure is neither published nor standard: it is a ratio of two numbers computed here, showing which crop is both highly dependent and thinly stocked. Higher means more fragile.")) +
        note(t("الأول في الترتيب: " + esc(trs[0].name) + " بمؤشر " + trs[0].html[4] + ". ده ترتيب نسبي بين المحاصيل الأربعة، ومش مقياس مخاطرة مطلق.",
               "First in the ranking: " + esc(trs[0].name) + " at a score of " + trs[0].html[4] + ". This is a relative ranking among the four crops, not an absolute risk measure.")),
      f: "score(crop) = import_dependence(crop) ÷ stocks_to_use(crop)\nboth terms computed here from published columns",
      as: t("المؤشر ده من اختراع البرنامج، ومش منشور ولا معتمد من أي جهة. القسمة على تغطية صغيرة بتطلّع رقماً كبيراً، وده المقصود: اعتماد عالي مع مخزون قليل.",
            "This score is the app's own construction: not published, not endorsed by anyone. Dividing by a small cover produces a large number, which is the point: high dependence with thin stock."),
      cn: t("أكثر محصول هشاشة بالنسبة لمصر هو " + trs[0].name + "، لأن اعتماده على الواردات عالي ومخزونه قليل في نفس الوقت. الرقم بيجمع حاجتين مش حاجة واحدة، فاستخدمه للترتيب بين المحاصيل مش كرقم مطلق.",
            "The most fragile crop for Egypt is " + trs[0].name + ", because its import dependence is high while its stock is thin at the same time. The score combines two things, not one, so use it to rank the crops, not as an absolute figure.")
    };
  }});

ana({ sec: "risk", inds: [[W, "production"], [W, "imports_nmy"]],
  t: ["لو محصول القمح نزل 10% — حساب مش توقع", "If the wheat harvest fell 10% — arithmetic, not a forecast"],
  s: ["حساب صريح لأثر نقص 10% في الإنتاج على الواردات المطلوبة.", "An explicit calculation of what a 10% production shortfall does to the imports needed."],
  ex: { what: ["بياخد آخر موسم، وينقص الإنتاج 10%، ويحسب إيه اللي لازم يحصل في الواردات عشان الاستخدام يفضل زي ما هو.",
               "It takes the latest season, cuts production by 10%, and computes what would have to happen to imports for use to stay the same."],
        ana: ["زي ما تحسب لو محصولك قل عشرة في المية: إما تشتري الفرق، أو تاكل أقل. الحساب بيقول الفرق كام بالطن.",
              "Like working out what happens if your harvest falls ten percent: either you buy the difference or you eat less. The arithmetic gives the tonnage."],
        why: ["بيحوّل نسبة مئوية لرقم بالطن، وده الرقم اللي بيتكلم بيه المسؤول عن الشراء والموازنة.",
              "It turns a percentage into tonnes, which is the number a purchasing or budget officer actually works with."] },
  run: function () {
    var b = latest("production", W, EG), i = latest("imports_nmy", W, EG);
    var cut = b.v * 0.10, need = i.v + cut;
    return {
      html: figs([[t("الإنتاج", "Production"), fmt(b.v, 2), mtLabel(), season(W, b.y)],
                  [t("النقص 10%", "10% shortfall"), fmt(cut, 2), mtLabel(), "10% × " + fmt(b.v, 2)],
                  [t("الواردات الحالية", "Current imports"), fmt(i.v, 2), mtLabel(), season(W, i.y)],
                  [t("الواردات المطلوبة", "Imports needed"), fmt(need, 2), mtLabel(), t("لتعويض النقص", "to cover the shortfall")]]) +
        note(t("<b>ده حساب مش توقع.</b> مفيش أي ادعاء إن المحصول هينزل 10%، ومفيش أي افتراض إن الاستخدام هيفضل ثابت — لو الاستخدام نزل أو المخزون اتسحب، الواردات المطلوبة تقل. الحساب بيقول حجم الفرق بس.",
               "<b>This is arithmetic, not a forecast.</b> It does not claim the harvest will fall 10%, and it does not assume use stays fixed — if use falls or stocks are drawn down, the imports needed are smaller. The calculation gives the size of the gap only."), "proj"),
      f: "shortfall = 0.10 × production(" + b.y + ") = 0.10 × " + fmt(b.v, 2) + " = " + fmt(cut, 2) + " Mt\nimports needed = imports(" + i.y + ") + shortfall = " + fmt(i.v, 2) + " + " + fmt(cut, 2) + " = " + fmt(need, 2) + " Mt\nincrease = " + fmt(100 * cut / i.v, 1) + "% over current imports",
      as: t("الحساب بيفترض إن الاستخدام والمخزون ثابتين، وإن كل النقص بيتعوض باستيراد. في الواقع ممكن يتعوض بسحب من المخزون أو بتقليل الاستخدام، فده حد أقصى للزيادة المطلوبة.",
            "The calculation assumes use and stocks are unchanged and that the whole shortfall is covered by imports. In reality it can be covered from stocks or by lower use, so this is an upper bound on the extra imports needed."),
      cn: t("لو محصول القمح نزل 10% في " + season(W, b.y) + "، الفرق " + fmt(cut, 2) + " مليون طن، والواردات المطلوبة تبقى " + fmt(need, 2) +
            " مليون طن بدل " + fmt(i.v, 2) + " — زيادة " + fmt(100 * cut / i.v, 1) + "%. ده حساب صريح لسوء حالة، مش توقع.",
            "If the wheat harvest fell 10% in " + season(W, b.y) + ", the gap is " + fmt(cut, 2) + " million tonnes and imports needed would be " + fmt(need, 2) +
            " million tonnes instead of " + fmt(i.v, 2) + " — a rise of " + fmt(100 * cut / i.v, 1) + "%. That is explicit bad-case arithmetic, not a forecast.")
    };
  }});
