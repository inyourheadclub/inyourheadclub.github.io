/* กระดานคัมบังแบบอ่านอย่างเดียว (ขั้น 1) · [command-room] · ใช้ข้อมูล ops_live/ops_feed ชุดเดิม ไม่มีปุ่มย้ายการ์ด
   KB.model(data, now) = จัดการ์ดลง 5 ท่อ (แยกจากหน้าตา เพื่อทดสอบได้) · data = {clips, board, backlog, feed}
   กติกา: ไม่รู้ = "ไม่ทราบ" ห้ามเดา · ท่อไหนข้อมูลไม่ครบบอกไว้ใต้หัวท่อ · เวลาคลิป = เวลาที่ตัวผลิตอัปเดตขั้นล่าสุด */
(function (g) {
  var KB = g.KB = {};
  var LANES = [
    { k: "queue", t: "รอคิว", warn: 24, note: "คลิปตามแผน คิวเสียง/ตัดต่อ งานที่ติดหรือพักไว้ · รอบถัดไปของงานตั้งเวลาที่ปกติยังไม่ได้แสดง" },
    { k: "doing", t: "กำลังทำ", warn: 6, note: "เซสชันที่ยังทำอยู่ คลิปที่กำลังผลิต และรายการงานค้างช่องกำลังทำ" },
    { k: "qc", t: "ตรวจ QC", warn: 6, note: "แสดงเฉพาะคลิปที่ไม่ผ่านด่านหรือถูกสั่งแก้ · ยังไม่มีข้อมูลว่าด่านไหนกำลังตรวจอยู่ตอนนี้" },
    { k: "nat", t: "รอท่านพี่", warn: 24, note: "คลิปรอกดผ่าน/รอข้อมูล คำถามจากเซสชัน และรายการรอท่านพี่" },
    { k: "done", t: "เสร็จ", note: "คลิปที่ลงวันนี้ และงานที่บันทึกลงคลังโค้ดวันนี้ · เซสชันที่จบแล้วไม่มีข้อมูลแยก" }
  ];
  KB.LANES = LANES;
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ms(s) { if (!s) return null; if (!/(Z|[+-]\d\d:?\d\d)$/.test(s)) s += "+07:00"; var t = Date.parse(s); return isNaN(t) ? null : t; }
  function th(t) { return new Date(t + 7 * 36e5).toISOString(); }
  function day(t) { return th(t).slice(0, 10); }
  function when(t, now) { var s = th(t); return (day(t) === day(now) ? "" : +s.slice(8, 10) + "/" + +s.slice(5, 7) + " ") + s.slice(11, 16); }
  function dur(h) { return h < 1 ? Math.max(0, Math.round(h * 60)) + " นาที" : h < 48 ? Math.floor(h) + " ชม." : Math.floor(h / 24) + " วัน"; }
  var AI = "ai", PEOPLE = "p", UNKNOWN = "u";

  KB.model = function (d, now) {
    var cols = {}, today = day(now), tmr = day(now + 864e5), from = day(now - 6 * 864e5), oldStuck = 0;
    LANES.forEach(function (l) { cols[l.k] = []; });
    function put(k, c) { cols[k].push(c); }
    (d.board || []).forEach(function (x) {
      if (x.state === "doing") put("doing", { title: x.title, w: AI, who: "เซสชัน", state: x.sub || "กำลังทำ", since: ms(x.started), sl: "เริ่ม" });
      else if (x.state === "wait") put("nat", { title: x.title, w: PEOPLE, who: "ท่านพี่", state: x.sub ? "รอ: " + x.sub : "รอคำตอบ", since: ms(x.at), sl: x.at ? "ถามเมื่อ" : "" });
      else if (x.state === "fail") put("queue", x.kind === "task"
        ? { title: x.title, w: AI, who: "งานตั้งเวลา", bad: "ล้ม", state: (x.fixing ? "มีคนดูแล้ว: " + x.fixing : "ยังไม่มีใครแจ้งว่ากำลังแก้") + (x.next ? " · รอบถัดไป " + when(ms(x.next), now) : ""), since: ms(x.at), sl: "ล้มเมื่อ" }
        : { title: x.title, w: AI, who: "เซสชัน", bad: "ล้ม", state: x.sub, since: ms(x.at), sl: "ล้มเมื่อ" });
    });
    (d.clips || []).forEach(function (c) {
      var slot = ms(c.date + "T" + String(c.time).slice(0, 5) + ":00"), s = c.status, since = ms(c.since);
      var card = { title: c.title, slot: (c.date === today ? "" : +c.date.slice(8, 10) + "/" + +c.date.slice(5, 7) + " ") + c.time, href: "#sch/c:" + c.date + "_" + c.time, w: AI, who: "ตัวผลิตคลิป", state: c.why || "", since: since, sl: "อัปเดตขั้นล่าสุด" };
      var recent = c.date >= from && c.date <= tmr;
      if (s === "wait") { card.w = PEOPLE; card.who = "ท่านพี่"; card.state = "รอกดผ่าน" + (c.why ? " · " + c.why : ""); card.sl = "ส่งให้กด"; put("nat", card); return; }
      if (s === "posted") { if (c.date === today) { card.since = null; card.sl = ""; put("done", card); } return; }
      if (!recent) return;
      if (s === "input") { if (c.date >= today) { card.w = PEOPLE; card.who = /ท่านพี่ข้าว/.test(c.why || "") ? "ท่านพี่ / ท่านพี่ข้าว" : "ท่านพี่"; put("nat", card); } return; }
      if (s !== "plan" && s !== "making" && s !== "stuck") return;
      if (s === "plan" && c.date < today) return;
      if (c.stage === "qa_wait" || c.stage === "review_fix") { card.bad = c.stage === "review_fix" ? "สั่งแก้" : "ไม่ผ่าน"; put("qc", card); }
      else if (s === "stuck") { if (c.date < today) { oldStuck++; return; } card.bad = "ติด"; put("queue", card); }
      else if (s === "plan") { card.state = "ตามแผน ยังไม่เริ่ม"; card.who = "ตัวผลิตคลิป"; put("queue", card); }
      else if (c.stage === "queued") put("queue", card);
      else if (c.stage === "voice_wait") { card.state = "รอคิวเสียง/ตัดต่อ" + (c.why ? " · " + c.why : ""); put("queue", card); }
      else put("doing", card);
      if (slot != null && slot < now) card.missed = true;
    });
    ((d.backlog && d.backlog.cols) || []).forEach(function (col) {
      var k = { nat: "nat", doing: "doing", open: "queue", hold: "queue" }[col.key];
      if (!k) return;
      (col.items || []).forEach(function (x) {
        put(k, { title: x.t, w: k === "nat" ? PEOPLE : UNKNOWN, who: k === "nat" ? "ท่านพี่" : "", state: (col.key === "hold" ? "พักไว้ทำทีหลัง" : "จากรายการงานค้าง") + (x.n ? " · " + x.n : ""), since: null, list: d.backlog.updated || "" });
      });
    });
    if (oldStuck) put("queue", { title: "คลิปติดจากวันก่อนๆ " + oldStuck + " คลิป", w: AI, who: "ตัวผลิตคลิป", bad: "ติด", state: "แตะเพื่อดูรายการ", href: "#sch/f:stuck", since: null, nosince: true });
    (d.feed || []).forEach(function (x) {
      var t = ms(x.at);
      if (x.kind === "done" && t != null && day(t) === today) put("done", { title: x.title, w: UNKNOWN, who: "", state: "บันทึกลงคลัง " + (x.detail || ""), since: t, sl: "เสร็จ" });
    });
    var late = 0;
    LANES.forEach(function (l) {
      cols[l.k].forEach(function (c) {
        if (l.warn && c.since != null && (now - c.since) / 36e5 >= l.warn) c.old = Math.floor((now - c.since) / 36e5);
        if (c.old != null || c.missed) late++;
      });
      cols[l.k].sort(function (a, b) {
        if (l.k === "done") return (b.since || 0) - (a.since || 0);
        return (!!b.bad - !!a.bad) || ((b.old || 0) - (a.old || 0)) || ((a.since || 9e15) - (b.since || 9e15));
      });
    });
    return { cols: cols, late: late };
  };

  function card(c, now) {
    var who = c.w === AI ? "AI · " + c.who : c.w === PEOPLE ? "คน · " + c.who : "ผู้ถือ: ไม่ทราบ";
    var time = c.since != null ? (c.sl || "เวลา") + " " + when(c.since, now) + (c.sl === "เสร็จ" ? "" : " · " + dur((now - c.since) / 36e5) + "ที่แล้ว")
      : c.nosince || c.sl === "" ? "" : "เข้าท่อเมื่อ: ไม่ทราบ" + (c.list ? " · รายการอัปเดต " + c.list : "");
    var warn = (c.bad ? '<span class="kb-w bad">' + e(c.bad) + "</span>" : "") + (c.missed ? '<span class="kb-w bad">เลยเวลาลง</span>' : "") + (c.old != null ? '<span class="kb-w old">ค้าง ' + dur(c.old) + "</span>" : "");
    var tag = c.href ? "a" : "div";
    return "<" + tag + ' class="kb-c' + (c.bad || c.missed ? " bad" : "") + '"' + (c.href ? ' href="' + e(c.href) + '"' : "") + ">" + (warn ? '<div class="kb-ws">' + warn + "</div>" : "") +
      '<div class="kb-t">' + (c.slot ? "<b>" + e(c.slot) + "</b> " : "") + e(c.title) + "</div>" + (c.state ? '<div class="kb-s">' + e(c.state) + "</div>" : "") +
      '<div class="kb-m"><span class="kb-who ' + c.w + '">' + e(who) + "</span>" + (time ? "<span>" + e(time) + "</span>" : "") + "</div></" + tag + ">";
  }
  var SHOWN = 6;
  KB.html = function (data, now, lane) {
    var m = KB.model(data, now), on = m.cols[lane] ? lane : "nat";
    var h = '<div class="kb"><div class="kb-nav">' + LANES.map(function (l) { return '<button type="button" data-kb="' + l.k + '" class="' + (on === l.k ? "on " : "") + l.k + '"><b>' + m.cols[l.k].length + "</b><span>" + l.t + "</span></button>"; }).join("") + "</div>";
    h += '<div class="kb-sum">' + (m.late ? "⚠️ ค้างนานหรือเลยเวลา " + m.late + " ใบ" : "ไม่มีการ์ดค้างเกินเวลา") + " · ดูอย่างเดียว ยังย้ายการ์ดไม่ได้</div>";
    var bad = (data.board || []).filter(function (x) { return x.state === "unknown"; });
    if (!data.board) h += '<div class="kb-sum">อ่านสถานะเซสชัน/งานตั้งเวลาไม่ได้ (ไม่ทราบ)</div>';
    if (!data.clips) h += '<div class="kb-sum">อ่านตารางคลิปไม่ได้ (ไม่ทราบ)</div>';
    if (bad.length) h += '<div class="kb-sum">' + bad.map(function (x) { return e(x.title); }).join("<br>") + "</div>";
    h += '<div class="kb-cols">' + LANES.map(function (l) {
      var a = m.cols[l.k];
      return '<section class="kb-col ' + l.k + (on === l.k ? " on" : "") + '" data-col="' + l.k + '"><h4>' + l.t + " <small>" + a.length + '</small></h4><p class="kb-n">' + l.note + "</p>" +
        (a.length ? a.slice(0, SHOWN).map(function (c) { return card(c, now); }).join("") : '<div class="kb-empty">ไม่มีการ์ด</div>') +
        (a.length > SHOWN ? '<details class="kb-more"><summary>ดูอีก ' + (a.length - SHOWN) + " ใบ</summary>" + a.slice(SHOWN).map(function (c) { return card(c, now); }).join("") + "</details>" : "") + "</section>";
    }).join("") + "</div></div>";
    return h;
  };
  /* กล่องภาพรวมในห้องบัญชาการ: สรุปก่อน แตะท่อไหนไปกระดานท่อนั้น */
  KB.box = function (data, now) {
    var m = KB.model(data, now);
    return '<div class="cr-sec"><h3>กระดานงาน</h3><div class="kb kb-box"><div class="kb-nav">' + LANES.map(function (l) { return '<a class="' + l.k + '" href="#sch/k:' + l.k + '"><b>' + m.cols[l.k].length + "</b><span>" + l.t + "</span></a>"; }).join("") +
      '</div><div class="kb-sum">' + (m.late ? "⚠️ ค้างนานหรือเลยเวลา " + m.late + " ใบ" : "ไม่มีการ์ดค้างเกินเวลา") + " · แตะตัวเลขเพื่อดูการ์ด</div></div></div>";
  };
  if (g.document) g.document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("button[data-kb]");
    if (!b) return;
    var box = b.closest(".kb"), k = b.dataset.kb;
    box.querySelectorAll("button[data-kb]").forEach(function (x) { x.classList.toggle("on", x === b); });
    box.querySelectorAll("[data-col]").forEach(function (x) { x.classList.toggle("on", x.dataset.col === k); });
    KB.lane = k;
  });
})(typeof window !== "undefined" ? window : globalThis);
