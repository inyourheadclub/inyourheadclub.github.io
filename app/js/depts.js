/* แท็บ "แผนก" และ "คลังเปิดหัว" ของศูนย์บัญชาการ · [command-room] 19 ธ.ค. 69
   แผนก: อ่าน ops_live.data.depts (ตัวเก็บ ops/collect/depts.py เขียนจากสถานะจริงในเครื่อง)
   คลังเปิดหัว: การ์ดในตาราง setting คีย์ kd:db:hooks:* (แอดมินเพิ่ม/แก้จากหน้านี้) · ไฟล์นี้ไม่มีข้อมูลธุรกิจ */
(function () {
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function t(s) { if (!s) return "-"; var d = new Date(s), n = new Date(); return (d.toDateString() === n.toDateString() ? "" : d.getDate() + "/" + (d.getMonth() + 1) + " ") + d.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }); }

  /* ---------- แผนก ---------- */
  var DP = window.DP = {}, open = {}, timer = null;
  var TST = { ok: ["green", "ปกติ"], running: ["blue", "กำลังรัน"], fail: ["red", "ล้ม"], stale: ["yellow", "ล้มค้างเก่า"], never: ["gray", "ยังไม่เคยรัน"], off: ["gray", "ปิดไว้"] };
  var BST = { doing: ["blue", "กำลังทำ"], wait: ["yellow", "รอท่านพี่"], fail: ["red", "ล้ม"], unknown: ["gray", "ไม่ทราบ"] };
  function pill(m, k) { var a = m[k] || ["gray", "ไม่ทราบ"]; return '<span class="dp-pill ' + a[0] + '">' + a[1] + "</span>"; }
  function level(d) {
    var tasks = [].concat.apply([], d.flows.map(function (f) { return f.tasks; }));
    if (tasks.some(function (x) { return x.st === "fail"; })) return ["red", "มีงานล้ม"];
    if (d.now.some(function (x) { return x.state === "wait"; })) return ["yellow", "รอท่านพี่"];
    if (d.now.some(function (x) { return x.state === "doing"; }) || tasks.some(function (x) { return x.st === "running"; })) return ["blue", "กำลังทำ"];
    return ["green", "ปกติ"];
  }
  function flow(f) {
    var h = '<div class="dp-flow"><div class="dp-fh"><b>' + e(f.name) + "</b>" + (f.to ? "<span>ส่งต่อ → " + e(f.to) + "</span>" : "") + "</div>";
    if (f.stations) h += '<div class="dp-line">' + f.stations.map(function (s) { return '<details class="dp-st' + (s.n ? " has" : "") + '"><summary><b>' + s.n + "</b><span>" + e(s.name) + "</span></summary>" + (s.items.length ? "<ul>" + s.items.map(function (i) { return "<li>" + e(i) + "</li>"; }).join("") + (s.n > s.items.length ? "<li>และอีก " + (s.n - s.items.length) + "</li>" : "") + "</ul>" : "") + "</details>"; }).join('<i class="dp-ar">›</i>') + "</div>";
    h += f.tasks.map(function (x) { return '<div class="dp-task">' + pill(TST, x.st) + '<span class="n">' + e(x.n) + "</span><small>ล่าสุด " + t(x.last) + (x.next ? " · ถัดไป " + t(x.next) : "") + "</small></div>"; }).join("");
    if (!f.tasks.length) h += '<small class="mute">ไม่พบงานตั้งเวลาของสายนี้ในเครื่อง</small>';
    return h + "</div>";
  }
  DP.render = function (el, data, at) {
    if (!data) { el.innerHTML = '<div class="card">ยังไม่มีข้อมูลแผนก รอตัวเก็บรอบถัดไป</div>'; return; }
    var old = Date.now() - new Date(at).getTime() > 40 * 60000;
    var incoming = [].concat.apply([], data.depts.map(function (d) { return d.now.map(function (x) { return { d: d, x: x }; }); }));
    var h = '<div class="card"><h2>แผนกเรียลไทม์</h2><small>' + (old ? "⚠️ ข้อมูลเก่า · " : "") + "อ่านจากเครื่องเมื่อ " + t(at) + " · หน้านี้ดึงใหม่เองทุก 1 นาที" + (data.tasks_ok ? "" : " · อ่านงานตั้งเวลาไม่ได้") + (data.clips_ok ? "" : " · อ่านคิวคลิปไม่ได้") + "</small>" +
      "<h3>งานเข้ามาตอนนี้</h3>" + (incoming.length ? incoming.map(function (r) { return '<div class="dp-task">' + pill(BST, r.x.state) + '<span class="n">' + r.d.icon + " " + e(r.d.name) + " · " + e(r.x.title) + "</span>" + (r.x.sub ? "<small>" + e(r.x.sub) + "</small>" : "") + "</div>"; }).join("") + '<small class="mute">จัดแผนกจากคำในชื่องาน</small>' : '<small class="mute">ไม่มีเซสชันกำลังทำหรือรอคำตอบ</small>') + "</div>";
    data.depts.forEach(function (d) {
      var lv = level(d), n = d.flows.length;
      h += '<details class="card dp-d" data-k="' + d.key + '"' + (open[d.key] ? " open" : "") + '><summary><span class="dp-name">' + d.icon + " " + e(d.name) + "</span>" + '<span class="dp-pill ' + lv[0] + '">' + lv[1] + "</span>" +
        "<small>" + n + " สายงาน" + (d.imp7 == null ? "" : " · ปรับปรุง 7 วัน " + d.imp7 + " ครั้ง") + "</small></summary>" + d.flows.map(flow).join("") +
        (d.imp_last ? '<div class="dp-imp"><b>ฉลาดขึ้นล่าสุด</b> ' + e(d.imp_last) + "</div>" : "") + "</details>";
    });
    el.innerHTML = h;
    el.querySelectorAll(".dp-d").forEach(function (x) { x.ontoggle = function () { open[x.dataset.k] = x.open; }; });
  };
  DP.load = async function (el) {
    var r = await sb.q("ops_live", "id=eq.1&select=updated_at,depts:data->depts");
    DP.render(el, r[0] && r[0].depts, r[0] && r[0].updated_at);
    clearInterval(timer);
    timer = setInterval(function () { if (!el.isConnected || !el.querySelector(".dp-d")) return clearInterval(timer); if (!document.hidden) DP.load(el).catch(function () {}); }, 60000);
  };

  /* ---------- คลังเปิดหัว · ยิงแอด ---------- */
  var HK = window.HK = {};
  var FIELDS = [["title", "ชื่อการ์ด"], ["s03", "0–3 วิ (ฮุก)"], ["s38", "3–8 วิ"], ["mid", "กลางคลิป"], ["end", "ปิด"], ["formula", "สูตร"], ["quote", "คำคม"], ["note", "หมายเหตุ"]];
  function cardHtml(c, i) {
    var v = c.value;
    return '<div class="card hk"><h3>' + e(v.title) + "</h3>" + FIELDS.slice(1, 5).filter(function (f) { return v[f[0]]; }).map(function (f) { return '<div class="hk-row"><span>' + f[1] + "</span><p>" + e(v[f[0]]) + "</p></div>"; }).join("") +
      (v.formula ? '<div class="hk-f"><b>สูตร</b> ' + e(v.formula) + "</div>" : "") + (v.quote ? '<div class="hk-q">“' + e(v.quote) + "”</div>" : "") + (v.note ? "<small>หมายเหตุ: " + e(v.note) + "</small>" : "") +
      '<div class="row" style="margin-top:8px"><button class="ghost sm" data-cp="' + i + '">คัดลอกบท</button><button class="ghost sm" data-ed="' + i + '">แก้</button></div></div>';
  }
  HK.render = function (el, rows, saver) {
    rows = rows.slice().sort(function (a, b) { return (a.value.order || 0) - (b.value.order || 0); });
    el.innerHTML = '<div class="card"><h2>🎣 คลังเปิดหัว · ยิงแอด</h2><button class="full" id="hk-new">+ เพิ่มการ์ด</button><div id="hk-form"></div></div>' + (rows.map(cardHtml).join("") || '<div class="card">ยังไม่มีการ์ด</div>');
    function form(row) {
      var v = row ? row.value : {};
      var box = el.querySelector("#hk-form");
      box.innerHTML = FIELDS.map(function (f) { return "<label>" + f[1] + (f[0] === "title" ? '<input id="hk_' + f[0] + '" value="' + e(v[f[0]]) + '">' : '<textarea id="hk_' + f[0] + '">' + e(v[f[0]]) + "</textarea>") + "</label>"; }).join("") + '<div class="row"><button id="hk-save">บันทึก</button><button class="ghost" id="hk-cancel">ยกเลิก</button></div><div id="hk-msg"></div>';
      box.scrollIntoView({ block: "nearest" });
      box.querySelector("#hk-cancel").onclick = function () { box.innerHTML = ""; };
      box.querySelector("#hk-save").onclick = function () {
        var out = Object.assign({ order: rows.length + 1 }, v), self = this;
        FIELDS.forEach(function (f) { out[f[0]] = box.querySelector("#hk_" + f[0]).value.trim(); });
        var msg = box.querySelector("#hk-msg");
        if (!out.title) { msg.className = "msg err"; msg.textContent = "ใส่ชื่อการ์ดก่อน"; return; }
        self.disabled = true;
        saver(row ? row.key : "kd:db:hooks:h" + Date.now().toString(36), out).catch(function (er) { self.disabled = false; msg.className = "msg err"; msg.textContent = "บันทึกไม่สำเร็จ: " + er.message; });
      };
    }
    el.querySelector("#hk-new").onclick = function () { form(null); };
    el.querySelectorAll("[data-ed]").forEach(function (b) { b.onclick = function () { form(rows[+b.dataset.ed]); }; });
    el.querySelectorAll("[data-cp]").forEach(function (b) { b.onclick = function () {
      var v = rows[+b.dataset.cp].value, text = FIELDS.filter(function (f) { return v[f[0]]; }).map(function (f) { return f[1] + ": " + v[f[0]]; }).join("\n");
      navigator.clipboard.writeText(text).then(function () { b.textContent = "คัดลอกแล้ว ✓"; });
    }; });
  };
  HK.load = async function (el) {
    var rows = await sb.q("setting", "select=key,value&key=like.kd:db:hooks:*");
    HK.render(el, rows, function (key, value) {
      return sb.upsert("setting", { key: key, value: value, is_public: false, updated_at: new Date().toISOString() }, "key").then(function () { return HK.load(el); });
    });
  };
})();
