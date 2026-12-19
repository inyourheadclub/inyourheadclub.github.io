/* ตารางงาน (ตารางอาณาจักร) · แท็บในหน้าแอดมิน · [schedule-tab]
   สั่งงานคลิปที่รอกดผ่าน: ส่งแถวลง ops_requests (แอดมิน insert ได้อย่างเดียว) → สคริปต์บนคอม (ops/requests/apply.py) กดแทนทางเดียวกับ Telegram ทุก 1 นาที
   ข้อมูลชุดเดียว = ops_live.data.schedule (ตัวเก็บ ops/collect/schedule.py ทุก 15 นาที · เฉพาะแอดมิน · RLS)
   มุมมองอยู่ใน hash: #sch/q: m:2026-12 w:วันจันทร์ d:วัน c:วัน_เวลา s: x: f:สถานะ t:
   SCH.render(el, row) แยกจากการดึงข้อมูล เพื่อทดสอบหน้าตาด้วยข้อมูลตัวอย่างได้ · คลาสทุกตัวขึ้นต้น sc- (ไม่ชนหน้าอื่น) */
(function () {
  var SCH = window.SCH = {};
  var TH = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."], MO = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  var MOF = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
  var SN = { posted: "ลงแล้ว", wait: "รอกดผ่าน", input: "รอข้อมูลท่านพี่", stuck: "ติด", making: "กำลังทำ", plan: "ตามแผน", empty: "ข้าม/ว่าง" };
  var SH = { kh: "เก่งและเฮงได้", sb: "สาบานรีวิว", zt: "Zombie Talk" };
  var ET = { live: "ไลฟ์", ball: "บอล", "class": "คลาส", meet: "ประชุม", off: "หยุด", task: "วัดผล" };
  var P = { youtube: "YouTube", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok" };
  var PS = { posted: "ลงแล้ว", hold: "พักไว้", scheduled: "ตั้งเวลาแล้ว", cancelled: "ยกเลิก" };
  var D = null, TODAY = "", byDay = {}, evDay = {}, byId = {}, EL = null, ROW = null, fetched = 0;
  var REQ = null, UI = {}, polled = 0;   // REQ = คำสั่งที่ส่งไปแล้ว (null = อ่านไม่ได้ → ไม่โชว์ปุ่ม) · UI = กล่องยืนยันที่เปิดอยู่
  var RS = { new: ["plan", "ส่งแล้ว"], doing: ["making", "กำลังทำ"], done: ["posted", "เสร็จ"], failed: ["wait", "ไม่สำเร็จ"] };

  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dd(s) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function add(s, n) { var d = dd(s); d.setDate(d.getDate() + n); return iso(d); }
  function mon(s) { return add(s, -((dd(s).getDay() + 6) % 7)); }
  function lab(s, w) { var d = dd(s); return (w === false ? "" : TH[d.getDay()] + " ") + d.getDate() + " " + MO[d.getMonth()]; }
  function link(v) { return "#sch/" + v; }
  function bkk() { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); }

  function prepare(data) {
    D = data; TODAY = bkk(); byDay = {}; evDay = {}; byId = {};
    D.clips.forEach(function (c) { c.id = c.date + "_" + c.time; byId[c.id] = c; (byDay[c.date] = byDay[c.date] || []).push(c); });
    D.events.forEach(function (v) { (evDay[v.date] = evDay[v.date] || []).push(v); });
  }
  function count(a) { var o = { posted: 0, wait: 0, input: 0, stuck: 0, making: 0, plan: 0, empty: 0 }; a.forEach(function (c) { o[c.status]++; }); return o; }
  function done(o) { return o.posted + o.wait + o.making; }
  function mbar(a) { var o = count(a), n = a.length || 1; return '<div class="sc-mbar">' + ["posted", "wait", "making", "stuck", "input", "empty"].map(function (k) { return o[k] ? '<i class="s-' + k + '" style="width:' + o[k] / n * 100 + '%"></i>' : ""; }).join("") + "</div>"; }
  function pill(c) { return '<span class="sc-pill s-' + c.status + '">' + SN[c.status] + "</span>"; }
  function tags(s) { return (evDay[s] || []).map(function (v) { return '<span class="sc-tag ' + v.type + '">' + e((v.time ? v.time + " " : "") + v.title) + "</span>"; }).join(" "); }
  function cellTags(s) {
    return (evDay[s] || []).map(function (v) {
      var t = /แอด/.test(v.title) ? "แอด" : ET[v.type];
      var more = v.type === "ball" ? v.time + '<span class="sc-wide"> ' + e(v.title.replace("ไลฟ์บอล ", "")) + "</span>" : "";
      return '<span class="sc-tag ' + v.type + '">' + t + (more ? "<br>" + more : "") + "</span>";
    }).join("");
  }
  function legend() { return '<div class="sc-leg">' + ["posted", "wait", "input", "stuck", "making", "plan", "empty"].map(function (k) { return '<span><i class="sc-dot s-' + k + '"></i> ' + SN[k] + "</span>"; }).join("") + "</div>"; }
  function img(c) { return c.proj && D.thumbs[c.proj]; }
  function thumb(c) { return img(c) ? '<img class="sc-th" alt="" src="' + img(c) + '">' : '<span class="sc-th sc-no">ไม่มี<br>ภาพ</span>'; }
  function clipRow(c, withDate) { return '<a class="sc-row" href="' + link("c:" + c.id) + '"><span class="sc-t">' + (withDate ? dd(c.date).getDate() + " " + MO[dd(c.date).getMonth()] + "<br>" : "") + e(c.time) + "</span>" + thumb(c) + '<div class="sc-x"><div class="sc-tt">' + e(c.title) + "</div><small>" + SH[c.show] + " · " + e(c.series) + "</small>" + pill(c) + (c.why ? "<small>" + e(c.why) + "</small>" : "") + "</div></a>"; }
  function evRow(v) { return '<div class="sc-row"><span class="sc-t">' + e(v.time || "ทั้งวัน") + '</span><div class="sc-x"><span class="sc-tag ' + v.type + '">' + ET[v.type] + "</span> <b>" + e(v.title) + "</b><small>" + e([v.end ? "ถึง " + v.end : "", v.note, v.who].filter(Boolean).join(" · ")) + "</small></div></div>"; }
  function stuckSince() { return add(TODAY, -6); }
  function appts() { return D.events.filter(function (v) { return v.date >= TODAY && v.date <= add(TODAY, 6) && /^(live|ball|class|meet)$/.test(v.type); }); }
  function kpis() {
    var C = D.clips, w = C.filter(function (c) { return c.status === "wait"; }).length,
      t = C.filter(function (c) { return c.date === TODAY && c.status === "input"; }).length,
      s = C.filter(function (c) { return c.status === "stuck" && c.date >= stuckSince(); }).length;
    var k = function (cls, n, text, v) { return '<a class="sc-kpi ' + cls + '" href="' + link(v) + '"><i>' + n + "</i><small>" + text + " ›</small></a>"; };
    return '<div class="sc-kpis">' + k("sc-red", w, "คลิปรอท่านพี่กดผ่าน", "f:wait") + k("sc-red", t, "ช่องวันนี้รอข้อมูลท่านพี่", "f:input") +
      k("sc-org", s, "คลิปที่ระบบติด", "f:stuck") + k("sc-grn", appts().length, "นัดใน 7 วัน (ไลฟ์ บอล คลาส ประชุม)", "t:") + "</div>";
  }
  function card(head, body, extra) { return '<div class="sc-card' + (extra || "") + '">' + (head ? "<h3>" + head + "</h3>" : "") + body + "</div>"; }
  function nav(prev, next, title) { return '<h3 class="sc-nav"><a class="sc-go" href="' + link(prev) + '">‹ ก่อน</a><span>' + title + '</span><a class="sc-go" href="' + link(next) + '">ถัดไป ›</a></h3>'; }

  /* ไตรมาส: เดือนนี้ + 3 เดือนถัดไป · ระดับความแน่นอนคำนวณจากแผนเดือน */
  function vQ() {
    var lock = "", draft = "";
    D.themes.forEach(function (w) { if (w.draft) { if (w.to > draft) draft = w.to; } else if (w.to > lock) lock = w.to; });
    var say = (lock ? "แผนล็อกถึง " + lab(lock, false) : "ยังไม่มีแผนล็อก") + (draft ? " · ร่างถึง " + lab(draft, false) : "") + " · หลังจากนั้นยังไม่มีแผนรายสัปดาห์";
    var y = +TODAY.slice(0, 4), m0 = +TODAY.slice(5, 7) - 1, cols = "";
    for (var i = 0; i < 4; i++) {
      var d = new Date(y, m0 + i, 1), m = iso(d).slice(0, 7);
      var ev = D.events.filter(function (v) { return v.date.slice(0, 7) === m; });
      var th = D.themes.filter(function (w) { return w.from.slice(0, 7) === m; }), cl = D.clips.filter(function (c) { return c.date.slice(0, 7) === m; });
      var nd = th.filter(function (w) { return w.draft; }).length;
      var state = !th.length ? "ยังไม่มีแผน" : !nd ? "แผนล็อก" : nd === th.length ? "ร่าง" : "ล็อกบางสัปดาห์";
      var chips = ev.length ? '<div class="sc-chips">' + ["live", "ball", "class", "meet"].map(function (t) { return '<span class="sc-tag ' + t + '">' + ET[t] + " " + ev.filter(function (v) { return v.type === t; }).length + "</span>"; }).join("") + "</div>" : "";
      var rows = th.length ? th.map(function (w) { return '<div class="sc-row sc-slim"><span class="sc-t sc-t2">' + dd(w.from).getDate() + "–" + dd(w.to).getDate() + '</span><div class="sc-x">' + e(w.theme) + (w.draft ? ' <span class="sc-pill s-plan">ร่าง</span>' : "") + "</div></div>"; }).join("")
        : '<div class="sc-row"><div class="sc-x">ยังไม่มีแผนรายสัปดาห์ของเดือนนี้<small>ไม่เดา</small></div></div>';
      cols += '<a class="sc-card" href="' + link("m:" + m) + '"><h3>' + MOF[d.getMonth()] + "<small>" + state + " ›</small></h3>" + chips + rows + (cl.length ? '<small class="sc-gry">หัวข้อคลิปลงตารางแล้ว ' + cl.length + " ช่อง</small>" : "") + "</a>";
    }
    return '<div class="sc-say">' + say + '</div><div class="sc-four">' + cols + "</div>";
  }

  /* เดือน */
  function vM(m) {
    m = m || TODAY.slice(0, 7);
    var first = m + "-01", y = +m.slice(0, 4), mm = +m.slice(5), last = m + "-" + new Date(y, mm, 0).getDate(), h = "";
    for (var s = mon(first); s <= last; s = add(s, 7)) {
      for (var i = 0; i < 7; i++) {
        var x = add(s, i);
        if (x.slice(0, 7) !== m) { h += '<div class="sc-cell sc-out"></div>'; continue; }
        var a = byDay[x] || [];
        h += '<a class="sc-cell' + (x === TODAY ? " sc-now" : "") + (x < TODAY ? " sc-past" : "") + '" href="' + link("d:" + x) + '"><div class="sc-d">' + dd(x).getDate() + "</div>" + cellTags(x) +
          '<div class="sc-ct">' + (a.length ? (x <= TODAY ? done(count(a)) + "/" + a.length : a.length + " แผน") : "") + (a.length && x <= TODAY ? mbar(a) : "") + "</div></a>";
      }
    }
    return card("", nav("m:" + iso(new Date(y, mm - 2, 1)).slice(0, 7), "m:" + iso(new Date(y, mm, 1)).slice(0, 7), MOF[mm - 1] + " " + (y + 543)) +
      '<div class="sc-cal">' + ["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"].map(function (x) { return '<div class="sc-hd">' + x + "</div>"; }).join("") + h + "</div>", " sc-month") +
      '<div class="sc-leg"><span>ตัวเลข: วันที่ผ่านมา = ทำได้/ทั้งหมด · วันข้างหน้า = จำนวนตามแผน · แตะวันเพื่อดูละเอียด</span></div>' + legend();
  }

  /* สัปดาห์ */
  function vW(w) {
    w = w || mon(TODAY);
    var th = D.themes.filter(function (t) { return t.from === w; })[0], all = [], h = "";
    for (var i = 0; i < 7; i++) {
      var x = add(w, i), a = byDay[x] || [], o = count(a); all = all.concat(a);
      h += '<div class="sc-card' + (x === TODAY ? " sc-today-day" : "") + '"><h3><a href="' + link("d:" + x) + '">' + lab(x) + (x === TODAY ? " · วันนี้" : "") + '</a><small><a href="' + link("d:" + x) + '">' + (a.length ? (x <= TODAY ? done(o) + "/" + a.length + " ทำได้" : a.length + " คลิป") : "") + ' ›</a></small></h3><div class="sc-chips">' + tags(x) + '</div><div class="sc-strip">' +
        a.map(function (c) { return '<a class="s-' + c.status + '" href="' + link("c:" + c.id) + '" aria-label="' + e(c.time + " " + SN[c.status]) + '"></a>'; }).join("") + '</div><div class="sc-mini">' +
        a.map(function (c) { return '<a href="' + link("c:" + c.id) + '"><i class="s-' + c.status + '"></i><div>' + e(c.time + " " + c.title) + "</div></a>"; }).join("") + "</div></div>";
    }
    var s = count(all), cov = all.filter(img).slice(-7).reverse();
    var top = "";
    if (w === mon(TODAY) && D.top.length) top = card("คลิปที่คนดูเยอะช่วงนี้<small>ยอด YouTube ณ " + lab(D.topAsOf, false) + "</small>", D.top.map(function (v) { return '<div class="sc-row"><span class="sc-t sc-views">' + Number(v.views).toLocaleString("th-TH") + '</span><div class="sc-x"><div class="sc-tt">' + e(v.title) + "</div><small>" + lab(v.date, false) + (v.privacy !== "public" ? " · ตอนนี้ไม่เป็นสาธารณะ" : "") + "</small></div></div>"; }).join("") + '<small class="sc-gry">ยอดดูมีถึงวันที่เก็บล่าสุดเท่านั้น คลิปใหม่กว่านั้นยังไม่จัดอันดับ</small>');
    return card("", nav("w:" + add(w, -7), "w:" + add(w, 7), lab(w, false) + " – " + lab(add(w, 6), false)) +
      '<div class="sc-center">' + (th ? e(th.theme) + " · " : "") + "แผน " + all.length + " คลิป" + (w <= TODAY ? " · ลงแล้ว " + s.posted + " · รอกด " + s.wait + " · ติด " + s.stuck : "") + "</div>") + legend() +
      '<div class="sc-week7">' + h + "</div>" +
      (cov.length ? card("คลิปที่ทำแล้วสัปดาห์นี้<small>แตะเพื่อดู</small>", '<div class="sc-covers">' + cov.map(function (c) { return '<a href="' + link("c:" + c.id) + '"><img alt="" src="' + img(c) + '">' + pill(c) + "<span>" + e(c.title) + "</span></a>"; }).join("") + "</div>") : "") + top;
  }

  /* วัน */
  function vD(s) {
    s = s || TODAY;
    var a = byDay[s] || [], ev = evDay[s] || [], o = count(a);
    var items = ev.map(function (v) { return { t: v.time || "00:00", h: evRow(v) }; }).concat(a.map(function (c) { return { t: c.time, h: clipRow(c) }; })).sort(function (x, y) { return x.t < y.t ? -1 : x.t > y.t ? 1 : 0; });
    var half = Math.ceil(items.length / 2), col = function (l) { return l.length ? '<div class="sc-card">' + l.map(function (i) { return i.h; }).join("") + "</div>" : ""; };
    return card("", nav("d:" + add(s, -1), "d:" + add(s, 1), lab(s) + (s === TODAY ? " · วันนี้" : "")) +
      '<div class="sc-chips sc-mid">' + (ev.length ? tags(s) : '<span class="sc-tag off">ไม่มีนัด</span>') + "</div>" +
      (a.length ? '<div class="sc-strip">' + a.map(function (c) { return '<a class="s-' + c.status + '" href="' + link("c:" + c.id) + '" aria-label="' + e(c.time) + '"></a>'; }).join("") + '</div><div class="sc-center sc-gry">คลิป ' + a.length + " ช่อง" + (s <= TODAY ? " · ทำได้ " + done(o) + " · รอข้อมูล " + o.input + " · ติด " + o.stuck + " · ข้าม " + o.empty : " ตามแผน") + "</div>" : "")) +
      (items.length ? '<div class="sc-two">' + col(items.slice(0, half)) + col(items.slice(half)) + "</div>" : card("", "ยังไม่มีข้อมูลของวันนี้ ไม่เดา"));
  }

  /* สั่งงานคลิป: ปุ่มขึ้นเฉพาะคลิปที่ส่งการ์ดให้กดแล้วและยังไม่มีผล (c.rv) */
  function reqLine(q) {
    var s = RS[q.status] || RS.new, late = q.status === "new" && Date.now() - new Date(q.created_at).getTime() > 3 * 60000;
    var say = q.status === "new" ? (late ? "คอมยังไม่รับคำสั่ง อาจปิดอยู่ · ค้างเกิน 24 ชม. จะไม่ถูกทำ" : "รอคอมรับคำสั่ง (ภายใน 1–2 นาที)") : q.status === "doing" ? "คอมกำลังทำ" : q.result || "";
    return '<div class="sc-row"><div class="sc-x"><span class="sc-pill s-' + s[0] + '">' + s[1] + "</span> " + (q.action === "approve" ? "✅ ผ่าน" : "✏️ สั่งแก้") + "<small>" + e(say) + (q.note ? "<br>จุดแก้: " + e(q.note) : "") + "</small></div></div>";
  }
  function actions(c) {
    var id = c.rid || (c.rv && c.rv.id), mine = (REQ || []).filter(function (q) { return q.review_id === id && !q.is_test; });
    var cur = c.rv ? mine.filter(function (q) { return q.review_sent === c.rv.sent; })[0] : mine[0];
    var h = cur ? reqLine(cur) : "";
    if (!c.rv || c.status !== "wait") return h || (c.status === "wait" ? "<div>ยังไม่มีการ์ดรุ่นปัจจุบันให้กด (รอการ์ดใหม่) จึงสั่งจากหน้านี้ไม่ได้</div>" : "<div>คลิปนี้ไม่ได้รอกดผ่าน จึงไม่มีอะไรให้สั่ง</div>");
    if (REQ === null) return "<div>อ่านสถานะคำสั่งไม่ได้ตอนนี้ · กดใน Telegram ไปก่อน</div>";
    if (cur && cur.status !== "failed") return h;
    var err = UI.id === c.id && UI.err ? '<div class="sc-warn">ส่งคำสั่งไม่ได้: ' + e(UI.err) + "</div>" : "", off = UI.busy ? " disabled" : "";
    var btn = function (act, cls, t) { return '<button type="button" class="sc-btn ' + cls + '" data-sc="' + act + '"' + off + ">" + t + "</button>"; };
    if (UI.id === c.id && UI.mode === "approve") return h + err + '<div class="sc-confirm"><b>ยืนยันผ่านคลิปนี้?</b><div>' +
      (c.rv.q ? "ผ่านแล้วระบบจะลงคิว และ<b>โพสต์สาธารณะ</b>ตามเวลาช่อง" : "ผ่านแล้วถือว่าอนุมัติให้<b>ลงสาธารณะ</b> · คลิปนี้ไม่ผูกกับช่องผลิต ระบบอาจไม่ลงคิวเอง") +
      '</div><small>ภาพปกไม่ใช่ทั้งคลิป ดูคลิปใน Telegram หรือ Drive ก่อนถ้ายังไม่ได้ดู</small><div class="sc-btns">' + btn("send-approve", "sc-ok", "ยืนยันผ่าน") + btn("cancel", "", "ยกเลิก") + "</div></div>";
    if (UI.id === c.id && UI.mode === "fix") return h + err + '<div class="sc-confirm"><b>สั่งแก้อะไร</b><textarea class="sc-note" maxlength="500" rows="4" placeholder="บอกจุดที่ต้องแก้">' + e(UI.note || "") +
      '</textarea><small>คลิปจะถูกกันไม่ให้ลง · ระบบยังไม่แก้ให้เอง ต้องสั่งเสี่ยวเอ้อในแชตให้แก้ตามข้อความนี้</small><div class="sc-btns">' + btn("send-fix", "sc-bad", "ส่งสั่งแก้") + btn("cancel", "", "ยกเลิก") + "</div></div>";
    return h + err + '<div class="sc-btns">' + btn("approve", "sc-ok", "✅ ผ่าน") + btn("fix", "sc-bad", "✏️ สั่งแก้") + "</div>";
  }
  function redraw() { if (alive() && onTab()) SCH.render(EL, ROW, true); }
  async function fetchReq() {
    try { REQ = await sb.q("ops_requests", "select=id,created_at,handled_at,action,review_id,review_sent,status,result,note,is_test&order=created_at.desc&limit=100"); }
    catch (x) { REQ = null; }
    polled = Date.now();
  }
  async function send(c, action) {
    var note = action === "fix" ? String(UI.note || "").trim() : "";
    if (action === "fix" && !note) { UI.err = "พิมพ์จุดที่ต้องแก้ก่อน"; redraw(); return; }
    if (UI.busy) return;
    UI.busy = true; UI.err = ""; redraw();
    try { await sb.insMin("ops_requests", { action: action, review_id: c.rv.id, review_sent: c.rv.sent, review_msg: c.rv.msg, note: note }); UI = {}; }
    catch (x) { UI.busy = false; UI.err = x.message || "ลองใหม่อีกครั้ง"; }
    await fetchReq(); redraw();
  }
  function onClick(ev) {
    var b = ev.target.closest && ev.target.closest("[data-sc]"); if (!b) return;
    var c = byId[route()[1]], a = b.getAttribute("data-sc"); if (!c || !c.rv) return;
    if (a === "approve" || a === "fix") UI = { id: c.id, mode: a, note: "" };
    else if (a === "cancel") UI = {};
    else return send(c, a.slice(5));
    redraw();
  }
  function onType(ev) { if (ev.target.classList && ev.target.classList.contains("sc-note")) UI.note = ev.target.value; }

  /* คลิป */
  function vC(id) {
    var c = byId[id];
    if (!c) return card("", 'ไม่พบคลิปนี้ในข้อมูลชุดล่าสุด · <a class="sc-go" href="' + link("w:") + '">กลับหน้าสัปดาห์</a>');
    return '<p><a class="sc-go" href="' + link("d:" + c.date) + '">‹ ' + lab(c.date) + '</a></p><div class="sc-two"><div class="sc-card sc-center">' +
      (img(c) ? '<img class="sc-big" alt="ภาพปก" src="' + img(c) + '">' : '<div class="sc-th sc-no sc-bigno">ยังไม่มีภาพปก<br>ในข้อมูลชุดนี้</div>') + "</div><div>" +
      '<div class="sc-card">' + pill(c) + ' <span class="sc-gry">' + lab(c.date) + " " + e(c.time) + '</span><div class="sc-title">' + e(c.title) + "</div><div>" + SH[c.show] + " · " + e(c.series) + "</div>" +
      (c.why ? '<div class="sc-row"><div class="sc-x">สถานะ<small>' + e(c.why) + "</small></div></div>" : "") +
      Object.keys(c.plats).map(function (k) { return '<div class="sc-row sc-slim"><div class="sc-x">' + e(P[k] || k) + "</div><span>" + e(PS[c.plats[k]] || c.plats[k]) + "</span></div>"; }).join("") + "</div>" +
      card("สั่งงานคลิปนี้", actions(c)) + "</div></div>";
  }

  /* กรองตามสถานะ */
  function vF(k) {
    var a = D.clips.filter(function (c) { return c.status === k && (k === "wait" || (k === "input" ? c.date === TODAY : c.date >= stuckSince())); });
    var sent = k === "wait" ? (REQ || []).filter(function (q) { return !q.is_test; }).slice(0, 5) : [];
    return '<div class="sc-say">' + e(SN[k] || k) + " " + a.length + " คลิป" + (k === "wait" && a.length ? " · แตะคลิปเพื่อผ่านหรือสั่งแก้" : "") + "</div>" + card("", a.map(function (c) { return clipRow(c, true); }).join("") || "ไม่มี") +
      (sent.length ? card("คำสั่งจากหน้าเว็บล่าสุด", sent.map(reqLine).join("")) : "");
  }

  /* ซีรีส์ต่อเนื่อง */
  function vS() {
    var g = {}, from = mon(TODAY) < "2026-12-15" ? "2026-12-15" : mon(TODAY), to = add(mon(TODAY), 13);
    D.clips.forEach(function (c) { if (c.date >= from && c.date <= to && c.show !== "zt") { var k = c.show + "|" + c.series; (g[k] = g[k] || []).push(c); } });
    var rows = Object.keys(g).map(function (k) { var a = g[k], past = a.filter(function (c) { return c.date <= TODAY; }), ok = past.filter(function (c) { return /^(posted|wait|making)$/.test(c.status); }).length; return { k: k, a: a, ok: ok, n: past.length }; })
      .sort(function (x, y) { return (x.n ? x.ok / x.n : 2) - (y.n ? y.ok / y.n : 2); });
    var br = rows.filter(function (r) { return r.n && !r.ok; }).length;
    var fs = D.series ? card(e(D.series.name) + " · แผนซีรีส์<small>ตอนที่ประกาศไว้ท้ายคลิป</small>", D.series.episodes.map(function (x) {
      var s = { done: ["posted", "ทำแล้ว"], done_awaiting_approval: ["wait", "รอกดผ่าน"], next: ["making", "คิวถัดไป"], planned: ["plan", "แผน"], planned_announced: ["plan", "ประกาศแล้ว"] }[x.status] || ["plan", x.status];
      return '<div class="sc-row sc-slim"><span class="sc-t">EP.' + e(x.ep) + '</span><div class="sc-x">' + e(x.title) + '</div><span class="sc-pill s-' + s[0] + '">' + e(s[1]) + "</span></div>";
    }).join("")) : "";
    return '<div class="sc-say">' + br + " จาก " + rows.length + " ซีรีส์ สัปดาห์นี้ยังไม่ได้ทำสักตอน</div>" + legend() + fs + '<div class="sc-two">' +
      rows.map(function (r) { var p = r.k.split("|"); return card(e(p[1]) + "<small>" + SH[p[0]] + "<br>ทำได้ " + r.ok + "/" + r.n + "</small>", '<div class="sc-chips">' + r.a.map(function (c) { return '<a class="s-' + c.status + '" href="' + link("c:" + c.id) + '">' + dd(c.date).getDate() + "</a>"; }).join("") + "</div>"); }).join("") +
      '</div><div class="sc-leg">ตัวเลขในช่อง = วันที่ (' + lab(from, false) + " ถึง " + lab(to, false) + ") · แตะเพื่อดูตอน</div>";
  }

  /* ติดตรงไหน */
  function vX() {
    return '<div class="sc-say">มี ' + D.issues.length + ' จุดต้องดู · สีแดง = รอท่านพี่ · สีส้ม = ขัด ชน หรือระบบติด</div><div class="sc-two">' +
      D.issues.map(function (i) { return '<a class="sc-card sc-issue ' + (i.level === "red" ? "sc-red" : "sc-org") + '" href="' + link(e(i.go || "x:")) + '"><h3>' + e(i.title) + '<small>›</small></h3><div class="sc-gry">' + e(i.detail) + "</div></a>"; }).join("") + "</div>";
  }

  /* เตือนทีม: ตัวอย่างข้อความจากนัดชุดเดียวกับปฏิทิน (ยังไม่ส่ง) */
  function msg(s) {
    var a = (evDay[s] || []).filter(function (v) { return /^(live|ball|class|meet)$/.test(v.type); });
    if (!a.length) return "";
    return "📅 พรุ่งนี้ " + lab(s) + "\n" + a.map(function (v) { return "• " + v.time + (v.end ? "–" + v.end : "") + " " + v.title + (v.note && (v.type === "ball" || v.type === "class") ? " (" + v.note + ")" : ""); }).join("\n");
  }
  function vT() {
    var h = "";
    for (var i = 1; i <= 9; i++) { var s = add(TODAY, i), m = msg(s); if (m) h += card("เตือน " + lab(add(s, -1)) + " 12:00<small>ตัวอย่าง</small>", '<div class="sc-tg">' + e(m) + "</div>"); }
    return '<div class="sc-say">ตัวอย่างข้อความเตือนท่านพี่ข้าว ท่านพี่หมั่น · ยังไม่ส่งจริง</div><div class="sc-two">' + (h || card("", "ไม่มีนัดใน 9 วันข้างหน้า")) +
      '</div><div class="sc-leg">สร้างจากนัดชุดเดียวกับปฏิทิน แก้ที่เดียว เปลี่ยนตามกัน · เวลา 12:00 วันก่อนนัดเป็นข้อเสนอ ยังไม่เปิดส่ง (เตือนบอลเดิมยังส่งตามปกติ)</div>';
  }

  function route() { var h = location.hash.indexOf("#sch/") === 0 ? location.hash.slice(5) : "w:", i = h.indexOf(":"); try { h = decodeURIComponent(h); i = h.indexOf(":"); } catch (x) { /* ใช้ค่าดิบ */ } return i < 0 ? [h || "w", ""] : [h.slice(0, i), h.slice(i + 1)]; }
  function status(row) {
    var built = new Date(D.built), age = Date.now() - built.getTime(), stale = age > 40 * 60000;
    var when = lab(D.built.slice(0, 10), false) + " " + D.built.slice(11, 16) + " น.";
    var errs = (D.problems || []).concat((row.errors || []).filter(function (x) { return /^ตารางงาน:/.test(x); }));
    return { bar: "ข้อมูลจริง ณ " + when + "<br>" + (stale ? "ข้อมูลค้าง" : "เก็บใหม่ทุก 15 นาที"),
      warn: (stale ? '<div class="sc-warn">⚠ ข้อมูลค้าง ' + (age > 36e5 ? Math.round(age / 36e5) + " ชม." : Math.round(age / 60000) + " นาที") + " · ตัวเก็บบนคอมอาจไม่ทำงาน (คอมปิด/งานตั้งเวลาล้ม)</div>" : "") +
        (errs.length ? '<div class="sc-warn">⚠ ' + errs.slice(0, 4).map(e).join("<br>⚠ ") + "</div>" : "") };
  }
  SCH.render = function (el, row, keepScroll) {
    EL = el; ROW = row;
    if (!row || !row.schedule) { D = null; el.innerHTML = '<div class="sc"><div class="sc-bar"><b>ตารางอาณาจักร</b></div><div class="sc-main"><div class="sc-card">ยังไม่มีข้อมูลตาราง · รอตัวเก็บบนคอมรอบถัดไป (ทุก 15 นาที)' + (row && row.errors && row.errors.length ? '<div class="sc-warn">' + row.errors.map(e).join("<br>") + "</div>" : "") + "</div></div></div>"; return; }
    prepare(row.schedule);
    var r = route(), v = r[0], a = r[1], views = { q: vQ, m: vM, w: vW, d: vD, c: vC, f: vF, s: vS, x: vX, t: vT };
    var sw = '<div class="sc-view"><a class="' + (v === "k" ? "" : "sc-on") + '" href="' + link("w:") + '">ตาราง</a><a class="' + (v === "k" ? "sc-on" : "") + '" href="' + link("k:") + '">กระดาน</a></div>';
    if (v === "k" && window.KB) {   // กระดานคัมบัง (js/board.js) · ข้อมูลชุดเดียวกัน
      var sk = status(row), lane = a || KB.lane || "nat";
      el.innerHTML = '<div class="sc"><div class="sc-bar"><b>กระดานงาน</b><span>' + sk.bar + '</span></div><div class="sc-tabs">' + sw + '</div><div class="sc-main">' + sk.warn + KB.html({ clips: row.schedule.clips, board: row.board, backlog: row.backlog, feed: row.feed }, Date.now(), lane) + "</div></div>";
      if (!keepScroll && el.getBoundingClientRect().top < 0) el.scrollIntoView();
      return;
    }
    if (!views[v]) v = "w", a = "";
    var st = status(row), lv = { q: "ไตรมาส", m: "เดือน", w: "สัปดาห์", d: "วัน" }, on = v === "c" ? "d" : v;
    var wait = D.clips.filter(function (c) { return c.status === "wait"; }).length, empty = D.issues.some(function (i) { return /คิวโพสต์ว่าง/.test(i.title); });
    var head = (v === "w" || v === "d") && (!a || a === TODAY || a === mon(TODAY)) ? '<div class="sc-say">วันนี้: ' + (wait ? wait + " คลิปรอกดผ่าน" : "ไม่มีคลิปรอกดผ่าน") + (empty ? " · คิวลงว่าง" : "") + "</div>" + kpis() : "";
    var sub = function (k, t) { return '<a class="' + (v === k ? "sc-on" : "") + '" href="' + link(k + ":") + '">' + t + "</a>"; };
    el.innerHTML = '<div class="sc"><div class="sc-bar"><b>ตารางอาณาจักร</b><span>' + st.bar + '</span></div><div class="sc-tabs">' + sw + '<div class="sc-seg">' +
      Object.keys(lv).map(function (k) { return '<a class="' + (on === k ? "sc-on" : "") + '" href="' + link(k + ":") + '">' + lv[k] + "</a>"; }).join("") + '</div><div class="sc-sub">' + sub("s", "ซีรีส์") + sub("x", 'ติดตรงไหน <span class="sc-n">' + D.issues.length + "</span>") + sub("t", "เตือนทีม") +
      '</div></div><div class="sc-main">' + st.warn + head + views[v](a) + "</div></div>";
    if (!keepScroll && el.getBoundingClientRect().top < 0) el.scrollIntoView();
  };
  async function fetchRow() {
    var got = await Promise.all([sb.q("ops_live", "id=eq.1&select=updated_at,schedule:data->schedule,errors:data->errors,board:data->board,backlog:data->backlog"), sb.q("ops_feed", "kind=eq.done&order=at.desc&limit=200").catch(function () { return []; })]), r = got[0];
    fetched = Date.now();
    var x = r[0] || null;
    if (x && x.data) x = { updated_at: x.updated_at, schedule: x.data.schedule, errors: x.data.errors, board: x.data.board, backlog: x.data.backlog };   // ข้อมูลจำลองในหน้าพรีวิว
    if (x) x.feed = got[1];
    return x;
  }
  SCH.load = async function (el) {
    var both = await Promise.all([fetchRow(), fetchReq()]); UI = {};
    if (!el.dataset.sc) { el.dataset.sc = "1"; el.addEventListener("click", onClick); el.addEventListener("input", onType); }
    SCH.render(el, both[0]);
  };
  function alive() { return EL && EL.isConnected && EL.querySelector(".sc"); }
  function onTab() { return location.hash === "#sch" || location.hash.indexOf("#sch/") === 0; }
  window.addEventListener("hashchange", function () { UI = {}; if (onTab() && alive()) SCH.render(EL, ROW); });
  /* รีเฟรชเอง: ปกติทุก 5 นาที · มีคำสั่งค้าง/เพิ่งเสร็จ ดูผลทุก 10 วิ · ไม่วาดทับตอนกล่องยืนยันเปิดอยู่ (กันข้อความที่พิมพ์ค้างหาย) */
  setInterval(function () {
    if (!alive() || !onTab() || document.hidden || UI.mode) return;
    var now = Date.now(), hot = (REQ || []).some(function (q) { return q.status === "new" || q.status === "doing" || now - new Date(q.handled_at || q.created_at).getTime() < 3 * 60000; });
    var old = now - fetched > (hot ? 60000 : 5 * 60000);
    if (!old && !(hot && now - polled >= 10000)) return;
    Promise.all([old ? fetchRow() : ROW, fetchReq()]).then(function (r) { if (alive() && !UI.mode && r[0]) SCH.render(EL, r[0], true); }).catch(function () { /* รอบหน้าลองใหม่ · ป้ายค้างจะขึ้นเอง */ });
  }, 5000);
})();
