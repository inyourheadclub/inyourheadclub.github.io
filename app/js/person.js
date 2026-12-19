/* หน้าคน ①–⑤ (แอดมินเท่านั้น) · p.html?id= · 14 ธ.ค. 69 [people-page]
   ข้อมูลมาจากแถว consult_person (data.astro · data.readings · data.thai_tab ที่ worker ทำไว้) + biz.wz / biz[1..10] / biz.tri ที่หน้านี้บันทึก
   ไพ่ = คำของเราเอง (data/deck.json) ไม่มีภาพต้นฉบับ · ป้ายพรหมญาณทุกจุด = "ทดลอง" ไม่มีคะแนนรวม */
(function () {
  var $ = function (i) { return document.getElementById(i); }, E = sb.esc, app = $("app"), ST = window.CONSULT_STEPS;
  var P = null, DECK = null, TAB = 1, LIT = null, T5 = null;
  var DISC = '<div class="disc">เพื่อเป็นแนวทาง ไม่ใช่การรับประกันผล · ดวงบอกจังหวะ ส่วนผลลัพธ์อยู่ที่การลงมือ</div>';
  var LVN = { "+": ["ดี", "g"], "~": ["กลาง", "n"], "-": ["ระวัง", "y"] };
  var COL = { g: "#2E7D4F", y: "#D9A21B", r: "#B42318", n: "#A39E97" };
  var TOPIC = { work: "การงาน/ธุรกิจ", money: "การเงิน", love: "ความรัก", health: "สุขภาพ", general: "ภาพรวมชีวิต" };
  var WARN = {
    money: "⚠︎ เรื่องเงิน: ถ้าดวงเตือน อย่าเก็งกำไรหรือค้ำประกันตามอารมณ์ · ทำได้: กันเงินสำรอง 3 เดือนก่อนลงทุน",
    health: "⚠︎ เรื่องสุขภาพ: ดวงไม่ใช่การวินิจฉัย · ทำได้: ตรวจร่างกายประจำปี พักให้พอ ไม่ฝืนช่วงดวงอ่อน"
  };
  var CARDNAME = ["คำตอบ", "ความในใจ", "ทางไป"];
  function qid() { return new URLSearchParams(location.search).get("id"); }
  function say(t, c) { var e = $("gm"); if (e) e.innerHTML = t ? '<div class="msg ' + (c || "info") + '">' + E(t) + "</div>" : ""; }
  function dtf(s) { return s ? new Date(s).toLocaleDateString("th-TH", { dateStyle: "medium" }) : "-"; }
  function lvOf(sc) { return sc >= 3.5 ? "+" : sc <= 2.5 ? "-" : "~"; }
  function clar(ds) {   // ป้ายความชัดตามกฎกลาง · ds = ทิศของศาสตร์ที่เปิด (+ ~ -)
    var n = ds.length; if (!n) return "ยังไม่ได้เปิดไพ่"; if (n === 1) return "ค่อนข้างชัด";
    var top = Math.max.apply(null, ["+", "~", "-"].map(function (k) { return ds.filter(function (d) { return d === k; }).length; }));
    return top === n ? "ชัดมาก" : top > n / 2 ? "ชัด" : "ค่อนข้างชัด";
  }
  var saveT = null;
  function saveBiz(msg) {
    clearTimeout(saveT);
    saveT = setTimeout(async function () { try { await sb.upd("consult_person", "id=eq." + P.id, { biz: P.biz }); if (msg !== false) say("บันทึกแล้ว", "ok"); } catch (e) { say(e.message, "err"); } }, 350);
  }

  async function boot() {
    if (!sb.ready) { app.innerHTML = '<div class="card"><div class="msg info">ยังไม่ได้ตั้งค่าฐานข้อมูล</div></div>'; return; }
    if (!sb.loggedIn()) { sb.loginForm(app, "เข้าสู่ระบบแอดมิน"); return; }
    var me = await sb.me();
    if (!me || !me.is_admin) { app.innerHTML = '<div class="card"><div class="msg err">บัญชีนี้ไม่มีสิทธิ์แอดมิน</div></div>'; return; }
    var id = qid();
    if (!id) { app.innerHTML = '<div class="card"><div class="msg err">ไม่มี id · เปิดจากปุ่ม "เปิดหน้าคน" ในหน้าคอนซัลต์</div><a class="btn ghost" href="consult.html">ไปหน้าคอนซัลต์</a></div>'; return; }
    var rows = await sb.q("consult_person", "id=eq." + encodeURIComponent(id));
    P = rows[0]; if (!P) { app.innerHTML = '<div class="card"><div class="msg err">ไม่พบคนนี้ (อาจถูกลบแล้ว)</div></div>'; return; }
    P.biz = P.biz || {};
    try { DECK = await (await fetch("data/deck.json", { cache: "no-cache" })).json(); } catch (e) { DECK = null; }
    draw();
  }

  /* ---------- โครง: ภาพรวม 3 ช่อง + แถบ ①–⑤ ---------- */
  function draw() {
    var tt = (P.data && P.data.thai_tab) || null, a = (P.data && P.data.astro) || {}, cnt = { g: 0, y: 0, r: 0, none: 0 };
    for (var i = 1; i <= ST.biz.length; i++) { var l = ((P.biz || {})[i] || {}).l; if (l) cnt[l]++; else cnt.none++; }
    var wz = P.biz.wz || {}, tri = P.biz.tri;
    var h = '<div id="gm"></div><div class="row" style="justify-content:space-between"><a class="btn ghost sm" href="consult.html">← รายชื่อ</a>' +
      '<button class="ghost sm" id="rc">คำนวณดวงใหม่</button></div>' +
      '<div class="card" style="margin-top:10px"><h2>' + E(P.name) + (P.is_test ? ' <span class="bd">🧪 ทดสอบ</span>' : "") + "</h2><small>เกิด " + dtf(P.birth_date) + (P.birth_time ? " " + E(String(P.birth_time).slice(0, 5)) : " (ไม่ทราบเวลา)") + " · " + (P.gender === "f" ? "หญิง" : "ชาย") + " · ลบเองวันที่ " + dtf(P.purge_at) + "</small></div>" + DISC +
      '<div class="ov">' +
      '<div class="card"><h2>ธุรกิจ <span class="bd">ไฟที่บันทึกไว้</span></h2><p><span class="lk g"></span>เขียว ' + cnt.g + ' · <span class="lk y"></span>เหลือง ' + cnt.y + ' · <span class="lk r"></span>แดง ' + cnt.r + "</p><p class=mute>" + (wz.z ? "Winning Zone: " + E(wz.z) : "ยังไม่ได้กรอก Winning Zone (แท็บ ①)") + "</p></div>" +
      '<div class="card"><h2>ดวง <span class="bd">ทดลอง</span></h2>' + (tt && !tt.err && tt.summary ? "<p><b>" + E(tt.summary.theme) + "</b></p><p><span class=\"lk g\"></span>แรงสุด: " + tt.summary.strong.map(function (i) { var c = tt.cols[i]; return "เลข" + c.num + " " + E(c.labels.join("·")); }).join(" / ") + '</p><p><span class="lk y"></span>ต้องระวัง: ' + tt.summary.watch.map(function (i) { var c = tt.cols[i]; return "เลข" + c.num + " " + E(c.labels.join("·")); }).join(" / ") + "</p>" : "<p class=mute>" + (P.status === "done" ? (tt && tt.err ? "ดวงไทยคำนวณไม่ได้: " + E(tt.err) : "ยังไม่มีผลดวงไทย (กด คำนวณดวงใหม่)") : P.data && P.data.err ? "คำนวณไม่ได้: " + E(P.data.err) : "ระบบกำลังคำนวณ… รอสักครู่แล้วรีเฟรช") + "</p>") + (a.daymaster ? "<small>" + E(a.daymaster) + "</small>" : "") + "</div>" +
      '<div class="card"><h2>ไพ่ ๓ ใบ</h2>' + (tri ? "<p><b>" + E(tri.q || TOPICS_NAME(tri.topic)) + '</b></p><p><span class="lk ' + ({ "+": "g", "~": "y", "-": "r" }[tri.tl] || "n") + '"></span>' + E(tri.verdict) + ' <span class="cl">' + E(tri.clarity) + "</span></p>" : '<p class="mute">ยังไม่ได้เปิดไพ่ · เปิดได้ทุกเมื่อ ไม่ต้องทำ ①–④ ให้ครบ</p>') + "</div>" +
      "</div>" +
      '<div class="tabs" id="tabs">' + [[1, "① WZ ธุรกิจ"], [2, "② ดวง 1"], [3, "③ ดวง 2 ไทย"], [4, "④ ลึก"], [5, "⑤ เปิดไพ่"]].map(function (t) { return '<button data-t="' + t[0] + '" class="' + (TAB === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("") + '</div><div id="pane"></div>' +
      (TAB !== 5 ? '<button class="fab" id="fab">🃏 เปิดไพ่ ๓ ใบ</button>' : "");
    app.innerHTML = h;
    document.querySelectorAll("[data-t]").forEach(function (b) { b.onclick = function () { TAB = +b.dataset.t; draw(); window.scrollTo(0, 0); }; });
    if ($("fab")) $("fab").onclick = function () { TAB = 5; draw(); window.scrollTo(0, 0); };
    $("rc").onclick = async function () { try { await sb.upd("consult_person", "id=eq." + P.id, { status: "new" }); say("สั่งคำนวณใหม่แล้ว · รอสักครู่แล้วรีเฟรชหน้า", "ok"); } catch (e) { say(e.message, "err"); } };
    [null, pane1, pane2, pane3, pane4, pane5][TAB]();
  }
  function TOPICS_NAME(k) { return DECK && DECK.topics[k] ? DECK.topics[k].name : (k || ""); }

  /* ---------- ① Winning Zone 2 วง + 10 ปัญหาธุรกิจ ---------- */
  function pane1() {
    var wz = P.biz.wz = P.biz.wz || {}, h = '<div class="two"><div class="card"><h2>Winning Zone · 2 วง</h2><small class="mute">เลือกสนามที่ชนะได้ = จุดที่สองวงซ้อนกัน</small>' +
      '<div class="venn"><i class="a">ลูกค้าอยากได้ · จ่ายแพง</i><i class="b">เราทำได้ดีกว่าใคร</i><span class="z" id="zv">' + E(wz.z || "Winning Zone") + "</span></div>" +
      '<label>วงที่ 1 · ลูกค้ากลุ่มสูงอยากได้อะไร / จ่ายเพื่ออะไร</label><textarea id="wa">' + E(wz.a || "") + "</textarea>" +
      '<label>วงที่ 2 · เราทำอะไรได้ดีกว่าคนอื่น (ดวง จุดแข็ง ทรัพยากร)</label><textarea id="wb">' + E(wz.b || "") + "</textarea>" +
      '<label>ตรงกลาง · Winning Zone ของคนนี้ (สั้นๆ)</label><input id="wzz" value="' + E(wz.z || "") + '" maxlength="80"></div>' +
      '<div><div class="card"><h2>ปัญหาธุรกิจ</h2><small class="mute">ตอบสั้นๆ แล้วติดไฟ · เก็บในที่เดียวกับหน้าคอนซัลต์</small><div id="bz"></div></div></div></div>';
    $("pane").innerHTML = h;
    var bz = consultWzMoved(P.biz, E); for (var i = CONSULT_WZ_N + 1; i <= ST.biz.length; i++) {
      var b = P.biz[i] || {};
      bz += '<div class="step"><h3>' + i + ". " + E(ST.biz[i - 1][0]) + '</h3><small class="mute">' + E(ST.biz[i - 1][1]) + '</small><textarea data-a="' + i + '" placeholder="ปัญหา/คำตอบของข้อนี้">' + E(b.a || "") + '</textarea><div class="lights">' +
        ["g|🟢 ไฟเขียว", "y|🟡 เหลือง", "r|🔴 แดง"].map(function (x) { var p = x.split("|"); return '<button class="' + p[0] + (b.l === p[0] ? " on" : "") + '" data-l="' + p[0] + '" data-i="' + i + '">' + p[1] + "</button>"; }).join("") + "</div></div>";
    }
    $("bz").innerHTML = bz;
    [["wa", "a"], ["wb", "b"], ["wzz", "z"]].forEach(function (p) { $(p[0]).oninput = function () { P.biz.wz[p[1]] = this.value; if (p[1] === "z") $("zv").textContent = this.value || "Winning Zone"; saveBiz(); }; });
    document.querySelectorAll("textarea[data-a]").forEach(function (t) { t.oninput = function () { (P.biz[t.dataset.a] = P.biz[t.dataset.a] || {}).a = t.value; saveBiz(); }; });
    document.querySelectorAll("[data-l]").forEach(function (b) { b.onclick = function () { var o = P.biz[b.dataset.i] = P.biz[b.dataset.i] || {}; o.l = o.l === b.dataset.l ? "" : b.dataset.l; saveBiz(); draw(); }; });
  }

  /* ---------- ② ดวง 1 (astro) ---------- */
  function noData() {
    var d = P.data || {};
    $("pane").innerHTML = '<div class="card"><div class="msg info">' + (d.err ? "คำนวณไม่ได้: " + E(d.err) : P.status === "done" ? "ยังไม่มีผลส่วนนี้ · กด คำนวณดวงใหม่" : P.consent_at ? "ระบบกำลังคำนวณ… รอสักครู่แล้วรีเฟรช" : "รอเจ้าตัวกรอก/ยินยอมก่อน") + "</div></div>";
  }
  function pane2() {
    var a = P.data && P.data.astro; if (!a) return noData();
    var lk = a.luck || {}, bz = a.bazi || {}, wx = lk.wx || {}, host = a.host || {};
    var h = '<div class="two"><div class="card"><h2>ตัวตนและธาตุ</h2><b>' + E(a.daymaster || "-") + "</b>" + (wx.txt ? "<p>" + E(wx.txt) + "</p>" : "") + (bz.fav && bz.fav.length ? "<p><b>ธาตุช่วย:</b> " + E(bz.fav.join(" · ")) + "</p>" : "") +
      "<small>เกิดวัน" + E(a.thday || "") + " · ปี" + E(a.zodiac || "") + "</small>" +
      "<h3>นิสัยพื้นฐาน</h3>" + ((host.traits || []).map(function (t) { return '<p class="it"><small class="mute">' + E(t.src || "") + "</small>" + E(t.txt || "") + (t.plain ? "<small>" + E(t.plain) + "</small>" : "") + "</p>"; }).join("") || '<p class="mute">ไม่มีข้อมูล</p>') + "</div>" +
      '<div class="card"><h2>ผัง 4 เสา</h2><table style="text-align:center;width:100%"><tr>' + (bz.cols || []).map(function (c) { var g = c.gan || {}, z = c.zhi || {}; return "<td><small>" + E(c.name || "") + "</small><br><b style=\"font-size:20px\">" + E((g.ch || "") + (z.ch || "")) + "</b></td>"; }).join("") + "</tr></table>" +
      "<h3>วัยจร (10 ปี)</h3><div style=\"display:flex;gap:6px;overflow-x:auto\">" + (bz.luck || []).slice(0, 8).map(function (l) { var fav = (l.gan || {}).mark === "fav" || (l.zhi || {}).mark === "fav"; return '<div style="min-width:74px;border:1px solid ' + (fav ? "#2E7D4F" : "#E6E3DF") + ';border-radius:10px;padding:6px;text-align:center;background:#fff"><small>' + E(l.age || "") + "</small><br><b>" + E(((l.gan || {}).ch || "") + ((l.zhi || {}).ch || "")) + "</b></div>"; }).join("") + "</div></div>" +
      '<div class="card"><h2>สีและเลขเสริมเฮง</h2>' + Object.keys(lk.colors || {}).map(function (k) { return "<div><small>" + E(k) + "</small> " + (lk.colors[k] || []).map(function (x) { var hx = (lk.hex || {})[x]; return (hx ? '<span class="lk" style="background:' + E(hx) + ';border:1px solid #ccc"></span>' : "") + E(x) + " "; }).join("") + "</div>"; }).join("") +
      Object.keys(lk.nums || {}).map(function (k) { return "<div><small>เลข " + E(k) + " หลัก</small> <b>" + E((lk.nums[k] || []).slice(0, 4).join(" · ")) + "</b></div>"; }).join("") + (lk.bad && lk.bad.length ? "<p><b>เลขเลี่ยง:</b> " + E(lk.bad.join(" · ")) + "</p>" : "") + (lk.phone ? "<p>" + E(lk.phone) + "</p>" : "") + "</div></div>";
    $("pane").innerHTML = h;
  }

  /* ---------- ③ ดวง 2 (thai_tab) · ป้ายพรหมญาณทุกจุด = ทดลอง ---------- */
  function pane3() {
    var t = P.data && P.data.thai_tab; if (!t) return noData();
    if (t.err) { $("pane").innerHTML = '<div class="card"><div class="msg err">ดวงไทยคำนวณไม่ได้: ' + E(t.err) + "</div></div>"; return; }
    var s = t.summary, sel = LIT != null ? t.cols.filter(function (c) { return c.num === LIT; })[0] : null, L = ["วัน", "เดือน", "ปี"], bd = '<span class="bd">ทดลอง</span>';
    var grid = '<div class="grid7"><span></span>' + [1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<span class="rl" style="justify-content:center">ฐาน' + i + "</span>"; }).join("");
    t.rows.forEach(function (r, ri) { grid += '<span class="rl">แถว' + L[ri] + "</span>" + r.map(function (n) { return '<button class="nb' + (LIT === n ? " lit" : "") + '" data-n="' + n + '">' + n + "</button>"; }).join(""); });
    grid += '<span class="rl">ผลรวม</span>' + t.cols.map(function (c) { return '<div class="sm ' + (c.tone === "+" ? "tp" : c.tone === "-" ? "tm" : "") + (LIT === c.num ? " lit" : "") + '" data-n="' + c.num + '">' + c.sum + "</div>"; }).join("") + "</div>";
    var reads = (sel ? [sel] : t.cols).map(function (c) {
      return '<div class="rd"><b>เลข' + c.num + " · " + E(c.labels.join(" · ")) + "</b> " + bd + "<br><small>ผลรวม " + c.sum + (c.name ? " · " + E(c.name) : "") + " · ระดับ" + E(c.level) + "</small><div class=\"it\">" + (c.name ? E(c.name) + ": " + E(c.meaning) + ". " : "ผลรวมนี้ยังไม่มีชื่อเฉพาะ · ") + E(c.notes.join(" · ")) + "</div>" +
        (c.links.length ? '<div class="it"><small>กราฟชีวิต: ' + c.links.map(function (l) { return E(l.house) + " " + l.score; }).join(" · ") + "</small></div>" : "") + (c.warn ? '<div class="warn">' + E(c.warn) + "</div>" : "") + "</div>";
    }).join("");
    var tops = t.topics.map(function (tp) {
      return '<details class="tp"><summary><span class="lk ' + ({ g: "g", o: "y", r: "r" }[tp.dot] || "n") + '"></span><b>' + E(tp.name) + "</b>" + bd + '<span class="cl">' + E(tp.clarity) + "</span><br><small>" + E(tp.line) + "</small></summary>" +
        (tp.levels || []).map(function (l) { return l.open ? '<div class="sec"><b>เลเวล ' + l.lv + " · " + E(l.title) + "</b> " + bd + "<br>" + E(l.text) + "</div>" : '<div class="sec lock"><b>เลเวล ' + l.lv + " · " + E(l.title) + "</b> · เร็วๆ นี้</div>"; }).join("") +
        (tp.warn ? '<div class="warn">⚠︎ ' + E(tp.warn) + "</div>" : "") + "<div style=\"height:8px\"></div></details>";
    }).join("");
    $("pane").innerHTML = '<div class="two"><div><div class="card"><h2>สรุปดวงไทย ' + bd + "</h2><p><b>" + E(s.theme) + "</b></p><p><span class=\"lk g\"></span>แรงสุด: " + s.strong.map(function (i) { var c = t.cols[i]; return "เลข" + c.num + " " + E(c.labels.join("·")); }).join(" / ") + '</p><p><span class="lk y"></span>ต้องระวัง: ' + s.watch.map(function (i) { var c = t.cols[i]; return "เลข" + c.num + " " + E(c.labels.join("·")); }).join(" / ") + "</p><small>เกิดวัน" + E(t.meta.thday || "") + " · ปี" + E(t.meta.animal) + " · ราศี" + E(t.meta.zodiac) + "</small></div>" +
      '<div class="card"><h2>รายเรื่อง × เลเวล</h2>' + tops + "</div></div>" +
      '<div><div class="card"><h2>วางไพ่ ๗ ฐาน ' + bd + '</h2><small class="mute">แตะเลข ให้เลขเดียวกันสว่างทั้ง 3 แถว</small>' + grid + (sel ? '<button class="ghost sm" id="all7">ดูทุกคอลัมน์</button>' : "") + reads + '</div><p class="cp2">' + E(t.credit) + "</p></div></div>";
    document.querySelectorAll("[data-n]").forEach(function (b) { b.onclick = function () { LIT = +b.dataset.n; pane3(); }; });
    if ($("all7")) $("all7").onclick = function () { LIT = null; pane3(); };
  }

  /* ---------- ④ ลึก: ระดับแต่ละศาสตร์ + ป้ายชัด · ไม่มีคะแนนรวม · เตือนเงิน/สุขภาพเสมอ ---------- */
  function pane4() {
    var rd = P.data && P.data.readings; if (!rd) return noData();
    var tri = P.biz.tri, tt = P.data.thai_tab, h = '<div class="two">';
    Object.keys(TOPIC).forEach(function (k) {
      var r = rd[k]; if (!r) return;
      var ds = (r.parts || []).map(function (p) { return p.level || lvOf(p.score); });
      var triKey = tri && tri.triTopic === k ? tri : null; if (triKey) ds.push(triKey.tl);
      var cl = r.clarity || clar(ds);
      h += '<div class="rd"><b>' + E(TOPIC[k]) + '</b> <span class="cl">' + E(cl) + "</span>" + (triKey ? "" : ' <span class="cl">ยังไม่ได้เปิดไพ่</span>') + "<br>" + E(r.head || "") + "<div style=\"margin-top:6px\">" +
        (r.parts || []).map(function (p) {
          var lv = LVN[p.level || lvOf(p.score)], isTh = p.k === "th";
          return '<div class="step"><span class="pill2" style="background:' + COL[lv[1]] + '">' + E(p.name) + " · " + lv[0] + "</span>" + (isTh ? '<span class="bd">ทดลอง</span>' : "") + (p.items || []).map(function (it) { var l = LVN[it.tone] || LVN["~"]; return '<div class="it"><span class="lk ' + l[1] + '"></span>' + E(it.t) + "<small>" + E(it.so) + "</small></div>"; }).join("") + "</div>";
        }).join("") + (triKey ? '<div class="step"><span class="pill2" style="background:' + COL[LVN[triKey.tl][1]] + '">ไพ่ ๓ ใบ · ' + LVN[triKey.tl][0] + "</span><div class=\"it\">" + E(triKey.verdict) + "</div></div>" : "") + "</div>" +
        (r.agree === false || ds.some(function (d) { return d !== ds[0]; }) ? '<div class="it"><small>ศาสตร์ชี้ไม่ตรงกัน: ไทยกับจีนขัดกัน ' + (triKey ? "→ ใช้ไพ่ตัดสิน" : "→ ยังไม่ได้เปิดไพ่ตัดสิน ดูทั้งสองมุม") + "</small></div>" : "") +
        (k === "money" ? '<div class="warn">' + E(WARN.money) + "</div>" : "") + (k === "health" ? '<div class="warn">' + E(WARN.health) + "</div>" : "") +
        (r.warnings || []).map(function (w) { return '<div class="warn">⚠︎ ' + E(w.name) + " · " + E(w.sci_name) + ": " + E(w.so) + "</div>"; }).join("") + "</div>";
    });
    h += "</div>";
    if (tt && !tt.err) h += '<div class="card"><h2>คำเตือนจากกราฟชีวิต ' + '<span class="bd">ทดลอง</span></h2>' + tt.topics.filter(function (x) { return x.warn; }).map(function (x) { return '<div class="warn">⚠︎ ' + E(x.name) + ": " + E(x.warn) + "</div>"; }).join("") + "</div>";
    $("pane").innerHTML = '<div class="msg info">ไม่มีคะแนนรวม · ดูระดับของแต่ละศาสตร์เทียบกัน · ทุกศาสตร์เสียงเท่ากัน ขัดกันให้ไพ่ตัดสิน</div>' + h;
  }

  /* ---------- ⑤ เปิดไพ่ ๓ ใบ ---------- */
  function detect(q) {
    q = (q || "").replace(/\s/g, "");
    for (var i = 0; i < DECK.order.length; i++) { var k = DECK.order[i]; if (DECK.topics[k].kw.some(function (w) { return q.indexOf(w.replace(/\s/g, "")) > -1; })) return k; }
    return "general";
  }
  function score(cid, topic) {
    var c = DECK.cards.filter(function (x) { return x.id === cid; })[0], t = ["work", "money", "love", "health"].indexOf(topic) > -1 ? topic : "all";
    var rel = c.tones[t] - DECK.mean[t], s = 0.5 * DECK.hand[c.tone] + 0.5 * rel;
    return Math.round(Math.max(-2, Math.min(2, s)) * 100) / 100;
  }
  function tri(ids, tk) {   // ตรงกับ ask_engine.tri() ทุกขั้น
    var tt = DECK.topics[tk] ? DECK.topics[tk].tri : "all", cards = ids.map(function (id, i) {
      var c = DECK.cards.filter(function (x) { return x.id === id; })[0], s = score(id, tt);
      return { c: c, pos: DECK.pos[i][0], w: DECK.pos[i][1], s: s, tl: s >= 0.35 ? "+" : s <= -0.35 ? "-" : "~" };
    });
    var tot = cards.reduce(function (a, x) { return a + x.s * x.w; }, 0), v = tot >= 0.35 ? "บวก" : tot <= -0.35 ? "ลบ" : "กลาง";
    var c1 = cards[0], c2 = cards[1], c3 = cards[2], story = [
      "คำตอบหลัก (" + c1.c.name + "): " + c1.c.key, "ในใจผู้ถาม (" + c2.c.name + "): " + c2.c.key + (c2.tl === "-" ? " · ใจยังกังวล" : ""), "บทสรุป (" + c3.c.name + "): " + c3.c.key];
    var act = [];
    if (c1.tl === "+" && c3.tl === "-") { story.push("เริ่มดี แต่ใบสรุปเตือน → อย่าประมาท ทำตามคำแนะนำใบ ๓"); act.push("เริ่มลงมือได้ แต่ตั้งจุดตรวจกลางทาง อย่าประมาทตามที่ใบ ๓ เตือน"); }
    else if (c1.tl === "-" && c3.tl === "+") { story.push("ตอนนี้ติดขัด แต่ปลายทางคลี่คลาย → อดทนอีกนิด"); act.push("ตอนนี้อย่าฝืนเร่ง อดทนและทำของเล็กๆ ต่อเนื่อง ปลายทางดีขึ้น"); }
    else if (c1.tl === "+" && c3.tl === "+") { story.push("ใบหลักและใบสรุปดีทั้งคู่ → ไปต่อได้เต็มที่"); act.push("ไปต่อได้ ตั้งเป้าเล็กๆ ที่ทำให้เสร็จใน 7 วัน"); }
    else if (c1.tl === "-" && c3.tl === "-") { story.push("ใบหลักและใบสรุประวังทั้งคู่ → ชะลอ/ตั้งรับก่อน"); act.push("ชะลอการตัดสินใจใหญ่ ตั้งรับและเก็บข้อมูลก่อน"); }
    else act.push("ทำเป็นขั้นตอนทีละก้าว ยังไม่ฟันธงครั้งเดียว");
    act.push("ทำตามคำแนะนำใบที่ ๓ (" + c3.c.name + "): " + c3.c.key);
    var tp = tt; if (tp === "money" || tk === "money") act.push("เรื่องเงิน: กันเงินสำรองก่อน ไม่ตัดสินใจตามอารมณ์");
    if (tp === "health" || tk === "health") act.push("เรื่องสุขภาพ: ตรวจร่างกาย พักให้พอ (ดวงไม่ใช่การวินิจฉัย)");
    act.push("กลับมาเปิดไพ่เช็กอีกครั้งใน 7–14 วัน");
    return { cards: cards, verdict: v, tl: tot >= 0.35 ? "+" : tot <= -0.35 ? "-" : "~", story: story, act: act, triTopic: tt };
  }
  function shuffle() {
    var ids = DECK.cards.map(function (c) { return c.id; }), r = new Uint32Array(ids.length); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach(function (_, i) { r[i] = Math.random() * 4e9; });
    for (var i = ids.length - 1; i > 0; i--) { var j = r[i] % (i + 1), t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
    return ids;
  }
  var CIR = ["①", "②", "③"];
  function numOf(T, id) { var k = T.order ? T.order.indexOf(id) : -1; return k > -1 ? k + 1 : 0; }
  function cardHtml(c, i, big, num) {
    var tc = { "+": "t-p", "~": "t-m", "-": "t-n" }[c.tone];
    return '<div class="cd ' + tc + '"><div class="pos">' + CIR[i] + " ใบที่ " + (i + 1) + " · " + CARDNAME[i] + (num ? ' · <b class="no">เลข ' + num + "</b>" : "") + '</div><h3>' + E(c.name) + '</h3><div class="set">' + E(c.setName) + " · " + { "+": "ไพ่ดี", "~": "ไพ่กลาง/มีเงื่อนไข", "-": "ไพ่เตือน" }[c.tone] + "</div><p>" + E(c.key) + "</p></div>";
  }
  function pane5() {
    if (!DECK) { $("pane").innerHTML = '<div class="msg err">โหลดไพ่ไม่สำเร็จ (data/deck.json)</div>'; return; }
    var sv = P.biz.tri, h = "";
    if (sv && sv.ids && !T5) { T5 = { q: sv.q, topic: sv.topic, manual: true, order: null, pick: sv.ids.slice(), open: 3, saved: true }; }
    if (!T5) T5 = { q: "", topic: "general", manual: false, order: null, pick: [], open: 0 };
    var T = T5;
    h += '<div class="card"><h2>คำถามของคนนี้</h2><textarea id="q5" placeholder="เช่น ปีนี้ควรเปิดร้านใหม่ไหม">' + E(T.q) + '</textarea><label>หัวข้อ (เลือกเอง หรือพิมพ์คำถามให้ระบบเดา)</label><div class="topics">' +
      Object.keys(DECK.topics).map(function (k) { return '<button data-tp="' + k + '" class="' + (T.topic === k ? "on" : "") + '">' + E(DECK.topics[k].name) + "</button>"; }).join("") + "</div></div>";
    if (!T.order && !T.saved) h += '<div class="card"><button id="sh" class="full">🃏 สับไพ่ ๖๗ ใบ</button><p class="mute">ตั้งใจถามเรื่องเดียว แล้วเลือก ๓ ใบ · เปิดทีละใบ</p></div>';
    else if (!T.saved) h += '<div class="card"><h2>เลือกไพ่ ๓ ใบ · พิมพ์เลข 3 ตัวได้ (' + T.pick.length + "/3)</h2><small class=\"mute\">แตะใบที่คนดูบอกเลข หรือพิมพ์เลข ๓ ตัวด้านล่าง</small><div class=\"fan\">" + T.order.map(function (id, i) { var n = T.pick.indexOf(id); return '<button data-p="' + id + '" class="' + (n > -1 ? "sel" : "") + '"><span class="pn">' + (i + 1) + "</span>" + (n > -1 ? '<span class="ord">' + CIR[n] + "</span>" : "") + "</button>"; }).join("") + '</div><div class="row"><input id="mn" inputmode="numeric" placeholder="เช่น 12 45 7" autocomplete="off"><button id="mg">เปิดไพ่เลย</button></div><div id="mm" class="msg" style="display:none"></div><button class="ghost sm" id="sh">สับใหม่</button></div>';
    if (T.pick.length === 3) {
      var cs = T.pick.map(function (id) { return DECK.cards.filter(function (c) { return c.id === id; })[0]; });
      h += '<div class="slots">' + cs.map(function (c, i) { var nm = numOf(T, c.id); return i < T.open ? cardHtml(c, i, 0, nm) : '<div class="cd back"><div class="pos">' + CIR[i] + " ใบที่ " + (i + 1) + " · " + CARDNAME[i] + "</div>" + (nm ? '<div class="bigno">' + nm + "</div>" : "") + (i === T.open ? '<button data-op="' + i + '">เปิดใบที่ ' + (i + 1) + "</button>" : "<small>รอเปิดใบก่อนหน้า</small>") + "</div>"; }).join("") + "</div>";
      if (T.open === 3) {
        var r = tri(T.pick, T.topic), rd = (P.data && P.data.readings) || {}, key = r.triTopic, rr = rd[key] || rd.general, ds = [], names = [];
        ((rr && rr.parts) || []).forEach(function (p) { ds.push(p.level || lvOf(p.score)); names.push(p.name + " " + LVN[p.level || lvOf(p.score)][0]); });
        var thcn = ds.length === 2 && ds[0] !== ds[1];
        ds.push(r.tl); var cl = clar(ds), verdictLine = thcn ? "ไทยกับจีนขัดกัน → ใช้ไพ่ตัดสิน: " + r.verdict : "ไทย จีน ไพ่ เสียงเท่ากัน · ไพ่ออกทาง" + r.verdict;
        T.result = { q: T.q, topic: T.topic, triTopic: key, ids: T.pick.slice(), tl: r.tl, verdict: verdictLine, clarity: cl, at: new Date().toISOString() };
        h += '<div class="card"><h2>สรุปไพ่ ๓ ใบ · ' + E(TOPICS_NAME(T.topic)) + ' <span class="cl">' + E(cl) + '</span></h2><p><span class="lk ' + ({ "+": "g", "~": "y", "-": "r" }[r.tl]) + '"></span><b>' + E(verdictLine) + "</b></p>" +
          r.story.map(function (s) { return '<div class="it">' + E(s) + "</div>"; }).join("") + '<h3>เทียบศาสตร์ (เสียงเท่ากัน ไม่มีคะแนนรวม)</h3>' +
          ((rr && rr.parts) || []).map(function (p) { var l = LVN[p.level || lvOf(p.score)]; return '<span class="pill2" style="background:' + COL[l[1]] + '">' + E(p.name) + " · " + l[0] + (p.k === "th" ? " (ทดลอง)" : "") + "</span> "; }).join("") +
          '<span class="pill2" style="background:' + COL[LVN[r.tl][1]] + '">ไพ่ ๓ ใบ · ' + LVN[r.tl][0] + "</span>" + (rr ? "" : '<p class="mute">ยังไม่มีผลไทย/จีนให้เทียบ</p>') +
          '<h3>สิ่งที่ควรทำต่อ</h3>' + r.act.map(function (s) { return '<div class="it">• ' + E(s) + "</div>"; }).join("") +
          (key === "money" || T.topic === "money" ? '<div class="warn">' + E(WARN.money) + "</div>" : "") + (key === "health" || T.topic === "health" ? '<div class="warn">' + E(WARN.health) + "</div>" : "") +
          '<div class="warn" style="background:#F4EFE7;border-color:#E6E3DF">ดวงบอกจังหวะ ส่วนผลลัพธ์อยู่ที่การลงมือ · ไม่ใช่การรับประกัน</div>' +
          '<div class="row"><button id="sv">' + (T.saved ? "✅ บันทึกแล้ว" : "บันทึกผลไพ่") + '</button><button class="ghost" id="nw">จับใหม่</button></div></div>';
      }
    }
    h += '<p class="cp2">' + E(DECK.credit) + " · การ์ดนี้ออกแบบเอง คำสรุปเป็นของ In Your Head ไม่ใช่คำทำนายต้นฉบับ</p>";
    $("pane").innerHTML = h;
    $("q5").oninput = function () { T.q = this.value; if (!T.manual) { var k = detect(T.q); if (k !== T.topic) { T.topic = k; document.querySelectorAll("[data-tp]").forEach(function (b) { b.className = b.dataset.tp === k ? "on" : ""; }); } } };
    document.querySelectorAll("[data-tp]").forEach(function (b) { b.onclick = function () { T.topic = b.dataset.tp; T.manual = true; if (T.open === 3 && !T.saved) { pane5(); } else document.querySelectorAll("[data-tp]").forEach(function (x) { x.className = x.dataset.tp === T.topic ? "on" : ""; }); }; });
    if ($("sh")) $("sh").onclick = function () { T.order = shuffle(); T.pick = []; T.open = 0; T.saved = false; pane5(); };
    document.querySelectorAll("[data-p]").forEach(function (b) { b.onclick = function () { var id = b.dataset.p, i = T.pick.indexOf(id); if (i > -1) T.pick.splice(i, 1); else if (T.pick.length < 3) T.pick.push(id); T.open = 0; pane5(); }; });
    function goNums() {
      var m = $("mm"), ns = ($("mn").value.match(/\d+/g) || []).map(Number), bad = function (t) { m.style.display = "block"; m.className = "msg err"; m.textContent = t; };
      if (ns.length !== 3) return bad("ต้องพิมพ์เลข 3 ตัว (ตอนนี้ " + ns.length + ")");
      if (ns.some(function (n) { return n < 1 || n > T.order.length; })) return bad("เลขต้องอยู่ระหว่าง 1–" + T.order.length);
      if (ns[0] === ns[1] || ns[0] === ns[2] || ns[1] === ns[2]) return bad("เลขซ้ำกัน ต้องคนละใบ");
      T.pick = ns.map(function (n) { return T.order[n - 1]; }); T.open = 3; pane5();
    }
    if ($("mg")) { $("mg").onclick = goNums; $("mn").onkeydown = function (e) { if (e.key === "Enter") goNums(); }; }
    document.querySelectorAll("[data-op]").forEach(function (b) { b.onclick = function () { T.open = +b.dataset.op + 1; pane5(); }; });
    if ($("nw")) $("nw").onclick = function () { T5 = { q: "", topic: "general", manual: false, order: null, pick: [], open: 0 }; pane5(); };
    if ($("sv") && !T.saved) $("sv").onclick = function () { P.biz.tri = T.result; T.saved = true; saveBiz(); pane5(); };
  }
  boot();
})();
