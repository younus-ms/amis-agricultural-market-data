/* ============================================================================
   Section 3 — The AMIS reporting set (21–30)
   ========================================================================== */
sec("set", "مجموعة AMIS كوحدة", "The AMIS set as a whole");

ana({ sec: "set", inds: [[W, "production"], [R, "production"], [M, "production"], [S, "production"]],
  t: ["إنتاج المجموعة من المحاصيل الأربعة", "The set's production of the four crops"],
  s: ["إجمالي الإنتاج لكل محصول في آخر موسم، ونصيبه من الأربعة.", "Total production per crop in the latest season, and its share of the four."],
  ex: { what: ["بيجمع إنتاج كل الجهات في القاعدة لكل محصول على حدة، ويحسب نصيب كل محصول من مجموع المحاصيل الأربعة.",
               "It adds production across all entities for each crop separately and computes each crop's share of the four together."],
        ana: ["زي ما تجمع محصول أربع حقول مختلفة في المزرعة: كل حقل له محصوله، والمجموع بيوصف المزرعة، مش حقل واحد.",
              "Like adding the output of four different fields on a farm: each field has its crop, and the total describes the farm, not one field."],
        why: ["لأن توزيع الإنتاج بيحدد أي محصول بيحرك السوق، وأي محصول صغير مهما كان مهم سياسياً.",
              "Because the split of production determines which crop moves the market, and which is small however politically important."] },
  run: function () {
    var L = {}, tot = 0;
    [W, R, M, S].forEach(function (c) { var v = agg("production", c, YF); L[c] = v; tot += (v || 0); });
    var rows = [W, R, M, S].map(function (c) {
      return [esc(comname(c)), fmt(L[c], 1), pct(100 * L[c] / tot)];
    });
    return {
      html: figs([[t("القمح", "Wheat"), fmt(L[W], 1), mtLabel(), season(W, YF)],
                  [t("الذرة", "Maize"), fmt(L[M], 1), mtLabel(), season(M, YF)],
                  [t("الأرز", "Rice"), fmt(L[R], 1), mtLabel(), season(R, YF)],
                  [t("الصويا", "Soybean"), fmt(L[S], 1), mtLabel(), season(S, YF)]]) +
        tbl([t("المحصول", "Crop"), t("إنتاج المجموعة", "Set production"), t("النصيب", "Share")], rows) +
        cap(t("المجموع " + fmt(tot, 1) + " مليون طن. المجموع ده «مجموعة AMIS» مش العالم: القاعدة بتغطي دول AMIS اللي بيمثلوا عادة 80–90% من إنتاج وتجارة المحاصيل الأربعة.",
              "The total is " + fmt(tot, 1) + " million tonnes. That is the “AMIS set”, not the world: the database covers the AMIS countries, which typically account for 80–90% of production and trade in these four crops.")),
      f: "set production(crop, " + YF + ") = Σ production over the " + ENTS.length + " entities\nshare = 100 × production(crop) ÷ (wheat + rice + maize + soybean)",
      as: t("الجمع على الجهات مش على الدول بس: الاتحاد الأوروبي صف واحد فيها، ومفيش دولة أوروبية منفردة، فمفيش ازدواج. المجموع بيوصف المجموعة، ومابيوصفش العالم.",
            "The sum is over entities, not only countries: the European Union is a single row and no individual EU member is listed, so there is no double counting. The total describes the set, not the world."),
      cn: t("الذرة أكبر محصول في المجموعة بـ" + fmt(L[M], 1) + " مليون طن، بعدها القمح " + fmt(L[W], 1) + "، فالأرز " + fmt(L[R], 1) + "، فالصويا " + fmt(L[S], 1) +
            ". نصيب القمح " + pct(100 * L[W] / tot) + " من الأربعة، لكن نصيبه من التجارة العالمية أكبر من نصيبه من الإنتاج.",
            "Maize is the largest crop in the set at " + fmt(L[M], 1) + " million tonnes, then wheat at " + fmt(L[W], 1) + ", rice at " + fmt(L[R], 1) + " and soybean at " + fmt(L[S], 1) +
            ". Wheat is " + pct(100 * L[W] / tot) + " of the four, but its share of world trade is larger than its share of production.")
    };
  }});

ana({ sec: "set", inds: [[W, "production"]],
  t: ["القمح: مين بيكبر أكتر حاجة", "Wheat: who grows most"],
  s: ["الخمسة الكبار ونصيبهم من إنتاج المجموعة.", "The top five and their share of the set's production."],
  ex: { what: ["بيرتب الجهات بإنتاج القمح في آخر موسم، ويحسب نصيب الخمسة الكبار من المجموع.",
               "It ranks entities by wheat production in the latest season and computes the top five's share of the total."],
        ana: ["زي ما تعرف إن نص محصول القرية عند خمس عائلات: المعلومة دي أهم من متوسط القرية كله.",
              "Like learning that half a village's harvest belongs to five families: that is more important than the village average."],
        why: ["التركيز معناه إن صدمة في بلد واحد بتتحول لصدمة في السوق كله. ده اللي بيفسر ليه AMIS بيتابع عدد صغير من الدول.",
              "Concentration means a shock in one country becomes a shock for the whole market. That is why AMIS follows a small number of countries."] },
  run: function () {
    var rows = rankAt("production", W, 9999), tot = agg("production", W, YF);
    var top5 = rows.slice(0, 5), sh = 0;
    top5.forEach(function (r) { sh += r.v; });
    var trs = rows.slice(0, 8).map(function (r) {
      return [String(r.rank), "<b>" + esc(cname(r.e)) + "</b>", fmt(r.v, 1), String(r.y), pct(100 * r.v / agg("production", W, r.y))];
    });
    return {
      html: figs([[t("إنتاج المجموعة", "Set production"), fmt(tot, 1), mtLabel(), season(W, YF)],
                  [t("الخمسة الكبار", "Top five"), pct(100 * sh / tot), "", t("من إنتاج المجموعة", "of the set's production")],
                  [t("الأول", "First"), esc(cname(top5[0].e)), "", fmt(top5[0].v, 1) + " " + mtLabel()],
                  [t("عدد الجهات", "Entities"), String(ENTS.length), "", t("في القاعدة", "in the database")]]) +
        tbl([t("الترتيب", "Rank"), t("الجهة", "Entity"), t("الإنتاج", "Production"), t("الموسم", "Season"), t("نصيبها من مجموع موسمها", "Share of its season's total")], trs),
      f: "top-5 share = 100 × Σ production(top 5) ÷ Σ production(all entities)\n= 100 × " + fmt(sh, 1) + " ÷ " + fmt(tot, 1) + " = " + (100 * sh / tot).toFixed(1) + "%",
      as: t("كل رقم من آخر موسم متاح للجهة نفسها، والسنوات مش واحدة للكل. النصيب محسوب من مجموع نفس الموسم، مش من موسم موحد.",
            "Each figure is the entity's own latest season, so the years are not all the same. The share is computed against that same season's total, not a common season."),
      cn: t("الخمسة الكبار بيمثلوا " + pct(100 * sh / tot) + " من إنتاج القمح في المجموعة، وأولهم " + cname(top5[0].e) + " بـ" + fmt(top5[0].v, 1) +
            " مليون طن في " + season(W, top5[0].y) + ". التركيز ده هو اللي بيخلي متابعة عدد صغير من الدول كافية لمتابعة السوق.",
            "The top five hold " + pct(100 * sh / tot) + " of the set's wheat production, led by " + cname(top5[0].e) + " at " + fmt(top5[0].v, 1) +
            " million tonnes in " + season(W, top5[0].y) + ". That concentration is why tracking a small number of countries is enough to track the market.")
    };
  }});

ana({ sec: "set", inds: [[W, "exports_nmy"]],
  t: ["القمح: مين بيبيع للسوق", "Wheat: who supplies the market"],
  s: ["أكبر خمسة مصدرين ونصيبهم من صادرات المجموعة.", "The five largest exporters and their share of the set's exports."],
  ex: { what: ["بيرتب الجهات بصادرات القمح ويحسب نصيب أكبر خمسة من مجموع الصادرات.",
               "It ranks entities by wheat exports and computes the top five's share of total exports."],
        ana: ["زي ما تعرف إن نص واردات السوق بيجي من خمس شركات: لو واحدة تعطلت، السعر بيتحرك فوراً.",
              "Like knowing that half a market's supply comes from five firms: if one stops, the price moves at once."],
        why: ["ده رقم المخاطرة في الإمداد. لما خمس جهات بتغطي أغلب التصدير، أي حرب أو جفاف عند واحدة منهم بيوصل لمصر.",
              "This is the supply-risk number. When five entities cover most exports, a war or drought in one of them reaches Egypt."] },
  run: function () {
    var rows = rankAt("exports_nmy", W, 9999), tot = agg("exports_nmy", W, YF);
    var top5 = rows.slice(0, 5), sh = 0;
    top5.forEach(function (r) { sh += r.v; });
    var trs = rows.slice(0, 7).map(function (r) {
      return [String(r.rank), "<b>" + esc(cname(r.e)) + "</b>", fmt(r.v, 1), String(r.y), pct(100 * r.v / agg("exports_nmy", W, r.y))];
    });
    return {
      html: figs([[t("صادرات المجموعة", "Set exports"), fmt(tot, 1), mtLabel(), season(W, YF)],
                  [t("الخمسة الكبار", "Top five"), pct(100 * sh / tot), "", t("من الصادرات", "of exports")],
                  [t("الأول", "First"), esc(cname(top5[0].e)), "", fmt(top5[0].v, 1) + " " + mtLabel()],
                  [t("عدد المصدرين", "Exporters"), String(rows.length), "", t("من " + ENTS.length + " جهة", "of " + ENTS.length + " entities")]]) +
        tbl([t("الترتيب", "Rank"), t("الجهة", "Entity"), t("الصادرات", "Exports"), t("الموسم", "Season"), t("نصيبها", "Share")], trs),
      f: "top-5 share = 100 × Σ exports(top 5) ÷ Σ exports(all entities) = 100 × " + fmt(sh, 1) + " ÷ " + fmt(tot, 1) + " = " + (100 * sh / tot).toFixed(1) + "%",
      as: t("الجهات اللي صادراتها صفر مش داخلة في الترتيب، فعدد المصدرين أقل من عدد الجهات. النصيب محسوب من مجموع نفس الموسم.",
            "Entities with zero exports are not ranked, so the number of exporters is smaller than the number of entities. The share is computed against the same season's total."),
      cn: t("أكبر خمسة مصدرين بيمثلوا " + pct(100 * sh / tot) + " من صادرات القمح في المجموعة، وأولهم " + cname(top5[0].e) +
            ". ده يعني إن سوق القمح العالمي بيعتمد على عدد صغير من المصادر، وأي تعطل في واحدة منهم بيبان في سعر الاستيراد لمصر.",
            "The five largest exporters hold " + pct(100 * sh / tot) + " of the set's wheat exports, led by " + cname(top5[0].e) +
            ". The world wheat market therefore rests on a small number of sources, and a disruption in one shows up in Egypt's import price.")
    };
  }});

ana({ sec: "set", inds: [[W, "imports_nmy"]],
  t: ["القمح: مين بيشتري أكتر", "Wheat: who buys most"],
  s: ["أكبر خمسة مشترين ونصيبهم من واردات المجموعة.", "The five largest buyers and their share of the set's imports."],
  ex: { what: ["بيرتب الجهات بواردات القمح ويحسب نصيب أكبر خمسة مشترين من المجموع.",
               "It ranks entities by wheat imports and computes the top five buyers' share of the total."],
        ana: ["زي ما تعرف إن نص مشتريات السوق من خمس عائلات: القرار بتاعهم هو اللي بيحدد السعر للباقي.",
              "Like knowing that half a market's buying comes from five households: their decision sets the price for everyone else."],
        why: ["تركيز الشراء بيحدد مين بيتحمل الصدمة. لما خمس دول بتشتري أغلب القمح، أي ارتفاع سعر بيوصلهم الأول.",
              "Buyer concentration decides who absorbs the shock. When five countries buy most of the wheat, any price rise reaches them first."] },
  run: function () {
    var rows = rankAt("imports_nmy", W, 9999), tot = agg("imports_nmy", W, YF);
    var top5 = rows.slice(0, 5), sh = 0;
    top5.forEach(function (r) { sh += r.v; });
    var egRank = null;
    rows.forEach(function (r) { if (r.e === EG) egRank = r; });
    var trs = rows.slice(0, 7).map(function (r) {
      return [String(r.rank), "<b>" + esc(cname(r.e)) + "</b>", fmt(r.v, 1), String(r.y), pct(100 * r.v / agg("imports_nmy", W, r.y))];
    });
    return {
      html: figs([[t("واردات المجموعة", "Set imports"), fmt(tot, 1), mtLabel(), season(W, YF)],
                  [t("الخمسة الكبار", "Top five"), pct(100 * sh / tot), "", t("من الواردات", "of imports")],
                  [t("ترتيب مصر", "Egypt's rank"), egRank ? String(egRank.rank) : "—", "", egRank ? fmt(egRank.v, 2) + " " + mtLabel() : "—"],
                  [t("نصيب مصر", "Egypt's share"), egRank ? pct(100 * egRank.v / agg("imports_nmy", W, egRank.y)) : "—", "", egRank ? season(W, egRank.y) : "—"]]) +
        tbl([t("الترتيب", "Rank"), t("الجهة", "Entity"), t("الواردات", "Imports"), t("الموسم", "Season"), t("نصيبها", "Share")], trs),
      f: "top-5 share = 100 × Σ imports(top 5) ÷ Σ imports(all entities) = 100 × " + fmt(sh, 1) + " ÷ " + fmt(tot, 1) + " = " + (100 * sh / tot).toFixed(1) + "%",
      as: t("كل رقم من آخر موسم للجهة نفسها. النصيب محسوب من مجموع نفس الموسم، والاتحاد الأوروبي صف واحد فمفيش ازدواج.",
            "Each figure is the entity's own latest season. The share is computed against the same season's total, and the European Union is a single row so there is no double counting."),
      cn: t("أكبر خمسة مشترين بيمثلوا " + pct(100 * sh / tot) + " من واردات القمح في المجموعة. مصر " +
            (egRank ? "رقم " + egRank.rank + " بنصيب " + pct(100 * egRank.v / agg("imports_nmy", W, egRank.y)) : "غير موجودة") +
            " — يعني مصر جزء من مجموعة صغيرة من المشترين اللي بتحمل أغلب التجارة.",
            "The five largest buyers hold " + pct(100 * sh / tot) + " of the set's wheat imports. Egypt " +
            (egRank ? "ranks " + egRank.rank + " with a share of " + pct(100 * egRank.v / agg("imports_nmy", W, egRank.y)) : "is not present") +
            ", so Egypt is part of a small group of buyers carrying most of the trade.")
    };
  }});

ana({ sec: "set", inds: [[W, "closing_stocks"], [W, "domestic_utilization"]],
  t: ["مخزون القمح في المجموعة: أقل وأعلى تغطية", "The set's wheat cover: the thinnest and the thickest"],
  s: ["المخزون إلى الاستخدام لكل موسم في المجموعة، وأقصى وأدنى قيمة.", "The set's stocks-to-use in every season, with its peak and trough."],
  ex: { what: ["بيجمع المخزون والاستخدام في كل موسم، ويحسب النسبة، ويشوف أعلى وأقل موسم.",
               "It adds up stocks and use in each season, computes the ratio, and finds the highest and lowest season."],
        ana: ["زي رصيد الأكل في بيت كبير: المهم مش الكمية، لكنها تكفي كام شهر لو التوريد اتأخر.",
              "Like the food balance in a large house: what matters is not the quantity but how many months it covers if deliveries are late."],
        why: ["مخزون المجموعة هو صمام الأمان للسوق كله. لما يقل، أسعار القمح بتتحرك بسرعة أكبر.",
              "The set's stock is the safety valve for the whole market. When it thins, wheat prices move faster."] },
  run: function () {
    var ser = [];
    for (var y = META.y0; y <= YF; y++) {
      var s = agg("closing_stocks", W, y), u = agg("utilization", W, y);
      if (s !== null && u) ser.push({ y: y, v: 100 * s / u, s: s, u: u });
    }
    var hi = ser[0], lo = ser[0];
    ser.forEach(function (x) { if (x.v > hi.v) hi = x; if (x.v < lo.v) lo = x; });
    var b = ser[ser.length - 1];
    return {
      html: figs([[t("آخر موسم", "Latest"), pct(b.v), "", season(W, b.y)],
                  [t("أعلى تغطية", "Highest"), pct(hi.v), "", season(W, hi.y)],
                  [t("أقل تغطية", "Lowest"), pct(lo.v), "", season(W, lo.y)],
                  [t("بالشهور الآن", "Months now"), fmt(b.v * 12 / 100, 1), t("شهر", "months"), "12 × " + b.v.toFixed(1) + "%"]]) +
        cap(t("السلسلة كاملة: " + ser.map(function (x) { return x.y + " " + x.v.toFixed(1) + "%"; }).join(" · "),
              "The full series: " + ser.map(function (x) { return x.y + " " + x.v.toFixed(1) + "%"; }).join(" · "))),
      f: "set stocks-to-use(y) = 100 × Σ closing_stocks(y) ÷ Σ (domestic_utilization + exports)(y)\n" + b.y + ": 100 × " + fmt(b.s, 1) + " ÷ " + fmt(b.u, 1) + " = " + b.v.toFixed(1) + "%",
      as: t("الجمع على كل الجهات في القاعدة، والاتحاد الأوروبي صف واحد. النسبة محسوبة هنا ومش منشورة، والاتحاد الأوروبي داخلها فمفيش ازدواج مع دوله.",
            "The sum is over every entity in the database, with the European Union as one row. The ratio is computed here, not published, and the EU is inside it with no member states to double count."),
      cn: t("مخزون القمح في المجموعة بيكفي " + fmt(b.v * 12 / 100, 1) + " شهر في " + season(W, b.y) + " (" + pct(b.v) + "). أعلى تغطية كانت " + pct(hi.v) + " في " + season(W, hi.y) +
            "، وأقلها " + pct(lo.v) + " في " + season(W, lo.y) + ". الفرق بينهم بيوضح إن هامش الأمان في السوق بيتغير كتير بين موسم وموسم.",
            "The set's wheat stock covers " + fmt(b.v * 12 / 100, 1) + " months in " + season(W, b.y) + " (" + pct(b.v) + "). The thickest cover was " + pct(hi.v) + " in " + season(W, hi.y) +
            " and the thinnest " + pct(lo.v) + " in " + season(W, lo.y) + ". The gap between them shows how much the market's safety margin moves from season to season.")
    };
  }});

ana({ sec: "set", inds: [[W, "closing_stocks"]],
  t: ["مين بيمسك مخزون القمح", "Who holds the wheat stocks"],
  s: ["أكبر خمسة حائزين للمخزون ونصيبهم من مخزون المجموعة.", "The five largest stock holders and their share of the set's stocks."],
  ex: { what: ["بيرتب الجهات بالمخزون الختامي للقمح، ويحسب نصيب أكبر خمسة من مجموع المخزون.",
               "It ranks entities by closing wheat stocks and computes the top five's share of total stocks."],
        ana: ["زي ما تعرف مين عنده المفتاح في المخزن الكبير: اللي بيمسك المخزون بيمسك قرار السوق.",
              "Like knowing who holds the key to the big store: whoever holds the stock holds the market's decision."],
        why: ["المخزون مش توزيع عادل. دولة واحدة بتمسك نص المخزون بتقدر تأثر على السعر لوحدها.",
              "Stocks are not evenly spread. One country holding half the stock can move the price alone."] },
  run: function () {
    var rows = rankAt("closing_stocks", W, 9999), tot = agg("closing_stocks", W, YF);
    var top5 = rows.slice(0, 5), sh = 0;
    top5.forEach(function (r) { sh += r.v; });
    var trs = rows.slice(0, 7).map(function (r) {
      return [String(r.rank), "<b>" + esc(cname(r.e)) + "</b>", fmt(r.v, 1), String(r.y), pct(100 * r.v / agg("closing_stocks", W, r.y))];
    });
    return {
      html: figs([[t("مخزون المجموعة", "Set stocks"), fmt(tot, 1), mtLabel(), season(W, YF)],
                  [t("الخمسة الكبار", "Top five"), pct(100 * sh / tot), "", t("من المخزون", "of stocks")],
                  [t("الأول", "First"), esc(cname(top5[0].e)), "", fmt(top5[0].v, 1) + " " + mtLabel()],
                  [t("نصيب مصر", "Egypt's share"), pct(100 * (latest("closing_stocks", W, EG).v) / tot), "", season(W, latest("closing_stocks", W, EG).y)]]) +
        tbl([t("الترتيب", "Rank"), t("الجهة", "Entity"), t("المخزون", "Stocks"), t("الموسم", "Season"), t("النصيب", "Share")], trs),
      f: "top-5 share = 100 × Σ stocks(top 5) ÷ Σ stocks(all entities) = 100 × " + fmt(sh, 1) + " ÷ " + fmt(tot, 1) + " = " + (100 * sh / tot).toFixed(1) + "%",
      as: t("المخزون الختامي منشور لكل جهة؛ النسب محسوبة من مجموع نفس الموسم. مصر بتمسك نسبة صغيرة من مخزون العالم — وده بالظبط سبب هشاشتها.",
            "Closing stocks are published per entity; the shares are computed against the same season's total. Egypt holds a small share of the set's stocks — which is exactly why it is exposed."),
      cn: t("الخمسة الكبار بيمسكوا " + pct(100 * sh / tot) + " من مخزون القمح في المجموعة، وأولهم " + cname(top5[0].e) + ". مصر بتمسك " +
            pct(100 * (latest("closing_stocks", W, EG).v) / tot) + " بس — يعني مخزونها أداة أمان محلية مش قوة سوقية.",
            "The top five hold " + pct(100 * sh / tot) + " of the set's wheat stocks, led by " + cname(top5[0].e) + ". Egypt holds only " +
            pct(100 * (latest("closing_stocks", W, EG).v) / tot) + ", so its stock is a local safety tool, not market power.")
    };
  }});

ana({ sec: "set", inds: [[W, "exports_nmy"], [M, "exports_nmy"], [R, "exports_nmy"], [S, "exports_nmy"]],
  t: ["الميزان التجاري لكل محصول في المجموعة", "The trade balance per crop in the set"],
  s: ["الصادرات ناقص الواردات لكل محصول في آخر موسم.", "Exports minus imports per crop in the latest season."],
  ex: { what: ["بيحسب صادرات المجموعة ناقص وارداتها لكل محصول، عشان يشوف أي محصول المجموعة بتصدّره صافياً وأي محصول بتستورده.",
               "It computes the set's exports minus imports for each crop, to see which crops the set exports net and which it imports net."],
        ana: ["زي ميزان تجاري لبيت: بيبيع أكتر مما بيشتري، ولا العكس، وفي أنهي بند.",
              "Like a household's trade balance: does it sell more than it buys, or the reverse, and on which item."],
        why: ["الميزان ده بيوضح إن المجموعة مش سوق واحد. القمح والصويا بيتحركوا في اتجاه، والأرز في اتجاه تاني.",
              "This balance shows the set is not one market. Wheat and soybean move one way, rice the other."] },
  run: function () {
    var rows = [W, R, M, S].map(function (c) {
      var ex2 = agg("exports_nmy", c, YF), im = agg("imports_nmy", c, YF);
      return { c: c, ex: ex2, im: im, bal: ex2 - im };
    });
    var trs = rows.map(function (o) {
      return [esc(comname(o.c)), fmt(o.ex, 1), fmt(o.im, 1), sgn(o.bal, 1)];
    });
    return {
      html: tbl([t("المحصول", "Crop"), t("الصادرات", "Exports"), t("الواردات", "Imports"), t("الميزان", "Balance")], trs) +
        figs(rows.map(function (o) { return [comname(o.c), sgn(o.bal, 1), mtLabel(), season(o.c, YF)]; })),
      f: "balance(crop) = Σ exports(crop, " + YF + ") − Σ imports(crop, " + YF + ")",
      as: t("الجمع على كل الجهات، والاتحاد الأوروبي صف واحد. الميزان ده ميزان المجموعة مع نفسها ومع غيرها، مش ميزان كل دولة على حدة — التصدير من جهة والاستيراد لجهة تانية بيتشالوا في الجمع.",
            "Sums are over all entities, with the EU as one row. This is the set's balance with itself and with the rest of the world, not each country's balance — one entity's exports and another's imports cancel out in the sum."),
      cn: t("المجموعة بتصدّر الأرز صافياً (" + sgn(rows[1].bal, 1) + " مليون طن) وبتستورد القمح (" + sgn(rows[0].bal, 1) +
            ") والصويا (" + sgn(rows[3].bal, 1) + ") صافياً. يعني نفس مجموعة الدول فيها فايض في محصول وعجز في تلاتة، وده اللي بيخلي التجارة ممكنة.",
            "The set is a net rice exporter (" + sgn(rows[1].bal, 1) + " million tonnes) and a net importer of wheat (" + sgn(rows[0].bal, 1) +
            ") and soybean (" + sgn(rows[3].bal, 1) + "). The same group of countries has a surplus in one crop and a deficit in three, which is what makes the trade possible.")
    };
  }});

ana({ sec: "set", inds: [[W, "production"], [M, "production"], [R, "production"], [S, "production"]],
  t: ["نمو إنتاج المجموعة: من 2010 لآخر موسم", "Set production growth: 2010 to the latest season"],
  s: ["المعدل السنوي المركب لكل محصول، مرتباً.", "The compound annual rate per crop, ranked."],
  ex: { what: ["بيحسب نمو إنتاج المجموعة لكل محصول بين أول وآخر موسم، ويرتبهم.",
               "It computes the set's production growth for each crop between the first and last season and ranks them."],
        ana: ["زي ما تقارن سرعة نمو أربع زراعات في نفس المنطقة: الأسرع بيحدد شكل المنطقة بعد عشر سنين.",
              "Like comparing how fast four crops grow in the same region: the fastest shapes the region in ten years."],
        why: ["نمو الإنتاج بيفسر جزء من استقرار الأسعار. لما الإنتاج يكبر بنفس سرعة الاستهلاك، السعر بيهدى.",
              "Production growth explains part of price stability. When production grows as fast as consumption, prices calm down."] },
  run: function () {
    var rows = [W, R, M, S].map(function (c) {
      var a = agg("production", c, META.y0), b = agg("production", c, YF);
      var g = (a > 0 && b > 0) ? Math.pow(b / a, 1 / (YF - META.y0)) - 1 : null;
      return { c: c, a: a, b: b, g: g };
    }).filter(function (o) { return o.g !== null; });
    rows.sort(function (x, y) { return y.g - x.g; });
    var trs = rows.map(function (o, i) {
      return [String(i + 1), "<b>" + esc(comname(o.c)) + "</b>", fmt(o.a, 1), fmt(o.b, 1), sgn(o.g * 100, 2) + "%"];
    });
    return {
      html: tbl([t("الترتيب", "Rank"), t("المحصول", "Crop"), t("في " + META.y0, "In " + META.y0), t("في " + YF, "In " + YF), t("المعدل السنوي", "Annual rate")], trs),
      f: "CAGR(crop) = (Σ production(" + YF + ") ÷ Σ production(" + META.y0 + "))^(1/" + (YF - META.y0) + ") − 1",
      as: t("المجموع على نفس الجهات في الموسمين. لو جهة دخلت أو خرجت من القاعدة بين الموسمين، المجموع بيتأثر بده ومش بمحصول حقيقي — والمملكة المتحدة مثال على ده في القمح.",
            "The sums use the same entities in both seasons. If an entity entered or left the database between them, the total moves for that reason and not because of a real harvest — the United Kingdom is an example in wheat."),
      cn: t("أسرع إنتاج في النمو داخل المجموعة هو " + comname(rows[0].c) + " بـ" + (rows[0].g * 100).toFixed(2) + "% في السنة، وأبطأها " + comname(rows[rows.length - 1].c) +
            " بـ" + (rows[rows.length - 1].g * 100).toFixed(2) + "%. الفرق بين سرعة الإنتاج وسرعة الاستيراد هو اللي بيحدد الاتجاه بعد كده.",
            "The fastest-growing production in the set is " + comname(rows[0].c) + " at " + (rows[0].g * 100).toFixed(2) + "% a year and the slowest is " + comname(rows[rows.length - 1].c) +
            " at " + (rows[rows.length - 1].g * 100).toFixed(2) + "%. The gap between production growth and import growth is what sets the direction from here.")
    };
  }});

ana({ sec: "set", inds: [[M, "feed_use"], [M, "food_use"]],
  t: ["الذرة في المجموعة: علف ولا أكل", "Maize in the set: feed or food"],
  s: ["نصيب الأعلاف من الاستخدام المحلي للذرة، ومقارنته بالقمح.", "Feed's share of domestic maize use, compared with wheat."],
  ex: { what: ["بيحسب نصيب الأعلاف من الاستخدام المحلي للذرة في المجموعة، ويقارنه بنفس النصيب في القمح.",
               "It computes feed's share of domestic maize use in the set and compares it with the same share in wheat."],
        ana: ["زي ما تعرف إن المحصول ده معظمه بيروح للحيوانات مش للناس: ده بيغيّر معنى أي زيادة في سعره.",
              "Like knowing most of this crop goes to animals rather than people: that changes what a price rise means."],
        why: ["لو الذرة علف أساساً، فطلبها بيتبع اللحوم مش عدد السكان. ده يفسر ليه وارداتها بتكبر بسرعة في مصر.",
              "If maize is mainly feed, its demand follows meat rather than population. That explains why Egypt's imports grow so fast."] },
  run: function () {
    var mf = agg("feed_use", M, YF), md = agg("domestic_utilization", M, YF);
    var wf = agg("feed_use", W, YF), wd = agg("domestic_utilization", W, YF);
    return {
      html: figs([[t("أعلاف الذرة", "Maize feed"), pct(100 * mf / md), "", season(M, YF)],
                  [t("غذاء الذرة", "Maize food"), pct(100 * agg("food_use", M, YF) / md), "", season(M, YF)],
                  [t("أعلاف القمح", "Wheat feed"), pct(100 * wf / wd), "", season(W, YF)],
                  [t("أعلاف الذرة بالطن", "Maize feed in tonnes"), fmt(mf, 1), mtLabel(), season(M, YF)]]),
      f: "feed share = 100 × Σ feed_use ÷ Σ domestic_utilization (same crop, same season)\nmaize: 100 × " + fmt(mf, 1) + " ÷ " + fmt(md, 1) + " = " + (100 * mf / md).toFixed(1) + "%\nwheat: 100 × " + fmt(wf, 1) + " ÷ " + fmt(wd, 1) + " = " + (100 * wf / wd).toFixed(1) + "%",
      as: t("الاستخدام الغذائي والأعلاف والأخرى منشورين لكل جهة، والجمع على كل الجهات في القاعدة. المجموع بيساوي الاستخدام المحلي بالفحص على كل صف.",
            "Food, feed and other use are published per entity and summed over the set. The sum equals domestic use, as verified on every row."),
      cn: t("الذرة في المجموعة " + pct(100 * mf / md) + " منها علف و" + pct(100 * agg("food_use", M, YF) / md) + " غذاء، بينما القمح " +
            pct(100 * wf / wd) + " علف بس. الفرق ده بيوضح إن الذرة سوق أعلاف، والطلب عليها بيتبع اللحوم.",
            "In the set, " + pct(100 * mf / md) + " of maize goes to feed and " + pct(100 * agg("food_use", M, YF) / md) + " to food, while wheat is only " +
            pct(100 * wf / wd) + " feed. That difference shows maize is a feed market whose demand follows meat.")
    };
  }});

ana({ sec: "set", inds: [[R, "exports_nmy"]],
  t: ["الأرز: مين بيغذّي السوق", "Rice: who supplies the market"],
  s: ["أكبر خمسة مصدري أرز ونصيبهم من صادرات المجموعة.", "The five largest rice exporters and their share of the set's exports."],
  ex: { what: ["بيرتب الجهات بصادرات الأرز ويحسب تركيز أكبر خمسة.",
               "It ranks entities by rice exports and computes the top five's concentration."],
        ana: ["زي سوق واحد بيبيع فيه خمس تجار أغلب البضاعة: لو واحد منهم قفل، السعر بيتحرك.",
              "Like a market where five traders sell most of the goods: if one closes, the price moves."],
        why: ["سوق الأرز أقل سيولة من القمح، فالتركيز فيه بيخلي الصدمات أكبر أثراً.",
              "The rice market is thinner than wheat, so concentration there makes shocks hit harder."] },
  run: function () {
    var rows = rankAt("exports_nmy", R, 9999), tot = agg("exports_nmy", R, YF);
    var top5 = rows.slice(0, 5), sh = 0;
    top5.forEach(function (r) { sh += r.v; });
    var eg = null; rows.forEach(function (r) { if (r.e === EG) eg = r; });
    var trs = rows.slice(0, 7).map(function (r) {
      return [String(r.rank), "<b>" + esc(cname(r.e)) + "</b>", fmt(r.v, 2), String(r.y), pct(100 * r.v / agg("exports_nmy", R, r.y))];
    });
    return {
      html: figs([[t("صادرات المجموعة", "Set exports"), fmt(tot, 1), mtLabel(), season(R, YF)],
                  [t("الخمسة الكبار", "Top five"), pct(100 * sh / tot), "", t("من الصادرات", "of exports")],
                  [t("ترتيب مصر", "Egypt's rank"), eg ? String(eg.rank) : "—", "", eg ? fmt(eg.v, 2) + " " + mtLabel() : "—"],
                  [t("مصدّرين", "Exporters"), String(rows.length), "", t("من " + ENTS.length + " جهة", "of " + ENTS.length + " entities")]]) +
        tbl([t("الترتيب", "Rank"), t("الجهة", "Entity"), t("الصادرات", "Exports"), t("الموسم", "Season"), t("النصيب", "Share")], trs),
      f: "top-5 share = 100 × Σ exports(top 5) ÷ Σ exports(all entities) = 100 × " + fmt(sh, 2) + " ÷ " + fmt(tot, 2) + " = " + (100 * sh / tot).toFixed(1) + "%",
      as: t("الترتيب على آخر موسم لكل جهة، فممكن يكون فيه اختلاف سنة بين صف وصف. النسب محسوبة من مجموع نفس موسم الجهة.",
            "The ranking uses each entity's latest season, so rows can differ by a year. Shares are computed against that entity's own season total."),
      cn: t("أكبر خمسة مصدري أرز بيمثلوا " + pct(100 * sh / tot) + " من صادرات المجموعة، ومصر " + (eg ? "رقم " + eg.rank : "خارج الترتيب") +
            ". سوق الأرز أضيق من القمح، فالتركيز فيه معناه إن قرار تصدير في بلد واحد بيبان في السعر بسرعة.",
            "The five largest rice exporters hold " + pct(100 * sh / tot) + " of the set's exports, and Egypt " + (eg ? "ranks " + eg.rank : "is outside the ranking") +
            ". The rice market is narrower than wheat, so an export decision in one country shows in the price quickly.")
    };
  }});

ana({ sec: "set", inds: [[W, "production"], [W, "closing_stocks"]],
  t: ["العلاقة بين الإنتاج والمخزون في المجموعة", "The link between production and stocks in the set"],
  s: ["ارتباط سنوي بين إنتاج القمح ومخزونه الختامي في المجموعة.", "The year-to-year correlation of the set's wheat production and closing stocks."],
  ex: { what: ["بيحسب معامل ارتباط بين إنتاج المجموعة من القمح ومخزونها الختامي على كل المواسم.",
               "It computes a correlation between the set's wheat production and its closing stocks across all seasons."],
        ana: ["زي ما تلاحظ إن سنة الحصاد الكبير بيفضل فيها أكل في الدولاب: مش دايماً، لكن العلاقة موجودة.",
              "Like noticing that a big harvest year tends to leave food in the cupboard: not always, but the link is there."],
        why: ["لو العلاقة ضعيفة، معناه إن المخزون بيتحدد بالتجارة والسياسة أكتر من الحصاد — وده مهم لفهم استقرار السعر.",
              "If the link is weak, stocks are set by trade and policy more than by the harvest — which matters for understanding price stability."] },
  run: function () {
    var pairs = [];
    for (var y = META.y0; y <= YF; y++) {
      var p = agg("production", W, y), s = agg("closing_stocks", W, y);
      if (p !== null && s !== null) pairs.push([p, s]);
    }
    var r = pearson(pairs);
    return {
      html: figs([[t("الارتباط", "Correlation"), r === null ? "—" : r.toFixed(2), "", t("على " + pairs.length + " موسماً", "over " + pairs.length + " seasons")],
                  [t("إنتاج آخر موسم", "Production, latest"), fmt(agg("production", W, YF), 1), mtLabel(), season(W, YF)],
                  [t("مخزون آخر موسم", "Stocks, latest"), fmt(agg("closing_stocks", W, YF), 1), mtLabel(), season(W, YF)],
                  [t("نقطة التعادل", "Roughly"), "0.0", "", t("صفر = لا علاقة خطية", "zero = no linear link")]]),
      f: "r = Pearson correlation of (Σ production, Σ closing_stocks) over " + pairs.length + " seasons\nr = " + (r === null ? "—" : r.toFixed(3)),
      as: t("الارتباط خطي على مستويات سنوية، وبيتأثر بالاتجاه العام للفترة. ارتباط قوي أو ضعيف مش دليل سببية في أي اتجاه.",
            "The correlation is linear on annual levels and is affected by the overall trend of the period. A strong or weak correlation is not evidence of cause in either direction."),
      cn: t("الارتباط بين إنتاج القمح ومخزونه في المجموعة " + (r === null ? "غير محسوب" : r.toFixed(2)) + " على " + pairs.length +
            " موسماً. الرقم بيوصف الدرجة اللي بيتحركوا بيها مع بعض، ومابيقولش إن الإنتاج هو اللي بيحدد المخزون — التجارة والسياسة بيدخلوا في الحكاية.",
            "The correlation between the set's wheat production and its stocks is " + (r === null ? "not computed" : r.toFixed(2)) + " over " + pairs.length +
            " seasons. The number describes how far they move together; it does not say production determines stocks — trade and policy are in the story too.")
    };
  }});
