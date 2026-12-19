/* ตัวต่อ Supabase แบบเบา (fetch ล้วน ไม่พึ่งไลบรารีนอก) · ใช้ anon key + ล็อกอินผู้ใช้ · RLS กันข้อมูล */
(function () {
  var C = window.IYH_CFG || {}, KEY = "iyh_sb_session", SITE = "https://inyourheadclub.github.io/app/";
  var sb = window.sb = { ready: !!(C.url && C.anon), cfg: C };
  function ses() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function save(s) { if (s) { s.expires_at = s.expires_at || (Date.now() / 1000 + (s.expires_in || 3600)); localStorage.setItem(KEY, JSON.stringify(s)); } else localStorage.removeItem(KEY); }
  // กลับจากล็อกอิน Google/ลิงก์อีเมล: token มาใน #hash
  if (location.hash.indexOf("access_token=") > -1) {
    var p = new URLSearchParams(location.hash.slice(1));
    save({ access_token: p.get("access_token"), refresh_token: p.get("refresh_token"), expires_in: +p.get("expires_in") });
    history.replaceState(null, "", location.pathname + location.search);
  }
  async function token() {
    var s = ses(); if (!s) return null;
    if (s.expires_at - 60 < Date.now() / 1000 && s.refresh_token) {
      var r = await fetch(C.url + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: C.anon, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: s.refresh_token }) });
      if (!r.ok) { save(null); return null; }
      s = await r.json(); save(s);
    }
    return s.access_token;
  }
  function uidOf(t) { try { return JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub; } catch (e) { return null; } }
  async function call(method, path, body, extra) {
    var t = await token();
    var h = Object.assign({ apikey: C.anon, "Content-Type": "application/json", Prefer: "return=representation" }, extra || {});
    if (t) h.Authorization = "Bearer " + t; else if (!/^sb_/.test(C.anon)) h.Authorization = "Bearer " + C.anon; /* กุญแจ sb_publishable ไม่ใช่ JWT ห้ามส่งเป็น Bearer */
    var r = await fetch(C.url + path, { method: method, headers: h, body: body === undefined ? undefined : (body instanceof Blob ? body : JSON.stringify(body)) });
    var txt = await r.text(), j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) { j = txt; }
    if (!r.ok) throw new Error((j && (j.message || j.msg || j.error_description || j.error)) || ("ผิดพลาด " + r.status));
    return j;
  }
  sb.token = token;
  sb.loggedIn = function () { return !!ses(); };
  sb.uid = function () { var s = ses(); return s ? uidOf(s.access_token) : null; };
  sb.loginGoogle = function () { location.href = C.url + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(location.href.split("#")[0]); };
  sb.loginEmail = function (email) { return call("POST", "/auth/v1/otp?redirect_to=" + encodeURIComponent(location.href.split("#")[0]), { email: email, create_user: true }); };
  // ล็อกอินด้วยรหัสผ่าน (ไม่ต้องรอเมล · ลิงก์เมลฟรีส่งได้แค่ ~2 ฉบับ/ชม.)
  async function authPost(path, body, method) {
    var t = method === "PUT" ? await token() : null;
    var h = { apikey: C.anon, "Content-Type": "application/json" }; if (t) h.Authorization = "Bearer " + t;
    var r = await fetch(C.url + path, { method: method || "POST", headers: h, body: JSON.stringify(body) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) {
      var m = j.msg || j.message || j.error_description || j.error || "";
      if (/invalid login/i.test(m)) m = "อีเมลหรือรหัสผ่านไม่ถูก (ยังไม่เคยตั้งรหัส กด \"สมัคร / ตั้งรหัสใหม่\")";
      else if (/already|registered/i.test(m)) m = "อีเมลนี้มีบัญชีแล้ว · ใช้ปุ่ม \"ส่งลิงก์เข้าระบบ\" เข้าครั้งแรก แล้วตั้งรหัสผ่านในหน้าสมาชิก";
      else if (/password/i.test(m) && /short|least|characters/i.test(m)) m = "รหัสผ่านสั้นไป ใช้อย่างน้อย 8 ตัว";
      else if (/rate limit|too many/i.test(m)) m = "ขอบ่อยเกินไป รอสักครู่แล้วลองใหม่";
      throw new Error(m || ("ผิดพลาด " + r.status));
    }
    return j;
  }
  sb.loginPassword = async function (email, pw) { var s = await authPost("/auth/v1/token?grant_type=password", { email: email, password: pw }); save(s); return s; };
  sb.signUp = async function (email, pw) {
    var j = await authPost("/auth/v1/signup?redirect_to=" + encodeURIComponent(location.href.split("#")[0]), { email: email, password: pw });
    if (j.access_token) { save(j); return "in"; }
    var u = j.user || j; if (u && u.identities && u.identities.length === 0) return "exists";   // อีเมลนี้สมัครแล้ว (ฐานไม่ฟ้อง แต่ส่ง identities ว่าง)
    return "mail";   // ฐานยังเปิดให้ยืนยันอีเมลก่อน
  };
  sb.setPassword = function (pw) { return authPost("/auth/v1/user", { password: pw }, "PUT"); };
  // ฟอร์มล็อกอินมาตรฐาน (หน้าลูกค้า + แอดมิน ใช้ตัวเดียวกัน) · title = หัวข้อ
  sb.loginForm = function (box, title, extra) {
    var $ = function (i) { return document.getElementById(i); };
    box.innerHTML = '<div class="card"><h2>' + (title || "เข้าสู่ระบบ") + '</h2><p>เข้าครั้งเดียว ใช้ได้ทุกหน้า</p>' + (window.IYH_GOOGLE ? '<button class="full" id="g">เข้าด้วย Google</button><h3>หรือใช้อีเมล</h3>' : "") +
      '<input id="em" type="email" autocomplete="email" placeholder="อีเมลของคุณ"><input id="pw" type="password" autocomplete="current-password" placeholder="รหัสผ่าน (อย่างน้อย 8 ตัว)" style="margin-top:8px"><label class="chk" style="margin-top:6px"><input type="checkbox" id="sp1"><span>👁 แสดงรหัสผ่านที่พิมพ์ (เช็กว่าเป็นตัวเลข/อังกฤษ/ไทย ถูกไหม)</span></label>' +
      '<button class="full" id="li" style="margin-top:8px">เข้าสู่ระบบ</button><button class="ghost full" id="su" style="margin-top:8px">สมัคร / ตั้งรหัสใหม่ (ครั้งแรก)</button>' +
      '<button class="ghost full" id="ml" style="margin-top:8px">ไม่มีรหัส? ส่งลิงก์เข้าระบบทางอีเมล</button><div id="lm"></div></div>' + (extra || "");
    var say = function (k, m) { var e = $("lm"); e.className = "msg " + k; e.textContent = m; };
    var mail = function () { var v = $("em").value.trim(); return /^\S+@\S+\.\S+$/.test(v) ? v : (say("err", "กรอกอีเมลของคุณก่อน"), null); };
    if ($("g")) $("g").onclick = sb.loginGoogle;
    $("sp1").onchange = function () { $("pw").type = this.checked ? "text" : "password"; };
    $("li").onclick = async function () { var em = mail(), pw = $("pw").value; if (!em) return; if (!pw) return say("err", "ใส่รหัสผ่านก่อน"); this.disabled = true; try { await sb.loginPassword(em, pw); location.reload(); } catch (e) { say("err", e.message); this.disabled = false; } };
    $("su").onclick = async function () { var em = mail(), pw = $("pw").value; if (!em) return; if (pw.length < 8) return say("err", "ตั้งรหัสผ่านอย่างน้อย 8 ตัวในช่องรหัสผ่านก่อน"); this.disabled = true; try { var r = await sb.signUp(em, pw); if (r === "in") location.reload(); else if (r === "exists") { say("err", "อีเมลนี้สมัครไว้แล้ว · ใส่รหัสผ่านเดิมแล้วกด \"เข้าสู่ระบบ\" · ลืมรหัส กด \"ไม่มีรหัส? ส่งลิงก์เข้าระบบทางอีเมล\""); this.disabled = false; } else { say("ok", "สมัครแล้ว เช็กอีเมลกดยืนยัน 1 ครั้ง แล้วกลับมาเข้าด้วยรหัสผ่านนี้"); this.disabled = false; } } catch (e) { say("err", e.message); this.disabled = false; } };
    $("ml").onclick = async function () { var em = mail(); if (!em) return; try { await sb.loginEmail(em); say("ok", "ส่งลิงก์แล้ว เช็กอีเมลแล้วกดลิงก์ได้เลย"); } catch (e) { say("err", e.message); } };
  };
  // กล่องตั้ง/เปลี่ยนรหัสผ่านหลังล็อกอิน (ใส่ในหน้า member/admin)
  sb.pwBox = function (box) {
    box.innerHTML = '<div class="card"><h3>🔑 ตั้ง/เปลี่ยนรหัสผ่าน</h3><p class="mute">ตั้งไว้ครั้งเดียว ครั้งต่อไปเข้าด้วยอีเมล + รหัสผ่าน ไม่ต้องรอลิงก์</p><input id="np" type="password" autocomplete="new-password" placeholder="รหัสผ่านใหม่ อย่างน้อย 8 ตัว"><label class="chk" style="margin-top:6px"><input type="checkbox" id="sp2"><span>👁 แสดงรหัสผ่านที่พิมพ์</span></label><button class="ghost full" id="npb" style="margin-top:8px">บันทึกรหัสผ่าน</button><div id="npm"></div></div>';
    document.getElementById("sp2").onchange = function () { document.getElementById("np").type = this.checked ? "text" : "password"; };
    document.getElementById("npb").onclick = async function () { var m = document.getElementById("npm"), v = document.getElementById("np").value; if (v.length < 8) { m.className = "msg err"; m.textContent = "อย่างน้อย 8 ตัว"; return; } try { await sb.setPassword(v); m.className = "msg ok"; m.textContent = "ตั้งรหัสผ่านแล้ว"; document.getElementById("np").value = ""; } catch (e) { m.className = "msg err"; m.textContent = e.message; } };
  };
  sb.logout = function () { save(null); location.reload(); };
  sb.q = function (table, qs) { return call("GET", "/rest/v1/" + table + (qs ? "?" + qs : "")); };
  sb.ins = function (table, obj) { return call("POST", "/rest/v1/" + table, obj); };
  sb.insMin = function (table, obj) { return call("POST", "/rest/v1/" + table, obj, { Prefer: "return=minimal" }); };   // ฟอร์มสาธารณะ: ไม่มีสิทธิ์อ่านกลับ
  sb.upd = function (table, filter, obj) { return call("PATCH", "/rest/v1/" + table + "?" + filter, obj); };
  sb.del = function (table, filter) { return call("DELETE", "/rest/v1/" + table + "?" + filter); };
  sb.upsert = function (table, obj, onConflict) { return call("POST", "/rest/v1/" + table + (onConflict ? "?on_conflict=" + onConflict : ""), obj, { Prefer: "resolution=merge-duplicates,return=representation" }); };
  sb.rpc = function (fn, args) { return call("POST", "/rest/v1/rpc/" + fn, args || {}); };
  sb.upload = async function (path, file) {
    var t = await token();
    var r = await fetch(C.url + "/storage/v1/object/slips/" + path, { method: "POST", headers: { apikey: C.anon, Authorization: "Bearer " + t, "Content-Type": file.type || "image/jpeg", "x-upsert": "true" }, body: file });
    if (!r.ok) throw new Error("อัปรูปสลิปไม่สำเร็จ");
    return path;
  };
  sb.signed = async function (path) {
    var j = await call("POST", "/storage/v1/object/sign/slips/" + path, { expiresIn: 600 });
    return C.url + "/storage/v1" + j.signedURL;
  };
  sb.settings = async function () { var o = {}; (await sb.q("setting", "select=key,value&key=not.like.kd:*")).forEach(function (r) { o[r.key] = r.value; }); return o; };
  sb.me = async function () { var u = sb.uid(); if (!u) return null; var r = await sb.q("profile", "id=eq." + u); return r[0] || null; };
  sb.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  sb.baht = function (n) { return Number(n || 0).toLocaleString("th-TH"); };
  sb.SITE = SITE;
})();
