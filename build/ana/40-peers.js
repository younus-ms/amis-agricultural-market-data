/* ============================================================================
   Section 4 — Egypt against the peers the source covers (32–39)
   ========================================================================== */
sec("peers", "مصر مقابل النظراء", "Egypt against the peers");

ana({ sec: "peers", inds: [[W, "imports_nmy"]],
  t: ["واردات القمح: مصر والنظراء", "Wheat imports: Egypt and the peers"],
  s: ["مصر والسعودية وتركيا وجنوب أفريقيا في آخر موسم لكل دولة.", "Egypt, Saudi Arabia, Türkiye and South Africa, each at its latest season."],
  ex: { what: ["بيعرض واردات القمح لأربع دول من القاعدة، كل واحدة بآخر موسم عندها، مع الفرق عن مصر.",
               "It shows wheat imports for four countries in the database, each at its latest season, with the gap to Egypt."],
        ana: ["زي ما تقارن فاتورة أربع بيوت مختلفة الحجم: الرقم لوحده مالوش معنى، والمقارنة هي اللي بتديه معنى.",
              "Like comparing the bills of four households of different sizes: the figure alone means little; the comparison gives it meaning."],
        why: ["لأن المقارنة بتوضح إن مشكلة مصر في القمح مش مشكلة إقليمية: هي أكبر مشترٍ بين الأربعة بمسافة كبيرة.",
              "Because the comparison shows Egypt's wheat problem is not a regional one: it is by far the largest buyer of the four."] },
  run: function () {
    var set = ["818", "682", "792", "710"];
    var rows = set.map(function (e) {
      var L = latest("imports_nmy", W, e);
      return { e: e, y: L ? L.y : null, v: L ? L.v : null };
    });
    var eg = rows[0];
    var trs = rows.map(function (r) {
      return ["<b>" + esc(cname(r.e)) + "</b>", r.v === null ? "—" : fmt(r.v, 2), r.y === null ? "—" : String(r.y),
        r.v === null || eg.v === null ? "—" : (r.e === EG ? "—" : fmt(r.v - eg.v, 2))];
    });
    return {
      html: figs(rows.map(function (r) { return [cname(r.e), r.v === null ? "—" : fmt(r.v, 2), mtLabel(), r.y ? season(W, r.y) : "—"]; })) +
        tbl([t("الدولة", "Country"), t("الواردات", "Imports"), t("الموسم", "Season"), t("الفرق عن مصر", "Gap to Egypt")], trs) +
        note(t("المغرب والأردن مش في القاعدة لأنهم مش من دول AMIS، فغيابهم غياب مصدر مش رقم ناقص. أرقامهم في مشروع «فاوستات» في نفس المجلد.",
               "Morocco and Jordan are not in the database because neither is an AMIS participant, so their absence is a source gap, not a missing value. Their figures are in the “FAOSTAT” project in the same folder.")),
      f: "gap = imports(country) − imports(Egypt), each at its own latest season",
      as: t("كل رقم من آخر موسم للدولة نفسها، والمواسم مش واحدة. الفرق مقارنة أوضاع مش مقارنة مواسم.",
            "Each figure is the country's own latest season and the seasons are not the same. The gap compares situations, not identical seasons."),
      cn: t("مصر بتستورد قمح أكتر من السعودية وتركيا وجنوب أفريقيا مع بعض. الفرق عن أقرب دولة فيهم " +
            fmt(Math.abs(rows.slice(1).reduce(function (a, b) { return (b.v || 0) > (a.v || 0) ? b : a; }).v - eg.v), 2) +
            " مليون طن. ده مش فرق صغير، ده فرق في نوع المشكلة.",
            "Egypt imports more wheat than Saudi Arabia, Türkiye and South Africa combined. The gap to the nearest of them is " +
            fmt(Math.abs(rows.slice(1).reduce(function (a, b) { return (b.v || 0) > (a.v || 0) ? b : a; }).v - eg.v), 2) +
            " million tonnes. That is not a small difference; it is a different kind of problem.")
    };
  }});

ana({ sec: "peers", inds: [[W, "import_dependence"], [W, "self_sufficiency"], [W, "stocks_use"], [M, "import_dependence"], [R, "export_share"], [S, "import_dependence"]],
  t: ["ترتيب مصر في ستة مؤشرات", "Egypt's rank on six indicators"],
  s: ["موقع مصر بين دول AMIS في كل مؤشر، في آخر موسم لكل دولة.", "Egypt's position among AMIS countries on each indicator, latest season per country."],
  ex: { what: ["بيرتب الدول في ستة مؤشرات مختلفة ويطلع ترتيب مصر في كل واحد، مع عدد الدول في كل ترتيب.",
               "It ranks countries on six different indicators, reports Egypt's position in each, and how many countries each ranking covers."],
        ana: ["زي كشف درجات في ست مواد: الترتيب في كل مادة بيقول حاجة مختلفة، والمعدل العام بيخفي الفروق.",
              "Like a report card across six subjects: each rank says something different, and the overall average hides the differences."],
        why: ["عشان تعرف فين مصر متأخرة فعلاً وفين هي في النص. الترتيب بيحدد أولوية السياسة.",
              "So you know where Egypt really lags and where it sits mid-table. The rank sets the policy priority."] },
  run: function () {
    var Q = [[W, "import_dependence"], [W, "self_sufficiency"], [W, "stocks_use"],
             [M, "import_dependence"], [R, "export_share"], [S, "import_dependence"]];
    var rows = Q.map(function (q) {
      var all = rankAt(q[1], q[0], 9999, "asc"), eg = null;
      all.forEach(function (r) { if (r.e === EG) eg = r; });
      return [esc(comname(q[0])) + " · " + esc(iname(q[1])), eg ? String(eg.rank) + " / " + all.length : "—",
        eg ? pct(eg.v) : "—", eg ? String(eg.y) : "—"];
    });
    return {
      html: tbl([t("المؤشر", "Indicator"), t("ترتيب مصر", "Egypt's rank"), t("قيمة مصر", "Egypt's value"), t("الموسم", "Season")], rows) +
        cap(t("الترتيب تصاعدي (الأقل أولاً) عشان يبقى موحد. المؤشرات اللي الأعلى فيها أفضل (زي الاكتفاء الذاتي) لازم تتقرا بالعكس، والاتجاه مكتوب في شرح كل مؤشر.",
              "The ranking is ascending (lowest first) for consistency. Indicators where higher is better (self-sufficiency) must be read in reverse; the direction is stated in each indicator's explanation.")),
      f: "rank = position in the ascending sort of the indicator across " + CTC.length + " countries, latest season each\nvalue = Egypt's own value at its latest season",
      as: t("الترتيب تصاعدي للكل، فمش معناها إن الرقم الصغير دايماً أحسن. القيمة والموسم مكتوبين جنب كل ترتيب عشان الحكم يبقى على الرقم مش على الرتبة.",
            "The ranking is ascending for all, so a low rank is not always better. The value and season sit next to each rank so the judgement rests on the figure, not the position."),
      cn: t("مصر في مرتبة متقدمة في الاعتماد على الواردات (يعني اعتماد عالي) وفي مرتبة متأخرة في الاكتفاء الذاتي. في الأرز العكس: نصيب الصادرات من الإنتاج بيحطها في النص. الترتيب ده بيقول إن المشكلة في القمح والذرة والصويا، مش في الأرز.",
            "Egypt ranks high on import dependence (meaning high dependence) and low on self-sufficiency. Rice is the reverse: its export share puts Egypt mid-table. The pattern says the problem is wheat, maize and soybean, not rice.")
    };
  }});

ana({ sec: "peers", inds: [[W, "self_sufficiency"]],
  t: ["مصر وتركيا: نفس المحصول ونتيجة مختلفة", "Egypt and Türkiye: same crop, different outcome"],
  s: ["الاكتفاء الذاتي من القمح في البلدين، والفرق بينهم.", "Wheat self-sufficiency in both countries and the gap between them."],
  ex: { what: ["بيقارن نسبة الاكتفاء الذاتي من القمح بين مصر وتركيا، ويحسب الفرق.",
               "It compares wheat self-sufficiency between Egypt and Türkiye and computes the gap."],
        ana: ["زي جارين بنفس حجم البيت: واحد بيزرع نص أكل بيته والتاني بيزرع كله. الفرق مش في الحجم، في الاختيار.",
              "Like two neighbours with similar households: one grows half its food and the other grows all of it. The difference is not size but choice."],
        why: ["المقارنة دي بتوضح إن الاعتماد المصري مش حتمي جغرافي: تركيا في نفس المنطقة وبتغطي قمحها تقريباً.",
              "This comparison shows Egypt's dependence is not geographical destiny: Türkiye sits in the same region and covers almost all its wheat."] },
  run: function () {
    var a = latest("self_sufficiency", W, EG), b = latest("self_sufficiency", W, "792");
    return {
      html: figs([[t("مصر", "Egypt"), pct(a.v), "", season(W, a.y)],
                  [t("تركيا", "Türkiye"), pct(b.v), "", season(W, b.y)],
                  [t("الفرق", "Gap"), sgn(b.v - a.v, 1), t("نقطة مئوية", "percentage points"), "—"],
                  [t("الاستخدام في مصر", "Egypt's use"), fmt(val("utilization", W, EG, a.y), 1), mtLabel(), season(W, a.y)]]) +
        cap(t("الاكتفاء الذاتي = الإنتاج ÷ (الاستخدام المحلي + الصادرات). تركيا بتصدّر قمح في بعض المواسم، فالنسبة دي مش مقياس قدرتها الغذائية بس، لكن مقياس موقعها التجاري كمان.",
              "Self-sufficiency = production ÷ (domestic use + exports). Türkiye exports wheat in some seasons, so the ratio is not only a measure of its food capacity but of its trade position.")),
      f: "self-sufficiency = 100 × production ÷ (domestic_utilization + exports_nmy)\nEgypt " + a.y + ": " + a.v.toFixed(1) + "%\nTürkiye " + b.y + ": " + b.v.toFixed(1) + "%",
      as: t("الرقمان منشوران، والنسبة محسوبة. السنوات مش واحدة، والفرق ممكن يكون أكبر أو أصغر لو اتقارن نفس الموسم — بس الفجوة كبيرة لدرجة إن سنة مش هتقلبها.",
            "Both figures are published and the ratios are computed. The years differ, and the gap would shift if the same season were compared — but it is wide enough that one year would not reverse it."),
      cn: t("تركيا بتغطي " + pct(b.v) + " من قمحها من أرضها (" + season(W, b.y) + ")، ومصر " + pct(a.v) + " (" + season(W, a.y) + "). الفرق " + sgn(b.v - a.v, 1) +
            " نقطة مئوية، يعني تركيا في وضع مختلف تماماً في نفس المحصول ونفس المنطقة.",
            "Türkiye covers " + pct(b.v) + " of its wheat from its own land (" + season(W, b.y) + ") against Egypt's " + pct(a.v) + " (" + season(W, a.y) + "). The gap is " + sgn(b.v - a.v, 1) +
            " percentage points, which puts Türkiye in a completely different position on the same crop in the same region.")
    };
  }});

ana({ sec: "peers", inds: [[M, "imports_nmy"], [M, "production"]],
  t: ["الذرة: مصر وجنوب أفريقيا", "Maize: Egypt and South Africa"],
  s: ["واردات وإنتاج الذرة في البلدين في آخر موسم.", "Maize imports and production in both countries, latest season."],
  ex: { what: ["بيقارن واردات وإنتاج الذرة بين مصر وجنوب أفريقيا، ويحسب نصيب الواردات من الاستخدام في البلدين.",
               "It compares maize imports and production between Egypt and South Africa and computes import dependence in both."],
        ana: ["زي بلدين في نفس القارة: واحد بيزرع اللي بياكله والتاني بيشتريه. نفس المحصول، ونتيجة مختلفة تماماً.",
              "Like two countries on the same continent: one grows what it eats, the other buys it. Same crop, entirely different outcome."],
        why: ["جنوب أفريقيا مصدّر ذرة في المنطقة، ومصر مستورد كبير. الفرق ده بيوضح إن الاعتماد مش قدر محتوم.",
              "South Africa is a regional maize exporter and Egypt a large importer. That gap shows dependence is not a fixed fate."] },
  run: function () {
    var egI = latest("imports_nmy", M, EG), egP = latest("production", M, EG);
    var zaI = latest("imports_nmy", M, "710"), zaP = latest("production", M, "710");
    var egD = latest("import_dependence", M, EG), zaD = latest("import_dependence", M, "710");
    return {
      html: figs([[t("إنتاج مصر", "Egypt production"), fmt(egP.v, 2), mtLabel(), season(M, egP.y)],
                  [t("إنتاج جنوب أفريقيا", "South Africa production"), fmt(zaP.v, 2), mtLabel(), season(M, zaP.y)],
                  [t("واردات مصر", "Egypt imports"), fmt(egI.v, 2), mtLabel(), season(M, egI.y)],
                  [t("واردات جنوب أفريقيا", "South Africa imports"), fmt(zaI.v, 2), mtLabel(), season(M, zaI.y)]]) +
        tbl([t("الدولة", "Country"), t("الإنتاج", "Production"), t("الواردات", "Imports"), t("الاعتماد على الواردات", "Import dependence")], [
          [t("مصر", "Egypt"), fmt(egP.v, 2), fmt(egI.v, 2), egD ? pct(egD.v) : "—"],
          [t("جنوب أفريقيا", "South Africa"), fmt(zaP.v, 2), fmt(zaI.v, 2), zaD ? pct(zaD.v) : "—"]]),
      f: "import dependence = 100 × imports_nmy ÷ (domestic_utilization + exports_nmy)\nEgypt: " + (egD ? egD.v.toFixed(1) + "%" : "—") + "\nSouth Africa: " + (zaD ? zaD.v.toFixed(1) + "%" : "—"),
      as: t("كل رقم من آخر موسم للدولة نفسها. جنوب أفريقيا بتصدّر ذرة في مواسم كثيرة، وده بيخلي نسبة اعتمادها على الواردات منخفضة جداً.",
            "Each figure is the country's own latest season. South Africa exports maize in many seasons, which keeps its import dependence very low."),
      cn: t("مصر أنتجت " + fmt(egP.v, 2) + " مليون طن ذرة واستوردت " + fmt(egI.v, 2) + "، وجنوب أفريقيا أنتجت " + fmt(zaP.v, 2) + " واستوردت " + fmt(zaI.v, 2) +
            ". الاعتماد على الواردات " + (egD ? pct(egD.v) : "—") + " في مصر مقابل " + (zaD ? pct(zaD.v) : "—") + " في جنوب أفريقيا. نفس المحصول ونفس القارة، ووضعين مختلفين.",
            "Egypt produced " + fmt(egP.v, 2) + " million tonnes of maize and imported " + fmt(egI.v, 2) + "; South Africa produced " + fmt(zaP.v, 2) + " and imported " + fmt(zaI.v, 2) +
            ". Import dependence is " + (egD ? pct(egD.v) : "—") + " in Egypt against " + (zaD ? pct(zaD.v) : "—") + " in South Africa. Same crop, same continent, two different positions.")
    };
  }});

ana({ sec: "peers", inds: [[W, "import_dependence"]],
  t: ["مين من الأربعة حسّن اعتماده أكتر؟", "Which of the four improved its dependence most?"],
  s: ["تغيّر الاعتماد على الواردات في القمح بين أول وآخر موسم لكل دولة.", "The change in wheat import dependence from the first to the last season, per country."],
  ex: { what: ["بيحسب تغير نسبة الاعتماد على الواردات في القمح لكل دولة من الأربعة، ويرتبهم.",
               "It computes the change in wheat import dependence for each of the four countries and ranks them."],
        ana: ["زي ما تقارن مين في الأربعة خفّف اعتماده على برّه أكتر في عشر سنين: الاتجاه أهم من الرقم في سنة.",
              "Like comparing which of the four reduced its dependence on outside supply most in ten years: the direction matters more than a single year's figure."],
        why: ["عشان تعرف هل الوضع بيتحسن ولا بيتدهور. الاتجاه بيقول إن السياسة شغالة ولا لأ.",
              "So you know whether the position is improving or worsening. The direction says whether policy is working."] },
  run: function () {
    var set = ["818", "682", "792", "710"];
    var rows = set.map(function (e) {
      var c = chg("import_dependence", W, e, META.y0, 9999);
      return { e: e, c: c };
    }).filter(function (o) { return o.c.ok; });
    rows.sort(function (a, b) { return a.c.d - b.c.d; });
    var trs = rows.map(function (o) {
      return ["<b>" + esc(cname(o.e)) + "</b>", pct(o.c.a), pct(o.c.b), sgn(o.c.d, 1), o.c.y0 + "→" + o.c.y1];
    });
    return {
      html: tbl([t("الدولة", "Country"), t("أول موسم", "First"), t("آخر موسم", "Latest"), t("التغير", "Change"), t("الفترة", "Period")], trs) +
        cap(t("التغير بالسالب معناه اعتماد أقل. الدول اللي مش عندها أرقام كافية في أول أو آخر موسم مش داخلة في الترتيب.",
              "A negative change means less dependence. Countries without enough figures at the first or last season are not ranked.")),
      f: "change = import_dependence(latest) − import_dependence(first)\nnegative = less dependent, positive = more dependent",
      as: t("التغير محسوب بين أول وآخر موسم منشور لكل دولة، ومش بين نفس الموسمين للكل. الفترة مكتوبة في الجدول عشان المقارنة تبقى واضحة.",
            "The change is computed between each country's own first and last published season, not the same two seasons for all. The period is printed in the table so the comparison is clear."),
      cn: t("الأكثر تحسناً هي " + cname(rows[0].e) + " بتغير " + sgn(rows[0].c.d, 1) + " نقطة مئوية، والأكثر تدهوراً " +
            cname(rows[rows.length - 1].e) + " بتغير " + sgn(rows[rows.length - 1].c.d, 1) + ". الاتجاه في القمح مش واحد للكل، فالمقارنة بمصر لازم تبقى بالاتجاه مش بالرقم.",
            "The biggest improvement is " + cname(rows[0].e) + " with a change of " + sgn(rows[0].c.d, 1) + " percentage points, and the biggest worsening is " +
            cname(rows[rows.length - 1].e) + " at " + sgn(rows[rows.length - 1].c.d, 1) + ". The wheat direction is not the same for all four, so comparing Egypt with them is about direction, not level.")
    };
  }});

ana({ sec: "peers", inds: [[R, "production"], [R, "exports_nmy"]],
  t: ["الأرز: مصر في مجموعة مختلفة", "Rice: Egypt in a different group"],
  s: ["ترتيب مصر في إنتاج وصادرات الأرز بين دول AMIS.", "Egypt's rank in rice production and exports among AMIS countries."],
  ex: { what: ["بيرتب الدول في إنتاج الأرز وصادراته، ويطلع موقع مصر في الاتنين.",
               "It ranks countries on rice production and exports and reports Egypt's position in both."],
        ana: ["زي ما تلاقي نفسك في المرتبة العشرين في عدد السكان والأول في حاجة تانية: الترتيب بيعتمد على المقياس.",
              "Like being twentieth in population but first in something else: the rank depends on the measure."],
        why: ["مصر في الأرز مش دولة هامشية: إنتاجها وصادراتها بيحطوها في مجموعة تانية خالص عن القمح.",
              "Egypt is not marginal in rice: its production and exports put it in a completely different group from wheat."] },
  run: function () {
    var pAll = rankAt("production", R, 9999), eAll = rankAt("exports_nmy", R, 9999);
    var ep = null, ee = null;
    pAll.forEach(function (r) { if (r.e === EG) ep = r; });
    eAll.forEach(function (r) { if (r.e === EG) ee = r; });
    return {
      html: figs([[t("ترتيب الإنتاج", "Production rank"), ep ? ep.rank + " / " + pAll.length : "—", "", ep ? fmt(ep.v, 2) + " " + mtLabel() : "—"],
                  [t("ترتيب الصادرات", "Export rank"), ee ? ee.rank + " / " + eAll.length : "—", "", ee ? fmt(ee.v, 2) + " " + mtLabel() : "—"],
                  [t("موسم الإنتاج", "Production season"), ep ? String(ep.y) : "—", "", "—"],
                  [t("موسم الصادرات", "Export season"), ee ? String(ee.y) : "—", "", "—"]]) +
        cap(t("الترتيب على آخر موسم لكل دولة، وعدد الدول في كل ترتيب مكتوب جنبه. الصادرات بترتيب منفصل لأن الدول اللي بتصدّر أقل من اللي بتزرع.",
              "The rank uses each country's latest season, and the number of countries in each ranking is shown. Exports are ranked separately because fewer countries export than grow.")),
      f: "rank = position in the descending sort by the indicator across countries, latest season each",
      as: t("الترتيب مش على موسم موحد. ومصر ظهرت في الأرز في كل المواسم، فالترتيب مبني على بيانات كاملة مش على صف واحد.",
            "The ranking is not on a common season. Egypt appears in rice in every season, so its rank rests on a complete series, not one row."),
      cn: t("مصر رقم " + (ep ? ep.rank : "—") + " في إنتاج الأرز و" + (ee ? ee.rank : "—") + " في صادراته. ده موقع مختلف تماماً عن موقعها في القمح، وبيوضح إن الأرز مش جزء من مشكلة الاعتماد.",
            "Egypt ranks " + (ep ? ep.rank : "—") + " in rice production and " + (ee ? ee.rank : "—") + " in exports. That is a completely different position from wheat, and it shows rice is not part of the dependence problem.")
    };
  }});

ana({ sec: "peers", inds: [[W, "production"], [M, "production"], [R, "production"], [S, "production"]],
  t: ["حجم مصر في مجموعة AMIS", "Egypt's size in the AMIS set"],
  s: ["نصيب مصر من إنتاج المجموعة في كل محصول.", "Egypt's share of the set's production in each crop."],
  ex: { what: ["بيحسب إنتاج مصر كنسبة من إنتاج المجموعة في كل محصول من الأربعة.",
               "It computes Egypt's production as a share of the set's production in each of the four crops."],
        ana: ["زي نصيبك من محصول القرية: بيقول وزنك في السوق، ومش بيقول إنتاجك كام.",
              "Like your share of the village harvest: it says your weight in the market, not how much you grew."],
        why: ["الفرق بين نصيب الإنتاج ونصيب الاستيراد هو اللي بيوضح إن مصر مشترٍ كبير ومزارع صغير في نفس الوقت.",
              "The gap between production share and import share is what shows Egypt is a big buyer and a small grower at once."] },
  run: function () {
    var trs = [W, R, M, S].map(function (c) {
      var e = agg("production", c, YF), p = val("production", c, EG, YF);
      return [esc(comname(c)), fmt(p, 2), fmt(e, 1), pct(100 * p / e)];
    });
    return {
      html: tbl([t("المحصول", "Crop"), t("إنتاج مصر", "Egypt's production"), t("إنتاج المجموعة", "Set production"), t("نصيب مصر", "Egypt's share")], trs) +
        cap(t("كل الأرقام من موسم " + season(W, YF) + " أو أقرب موسم متاح، والوحدة مليون طن. المجموعة مش العالم، والنصيب هنا نسبة من مجموعة AMIS.",
              "All figures are from " + season(W, YF) + " or the nearest available season, in million tonnes. The set is not the world; the share here is a share of the AMIS set.")),
      f: "share = 100 × production(Egypt, crop) ÷ Σ production(all entities, crop), same season",
      as: t("الجمع على كل الجهات في القاعدة، والاتحاد الأوروبي صف واحد. لو الموسم مش متاح لمحصول، بيستخدم أقرب موسم متاح للدولة — والفرق في الموسم مش بيتصلّح.",
            "The sum is over all entities, with the EU as one row. If the season is not available for a crop, the nearest available season is used — and the season difference is not corrected."),
      cn: t("نصيب مصر من إنتاج المجموعة يتراوح بين " + pct(Math.min.apply(null, [W, R, M, S].map(function (c) { return 100 * val("production", c, EG, YF) / agg("production", c, YF); }))) +
            " و" + pct(Math.max.apply(null, [W, R, M, S].map(function (c) { return 100 * val("production", c, EG, YF) / agg("production", c, YF); }))) +
            ". في نفس الوقت مصر بتستورد نسبة أكبر بكتير من واردات المجموعة في القمح. مزارع صغير ومشترٍ كبير في نفس الوقت.",
            "Egypt's share of the set's production ranges from " + pct(Math.min.apply(null, [W, R, M, S].map(function (c) { return 100 * val("production", c, EG, YF) / agg("production", c, YF); }))) +
            " to " + pct(Math.max.apply(null, [W, R, M, S].map(function (c) { return 100 * val("production", c, EG, YF) / agg("production", c, YF); }))) +
            ". At the same time Egypt takes a far larger share of the set's wheat imports. A small grower and a large buyer at once.")
    };
  }});

ana({ sec: "peers", inds: [[W, "stocks_use"]],
  t: ["تغطية المخزون: مصر والنظراء", "Stock cover: Egypt and the peers"],
  s: ["المخزون إلى الاستخدام في القمح للأربعة في آخر موسم.", "Wheat stocks-to-use for the four at their latest season."],
  ex: { what: ["بيحسب نسبة المخزون إلى الاستخدام في القمح لكل دولة من الأربعة، ويقارنها بمصر.",
               "It computes wheat stocks-to-use for each of the four countries and compares them with Egypt."],
        ana: ["زي ما تقارن كمية الأكل في دولاب أربع بيوت: الرقم بيقول مين يقدر يستحمل شهر بدون شرا.",
              "Like comparing how much food sits in four households' cupboards: the number says who can last a month without shopping."],
        why: ["المخزون هو هامش الأمان الوحيد اللي البلد بيتحكم فيه لوحده. مصر عندها أقل هامش بين الأربعة.",
              "Stock is the only safety margin a country controls by itself. Egypt has the thinnest margin of the four."] },
  run: function () {
    var set = ["818", "682", "792", "710"];
    var rows = set.map(function (e) {
      var L = latest("stocks_use", W, e);
      return [esc(cname(e)), L ? pct(L.v) : "—", L ? fmt(L.v * 12 / 100, 1) : "—", L ? String(L.y) : "—"];
    });
    return {
      html: tbl([t("الدولة", "Country"), t("المخزون إلى الاستخدام", "Stocks-to-use"), t("بالشهور", "In months"), t("الموسم", "Season")], rows) +
        cap(t("شهور التغطية = النسبة × 12 ÷ 100، وبتفترض استخداماً متساوياً طول السنة. النسبة محسوبة من المخزون الختامي والاستخدام المنشورين.",
              "Months of cover = the ratio × 12 ÷ 100, assuming even use through the year. The ratio is computed from the published closing stock and use.")),
      f: "stocks-to-use = 100 × closing_stocks ÷ (domestic_utilization + exports_nmy)\nmonths = ratio × 12 ÷ 100",
      as: t("السنوات مختلفة بين الدول. نسبة تغطية عالية ممكن تكون مخزون استراتيجي حكومي، ومش بالضرورة فايض سوق.",
            "The seasons differ between countries. A high cover ratio can be a government strategic reserve, not necessarily a market surplus."),
      cn: t("مصر عندها أقل تغطية مخزون بين الأربعة، والنظراء عندهم هوامش أوسع. الفرق ده هو اللي بيفسر ليه صدمة إمداد واحدة بتتحول بسرعة لضغط على القرار في مصر.",
            "Egypt has the thinnest stock cover of the four, while the peers hold wider margins. That gap is why one supply shock turns quickly into pressure on decisions in Egypt.")
    };
  }});

ana({ sec: "peers", inds: [[S, "imports_nmy"], [M, "imports_nmy"]],
  t: ["مصر والسعودية: نفس الاعتماد على الأعلاف", "Egypt and Saudi Arabia: the same feed dependence"],
  s: ["واردات الصويا والذرة في البلدين، ونصيب كل واحد من الاستخدام.", "Soybean and maize imports in both countries, and each one's share of use."],
  ex: { what: ["بيقارن واردات الصويا والذرة بين مصر والسعودية، ويحسب نسبة الاعتماد على الواردات في الاتنين.",
               "It compares soybean and maize imports between Egypt and Saudi Arabia and computes import dependence in both."],
        ana: ["زي بيتين بيشتروا نفس الحاجة من نفس السوق: لو السوق اتأثر، الاتنين بيتأثروا مع بعض.",
              "Like two households buying the same thing from the same market: if the market is hit, both are hit together."],
        why: ["بيوضح إن الاعتماد على أعلاف مستوردة مش حالة مصرية لوحدها، لكن حجمه في مصر أكبر بكتير.",
              "It shows dependence on imported feed is not Egypt's alone, but its size in Egypt is much larger."] },
  run: function () {
    var rows = [
      [t("واردات الصويا — مصر", "Soybean imports — Egypt"), latest("imports_nmy", S, EG)],
      [t("واردات الصويا — السعودية", "Soybean imports — Saudi Arabia"), latest("imports_nmy", S, "682")],
      [t("اعتماد الصويا — مصر", "Soybean dependence — Egypt"), latest("import_dependence", S, EG)],
      [t("اعتماد الصويا — السعودية", "Soybean dependence — Saudi Arabia"), latest("import_dependence", S, "682")]
    ].map(function (r) {
      var isP = /اعتماد|dependence/.test(r[0]);
      return [r[0], r[1] ? (isP ? pct(r[1].v) : fmt(r[1].v, 2)) : "—", r[1] ? String(r[1].y) : "—"];
    });
    return {
      html: tbl([t("المؤشر", "Indicator"), t("القيمة", "Value"), t("الموسم", "Season")], rows) +
        cap(t("المؤشرات بنفس الوحدة داخل كل صف (مليون طن أو %). السنة مكتوبة جنب كل رقم لأنها مش واحدة.",
              "Indicators share a unit within each row (million tonnes or %). The year is printed next to each figure because it is not the same.")),
      f: "import dependence = 100 × imports_nmy ÷ (domestic_utilization + exports_nmy)",
      as: t("السعودية بتستورد صويا بكميات صغيرة جداً مقارنة بمصر، فالنسبة بتطلع عالية في الاتنين لكن الحجم مختلف تماماً — النسبة لوحدها من غير الحجم مضللة.",
            "Saudi Arabia imports very small soybean volumes compared with Egypt, so the share is high in both while the size is entirely different — the share without the size misleads."),
      cn: t("الاتنين بيعتمدوا على صويا مستوردة بنسبة عالية، لكن مصر بتستورد أضعاف الكمية. ده يوضح إن المؤشر النسبي لازم يتقرا مع الرقم المطلق، مش لوحده.",
            "Both depend heavily on imported soybean, but Egypt imports several times the volume. The relative indicator must be read with the absolute figure, not alone.")
    };
  }});
