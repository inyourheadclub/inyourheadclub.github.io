/* อาณาจักร IYH บนมินิเว็บ (ย้ายจาก artifact 19 ธ.ค. 69 · [command-room])
   ไฟล์นี้ไม่มีข้อมูลอาณาจักร (คลังเว็บเป็นสาธารณะ) · โค้ดหน้า+ข้อมูล+รูปอยู่ในตาราง setting คีย์ kd:* (อ่าน/แก้ได้เฉพาะแอดมิน · RLS)
   หน้าที่: เข้าระบบแอดมิน → ประกอบหน้าเดิม → ให้ claude.use("db") ตัวแทนที่อ่าน/เขียนฐานเรา */
(function () {
  var KD = window.KD = {};
  var cols = {}, subs = [], imgs = {};
  var enc = encodeURIComponent;

  function all(filter, select) {
    var out = [];
    return (function page(off) {
      return sb.q("setting", "select=" + select + "&" + filter + "&order=key&limit=1000&offset=" + off).then(function (r) {
        out = out.concat(r); return r.length < 1000 ? out : page(off + 1000);
      });
    })(0);
  }
  function load() {
    return all("key=like.kd:db:*", "key,value").then(function (rows) {
      var next = {};
      rows.forEach(function (r) { var p = r.key.split(":"), c = p[2], id = p.slice(3).join(":"); (next[c] = next[c] || {})[id] = r.value; });
      cols = next;
    });
  }
  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  function snapDoc(col, id) { var v = (cols[col] || {})[id]; return { id: id, exists: !!v, data: function () { return v ? copy(v) : undefined; } }; }
  function snapCol(col) { return { docs: Object.keys(cols[col] || {}).sort().map(function (id) { return snapDoc(col, id); }) }; }
  function fire(s) { try { s.cb(s.id == null ? snapCol(s.col) : snapDoc(s.col, s.id)); } catch (e) { console.error(e); } }
  function changed(col) { subs.forEach(function (s) { if (s.col === col) fire(s); }); }
  function listen(col, id, cb) { var s = { col: col, id: id, cb: cb }; subs.push(s); setTimeout(function () { fire(s); }, 0); return function () { subs.splice(subs.indexOf(s), 1); }; }
  function key(col, id) { return "kd:db:" + col + ":" + id; }
  function save(col, id, value) {
    return sb.upsert("setting", { key: key(col, id), value: value, is_public: false, updated_at: new Date().toISOString() }, "key").then(function () {
      (cols[col] = cols[col] || {})[id] = value; changed(col);
    });
  }
  function doc(col, id) {
    return {
      id: id,
      onSnapshot: function (cb) { return listen(col, id, cb); },
      set: function (v) { return save(col, id, copy(v)); },
      /* อ่านแถวล่าสุดก่อนรวม กันทับของที่เครื่องอื่นเพิ่งแก้ */
      update: function (v) { return sb.q("setting", "select=value&key=eq." + enc(key(col, id))).then(function (r) { if (!r.length) throw new Error("ไม่มีรายการนี้"); return save(col, id, Object.assign({}, r[0].value, copy(v))); }); },
      "delete": function () { return sb.del("setting", "key=eq." + enc(key(col, id))).then(function () { delete (cols[col] || {})[id]; changed(col); }); }
    };
  }
  var DB = {
    collection: function (col) {
      return {
        onSnapshot: function (cb) { return listen(col, null, cb); },
        doc: function (id) { return doc(col, id); },
        add: function (v) { var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); return save(col, id, copy(v)).then(function () { return doc(col, id); }); }
      };
    }
  };

  /* รูปหลักฐานบัญชี: หน้าเดิมอ้าง img/... → ดึงจากฐานเฉพาะตอนใช้ */
  function fixImg(im) {
    var s = im.getAttribute && im.getAttribute("src");
    if (!s || s.indexOf("img/") !== 0) return;
    im.removeAttribute("src");
    (imgs[s] = imgs[s] || sb.q("setting", "select=value&key=eq." + enc("kd:img:" + s)).then(function (r) { return r.length ? r[0].value : ""; }))
      .then(function (u) { if (u) im.src = u; });
  }
  function watchImg() {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === "attributes") return fixImg(m.target);
        m.addedNodes.forEach(function (n) { if (n.nodeType !== 1) return; if (n.tagName === "IMG") fixImg(n); n.querySelectorAll("img").forEach(fixImg); });
      });
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  }

  KD.start = function (parts, meta) {
    var st = document.createElement("style");
    st.textContent = parts.css + "\n.kd-back{display:inline-flex;align-items:center;min-height:32px;font-size:14px;color:inherit;text-decoration:none;white-space:nowrap}";
    document.head.appendChild(st);
    document.body.innerHTML = meta.body;
    var brand = document.querySelector(".brand");
    if (brand) brand.insertAdjacentHTML("beforeend", '<a class="kd-back" href="admin.html">‹ ศูนย์บัญชาการ</a>');
    window.claude = { use: function () { return Promise.resolve(DB); } };
    watchImg();
    meta.scripts.forEach(function (n) { var s = document.createElement("script"); s.textContent = parts["js:" + n] + "\n//# sourceURL=kingdom/" + n; document.body.appendChild(s); });
    /* เรียลไทม์แบบประหยัด: ดึงใหม่ทุก 60 วิ เมื่อแท็บเปิดอยู่ · วาดใหม่เฉพาะชุดที่เปลี่ยน */
    var last = JSON.stringify(cols);
    setInterval(function () {
      if (document.hidden) return;
      var before = cols;
      load().then(function () {
        var now = JSON.stringify(cols); if (now === last) return; last = now;
        Object.keys(Object.assign({}, before, cols)).forEach(function (c) { if (JSON.stringify(before[c]) !== JSON.stringify(cols[c])) changed(c); });
      }).catch(function () {});
    }, 60000);
  };

  KD.boot = async function () {
    var w = document.getElementById("kd-wait");
    function fail(t) { w.textContent = t; }
    try {
      if (!sb.ready) return fail("ยังไม่ได้ตั้งค่าฐานข้อมูล");
      if (!sb.loggedIn()) return sb.loginForm(w, "เข้าสู่ระบบแอดมิน");
      var me = await sb.me();
      if (!me || !me.is_admin) return fail("บัญชีนี้ไม่มีสิทธิ์แอดมิน");
      var rows = await all("key=like.kd:app:*", "key,value"), parts = {};
      rows.forEach(function (r) { parts[r.key.slice(7)] = r.value; });
      if (!parts.meta) return fail("ยังไม่มีข้อมูลหน้าอาณาจักรในฐาน");
      await load();
      KD.start(parts, parts.meta);
    } catch (e) { fail("เปิดไม่ได้: " + e.message); }
  };
})();
