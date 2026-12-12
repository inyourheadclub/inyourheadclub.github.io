/* QR พร้อมเพย์ (EMVCo / Thai QR Payment) · เลขว่าง = ไม่ขึ้น QR · ต้องโหลด qr.js ก่อน */
(function () {
  function tlv(id, v) { v = String(v); return id + ("0" + v.length).slice(-2) + v; }
  function crc16(s) { var c = 0xFFFF; for (var i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (var j = 0; j < 8; j++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return ("000" + c.toString(16).toUpperCase()).slice(-4); }
  function payload(id, amount) {
    id = String(id || "").replace(/\D/g, ""); if (!id) return null;
    var acc, sub;
    if (id.length >= 13) { sub = "02"; acc = id.slice(0, 13); }                          // เลขบัตร/ภาษี 13 หลัก
    else if (id.length >= 9) { sub = "01"; acc = "0066" + id.replace(/^0/, "").slice(-9); } // เบอร์มือถือ
    else return null;
    var m = tlv("00", "A000000677010111") + tlv(sub, acc);
    var s = tlv("00", "01") + tlv("01", amount ? "12" : "11") + tlv("29", m) + tlv("53", "764");
    if (amount) s += tlv("54", Number(amount).toFixed(2));
    s += tlv("58", "TH") + "6304";
    return s + crc16(s);
  }
  function draw(canvas, text) {
    var m = IYHQR.modules(text, 0), n = m.length, px = 6, q = 4, size = (n + q * 2) * px;
    canvas.width = canvas.height = size; var g = canvas.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, size, size); g.fillStyle = "#000";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (m[r][c]) g.fillRect((c + q) * px, (r + q) * px, px, px);
  }
  // box: element ที่จะใส่ QR หรือข้อความ "ยังไม่เปิดรับโอน"
  window.pp = {
    payload: payload, crc16: crc16,
    // 12 ธ.ค. 69 ท่านพี่สั่ง: ใช้รูป QR รับเงินจากแอปกสิกร (ไม่ใช้เลขพร้อมเพย์) · ลูกค้าพิมพ์ยอดเองตอนสแกน · แอดมินกดยืนยันสลิป
    render: function (box, id, amount) {
      box.innerHTML = '<img class="qr" src="img/promptpay-qr.jpg" alt="QR พร้อมเพย์" style="max-width:260px;width:100%;height:auto;border-radius:8px"><small class="mute">สแกนแล้วโอนยอด ' + Number(amount).toLocaleString("th-TH") + ' บาท แล้วแนบสลิปด้านล่าง</small>';
      return true;
    }
  };
})();
