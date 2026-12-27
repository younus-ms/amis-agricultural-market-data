/* ============================================================================
   Section 7 — Egypt's import basket: the four crops added up (56–63)
   The four crops are summed into one tonnage only in this section, and every
   analysis says so. No other screen adds crops together.
   ========================================================================== */
sec("basket", "سلة الواردات المصرية", "Egypt's import basket");

ana({ sec: "basket", inds: [["1", "imports_nmy"], ["4", "imports_nmy"], ["5", "imports_nmy"], ["6", "imports_nmy"]],
  t: ["فاتورة الاستيراد بالطن: الأربع محاصيل في رقم واحد", "The import bill in tonnes: four crops in one figure"],
  s: ["مجموع واردات المحاصيل الأربعة لمصر، أول موسم مقابل آخر موسم نهائي، والمعدل السنوي.", "Egypt's imports of the four crops added up, first season against the last final one, and the annual rate."],
  ex: { what: ["بيجمع واردات القمح والأرز والذرة وفول الصويا لمصر في كل موسم، ويحسب التغير من أول موسم لآخر موسم نهائي بالمعدل السنوي المركب.",
               "It adds Egypt's wheat, rice, maize and soybean imports in every season and computes the change from the first season to the last final one as a compound annual rate."],
        ana: ["زي ما تجمع فاتورة مشتريات البيت في رقم واحد: البنود مختلفة، لكن الرقم الواحد بيقول حجم اللي بيدفع، والتقسيم بيقول الفلوس رايحة فين.",
              "Like adding a household's shopping into one figure: the lines differ, but the single figure shows what gets paid, and the split shows where it goes."],
        why: ["لأن كل محصول بيتكلم عنه لوحده، ومحدش بيشوف حجم الطلب المصري على الأسواق الخارجية ككل. الرقم ده هو اللي بيتحس بيه في الميزان التجاري.",
              "Because each crop is discussed alone and nobody sees the total size of Egypt's demand on foreign markets. This is the figure the trade balance feels."] },
  run: function () {
    var y0 = META.y0, y1 = YF;
    var a = sumCrops("imports_nmy", EG, y0), b = sumCrops("imports_nmy", EG, y1);
    var r = cagr(a, b, y1 - y0);
    var peak = null;
    for (var y = META.y0; y <= META.y1; y++) {
      var v = sumCrops("imports_nmy", EG, y);
      if (v !== null && (!peak || v > peak.v)) peak = { y: y, v: v };
    }
    var lastAny = sumCrops("imports_nmy", EG, META.y1);
    return {
      html: figs([[t("في " + season("1", y0), "In " + season("1", y0)), fmt(a, 2), mtLabel(), t("أربعة محاصيل", "four crops")],
                  [t("في " + season("1", y1), "In " + season("1", y1)), fmt(b, 2), mtLabel(), t("آخر موسم نهائي", "last final season")],
                  [t("المعدل السنوي", "Annual rate"), pct(r * 100), "", y0 + "→" + y1],
                  [t("أعلى موسم", "Peak season"), fmt(peak.v, 2), mtLabel(), season("1", peak.y)]]) +
        tbl([t("المحصول", "Crop"), t("في " + season("1", y0), "In " + season("1", y0)), t("في " + season("1", y1), "In " + season("1", y1)),
             t("الفرق", "Change")], CMDS.map(function (c) {
          var x = val("imports_nmy", c, EG, y0), z = val("imports_nmy", c, EG, y1);
          return [esc(comname(c)), fmt(x, 2), fmt(z, 2), sgn(z - x, 2)];
        })),
      f: "basket(y) = Σ crops imports(c, y)\n" + y0 + ": " + CMDS.map(function (c) { return fmt(val("imports_nmy", c, EG, y0), 2); }).join(" + ") + " = " + fmt(a, 2) + " Mt\n" +
        y1 + ": " + CMDS.map(function (c) { return fmt(val("imports_nmy", c, EG, y1), 2); }).join(" + ") + " = " + fmt(b, 2) + " Mt\n" +
        "CAGR = (" + fmt(b, 2) + " ÷ " + fmt(a, 2) + ")^(1/" + (y1 - y0) + ") − 1 = " + (r * 100).toFixed(2) + "% per year",
      as: t("الجمع هنا فقط لأن الأربعة كلهم بند واحد في فاتورة الاستيراد. المحاصيل مش بدائل لبعضها، والرقم مايقولش أي محصول مهم أكتر — ده في التحليل اللي بعده.",
            "The sum is used only here, because all four are one line in the import bill. The crops are not substitutes and the figure does not say which matters more — that is the next analysis."),
      cn: t("واردات مصر من المحاصيل الأربعة زادت من " + fmt(a, 2) + " مليون طن في " + season("1", y0) + " لـ" + fmt(b, 2) + " في " + season("1", y1) +
            "، بمعدل " + pct(r * 100) + " في السنة، أي حوالي " + fmt((b - a) / (y1 - y0), 2) + " مليون طن زيادة كل موسم في المتوسط. أعلى موسم كان " + season("1", peak.y) +
            " بـ" + fmt(peak.v, 2) + " مليون طن، والموسم الجاري " + season("1", META.y1) + " منشور عند " + fmt(lastAny, 2) + " وهو تقدير مبدئي.",
            "Egypt's imports of the four crops rose from " + fmt(a, 2) + " million tonnes in " + season("1", y0) + " to " + fmt(b, 2) + " in " + season("1", y1) +
            ", at " + pct(r * 100) + " a year, about " + fmt((b - a) / (y1 - y0), 2) + " million tonnes more each season on average. The peak was " + season("1", peak.y) +
            " at " + fmt(peak.v, 2) + " million tonnes, and the current " + season("1", META.y1) + " is published at " + fmt(lastAny, 2) + " as a provisional estimate.")
    };
  }});

ana({ sec: "basket", inds: [["1", "imports_nmy"], ["5", "imports_nmy"], ["6", "imports_nmy"]],
  t: ["القمح لسه أكبر بند، لكنه مش أغلبية", "Wheat is still the largest line, but no longer a majority"],
  s: ["نصيب القمح من مجموع واردات المحاصيل الأربعة، وأول موسم نزل تحت النص.", "Wheat's share of the four-crop total, and the first season it fell below half."],
  ex: { what: ["بيقسم واردات القمح على مجموع واردات المحاصيل الأربعة في كل موسم، ويشوف أول موسم نزلت فيه النسبة تحت 50%.",
               "It divides wheat imports by the four-crop total every season and finds the first season the share fell below 50%."],
        ana: ["زي نصيب الخبز من فاتورة السوق: لسه أكبر بند، لكن لو اللحمة والخضار زادوا أسرع، نصيبه من الفاتورة بيقل حتى لو اشترى نفس الكمية.",
              "Like bread's share of a grocery bill: still the largest line, but if meat and vegetables grow faster, its share falls even if the same amount of bread is bought."],
        why: ["لو القمح لوحده بياخد أغلبية الفاتورة، فالسياسة كلها بتتوجه نحوه. لما النسبة تنزل تحت النص، مركز الثقل بيتحرك ناحية الأعلاف، والاستجابة بتختلف.",
              "While wheat alone takes most of the bill, policy focuses on it. Once its share falls below half, the centre of gravity moves to feed, and the response is different."] },
  run: function () {
    var first = null, s0 = null, s1 = null, rows = [];
    for (var y = META.y0; y <= META.y1; y++) {
      var w = val("imports_nmy", "1", EG, y), tot = sumCrops("imports_nmy", EG, y);
      if (w === null || !tot) continue;
      var sh = 100 * w / tot;
      if (y === META.y0) s0 = sh;
      if (y === YF) s1 = sh;
      if (first === null && sh < 50) first = { y: y, v: sh };
      rows.push([String(y), fmt(w, 2), fmt(tot, 2), pct(sh), sh < 50 ? '<span class="badge">' + t("تحت النص", "below half") + "</span>" : "—"]);
    }
    var lastShare = 100 * val("imports_nmy", "1", EG, META.y1) / sumCrops("imports_nmy", EG, META.y1);
    return {
      html: figs([[t("في " + season("1", META.y0), "In " + season("1", META.y0)), pct(s0), "", t("نصيب القمح", "wheat's share")],
                  [t("في " + season("1", YF), "In " + season("1", YF)), pct(s1), "", t("نصيب القمح", "wheat's share")],
                  [t("أول موسم تحت النص", "First season below half"), first ? season("1", first.y) : "—", "", first ? pct(first.v) : ""],
                  [t("الموسم الجاري (مبدئي)", "Current season (provisional)"), pct(lastShare), "", season("1", META.y1)]]) +
        tbl([t("الموسم", "Season"), t("القمح", "Wheat"), t("الأربعة", "Four crops"), t("النصيب", "Share"), ""], rows.slice(-8)),
      f: "share(y) = 100 × wheat imports(y) ÷ Σ crops imports(c, y)\n" + YF + ": 100 × " + fmt(val("imports_nmy", "1", EG, YF), 2) + " ÷ " + fmt(sumCrops("imports_nmy", EG, YF), 2) + " = " + s1.toFixed(1) + "%\n" +
        META.y0 + ": 100 × " + fmt(val("imports_nmy", "1", EG, META.y0), 2) + " ÷ " + fmt(sumCrops("imports_nmy", EG, META.y0), 2) + " = " + s0.toFixed(1) + "%",
      as: t("النسبة ممكن تنزل حتى لو واردات القمح زادت، لأن المقام بيكبر أسرع. الرقم بيقيس التركيب مش الحجم، والاتنين لازم يتقروا مع بعض.",
            "The share can fall even while wheat imports rise, because the denominator grows faster. The figure measures composition, not size, and the two must be read together."),
      cn: t("نصيب القمح من سلة الواردات نزل من " + pct(s0) + " في " + season("1", META.y0) + " لـ" + pct(s1) + " في " + season("1", YF) +
            (first ? "، وأول موسم نزل تحت النص كان " + season("1", first.y) + " بـ" + pct(first.v) : "") + ". القمح لسه أكبر بند مفرد، لكنه مابقاش بياخد نص الفاتورة بالطن.",
            "Wheat's share of the import basket fell from " + pct(s0) + " in " + season("1", META.y0) + " to " + pct(s1) + " in " + season("1", YF) +
            (first ? ", and the first season below half was " + season("1", first.y) + " at " + pct(first.v) : "") + ". Wheat is still the largest single line, but it no longer takes half the bill by tonnage.")
    };
  }});

ana({ sec: "basket", inds: [["5", "imports_nmy"], ["6", "imports_nmy"]],
  t: ["الأعلاف بقت أغلبية الواردات بالطن", "Feed now takes most of the import tonnage"],
  s: ["نصيب الذرة وفول الصويا معاً من السلة، وأول وآخر موسم نهائي.", "Maize and soybean together as a share of the basket, at the first and last final season."],
  ex: { what: ["بيجمع واردات الذرة وفول الصويا ويقسمها على مجموع الأربعة، ويقارن أول موسم بآخر موسم نهائي.",
               "It adds maize and soybean imports and divides by the four-crop total, comparing the first season with the last final one."],
        ana: ["زي ما تلاحظ إن نص مصروف البيت بقى رايح للحيوانات مش للناس: المبلغ الكلي واحد، لكن وجهته اتغيرت.",
              "Like noticing that half the household budget now goes to animals rather than people: the total is the same, the destination changed."],
        why: ["الفرق مش شكلي: واردات الأعلاف بتتأثر بسعر الذرة والصويا العالمي وبسعر اللحوم، وواردات القمح بتتأثر بالخبز المدعوم. سياسة الاتنين مختلفة.",
              "The difference is not cosmetic: feed imports respond to world maize and soybean prices and to meat prices, while wheat imports respond to subsidised bread. The policy for each is different."] },
  run: function () {
    function feedShare(y) {
      var m = val("imports_nmy", "5", EG, y) || 0, s = val("imports_nmy", "6", EG, y) || 0, tot = sumCrops("imports_nmy", EG, y);
      return tot ? 100 * (m + s) / tot : null;
    }
    var a = feedShare(META.y0), b = feedShare(YF), c = feedShare(META.y1);
    var first = null;
    for (var y = META.y0; y <= META.y1; y++) { var v = feedShare(y); if (v !== null && v > 50 && first === null) first = { y: y, v: v }; }
    return {
      html: figs([[t("في " + season("1", META.y0), "In " + season("1", META.y0)), pct(a), "", t("ذرة + صويا", "maize + soybean")],
                  [t("في " + season("1", YF), "In " + season("1", YF)), pct(b), "", t("ذرة + صويا", "maize + soybean")],
                  [t("الفرق", "Change"), sgn(b - a, 1), t("نقطة مئوية", "percentage points"), META.y0 + "→" + YF],
                  [t("أول موسم فوق النص", "First season above half"), first ? season("1", first.y) : "—", "", first ? pct(first.v) : ""]]) +
        note(t("الذرة بتتستورد أساساً للأعلاف، والصويا بتتعصر لزيت وكسب أعلاف. الاتنين بند واحد في الاقتصاد: بروتين وطاقة للحيوان.",
               "Maize is imported mainly for feed, and soybean is crushed for oil and feed meal. Both are one line in the economy: energy and protein for animals.")),
      f: "feed share(y) = 100 × (maize imports(y) + soybean imports(y)) ÷ Σ crops imports(c, y)\n" +
        YF + ": 100 × (" + fmt(val("imports_nmy", "5", EG, YF), 2) + " + " + fmt(val("imports_nmy", "6", EG, YF), 2) + ") ÷ " + fmt(sumCrops("imports_nmy", EG, YF), 2) + " = " + b.toFixed(1) + "%\n" +
        META.y0 + ": 100 × (" + fmt(val("imports_nmy", "5", EG, META.y0), 2) + " + " + fmt(val("imports_nmy", "6", EG, META.y0), 2) + ") ÷ " + fmt(sumCrops("imports_nmy", EG, META.y0), 2) + " = " + a.toFixed(1) + "%",
      as: t("الذرة والصويا بيتجمعوا هنا لأن الاتنين بيدخلوا دورة الأعلاف، وده جمع بين محصولين — مش رقم منشور من المصدر.",
            "Maize and soybean are added here because both enter the feed cycle; this is a sum of two crops, not a figure published by the source."),
      cn: t("نصيب الأعلاف (ذرة + صويا) من السلة زاد من " + pct(a) + " لـ" + pct(b) + " بين " + season("1", META.y0) + " و" + season("1", YF) +
            (first ? "، وأول موسم عدّى النص كان " + season("1", first.y) : "") + ". يعني أغلبية الطن اللي مصر بتستورده من المحاصيل الأربعة بقى علف، مش قمح للخبز. والموسم الجاري المبدئي عند " + pct(c) + ".",
            "Feed's share of the basket (maize + soybean) rose from " + pct(a) + " to " + pct(b) + " between " + season("1", META.y0) + " and " + season("1", YF) +
            (first ? ", first crossing half in " + season("1", first.y) : "") + ". Most of the tonnage Egypt imports of these four crops is now feed, not wheat for bread. The current provisional season stands at " + pct(c) + ".")
    };
  }});

ana({ sec: "basket", inds: [["1", "imports_nmy"], ["4", "imports_nmy"], ["5", "imports_nmy"], ["6", "imports_nmy"]],
  t: ["أي محصول كبر أسرع في السلة؟", "Which crop grew fastest in the basket?"],
  s: ["المعدل السنوي المركب لواردات كل محصول من أول موسم لآخر موسم نهائي، مرتباً.", "The compound annual rate of each crop's imports from the first to the last final season, ranked."],
  ex: { what: ["بيحسب المعدل السنوي المركب لواردات كل محصول على حدة، ويرتبهم، ويقارن الترتيب بنصيب كل محصول من السلة.",
               "It computes each crop's compound annual import growth, ranks the four and compares the ranking with each crop's share of the basket."],
        ana: ["زي أربع plantas في حديقة بتكبر بسرعات مختلفة: المهم مش طول الواحدة النهارده، لكن سرعتها، لأن السرعة هي اللي بتحدد شكل الحديقة بعد عشر سنين.",
              "Like four plants in a garden growing at different speeds: what matters is not today's height but the speed, because speed decides what the garden looks like in ten years."],
        why: ["أسرع بند نمواً هو اللي هيحدد شكل الفاتورة بعد عشر سنين، ومحدش بيتكلم عنه لأنه مش الخبز.",
              "The fastest-growing line sets the shape of the bill ten years out, and it is not the one people talk about, because it is not bread."] },
  run: function () {
    var rows = CMDS.map(function (c) {
      var a = val("imports_nmy", c, EG, META.y0), b = val("imports_nmy", c, EG, YF);
      return { c: c, a: a, b: b, r: cagr(a, b, YF - META.y0) };
    }).filter(function (x) { return x.r !== null; });
    rows.sort(function (x, y) { return y.r - x.r; });
    rows.forEach(function (x, i) { x.rank = i + 1; });
    var top = rows[0], slow = rows[rows.length - 1];
    return {
      html: figs([[t("أسرع نمو", "Fastest growth"), esc(comname(top.c)), "", pct(top.r * 100) + " " + t("في السنة", "per year")],
                  [t("من", "From"), fmt(top.a, 2), mtLabel(), season(top.c, META.y0)],
                  [t("إلى", "To"), fmt(top.b, 2), mtLabel(), season(top.c, YF)],
                  [t("أبطأ نمو", "Slowest growth"), esc(comname(slow.c)), "", pct(slow.r * 100) + " " + t("في السنة", "per year")]]) +
        tbl([t("المحصول", "Crop"), t("في " + META.y0, "In " + META.y0), t("في " + YF, "In " + YF), t("المعدل السنوي", "Annual rate"),
             t("نصيبه من السلة " + YF, "Share of the basket " + YF), t("الترتيب", "Rank")],
          rows.map(function (x) {
            return [esc(comname(x.c)), fmt(x.a, 2), fmt(x.b, 2), pct(x.r * 100), pct(100 * x.b / sumCrops("imports_nmy", EG, YF)), String(x.rank)];
          })),
      f: "CAGR(c) = (imports(c, " + YF + ") ÷ imports(c, " + META.y0 + "))^(1/" + (YF - META.y0) + ") − 1\n" +
        rows.map(function (x) { return COM[x.c].en + ": (" + fmt(x.b, 2) + " ÷ " + fmt(x.a, 2) + ")^(1/" + (YF - META.y0) + ") − 1 = " + (x.r * 100).toFixed(2) + "%"; }).join("\n"),
      as: t("المعدل محسوب بين أول وآخر موسم نهائي بس، ومش بيقول إن النمو كان منتظم. محصول واحد ممكن يكون المعدل بتاعه عالي بسبب موسم شاذ في البداية أو النهاية.",
            "The rate is computed between the first and last final seasons only and does not imply even growth. One crop's rate can be high because of an unusual season at either end."),
      cn: t("أسرع محصول في نمو الواردات هو " + comname(top.c) + " بمعدل " + pct(top.r * 100) + " في السنة، من " + fmt(top.a, 2) + " لـ" + fmt(top.b, 2) +
            " مليون طن، وأبطأهم " + comname(slow.c) + " بـ" + pct(slow.r * 100) + ". ترتيب السرعة مش ترتيب الحجم: أكبر بند في السلة مش أسرعها نمواً.",
            "The fastest-growing import is " + comname(top.c) + " at " + pct(top.r * 100) + " a year, from " + fmt(top.a, 2) + " to " + fmt(top.b, 2) +
            " million tonnes, and the slowest is " + comname(slow.c) + " at " + pct(slow.r * 100) + ". Speed does not rank the same as size: the largest line in the basket is not its fastest grower.")
    };
  }});

ana({ sec: "basket", inds: [["1", "imports_nmy"], ["5", "imports_nmy"], ["6", "imports_nmy"]],
  t: ["أكبر قفزة في السلة: موسم واحد +زيادة", "The biggest jump in the basket: one season"],
  s: ["أكبر زيادة في مجموع الواردات في موسم واحد، ومين المحصول اللي عملها.", "The largest single-season rise in the four-crop total, and which crop produced it."],
  ex: { what: ["بيحسب الفرق بين كل موسم واللي قبله في مجموع الواردات، ويطلع أكبر زيادة، ويقسمها على المحاصيل الأربعة عشان يبان مين السبب الأكبر.",
               "It computes the year-on-year change in the four-crop total, takes the largest rise and splits it across the four crops to show which contributed most."],
        ana: ["زي ما تلاحظ إن فاتورة الشهر زادت ألف جنيه فجأة: أول سؤال هو أي بند زاد، مش إن الفاتورة زادت.",
              "Like noticing the month's bill jumped by a thousand: the first question is which line rose, not that the bill rose."],
        why: ["القفزة في موسم واحد هي اللي بتضغط على العملة الصعبة فجأة، وتفصيلها بيقول إذا كانت المشكلة في محصول واحد ولا في السلة كلها.",
              "A single-season jump is what squeezes hard currency suddenly, and its breakdown says whether one crop or the whole basket did it."] },
  run: function () {
    var best = null;
    for (var y = META.y0 + 1; y <= YF; y++) {
      var a = sumCrops("imports_nmy", EG, y - 1), b = sumCrops("imports_nmy", EG, y);
      if (a === null || b === null) continue;
      if (!best || (b - a) > best.d) best = { y: y, a: a, b: b, d: b - a };
    }
    var parts = CMDS.map(function (c) {
      var x = val("imports_nmy", c, EG, best.y - 1) || 0, z = val("imports_nmy", c, EG, best.y) || 0;
      return { c: c, d: z - x, share: best.d ? 100 * (z - x) / best.d : null };
    }).sort(function (p, q) { return q.d - p.d; });
    var biggest = parts[0];
    return {
      html: figs([[t("الموسم", "Season"), season("1", best.y), "", t("أكبر زيادة", "largest rise")],
                  [t("قبل", "Before"), fmt(best.a, 2), mtLabel(), season("1", best.y - 1)],
                  [t("بعد", "After"), fmt(best.b, 2), mtLabel(), season("1", best.y)],
                  [t("الزيادة", "Rise"), sgn(best.d, 2), mtLabel(), pct(100 * best.d / best.a)]]) +
        tbl([t("المحصول", "Crop"), t("الفرق", "Change"), t("نصيبه من الزيادة", "Share of the rise")],
          parts.map(function (p) { return [esc(comname(p.c)), sgn(p.d, 2), p.share === null ? "—" : pct(p.share)]; })),
      f: "rise = basket(" + best.y + ") − basket(" + (best.y - 1) + ") = " + fmt(best.b, 2) + " − " + fmt(best.a, 2) + " = " + fmt(best.d, 2) + " Mt\n" +
        parts.map(function (p) { return COM[p.c].en + ": " + fmt(val("imports_nmy", p.c, EG, best.y), 2) + " − " + fmt(val("imports_nmy", p.c, EG, best.y - 1), 2) + " = " + fmt(p.d, 2); }).join("\n"),
      as: t("القفزة محسوبة كفرق بين موسمين. الموسم اللي فيها قفزة ممكن يكون فيه تعديل تقدير من المصدر مش استيراد حقيقي — المصدر مش بينشر مراجعات، فالبرنامج مايقدرش يفرق.",
            "The jump is the difference between two seasons. A season with a jump can reflect a source revision rather than real trade — the source publishes no revision log, so the app cannot tell them apart."),
      cn: t("أكبر زيادة في مجموع الواردات كانت في " + season("1", best.y) + " بـ" + fmt(best.d, 2) + " مليون طن، وأكبر مساهم فيها " + comname(biggest.c) +
            " بـ" + fmt(biggest.d, 2) + " مليون طن. القفزة مش موزعة بالتساوي على المحاصيل، فسؤالها مش «ليه الاستيراد زاد» لكن «ليه المحصول ده بالتحديد».",
            "The largest rise in the total was " + fmt(best.d, 2) + " million tonnes in " + season("1", best.y) + ", with " + comname(biggest.c) +
            " contributing " + fmt(biggest.d, 2) + ". The jump is not spread evenly across crops, so the question is not why imports rose but why that crop did.")
    };
  }});

ana({ sec: "basket", inds: [["1", "production"], ["4", "production"], ["5", "production"], ["6", "production"]],
  t: ["مصر بتستورد 1.3 طن لكل طن بتزرعه", "Egypt imports 1.3 tonnes for every tonne it grows"],
  s: ["مجموع الواردات مقسوماً على مجموع الإنتاج للمحاصيل الأربعة، أول وآخر موسم نهائي.", "Total imports divided by total production for the four crops, at the first and last final season."],
  ex: { what: ["بيقسم مجموع واردات المحاصيل الأربعة على مجموع إنتاجها في نفس الموسم، ويشوف النسبة اتغيرت إزاي.",
               "It divides the four-crop import total by the four-crop production total in the same season and tracks how the ratio moved."],
        ana: ["زي نسبة اللي بتشتريه من برّه للي بتزرعه في أرضك: لو النسبة عدّت الواحد، يبقى بتشتري أكتر مما بتزرع.",
              "Like the ratio of what you buy in to what you grow on your land: once it passes one, you are buying more than you grow."],
        why: ["الرقم بيحول الحكاية من «بنستورد قمح» لـ«إنتاجنا من الأربعة بقى أقل من استيرادنا»، وده مقياس مختلف تماماً للحجم.",
              "The figure moves the story from “we import wheat” to “our output of the four is now smaller than our imports”, which is a completely different measure of scale."] },
  run: function () {
    function ratio(y) {
      var im = sumCrops("imports_nmy", EG, y), pr = sumCrops("production", EG, y);
      return (im === null || !pr) ? null : im / pr;
    }
    var a = ratio(META.y0), b = ratio(YF), c = ratio(META.y1);
    var maxR = null;
    for (var y = META.y0; y <= META.y1; y++) { var v = ratio(y); if (v !== null && (!maxR || v > maxR.v)) maxR = { y: y, v: v }; }
    return {
      html: figs([[t("في " + season("1", META.y0), "In " + season("1", META.y0)), fmt(a, 2), t("طن مستورد لكل طن منتج", "imported tonnes per tonne grown"), ""],
                  [t("في " + season("1", YF), "In " + season("1", YF)), fmt(b, 2), t("طن مستورد لكل طن منتج", "imported tonnes per tonne grown"), ""],
                  [t("الفرق", "Change"), sgn(b - a, 2), "", META.y0 + "→" + YF],
                  [t("أعلى نسبة", "Highest"), fmt(maxR.v, 2), "", season("1", maxR.y)]]) +
        tbl([t("البند", "Item"), t("في " + META.y0, "In " + META.y0), t("في " + YF, "In " + YF)],
          [[t("مجموع الإنتاج", "Total production"), fmt(sumCrops("production", EG, META.y0), 2), fmt(sumCrops("production", EG, YF), 2)],
           [t("مجموع الواردات", "Total imports"), fmt(sumCrops("imports_nmy", EG, META.y0), 2), fmt(sumCrops("imports_nmy", EG, YF), 2)],
           [t("النسبة", "Ratio"), fmt(a, 2), fmt(b, 2)]]),
      f: "ratio(y) = Σ imports(c, y) ÷ Σ production(c, y)\n" + META.y0 + ": " + fmt(sumCrops("imports_nmy", EG, META.y0), 2) + " ÷ " + fmt(sumCrops("production", EG, META.y0), 2) + " = " + a.toFixed(3) + "\n" +
        YF + ": " + fmt(sumCrops("imports_nmy", EG, YF), 2) + " ÷ " + fmt(sumCrops("production", EG, YF), 2) + " = " + b.toFixed(3),
      as: t("الجمع بين محاصيل مختلفة بيفترض إن الطن يساوي طن، وده مش صحيح غذائياً — طن القمح مش زي طن الصويا. الرقم مؤشر على الحجم مش على التغذية.",
            "Adding different crops assumes a tonne is a tonne, which is not true nutritionally: a tonne of wheat is not a tonne of soybean. The ratio indicates scale, not nutrition."),
      cn: t("النسبة زادت من " + fmt(a, 2) + " لـ" + fmt(b, 2) + " طن مستورد لكل طن منتج بين " + season("1", META.y0) + " و" + season("1", YF) +
            "، وأعلى نسبة كانت " + fmt(maxR.v, 2) + " في " + season("1", maxR.y) + ". يعني في آخر موسم نهائي مصر استوردت من الأربعة أكتر مما زرعت، والفرق مش صغير.",
            "The ratio rose from " + fmt(a, 2) + " to " + fmt(b, 2) + " imported tonnes per tonne grown between " + season("1", META.y0) + " and " + season("1", YF) +
            ", peaking at " + fmt(maxR.v, 2) + " in " + season("1", maxR.y) + ". In the last final season Egypt imported more of these four crops than it grew, and the gap is not small.")
    };
  }});

ana({ sec: "basket", inds: [["1", "imports_nmy"], ["4", "imports_nmy"], ["5", "imports_nmy"], ["6", "imports_nmy"]],
  t: ["تركيز السلة: متنوعة أكتر، لكن لسه مركّزة", "The basket is diversifying, but still concentrated"],
  s: ["مؤشر هيرفندال للسلة في أول وآخر موسم نهائي، وعلى أي حد من الحدود المعروفة.", "The Herfindahl index of the basket at the first and last final season, against the usual thresholds."],
  ex: { what: ["بيحسب مؤشر هيرفندال على نصيب كل محصول من السلة. المؤشر بيتراوح من 0 (توزيع متساوي تماماً) لحد 10,000 (محصول واحد بس).",
               "It computes the Herfindahl index on each crop's share of the basket. The index runs from 0 (perfectly even) to 10,000 (a single crop)."],
        ana: ["زي ما تقيس تنوع سلة مشترياتك: لو كل حاجة بند واحد، أي مشكلة في البند ده بتهز البيت كله.",
              "Like measuring how varied your shopping is: if everything is one item, any problem with that item shakes the whole house."],
        why: ["الحدود المتعارف عليها: فوق 2,500 مركّز جداً، من 1,500 لـ2,500 متوسط، وتحت 1,500 غير مركّز. الرقم بيقول حجم التعرض لصدمة محصول واحد.",
              "The usual thresholds: above 2,500 highly concentrated, 1,500–2,500 moderate, below 1,500 unconcentrated. The figure shows exposure to a shock in a single crop."] },
  run: function () {
    function basketH(y) {
      var vals = CMDS.map(function (c) { return val("imports_nmy", c, EG, y); });
      return hhi(vals);
    }
    var a = basketH(META.y0), b = basketH(YF), c = basketH(META.y1);
    var minH = null;
    for (var y = META.y0; y <= META.y1; y++) { var v = basketH(y); if (v !== null && (!minH || v < minH.v)) minH = { y: y, v: v }; }
    return {
      html: figs([[t("في " + season("1", META.y0), "In " + season("1", META.y0)), fmt(a, 0), "", hhiBand(a)],
                  [t("في " + season("1", YF), "In " + season("1", YF)), fmt(b, 0), "", hhiBand(b)],
                  [t("أقل تركيز", "Least concentrated"), fmt(minH.v, 0), "", season("1", minH.y)],
                  [t("الموسم الجاري", "Current season"), fmt(c, 0), "", hhiBand(c)]]) +
        note(t("المؤشر محسوب على نصيب كل محصول من مجموع الواردات. القمح لوحده بيسيطر على السلة في أول موسم، والذرة والصويا بيدخلوا النصيب بعد كده.",
               "The index is computed on each crop's share of total imports. Wheat alone dominates the basket in the first season, and maize and soybean take share later.")),
      f: "HHI(y) = Σ_c (share_c(y))² × 10,000, share in fractions of 1\n" + YF + ": " + CMDS.map(function (c2) {
        var v = val("imports_nmy", c2, EG, YF) || 0, tot = sumCrops("imports_nmy", EG, YF);
        return "(" + (v / tot).toFixed(4) + ")²";
      }).join(" + ") + " × 10,000 = " + fmt(b, 0),
      as: t("المؤشر بيقيس التركيب بين المحاصيل، ومش بيقيس الأثر الغذائي ولا حجم التعرض لسوق واحد. الرقم ده ترتيب نسبي، ومفيش حد رسمي بيحكم على سلة دولة بمؤشر تركيز.",
            "The index measures composition across crops; it does not measure nutritional weight or exposure to a single market. It is a relative ranking, and no official body judges a country's basket by a concentration index."),
      cn: t("تركيز السلة نزل من " + fmt(a, 0) + " لـ" + fmt(b, 0) + "، وأقل تركيز كان " + fmt(minH.v, 0) + " في " + season("1", minH.y) +
            ". بالحدود المعروفة، السلة لسه «مركّزة جداً» في " + season("1", YF) + " — يعني التنويع بدأ لكنه ماغيّرش إن محصولين بيمثلوا أغلبية الطن.",
            "Basket concentration fell from " + fmt(a, 0) + " to " + fmt(b, 0) + ", with its lowest at " + fmt(minH.v, 0) + " in " + season("1", minH.y) +
            ". By the usual thresholds the basket is still “highly concentrated” in " + season("1", YF) + ": diversification has started but has not changed the fact that two crops make up most of the tonnage.")
    };
  }});

ana({ sec: "basket", inds: [["1", "imports_nmy"], ["4", "imports_nmy"], ["5", "imports_nmy"], ["6", "imports_nmy"]],
  t: ["أي محصول بيهز السلة سنة بسنة؟", "Which crop shakes the basket year to year?"],
  s: ["متوسط التغير السنوي المطلق لواردات كل محصول، مرتباً.", "The average absolute year-on-year change in each crop's imports, ranked."],
  ex: { what: ["بيحسب متوسط التغير السنوي في الواردات لكل محصول (بغض النظر عن الإشارة)، ويرتب المحاصيل بالتقلب.",
               "It computes the average year-on-year change in each crop's imports regardless of sign, and ranks the crops by that volatility."],
        ana: ["زي ما تفرّق بين حاجة بتتحرك شوية وحاجة بتقفز: الاتنين ممكن يكونوا بنفس المتوسط، لكن اللي بيقفز هو اللي بيلخبط التخطيط.",
              "Like telling apart something that drifts and something that jumps: both can average the same, but the one that jumps is the one that wrecks planning."],
        why: ["المحصول اللي تقلبه عالي هو اللي بيحدد حجم المخاطرة في الفاتورة، ولو هو مش أكبر بند فده في حد ذاته نتيجة.",
              "The crop with the highest swing sets the risk in the bill, and if it is not the largest line that is itself a finding."] },
  run: function () {
    var rows = CMDS.map(function (c) {
      var ds = [];
      for (var y = META.y0 + 1; y <= YF; y++) {
        var a = val("imports_nmy", c, EG, y - 1), b = val("imports_nmy", c, EG, y);
        if (a !== null && b !== null) ds.push(Math.abs(b - a));
      }
      return { c: c, avg: mean(ds), max: Math.max.apply(null, ds), n: ds.length };
    }).sort(function (x, y) { return y.avg - x.avg; });
    var big = rows[0], small = rows[rows.length - 1];
    return {
      html: figs([[t("الأكثر تقلباً", "Most volatile"), esc(comname(big.c)), mtLabel(), t("متوسط التغير السنوي", "average annual change") + " " + fmt(big.avg, 2)],
                  [t("أكبر قفزة له", "Its largest jump"), fmt(big.max, 2), mtLabel(), t("في موسم واحد", "in one season")],
                  [t("الأقل تقلباً", "Least volatile"), esc(comname(small.c)), mtLabel(), fmt(small.avg, 2)],
                  [t("عدد المواسم", "Seasons"), String(big.n), "", t("لكل محصول", "per crop")]]) +
        tbl([t("المحصول", "Crop"), t("متوسط التغير", "Average change"), t("أكبر قفزة", "Largest jump"), t("نصيبه من السلة " + YF, "Share of the basket " + YF)],
          rows.map(function (r) {
            return [esc(comname(r.c)), fmt(r.avg, 2), fmt(r.max, 2), pct(100 * (val("imports_nmy", r.c, EG, YF) || 0) / sumCrops("imports_nmy", EG, YF))];
          })),
      f: "avg change(c) = mean over seasons of |imports(c, y) − imports(c, y−1)|\n" +
        rows.map(function (r) { return COM[r.c].en + ": " + fmt(r.avg, 3) + " Mt per season, largest single jump " + fmt(r.max, 2) + " Mt"; }).join("\n"),
      as: t("المتوسط المطلق بيعامل الزيادة والنقص بنفس الطريقة، لأن السؤال هو حجم الحركة مش اتجاهها. موسم واحد شاذ بيأثر على المتوسط، ومكتوب جنبه أكبر قفزة.",
            "The absolute average treats rises and falls alike, because the question is the size of the move, not its direction. One unusual season pulls the average, and the largest jump is printed next to it."),
      cn: t("أكثر محصول بيهز السلة هو " + comname(big.c) + " بمتوسط تغير " + fmt(big.avg, 2) + " مليون طن في الموسم، وأكبر قفزة له " + fmt(big.max, 2) +
            " مليون طن. أقلهم حركة " + comname(small.c) + " بـ" + fmt(small.avg, 2) + ". يعني التخطيط بيتلخبط من المحصول اللي بيتحرك، مش من أكبر بند بالضرورة.",
            "The crop that shakes the basket most is " + comname(big.c) + " with an average change of " + fmt(big.avg, 2) + " million tonnes a season and a largest jump of " + fmt(big.max, 2) +
            ". The steadiest is " + comname(small.c) + " at " + fmt(small.avg, 2) + ". Planning is disturbed by the crop that moves, not necessarily by the largest line.")
    };
  }});
