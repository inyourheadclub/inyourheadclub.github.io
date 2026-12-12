/* ตัวช่วยหน้า /replay /class /birth /private (12 ธ.ค. 69 งาน 5-6) · ต้องโหลด config.js + sb.js ก่อน · ราคา/ค่าตั้งมาจากฐานเสมอ ไม่ฝังในหน้า */
(function () {
  var IP = window.IP = { S: {}, ME: null };
  IP.$ = function (i) { return document.getElementById(i); };
  IP.E = sb.esc; IP.B = sb.baht; IP.app = IP.$("app");
  IP.say = function (id, c, t) { var e = IP.$(id); if (e) e.innerHTML = t ? '<div class="msg ' + c + '">' + sb.esc(t) + "</div>" : ""; };
  IP.test = function (r) { return r && r.is_test ? ' <span class="test">🧪</span>' : ""; };
  IP.canBuy = function () { return IP.S.sales_open === true || IP.S.test_mode === true || !!(IP.ME && IP.ME.is_admin); };
  IP.err = function (m) { IP.app.innerHTML = '<div class="card"><div class="msg err">' + sb.esc(m) + "</div></div>"; };
  // need = true → ต้องล็อกอินก่อน · คืน true เมื่อพร้อมวาดหน้า
  IP.init = async function (need) {
    if (!sb.ready) { IP.app.innerHTML = '<div class="card"><div class="msg info">ระบบยังไม่เปิด (ยังไม่ได้ตั้งค่าฐานข้อมูล)</div></div>'; return false; }
    try { IP.S = await sb.settings(); } catch (e) { IP.err("เชื่อมระบบไม่ได้ ลองใหม่อีกครั้ง"); return false; }
    if (sb.loggedIn()) { IP.ME = await sb.me(); if (!IP.ME) { sb.logout(); return false; } }
    if (need && !IP.ME) { IP.login(); return false; }
    return true;
  };
  IP.login = function (extra) {
    IP.app.innerHTML = '<div class="card"><h2>เข้าสู่ระบบ</h2><p>เข้าครั้งเดียว ใช้ได้ทุกหน้า</p>' + (window.IYH_GOOGLE ? '<button class="full" id="g">เข้าด้วย Google</button><h3>หรือรับลิงก์ทางอีเมล</h3>' : "<h3>รับลิงก์เข้าระบบทางอีเมล</h3>") + '<input id="em" type="email" placeholder="อีเมลของคุณ"><button class="ghost full" id="ml" style="margin-top:8px">ส่งลิงก์เข้าระบบ</button><div id="lm"></div></div>' + (extra || "");
    if (IP.$("g")) IP.$("g").onclick = sb.loginGoogle;
    IP.$("ml").onclick = async function () { var em = IP.$("em").value.trim(); if (!/^\S+@\S+\.\S+$/.test(em)) return IP.say("lm", "err", "กรอกอีเมลของคุณก่อน แล้วกดส่งลิงก์อีกครั้ง"); try { await sb.loginEmail(em); IP.say("lm", "ok", "ส่งลิงก์แล้ว เช็กอีเมลแล้วกดลิงก์ได้เลย"); } catch (e) { IP.say("lm", "err", e.message); } };
  };
  IP.dt = function (s) { return s ? new Date(s).toLocaleDateString("th-TH", { dateStyle: "long" }) : "-"; };

  /* กล่องจ่ายเงิน: รูป QR + แนบสลิป + บันทึก payment (แอดมินกดอนุมัติ) */
  IP.payBox = function (box, o) {
    var min = Math.max(Number(IP.S.min_amount || 199), 1);
    box.innerHTML = '<div class="card"><h2>จ่ายเงิน · ' + sb.esc(o.title) + "</h2><p>ยอดโอน <b>" + sb.baht(o.amount) + ' บาท</b></p><div id="qrb"></div>' +
      '<label>แนบสลิปโอน</label><input type="file" id="slip" accept="image/*"><button class="full" id="sp" style="margin-top:8px" disabled>ส่งสลิป</button><div id="pmsg"></div></div>';
    pp.render(IP.$("qrb"), IP.S.promptpay_id, o.amount);
    IP.$("slip").onchange = function () { IP.$("sp").disabled = !IP.$("slip").files.length; };
    IP.$("sp").onclick = async function () {
      this.disabled = true; IP.say("pmsg", "info", "กำลังส่ง…");
      try {
        var f = IP.$("slip").files[0], path = IP.ME.id + "/" + Date.now() + ".jpg";
        await sb.upload(path, f);
        await sb.ins("payment", { user_id: IP.ME.id, kind: o.kind, product_id: o.product_id || null, seat_id: o.seat_id || null, amount: o.amount, slip_path: path, is_test: !!(IP.ME.is_test || IP.S.test_mode) });
        box.innerHTML = '<div class="card"><div class="msg ok">ส่งสลิปแล้ว รอท่านพี่ตรวจ (ปกติไม่เกินวันเดียว) · ผ่านแล้วหน้านี้จะอัปเดตเอง</div></div>';
        if (o.onDone) o.onDone();
      } catch (e) { IP.say("pmsg", "err", "ส่งไม่สำเร็จ: " + e.message); this.disabled = false; }
    };
    box.scrollIntoView({ behavior: "smooth" });
  };
})();
