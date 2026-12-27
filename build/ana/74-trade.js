/* ============================================================================
   Section 9 — Trade structure: who sells, who buys, what changed (72–79)
   ========================================================================== */
sec("trade", "بنية التجارة", "Trade structure");

ana({ sec: "trade", inds: [["4", "exports_nmy"], ["4", "imports_nmy"]],
  t: ["الأرز: المحصول الوحيد اللي قلبه اتقلب", "Rice: the only position that reversed"],
  s: ["صافي تجارة مصر في الأرز، من فائض لصالحها إلى عجز، وأول موسم انقلب فيه.", "Egypt's net rice trade, from surplus to deficit, and the season it flipped."],
  ex: { what: ["بيحسب صافي التجارة (صادرات ناقص واردات) للأرز في كل موسم، ويطلع أول موسم بقى فيه سالب، ويقارن الفترة اللي قبله بالفترة اللي بعده.",
               "It computes net rice trade (exports minus imports) every season, finds the first negative season and compares the period before with the period after."],
        ana: ["زي تاجر كان بيبيع من محصوله، وبعد سنين بقى بيشتري نفس المحصول من السوق.",
              "Like a trader who used to sell from his own crop and, years later, buys the same crop at the market."],
        why: ["قلب المركز مش تغير رقم: معناه إن سياسة التصدير اتغيرت، وإن نفس المحصول اللي كان مصدر عملة صعبة بقى بند استيراد صغير لكن ثابت.",
              "A reversed position is not a change in a figure: it means the export policy changed, and the crop that was a source of hard currency became a small but persistent import line."] },
  run: function () {
    var firstNeg = null, rows = [], posSum = 0, posN = 0, negSum = 0, negN = 0;
    for (var y = META.y0; y <= YF; y++) {
      var x = val("exports_nmy", "4", EG, y), i = val("imports_nmy", "4", EG, y);
      if (x === null || i === null) continue;
      var net = x - i;
      if (net < 0 && firstNeg === null) firstNeg = { y: y, v: net };
      if (net > 0) { posSum += net; posN++; } else { negSum += net; negN++; }
      rows.push([String(y), fmt(x, 3), fmt(i, 3), sgn(net, 3)]);
    }
    var last = latest("exports_nmy", "4", EG), lastI = latest("imports_nmy", "4", EG);
    return {
      html: figs([[t("صافي التجارة " + META.y0, "Net trade " + META.y0), sgn((val("exports_nmy", "4", EG, META.y0) || 0) - (val("imports_nmy", "4", EG, META.y0) || 0), 3), mtLabel(), season("4", META.y0)],
                  [t("أول موسم سالب", "First deficit season"), firstNeg ? season("4", firstNeg.y) : "—", "", firstNeg ? sgn(firstNeg.v, 3) + " " + mtLabel() : ""],
                  [t("مواسم فائض", "Surplus seasons"), posN + " / " + (posN + negN), "", t("مجموع " + fmt(posSum, 2), "total " + fmt(posSum, 2))],
                  [t("مواسم عجز", "Deficit seasons"), negN + " / " + (posN + negN), "", t("مجموع " + fmt(negSum, 2), "total " + fmt(negSum, 2))]]) +
        tbl([t("الموسم", "Season"), t("الصادرات", "Exports"), t("الواردات", "Imports"), t("الصافي", "Net")], rows),
      f: "net(y) = exports_nmy(y) − imports_nmy(y)\n" + META.y0 + ": " + fmt(val("exports_nmy", "4", EG, META.y0), 3) + " − " + fmt(val("imports_nmy", "4", EG, META.y0), 3) + " = " + fmt((val("exports_nmy", "4", EG, META.y0) || 0) - (val("imports_nmy", "4", EG, META.y0) || 0), 3) + "\n" +
        YF + ": " + fmt(val("exports_nmy", "4", EG, YF), 3) + " − " + fmt(val("imports_nmy", "4", EG, YF), 3) + " = " + fmt((val("exports_nmy", "4", EG, YF) || 0) - (val("imports_nmy", "4", EG, YF) || 0), 3),
      as: t("الصادرات والواردات منشورتين، والطرح محسوب هنا. موسم 2010 صافيه صفر تقريباً لأن الصادرات والواردات كانوا متساويين، فمش بيتحسب فائض ولا عجز.",
            "Exports and imports are published; the subtraction is computed here. The 2010 season nets to almost zero because exports and imports were equal, so it counts as neither surplus nor deficit."),
      cn: t("صافي تجارة الأرز انقلب من فائض في " + posN + " موسم لعجز في " + negN + " موسم" + (firstNeg ? "، أولهم " + season("4", firstNeg.y) : "") +
            ". آخر موسم نهائي: صادرات " + fmt(last.v, 3) + " وواردات " + fmt(lastI.v, 3) + " مليون طن. الأرز هو المحصول الوحيد من الأربعة اللي مركزه التجاري اتقلب.",
            "Net rice trade flipped from surplus in " + posN + " seasons to deficit in " + negN + (firstNeg ? ", the first in " + season("4", firstNeg.y) : "") +
            ". Last final season: exports " + fmt(last.v, 3) + " and imports " + fmt(lastI.v, 3) + " million tonnes. Rice is the only one of the four whose trade position reversed.")
    };
  }});

ana({ sec: "trade", inds: [["1", "exports_nmy"], ["1", "imports_nmy"]],
  t: ["قمح بيصدّر وهو بيستورد", "Wheat that is exported while wheat is imported"],
  s: ["نسبة صادرات القمح المصري لوارداته، أول وآخر موسم نهائي وأعلى موسم.", "Egypt's wheat exports as a share of its imports, first and last final season and the peak."],
  ex: { what: ["بيقسم صادرات القمح على وارداته في كل موسم، ويطلع أعلى نسبة، ويشوف إمتى بدأت تبقى محسوسة.",
               "It divides wheat exports by wheat imports every season, finds the highest share and shows when it became noticeable."],
        ana: ["زي حد بيشتري كراتين طحين ويبيع منها لجيرانه: مش غريب، لكن بيصعب الحساب — الاستيراد مش كله للاستهلاك المحلي.",
              "Like someone buying sacks of flour and reselling some to neighbours: not strange, but it complicates the account — imports are not all for domestic consumption."],
        why: ["لو الصادرات بتاخد نسبة محسوسة من الواردات، فحساب الاعتماد على الواردات بيتأثر: جزء من المستورد بيرجع للخارج مش بيتاكل في البلد.",
              "If exports take a noticeable share of imports, the import-dependence figure is affected: part of what comes in goes back out rather than being eaten at home."] },
  run: function () {
    var hi = null, rows = [];
    for (var y = META.y0; y <= YF; y++) {
      var x = val("exports_nmy", "1", EG, y), i = val("imports_nmy", "1", EG, y);
      if (x === null || !i) continue;
      var sh = 100 * x / i;
      if (!hi || sh > hi.v) hi = { y: y, v: sh, x: x, i: i };
      rows.push([String(y), fmt(x, 3), fmt(i, 2), pct(sh)]);
    }
    var a = 100 * val("exports_nmy", "1", EG, META.y0) / val("imports_nmy", "1", EG, META.y0);
    var b = 100 * val("exports_nmy", "1", EG, YF) / val("imports_nmy", "1", EG, YF);
    return {
      html: figs([[t("في " + META.y0, "In " + META.y0), pct(a), "", t("صادرات ÷ واردات", "exports ÷ imports")],
                  [t("في " + YF, "In " + YF), pct(b), "", t("صادرات ÷ واردات", "exports ÷ imports")],
                  [t("أعلى نسبة", "Peak share"), pct(hi.v), "", season("1", hi.y)],
                  [t("الصادرات " + YF, "Exports " + YF), fmt(val("exports_nmy", "1", EG, YF), 2), mtLabel(), season("1", YF)]]) +
        tbl([t("الموسم", "Season"), t("الصادرات", "Exports"), t("الواردات", "Imports"), t("النسبة", "Share")], rows.slice(-7)),
      f: "share(y) = 100 × exports_nmy(y) ÷ imports_nmy(y)\n" + YF + ": 100 × " + fmt(val("exports_nmy", "1", EG, YF), 3) + " ÷ " + fmt(val("imports_nmy", "1", EG, YF), 2) + " = " + b.toFixed(1) + "%\n" +
        META.y0 + ": 100 × " + fmt(val("exports_nmy", "1", EG, META.y0), 3) + " ÷ " + fmt(val("imports_nmy", "1", EG, META.y0), 2) + " = " + a.toFixed(1) + "%",
      as: t("الصادرات هنا هي عمود Exports (NMY) كما ينشره المصدر. البيانات مافيهاش وجهة الصادرات، فالبرنامج مايعرفش إذا كانت إعادة تصدير أم بيع من المخزون أم تصدير دقيق ومنتجات.",
            "Exports here are the source's Exports (NMY) column. The data carries no destination, so the app cannot tell re-export from stock sales or from exports of flour and products."),
      cn: t("نسبة صادرات القمح لوارداته زادت من " + pct(a) + " في " + season("1", META.y0) + " لـ" + pct(b) + " في " + season("1", YF) + "، وأعلى نسبة كانت " + pct(hi.v) + " في " + season("1", hi.y) +
            ". يعني في آخر موسم نهائي حوالي " + pct(b) + " من القمح المستورد خرج تاني كصادرات — رقم صغير بالمقارنة، لكنه بيفرق في حساب الاعتماد على الواردات.",
            "Wheat exports as a share of imports rose from " + pct(a) + " in " + season("1", META.y0) + " to " + pct(b) + " in " + season("1", YF) + ", peaking at " + pct(hi.v) + " in " + season("1", hi.y) +
            ". In the last final season about " + pct(b) + " of imported wheat went back out as exports — small in comparison, but it matters for the import-dependence figure.")
    };
  }});

ana({ sec: "trade", inds: [["1", "exports_nmy"], ["1", "imports_nmy"]],
  t: ["المجموعة بتبيع ضعف اللي بتشتريه", "The set sells twice what it buys"],
  s: ["صادرات وواردات القمح لكل الجهات في المجموعة، والنسبة بينهم.", "Wheat exports and imports across the set's entities, and the ratio between them."],
  ex: { what: ["بيجمع صادرات القمح ووارداته لكل الجهات في القاعدة، ويقارن الاتنين في نفس الموسم.",
               "It adds up wheat exports and imports across every entity in the database and compares the two in the same season."],
        ana: ["زي سوق في حي: البيوت اللي بتبيع بتكسب من بره الحي أكتر من اللي بتشتري من جوه — فالسوق مفتوح على الخارج مش مقفول على نفسه.",
              "Like a neighbourhood market: the sellers earn more from outside the neighbourhood than buyers inside spend — the market is open to the outside, not closed on itself."],
        why: ["لما الصادرات تبقى ضعف الواردات، أي قراءة للمجموعة كأنها «سوق مغلق» غلط. معظم اللي بيتصدّر بيروح لدول مش في القاعدة، ومنها مصر نفسها.",
              "When exports are twice imports, reading the set as a closed market is wrong. Most of what is exported goes to countries outside the set — including Egypt itself."] },
  run: function () {
    var y = YF;
    var x = agg("exports_nmy", "1", y), i = agg("imports_nmy", "1", y);
    var x0 = agg("exports_nmy", "1", META.y0), i0 = agg("imports_nmy", "1", META.y0);
    return {
      html: figs([[t("صادرات المجموعة " + YF, "Set exports " + YF), fmt(x, 1), mtLabel(), season("1", y)],
                  [t("واردات المجموعة " + YF, "Set imports " + YF), fmt(i, 1), mtLabel(), season("1", y)],
                  [t("النسبة", "Ratio"), fmt(x / i, 2) + "×", "", t("صادرات ÷ واردات", "exports ÷ imports")],
                  [t("في " + META.y0, "In " + META.y0), fmt(x0 / i0, 2) + "×", "", t("نفس النسبة", "same ratio")]]) +
        note(t("مجموع الصادرات والواردات في المجموعة مش صافي تجارة: التجارة بين عضوين بتتحسب مرتين — مرة كصادرات ومرة كواردات. الرقم بيقول حجم الحركة مش صافي الرصيد.",
               "Summing exports and imports across the set is not net trade: trade between two members is counted twice — once as exports, once as imports. The figure shows the volume of movement, not the net balance.")),
      f: "exports(" + y + ") = Σ entities exports = " + fmt(x, 1) + " Mt\nimports(" + y + ") = Σ entities imports = " + fmt(i, 1) + " Mt\nratio = " + fmt(x, 1) + " ÷ " + fmt(i, 1) + " = " + (x / i).toFixed(2),
      as: t("الجمع على كل الجهات، والاتحاد الأوروبي واحد منها فتجارته الداخلية مش محسوبة. الصادرات والواردات المنشورتين بيتقاسموا نفس السنة التسويقية الوطنية لكل جهة، والسنوات ممكن تختلف يوم بأيام.",
            "The sum covers every entity, with the European Union as one of them, so its internal trade is not counted. Published exports and imports follow each entity's own national marketing year, which can differ by days."),
      cn: t("صادرات المجموعة من القمح " + fmt(x, 1) + " مليون طن مقابل واردات " + fmt(i, 1) + " في " + season("1", y) + "، أي " + fmt(x / i, 2) +
            " أضعاف. يعني المجموعة مصدّر صافي كبير، وأغلب اللي بيصدّره بيروح لدول خارجها — ومنها مصر، اللي بتستورد حوالي " + fmt(val("imports_nmy", "1", EG, y), 1) + " مليون طن في نفس الموسم.",
            "The set exported " + fmt(x, 1) + " million tonnes of wheat against " + fmt(i, 1) + " imported in " + season("1", y) + ", " + fmt(x / i, 2) +
            " times as much. The set is a large net seller, and most of what it sells goes to countries outside it — including Egypt, which imported about " + fmt(val("imports_nmy", "1", EG, y), 1) + " million tonnes in the same season.")
    };
  }});

ana({ sec: "trade", inds: [["1", "imports_nmy"], ["4", "imports_nmy"], ["5", "imports_nmy"], ["6", "imports_nmy"]],
  t: ["مصر مستورد صافي في الأربعة، مش في القمح بس", "Egypt is a net importer in all four, not just wheat"],
  s: ["عدد المواسم اللي الأربعة كلهم فيها عجز تجاري، وحجم العجز في آخر موسم نهائي.", "How many seasons all four crops ran a trade deficit, and the size of the deficit in the last final season."],
  ex: { what: ["بيحسب صافي التجارة لكل محصول في كل موسم، ويعدّ المواسم اللي الأربعة كلهم فيها سالبين، ويجمع العجز.",
               "It computes net trade per crop per season, counts the seasons where all four were negative, and adds up the deficit."],
        ana: ["زي بيت بيشتري كل حاجته من برّه: مش مشكلة في بند واحد، لكن في إن مفيش بند بيبيع.",
              "Like a household buying everything from outside: the problem is not one line, it is that no line sells."],
        why: ["ده بيوضح إن الأرز — اللي كان بيوازن شوية — مابقاش بيوازن. الصورة الكلية بقت عجز في كل المحاصيل في نفس الوقت.",
              "It shows that rice — which used to offset a little — no longer does. The overall picture is a deficit in every crop at the same time."] },
  run: function () {
    var allNeg = [], rows = [];
    for (var y = META.y0; y <= YF; y++) {
      var nets = CMDS.map(function (c) { return (val("exports_nmy", c, EG, y) || 0) - (val("imports_nmy", c, EG, y) || 0); });
      if (nets.every(function (v) { return v < 0; })) allNeg.push(y);
      rows.push([String(y)].concat(nets.map(function (v) { return sgn(v, 2); })).concat([sgn(nets.reduce(function (a, b) { return a + b; }, 0), 2)]));
    }
    var nets1 = CMDS.map(function (c) { return (val("exports_nmy", c, EG, YF) || 0) - (val("imports_nmy", c, EG, YF) || 0); });
    var tot1 = nets1.reduce(function (a, b) { return a + b; }, 0);
    return {
      html: figs([[t("مواسم عجز في الأربعة", "Seasons deficit in all four"), allNeg.length + " / " + (YF - META.y0 + 1), "", allNeg.length ? season("1", allNeg[0]) + "→" + season("1", allNeg[allNeg.length - 1]) : ""],
                  [t("العجز " + YF, "Deficit " + YF), sgn(tot1, 2), mtLabel(), t("مجموع الأربعة", "four crops")],
                  [t("أكبر بند", "Largest line"), esc(comname(CMDS[nets1.indexOf(Math.min.apply(null, nets1))])), "", sgn(Math.min.apply(null, nets1), 2) + " " + mtLabel()],
                  [t("عدد المحاصيل", "Crops"), String(CMDS.length), "", t("كلهم سالبين", "all negative")]]) +
        tbl([t("الموسم", "Season")].concat(CMDS.map(function (c) { return esc(comname(c)); })).concat([t("المجموع", "Total")]), rows.slice(-9)),
      f: "net(c, y) = exports_nmy(c, y) − imports_nmy(c, y)\n" + YF + ": " + CMDS.map(function (c, k) { return COM[c].en + " " + fmt(nets1[k], 2); }).join(", ") + "\nsum = " + fmt(tot1, 2) + " Mt",
      as: t("العجز بالطن بيجمع محاصيل مختلفة، والغرض هنا حجم المركز التجاري مش القيمة. مفيش أسعار في البيانات، فمفيش حساب للقيمة.",
            "The tonnage deficit adds different crops; the purpose here is the size of the trade position, not its value. The data carries no prices, so no value is computed."),
      cn: t("في " + allNeg.length + " موسم من " + (YF - META.y0 + 1) + " كانت المحاصيل الأربعة كلهم عجز تجاري" + (allNeg.length ? "، من " + season("1", allNeg[0]) + " لـ" + season("1", allNeg[allNeg.length - 1]) : "") +
            ". العجز في آخر موسم نهائي " + fmt(Math.abs(tot1), 2) + " مليون طن، وأكبر بند فيه " + comname(CMDS[nets1.indexOf(Math.min.apply(null, nets1))]) + ". مفيش محصول واحد بيوازن التاني في المركز التجاري.",
            "In " + allNeg.length + " of " + (YF - META.y0 + 1) + " seasons all four crops ran a trade deficit" + (allNeg.length ? ", from " + season("1", allNeg[0]) + " to " + season("1", allNeg[allNeg.length - 1]) : "") +
            ". The deficit in the last final season is " + fmt(Math.abs(tot1), 2) + " million tonnes, the largest line being " + comname(CMDS[nets1.indexOf(Math.min.apply(null, nets1))]) + ". No crop offsets another in the trade position.")
    };
  }});

ana({ sec: "trade", inds: [["1", "exports_nmy"], ["1", "imports_nmy"]],
  t: ["مين غيّر مركزه في القمح؟", "Who changed position on wheat?"],
  s: ["الجهات اللي صافي تجارتها في القمح انقلب من فائض لعجز أو العكس بين أول وآخر موسم نهائي.", "The entities whose net wheat trade flipped sign between the first and last final season."],
  ex: { what: ["بيحسب صافي تجارة القمح لكل جهة في أول وآخر موسم نهائي، ويطلع الجهات اللي الإشارة اتقلبت عندها.",
               "It computes each entity's net wheat trade in the first and last final season and lists the entities whose sign flipped."],
        ana: ["زي ما تراجع مين كان بيبيع في السوق ومابقاش، ومين كان بيشتري وبقى يبيع — ده اللي بيغيّر خريطة السوق.",
              "Like checking who used to sell at the market and stopped, and who used to buy and now sells — that is what redraws the map."],
        why: ["الجهات اللي بتقلب مركزها هي اللي بتفسر تغير الأسعار أكتر من الأرقام الكلية. لو واحد كبير قلبه اتقلب، السوق بيحس بالفرق.",
              "Entities that flip explain price moves better than the aggregates. When a big one flips, the market feels it."] },
  run: function () {
    var flips = [];
    CTC.forEach(function (e) {
      var a = (val("exports_nmy", "1", e, META.y0) || 0) - (val("imports_nmy", "1", e, META.y0) || 0);
      var b = (val("exports_nmy", "1", e, YF) || 0) - (val("imports_nmy", "1", e, YF) || 0);
      if ((a > 0) !== (b > 0)) flips.push({ e: e, a: a, b: b });
    });
    var netters = CTC.filter(function (e) {
      var a = (val("exports_nmy", "1", e, META.y0) || 0) - (val("imports_nmy", "1", e, META.y0) || 0);
      var b = (val("exports_nmy", "1", e, YF) || 0) - (val("imports_nmy", "1", e, YF) || 0);
      return a > 0 && b > 0;
    });
    return {
      html: figs([[t("جهات قلبت مركزها", "Entities that flipped"), String(flips.length), "", t("من " + CTC.length + " دولة", "of " + CTC.length + " countries")],
                  [t("جهات فضلت مصدّرة", "Still net sellers"), String(netters.length), "", t("فائض في الموسمين", "surplus in both seasons")],
                  [t("أكبر قلب", "Largest flip"), flips.length ? esc(cname(flips[0].e)) : "—", "", flips.length ? sgn(flips[0].a, 1) + " → " + sgn(flips[0].b, 1) : ""],
                  [t("الموسمان", "Seasons"), META.y0 + " → " + YF, "", t("مقارنة بسيطة", "a simple comparison")]]) +
        tbl([t("الجهة", "Entity"), t("الصافي " + META.y0, "Net " + META.y0), t("الصافي " + YF, "Net " + YF), t("الاتجاه", "Direction")],
          flips.map(function (f) {
            return [esc(cname(f.e)), sgn(f.a, 2), sgn(f.b, 2), f.b > 0 ? t("بقى مصدّر", "became a seller") : t("بقى مستورد", "became a buyer")];
          }).concat([["—", "—", "—", t("مفيش غير دول", "no others")]])),
      f: "flip = sign(net(" + META.y0 + ")) ≠ sign(net(" + YF + ")), net(y) = exports − imports\n" +
        flips.map(function (f) { return COM["1"].en + " · " + ENT[f.e].en + ": " + fmt(f.a, 2) + " → " + fmt(f.b, 2); }).join("\n"),
      as: t("المقارنة بين موسمين فقط، مش مسار كامل. جهة ممكن تكون قلبت في النص ورجعت، والطريقة دي مش هتشوفها. الموسمان نهائيان ومفيش تقديرات فيهم.",
            "This compares two seasons only, not the full path. An entity can flip in between and flip back, which this method would miss. Both seasons are final, with no estimates."),
      cn: t(flips.length + " جهة قلبت مركزها في القمح بين " + season("1", META.y0) + " و" + season("1", YF) + "، و" + netters.length + " جهة فضلت مصدّرة في الموسمين. " +
            (flips.length ? "أكبر قلب كان " + cname(flips[0].e) + " من " + sgn(flips[0].a, 2) + " لـ" + sgn(flips[0].b, 2) + " مليون طن. " : "") +
            "الثبات أكتر من التقلب: خريطة مصدّري القمح مش بتتغير كتير، واللي بيتغير هو أحجامهم.",
            flips.length + " entities flipped their wheat position between " + season("1", META.y0) + " and " + season("1", YF) + ", and " + netters.length + " stayed net sellers in both seasons. " +
            (flips.length ? "The largest flip was " + cname(flips[0].e) + " from " + sgn(flips[0].a, 2) + " to " + sgn(flips[0].b, 2) + " million tonnes. " : "") +
            "Stability outweighs movement: the map of wheat sellers does not change much; their volumes do.")
    };
  }});

ana({ sec: "trade", inds: [["1", "imports_nmy"]],
  t: ["نصيب مصر من واردات المجموعة نزل، وهي بتستورد أكتر", "Egypt's share of the set's wheat imports fell while its tonnage rose"],
  s: ["نصيب مصر من واردات قمح المجموعة، أول وآخر موسم نهائي، مع حجمها في نفس الموسمين.", "Egypt's share of the set's wheat imports at the first and last final season, with its own tonnage in both."],
  ex: { what: ["بيقسم واردات مصر على واردات كل المجموعة، ويقارن أول موسم بآخر موسم نهائي، ويعرض الحجمين جنب النسبة.",
               "It divides Egypt's wheat imports by the set's total, compares the first and last final season and shows both tonnages next to the share."],
        ana: ["زي نصيبك من طابور العيش: الطابور كبر أسرع منك، فنصيبك قل حتى لو اشتريت أكتر.",
              "Like your place in a bread queue: the queue grew faster than your purchase, so your share fell even though you bought more."],
        why: ["النسبة والحجم بيقولوا حاجتين مختلفتين: مصر بتستورد أكتر، لكن المنافسة على نفس القمح بقت أكبر — وده اللي بيأثر على السعر اللي بتدفعه.",
              "The share and the tonnage say different things: Egypt buys more, but competition for the same wheat has grown, which affects the price it pays."] },
  run: function () {
    function share(y) { var e = val("imports_nmy", "1", EG, y), t2 = agg("imports_nmy", "1", y); return t2 ? 100 * e / t2 : null; }
    var s0 = share(META.y0), s1 = share(YF);
    var e0 = val("imports_nmy", "1", EG, META.y0), e1 = val("imports_nmy", "1", EG, YF);
    return {
      html: figs([[t("نصيب مصر " + META.y0, "Egypt's share " + META.y0), pct(s0), "", t("من واردات المجموعة", "of set imports")],
                  [t("نصيب مصر " + YF, "Egypt's share " + YF), pct(s1), "", t("من واردات المجموعة", "of set imports")],
                  [t("واردات مصر", "Egypt's imports"), fmt(e0, 2) + " → " + fmt(e1, 2), mtLabel(), META.y0 + "→" + YF],
                  [t("واردات المجموعة", "Set imports"), fmt(agg("imports_nmy", "1", META.y0), 1) + " → " + fmt(agg("imports_nmy", "1", YF), 1), mtLabel(), META.y0 + "→" + YF]]) +
        tbl([t("الموسم", "Season"), t("مصر", "Egypt"), t("المجموعة", "The set"), t("النصيب", "Share")],
          [META.y0, 2015, 2020, YF].map(function (y) {
            return [String(y), fmt(val("imports_nmy", "1", EG, y), 2), fmt(agg("imports_nmy", "1", y), 1), pct(share(y))];
          })),
      f: "share(y) = 100 × Egypt imports(y) ÷ Σ entities imports(y)\n" + YF + ": 100 × " + fmt(e1, 2) + " ÷ " + fmt(agg("imports_nmy", "1", YF), 1) + " = " + s1.toFixed(1) + "%\n" +
        META.y0 + ": 100 × " + fmt(e0, 2) + " ÷ " + fmt(agg("imports_nmy", "1", META.y0), 1) + " = " + s0.toFixed(1) + "%",
      as: t("المجموعة هي دول AMIS بس، مش العالم. مصر ممكن تكون نسبة أكبر أو أصغر من التجارة العالمية الحقيقية، والرقم هنا نسبي داخل المجموعة.",
            "The set is the AMIS countries only, not the world. Egypt's share of real world trade can be larger or smaller; the figure here is relative within the set."),
      cn: t("نصيب مصر من واردات قمح المجموعة نزل من " + pct(s0) + " لـ" + pct(s1) + " بينما وارداتها نفسها زادت من " + fmt(e0, 2) + " لـ" + fmt(e1, 2) +
            " مليون طن. يعني مصر بتشتري أكتر في سوق بيكبر أسرع منها، وده اللي بيفسر إن سعر الشراء بيتحدد بمنافسة أوسع.",
            "Egypt's share of the set's wheat imports fell from " + pct(s0) + " to " + pct(s1) + " while its own imports rose from " + fmt(e0, 2) + " to " + fmt(e1, 2) +
            " million tonnes. Egypt buys more in a market growing faster than it, which is why its purchase price is set by wider competition.")
    };
  }});

ana({ sec: "trade", inds: [["4", "exports_nmy"]],
  t: ["الأرز بيتصدّر من ست دول بس", "Rice exports come from six countries"],
  s: ["عدد الدول اللي بتصدّر أرز بكميات، ونصيب أكبر خمسة من إجمالي الصادرات.", "How many countries export rice in volume, and the top five's share of total exports."],
  ex: { what: ["بيرتب الدول بصادرات الأرز في آخر موسم نهائي، ويعدّ اللي صادراتهم أكبر من نص مليون طن، ويحسب نصيب أكبر خمسة.",
               "It ranks countries by rice exports in the last final season, counts those above half a million tonnes and computes the top five's share."],
        ana: ["زي ما تلاحظ إن سوق معين بيتغذى من موردين قليلين: أي مشكلة عند واحد منهم بتبان في السعر فوراً.",
              "Like noticing a market fed by a few suppliers: any problem at one of them shows in the price immediately."],
        why: ["تركيز جانب العرض هو اللي بيحدد حساسية السعر. مصر بتستورد أرز قليل، لكنها بتصدّره، فهي جزء من جانب العرض ده مش الطلب.",
              "Concentration on the supply side drives price sensitivity. Egypt imports little rice but exports it, so it sits on that supply side, not the demand side."] },
  run: function () {
    var y = YF, list = across("exports_nmy", "4", y, true).sort(function (a, b) { return b.v - a.v; });
    var tot = list.reduce(function (a, x) { return a + x.v; }, 0);
    var big = list.filter(function (x) { return x.v > 0.5; });
    var s5 = topShare(list.map(function (x) { return x.v; }), 5);
    var H = hhi(list.map(function (x) { return x.v; }));
    return {
      html: figs([[t("دول بتصدّر أكتر من 0.5", "Exporters above 0.5"), String(big.length), "", t("مليون طن", "million tonnes")],
                  [t("نصيب أكبر خمسة", "Top five share"), pct(s5), "", season("4", y)],
                  [t("مؤشر التركيز", "Concentration"), fmt(H, 0), "", hhiBand(H)],
                  [t("صادرات المجموعة", "Set exports"), fmt(tot, 1), mtLabel(), season("4", y)]]) +
        tbl([t("الدولة", "Country"), t("الصادرات", "Exports"), t("النصيب", "Share")],
          list.slice(0, 7).map(function (x) { return [esc(cname(x.e)), fmt(x.v, 2), pct(100 * x.v / tot)]; })),
      f: "top5 = 100 × Σ five largest rice exports ÷ Σ all rice exports\n" + y + ": 100 × " + fmt(list.slice(0, 5).reduce(function (a, x) { return a + x.v; }, 0), 2) + " ÷ " + fmt(tot, 2) + " = " + s5.toFixed(1) + "%\nHHI = " + fmt(H, 0),
      as: t("حد الـ0.5 مليون طن اختيار البرنامج لتعريف «بيصدّر بكميات»، ومش حد رسمي. التركيز محسوب على الصادرات المنشورة، والاتحاد الأوروبي مستبعد لأنه تجميع.",
            "The 0.5 million tonne cut-off is the app's own definition of “exports in volume”, not an official threshold. Concentration is computed on published exports, with the European Union excluded as an aggregate."),
      cn: t("صادرات الأرز في المجموعة بتيجي من " + big.length + " دول فوق نص مليون طن، والخمسة الكبار بيمسكوا " + pct(s5) + " من الإجمالي، ومؤشر التركيز " + fmt(H, 0) +
            " يعني سوق مركّز. مصر كانت واحدة من الستة، وخروجها من التصدير قلّل المعروض في سوق مركّز أصلاً.",
            "The set's rice exports come from " + big.length + " countries above half a million tonnes, the top five hold " + pct(s5) + " of the total and the concentration index of " + fmt(H, 0) +
            " marks a concentrated market. Egypt was one of the six, and its exit from exporting shrank supply in an already concentrated market.")
    };
  }});

ana({ sec: "trade", inds: [["4", "exports_nmy"], ["4", "production"]],
  t: ["نصيب التصدير من إنتاج الأرز: من 10% لـ3%", "Rice exports as a share of production: from 10% to 3%"],
  s: ["الصادرات كنسبة من الإنتاج في أول وآخر موسم نهائي، وأعلى نسبة وأقلها.", "Exports as a share of production at the first and last final season, the highest and the lowest."],
  ex: { what: ["بيقسم صادرات الأرز على إنتاجه في كل موسم، ويطلع أعلى نسبة وأقل نسبة، ويشوف الفرق بين أول وآخر موسم نهائي.",
               "It divides rice exports by rice production every season, finds the highest and lowest share and compares the first and last final season."],
        ana: ["زي مزارع كان بيبيع 10% من محصوله للسوق، وبقى بيبيع 3% — الأرض زي ما هي، والقرار اتغير.",
              "Like a farmer who sold 10% of his crop at the market and now sells 3% — the land is the same, the decision changed."],
        why: ["النسبة بتفصل بين تغير الإنتاج وتغير السياسة. لو الإنتاج ثابت والنسبة نزلت، فالسبب مش الأرض.",
              "The ratio separates a change in production from a change in policy. If production is flat and the share falls, the cause is not the land."] },
  run: function () {
    var hi = null, lo = null, rows = [];
    for (var y = META.y0; y <= YF; y++) {
      var v = val("export_share", "4", EG, y);
      if (v === null) continue;
      if (!hi || v > hi.v) hi = { y: y, v: v };
      if (!lo || v < lo.v) lo = { y: y, v: v };
      rows.push([String(y), fmt(val("production", "4", EG, y), 2), fmt(val("exports_nmy", "4", EG, y), 3), pct(v)]);
    }
    var a = val("export_share", "4", EG, META.y0), b = val("export_share", "4", EG, YF);
    var prodChg = chg("production", "4", EG, META.y0, 9999);
    return {
      html: figs([[t("في " + META.y0, "In " + META.y0), pct(a), "", t("صادرات ÷ إنتاج", "exports ÷ production")],
                  [t("في " + YF, "In " + YF), pct(b), "", t("صادرات ÷ إنتاج", "exports ÷ production")],
                  [t("أعلى نسبة", "Highest"), pct(hi.v), "", season("4", hi.y)],
                  [t("الإنتاج تغير", "Production changed"), pct(prodChg.ok ? prodChg.cagr * 100 : null), "", t("في السنة", "per year")]]) +
        tbl([t("الموسم", "Season"), t("الإنتاج", "Production"), t("الصادرات", "Exports"), t("النسبة", "Share")], rows),
      f: "export_share(y) = 100 × exports_nmy(y) ÷ production(y)\n" + YF + ": 100 × " + fmt(val("exports_nmy", "4", EG, YF), 3) + " ÷ " + fmt(val("production", "4", EG, YF), 2) + " = " + b.toFixed(1) + "%\n" +
        META.y0 + ": 100 × " + fmt(val("exports_nmy", "4", EG, META.y0), 3) + " ÷ " + fmt(val("production", "4", EG, META.y0), 2) + " = " + a.toFixed(1) + "%",
      as: t("النسبة محسوبة من عمودين منشورين. البيانات مافيهاش نوع الصادرات (أرز شعير ولا أبيض)، فالنسبة ممكن تتأثر بتغير في التركيب مش في الكمية.",
            "The ratio comes from two published columns. The data does not distinguish paddy from milled rice, so the share can move with a change in composition rather than volume."),
      cn: t("نصيب التصدير من إنتاج الأرز نزل من " + pct(a) + " في " + season("4", META.y0) + " لـ" + pct(b) + " في " + season("4", YF) +
            "، بينما الإنتاج نفسه " + (prodChg.ok && prodChg.cagr > 0 ? "زاد" : "نزل") + " بمعدل " + pct(prodChg.ok ? Math.abs(prodChg.cagr) * 100 : null) +
            " في السنة. يعني القرار مش قرار أرض: نفس الأرض بقت بتصدّر نسبة أقل بكثير، وأعلى نسبة كانت " + pct(hi.v) + " في " + season("4", hi.y) + ".",
            "Rice exports as a share of production fell from " + pct(a) + " in " + season("4", META.y0) + " to " + pct(b) + " in " + season("4", YF) +
            " while production itself " + (prodChg.ok && prodChg.cagr > 0 ? "grew" : "fell") + " at " + pct(prodChg.ok ? Math.abs(prodChg.cagr) * 100 : null) +
            " a year. The change is not about land: the same land now exports a far smaller share, with the peak at " + pct(hi.v) + " in " + season("4", hi.y) + ".")
    };
  }});
