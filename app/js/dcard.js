/* วาดใบดวงจาก destiny_card.data (ผลจากเครื่องดวงเดิม khstudio.astro · ห้ามคำนวณสูตรใหม่ในหน้าเว็บ)
   ศัพท์ดวงทุกคำต้องมีคำแปลภาษาคน (คีย์เวิร์ด → แปลว่า → แล้วไง) · ฟิลด์ที่ไม่มีในข้อมูลจะข้ามไปเงียบๆ */
window.dcard = function (d, name) {
  var E = sb.esc; if (!d || d.err) return '<div class="msg info">ใบดวงยังไม่พร้อม' + (d && d.err ? " (" + E(d.err) + ")" : "") + "</div>";
  var lk = d.luck || {}, col = lk.colors || {}, nums = lk.nums || {}, hex = lk.hex || {}, bz = d.bazi || {}, wx = lk.wx || {};
  var sec = function (t, sub) { return '<h3 style="margin:14px 0 4px">' + t + "</h3>" + (sub ? '<p class="mute" style="margin:0 0 6px">' + sub + "</p>" : ""); };
  var dot = function (c) { return hex[c] ? '<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:' + E(hex[c]) + ';border:1px solid #0003;vertical-align:-1px;margin-right:3px"></span>' : ""; };
  var h = '<div class="tier"><b style="font-size:17px">' + E(name || "") + "</b><br><small>เกิด " + E(d.born || "") + (d.tob ? " เวลา " + E(d.tob) : "") + (d.thday ? " · วัน" + E(d.thday) : "") + (d.zodiac ? " · ปี" + E(d.zodiac) : "") + "</small>";

  // 1) ตัวตน
  if (d.daymaster) {
    h += sec("🔮 ตัวตนของคุณ", "ดิถี = ธาตุประจำตัวจากวันเกิด (ตัวคุณเอง ไม่ใช่ปีเกิด)") + "<div><b>" + E(d.daymaster) + "</b></div>";
    if (wx.txt) h += '<div class="msg info" style="margin-top:6px">' + E(wx.txt) + "<br><small>แปลว่า: " + (wx.strong ? "ธาตุประจำตัวแข็งแรง ยืนด้วยตัวเองได้ ต้องหาที่ระบายพลัง" : "ธาตุประจำตัวยังอ่อน ต้องมีคนหรือสิ่งแวดล้อมคอยหนุน") + " · <b>ธาตุช่วย</b> = ธาตุที่ใส่เข้าชีวิตแล้วสมดุลขึ้น" + "</small></div>";
  }
  var tr = (d.host && d.host.traits) || [];
  if (tr.length) {
    h += sec("🌟 นิสัยพื้นฐาน", "มาจากวันเกิดแบบไทยและแบบจีน");
    tr.forEach(function (t) {
      h += '<div style="margin:6px 0"><small class="mute">' + E(t.src || "") + "</small><br>" + E(t.txt || "") + (t.plain ? '<br><small class="mute">' + E(t.plain) + "</small>" : "") + "</div>";
    });
  }

  // 2) เสา 4 ต้น
  var cols = (bz.cols || []).slice(); /* ข้อมูลเรียง ยาม→ปี · แสดงตามนั้น ซ้าย→ขวา (ท่านพี่ 19 ธ.ค. 69) */
  if (cols.length) {
    h += sec("🏛 ผัง 4 เสา", "เสา = ช่วงชีวิต: ยาม=ปลายทาง/ลูกหลาน · ดิถี=ตัวคุณ · เดือน=การงาน · ปี=ราก/ครอบครัว · ใต้ตัวอักษรคือ \"บทบาท\" ที่แต่ละเสาให้คุณ");
    h += '<table style="width:100%;border-collapse:collapse;text-align:center;font-size:13px"><tr>';
    cols.forEach(function (c) {
      var g = c.gan || {}, z = c.zhi || {};
      h += '<td style="border:1px solid #0002;padding:6px 3px;vertical-align:top"><small>' + E(c.name || "") + '</small><br><b style="font-size:18px">' + E(g.ch || "") + E(z.ch || "") + "</b><br><small>" + E(g.wx || "") + " / " + E(z.wx || "") + "</small>" +
        '<div style="margin-top:4px;font-size:12px">' + (g.god ? "<b>" + E(g.god) + "</b><br>" + E(g.mean || "") : (g.mark === "dm" ? "<b>ตัวคุณ</b>" : "")) + (z.god ? "<hr style='border:0;border-top:1px dashed #0003;margin:3px 0'><b>" + E(z.god) + "</b><br>" + E(z.mean || "") : "") + "</div></td>";
    });
    h += "</tr></table>";
  }
  if (bz.fav && bz.fav.length) h += '<p style="margin:6px 0 0"><b>ธาตุช่วย:</b> ' + E(bz.fav.join(" · ")) + ' <small class="mute">= ธาตุที่ควรเติมเข้าชีวิต (สี อาหาร ทิศ งานที่ใกล้ธาตุนี้) เพื่อให้ดวงสมดุล</small></p>';

  // 3) วัยจร
  var lc = bz.luck || [];
  if (lc.length) {
    h += sec("🌊 วัยจร (ช่วงชีวิตทีละ 10 ปี)", "แปลว่า: โชคแต่ละทศวรรษเปลี่ยนตามธาตุที่เข้ามา · ธาตุที่ตรงกับธาตุช่วยของคุณ (✔) = ช่วงเสริมดวง");
    h += '<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px">';
    lc.slice(0, 8).forEach(function (l) {
      var g = l.gan || {}, z = l.zhi || {}, fav = g.mark === "fav" || z.mark === "fav";
      h += '<div style="min-width:78px;border:1px solid ' + (fav ? "#2E7D32" : "#0002") + ';border-radius:8px;padding:5px;text-align:center;font-size:12px;background:' + (fav ? "#E8F5E9" : "transparent") + '"><small>อายุ ' + E(l.age || "") + '</small><br><b style="font-size:16px">' + E(g.ch || "") + E(z.ch || "") + "</b><br>" + E(g.mean || "") + (fav ? "<br>✔ เสริม" : "") + "</div>";
    });
    h += "</div>";
  }

  // 4) สี เลข เบอร์
  var cc = Object.keys(col).map(function (k) {
    var tone = k === "ห้าม" ? "color:#B71C1C" : "";
    return '<div style="' + tone + '"><small>' + E(k) + "</small> " + (col[k] || []).map(function (c) { return dot(c) + E(c); }).join(" · ") + "</div>";
  }).join("");
  if (cc) h += sec("🎨 สีเสริมเฮง", "วาสนา=โชค/คนช่วย · สุขภาพ=พลังกาย · การเงิน=เงิน · ห้าม=สีที่ควรเลี่ยง (ใส่/ใช้ของสีนี้บ่อยๆ ดวงสะดุด)") + cc;
  var nn = Object.keys(nums).map(function (k) { return "<div><small>เลข " + E(k) + " หลักท้าย/ชุด</small> <b>" + E((nums[k] || []).slice(0, 4).join(" · ")) + "</b></div>"; }).join("");
  if (nn) h += sec("🔢 เลขแนะนำ", "ใช้เลือกทะเบียน เลขที่ ฯลฯ · ยิ่งหลายหลักยิ่งเฉพาะตัว") + nn;
  if (lk.bad && lk.bad.length) h += '<p style="margin:6px 0"><b>เลขที่ควรเลี่ยง:</b> ' + E(lk.bad.join(" · ")) + ' <small class="mute">= เลขที่ดวงคุณชนหรือไม่เสริม</small></p>';
  if (lk.phone) h += '<p style="margin:6px 0"><b>เบอร์โทร:</b> ' + E(lk.phone) + "</p>";

  h += '<p class="mute" style="margin-top:12px">เพื่อเป็นแนวทาง ไม่ใช่การรับประกันผล · ไม่ใช่คำแนะนำด้านการเงิน/สุขภาพ</p></div>';
  return h;
};
