/* ============================================================================
   Section 10 — Concentration: how many hands the market passes through (80–87)
   Every index in this section is the Herfindahl-Hirschman index computed on
   published values, with the usual reading bands stated each time.
   ========================================================================== */
sec("concentration", "التركيز في السوق", "Market concentration");

ana({ sec: "concentration", inds: [["1", "imports_nmy"], ["1", "exports_nmy"]],
  t: ["مشتري القمح كتير، وبايعه قليل", "Many wheat buyers, few sellers"],
  s: ["تركيز جانب الشراء مقابل جانب البيع في القمح، آخر موسم نهائي.", "Concentration on the buying side against the selling side of wheat, last final season."],
  ex: { what: ["بيحسب مؤشر هيرفندال على واردات القمح لكل الدول، وعلى صادراتها، ويقارن الرقمين.",
               "It computes the Herfindahl index on every country's wheat imports and on its exports, and compares the two."],
        ana: ["زي سوق فيه مشترين كتير وبايعين قليلين: المشتري بياخد السعر، البايع بيحدده.",
              "Like a market with many buyers and few sellers: the buyer takes the price, the seller sets it."],
        why: ["ده اللي بيفسر ليه مصر — أكبر مشتري في المجموعة — مش بتقدر تحدد سعر شرائها، بينما خمس دول بتحدد سعر البيع.",
              "This explains why Egypt — the largest buyer in the set — cannot set its purchase price, while five countries set the selling price."] },
  run: function () {
    var y = YF;
    var im = across("imports_nmy", "1", y, true).map(function (x) { return x.v; });
    var exv = across("exports_nmy", "1", y, true).map(function (x) { return x.v; });
    var hi = hhi(im), he = hhi(exv);
    var ni = im.filter(function (v) { return v > 0.1; }).length, ne = exv.filter(function (v) { return v > 0.1; }).length;
    return {
      html: figs([[t("تركيز المشترين", "Buyer concentration"), fmt(hi, 0), "", hhiBand(hi)],
                  [t("تركيز البايعين", "Seller concentration"), fmt(he, 0), "", hhiBand(he)],
                  [t("دول بتشتري أكتر من 0.1", "Buyers above 0.1"), String(ni), "", t("مليون طن", "million tonnes")],
                  [t("دول بتبيع أكتر من 0.1", "Sellers above 0.1"), String(ne), "", t("مليون طن", "million tonnes")]]) +
        tbl([t("الجانب", "Side"), t("المؤشر", "Index"), t("القراءة", "Reading"), t("أكبر خمسة", "Top five")],
          [[t("الشراء", "Buying"), fmt(hi, 0), hhiBand(hi), pct(topShare(im, 5))],
           [t("البيع", "Selling"), fmt(he, 0), hhiBand(he), pct(topShare(exv, 5))]]),
      f: "HHI = Σ (v ÷ Σv)² × 10,000 over countries\nimports " + y + ": " + fmt(hi, 0) + "\nexports " + y + ": " + fmt(he, 0) + "\nratio sellers ÷ buyers = " + (he / hi).toFixed(2),
      as: t("المؤشر بيتحسب على الدول فقط، والاتحاد الأوروبي مستبعد. الحدود المتعارف عليها: 2,500+ مركّز جداً، 1,500–2,500 متوسط، أقل من 1,500 غير مركّز.",
            "The index covers countries only, with the European Union excluded. The usual bands: 2,500+ highly concentrated, 1,500–2,500 moderate, below 1,500 unconcentrated."),
      cn: t("جانب البيع في القمح أكثر تركيزاً من جانب الشراء (" + fmt(he, 0) + " مقابل " + fmt(hi, 0) + "، أي " + fmt(he / hi, 2) + " مرة). " + ni + " دولة بتشتري بكميات و" + ne +
            " دولة بتبيع بكميات، والخمسة الكبار بيمسكوا " + pct(topShare(exv, 5)) + " من الصادرات مقابل " + pct(topShare(im, 5)) + " من الواردات. مصر في الجانب المزدحم من السوق.",
            "The selling side of wheat is more concentrated than the buying side (" + fmt(he, 0) + " against " + fmt(hi, 0) + ", " + fmt(he / hi, 2) + " times). " + ni + " countries buy in volume and " + ne +
            " sell in volume, with the top five holding " + pct(topShare(exv, 5)) + " of exports against " + pct(topShare(im, 5)) + " of imports. Egypt is on the crowded side of the market.")
    };
  }});

ana({ sec: "concentration", inds: [["1", "exports_nmy"]],
  t: ["نصيب أكبر خمسة مصدّرين بينزل", "The top five sellers' share is falling"],
  s: ["نصيب أكبر خمس دول من صادرات قمح المجموعة، أول وآخر موسم.", "The top five countries' share of the set's wheat exports, first and latest season."],
  ex: { what: ["بيرتب الدول بصادرات القمح ويحسب نصيب أكبر خمسة من المجموع في أول موسم وآخر موسم.",
               "It ranks countries by wheat exports and computes the top five's share of the total in the first and the latest season."],
        ana: ["زي سوق كان بيتغذى من خمس تجار، ودخل تاجر سادس وسابع فبقى نصيب الخمسة أقل — حتى لو مبيعاتهم زادت.",
              "Like a market fed by five traders where a sixth and seventh arrived, so the top five's share falls even if their sales rose."],
        why: ["انخفاض التركيز معناه سوق أكثر مرونة في العرض، وده في صالح المشتري على المدى الطويل — بشرط إن الزيادة مستمرة مش موسم واحد.",
              "Falling concentration means a more flexible supply side, which favours the buyer over time — provided the change persists beyond one season."] },
  run: function () {
    function s5(y) { return topShare(across("exports_nmy", "1", y, true).map(function (x) { return x.v; }), 5); }
    var a = s5(META.y0), b = s5(YF), c = s5(META.y1);
    var list = across("exports_nmy", "1", YF, true).sort(function (x, z) { return z.v - x.v; });
    return {
      html: figs([[t("في " + META.y0, "In " + META.y0), pct(a), "", t("نصيب أكبر خمسة", "top five share")],
                  [t("في " + YF, "In " + YF), pct(b), "", t("نصيب أكبر خمسة", "top five share")],
                  [t("الفرق", "Change"), sgn(b - a, 1), t("نقطة مئوية", "percentage points"), META.y0 + "→" + YF],
                  [t("الموسم الجاري (مبدئي)", "Current season (provisional)"), pct(c), "", season("1", META.y1)]]) +
        tbl([t("الدولة", "Country"), t("الصادرات " + YF, "Exports " + YF), t("النصيب", "Share")],
          list.slice(0, 7).map(function (x) { return [esc(cname(x.e)), fmt(x.v, 1), pct(x.v / list.reduce(function (p, q) { return p + q.v; }, 0) * 100)]; })),
      f: "top5(y) = 100 × Σ five largest exports(y) ÷ Σ all exports(y)\n" + META.y0 + " = " + a.toFixed(1) + "%\n" + YF + " = " + b.toFixed(1) + "%",
      as: t("النصيب محسوب على الدول فقط. لو الزيادة في العدد جاية من دولة صغيرة صادراتها موسمية، التركيز ممكن يرجع تاني في الموسم اللي بعده — والموسم الجاري المبدئي عند " + pct(c) + ".",
            "The share covers countries only. If the widening comes from a small country with seasonal exports, concentration can return the next season — the current provisional season is at " + pct(c) + "."),
      cn: t("نصيب أكبر خمس دول من صادرات قمح المجموعة نزل من " + pct(a) + " لـ" + pct(b) + " بين " + season("1", META.y0) + " و" + season("1", YF) +
            ". السوق بيستوعب مصدّرين أكتر، وده بيقلل قدرة أي واحد منهم على تحديد السعر — لكنه لسه مركّز بمعايير المؤشر.",
            "The top five's share of the set's wheat exports fell from " + pct(a) + " to " + pct(b) + " between " + season("1", META.y0) + " and " + season("1", YF) +
            ". The market now holds more sellers, which limits any one seller's pricing power — but it is still concentrated by the index's standards.")
    };
  }});

ana({ sec: "concentration", inds: [["5", "imports_nmy"]],
  t: ["مشتري الذرة اتوزعوا أكتر", "Maize buyers have spread out"],
  s: ["تركيز واردات الذرة بين الدول، أول وآخر موسم نهائي.", "Concentration of maize imports across countries, first and last final season."],
  ex: { what: ["بيحسب مؤشر هيرفندال على واردات الذرة لكل الدول، ويقارن أول موسم بآخر موسم نهائي.",
               "It computes the Herfindahl index on each country's maize imports and compares the first and last final season."],
        ana: ["زي سوق كان بيشتري منه واحد كبير، وبقى بيشتري منه عشرة — الطلب بقى موزع، والسعر بيتحدد بمتوسط مش بقرار واحد.",
              "Like a market where one big buyer bought, then ten did: demand is now spread and the price is set by an average rather than one decision."],
        why: ["الذرة أهم بند أعلاف لمصر، وتوزع المشترين معناه إن مصر بقت واحدة من كتير، فمش بتقدر تعتمد على إن طلبها لوحده بيحرك السوق.",
              "Maize is Egypt's main feed line, and a spread of buyers means Egypt is now one of many, so it cannot assume its own demand moves the market."] },
  run: function () {
    function H(y) { return hhi(across("imports_nmy", "5", y, true).map(function (x) { return x.v; })); }
    var a = H(META.y0), b = H(YF);
    var rankE = rankOf("imports_nmy", "5", EG, YF, "desc");
    return {
      html: figs([[t("في " + META.y0, "In " + META.y0), fmt(a, 0), "", hhiBand(a)],
                  [t("في " + YF, "In " + YF), fmt(b, 0), "", hhiBand(b)],
                  [t("الفرق", "Change"), sgn(b - a, 0), "", t("نقطة", "points")],
                  [t("ترتيب مصر", "Egypt's rank"), rankE ? rankE.rank + " / " + CTC.length : "—", "", t("في واردات الذرة", "in maize imports")]]) +
        note(t("الذرة بتتاجر بكميات كبيرة بين دول كتير، فمؤشرها أقل تركيزاً من الصويا بفارق كبير — والصويا هي اللي بتتاجر في سوق أضيق.",
               "Maize trades in large volumes among many countries, so its index is far less concentrated than soybean's — and soybean is the one that trades in a narrower market.")),
      f: "HHI(imports, maize, y) = Σ (v ÷ Σv)² × 10,000\n" + META.y0 + " = " + fmt(a, 0) + "\n" + YF + " = " + fmt(b, 0),
      as: t("المؤشر بيتحسب على الدول فقط، وبيتعامل مع كل طن بنفس الوزن مهما كان حجم البلد. مش معيار رسمي لسوق الذرة.",
            "The index covers countries only and weights every tonne equally regardless of the country's size. It is not an official measure of the maize market."),
      cn: t("تركيز مشتري الذرة نزل من " + fmt(a, 0) + " لـ" + fmt(b, 0) + "، يعني السوق بقى موزع على دول أكتر. مصر في المركز " + (rankE ? rankE.rank : "—") +
            " من " + CTC.length + " دولة في آخر موسم نهائي — مشتري كبير، لكن مش المشتري الوحيد اللي بيحرك السوق.",
            "Concentration among maize buyers fell from " + fmt(a, 0) + " to " + fmt(b, 0) + ", so the market is now spread over more countries. Egypt ranks " + (rankE ? rankE.rank : "—") +
            " of " + CTC.length + " countries in the last final season — a large buyer, but not the only one moving the market.")
    };
  }});

ana({ sec: "concentration", inds: [["1", "production"], ["4", "production"], ["5", "production"], ["6", "production"]],
  t: ["تركيز الإنتاج: القمح الأقل، والصويا الأعلى", "Production concentration: wheat lowest, soybean highest"],
  s: ["مؤشر تركيز إنتاج كل محصول في آخر موسم نهائي، مرتباً.", "The production concentration index of each crop in the last final season, ranked."],
  ex: { what: ["بيحسب مؤشر هيرفندال لإنتاج كل محصول على حدة بين الدول، ويرتب المحاصيل من الأقل تركيزاً للأعلى.",
               "It computes the Herfindahl index of each crop's production across countries and ranks the crops from least to most concentrated."],
        ana: ["زي ما تقارن محصول بيتزرع في كل حتة بمحصول بيتزرع في كم مكان: التاني بيتأثر بصدمة في مكان واحد أكتر بكتير.",
              "Like comparing a crop grown everywhere with one grown in a few places: the second is far more exposed to a shock in one place."],
        why: ["المحصول اللي إنتاجه مركّز هو اللي سعره بيتقلب أكتر، وده بيحدد أي محصول من الأربعة أخطر على أي مستورد.",
              "The crop whose production is concentrated is the one whose price swings more, which decides which of the four is riskiest for any importer."] },
  run: function () {
    var rows = CMDS.map(function (c) {
      var H = hhi(across("production", c, YF, true).map(function (x) { return x.v; }));
      var top1 = across("production", c, YF, true).sort(function (a, b) { return b.v - a.v; })[0];
      var tot = across("production", c, YF, true).reduce(function (a, x) { return a + x.v; }, 0);
      return { c: c, H: H, top1: top1, share: 100 * top1.v / tot };
    }).sort(function (a, b) { return a.H - b.H; });
    return {
      html: figs([[t("الأقل تركيزاً", "Least concentrated"), fmt(rows[0].H, 0), "", esc(comname(rows[0].c)) + " · " + hhiBand(rows[0].H)],
                  [t("الأكثر تركيزاً", "Most concentrated"), fmt(rows[rows.length - 1].H, 0), "", esc(comname(rows[rows.length - 1].c)) + " · " + hhiBand(rows[rows.length - 1].H)],
                  [t("أكبر منتج للقمح", "Largest wheat grower"), esc(cname(rows.filter(function (r) { return r.c === "1"; })[0].top1.e)), "", pct(rows.filter(function (r) { return r.c === "1"; })[0].share)],
                  [t("أكبر منتج للصويا", "Largest soybean grower"), esc(cname(rows[rows.length - 1].top1.e)), "", pct(rows[rows.length - 1].share)]]) +
        tbl([t("المحصول", "Crop"), t("المؤشر", "Index"), t("القراءة", "Reading"), t("أكبر منتج", "Largest grower"), t("نصيبه", "Share")],
          rows.map(function (r) { return [esc(comname(r.c)), fmt(r.H, 0), hhiBand(r.H), esc(cname(r.top1.e)), pct(r.share)]; })),
      f: "HHI(production, c, " + YF + ") = Σ (v ÷ Σv)² × 10,000 over countries\n" +
        rows.map(function (r) { return COM[r.c].en + " = " + fmt(r.H, 0); }).join(", "),
      as: t("المؤشر على الدول فقط في آخر موسم نهائي. لو محصول بيتزرع في ولايات مختلفة داخل نفس الدولة، التركيز الحقيقي أعلى من الرقم ده، لأن البيانات مش فيها تفصيل داخلي.",
            "The index covers countries only, in the last final season. If a crop is grown in different regions within one country, real concentration is higher than this figure, because the data has no sub-national detail."),
      cn: t("إنتاج القمح هو الأقل تركيزاً بين الأربعة (" + fmt(rows[0].H, 0) + ")، وإنتاج الصويا هو الأعلى (" + fmt(rows[rows.length - 1].H, 0) +
            "). يعني صدمة حصاد في مكان واحد بتأثر على الصويا أكتر بكتير من القمح — وده مهم لمصر لأن الصويا هي أسرع بنودها نمواً.",
            "Wheat production is the least concentrated of the four (" + fmt(rows[0].H, 0) + ") and soybean the most (" + fmt(rows[rows.length - 1].H, 0) +
            "). A harvest shock in one place hits soybean far harder than wheat — which matters for Egypt, since soybean is its fastest-growing import line.")
    };
  }});

ana({ sec: "concentration", inds: [["6", "imports_nmy"], ["6", "production"]],
  t: ["المحصول اللي مصر بتعتمد عليه أكتر هو الأكثر تركيزاً", "The crop Egypt depends on most is the most concentrated"],
  s: ["تركيز واردات الصويا مقابل تركيز إنتاجها، ومكان مصر في السوق ده.", "Concentration of soybean imports against soybean production, and Egypt's place in that market."],
  ex: { what: ["بيحسب تركيز واردات الصويا بين الدول وتركيز إنتاجها، ويقارن الرقمين، ويطلع ترتيب مصر كمشتري.",
               "It computes the concentration of soybean imports and of soybean production across countries, compares the two and finds Egypt's rank as a buyer."],
        ana: ["زي حاجة بتشتريها من سوق فيه تجار قليلين ومزارعين أقل: الاختيار ضيق، والسعر بيتحدد في مكان واحد.",
              "Like buying something in a market with few traders and even fewer growers: choice is narrow and the price is set in one place."],
        why: ["الصويا أسرع بند نمواً في الواردات المصرية، وتركيز سوقها معناه إن النمو ده بيتم في سوق أقل مرونة من القمح.",
              "Soybean is Egypt's fastest-growing import line, and the concentration of its market means that growth happens in a market less flexible than wheat."] },
  run: function () {
    var Himp = hhi(across("imports_nmy", "6", YF, true).map(function (x) { return x.v; }));
    var Hprod = hhi(across("production", "6", YF, true).map(function (x) { return x.v; }));
    var r = rankOf("imports_nmy", "6", EG, YF, "desc");
    var Hw = hhi(across("imports_nmy", "1", YF, true).map(function (x) { return x.v; }));
    return {
      html: figs([[t("تركيز واردات الصويا", "Soybean import HHI"), fmt(Himp, 0), "", hhiBand(Himp)],
                  [t("تركيز إنتاج الصويا", "Soybean production HHI"), fmt(Hprod, 0), "", hhiBand(Hprod)],
                  [t("تركيز واردات القمح", "Wheat import HHI"), fmt(Hw, 0), "", hhiBand(Hw)],
                  [t("ترتيب مصر", "Egypt's rank"), r ? r.rank + " / " + CTC.length : "—", "", t("في واردات الصويا", "in soybean imports")]]) +
        note(t("واردات الصويا أكثر تركيزاً من واردات القمح بحوالي " + fmt(Himp / Hw, 1) + " مرة. يعني نفس المستورد اللي بيشتري في سوق مفتوح للقمح، بيشتري في سوق مضغوط للصويا.",
               "Soybean imports are about " + fmt(Himp / Hw, 1) + " times more concentrated than wheat imports. The same importer that buys in an open market for wheat buys in a tight market for soybean.")),
      f: "HHI = Σ (v ÷ Σv)² × 10,000 over countries\nsoybean imports " + YF + " = " + fmt(Himp, 0) + "\nsoybean production " + YF + " = " + fmt(Hprod, 0) + "\nwheat imports " + YF + " = " + fmt(Hw, 0),
      as: t("المؤشرات على الدول فقط، والاتحاد الأوروبي مستبعد. الصويا بتتعصر لزيت وكسب، فالسوق الفعلي أضيق من عدد الدول اللي بتستورد، لأن التجارة بتتم عبر شركات قليلة — والبيانات مش فيها شركات.",
            "The indices cover countries only, with the European Union excluded. Soybean is crushed for oil and meal, so the real market is narrower than the number of importing countries, because trade runs through few companies — and the data carries no companies."),
      cn: t("واردات الصويا هي الأكثر تركيزاً بين المحاصيل الأربعة (" + fmt(Himp, 0) + ")، وإنتاجها كمان مركّز (" + fmt(Hprod, 0) + "). مصر " + (r ? r.rank : "—") +
            " في السوق ده من " + CTC.length + " دولة، فبتشتري من سوق ضيق وهي مش أكبر مشتري فيه. ده بيخلي الصويا أكثر بند تعرضاً لتقلب السعر.",
            "Soybean imports are the most concentrated of the four crops (" + fmt(Himp, 0) + ") and its production is concentrated too (" + fmt(Hprod, 0) + "). Egypt ranks " + (r ? r.rank : "—") +
            " in that market of " + CTC.length + " countries, buying from a narrow market without being its largest buyer. That makes soybean the most price-exposed line.")
    };
  }});

ana({ sec: "concentration", inds: [["1", "imports_nmy"], ["4", "imports_nmy"], ["5", "imports_nmy"], ["6", "imports_nmy"]],
  t: ["مصر أكبر مشتري قمح في المجموعة", "Egypt is the largest wheat buyer in the set"],
  s: ["ترتيب مصر في واردات كل محصول من الأربعة، آخر موسم نهائي.", "Egypt's rank in each of the four crops' imports, last final season."],
  ex: { what: ["بيرتب الدول بواردات كل محصول في آخر موسم نهائي، ويطلع ترتيب مصر في الأربعة، وعدد الدول في كل ترتيب.",
               "It ranks countries by each crop's imports in the last final season and reports Egypt's rank in all four, with the number of countries ranked."],
        ana: ["زي ما تعرف ترتيبك في طابور: أول واحد في طابور القمح، ورابع في طابور الصويا — نفس البلد، مكان مختلف في كل صف.",
              "Like knowing your place in a queue: first in the wheat queue, fourth in the soybean queue — the same country, a different place in each line."],
        why: ["الترتيب الأول معناه مسؤولية ووزن تفاوضي، والترتيب المتوسط معناه قدرة أقل على التأثير. الفرق بين الاتنين بيحدد أين تستحق السياسة التركيز.",
              "First place means weight and negotiating leverage; a middle rank means less influence. The gap between them shows where policy deserves focus."] },
  run: function () {
    var rows = CMDS.map(function (c) {
      var r = rankOf("imports_nmy", c, EG, YF, "desc");
      var list = rankAt("imports_nmy", c, YF, "desc");
      return { c: c, rank: r ? r.rank : null, v: r ? r.v : null, n: list.length, first: list[0] };
    });
    var best = rows.filter(function (r) { return r.rank === 1; })[0];
    return {
      html: figs([[t("ترتيب القمح", "Wheat rank"), rows[0].rank + " / " + rows[0].n, "", season("1", YF)],
                  [t("ترتيب الذرة", "Maize rank"), rows[2].rank + " / " + rows[2].n, "", season("5", YF)],
                  [t("ترتيب الصويا", "Soybean rank"), rows[3].rank + " / " + rows[3].n, "", season("6", YF)],
                  [t("ترتيب الأرز", "Rice rank"), rows[1].rank + " / " + rows[1].n, "", season("4", YF)]]) +
        tbl([t("المحصول", "Crop"), t("واردات مصر", "Egypt's imports"), t("الترتيب", "Rank"), t("عدد الدول", "Countries"), t("الأول في القائمة", "First in the list")],
          rows.map(function (r) { return [esc(comname(r.c)), fmt(r.v, 2), String(r.rank), String(r.n), esc(cname(r.first.e)) + " · " + fmt(r.first.v, 1)]; })),
      f: "rank = position of Egypt in countries sorted by imports(c, " + YF + ") descending\n" +
        rows.map(function (r) { return COM[r.c].en + ": " + fmt(r.v, 2) + " Mt → rank " + r.rank + " of " + r.n; }).join("\n"),
      as: t("الترتيب في آخر موسم نهائي على الدول فقط (الاتحاد الأوروبي مستبعد لأنه تجميع). الترتيب ممكن يتغير موسم بموسم، وموسم واحد مش اتجاه.",
            "The ranking uses the last final season over countries only (the European Union is excluded as an aggregate). A rank can change season to season, and one season is not a trend."),
      cn: t("مصر أول مشتري قمح في المجموعة بـ" + fmt(rows[0].v, 2) + " مليون طن في " + season("1", YF) + "، وخامس مشتري ذرة، ورابع مشتري صويا، وسادس عشر في الأرز. " +
            "الترتيب الأول في القمح مش ميزة: معناه إن أي تغيير في قرار الشراء المصري بيتحس في السوق، والعكس صحيح.",
            "Egypt is the largest wheat buyer in the set at " + fmt(rows[0].v, 2) + " million tonnes in " + season("1", YF) + ", fifth in maize, fourth in soybean and sixteenth in rice. " +
            "First place in wheat is not an advantage: it means any change in Egypt's buying is felt in the market, and the reverse is also true.")
    };
  }});

ana({ sec: "concentration", inds: [["1", "production"]],
  t: ["عدد الدول اللي بترفع بياناتها", "How many countries report"],
  s: ["عدد الجهات اللي عندها رقم إنتاج في أول وآخر موسم نهائي، لكل محصول.", "The number of entities with a production figure at the first and last final season, per crop."],
  ex: { what: ["بيعدّ الجهات اللي عندها رقم إنتاج منشور لكل محصول في موسمين مختلفين، ويقارن العدد.",
               "It counts the entities with a published production figure for each crop in two seasons and compares the counts."],
        ana: ["زي ما تلاحظ إن عدد المحلات اللي بتبيع في السوق زاد: نفس السوق، لكن العدد اللي بيتقاس عليه اتغير، فأي مجموع لازم يتقرأ بحذر.",
              "Like noticing more shops now sell in the market: same market, but the base changed, so any total must be read with care."],
        why: ["لما عدد الجهات يتغير، مجموع المجموعة بيتغير حتى لو كل دولة على حدة ماغيرتش رقمها. أي مقارنة بين موسمين لازم تعرف ده.",
              "When the number of reporting entities changes, the set total changes even if no country's own figure moved. Any comparison across seasons needs to know this."] },
  run: function () {
    var rows = CMDS.map(function (c) {
      var a = across("production", c, META.y0, false).length, b = across("production", c, YF, false).length;
      return { c: c, a: a, b: b };
    });
    var diff = rows.filter(function (r) { return r.b !== r.a; });
    return {
      html: figs([[t("جهات في " + META.y0, "Entities in " + META.y0), String(rows[0].a), "", t("قمح", "wheat")],
                  [t("جهات في " + YF, "Entities in " + YF), String(rows[0].b), "", t("قمح", "wheat")],
                  [t("محاصيل اتغير عددها", "Crops whose count changed"), String(diff.length) + " / " + rows.length, "", t("بين الموسمين", "between the two seasons")],
                  [t("إجمالي الجهات", "Entities in the file"), String(ENTS.length), "", t("منها تجميع واحد", "one of them an aggregate")]]) +
        tbl([t("المحصول", "Crop"), t("في " + META.y0, "In " + META.y0), t("في " + YF, "In " + YF), t("الفرق", "Change")],
          rows.map(function (r) { return [esc(comname(r.c)), String(r.a), String(r.b), sgn(r.b - r.a, 0)]; })),
      f: "count of entities with a non-null production value per crop and season\n" +
        rows.map(function (r) { return COM[r.c].en + ": " + r.a + " → " + r.b; }).join(", "),
      as: t("العدد مش عدد دول العالم: القاعدة فيها 24 جهة بس، منها الاتحاد الأوروبي تجميع. زيادة جهة واحدة بتغير المجموع بنسبة محسوسة.",
            "The count is not the number of countries in the world: the file holds 24 entities, one of them the European Union as an aggregate. One extra entity changes the total noticeably."),
      cn: t("عدد الجهات اللي بترفع أرقام الإنتاج " + (diff.length ? "اتغير في " + diff.length + " محصول" : "فضل زي ما هو في الأربعة") + " بين " + season("1", META.y0) + " و" + season("1", YF) +
            ". المجموعة بتتوسع، فأي مجموع بيتقارن بين موسمين لازم ياخد في حسابه إن القاعدة نفسها اتغيرت.",
            "The number of entities reporting production " + (diff.length ? "changed for " + diff.length + " crops" : "stayed the same for all four") + " between " + season("1", META.y0) + " and " + season("1", YF) +
            ". The set widens, so any total compared across seasons must allow for the base itself changing.")
    };
  }});

ana({ sec: "concentration", inds: [["1", "imports_nmy"], ["1", "production"]],
  t: ["وزن مصر: 1% من الإنتاج و13% من الشراء", "Egypt's weight: 1% of production, 13% of buying"],
  s: ["نسبة نصيب مصر من الإنتاج لنصيبها من الواردات في القمح، آخر موسم نهائي.", "The ratio of Egypt's production share to its import share in wheat, last final season."],
  ex: { what: ["بيقسم نصيب مصر من واردات قمح المجموعة على نصيبها من إنتاجها، ويطلع مضاعف الوزن.",
               "It divides Egypt's share of the set's wheat imports by its share of the set's production to get a weight multiplier."],
        ana: ["زي واحد بيزرع شجرة صغيرة بس بيشتري نص سوق الفاكهة: وزنه في الشراء أكبر بكتير من وزنه في الزرع.",
              "Like someone growing one small tree but buying half the fruit market: their weight as a buyer far exceeds their weight as a grower."],
        why: ["المضاعف ده هو اللي بيفسر إن مصر بتتكلم في السوق بصوت أكبر من حجم إنتاجها، وفي نفس الوقت بتتعرض لسعر بتحدده دول بتنتج أكتر منها.",
              "This multiplier explains why Egypt speaks in the market with a voice larger than its production, while paying a price set by countries that grow more than it does."] },
  run: function () {
    var ps = 100 * val("production", "1", EG, YF) / agg("production", "1", YF);
    var is = 100 * val("imports_nmy", "1", EG, YF) / agg("imports_nmy", "1", YF);
    return {
      html: figs([[t("نصيب الإنتاج", "Production share"), pct(ps), "", season("1", YF)],
                  [t("نصيب الواردات", "Import share"), pct(is), "", season("1", YF)],
                  [t("المضاعف", "Multiplier"), fmt(is / ps, 1) + "×", "", t("شراء ÷ إنتاج", "buying ÷ growing")],
                  [t("الفرق", "Gap"), sgn(is - ps, 1), t("نقطة مئوية", "percentage points"), t("واردات − إنتاج", "imports − production")]]) +
        note(t("المضاعف " + fmt(is / ps, 1) + " معناه إن وزن مصر في جانب الشراء أكبر من وزنها في جانب الزرع بحوالي " + fmt(is / ps, 1) + " مرات. ده رقم نسبي جوه المجموعة، مش في التجارة العالمية."),
               "A multiplier of " + fmt(is / ps, 1) + " means Egypt's weight on the buying side is about " + fmt(is / ps, 1) + " times its weight on the growing side. The figure is relative inside the set, not in world trade."),
      f: "multiplier = (Egypt imports ÷ Σ imports) ÷ (Egypt production ÷ Σ production)\n= (" + fmt(val("imports_nmy", "1", EG, YF), 2) + " ÷ " + fmt(agg("imports_nmy", "1", YF), 1) + ") ÷ (" + fmt(val("production", "1", EG, YF), 2) + " ÷ " + fmt(agg("production", "1", YF), 1) + ") = " + (is / ps).toFixed(2),
      as: t("النسبتين بيتقاسموا على نفس المجموعة في نفس الموسم. لو المجموعة اتوسعت أو اتقلصت، المضاعف بيتغير حتى لو مصر ماغيرتش حاجة.",
            "Both shares use the same set in the same season. If the set widens or narrows, the multiplier moves even if nothing in Egypt changed."),
      cn: t("مصر بتنتج " + pct(ps) + " من قمح المجموعة وبتشتري " + pct(is) + " من وارداتها، أي وزنها في الشراء " + fmt(is / ps, 1) +
            " أضعاف وزنها في الزرع. ده اللي بيخليها طرفاً أساسياً في السوق دون إن تكون طرفاً في تحديد المعروض.",
            "Egypt grows " + pct(ps) + " of the set's wheat and buys " + pct(is) + " of its imports, so its weight as a buyer is " + fmt(is / ps, 1) +
            " times its weight as a grower. That makes it a central party in the market without being a party to setting supply.")
    };
  }});

ana({ sec: "concentration", inds: [["1", "imports_nmy"], ["1", "exports_nmy"]],
  t: ["تركيز جانب الشراء نزل، وجانب البيع نزل كمان", "Buying and selling have both become less concentrated"],
  s: ["مسار مؤشر التركيز لجانبي القمح على كل المواسم النهائية.", "The path of the concentration index for both sides of wheat across all final seasons."],
  ex: { what: ["بيحسب مؤشر تركيز الواردات ومؤشر تركيز الصادرات لكل موسم نهائي، ويعرض المسارين.",
               "It computes the import-concentration index and the export-concentration index for every final season and shows both paths."],
        ana: ["زي ما ترسم خطين على ورقة: واحد لعدد المشترين وتوزيعهم، والتاني للبايعين — المهم إنهم بيتحركوا في نفس الاتجاه ولا لأ.",
              "Like drawing two lines: one for buyers and their spread, one for sellers — what matters is whether they move in the same direction."],
        why: ["لو الجانبين بيتوزعوا، السوق بيمشي ناحية مزاد أوسع. لو جانب البيع بس هو اللي بيتوزع، المشتري بيكسب مرونة والبايع بيخسر قوة سعر.",
              "If both sides spread out, the market moves toward a wider auction. If only selling spreads, buyers gain flexibility and sellers lose pricing power."] },
  run: function () {
    var imp = [], exp = [];
    for (var y = META.y0; y <= YF; y++) {
      imp.push([y, hhi(across("imports_nmy", "1", y, true).map(function (x) { return x.v; }))]);
      exp.push([y, hhi(across("exports_nmy", "1", y, true).map(function (x) { return x.v; }))]);
    }
    var i0 = imp[0][1], i1 = imp[imp.length - 1][1], e0 = exp[0][1], e1 = exp[exp.length - 1][1];
    return {
      html: figs([[t("شراء " + META.y0, "Buying " + META.y0), fmt(i0, 0), "", hhiBand(i0)],
                  [t("شراء " + YF, "Buying " + YF), fmt(i1, 0), "", hhiBand(i1)],
                  [t("بيع " + META.y0, "Selling " + META.y0), fmt(e0, 0), "", hhiBand(e0)],
                  [t("بيع " + YF, "Selling " + YF), fmt(e1, 0), "", hhiBand(e1)]]) +
        legend([{ label: t("الشراء", "Buying"), color: COLORS[0], pts: imp }, { label: t("البيع", "Selling"), color: COLORS[2], pts: exp }]) +
        svgLine([{ label: t("الشراء", "Buying"), color: COLORS[0], pts: imp }, { label: t("البيع", "Selling"), color: COLORS[2], pts: exp }],
          { y0: META.y0, y1: YF, dec: 0, aria: t("تركيز الشراء والبيع", "Buying and selling concentration") }) +
        cap(t("الخطان مؤشر هيرفندال محسوب من أرقام منشورة، موسم بموسم. المحور الرأسي مش من الصفر عشان الفرق بين الخطين يبان، والفرق نفسه هو المقصود.",
              "Both lines are the Herfindahl index computed from published numbers, season by season. The vertical axis does not start at zero so the gap between the lines is visible, and that gap is the point.")),
      f: "HHI_imports(y) and HHI_exports(y) over countries, " + META.y0 + "…" + YF + "\nimports: " + fmt(i0, 0) + " → " + fmt(i1, 0) + "\nexports: " + fmt(e0, 0) + " → " + fmt(e1, 0),
      as: t("المؤشر بيتحسب على الدول فقط في كل موسم، والاتحاد الأوروبي مستبعد. المسار كله على المواسم النهائية، والموسمان المبدئيان مش داخلين.",
            "The index covers countries only in every season, with the European Union excluded. The path uses final seasons only; the two provisional seasons are not included."),
      cn: t("جانب الشراء نزل تركيزه من " + fmt(i0, 0) + " لـ" + fmt(i1, 0) + "، وجانب البيع من " + fmt(e0, 0) + " لـ" + fmt(e1, 0) +
            ". الاتنين بيتوزعوا، لكن جانب البيع لسه أعلى تركيزاً في كل موسم تقريباً — يعني المشتري بقى عنده اختيارات أكتر، لكنه لسه بيشتري من سوق مشتت مش من سوق مفتوح.",
            "Buying concentration fell from " + fmt(i0, 0) + " to " + fmt(i1, 0) + " and selling from " + fmt(e0, 0) + " to " + fmt(e1, 0) +
            ". Both are spreading, but selling stays more concentrated in almost every season: the buyer has more choices yet still buys from a dispersed rather than an open market.")
    };
  }});

ana({ sec: "concentration", inds: [["1", "closing_stocks"], ["5", "closing_stocks"], ["6", "closing_stocks"], ["4", "closing_stocks"]],
  t: ["تركيز المخزون لكل محصول: أي واحد بيتحكم فيه قليل", "Stock concentration per crop: which one is held by few"],
  s: ["مؤشر تركيز المخزون الختامي للمحاصيل الأربعة، آخر موسم نهائي.", "The concentration index of closing stocks for the four crops, last final season."],
  ex: { what: ["بيحسب مؤشر هيرفندال على المخزون الختامي لكل محصول بين الدول، ويرتب المحاصيل.",
               "It computes the Herfindahl index of each crop's closing stock across countries and ranks the crops."],
        ana: ["زي ما تشوف مين شايل مخزون كل نوع: محصول مخزونه في إيدين، سعره بيتحرك بقرارهم، ومحصول مخزونه موزع، سعره بيتحرك بالسوق.",
              "Like seeing who holds each product's stock: a crop stored by two hands moves on their decision, one stored widely moves on the market."],
        why: ["المخزون هو أداة الاستجابة لأي صدمة. لو مخزون محصول مركّز، فالقدرة على الاستجابة للصدمة أقل حتى لو الرقم الكلي كبير.",
              "Stock is the tool for answering a shock. If a crop's stock is concentrated, the ability to answer a shock is smaller even when the total is large."] },
  run: function () {
    var rows = CMDS.map(function (c) {
      return { c: c, H: hhi(across("closing_stocks", c, YF, true).map(function (x) { return x.v; })) };
    }).sort(function (a, b) { return a.H - b.H; });
    var lo = rows[0], hi = rows[rows.length - 1];
    return {
      html: figs([[t("الأقل تركيزاً", "Least concentrated"), esc(comname(lo.c)), "", fmt(lo.H, 0) + " · " + hhiBand(lo.H)],
                  [t("الأكثر تركيزاً", "Most concentrated"), esc(comname(hi.c)), "", fmt(hi.H, 0) + " · " + hhiBand(hi.H)],
                  [t("القمح", "Wheat"), fmt(rows.filter(function (r) { return r.c === "1"; })[0].H, 0), "", hhiBand(rows.filter(function (r) { return r.c === "1"; })[0].H)],
                  [t("الموسم", "Season"), String(YF), "", t("آخر موسم نهائي", "last final season")]]) +
        tbl([t("المحصول", "Crop"), t("المؤشر", "Index"), t("القراءة", "Reading"), t("أكبر خمسة", "Top five")],
          rows.map(function (r) {
            var vals = across("closing_stocks", r.c, YF, true).map(function (x) { return x.v; });
            return [esc(comname(r.c)), fmt(r.H, 0), hhiBand(r.H), pct(topShare(vals, 5))];
          })),
      f: "HHI(stocks, c, " + YF + ") = Σ (v ÷ Σv)² × 10,000 over countries\n" +
        rows.map(function (r) { return COM[r.c].en + " = " + fmt(r.H, 0); }).join(", "),
      as: t("المؤشر على الدول فقط، والاتحاد الأوروبي مستبعد. المخزون المنشور هو اللي اتستخدم بلا تعديل، مع إن بعض الصفوف مخزونها مش مطابق للميزان (مسمّاة في قسم الجودة).",
            "The index covers countries only, with the European Union excluded. The published stock is used unchanged, even though some rows' stock does not match their balance (named in the quality section)."),
      cn: t("مخزون " + comname(hi.c) + " هو الأكثر تركيزاً بين الأربعة (" + fmt(hi.H, 0) + ")، ومخزون " + comname(lo.c) + " هو الأقل (" + fmt(lo.H, 0) +
            "). يعني أي صدمة في سوق " + comname(hi.c) + " بتتقابل بمخزون في إيدين قليلين، والاستجابة أبطأ من اللي الأرقام الكلية بتوحي بيه.",
            "Stock of " + comname(hi.c) + " is the most concentrated of the four (" + fmt(hi.H, 0) + ") and " + comname(lo.c) + " the least (" + fmt(lo.H, 0) +
            "). A shock in the " + comname(hi.c) + " market meets a stock held by few hands, so the response is slower than the aggregate figures suggest.")
    };
  }});
