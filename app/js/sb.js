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
  sb.loginEmail = function (email) { return call("POST", "/auth/v1/otp", { email: email, create_user: true, options: { emailRedirectTo: location.href.split("#")[0] } }); };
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
  sb.settings = async function () { var o = {}; (await sb.q("setting", "select=key,value")).forEach(function (r) { o[r.key] = r.value; }); return o; };
  sb.me = async function () { var u = sb.uid(); if (!u) return null; var r = await sb.q("profile", "id=eq." + u); return r[0] || null; };
  sb.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  sb.baht = function (n) { return Number(n || 0).toLocaleString("th-TH"); };
  sb.SITE = SITE;
})();
