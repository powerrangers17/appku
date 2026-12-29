(()=>{const el=id=>document.getElementById(id),F={pyl:'Penyulang',rec:'Keypoint',relay:'Relay',ulp:'ULP',sebab:'Penyebab'};
let ALL=[];
const jenis=r=>{const x=(r.relay||'').toUpperCase();return /^(PICK_UP|MENGIRIM)/.test(x)?'I':/^(MLS|UFR|UVLS|CAPTIVE|COUPLE|INCOMING|TRANSMISI)/.test(x)||/^(PEMBANGKIT|TRANSMISI)/.test(r.sebab||'')?'P':/^(DILEPAS|DIMASUKKAN)/.test(x)?'M':'T'};
const unik=a=>[...new Map(a.map(r=>[[r.tgl,r.jam,r.pyl].join('|'),r])).values()];
const hit=(a,f)=>Object.entries(a.reduce((m,r)=>{const k=r[f]||'Tidak diisi';m[k]=(m[k]||0)+1;return m},{})).sort((x,y)=>y[1]-x[1]);
const bar=a=>a.slice(0,8).map(([k,n])=>`<div class="row"><span title="${esc(k)}">${esc(k)}</span><div class="bar"><i style="width:${n/a[0][1]*100}%"></i></div><b>${n}</b></div>`).join('')||'<p class="m">Tidak ada data.</p>';
function draw(){const a=el('g-a').value,b=el('g-b').value,q=el('g-q').value.toLowerCase();
 const R=ALL.filter(r=>(!a||r.tgl>=a)&&(!b||r.tgl<=b)&&Object.keys(F).every(f=>!el('f-'+f).value||r[f]===el('f-'+f).value)&&Object.values(r).join(' ').toLowerCase().includes(q));
 const j=el('g-j').value;if(j)R.splice(0,R.length,...R.filter(r=>jenis(r)===j));
 const U=unik(R),P=hit(U,'pyl'),K=[['Kejadian (penyulang + jam)',U.length],['Baris di REKAP',R.length],['Penyulang terdampak',new Set(R.map(r=>r.pyl)).size],['Penyulang berulang',P.filter(x=>x[1]>1).length],['Penyebab dominan',R.length?hit(R,'sebab')[0][0]:'-']];
 el('g-k').innerHTML=K.map(([l,v])=>`<div class="tile"><div><small>${l}</small><b>${esc(v)}</b></div></div>`).join('');
 const bulan=new Set(R.map(r=>r.tgl.slice(0,7))).size>2;
 const T=hit(U.map(r=>({d:r.tgl.slice(0,bulan?7:10)})),'d').sort((x,y)=>x[0].localeCompare(y[0])),mx=Math.max(1,...T.map(x=>x[1]));
 el('g-t').innerHTML=T.map(([d,n])=>`<div title="${d}: ${n}"><b>${n}</b><i style="height:${n/mx*150}px"></i><small>${bulan?d.slice(2):d.slice(8)}</small></div>`).join('');
 for(const f of['pyl','sebab','rec','relay'])el('b-'+f).innerHTML=bar(hit(f==='pyl'||f==='sebab'?U:R,f));
 el('g-u').innerHTML='<tr><th>Penyulang</th><th>Kejadian</th><th>Terakhir</th><th>Penyebab dominan</th><th>Tindak lanjut</th></tr>'+P.filter(x=>x[1]>1).map(([p,n])=>{const g=U.filter(r=>(r.pyl||'Tidak diisi')===p);return `<tr><td>${esc(p)}</td><td>${n}</td><td>${g.map(r=>r.tgl).sort().pop()}</td><td>${esc(hit(g,'sebab')[0][0])}</td><td><button class="pill p${n>=5?3:n>=3?2:1}" data-p="${esc(p)}">${esc(((TL&&TL[p])||JSON.parse(localStorage.getItem('tl')||'{}')[p]||{}).status||(n>=5?'Inspeksi tinggi':n>=3?'Inspeksi':'Berulang'))} ›</button></td></tr>`}).join('');
 el('g-e').innerHTML='<tr><th>Tanggal</th><th>Jam</th><th>ULP</th><th>Penyulang</th><th>Keypoint</th><th>Relay</th><th>Penyebab</th></tr>'+R.sort((x,y)=>y.tgl.localeCompare(x.tgl)).slice(0,500).map(r=>'<tr>'+['tgl','jam','ulp','pyl','rec','relay','sebab'].map(f=>`<td>${esc(r[f])}</td>`).join('')+'</tr>').join('')}
let TL=null;
function isi(d){if(!d.rows)return;ALL=d.rows;TL=d.tl||null;for(const f in F){const s=el('f-'+f),v=s.value;s.innerHTML='<option value="">Semua</option>'+[...new Set(ALL.map(r=>r[f]).filter(Boolean))].sort().map(x=>`<option>${esc(x)}</option>`).join('');s.value=v}el('g-s').textContent=ALL.length+' kejadian dari sheet REKAP';draw()}
async function muat(fresh){try{await swr('rekap',isi,fresh)}catch(e){el('g-s').textContent='Data gangguan gagal dimuat: '+e.message}}
const SARAN=[[/TIDAK JELAS|^$/,['Telusuri jalur dari keypoint yang trip sampai ujung penyulang','Periksa log relay (fasa, arus gangguan, jam) untuk mempersempit lokasi','Inspeksi visual dan thermovisi: isolator, jumper, arrester, sambungan','Catat penyebab yang ditemukan agar tidak lagi "tidak jelas"']],
[/POHON|ROW|DAHAN/,['Jadwalkan rampal/tebang pada section terdampak','Koordinasikan izin dengan pemilik lahan']],
[/PETIR|CUACA|HUJAN|ANGIN/,['Ukur tahanan pentanahan dan periksa arrester','Periksa isolator retak atau flashover']],
[/BINATANG|HEWAN|ULAR|BURUNG|MONYET/,['Pasang penghalang binatang dan cover isolator/bushing']],
[/PEKERJAAN/,['Cocokkan dengan jadwal pekerjaan dan WO','Pastikan manuver dan pelimpahan beban direncanakan']],
[/./,['Periksa peralatan terkait penyebab, lalu jadwalkan perbaikan atau penggantian']]];
function buka(p){const g=unik(ALL.filter(r=>(r.pyl||'Tidak diisi')===p&&jenis(r)==='T')).sort((x,y)=>y.tgl.localeCompare(x.tgl)),sebab=g.length?hit(g,'sebab')[0][0]:'';
 const lokal=JSON.parse(localStorage.getItem('tl')||'{}'),t=(TL&&TL[p])||lokal[p]||{};
 let m=el('tl');if(!m){m=document.createElement('dialog');m.id='tl';document.body.appendChild(m)}
 m.innerHTML=`<h2>Tindak lanjut ${esc(p)}</h2><p class="m">${g.length} kejadian trip. Penyebab dominan: ${esc(sebab||'-')}</p><b>Saran langkah awal</b><ol>${SARAN.find(x=>x[0].test(sebab.toUpperCase()))[1].map(x=>`<li>${x}</li>`).join('')}</ol><b>5 kejadian terakhir</b><ul>${g.slice(0,5).map(r=>`<li>${esc(r.tgl)} ${esc(r.jam)}, ${esc(r.rec||'-')}, ${esc(r.relay||'-')}</li>`).join('')}</ul>
 <label>Status<select id="tl-s">${['Belum ditindaklanjuti','Dijadwalkan','Sedang dikerjakan','Selesai'].map(x=>`<option${x===t.status?' selected':''}>${x}</option>`).join('')}</select></label><label>Penanggung jawab<input id="tl-p" value="${esc(t.pic)}"></label><label>Target tanggal<input type="date" id="tl-d" value="${esc(t.target)}"></label><label>Uraian tindak lanjut<input id="tl-u" value="${esc(t.uraian)}"></label><p id="tl-m" class="m">${TL?'':'Catatan hanya tersimpan di perangkat ini sampai Apps Script diperbarui.'}</p><button id="tl-ok">Simpan</button> <button id="tl-x" class="ghost">Tutup</button>`;
 el('tl-x').onclick=()=>m.close();
 el('tl-ok').onclick=async()=>{const v={status:el('tl-s').value,pic:el('tl-p').value,target:el('tl-d').value,uraian:el('tl-u').value},msg=el('tl-m');
  try{if(TL){msg.textContent='Menyimpan…';const d=await(await fetch(API,{method:'POST',body:JSON.stringify({action:'rekapUpload',token:tokAdm(),tl:{pyl:p,...v}})})).json();if(d.error){localStorage.removeItem('tok_admin');throw new Error(d.error)}TL[p]=v;muat(true)}
   else{lokal[p]=v;localStorage.setItem('tl',JSON.stringify(lokal))}msg.textContent='Tersimpan';draw()}catch(e){msg.textContent='Gagal: '+e.message}};
 m.showModal()}
el('g-u').onclick=e=>{const b=e.target.closest('[data-p]');if(b)buka(b.dataset.p)};
let DATA=null;
async function kirim(simpan){const s=el('u-s');s.textContent=simpan?'Menyimpan…':'Memeriksa…';el('u-ok').hidden=true;
 try{const d=await(await fetch(API,{method:'POST',body:JSON.stringify({action:'rekapUpload',token:tokAdm(),simpan,data:DATA})})).json();
  if(d.error){localStorage.removeItem('tok_admin');throw new Error(d.error)}
  s.textContent=`${simpan?'Tersimpan':'Hasil periksa'}: ${d.baru} baris baru, ${d.isi} baris dilengkapi, ${d.sama} sudah ada, ${d.ragu} dilewati karena cocok dengan lebih dari satu baris. Kolom terbaca: ${d.kolom.join(', ')}.`;
  if(simpan)muat(true);else el('u-ok').hidden=!(d.baru+d.isi)}catch(e){s.textContent='Gagal: '+e.message}}
el('u-f').onchange=async e=>{const f=e.target.files[0];if(!f)return;
 if(!window.XLSX)await new Promise((ok,no)=>{const j=document.createElement('script');j.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';j.onload=ok;j.onerror=no;document.head.appendChild(j)});const wb=XLSX.read(await f.arrayBuffer(),{cellDates:false});
 const sheets=wb.SheetNames.map(n=>XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:false,dateNF:'yyyy-mm-dd',defval:''}));
 DATA=sheets.find(r=>r.slice(0,15).some(x=>x.some(c=>/penyulang/i.test(c))));
 if(!DATA){el('u-s').textContent='Kolom Penyulang tidak ditemukan di file ini.';return}kirim(false)};
el('u-ok').onclick=()=>kirim(true);el('g-r').onclick=()=>{document.querySelectorAll('.filters select,.filters input').forEach(x=>x.value='');el('g-j').value='T';draw()};
document.querySelectorAll('.filters select,.filters input').forEach(x=>x.oninput=draw);el('rf').addEventListener('click',()=>muat(true));muat()})();
