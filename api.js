if(typeof HOME!=='undefined'&&HOME!=='index.html'&&/(^|\/)(index\.html)?$/.test(location.pathname))location.replace(HOME);
// Pembaca data bersama: tampilkan data tersimpan di browser seketika, lalu perbarui dari server.
try{document.documentElement.dataset.theme=localStorage.getItem('tema')||'light'}catch(e){}
const tokn=()=>(typeof TOKEN_LIHAT!=='undefined'&&TOKEN_LIHAT)||localStorage.getItem('tok')||(t=>{if(t)localStorage.setItem('tok',t);return t})(prompt('Masukkan token akses'));
const tokAdm=()=>localStorage.getItem('tok_admin')||(t=>{if(t)localStorage.setItem('tok_admin',t);return t})(prompt('Masukkan token ADMIN untuk menyimpan data'));
const CK=a=>'c_'+(typeof DEMO!=='undefined'&&DEMO?'d_':'')+a;
const MEM={};
async function dget(a){try{const r=await(await caches.open('jtm-data')).match('/__data/'+CK(a));return r?await r.text():null}catch(e){return MEM[a]||null}}
async function dput(a,t){MEM[a]=t;try{await(await caches.open('jtm-data')).put('/__data/'+CK(a),new Response(t));localStorage.setItem('t_'+CK(a),Date.now())}catch(e){}}
const umur=a=>Date.now()-(+localStorage.getItem('t_'+CK(a))||0);
const JALAN={};
function ambil(a,fresh){const k=a+(fresh?'!':'');return JALAN[k]||(JALAN[k]=(async()=>{
  const t=await(await fetch(`${API}?action=${a}&token=${encodeURIComponent(tokn())}${fresh?'&fresh=1':''}`)).text(),d=JSON.parse(t);
  if(d.error){localStorage.removeItem('tok');throw new Error(d.error)}
  await dput(a,t);return t})().finally(()=>delete JALAN[k]))}
// Data tersimpan tampil dulu; server hanya dihubungi bila data lebih dari 2 menit atau tombol muat ulang ditekan.
async function swr(a,cb,fresh){
  const c=await dget(a);let d=c&&JSON.parse(c);
  if(d&&!fresh){cb(d,true);if(umur(a)<120000)return d}
  try{const t=await ambil(a,fresh);if(fresh||t!==c){d=JSON.parse(t);cb(d,false)}}catch(e){if(!d||fresh)throw e}
  return d}
async function quick(a){const c=await dget(a);if(c){if(umur(a)>120000)ambil(a).catch(()=>{});return JSON.parse(c)}return JSON.parse(await ambil(a))}
// Siapkan data menu lain di belakang layar agar saat diklik langsung tampil.
addEventListener('load',()=>setTimeout(async()=>{for(const a of['all','rekap','temuan','korelasi','vendor'])if(umur(a)>600000)try{await ambil(a)}catch(e){}},1500));
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
const ICON={grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
list:'<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
pin:'<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
chart:'<path d="M18 20V10M12 20V4M6 20v-6"/>',
users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
cam:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
bolt:'<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const BLN=['Semua bulan','Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const PER={cb:[],get(){const n=new Date(),y=localStorage.getItem('per_y'),m=localStorage.getItem('per_m');return{y:y===null?String(n.getFullYear()):y,m:m===null?String(n.getMonth()+1).padStart(2,'0'):m}}};
const periode=()=>PER.get();
const plabel=()=>{const p=PER.get();return p.y?(p.m?BLN[+p.m]+' '+p.y:'Tahun '+p.y):(p.m?BLN[+p.m]+' (semua tahun)':'Semua periode')};
const PAGES=[['index.html','grid','Dashboard'],['profil.html','shield','Profil'],['lapor.html','cam','Lapor Kerja'],['riwayat.html','clock','Riwayat'],['temuan.html','list','Temuan'],['korelasi.html','chart','Korelasi'],['vendor.html','users','Pelaksana ROW']];
const SHOW=typeof MENU!=='undefined'?PAGES.filter(p=>MENU.includes(p[0])):PAGES;
addEventListener('DOMContentLoaded',()=>{
 const h=document.querySelector('header'),m=document.querySelector('main');if(!h||!m)return;
 const cur=location.pathname.split('/').pop()||'index.html',n=h.querySelector('nav');if(n)n.remove();
 const acts=document.createElement('div');acts.className='acts';h.querySelectorAll(':scope>button').forEach(b=>acts.appendChild(b));
 const mk=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.className='ghost';b.onclick=fn;acts.appendChild(b)};
 if(typeof API_DEMO!=='undefined'&&API_DEMO)mk(DEMO?'Mode: data contoh':'Mode: data nyata',()=>{localStorage.setItem('mode',DEMO?'real':'demo');location.reload()});
 mk('Cetak',()=>print());
 mk('Unduh CSV',()=>{const o=[];document.querySelectorAll('table').forEach(t=>{[...t.rows].forEach(r=>o.push([...r.cells].map(c=>'"'+c.innerText.replace(/"/g,'""').trim()+'"').join(',')));o.push('')});
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+o.join('\n')],{type:'text/csv'}));a.download=(document.title||'data')+'.csv';a.click()});
 if(document.body.hasAttribute('data-periode')){const p=PER.get(),n=new Date().getFullYear(),w=document.createElement('div');w.className='per';
  w.innerHTML='<select id="per-y" aria-label="Tahun"><option value="">Semua tahun</option>'+[0,1,2,3].map(i=>`<option${String(n-i)===p.y?' selected':''}>${n-i}</option>`).join('')+'</select><select id="per-m" aria-label="Bulan">'+BLN.map((b,i)=>{const v=i?String(i).padStart(2,'0'):'';return `<option value="${v}"${v===p.m?' selected':''}>${b}</option>`}).join('')+'</select>';
  h.appendChild(w);w.querySelectorAll('select').forEach(s=>s.onchange=()=>{localStorage.setItem('per_y',w.querySelector('#per-y').value);localStorage.setItem('per_m',w.querySelector('#per-m').value);PER.cb.forEach(f=>f())})}
 h.appendChild(acts);
 const g=new Date().getHours(),hi=g<11?'Selamat pagi':g<15?'Selamat siang':g<18?'Selamat sore':'Selamat malam';
 h.firstElementChild.insertAdjacentHTML('afterbegin','<div class="hi">'+hi+'</div>');
 const sh=document.createElement('div');sh.className='shell';
 sh.innerHTML='<div class="top"><img src="logo-danantara.png" alt="Danantara Indonesia"><nav class="side">'+SHOW.map(p=>`<a href="${p[0]}"${p[0]===cur?' class="on" aria-current="page"':''}>${ic(p[1])}<span>${p[2]}</span></a>`).join('')+'</nav><img src="logo-es.png" alt="PLN Electricity Services"></div><div class="content"></div><footer>Dibuat oleh OJT PLN Electricity Services</footer>';
 document.body.prepend(sh);sh.querySelector('.content').append(h,m);
 if((typeof DEMO!=='undefined'&&DEMO)||(typeof LABEL_DEMO!=='undefined'&&LABEL_DEMO)){const d=document.createElement('div');d.className='demo';d.textContent='DATA CONTOH (FIKTIF) - bukan data operasional';sh.querySelector('.content').prepend(d)}
 document.querySelectorAll('section').forEach(s=>{if(s.querySelector('#map,textarea,.f,form'))s.classList.add('nosc')});
 const fix=()=>document.querySelectorAll('section').forEach(s=>{const t=s.querySelector('table');if(t&&t.rows.length&&t.rows[0].cells.length>3)s.classList.add('wide');s.querySelectorAll('div[style*="overflow-x"]').forEach(d=>d.style.overflowX='visible')});
 new MutationObserver(fix).observe(m,{childList:true,subtree:true});fix();
 const fx=document.createElement('script');fx.src='fx.js';document.body.appendChild(fx);
 setTimeout(()=>{if(typeof map!=='undefined'&&map.invalidateSize)map.invalidateSize()},300);
});
