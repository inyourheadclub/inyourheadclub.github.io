/* ชุดมาตรฐาน ท่านพี่ล็อก 20 ธ.ค. 69 (แมนยู อาร์เซนอล ลิเวอร์พูล) ห้ามแก้หน้าตา/คำ/พื้นหลังโดยไม่มีคำสั่ง · พื้นหลังน้ำเงินเข้มสนามกลางคืน (แบบ E)
   ฉาก "ขยี้" หลังฉลองประตู · วาดด้วย SVG ล้วน ไม่มีอีโมจิ ไม่มีรูปภายนอก ไม่มีตราสโมสร (กันกล่องว่าง)
   ตัวละครแบบ C จิบิสติกเกอร์ (ท่านพี่เลือก 19 ธ.ค. 69): หัวโต ขอบขาว ไม่ใส่แว่น · นัทใช้ทรงผมหน้าม้าซิกแซก พี่ข้าวใช้ทรงปัดข้าง (ท่านพี่สั่งสลับ)
   เสื้อล้อชื่อทีม + บรรทัดไทยสีขาว · พี่ข้าวเป็นกองเชียร์ฝั่งตรงข้ามทุกคู่ · คู่อื่นเพิ่มใน CR_TEAM / CR_KIT */
const CR_TEAM={360:'ผีแดง',359:'ปืนใหญ่',364:'หงส์แดง',363:'สิงห์บลู',382:'เรือใบ',367:'ไก่เดือยทอง',361:'สาลิกา',362:'สิงห์ผยอง',368:'ทอฟฟี่',371:'ขุนค้อน',388:'ช้างกระทืบโรง'};
const CR_KIT={mun:{col:'#d6101d',en:'MAN UUUU',th:'ผีน้อย'},359:{col:'#e3151f',sleeve:'#ffffff',en:'ARSENAAL',th:'คุกกี้'},364:{col:'#b30f22',en:'LIVERPOLL',th:'เป็ดย่าง MK'}};
const CR_FONT="Kanit,'Leelawadee UI',sans-serif";
const CR_WHO={
  nat:{skin:'#f2c7a0',face:'M-54 -18 C-54 -66 54 -66 54 -18 C54 26 34 60 0 68 C-34 60 -54 26 -54 -18Z',hx:1.05,
    hair:'M-52 -2 C-64 -62 -34 -86 2 -85 C40 -86 64 -62 52 -2 L46 -26 L38 -36 L30 -26 L18 -40 L6 -28 L-10 -42 L-20 -30 L-34 -40 L-46 -22Z'},
  khao:{skin:'#e9bb92',face:'M-50 -18 C-50 -66 50 -66 50 -18 C50 28 28 62 0 72 C-28 62 -50 28 -50 -18Z',hx:.95,
    hair:'M-56 -6 C-66 -58 -44 -82 -12 -84 C10 -96 50 -88 58 -64 C66 -46 62 -26 55 -6 L48 -30 C42 -46 30 -50 18 -54 C0 -40 -28 -40 -46 -34 L-50 -14Z'}};

// ตัวละคร 1 คน จุด 0,0 = กลางหน้า เท้าที่ y≈210 · mood: happy laugh cry sad firm · arms: up point down cry pat · kit: เสื้อใน CR_KIT หรือ 'jacket'
function crPerson(id,x,y,s,mood,arms,kit,flip){const c=CR_WHO[id],ink='#1b1410',jk=kit==='jacket',k=jk?{col:'#ffffff'}:kit,sl=k.sleeve||k.col,f=flip?-1:1;
  const L=(d,col,w)=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const A={up:['M-52 88 L-88 56 L-94 14','M52 88 L88 56 L94 14',[-95,8],[95,8]],point:['M-52 88 L-80 124 L-70 152','M52 88 L96 84 L120 56',[-69,154],[122,52]],
    down:['M-52 88 L-78 120 L-74 150','M52 88 L78 120 L74 150',[-73,154],[73,154]],cry:['M-52 92 L-88 100 L-64 52','M52 92 L88 100 L64 52',[-61,47],[61,47]],
    pat:['M-52 88 L-78 120 L-74 150','M52 88 L94 90 L118 108',[-73,154],[122,111]]}[arms];
  const arm=d=>L(d,ink,29)+L(d,sl,21), hand=h=>`<circle cx="${h[0]}" cy="${h[1]}" r="14" fill="${c.skin}" stroke="${ink}" stroke-width="4"/>`;
  const eye=ex=>mood==='happy'||mood==='laugh'?L(`M${ex-10} 0 Q${ex} -11 ${ex+10} 0`,ink,5):mood==='cry'?L(`M${ex-10} -4 Q${ex} 5 ${ex+10} -4`,ink,5):`<ellipse cx="${ex}" cy="-1" rx="7.6" ry="9" fill="${ink}"/><circle cx="${ex+2.5}" cy="-4" r="2.8" fill="#fff"/>`;
  const brow=mood==='sad'||mood==='cry'?['M-32 -16 L-11 -25','M11 -25 L32 -16']:mood==='firm'?['M-32 -25 L-10 -17','M10 -17 L32 -25']:['M-32 -19 Q-21 -26 -10 -21','M10 -21 Q21 -26 32 -19'];
  const mouth=mood==='laugh'?'<path d="M-20 30 Q0 62 20 30Z" fill="#8a1c28"/><path d="M-16 31 Q0 39 16 31Z" fill="#fff"/>':mood==='happy'?L('M-15 35 Q0 47 15 33','#8a1c28',5):mood==='cry'?'<ellipse cx="0" cy="40" rx="12" ry="9" fill="#8a1c28"/>':mood==='firm'?L('M-13 40 L13 38','#8a1c28',5):L('M-13 44 Q0 32 13 44','#8a1c28',5);
  const tears=mood==='cry'?[-21,21].map(t=>`<path class="crtear" d="M${t} 6 C${t-9} 22 ${t-9} 46 ${t} 48 C${t+9} 46 ${t+9} 22 ${t} 6Z" fill="#5cc8ff"/>`).join(''):'';
  const word=(t,yy,size,max)=>`<text x="0" y="${yy}" text-anchor="middle" font-family="${CR_FONT}" font-size="${size}" font-weight="700" fill="#fff" stroke="${ink}" stroke-width="3" paint-order="stroke"${t.length*size*.55>max?` textLength="${max}" lengthAdjust="spacingAndGlyphs"`:''}>${t}</text>`;
  const shirt=`<path d="M-56 164 L-62 96 C-58 74 -36 64 -20 61 L20 61 C36 64 58 74 62 96 L56 164Z" fill="${k.col}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`+
    (jk?`<path d="M-28 62 L0 158 L28 62Z" fill="#141416"/>`+L('M-30 63 L-11 112 L-2 158 M30 63 L11 112 L2 158','#141416',11)
       :`<path d="M-22 61 L0 84 L22 61Z" fill="${c.skin}"/>`+L('M-26 62 L0 88 L26 62','#fff',7)+`<g class="crshirt">${word(k.en,108,19,104)}${word(k.th,140,26,106)}</g>`);
  return `<g transform="translate(${x} ${y}) scale(${s*f} ${s})"><g style="filter:drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff)">`+
    L('M-24 158 L-30 204','#2a2a30',28)+L('M24 158 L30 204','#2a2a30',28)+L('M-32 207 L-46 209',ink,17)+L('M32 207 L46 209',ink,17)+
    arm(A[0])+arm(A[1])+`<g${flip?' transform="scale(-1 1)"':''}>${shirt}</g>`+
    `<g transform="translate(0 -6) scale(1.1)">`+[-53,53].map(e=>`<ellipse cx="${e}" cy="0" rx="10" ry="14" fill="${c.skin}" stroke="${ink}" stroke-width="4"/>`).join('')+
    `<path d="${c.face}" fill="${c.skin}" stroke="${ink}" stroke-width="4"/>`+[-36,36].map(e=>`<ellipse cx="${e}" cy="22" rx="11" ry="7" fill="#ff7d7d" opacity=".5"/>`).join('')+
    `<path d="${c.hair}" transform="scale(${c.hx} 1)" fill="#17120f" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`+
    L(brow[0],ink,6)+L(brow[1],ink,6)+eye(-21)+eye(21)+L('M2 8 Q8 18 -1 21','#b97c58',3)+mouth+tears+'</g>'+hand(A[2])+hand(A[3])+'</g></g>'}

// ของประกอบ
const crCannon=(x,y,s,flat)=>`<g transform="translate(${x} ${y}) scale(${s} ${flat?s*.42:s})" stroke="#111" stroke-width="6"><rect x="-70" y="-44" width="140" height="52" rx="24" fill="#8b9099" transform="rotate(-10)"/><rect x="52" y="-62" width="26" height="62" rx="8" fill="#6d727b" transform="rotate(-10)"/><circle cx="-28" cy="18" r="36" fill="#a8712f"/><circle cx="-28" cy="18" r="9" fill="#ffd400"/><path d="M-28 -18 V54 M-64 18 H8" fill="none"/></g>`;
const crBall=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#111" stroke-width="4"/><path d="M${x} ${y-r*.45} l${r*.43} ${r*.31} l-${r*.16} ${r*.5} h-${r*.54} l-${r*.16} -${r*.5}z" fill="#111"/>`;
const crTrident=(x,y,s,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#111" stroke-width="18"><path d="M0 90 V-70 M-34 -100 V-66 Q-34 -44 0 -44 Q34 -44 34 -66 V-100 M0 -44 V-112"/></g><g stroke="#ffd400" stroke-width="10"><path d="M0 90 V-70 M-34 -100 V-66 Q-34 -44 0 -44 Q34 -44 34 -66 V-100 M0 -44 V-112"/></g></g>`;
const crBoom=(x,y,r,col)=>`<polygon class="crboom" points="${[...Array(20)].map((_,i)=>{const a=i*Math.PI/10,q=i%2?r*.55:r;return (x+Math.cos(a)*q).toFixed(0)+','+(y+Math.sin(a)*q).toFixed(0)}).join(' ')}" fill="${col}" stroke="#111" stroke-width="4"/>`;
const crCloud=(x,y)=>`<g transform="translate(${x} ${y})"><g fill="#6f7788"><circle cx="-34" cy="6" r="24"/><circle cx="0" cy="-8" r="32"/><circle cx="36" cy="6" r="24"/><rect x="-36" y="6" width="74" height="24"/></g>${[-32,-6,20,42].map((d,i)=>`<path class="crrain" style="animation-delay:${i*.17}s" d="M${d} 40 l-6 20" stroke="#59c3ff" stroke-width="6" stroke-linecap="round"/>`).join('')}</g>`;
function crText(t,y,size,col){const fit=t.length*size*.5>372?' textLength="372" lengthAdjust="spacingAndGlyphs"':'';
  return `<text x="200" y="${y}" text-anchor="middle" font-family="${CR_FONT}" font-size="${size}" font-weight="600" fill="${col}" stroke="#111" stroke-width="${size/7}" paint-order="stroke" stroke-linejoin="round"${fit}>${t}</text>`}
function crBubble(t,cx,y,tail,bg,fg){const w=Math.min(380,t.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g,'').length*14.5+48),x=Math.max(10,Math.min(390-w,cx-w/2));
  return `<g class="crbub"><path d="M${tail-12} ${y+42} L${tail} ${y+68} L${tail+14} ${y+42}Z" fill="${bg}"/><rect x="${x}" y="${y}" width="${w}" height="46" rx="20" fill="${bg}"/><text x="${x+w/2}" y="${y+31}" text-anchor="middle" font-family="${CR_FONT}" font-size="23" font-weight="600" fill="${fg}">${t}</text></g>`}

/* o = {us:แมนยูยิง?, n:ลูกที่, oppId, oppAbbr, oppColor} → SVG 400x500 */
function crushSVG(o){
  const v=(Math.max(1,o.n)-1)%3, opp=CR_TEAM[o.oppId]||o.oppAbbr, cannon=o.oppId==359;
  const kit=CR_KIT[o.oppId]||{col:o.oppColor,en:o.oppAbbr,th:CR_TEAM[o.oppId]||o.oppAbbr};
  const nat=(x,y,s,m,a,k)=>crPerson('nat',x,y,s,m,a,k||CR_KIT.mun), pal=(x,y,s,m,a,flip)=>crPerson('khao',x,y,s,m,a,kit,flip);
  const thing=(x,y,s,flat)=>cannon?crCannon(x,y,s,flat):`<g transform="translate(${x} ${y}) scale(1 ${flat?.45:1})">${crBall(0,0,60*s)}</g>`;
  let head,sub,art;
  if(o.us){
    if(v===0){head='แทงทะลุถึงหัวใจ!';sub='จึ๊กเดียว ทะลุถึงหลังบ้าน';
      art=`${thing(215,438,.55)}${nat(100,246,.95,'laugh','point')}${pal(310,250,.82,'cry','up')}<g class="crjab">${crTrident(208,414,.82,86)}</g>${crBoom(300,420,30,'#ffd400')}${crBubble('ขอโตดนะฮาฟ',150,68,110,'#fff','#111')}`}
    else if(v===1){head=`เหยียบ${opp}แบน!`;sub=cannon?'ขอตัวเด็กปืนกลับบ้านก่อน':'แบนแต๊ดแต๋ เก็บไม่ขึ้น';
      art=`${thing(128,440,1.25,1)}${crBoom(46,424,34,'#ffd400')}${crBoom(228,430,26,'#fff')}<g class="crstomp">${nat(130,224,.92,'laugh','up')}</g>${pal(312,268,.82,'sad','down')}${crBubble(cannon?'ขอตัวเด็กปืนด้วยนะฮะ':'ขอทางหน่อยนะฮะ',205,68,165,'#fff','#111')}`}
    else {head=`${opp}ดับสนิท!`;sub=o.oppId==364?'โอ้ย เสียใจ เสียใจ':'ฝนตกเฉพาะบ้านเพื่อน';
      art=`${thing(205,436,.5)}${crCloud(296,152)}${pal(296,268,.92,'cry','cry')}${nat(100,262,.92,'happy','pat','jacket')}${crBubble('ไม่เป็นไรนะเพื่อน เดี๋ยวก็ชิน',150,68,120,'#fff','#111')}`}
  }else{
    if(v===0){head='เวลายังไม่จบ!';sub='อย่าเพิ่งนับศพทหารนะครับ';
      art=`${thing(208,438,.55)}${pal(304,262,.85,'laugh','up')}${crBoom(108,262,118,'#ffd400')}${nat(108,250,.95,'firm','point','jacket')}${crBubble('ผีแดงขอเวลานอกแป๊บ',150,68,120,'#fff','#111')}`}
    else if(v===1){head='ไปเตะ อบต. ดีกว่ามั้ง';sub='ไม่เป็นไร ชินแล้ว';
      art=`${pal(298,256,.9,'laugh','point',1)}${nat(100,262,.92,'sad','down')}${crBall(203,436,28)}${crBubble('555 สมัครเลยเพื่อน',272,68,295,'#fff','#111')}`}
    else {head='ผีแดงไม่ทิ้งกัน';sub='(ร้องไห้อยู่ แต่ยังดูต่อ)';
      art=`${crCloud(104,152)}${nat(104,268,.92,'cry','cry')}${pal(298,262,.9,'happy','pat',1)}${crBubble('ไม่เป็นไรเพื่อน เดี๋ยวเลี้ยงข้าว',270,68,290,'#fff','#111')}`}
  }
  return `<svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
<defs><clipPath id="crc"><rect width="400" height="500" rx="18"/></clipPath><radialGradient id="crlamp"><stop offset="0" stop-color="#cfe4ff" stop-opacity=".55"/><stop offset="1" stop-color="#cfe4ff" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#crc)">
<g class="crbg"><rect width="400" height="500" fill="#14244a"/><circle cx="10" cy="150" r="150" fill="url(#crlamp)"/><circle cx="390" cy="150" r="150" fill="url(#crlamp)"/><path d="M0 392 H400 V500 H0Z" fill="#1f6b34"/><g fill="none" stroke="#fff" stroke-width="4" opacity=".7"><path d="M0 418 H400"/><ellipse cx="200" cy="418" rx="90" ry="20"/></g></g>
<rect y="436" width="400" height="64" fill="#000" opacity=".22"/><g transform="translate(200 470) scale(.9) translate(-200 -470)">${art}</g><rect width="400" height="106" fill="#000" opacity=".62"/>${crText(head,54,44,'#ffd400')}${crText(sub,94,23,'#fff')}</g></svg>`}
