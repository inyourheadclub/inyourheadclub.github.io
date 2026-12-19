/* ห้องบัญชาการ · แท็บในหน้าแอดมิน · อ่านจาก ops_live + ops_feed (เฉพาะแอดมิน · RLS) · [command-room]
   CR.render(el, live, feed) แยกจากการดึงข้อมูล เพื่อทดสอบหน้าตาด้วยข้อมูลตัวอย่างได้ */
(function () {
  var REPORT = "https://claude.ai/artifact/TbrqVzXkMaFHzi16n7vgNW";
  var CR = window.CR = {};
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function num(n) { return Number(n).toLocaleString("th-TH"); }
  function mil(n) { return n == null ? null : (n >= 1e9 ? (n / 1e9).toFixed(2) + " พันล้าน" : (n / 1e6).toFixed(1) + " ล้าน"); }
  var LABEL = { red: "รอท่านพี่/ติด", yellow: "เฝ้าดู", green: "ปกติ", gray: "อ่านไม่ได้" };
  function pill(l) { return '<span class="cr-pill ' + l + '">' + LABEL[l] + "</span>"; }
  function ago(ms) { var m = Math.round(ms / 60000); return m < 1 ? "เมื่อสักครู่" : m < 60 ? m + " นาทีที่แล้ว" : Math.round(m / 60) + " ชม.ที่แล้ว"; }
  function hhmm(s) { return new Date(s).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }); }
  function card(k, v, s, lv) { return '<div class="cr-n ' + lv + '"><div class="k">' + k + '</div><div class="v' + (v == null ? " na" : "") + '">' + (v == null ? "อ่านไม่ได้" : String(v).replace(/ (ล้าน|พันล้าน)$/, '<span class="u"> $1</span>')) + '</div><div class="s">' + s + "</div>" + pill(lv) + "</div>"; }
  function book(p) {
    var st = p.saved == null ? '<span class="mute">วัดไม่ได้</span>' : "≈ " + String(mil(p.saved)).replace(/ (ล้าน|พันล้าน)$/, '<span class="u"> $1</span>');
    var f = function (x) { return x == null ? "-" : (p.metric.indexOf("ส่วนแบ่ง") === 0 ? Math.round(x * 100) + "%" : mil(x)); };
    return "<tr><td><b>" + e(p.name) + "</b><br><small>เริ่ม " + e(p.since) + " · " + e(p.metric) + (p.base == null && p.now == null ? "" : "<br>ค่าฐาน " + f(p.base) + " → ตอนนี้ " + f(p.now)) + (p.note ? "<br>" + e(p.note) : "") + '</small></td><td class="n">' + st + "</td></tr>";
  }
  var ST = { same: ["✅", "green", "เท่ากัน"], diff: ["⚠️", "yellow", "ต่าง"], missing: ["❌", "red", "ยังไม่มี"] };
  function prow(x) { var a = ST[x.status] || ["•", "gray", ""]; return '<div class="cr-row"><span class="d ' + a[1] + '"></span><div class="x"><b>' + a[0] + " " + e(x.topic) + "</b><small>IYH: " + e(x.iyh) + " · NEX: " + e(x.nex) + (x.note ? " · " + e(x.note) : "") + "</small></div></div>"; }
  /* กล่อง "2 อาณาจักรเท่ากันไหม" · อ่านจาก data.parity (ประชุมเลขาเขียน reports/sync/parity-latest.json) · สรุปก่อน แตะดูลึก */
  function parityBox(p) {
    if (!p) return '<div class="cr-sec"><h3>2 อาณาจักรเท่ากันไหม</h3><div class="cr-row"><span class="d gray"></span><div class="x">ยังไม่มีผลเทียบ<small>รอประชุมเลขาจันทร์รอบแรก</small></div></div></div>';
    var c = p.counts || {}, rows = p.rows || [], todo = rows.filter(function (x) { return x.status !== "same"; }), ok = rows.filter(function (x) { return x.status === "same"; });
    var h = '<div class="cr-sec"><h3>2 อาณาจักรเท่ากันไหม</h3><div class="cr-par"><span class="cr-pill green">✅ เท่ากัน ' + num(c.same || 0) + '</span> <span class="cr-pill yellow">⚠️ ต่าง ' + num(c.diff || 0) + '</span> <span class="cr-pill red">❌ ยังไม่มี ' + num(c.missing || 0) + "</span></div>";
    h += '<div class="cr-parn">เทียบเมื่อ ' + e(p.date || "-") + " · รอบ" + (p.tier === "light" ? "เบา" : "หนัก") + (p.summary ? " · " + e(p.summary) : "") + "</div>";
    h += todo.length ? todo.map(prow).join("") : '<div class="cr-row"><span class="d green"></span><div class="x">เท่ากันทุกข้อ</div></div>';
    if (p.send_to_nex && p.send_to_nex.length) h += '<details class="cr-det"><summary>ที่ต้องฝาก B1 (' + p.send_to_nex.length + ")</summary>" + p.send_to_nex.map(function (x) { return '<div class="cr-row"><span class="d yellow"></span><div class="x">' + e(x) + "</div></div>"; }).join("") + "</details>";
    if (ok.length) h += '<details class="cr-det"><summary>ข้อที่เท่ากัน (' + ok.length + ")</summary>" + ok.map(prow).join("") + "</details>";
    return h + "</div>";
  }
  /* กล่อง "ผังไลฟ์บอลแมนยู" · data.football (ตัวเก็บอ่านจากไฟล์นัดของคลังระบบ) */
  var WDN = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
  function footballBox(f) {
    if (!f || !f.next || !f.next.length) return "";
    var h = '<div class="cr-sec"><h3>ผังไลฟ์บอลแมนยู</h3>';
    h += f.next.map(function (x) {
      var t = new Date(x.at), hm = ("0" + t.getHours()).slice(-2) + ":" + ("0" + t.getMinutes()).slice(-2), d = WDN[t.getDay()] + " " + t.getDate() + "/" + (t.getMonth() + 1);
      return '<div class="cr-row"><span class="d ' + (x.live ? "green" : "gray") + '"></span><div class="x"><b>' + d + " · " + hm + " แมนยู vs " + e(x.opp) + "</b><small>" + (x.live ? "ไลฟ์ · เปิด 30 นาทีก่อนเตะ" : "ไม่ไลฟ์" + (x.why ? " · " + e(x.why) : "")) + (x.tbc ? " · รอยืนยันเวลา" : "") + " · " + e(x.comp) + "</small></div></div>";
    }).join("");
    h += '<div class="cr-parn">ส่งผังเข้ากลุ่มล่าสุด ' + (f.sent ? e(f.sent.slice(0, 16).replace("T", " ")) : "-") + " · จันทร์ 12:00 ส่งผังสัปดาห์ · เวลาเตะเปลี่ยนส่งใหม่ทันที</div></div>";
    return h;
  }
  /* กล่อง "เครดิต GPU" · data.gpu (ตัวเก็บอ่านไฟล์สถานะรายชั่วโมง) · ไม่มีคีย์ RunPod บนหน้านี้ · เตือน = แดง + ขึ้นบนสุด */
  function gpuBox(g) {
    if (!g) return "";
    var al = g.alerts || [], bad = al.length > 0;
    var cr = g.credit_usd == null ? "ไม่ทราบ" : "$" + Number(g.credit_usd).toFixed(2);
    var h = '<div class="cr-sec cr-gpu' + (bad ? " bad" : "") + '"><h3>💳 เครดิต GPU</h3>';
    h += '<div class="cr-gbig"><b>' + cr + '</b><span>เหลือ</span></div>';
    if (bad) h += al.map(function (x) { return '<div class="cr-row"><span class="d red"></span><div class="x"><b>' + e(x) + "</b></div></div>"; }).join("");
    h += '<div class="cr-parn">คาดว่าเครดิตหมด ' + (g.runout_date ? e(g.runout_date) : "ยังไม่มีอัตราใช้จริง") +
      " · Pod " + (g.pod_open ? "เปิดอยู่" : "ไม่มีที่เปิด") + " · เช็กล่าสุด " + (g.checked_at ? e(String(g.checked_at).replace("T", " ")) : "-") +
      (g.source ? "<br>" + e(g.source) : "") + "</div></div>";
    return h;
  }
  /* กล่อง "รอท่านพี่ตอบ" · คอลัมน์ key=nat ของ data.backlog · อยู่บนสุดของห้องบัญชาการ */
  function natBox(b) {
    var c = ((b && b.cols) || []).filter(function (x) { return x.key === "nat"; })[0];
    if (!c || !(c.items || []).length) return "";
    return '<div class="cr-sec" id="cr-nat"><h3>⚠️ รอท่านพี่ตอบ (' + c.items.length + ") <small>อัปเดต " + e(b.updated || "-") + "</small></h3>" +
      c.items.map(function (x, i) { return '<div class="cr-row"><span class="d red"></span><div class="x"><b>' + (i + 1) + ". " + e(x.t) + "</b>" + (x.n ? "<small>" + e(x.n) + "</small>" : "") + "</div></div>"; }).join("") + "</div>";
  }
  /* กล่อง "งานค้าง" 3 ช่อง · data.backlog (ตัวเก็บอ่าน ops/backlog.json) */
  function backlogBox(b) {
    if (!b || !b.cols) return "";
    var h = '<div class="cr-sec"><h3>งานค้าง' + (b.updated ? ' <small>อัปเดต ' + e(b.updated) + "</small>" : "") + '</h3><div class="cr-bl">';
    h += b.cols.filter(function (c) { return c.key !== "nat"; }).map(function (c) {
      return '<div class="cr-blc"><h4><span class="d ' + e(c.color || "gray") + '"></span>' + e(c.title) + " (" + (c.items || []).length + ")</h4>" +
        (c.items || []).map(function (x) { return '<div class="cr-bli"><b>' + e(x.t) + "</b>" + (x.n ? "<small>" + e(x.n) + "</small>" : "") + "</div>"; }).join("") + "</div>";
    }).join("");
    return h + "</div></div>";
  }
  /* กล่อง "วันนี้" · data.today_box (ตัวเก็บสร้างจากข้อมูลชุดเดียวกับแท็บตารางงาน) · แตะไปแท็บตาราง */
  function todayBox(b) {
    if (!b) return "";
    var today = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    var h = '<div class="sc-todaybox"><h3><span>วันนี้' + (b.date !== today ? " <small>(ข้อมูลของ " + e(b.date) + ")</small>" : "") + '</span><a href="#sch/w:">ตารางงาน ›</a></h3>';
    h += (b.items || []).map(function (x) { return '<a class="cr-row" href="#sch/' + e(x.go) + '"><span class="d ' + e(x.level) + '"></span><div class="x">' + e(x.text) + '</div><span class="w">›</span></a>'; }).join("") || '<a class="cr-row" href="#sch/d:"><span class="d green"></span><div class="x">ไม่มีเรื่องรอท่านพี่</div></a>';
    return h + "</div>";
  }
  /* กล่อง "กำลังทำ / รอท่านพี่" · data.board (ops/collect/board.py) · ทุกแถวมีป้ายสถานะ · งานที่เสร็จ/ปิดแล้วไม่ส่งมา · เวลานับถึงตอนตัวเก็บอ่าน */
  var BST = { fail: ["red", "ล้ม"], wait: ["yellow", "รอท่านพี่"], doing: ["blue", "กำลังทำ"], unknown: ["gray", "ไม่ทราบ"] };
  function when(s, ref) { var a = new Date(s), b = new Date(ref); return (a.toDateString() === b.toDateString() ? "" : a.getDate() + "/" + (a.getMonth() + 1) + " ") + hhmm(s); }
  function dur(m) { m = Math.max(0, Math.round(m)); return m < 60 ? m + " นาที" : Math.floor(m / 60) + " ชม." + (m % 60 ? " " + (m % 60) + " นาที" : ""); }
  function brow(x, ref) {
    var a = BST[x.state] || BST.unknown, l = [];
    if (x.state === "doing") {
      l.push("<b>เริ่ม " + when(x.started, ref) + " · ทำมา " + dur((new Date(ref) - new Date(x.started)) / 60000) + "</b>");
      if (x.sub || x.idle >= 10) l.push(e([x.sub, x.idle >= 10 ? "เงียบมา " + dur(x.idle) : ""].filter(Boolean).join(" · ")));
      if (x.order && x.order !== x.title) l.push("สั่งล่าสุด: " + e(x.order));
    } else if (x.state === "wait") {
      if (x.sub) l.push("รอ: " + e(x.sub));
      if (x.at) l.push("ถามเมื่อ " + when(x.at, ref));
    } else if (x.state === "fail") {
      l.push("<b>ล้มเมื่อ " + when(x.at, ref) + "</b> · " + e(x.sub));
      if (x.kind === "task") {
        l.push(x.fixing ? "มีคนดูแล้ว: " + e(x.fixing) : "ยังไม่มีใครแจ้งว่ากำลังแก้");
        if (x.running) l.push("กำลังรันรอบใหม่ ยังไม่รู้ผล"); else if (x.next) l.push("รอบถัดไป " + when(x.next, ref) + " · ผ่านแล้วแถวนี้หายเอง");
      }
    }
    var more = x.kind === "session" ? '<details class="cr-more"><summary>ยอดสะสมทั้งเซสชัน</summary><small>' + num(x.turns) + " รอบคุย · อายุ " + dur(x.minutes) + " · " + mil(x.tokens) + " โทเค็น</small></details>" : "";
    return '<div class="cr-row cr-b ' + a[0] + '"><div class="x"><span class="cr-pill ' + a[0] + '">' + a[1] + '</span><span class="n">' + e(x.title) + "</span>" + l.map(function (s) { return "<small>" + s + "</small>"; }).join("") + more + "</div></div>";
  }
  function boardBox(rows, live) {
    var h = '<div class="cr-sec"><h3>กำลังทำ / รอท่านพี่</h3>';
    if (!rows) return h + '<div class="cr-row"><span class="d gray"></span><div class="x">อ่านสถานะงานไม่ได้<small>รอตัวเก็บรอบใหม่</small></div></div></div>';
    h += rows.length ? rows.map(function (x) { return brow(x, live.updated_at); }).join("") : '<div class="cr-row"><span class="d green"></span><div class="x">ไม่มีงานค้างอยู่ตอนนี้</div></div>';
    return h + '<div class="cr-parn">งานที่เสร็จหรือปิดแล้วซ่อนเอง</div></div>';
  }
  /* กล่อง "งานล้ม" · data.radar (ops/collect/incidents.py · เรดาร์ทุก 15 นาที) · ล้ม · กำลังแก้ (ตั้งแต่กี่โมง) · แก้แล้ว 48 ชม. */
  function radarRow(x, col, ref) {
    var l = [], color = col === "fail" ? (x.nat ? "yellow" : "red") : col === "fixing" ? "blue" : "green";
    var tag = col === "fail" ? (x.nat ? "รอท่านพี่" : "ล้ม") : col === "fixing" ? "กำลังแก้" : "แก้แล้ว";
    if (col === "fail") { l.push((x.since ? "ล้มเมื่อ " + when(x.since, ref) : "") + (x.count > 1 ? " · " + x.count + " ครั้ง" : "")); l.push(e(x.nat && x.ask ? x.ask : x.cause)); }
    if (col === "fixing") { l.push("<b>ตั้งแต่ " + when(x.since, ref) + " · " + dur((new Date(ref) - new Date(x.since)) / 60000) + "</b>"); l.push(e([x.note, x.root ? "ต้นเหตุ: " + x.root : x.cause].filter(Boolean).join(" · "))); }
    if (col === "fixed") { l.push("เมื่อ " + when(x.since, ref) + (x.how ? " · " + e(x.how) : "")); if (x.root) l.push("ต้นเหตุ: " + e(x.root)); if (x.guard) l.push("กันซ้ำ: " + e(x.guard)); }
    return '<div class="cr-row cr-b"><div class="x"><span class="cr-pill ' + color + '">' + tag + '</span><span class="n">' + (x.test ? "🧪 " : "") + e(x.title) + "</span>" + l.filter(Boolean).map(function (s) { return "<small>" + s + "</small>"; }).join("") + "</div></div>";
  }
  function radarBox(r, ref) {
    if (!r) return "";
    var h = '<div class="cr-sec cr-radar"><h3>งานล้ม</h3><div class="cr-par"><span class="cr-pill ' + (r.fail.length ? "red" : "green") + '">ล้ม ' + r.fail.length + '</span> <span class="cr-pill ' + (r.fixing.length ? "blue" : "gray") + '">กำลังแก้ ' + r.fixing.length + '</span> <span class="cr-pill green">แก้แล้ว ' + r.fixed.length + "</span></div>";
    if (!r.alive) h += '<div class="cr-row"><span class="d yellow"></span><div class="x"><b>' + (r.off ? "เรดาร์ปิดอยู่" : "เรดาร์เงียบ") + "</b><small>ข้อความล้มเด้งเข้า Telegram ตามเดิม · เช็กล่าสุด " + (r.beat ? when(r.beat, ref) : "-") + "</small></div></div>";
    h += r.fail.map(function (x) { return radarRow(x, "fail", ref); }).join("") + r.fixing.map(function (x) { return radarRow(x, "fixing", ref); }).join("");
    if (!r.fail.length && !r.fixing.length) h += '<div class="cr-row"><span class="d green"></span><div class="x">ไม่มีงานล้มค้าง</div></div>';
    if (r.fixed.length) h += '<details class="cr-more"><summary>แก้แล้ว / ผ่านเอง ใน 48 ชม. (' + r.fixed.length + ")</summary>" + r.fixed.map(function (x) { return radarRow(x, "fixed", ref); }).join("") + "</details>";
    return h + '<div class="cr-parn">เรดาร์เช็กทุก 15 นาที' + (r.beat ? " · ล่าสุด " + when(r.beat, ref) : "") + "</div></div>";
  }
  /* กล่อง "เวลาไปไหน" · data.timebox (ops/collect/timebox.py · คำนวณใหม่ทุกจันทร์ · ตัวเลขรวมเท่านั้น) · เขียว = ดีขึ้น แดง = แย่ลง */
  var TB = [["awake", "รอท่านพี่ (ช่วงตื่น)", -1], ["sleep", "ช่วงหลับ 00–08 น.", -1], ["comp", "คอมรันงาน", 1], ["ai", "AI คิด", 0]];
  var MON = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  function span(p) { var a = new Date(p.from), b = new Date(p.to); return a.getDate() + (a.getMonth() === b.getMonth() ? "" : " " + MON[a.getMonth()]) + "–" + b.getDate() + " " + MON[b.getMonth()]; }
  function diff(now, was, good, unit) {
    if (was == null || now == null) return '<span class="cr-td mute">ไม่มีค่าเทียบ</span>';
    var d = Math.round((now - was) * 10) / 10;
    if (!d) return '<span class="cr-td mute">เท่าเดิม</span>';
    return '<span class="cr-td ' + (!good ? "mute" : d * good > 0 ? "up" : "dn") + '">' + (d > 0 ? "▲" : "▼") + " " + Math.abs(d) + (unit || "") + "</span>";
  }
  function timeBox(t) {
    if (!t || !t.cur) return '<div class="cr-sec"><h3>เวลาไปไหน</h3><div class="cr-row"><span class="d gray"></span><div class="x">ยังอ่านไม่ได้<small>รอตัวเก็บรอบใหม่</small></div></div></div>';
    var c = t.cur, p = t.prev, wait = c.pct.awake + c.pct.sleep, was = p ? p.pct.awake + p.pct.sleep : null;
    var h = '<div class="cr-sec cr-time"><h3>เวลาไปไหน <small>' + e(span(c)) + (t.baseline ? " · ฐานสัปดาห์แรก" : "") + "</small></h3>";
    h += '<div class="cr-thead">งานนั่งรอ <b>' + wait + "%</b> " + diff(wait, was, -1, " จุด") + (p ? "<small>เทียบ " + e(span(p)) + " ที่ " + was + "%</small>" : "") + "</div>";
    h += '<div class="cr-tbar" role="img" aria-label="สัดส่วนเวลา 4 ส่วน">' + TB.map(function (k) { return '<i class="' + k[0] + '" style="width:' + c.pct[k[0]] + '%"></i>'; }).join("") + "</div>";
    h += TB.map(function (k) { return '<div class="cr-trow"><i class="' + k[0] + '"></i><span class="n">' + k[1] + "</span><b>" + c.pct[k[0]] + "%</b>" + diff(c.pct[k[0]], p && p.pct[k[0]], k[2], " จุด") + "</div>"; }).join("");
    h += '<div class="cr-trow"><i></i><span class="n">รอบแก้ต่องาน 1 ชิ้น</span><b>' + (c.rounds == null ? "-" : c.rounds) + "</b>" + diff(c.rounds, p && p.rounds, -1, "") + "</div>";
    var cl = c.clips;
    h += '<details class="cr-more"><summary>นับยังไง / ตัวเลขดิบ</summary><small>' +
      "งานที่สั่ง " + num(c.sessions) + " เซสชัน รวม " + num(Math.round(c.hours)) + " ชม.-เซสชัน (งานขนานกันบวกกัน) · รอนานสุด " + c.longest_wait_h + " ชม." +
      (cl ? " · การ์ดคลิปส่งให้กด " + cl.sent + " ใบ สั่งแก้ " + cl.fix + " ครั้ง" : "") + (c.fails ? " · งานล้มที่จดไว้ " + c.fails + " ครั้ง (เริ่มจดไม่ครบสัปดาห์)" : "") +
      "<br>นับจากบันทึกเซสชันบนคอม ตั้งแต่ข้อความแรกถึงข้อความสุดท้าย · รองานเบื้องหลังนับเป็นคอมไม่เกิน 2 ชม." +
      "<br>ไม่นับงานตั้งเวลาที่รันนอกเซสชัน · รอบแก้นับจากคำว่า แก้ ไม่ผ่าน ทำใหม่ จึงเป็นค่าประมาณ</small></details>";
    return h + '<div class="cr-parn">เขียว = ดีขึ้น · แดง = แย่ลง · เทา = ไม่ตัดสิน · อัปเดตทุกจันทร์</div></div>';
  }
  CR.render = function (el, live, feed) {
    var d = live && live.data || {}, c = d.cards || {}, t = c.tokens, r = c.revenue, k = c.tasks, age = live ? Date.now() - new Date(live.updated_at).getTime() : null;
    var stale = age == null || age > 40 * 60000, lv = !live ? "gray" : stale ? "yellow" : (d.level || "green");
    var h = '<div class="cr"><div class="cr-bar"><span class="cr-dot ' + (stale ? "yellow" : "green") + '"></span><b>ห้องบัญชาการ</b><span class="t">' +
      (live ? (stale ? "ข้อมูลเก่า · " : "สด · ") + "อัปเดต " + hhmm(live.updated_at) + " (" + ago(age) + ")" : "ยังไม่มีข้อมูล") + "</span></div>";
    h += natBox(d.backlog);
    h += radarBox(d.radar, live && live.updated_at);
    h += todayBox(d.today_box);
    if (window.KB) h += KB.box({ clips: d.clips, board: d.board, backlog: d.backlog, feed: live.done || feed || [] }, Date.now());
    if (d.gpu && d.gpu.alerts && d.gpu.alerts.length) h += gpuBox(d.gpu);
    h += '<div class="cr-sum">' + (live ? e(d.summary || "") : "ตัวเก็บตัวเลขยังไม่เคยเขียนข้อมูล") + (d.errors && d.errors.length ? "<small>อ่านไม่ได้บางส่วน: " + e(d.errors.join(" · ")) + "</small>" : "") + "</div>";
    h += '<div class="cr-grid">';
    h += card("โทเค็นวันนี้", t ? mil(t.today) : null, t ? "เซสชันวันนี้ " + t.sessions_today + " · เฉลี่ย 7 วัน " + mil(t.avg7) : "", t ? t.level : "gray");
    h += card("รายได้วันนี้", r ? "฿" + num(r.today) : null, r ? "เดือนนี้ ฿" + num(r.month) : "", r ? "green" : "gray");
    h += card("ออเดอร์เดือนนี้", r ? num(r.orders_month) : null, r ? "สมาชิกที่จ่ายแล้ว " + num(r.members_paid) + " · วันนี้ " + num(r.orders_today) : "", r ? "green" : "gray");
    h += card("งานตั้งเวลา", k ? k.ok + "/" + k.total : null, k ? (k.fail.length ? "ติด: " + e(k.fail.join(", ")) : "ปกติทั้งหมดที่เคยรัน") + (k.never ? " · ยังไม่เคยรัน " + k.never : "") : "", k ? (k.fail.length ? "red" : "green") : "gray");
    h += "</div>";
    h += timeBox(d.timebox);
    feed = feed || [];
    var done = feed.filter(function (x) { return x.kind === "done"; }).slice(0, 8);
    h += '<div class="cr-cols"><div class="cr-sec"><h3>เพิ่งเสร็จ</h3>' + (done.length ? done.map(function (x) { return '<div class="cr-row"><span class="d green"></span><div class="x">' + e(x.title) + "<small>" + e(x.detail || "") + '</small></div><span class="w">' + hhmm(x.at) + "</span></div>"; }).join("") : '<div class="cr-row"><span class="d gray"></span><div class="x">ยังไม่มีงานเสร็จวันนี้</div></div>') + "</div>";
    h += boardBox(d.board, live) + "</div>";
    if (!(d.gpu && d.gpu.alerts && d.gpu.alerts.length)) h += gpuBox(d.gpu);
    h += backlogBox(d.backlog);
    h += footballBox(d.football);
    h += parityBox(d.parity);
    if (d.playbook) h += '<div class="cr-sec"><h3>สมุดวิธีประหยัด <small>(ตัวเลขทั้งหมดเป็นค่าประมาณ)</small></h3><table class="cr-book">' + d.playbook.map(book).join("") + '</table></div><div class="cr-note">ค่าฐาน = เฉลี่ยเซสชันที่เริ่ม 1–14 ธ.ค. · ประหยัดสะสมนับเป็นโทเค็นเทียบกับถ้าไม่เปลี่ยนวิธี</div>';
    h += '<div class="cr-foot"><a href="' + REPORT + '" target="_blank" rel="noopener">รายงานเช้า</a></div></div>';
    el.innerHTML = h;
  };
  CR.load = async function (el) {
    /* ดึงเฉพาะคีย์ที่หน้านี้ใช้ · ก้อน data.schedule (ตาราง+ภาพปก) ใหญ่ ให้แท็บตารางงานดึงเอง · เพิ่มคีย์ใหม่ใน data ต้องเพิ่มชื่อที่นี่ */
    var K = ["level", "summary", "errors", "cards", "board", "gpu", "backlog", "football", "parity", "playbook", "today_box", "radar", "timebox"];
    var r = await Promise.all([sb.q("ops_live", "id=eq.1&select=updated_at,clips:data->schedule->clips," + K.map(function (k) { return k + ":data->" + k; }).join(",")), sb.q("ops_feed", "order=at.desc&limit=50"), sb.q("ops_feed", "kind=eq.done&order=at.desc&limit=200").catch(function () { return null; })]);
    var row = r[0][0] || null, live = row;
    if (row && !row.data) { live = { updated_at: row.updated_at, data: { clips: row.clips } }; K.forEach(function (k) { live.data[k] = row[k]; }); }
    if (live && r[2]) live.done = r[2];
    CR.render(el, live, r[1]);
  };
})();
