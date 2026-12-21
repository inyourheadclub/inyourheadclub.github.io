/* กระดาษหน้าเดียว (ห้องบัญชาการ) · ไฟล์นี้ไม่มีข้อมูล (คลังเว็บสาธารณะ) · ข้อมูลอยู่ setting คีย์ kd:paper:data (แอดมินเท่านั้น)
   สร้างโดย inyourhead-system/scripts/status_collect.py ทุก 15 นาที */
(function () {
  var P = window.PAPER = {}, D, tab = "today";
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ago(iso) { var m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? "เมื่อครู่" : m < 90 ? m + " นาทีที่แล้ว" : Math.round(m / 60) + " ชม.ที่แล้ว"; }
  function rows(d) {
    if (!d.rows.length) return '<div class="none">' + (D.hasSchedule ? "ไม่มีคลิปในช่วงนี้" : "ยังไม่มีข้อมูล") + "</div>";
    return d.rows.map(function (r) { return '<div class="row"><span class="t">' + e(r.time) + '</span><span class="b">' + e(r.title) + "<small>" + e(r.show) + (r.why ? " · " + e(r.why) : "") + '</small></span><span class="tag ' + e(r.status) + '">' + e(r.label) + "</span></div>"; }).join("");
  }
  function summary(d) { var o = []; for (var k in d.count) o.push(d.count[k] + " " + ({ posted: "ลงแล้ว", wait: "รอกด", input: "รอท่านพี่", stuck: "ติด", making: "กำลังทำ", plan: "วางแผน", empty: "ว่าง" }[k] || k)); return o.join(" · "); }
  function render() {
    var d = D.days.filter(function (x) { return x.key === tab; })[0], q = D.queue, h = "";
    h += '<header><h1>กระดาษหน้าเดียว · In Your Head</h1><small>อัปเดต ' + ago(D.built) + " · รีเฟรชอัตโนมัติทุก 5 นาที</small></header><main>";
    h += '<section><h2><i>1</i>คลิปที่จะลง</h2><div class="tabs">' + D.days.map(function (x) { return '<button data-t="' + x.key + '" class="' + (x.key === tab ? "on" : "") + '">' + x.label + "</button>"; }).join("") + "</div>";
    h += '<div class="sum">' + e(d.date) + (summary(d) ? " · " + e(summary(d)) : "") + "</div>" + rows(d) + "</section>";
    h += '<section><h2><i>2</i>ติดตรงไหน</h2>';
    var any = D.blockers.concat(D.issues.map(function (i) { return { title: i.title, detail: i.detail, level: i.level }; }));
    h += any.length ? any.map(function (i) { return '<div class="iss"><b class="' + (i.level || "orange") + '">● ' + e(i.title) + "</b>" + (i.detail ? "<small>" + e(i.detail) + "</small>" : "") + "</div>"; }).join("") : '<div class="none">ไม่พบจุดติด</div>';
    if (D.stuck.length) h += '<div class="sum" style="margin-top:8px">คลิปที่ติด ' + D.stuck.length + " ชิ้น: " + D.stuck.slice(0, 4).map(function (s) { return e(s.date.slice(5)) + " " + e(s.time) + " " + e(s.why); }).join(" · ") + "</div>";
    h += '<div class="q4" style="margin-top:10px"><div><b>' + q.postedToday + "</b><span>ลงแล้ววันนี้</span></div><div><b>" + q.scheduledAhead + "</b><span>ตั้งเวลารอลง</span></div><div><b>" + q.hold + "</b><span>พักไว้</span></div></div></section>";
    h += '<section><h2><i>3</i>รออะไรจากท่านพี่ (วันนี้-พรุ่งนี้ ' + D.waitTotal + ")</h2>";
    h += D.waits.length ? D.waits.map(function (w, i) { return '<div class="ask"><div class="q">' + e(w.date.slice(5)) + " " + e(w.time) + " · " + e(w.title) + '</div><div class="a">แนะนำ: ' + e(w.advice) + '</div><button class="btn" data-c="' + i + '">คัดลอกคำตอบแนะนำ</button></div>'; }).join("") : '<div class="none">ไม่มีเรื่องรอท่านพี่</div>';
    h += "</section>";
    h += '<section><h2><i>4</i>เช็กลิสต์ 3 เรื่อง (ระบบติ๊กเอง)</h2>';
    D.topics.forEach(function (t) {
      var pc = t.total ? Math.round(100 * t.done / t.total) : 0;
      h += '<div class="tp"><h3>' + (t.complete ? "✅ " : "⬜ ") + e(t.name) + '</h3><div class="pill">' + (t.started ? t.done + "/" + t.total + (t.updated ? " · อัปเดต " + e(t.updated) : "") : "ยังไม่เริ่ม") + '</div><div class="bar"><span style="width:' + pc + '%"></span></div>';
      t.items.forEach(function (i) { h += '<div class="ck ' + (i.done ? "d" : "") + '">' + (i.done ? "☑" : "☐") + " " + e(i.name) + (i.evidence ? " <small>· " + e(i.evidence) + "</small>" : "") + "</div>"; });
      if (t.remaining) h += '<div class="pill">เหลือ: ' + e(t.remaining) + "</div>";
      h += "</div>";
    });
    h += "</section></main>";
    document.getElementById("app").innerHTML = h;
    Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function (b) { b.onclick = function () { tab = b.getAttribute("data-t"); render(); }; });
    Array.prototype.forEach.call(document.querySelectorAll("[data-c]"), function (b) {
      b.onclick = function () { var w = D.waits[+b.getAttribute("data-c")], t = "ตอบ: " + w.advice + " (" + w.title.slice(0, 40) + ")"; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "คัดลอกแล้ว ✓"; b.className = "btn ok"; }, function () { b.textContent = t; }); };
    });
  }
  async function load() { var r = await sb.q("setting", "select=value&key=eq.kd:paper:data"); if (!r.length) throw new Error("ยังไม่มีข้อมูล (รอสคริปต์รอบแรก)"); D = r[0].value; }
  P.boot = async function () {
    var w = document.getElementById("w");
    function fail(t) { w.textContent = t; }
    try {
      if (!sb.ready) return fail("ยังไม่ได้ตั้งค่าฐานข้อมูล");
      if (!sb.loggedIn()) return sb.loginForm(w, "เข้าสู่ระบบแอดมิน");
      var me = await sb.me(); if (!me || !me.is_admin) return fail("บัญชีนี้ไม่มีสิทธิ์แอดมิน");
      await load(); render();
      setInterval(function () { load().then(render).catch(function () {}); }, 300000);
    } catch (x) { fail("เปิดไม่ได้: " + x.message); }
  };
})();
