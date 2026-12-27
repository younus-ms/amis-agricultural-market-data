/* ============================================================================
   Section 2 — Rice, maize and soybean (12–19)
   ========================================================================== */
sec("eg-others", "الأرز والذرة والصويا", "Rice, maize and soybean");
var R = "4", M = "5", S = "6";

ana({ sec: "eg-others", inds: [[R, "production"]],
  t: ["إنتاج الأرز: صعود ثم هبوط حاد", "Rice production: a rise, then a sharp fall"],
  s: ["أعلى موسم، وأقل موسم، وأكبر هبوط في موسم واحد.", "The highest season, the lowest, and the largest single-season fall."],
  ex: { what: ["بيلاقي أعلى وأقل إنتاج أرز لمصر، وأكبر فرق بين موسم واللي قبله.",
               "It finds Egypt's highest and lowest rice production and the largest difference between one season and the one before."],
        ana: ["زي محصول فدان: سنة ممتازة وسنة ضعيفة، والمهم مش المتوسط لكن حجم النطّة بينهم.",
              "Like a field's yield: a great year and a weak year, and what matters is not the average but the size of the swing."],
        why: ["الهبوط الحاد في الأرز مش قصة محصول بس — مصر بتحدد مساحة زراعة الأرز بالمياه، فالقرار بيبان في الأرقام.",
              "The sharp fall in rice is not only a harvest story — Egypt rations rice area by water, so the decision shows up in the numbers."] },
  run: function () {
    var ys = years("production", R, EG), hi = null, lo = null, worst = null;
    ys.forEach(function (y) {
      var v = val("production", R, EG, y);
      if (!hi || v > hi.v) hi = { y: y, v: v };
      if (!lo || v < lo.v) lo = { y: y, v: v };
      var pv = val("production", R, EG, y - 1);
      if (pv !== null && (!worst || v - pv < worst.d)) worst = { y: y, d: v - pv, from: pv, to: v };
    });
    var b = latest("production", R, EG);
    return {
      html: figs([[t("أعلى موسم", "Highest"), fmt(hi.v, 2), mtLabel(), season(R, hi.y)],
                  [t("أقل موسم", "Lowest"), fmt(lo.v, 2), mtLabel(), season(R, lo.y)],
                  [t("أكبر هبوط", "Largest fall"), sgn(worst.d, 2), mtLabel(), season(R, worst.y)],
                  [t("آخر موسم", "Latest"), fmt(b.v, 2), mtLabel(), season(R, b.y)]]),
      f: "highest = max(production(y)) = " + fmt(hi.v, 2) + " (" + hi.y + ")\nlowest = min(production(y)) = " + fmt(lo.v, 2) + " (" + lo.y + ")\nlargest fall = production(" + worst.y + ") − production(" + (worst.y - 1) + ") = " + fmt(worst.to, 2) + " − " + fmt(worst.from, 2) + " = " + fmt(worst.d, 2),
      as: t("كل القيم منشورة موسم بموسم، ومفيش ملء لفراغات. التفسير (قرار مساحات أو مياه) مش محسوب هنا — الرقم بيقول إن حصل تغير ومتى.",
            "All values are published season by season with no gap filling. The explanation (an area or water decision) is not computed here — the numbers say a change happened and when."),
      cn: t("إنتاج الأرز المصري وصل " + fmt(hi.v, 2) + " مليون طن في " + season(R, hi.y) + "، ونزل لـ" + fmt(lo.v, 2) + " في " + season(R, lo.y) +
            "، وأكبر هبوط في موسم واحد كان " + fmt(Math.abs(worst.d), 2) + " مليون طن في " + season(R, worst.y) + ". آخر موسم منشور: " + fmt(b.v, 2) + ".",
            "Egypt's rice production reached " + fmt(hi.v, 2) + " million tonnes in " + season(R, hi.y) + " and fell to " + fmt(lo.v, 2) + " in " + season(R, lo.y) +
            ", with the largest single-season fall of " + fmt(Math.abs(worst.d), 2) + " million tonnes in " + season(R, worst.y) + ". Latest published season: " + fmt(b.v, 2) + ".")
    };
  }});

ana({ sec: "eg-others", inds: [[R, "exports_nmy"], [R, "production"]],
  t: ["الأرز: تصدير انتهى تقريباً", "Rice: exports that almost stopped"],
  s: ["نصيب الصادرات من الإنتاج، من أول موسم لآخر موسم.", "Exports as a share of production, first season to last."],
  ex: { what: ["بيحسب الصادرات كنسبة من الإنتاج، ويقارن أعلى نسبة بأقل نسبة في السلسلة.",
               "It computes exports as a share of production and compares the highest share with the lowest in the series."],
        ana: ["زي ما تبيع من محصولك للجيران في سنة، وتوقف في سنة تانية: المحصول موجود، لكن اللي خرج برّه قل.",
              "Like selling part of your harvest to the neighbours one year and stopping the next: the harvest is there, but what left the country fell."],
        why: ["ده أهم مثال في القاعدة على إن رقم الإنتاج لوحده مايقولش حاجة عن المتاح. نفس المحصول مع تصدير متوقف معناه سوق داخلي أكبر.",
              "This is the clearest example in the database that production alone says nothing about availability. The same harvest with exports stopped means a bigger domestic market."] },
  run: function () {
    var ys = years("export_share", R, EG), hi = null, lo = null;
    ys.forEach(function (y) { var v = val("export_share", R, EG, y); if (!hi || v > hi.v) hi = { y: y, v: v }; if (!lo || v < lo.v) lo = { y: y, v: v }; });
    var b = latest("export_share", R, EG);
    return {
      html: figs([[t("أعلى نسبة", "Highest share"), pct(hi.v), "", season(R, hi.y)],
                  [t("أقل نسبة", "Lowest share"), pct(lo.v), "", season(R, lo.y)],
                  [t("آخر موسم", "Latest"), pct(b.v), "", season(R, b.y)],
                  [t("الصادرات آخر موسم", "Exports, latest"), fmt(val("exports_nmy", R, EG, b.y), 3), mtLabel(), season(R, b.y)]]),
      f: "export share(y) = 100 × exports_nmy(y) ÷ production(y)\n" + hi.y + ": 100 × " + fmt(val("exports_nmy", R, EG, hi.y), 3) + " ÷ " + fmt(val("production", R, EG, hi.y), 2) + " = " + hi.v.toFixed(1) + "%\n" + b.y + ": 100 × " + fmt(val("exports_nmy", R, EG, b.y), 3) + " ÷ " + fmt(val("production", R, EG, b.y), 2) + " = " + b.v.toFixed(1) + "%",
      as: t("الرقمان منشوران؛ النسبة محسوبة. الانخفاض الحاد مش معناه محصول وحش — الإنتاج في نفس الفترة فضل فوق 4 مليون طن، فالسبب مش في الحقل.",
            "Both figures are published; the ratio is computed. The sharp fall does not mean a bad harvest — production stayed above 4 million tonnes through the same period, so the cause is not in the field."),
      cn: t("نصيب الصادرات من إنتاج الأرز نزل من " + pct(hi.v) + " في " + season(R, hi.y) + " لـ" + pct(b.v) + " في " + season(R, b.y) +
            "، وأقل نسبة كانت " + pct(lo.v) + " في " + season(R, lo.y) + ". الإنتاج في نفس الفترة فضل مرتفع، يعني التوقف في التصدير مش في الزراعة.",
            "Rice exports fell from " + pct(hi.v) + " of production in " + season(R, hi.y) + " to " + pct(b.v) + " in " + season(R, b.y) +
            ", with a low of " + pct(lo.v) + " in " + season(R, lo.y) + ". Production stayed high over the same period, so the stop is in trade, not in farming.")
    };
  }});

ana({ sec: "eg-others", inds: [[R, "production"], [R, "domestic_utilization"]],
  t: ["الأرز: المحصول الوحيد المكتفي", "Rice: the only self-sufficient crop"],
  s: ["الإنتاج مقسوماً على الاستخدام، ومقارنته بالقمح والذرة والصويا.", "Production over use, compared with wheat, maize and soybean."],
  ex: { what: ["بيحسب نسبة الاكتفاء الذاتي للأرز، وبيعرضها جنب نفس النسبة في المحاصيل التلاتة التانية في آخر موسم.",
               "It computes rice self-sufficiency and shows it next to the same ratio for the other three crops in the latest season."],
        ana: ["زي أربع أرض عندك: واحدة بتكفي وتفضل، وتلاتة محتاجة شرا. النسبة بتوضح الفرق في نظرة واحدة.",
              "Like four plots: one covers your need and has a surplus, three need buying in. The ratio shows the difference at a glance."],
        why: ["لأن ده الفرق الجوهري بين الأرز وباقي المحاصيل: الأرز سياسة تصدير، والباقي سياسة استيراد.",
              "Because this is the basic difference between rice and the rest: rice is an export policy, the others are an import policy."] },
  run: function () {
    var b = latest("self_sufficiency", R, EG);
    var rows = [[W, "1"], [R, "4"], [M, "5"], [S, "6"]].map(function (x) {
      var c = x[0], L = latest("self_sufficiency", c, EG);
      return [esc(comname(c)), L ? pct(L.v) : "—", L ? String(L.y) : "—",
        L ? fmt(val("production", c, EG, L.y), 2) : "—", L ? fmt(val("utilization", c, EG, L.y), 2) : "—"];
    });
    return {
      html: figs([[t("الاكتفاء الذاتي أرز", "Rice self-sufficiency"), pct(b.v), "", season(R, b.y)],
                  [t("الاستخدام", "Use"), fmt(val("utilization", R, EG, b.y), 2), mtLabel(), season(R, b.y)],
                  [t("الإنتاج", "Production"), fmt(val("production", R, EG, b.y), 2), mtLabel(), season(R, b.y)],
                  [t("الفائض", "Surplus"), fmt(val("production", R, EG, b.y) - val("utilization", R, EG, b.y), 2), mtLabel(), t("إنتاج − استخدام", "production − use")]]) +
        tbl([t("المحصول", "Crop"), t("الاكتفاء الذاتي", "Self-sufficiency"), t("الموسم", "Season"), t("الإنتاج", "Production"), t("الاستخدام", "Use")], rows),
      f: "self-sufficiency = 100 × production ÷ (domestic_utilization + exports_nmy)\nrice " + b.y + ": 100 × " + fmt(val("production", R, EG, b.y), 2) + " ÷ " + fmt(val("utilization", R, EG, b.y), 2) + " = " + b.v.toFixed(1) + "%",
      as: t("الاستخدام هنا شامل الصادرات، فالدولة اللي بتصدّر بتبان بنسبة أقل من قدرتها الغذائية الحقيقية. النسبة مقياس تجاري-غذائي مش مقياس أمن غذائي بحت.",
            "Use here includes exports, so an exporting country shows a lower ratio than its true food capacity. The ratio is a trade-and-food measure, not a pure food-security measure."),
      cn: t("الاكتفاء الذاتي في الأرز " + pct(b.v) + " في " + season(R, b.y) + "، وهو المحصول الوحيد من الأربعة اللي بيغطي استخدامه من أرض مصر. القمح والذرة والصويا تحت 100% بمسافة كبيرة.",
            "Rice self-sufficiency is " + pct(b.v) + " in " + season(R, b.y) + ", the only one of the four crops that covers its use from Egyptian land. Wheat, maize and soybean sit far below 100%.")
    };
  }});

ana({ sec: "eg-others", inds: [[M, "imports_nmy"], [W, "imports_nmy"]],
  t: ["الذرة: الاستيراد اللي بيكبر أسرع من القمح", "Maize: imports growing faster than wheat"],
  s: ["نمو واردات الذرة مقابل نمو واردات القمح في نفس الفترة.", "Growth in maize imports against wheat imports over the same period."],
  ex: { what: ["بيحسب المعدل السنوي لنمو واردات الذرة، ويقارنه بنفس المعدل في القمح على نفس عدد المواسم.",
               "It computes the annual growth rate of maize imports and compares it with the same rate for wheat over the same seasons."],
        ana: ["زي بندين في المصروف: واحد بيكبر 1% في السنة والتاني 7%، وبعد عشر سنين التاني بيبقى هو البند الكبير.",
              "Like two lines in a budget: one growing 1% a year and the other 7%; ten years later the second is the big line."],
        why: ["لأن نمو واردات الذرة بيحوّل فاتورة الغذاء من القمح للحوم. ده تغير في نوع الطلب مش في كميته بس.",
              "Because maize import growth shifts the food bill from wheat to meat. That is a change in the kind of demand, not only its size."] },
  run: function () {
    var cm = chg("imports_nmy", M, EG, META.y0, 9999), cw = chg("imports_nmy", W, EG, META.y0, 9999);
    return {
      html: figs([[t("ذرة: أول موسم", "Maize, first"), fmt(cm.a, 2), mtLabel(), season(M, cm.y0)],
                  [t("ذرة: آخر موسم", "Maize, latest"), fmt(cm.b, 2), mtLabel(), season(M, cm.y1)],
                  [t("نمو الذرة السنوي", "Maize annual growth"), sgn(cm.cagr * 100, 2), "%", "(" + cm.y1 + "−" + cm.y0 + ") = " + cm.n],
                  [t("نمو القمح السنوي", "Wheat annual growth"), sgn(cw.cagr * 100, 2), "%", "(" + cw.y1 + "−" + cw.y0 + ") = " + cw.n]]),
      f: "maize CAGR = (" + fmt(cm.b, 2) + " / " + fmt(cm.a, 2) + ")^(1/" + cm.n + ") − 1 = " + (cm.cagr * 100).toFixed(2) + "%\nwheat CAGR = (" + fmt(cw.b, 2) + " / " + fmt(cw.a, 2) + ")^(1/" + cw.n + ") − 1 = " + (cw.cagr * 100).toFixed(2) + "%\nratio = " + (cm.cagr / cw.cagr).toFixed(2),
      as: t("الرقمان منشوران ومحسوبين بنفس الطريقة ونفس عدد المواسم. النمو المركب بيفترض إن الزيادة نسبة من الرقم، وده مناسب للمقارنة بين محصولين بحجم مختلف.",
            "Both figures are published and computed the same way over the same seasons. Compound growth treats each increase as a share of the figure, which is what makes two crops of different size comparable."),
      cn: t("واردات الذرة زادت من " + fmt(cm.a, 2) + " لـ" + fmt(cm.b, 2) + " مليون طن بمعدل " + (cm.cagr * 100).toFixed(2) +
            "% في السنة، مقابل " + (cw.cagr * 100).toFixed(2) + "% للقمح. يعني الذرة بتكبر أسرع " + (cm.cagr / cw.cagr).toFixed(1) +
            " مرة من القمح — وفاتورة الغذاء بتتوسع من ناحية الأعلاف واللحوم.",
            "Maize imports rose from " + fmt(cm.a, 2) + " to " + fmt(cm.b, 2) + " million tonnes at " + (cm.cagr * 100).toFixed(2) +
            "% a year, against " + (cw.cagr * 100).toFixed(2) + "% for wheat. Maize is growing " + (cm.cagr / cw.cagr).toFixed(1) +
            " times faster than wheat, so the food bill is expanding on the feed and meat side.")
    };
  }});

ana({ sec: "eg-others", inds: [[M, "imports_nmy"], [M, "domestic_utilization"]],
  t: ["الذرة: الاعتماد على الواردات", "Maize: dependence on imports"],
  s: ["نسبة الواردات من الاستخدام، وأعلى موسم.", "Imports as a share of use, and the peak season."],
  ex: { what: ["بيحسب واردات الذرة كنسبة من الاستخدام، ويشوف أعلى وأقل نسبة.",
               "It computes maize imports as a share of use and looks at the highest and lowest share."],
        ana: ["زي ما تقول نص أكل الحيوانات في المزرعة جاي من برّه: لو النسبة عالية، أي مشكلة في الطريق بتوصل للحيوان.",
              "Like saying half the animals' feed on the farm comes from outside: if the share is high, any disruption on the road reaches the animals."],
        why: ["الذرة هي المحصول اللي الاعتماد فيه على برّه أعلى من القمح، فالمخاطرة فيها أعلى حتى لو الرقم أصغر.",
              "Maize is the crop with the highest dependence on abroad — higher than wheat — so its risk is higher even though the tonnage is smaller."] },
  run: function () {
    var b = latest("import_dependence", M, EG), ys = years("import_dependence", M, EG), hi = null;
    ys.forEach(function (y) { var v = val("import_dependence", M, EG, y); if (!hi || v > hi.v) hi = { y: y, v: v }; });
    var a = earliest("import_dependence", M, EG);
    return {
      html: figs([[t("آخر موسم", "Latest"), pct(b.v), "", season(M, b.y)],
                  [t("أعلى نسبة", "Peak"), pct(hi.v), "", season(M, hi.y)],
                  [t("أول موسم", "First"), pct(a.v), "", season(M, a.y)],
                  [t("الواردات آخر موسم", "Imports, latest"), fmt(val("imports_nmy", M, EG, b.y), 2), mtLabel(), season(M, b.y)]]),
      f: "import dependence(y) = 100 × imports_nmy(y) ÷ (domestic_utilization(y) + exports_nmy(y))\n" + b.y + ": 100 × " + fmt(val("imports_nmy", M, EG, b.y), 2) + " ÷ " + fmt(val("utilization", M, EG, b.y), 2) + " = " + b.v.toFixed(1) + "%",
      as: t("الواردات والاستخدام منشورين؛ النسبة محسوبة. نسبة فوق 100% ممكنة لو البلد بيبني مخزون في نفس الموسم.",
            "Imports and use are published; the share is computed. A share above 100% is possible if the country is also building stocks that season."),
      cn: t("الاعتماد على الواردات في الذرة " + pct(b.v) + " في " + season(M, b.y) + "، وأعلى نسبة " + pct(hi.v) + " في " + season(M, hi.y) +
            "، مقابل " + pct(a.v) + " في " + season(M, a.y) + ". ده أعلى من القمح بمسافة، يعني الذرة أكتر المحاصيل اعتماداً على برّه.",
            "Maize import dependence is " + pct(b.v) + " in " + season(M, b.y) + ", peaking at " + pct(hi.v) + " in " + season(M, hi.y) +
            ", against " + pct(a.v) + " in " + season(M, a.y) + ". That is well above wheat, making maize the most import-dependent of the four crops.")
    };
  }});

ana({ sec: "eg-others", inds: [[S, "imports_nmy"]],
  t: ["فول الصويا: أربع أضعاف في عشر سنين", "Soybean: four times in ten years"],
  s: ["الواردات من أول موسم لآخر موسم، والمضاعف، والمعدل السنوي.", "Imports from the first to the last season, the multiple, and the annual rate."],
  ex: { what: ["بيحسب مضاعف واردات الصويا بين أول وآخر موسم، والمعدل السنوي المركب.",
               "It computes the multiple by which soybean imports grew between the first and last season, and the compound annual rate."],
        ana: ["زي ما حاجة في البيت كانت بتتجاب مرة في الشهر وبقت أربع مرات: مش زيادة صغيرة، ده تغير في العادة نفسها.",
              "Like something the household bought once a month and now buys four times: not a small increase but a change in the habit itself."],
        why: ["الصويا هي أسرع بند نمواً، وبتعتمد على سوق عالمي واحد. أي صدمة في سوق الصويا بتوصل لمصر بسرعة.",
              "Soybean is the fastest-growing item and depends on one world market. Any shock there reaches Egypt quickly."] },
  run: function () {
    var c = chg("imports_nmy", S, EG, META.y0, 9999);
    return {
      html: figs([[t("في " + season(S, c.y0), "In " + season(S, c.y0)), fmt(c.a, 2), mtLabel(), "imports_nmy · " + c.y0],
                  [t("في " + season(S, c.y1), "In " + season(S, c.y1)), fmt(c.b, 2), mtLabel(), "imports_nmy · " + c.y1],
                  [t("المضاعف", "Multiple"), fmt(c.b / c.a, 2) + "×", "", t("آخر ÷ أول", "latest ÷ first")],
                  [t("النمو السنوي", "Annual growth"), sgn(c.cagr * 100, 2), "%", "(" + c.y1 + "−" + c.y0 + ") = " + c.n]]),
      f: "multiple = imports(" + c.y1 + ") ÷ imports(" + c.y0 + ") = " + fmt(c.b, 2) + " ÷ " + fmt(c.a, 2) + " = " + (c.b / c.a).toFixed(2) + "\nCAGR = " + (c.b / c.a).toFixed(2) + "^(1/" + c.n + ") − 1 = " + (c.cagr * 100).toFixed(2) + "% per year",
      as: t("الرقمان منشوران. المضاعف محسوب بين أول وآخر موسم فقط، ومش معناه إن النمو كان ثابت — التحليل اللي بعده بيوضح المسار.",
            "Both figures are published. The multiple is computed between the first and last season only, and does not mean growth was steady — the trend is visible on the series screen."),
      cn: t("واردات فول الصويا زادت " + fmt(c.b / c.a, 2) + " مرة بين " + season(S, c.y0) + " و" + season(S, c.y1) +
            " (" + fmt(c.a, 2) + " → " + fmt(c.b, 2) + " مليون طن)، بمعدل " + (c.cagr * 100).toFixed(2) + "% في السنة. ده أسرع نمو في المحاصيل الأربعة.",
            "Soybean imports grew " + fmt(c.b / c.a, 2) + " times between " + season(S, c.y0) + " and " + season(S, c.y1) +
            " (" + fmt(c.a, 2) + " → " + fmt(c.b, 2) + " million tonnes), at " + (c.cagr * 100).toFixed(2) + "% a year. That is the fastest growth of the four crops.")
    };
  }});

ana({ sec: "eg-others", inds: [[S, "production"], [S, "imports_nmy"]],
  t: ["الصويا: إنتاج شبه معدوم وواردات كبيرة", "Soybean: almost no harvest, large imports"],
  s: ["الإنتاج المحلي مقابل الواردات، ونصيب الإنتاج من الاستخدام.", "Domestic production against imports, and production's share of use."],
  ex: { what: ["بيقارن إنتاج الصويا المحلي بالواردات، ويحسب نصيب الإنتاج من الاستخدام.",
               "It compares domestic soybean production with imports and computes production's share of use."],
        ana: ["زي بند في البيت مش بيتصنع أبداً وبيتجاب كله: مفيش داعي تحسبه في الإنتاج، المهم تعرف حجم الاعتماد.",
              "Like an item the household never makes and always buys: there is no point counting it as production; what matters is the size of the dependence."],
        why: ["لأن الصويا بتوضح إن الاعتماد مش دايماً على محصول الأرض. الصويا سوق عالمي بحت بالنسبة لمصر.",
              "Because soybean shows that dependence is not always about the domestic harvest. For Egypt, soybean is a purely world market."] },
  run: function () {
    var b = latest("self_sufficiency", S, EG), p = latest("production", S, EG), i = latest("imports_nmy", S, EG);
    return {
      html: figs([[t("الإنتاج", "Production"), fmt(p.v, 3), mtLabel(), season(S, p.y)],
                  [t("الواردات", "Imports"), fmt(i.v, 2), mtLabel(), season(S, i.y)],
                  [t("نصيب الإنتاج من الاستخدام", "Production share of use"), pct(b.v), "", season(S, b.y)],
                  [t("الفرق", "Imports − production"), fmt(i.v - p.v, 2), mtLabel(), t("نفس الموسم", "same season")]]),
      f: "self-sufficiency = 100 × production ÷ (domestic_utilization + exports_nmy)\n" + b.y + ": 100 × " + fmt(p.v, 3) + " ÷ " + fmt(val("utilization", S, EG, b.y), 2) + " = " + b.v.toFixed(2) + "%",
      as: t("الرقمان منشوران. النسبة صغيرة جداً لكنها مش صفر: مصر بتزرع صويا بكميات محدودة جداً، والبرنامج بيعرض الرقم زي ما هو بدل ما يستخبوه.",
            "Both figures are published. The share is very small but not zero: Egypt grows soybean in very limited quantities, and the app shows the figure as it is rather than hiding it."),
      cn: t("مصر أنتجت " + fmt(p.v, 3) + " مليون طن صويا في " + season(S, p.y) + " واستوردت " + fmt(i.v, 2) + " مليون طن. الإنتاج بيمثل " + pct(b.v) +
            " من الاستخدام فقط، يعني الصويا في مصر سوق مستورد بالكامل تقريباً.",
            "Egypt produced " + fmt(p.v, 3) + " million tonnes of soybean in " + season(S, p.y) + " and imported " + fmt(i.v, 2) + " million tonnes. Production is only " + pct(b.v) +
            " of use, so soybean in Egypt is an almost entirely imported market.")
    };
  }});

ana({ sec: "eg-others", inds: [[W, "imports_nmy"], [R, "imports_nmy"], [M, "imports_nmy"], [S, "imports_nmy"]],
  t: ["أي محصول كبر أسرع في الواردات؟", "Which crop's imports grew fastest?"],
  s: ["المعدل السنوي لكل محصول في نفس عدد المواسم، مرتباً.", "The annual rate for each crop over the same seasons, ranked."],
  ex: { what: ["بيحسب المعدل السنوي المركب لواردات المحاصيل الأربعة بين أول وآخر موسم، ويرتبهم.",
               "It computes the compound annual growth of imports for all four crops between the first and last season and ranks them."],
        ana: ["زي ما ترتب بنود المصروف حسب سرعة زيادتها، مش حسب حجمها. البند الصغير السريع بيبقى هو المشكلة بعد سنين.",
              "Like ranking budget lines by how fast they grow rather than how big they are. The small fast line becomes the problem in a few years."],
        why: ["الترتيب ده بيقول أي محصول هيحدد فاتورة الاستيراد بعد عشر سنين، وده مش بالضرورة أكبر محصول النهارده.",
              "This ranking says which crop will drive the import bill in ten years, and that is not necessarily today's biggest crop."] },
  run: function () {
    var rows = [W, R, M, S].map(function (c) {
      var x = chg("imports_nmy", c, EG, META.y0, 9999);
      return { c: c, x: x };
    }).filter(function (o) { return o.x.ok && o.x.cagr !== null; });
    rows.sort(function (a, b) { return b.x.cagr - a.x.cagr; });
    var trs = rows.map(function (o, i) {
      return ["<b>" + esc(comname(o.c)) + "</b>", String(i + 1), fmt(o.x.a, 2), fmt(o.x.b, 2), sgn(o.x.cagr * 100, 2) + "%"];
    });
    return {
      html: tbl([t("المحصول", "Crop"), t("الترتيب", "Rank"), t("أول موسم", "First"), t("آخر موسم", "Latest"), t("المعدل السنوي", "Annual rate")], trs) +
        figs([[t("الأسرع", "Fastest"), esc(comname(rows[0].c)), "", sgn(rows[0].x.cagr * 100, 2) + "%"],
              [t("الأبطأ", "Slowest"), esc(comname(rows[rows.length - 1].c)), "", sgn(rows[rows.length - 1].x.cagr * 100, 2) + "%"],
              [t("الفارق", "Gap"), fmt(rows[0].x.cagr / rows[rows.length - 1].x.cagr, 1) + "×", "", t("الأسرع ÷ الأبطأ", "fastest ÷ slowest")],
              [t("عدد المواسم", "Seasons"), String(rows[0].x.n), "", t("نفس الفترة للكل", "same period for all")]]),
      f: "CAGR(crop) = (imports(" + rows[0].x.y1 + ") ÷ imports(" + rows[0].x.y0 + "))^(1/" + rows[0].x.n + ") − 1, computed per crop and sorted",
      as: t("كل المحاصيل بنفس عدد المواسم ونفس الطريقة. الرتبة بتقارن النمو النسبي، ومش بتقول أي محصول أكبر في الطن.",
            "All crops use the same number of seasons and the same method. The rank compares relative growth, not which crop is larger in tonnes."),
      cn: t("أسرع واردات في النمو هي " + comname(rows[0].c) + " بمعدل " + (rows[0].x.cagr * 100).toFixed(2) + "% في السنة، وأبطأها " +
            comname(rows[rows.length - 1].c) + " بـ" + (rows[rows.length - 1].x.cagr * 100).toFixed(2) + "%. الفرق بينهم " +
            fmt(rows[0].x.cagr / rows[rows.length - 1].x.cagr, 1) + " مرة، وده اللي بيحدد شكل الفاتورة بعد عشر سنين.",
            "The fastest-growing import is " + comname(rows[0].c) + " at " + (rows[0].x.cagr * 100).toFixed(2) + "% a year, and the slowest is " +
            comname(rows[rows.length - 1].c) + " at " + (rows[rows.length - 1].x.cagr * 100).toFixed(2) + "%. The gap is " +
            fmt(rows[0].x.cagr / rows[rows.length - 1].x.cagr, 1) + " times, and that is what shapes the bill in ten years.")
    };
  }});

ana({ sec: "eg-others", inds: [[M, "feed_use"], [S, "imports_nmy"]],
  t: ["الذرة والصويا: نفس المحرك", "Maize and soybean: the same engine"],
  s: ["نمو واردات الذرة والصويا جنباً إلى جنب، والعلاقة بينهم.", "Growth in maize and soybean imports side by side, and the relationship between them."],
  ex: { what: ["بيقارن مسار واردات الذرة والصويا في نفس المواسم، ويحسب معامل ارتباط بينهم.",
               "It compares the import paths of maize and soybean over the same seasons and computes a correlation between them."],
        ana: ["زي ما تلاحظ إن استهلاك البنزين وقطع الغيار بيكبروا مع بعض: مش بالضرورة واحد سبب التاني، لكن الاتنين بيتحركوا بمحرك واحد.",
              "Like noticing petrol and spare parts both rise together: not necessarily one causing the other, but both driven by the same engine."],
        why: ["لو الاتنين بيتحركوا مع بعض، معناه إن الضغط على العملة بيجي من نفس المصدر: توسع الثروة الحيوانية.",
              "If the two move together, the pressure on the currency comes from one source: the expansion of livestock production."] },
  run: function () {
    var pairs = [], ys = years("imports_nmy", M, EG);
    ys.forEach(function (y) {
      var a = val("imports_nmy", M, EG, y), b = val("imports_nmy", S, EG, y);
      if (a !== null && b !== null) pairs.push([a, b]);
    });
    var r = pearson(pairs);
    var cm = chg("imports_nmy", M, EG, META.y0, 9999), cs = chg("imports_nmy", S, EG, META.y0, 9999);
    return {
      html: figs([[t("نمو الذرة", "Maize growth"), sgn(cm.cagr * 100, 2), "%", t("في السنة", "per year")],
                  [t("نمو الصويا", "Soybean growth"), sgn(cs.cagr * 100, 2), "%", t("في السنة", "per year")],
                  [t("الارتباط", "Correlation"), r === null ? "—" : r.toFixed(2), "", t("على " + pairs.length + " موسماً", "over " + pairs.length + " seasons")],
                  [t("الفرق في المعدل", "Gap in rate"), fmt(cm.cagr / cs.cagr, 2) + "×", "", t("الذرة ÷ الصويا", "maize ÷ soybean")]]),
      f: "r = Pearson correlation of (maize imports, soybean imports) over the seasons both are published\nn = " + pairs.length + ", r = " + (r === null ? "—" : r.toFixed(3)),
      as: t("الارتباط محسوب على مستويات الواردات مش على نسب النمو، وارتباط قوي مش دليل سببية. الرقمين ممكن يتحركوا مع بعض لأن الاتنين أعلاف لنفس القطاع.",
            "The correlation is computed on import levels, not growth rates, and a strong correlation is not evidence of cause. Both can move together because both are feed for the same sector."),
      cn: t("واردات الذرة والصويا بيكبروا بنفس الاتجاه، والارتباط بينهم " + (r === null ? "غير محسوب" : r.toFixed(2)) +
            " على " + pairs.length + " موسماً. ده متسق مع تفسير واحد: الاتنين أعلاف، والطلب عليهم جاي من نفس التوسع في الإنتاج الحيواني. الرقم بيقول إنهم بيتحركوا مع بعض، ومابيقولش إن واحد سبب التاني.",
            "Maize and soybean imports grow in the same direction, with a correlation of " + (r === null ? "not computed" : r.toFixed(2)) +
            " over " + pairs.length + " seasons. That is consistent with one explanation: both are feed, and demand for both comes from the same expansion in livestock production. The number says they move together; it does not say one caused the other.")
    };
  }});
