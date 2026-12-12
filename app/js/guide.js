/* ระบบพาเที่ยว + แถบเมนูล่าง (13 ธ.ค. 69)
   - เข้าหน้าไหนครั้งแรก → พาชี้ทีละจุด 3–5 ขั้น (แบบโหมดสอนเล่นเกม) · จำในเครื่องว่าเคยดูแล้ว
   - ปุ่ม ? มุมขวาล่าง = ดูคำแนะนำหน้านี้อีกครั้ง
   - หาจุดไม่เจอ (ยังไม่ล็อกอิน / ยังไม่โหลด) = ข้ามขั้นนั้นเอง ไม่ค้าง
   แก้ข้อความแนะนำ = แก้ตาราง STEPS ด้านล่างที่เดียว */
(function () {
  var page = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
  var STEPS = {
    index: [
      ["header.top", "นี่คือแผนที่ระบบทั้งหมด", "ลูกค้าเดินจากบนลงล่าง: ทดสอบธาตุ → ใบดวง → คลาส → สมาชิก"],
      ["#map .step:nth-child(1)", "ขั้นแรก: แบบทดสอบธาตุ", "ฟรี 2 นาที รู้ธาตุในหัวของตัวเอง"],
      ["#map .step:nth-child(3)", "หัวใจของระบบ: คลาสเสาร์", "เรียนสดกับท่านพี่ + ได้ใบดวงของตัวเอง"],
      ["#gnav", "เมนูล่างอยู่ทุกหน้า", "กดสลับหน้าได้ตลอด ไม่หลง"],
      ["#ghelp", "งงตรงไหน กดปุ่ม ? นี้", "ระบบจะพาชี้ทีละจุดอีกรอบ"]
    ],
    "class": [
      ["header.top", "หน้าจองคลาสเสาร์", "เลือกรอบ → ยืนยันจอง → โอน → แนบสลิป"],
      ["#app .card", "รอบที่เปิดจอง", "ดูวันที่ ราคา และที่ว่างได้ตรงนี้ · มาเป็นคู่ถูกกว่า"],
      ["#app button", "กดเลือกรอบ", "ถ้ายังไม่ได้เข้าสู่ระบบ ระบบจะพาไปเข้าก่อน"],
      ["#paybox", "จ่ายเงิน", "สแกน QR โอน แล้วแนบรูปสลิป · ท่านพี่ตรวจแล้วที่นั่งขึ้น \"จองสำเร็จ\""]
    ],
    birth: [
      ["header.top", "ทำใบดวงของคุณ", "กรอกครั้งเดียว ใช้ทั้งคลาสและระบบสมาชิก"],
      ["#bd", "วันเกิด", "ใส่วันเดือนปีเกิด (ไม่ทราบเวลาเกิดก็ทำได้)"],
      ["#sv", "กดบันทึก", "แก้ได้ภายใน 7 วัน หลังจากนั้นล็อก กันใบดวงเพี้ยน"]
    ],
    replay: [
      ["header.top", "คอร์สย้อนหลัง", "ดูบท 1–3 ฟรี · ปลดล็อกทั้งคอร์สครั้งเดียว"],
      ["#app .card:nth-child(2)", "แต่ละบทอยู่เป็นการ์ด", "🎬 เร็วๆ นี้ = คลิปกำลังเตรียม · 🔒 = ต้องปลดล็อก"],
      ["#buy", "ปุ่มปลดล็อก", "จ่ายครั้งเดียว ดูได้ทุกบท"],
      ["a[href='class.html']", "อยากได้มากกว่านี้", "เรียนสดในคลาสเสาร์ ได้ใบดวง + ทดลองสมาชิก"]
    ],
    member: [
      ["header.top", "หน้าสมาชิก", "ห้องรวมของคนที่เรียนกับท่านพี่"],
      ["#app .card", "สถานะของคุณ", "ขั้นที่ใช้อยู่ วันครบรอบ และสิทธิ์ที่มี"],
      ["#paybox", "สมัคร/ต่ออายุ", "เลือกขั้น โอน แล้วแนบสลิป"]
    ],
    "private": [
      ["header.top", "ปรึกษาส่วนตัว / กลุ่ม / บริษัท", "สำหรับเจ้าของธุรกิจหรือทีมที่อยากให้ท่านพี่ดูระบบโดยตรง"],
      ["#nm", "กรอกสั้นๆ", "ชื่อ ธุรกิจ งบ และช่องทางติดต่อ"],
      ["#go", "กดส่ง", "ท่านพี่ได้แจ้งเตือนทันที แล้วติดต่อกลับ"]
    ],
    admin: [
      ["header.top", "หลังบ้านท่านพี่", "สรุปก่อน แตะดูลึก"],
      [".tabs", "แท็บงาน", "สลิป = อนุมัติเงิน · คลาส = เปิดรอบ/ตรวจใบดวง · ทดสอบ = โหมดซ้อม"],
      [".kpi", "ตัวเลขหลัก", "เขียว = ดี · ส้ม = ต้องดู"]
    ]
  };
  var NAV = [["index", "🏠", "หน้าแรก"], ["class", "📅", "คลาส"], ["replay", "🎬", "คอร์ส"], ["birth", "🔮", "ใบดวง"], ["member", "👤", "สมาชิก"]];

  var css = document.createElement("style");
  css.textContent =
    "#gnav{position:fixed;left:0;right:0;bottom:0;z-index:50;display:flex;background:var(--cream,#FFFDF8);border-top:1px solid var(--line,#E6E3DF);padding-bottom:env(safe-area-inset-bottom)}" +
    "#gnav a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:56px;font-size:12px;color:var(--mute,#6E6E73);text-decoration:none}" +
    "#gnav a b{font-size:20px;line-height:1;font-weight:400}#gnav a.on{color:var(--red,#961C24);font-weight:600}" +
    "body{padding-bottom:70px}" +
    "#ghelp{position:fixed;right:14px;bottom:72px;z-index:51;width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;font-size:20px;box-shadow:0 2px 8px #0003}" +
    "#gdim{position:fixed;inset:0;z-index:60}" +
    "#gring{position:fixed;z-index:61;border-radius:12px;box-shadow:0 0 0 9999px rgba(0,0,0,.62);transition:all .25s;pointer-events:none;outline:3px solid #FFD54A}" +
    "#gtip{position:fixed;z-index:62;left:12px;right:12px;max-width:420px;margin:0 auto;background:#fff;color:#1D1D1F;border-radius:14px;padding:14px;box-shadow:0 6px 24px #0005}" +
    "#gtip h4{margin:0 0 4px;font-size:16px;font-weight:600}#gtip p{margin:0 0 10px;font-size:14px}" +
    "#gtip .gb{display:flex;gap:8px;align-items:center}#gtip .gb small{flex:1;color:#6E6E73}" +
    "#gtip button{min-height:40px;font-size:14px;padding:6px 14px}";
  document.head.appendChild(css);

  function navBar() {
    if (page === "admin" || page === "invite") return;   // หลังบ้าน/ลิงก์เชิญ ไม่ใส่เมนูลูกค้า
    var n = document.createElement("nav"); n.id = "gnav";
    n.innerHTML = NAV.map(function (x) { return '<a href="' + x[0] + '.html"' + (x[0] === page ? ' class="on"' : "") + "><b>" + x[1] + "</b>" + x[2] + "</a>"; }).join("");
    document.body.appendChild(n);
  }
  function helpBtn() {
    if (!STEPS[page]) return;
    var b = document.createElement("button"); b.id = "ghelp"; b.textContent = "?"; b.title = "แนะนำการใช้หน้านี้";
    if (page === "admin" || page === "invite") b.style.bottom = "16px";
    b.onclick = function () { start(true); };
    document.body.appendChild(b);
  }

  var list = [], i = 0, dim, ring, tip;
  function visible(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function start(force) {
    var key = "iyh_guide_" + page;
    if (!force && localStorage.getItem(key)) return;
    list = (STEPS[page] || []).filter(function (s) { var e = document.querySelector(s[0]); return e && visible(e); });
    if (!list.length) return;
    localStorage.setItem(key, "1"); i = 0;
    dim = document.createElement("div"); dim.id = "gdim";
    ring = document.createElement("div"); ring.id = "gring";
    tip = document.createElement("div"); tip.id = "gtip";
    document.body.append(dim, ring, tip);
    dim.onclick = next; show();
  }
  function show() {
    var s = list[i], el = document.querySelector(s[0]);
    if (!el) return next();
    el.scrollIntoView({ block: "center" });
    setTimeout(function () {
      var r = el.getBoundingClientRect(), pad = 6, top = Math.max(r.top - pad, 4), h = Math.min(r.height + pad * 2, innerHeight - 8);
      ring.style.cssText = "top:" + top + "px;left:" + Math.max(r.left - pad, 4) + "px;width:" + Math.min(r.width + pad * 2, innerWidth - 8) + "px;height:" + h + "px";
      var below = top + h + 12, last = i === list.length - 1;
      tip.style.top = (below + 150 < innerHeight ? below : Math.max(top - 160, 8)) + "px";
      tip.innerHTML = "<h4>" + s[1] + "</h4><p>" + s[2] + '</p><div class="gb"><small>' + (i + 1) + "/" + list.length + '</small><button class="ghost" id="gskip">' + (last ? "ปิด" : "ข้าม") + '</button><button id="gnext">' + (last ? "เข้าใจแล้ว 👍" : "ถัดไป") + "</button></div>";
      document.getElementById("gnext").onclick = next;
      document.getElementById("gskip").onclick = end;
    }, 220);
  }
  function next() { i++; if (i >= list.length) end(); else show(); }
  function end() { [dim, ring, tip].forEach(function (e) { e && e.remove(); }); }

  function boot() {
    navBar(); helpBtn();
    // รอหน้าโหลดข้อมูลจากฐานก่อน (สูงสุด ~6 วิ) แล้วค่อยเริ่มพาเที่ยวครั้งแรก
    var t = 0, iv = setInterval(function () {
      t++; var app = document.getElementById("app");
      var ready = !app || !/กำลังโหลด/.test(app.textContent);
      if (ready || t > 12) { clearInterval(iv); setTimeout(function () { start(false); }, 400); }
    }, 500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.IYHGuide = { start: function () { start(true); } };
})();
