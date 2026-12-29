// Tambahkan file ini di Apps Script yang sama. Lihat BACA_DULU.txt
const REKAP_ID='1pbtWnL0OXC3O3oWXZHhJT13nMgw8eUv824o1m3riyOo', REKAP_TAB='REKAP';
const KOLOM={tgl:['tanggal','tgl','tanggalpadam','tglpadam','tanggalgangguan'],bln:['bulan'],jam:['jam','jampadam','jamtrip','jamkeluar','waktupadam'],
 ulp:['ulp','unit'],up3:['up3'],gi:['garduinduk','gi'],pyl:['penyulang','namapenyulang','feeder'],rec:['recloser','keypoint','recloserkeypoint','lbsrecloser'],
 sec:['section','seksi'],relay:['relay'],open:['open'],close:['close'],sebab:['penyebab','penyebabpadam','penyebabgangguan'],ket:['keterangan','ket','uraian'],durasi:['durasi','lamapadam','durasimenit','durasijam']};
const norm_=s=>String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]/g,'');
function peta_(rows){for(let i=0;i<Math.min(rows.length,15);i++){const h=rows[i].map(norm_),m={};
  for(const f in KOLOM){const j=h.findIndex(x=>KOLOM[f].includes(x));if(j>=0)m[f]=j}
  if('pyl' in m&&'tgl' in m)return{i,m}}return null}
// Nilai dibaca sesuai tampilan sel; tanggal dan jam diseragamkan.
function teks_(v,f){let s=String(v==null?'':v).trim();
  if(f==='tgl'){const d=s.match(/^(\d{1,2})[\/\- ]([A-Za-z]{3,}|\d{1,2})[\/\- ](\d{2}|\d{4})$/);
    if(d){const b=+d[2]||'janfebmaraprmeijunjulagusepoktnovdes'.indexOf(d[2].slice(0,3).toLowerCase().replace('may','mei').replace('aug','agu').replace('oct','okt').replace('dec','des'))/3+1;
      return (d[3].length===2?'20':'')+d[3]+'-'+('0'+b).slice(-2)+'-'+('0'+d[1]).slice(-2)}}
  if(['jam','open','close'].includes(f)&&/^\d:/.test(s))s='0'+s;
  return s}
function baca_(){const ss=SpreadsheetApp.openById(REKAP_ID),sh=ss.getSheetByName(REKAP_TAB);if(!sh)throw new Error('Tab REKAP tidak ada');
  const v=sh.getDataRange().getDisplayValues(),p=peta_(v);if(!p)throw new Error('Judul kolom Tanggal dan Penyulang tidak ditemukan di REKAP');
  return{sh,v,p}}
function obj_(row,m){const o={};for(const f in m)o[f]=teks_(row[m[f]],f);return o}
function rekapGet_(){const b=baca_();return json_({tl:tlBaca_(),kolom:Object.keys(b.p.m),rows:b.v.slice(b.p.i+1).map(r=>obj_(r,b.p.m)).filter(o=>/^\d{4}-/.test(o.tgl)&&o.pyl&&!/^(dimasukkan|dilepas)$/i.test(o.relay||''))})}
// Sama = tanggal + penyulang sama, dan jam/recloser/section tidak bertentangan (kosong dianggap cocok).
function cocok_(a,b){return a.tgl===b.tgl&&norm_(a.pyl)===norm_(b.pyl)&&['jam','rec','sec','relay','open','close'].every(f=>!a[f]||!b[f]||norm_(a[f])===norm_(b[f]))}
function rekapUpload_(body){
  const token=PropertiesService.getScriptProperties().getProperty('ADMIN_TOKEN');
  if(!token||body.token!==token)return json_({error:'Token admin salah atau belum diatur'});
  if(body.tl)return tlSimpan_(body.tl);
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{const p=peta_(body.data);if(!p)return json_({error:'Logsheet harus punya kolom Tanggal dan Penyulang'});
    const b=baca_(),m=b.p.m,lama=b.v.slice(b.p.i+1).map((r,k)=>({n:b.p.i+2+k,o:obj_(r,m)}));
    let akhir=b.p.i+1,baru=0,isi=0,sama=0,ragu=0;lama.forEach(x=>{if(x.o.tgl||x.o.pyl)akhir=x.n});
    const tulis=(n,f,val)=>{if(!body.simpan)return;const c=b.sh.getRange(n,m[f]+1);if(!c.getFormula())c.setValue(/^[=+]/.test(val)?"'"+val:val)};
    body.data.slice(p.i+1).forEach(r=>{const o=obj_(r,p.m);if(!/^\d{4}-/.test(o.tgl)||!o.pyl)return;
      if(!o.bln)o.bln=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][+o.tgl.slice(5,7)-1]||'';
      const c=lama.filter(x=>cocok_(x.o,o));
      if(c.length>1){ragu++;return}
      if(c.length){let ada=false;for(const f in m)if(o[f]&&!c[0].o[f]){tulis(c[0].n,f,o[f]);c[0].o[f]=o[f];ada=true}ada?isi++:sama++;return}
      akhir++;baru++;if(body.simpan&&akhir>b.sh.getMaxRows())b.sh.insertRowAfter(akhir-1);
      for(const f in m)if(o[f])tulis(akhir,f,o[f]);lama.push({n:akhir,o})});
    return json_({baru,isi,sama,ragu,disimpan:!!body.simpan,kolom:Object.keys(p.m).filter(f=>f in m)})
  }finally{lock.releaseLock()}}
function json_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}

// Catatan tindak lanjut disimpan di tab TINDAK_LANJUT (dibuat otomatis), satu baris per penyulang.
function tlBaca_(){const sh=SpreadsheetApp.openById(REKAP_ID).getSheetByName('TINDAK_LANJUT'),o={};
  if(sh)sh.getDataRange().getDisplayValues().slice(1).forEach(r=>o[r[0]]={status:r[1],pic:r[2],target:r[3],uraian:r[4]});return o}
function tlSimpan_(t){const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{const ss=SpreadsheetApp.openById(REKAP_ID);let sh=ss.getSheetByName('TINDAK_LANJUT');
    if(!sh){sh=ss.insertSheet('TINDAK_LANJUT');sh.appendRow(['Penyulang','Status','Penanggung jawab','Target','Uraian','Diperbarui'])}
    const row=[t.pyl,t.status,t.pic,t.target,t.uraian].map(v=>/^[=+\-@]/.test(v)?"'"+v:String(v||''));row.push(new Date());
    const i=sh.getDataRange().getDisplayValues().findIndex((r,k)=>k&&r[0]===t.pyl);
    if(i<0)sh.appendRow(row);else sh.getRange(i+1,1,1,row.length).setValues([row]);return json_({ok:true})}
  finally{lock.releaseLock()}}
