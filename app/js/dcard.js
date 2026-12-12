/* วาดใบดวงจาก destiny_card.data (ผลจากเครื่องดวงเดิม khstudio.astro · ห้ามคำนวณสูตรใหม่ในหน้าเว็บ) */
window.dcard = function (d, name) {
  var E = sb.esc; if (!d || d.err) return '<div class="msg info">ใบดวงยังไม่พร้อม' + (d && d.err ? " (" + E(d.err) + ")" : "") + "</div>";
  var lk = d.luck || {}, col = lk.colors || {}, nums = lk.nums || {};
  var pil = (d.pillars || []).map(function (p) { return "<td><small>" + E(p[0]) + "</small><br><b>" + E(p[1]) + "</b></td>"; }).join("");
  var cc = Object.keys(col).map(function (k) { return "<div><small>" + E(k) + "</small> " + E((col[k] || []).join(" · ")) + "</div>"; }).join("");
  var nn = Object.keys(nums).map(function (k) { return "<div><small>ลงท้าย/เลขตั้ง " + E(k) + "</small> " + E((nums[k] || []).slice(0, 3).join(" · ")) + "</div>"; }).join("");
  return '<div class="tier"><b>' + E(name || "") + "</b><br><small>เกิด " + E(d.born || "") + (d.thday ? " · วัน" + E(d.thday) : "") + (d.zodiac ? " · ปี" + E(d.zodiac) : "") + "</small>" +
    '<table style="margin:8px 0"><tr>' + pil + "</tr></table><div>ดีถี (ตัวตน): <b>" + E(d.daymaster || "") + "</b></div>" +
    '<h3>สีเสริมเฮง</h3>' + cc + (nn ? "<h3>เลขแนะนำ</h3>" + nn : "") + '<p class="mute">เพื่อเป็นแนวทาง ไม่ใช่การรับประกันผล</p></div>';
};
