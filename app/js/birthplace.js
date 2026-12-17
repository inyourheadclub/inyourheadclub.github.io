/* ที่เกิด (17 ธ.ค. 69 · กล่องใบดวงเลเวล ข้อ 2) · ใช้ในฟอร์มกรอกดวง · ไม่เรียก API ภายนอก (เมืองต่างประเทศจับคู่กับตารางออฟไลน์ฝั่งเครื่องคำนวณ)
   BP.html(id) → ฟอร์ม · BP.read(id) → {kind:"th",name} | {kind:"world",city,country} | null(=ไม่กรอก ใช้กรุงเทพฯ + ป้ายบอก) · BP.bind(id)
   BP.send(fnNew, fnOld) → ลองแบบใหม่ก่อน ถ้าฐานข้อมูลยังไม่ได้รัน supabase/levels_birth_place.sql จะถอยกลับแบบเดิม (ฟอร์มไม่พัง) */
(function () {
  var PROV = ["กรุงเทพ", "เชียงใหม่", "เชียงราย", "แม่ฮ่องสอน", "ลำพูน", "ลำปาง", "พะเยา", "แพร่", "น่าน", "อุตรดิตถ์", "ตาก", "สุโขทัย", "พิษณุโลก", "พิจิตร", "เพชรบูรณ์", "กำแพงเพชร", "นครสวรรค์", "อุทัยธานี", "ชัยนาท", "สิงห์บุรี", "อ่างทอง", "ลพบุรี", "สระบุรี", "อยุธยา", "สุพรรณบุรี", "กาญจนบุรี", "ราชบุรี", "นครปฐม", "นนทบุรี", "ปทุมธานี", "สมุทรปราการ", "สมุทรสาคร", "สมุทรสงคราม", "เพชรบุรี", "ประจวบ", "นครนายก", "ปราจีนบุรี", "สระแก้ว", "ฉะเชิงเทรา", "ชลบุรี", "ระยอง", "จันทบุรี", "ตราด", "นครราชสีมา", "ชัยภูมิ", "บุรีรัมย์", "สุรินทร์", "ศรีสะเกษ", "อุบล", "ยโสธร", "อำนาจเจริญ", "มุกดาหาร", "นครพนม", "สกลนคร", "บึงกาฬ", "หนองคาย", "อุดร", "หนองบัว", "เลย", "ขอนแก่น", "กาฬสินธุ์", "มหาสารคาม", "ร้อยเอ็ด", "ชุมพร", "ระนอง", "สุราษฎร์", "พังงา", "ภูเก็ต", "กระบี่", "นครศรีธรรมราช", "ตรัง", "พัทลุง", "สตูล", "สงขลา", "ปัตตานี", "ยะลา", "นราธิวาส"];
  var E = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  window.BP = {
    html: function (id) {
      return '<label>ที่เกิด (ใช้คำนวณลัคนาไทย + เวลาจีนตามตำแหน่งจริง)</label>' +
        '<select id="' + id + 'k"><option value="th">ในประเทศไทย</option><option value="world">ต่างประเทศ</option></select>' +
        '<div id="' + id + 'th"><select id="' + id + 'p">' + PROV.map(function (p) { return '<option value="' + E(p) + '">' + (p === "กรุงเทพ" ? "กรุงเทพฯ" : E(p)) + "</option>"; }).join("") + "</select></div>" +
        '<div id="' + id + 'w" style="display:none"><input id="' + id + 'c" placeholder="เมือง เช่น Berlin / เบอร์ลิน"><input id="' + id + 'n" placeholder="ประเทศ เช่น เยอรมนี"><small class="mute">ใช้เวลามาตรฐานของเมือง (ไม่คิดเวลาออมแสงย้อนหลัง) · ไม่พบเมืองในตาราง ระบบใช้กรุงเทพฯ แทนและบอกในหน้าผล</small></div>';
    },
    bind: function (id) {
      var k = document.getElementById(id + "k"); if (!k) return;
      k.onchange = function () { document.getElementById(id + "th").style.display = k.value === "th" ? "" : "none"; document.getElementById(id + "w").style.display = k.value === "world" ? "" : "none"; };
    },
    read: function (id) {
      var k = document.getElementById(id + "k"); if (!k) return null;
      if (k.value === "th") return { kind: "th", name: document.getElementById(id + "p").value };
      var c = document.getElementById(id + "c").value.trim(); if (!c) return null;
      return { kind: "world", city: c, country: document.getElementById(id + "n").value.trim() };
    },
    send: async function (fnNew, fnOld) {
      try { return await fnNew(); }
      catch (e) { var m = String((e && e.message) || e); if (/birth_place|PGRST20|Could not find|schema cache|p_place/i.test(m)) return await fnOld(); throw e; }
    }
  };
})();
