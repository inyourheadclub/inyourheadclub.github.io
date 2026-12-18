/* ข้อมูลจำลองล้วน · ไม่ต่อฐานข้อมูล ไม่บันทึกอะไร · สร้างจาก color_preview.py */
(function(){
var sb=window.sb,q=new URLSearchParams(location.search),iso=function(m){return new Date(Date.now()-m*6e4).toISOString()};
sb.ready=true; sb.loggedIn=function(){return q.get('login')!=='1'};
sb.me=async function(){return {id:'u0',is_admin:true,nick:'ผู้ดูแล (ตัวอย่าง)',email:'admin@example.com'}};
var no=async function(){return []};['ins','insMin','upd','del','upsert','rpc','upload','loginPassword','loginEmail','signUp','loginGoogle','setPassword'].forEach(function(k){sb[k]=no});sb.logout=function(){};
var P={id:'s1',name:'คุณตัวอย่าง เอ',gender:'f',birth_date:'1990-01-15',birth_time:'09:00',status:'done',consent_at:iso(900),purge_at:'2027-03-15',created_at:iso(900),steps_open:{duang:8,biz:3},
 biz:{1:{a:'ร้านกาแฟเล็ก ๆ หน้าหมู่บ้าน (ตัวอย่าง)',l:'g'},2:{l:'y'},3:{l:'r'}},
 data:{astro:{daymaster:'ดีถี ไม้หยิน (ตัวอย่าง)',host:{traits:[{src:'จีน (ตัวอย่าง)',txt:'ยืดหยุ่น ปรับตัวเก่ง'}]},bazi:{fav:['น้ำ','ไม้'],cols:[],luck:[]},luck:{wx:{txt:'ธาตุช่วยคือน้ำและไม้ (ตัวอย่าง)'},colors:{'สีหลัก':['เขียว','น้ำเงิน']},hex:{'เขียว':'#43A047','น้ำเงิน':'#1A3FA0'},nums:{'2':['14','19']}}},
  readings:{work:{level:'+',clarity:'ชัดมาก',head:'ช่วงขยายงานได้ (ตัวอย่าง)'},money:{level:'~',clarity:'ชัด',head:'เก็บก่อนลง (ตัวอย่าง)'},health:{level:'-',clarity:'ค่อนข้างชัด',head:'พักให้พอ (ตัวอย่าง)'}}}};
var T={ops_live:[{id:1,updated_at:iso(5),data:{level:'yellow',summary:'ข้อมูลตัวอย่าง · มี 1 เรื่องรอท่านพี่ งานอื่นปกติ',cards:{tokens:{today:12500000,sessions_today:6,avg7:9800000,level:'green'},revenue:{today:499,month:4990,orders_month:12,members_paid:8,orders_today:1},tasks:{ok:18,total:18,fail:[],never:0,level:'green'}},
  backlog:{updated:'ตัวอย่าง',cols:[{title:'รอท่านพี่',color:'red',items:[{t:'กดผ่านตัวอย่างคลิป',n:'1 แตะ'}]},{title:'กำลังทำ',color:'yellow',items:[{t:'เรนเดอร์คลิปคืนนี้'}]},{title:'เสร็จแล้ว',color:'green',items:[{t:'สรุปเช้า'}]}]},
  gpu:{credit_usd:8.5,pod_open:false,checked_at:iso(30),alerts:[]}}}],
 ops_feed:[{at:iso(20),kind:'done',title:'งานตัวอย่าง',detail:'เสร็จแล้ว',level:'green'}],
 payment:[{id:'p1',user_id:'u1',amount:199,status:'pending',kind:'tier',tier_code:'ตัวอย่าง',created_at:iso(120)},{id:'p2',user_id:'u2',amount:499,status:'approved',kind:'tier',created_at:iso(3000),reviewed_at:iso(2900)},{id:'p3',user_id:'u1',amount:199,status:'rejected',kind:'tier',created_at:iso(5000)}],
 profile:[{id:'u1',nick:'สมาชิก เอ (ตัวอย่าง)',created_at:iso(9000)},{id:'u2',nick:'สมาชิก บี (ตัวอย่าง)',created_at:iso(9500)}],
 subscription:[{user_id:'u2',status:'active'}],setting:[{key:'sales_open',value:false},{key:'test_mode',value:true}],
 consult_person:[P,{id:'s2',name:'คุณตัวอย่าง บี',status:'wait',purge_at:'2027-03-01',created_at:iso(2000),invite_token:'x'},{id:'s3',name:'คุณตัวอย่าง ซี',status:'err',consent_at:iso(100),purge_at:'2027-03-02',created_at:iso(3000)}]};
sb.q=async function(t,s){var r=T[t]||[];if(t==='consult_person'&&/id=eq/.test(s||''))r=[P];return JSON.parse(JSON.stringify(r))};
/* ลิงก์ในพรีวิวห้ามพาไปหน้าจริง */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');e.preventDefault();
 var m=/(start|admin|consult)\.html(#\w+)?/.exec(h);if(m){location.href=m[1]+'.html'+(m[2]||'');if(m[2])setTimeout(function(){location.reload()},50)}else if(/(^|\/)rp?\.html/.test(h))location.href='result.html';else alert('พรีวิวชุดสี: ลิงก์นี้ปิดไว้')},true);
var steps=(q.get('click')||'').split('|').filter(Boolean),i=0;
function next(){if(i>=steps.length)return;var el=document.querySelector(steps[i]);if(el){el.click();i++}setTimeout(next,250)}
window.addEventListener('load',function(){setTimeout(next,500)});
})();
