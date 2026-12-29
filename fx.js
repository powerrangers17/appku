// Efek gerak: muncul saat digulir, angka berhitung, dan pop-up
(()=>{const diam=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!diam){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{threshold:.05});
 document.querySelectorAll('main>section,main>.kpis').forEach(s=>{s.classList.add('rv');o.observe(s)});
 document.querySelectorAll('[data-n]').forEach(b=>{const akhir=b.textContent,n=+b.dataset.n,t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/1200);b.textContent=p<1?Math.round(n*p).toLocaleString('id-ID'):akhir;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
addEventListener('click',e=>{const t=e.target.closest('[data-pop]');if(!t)return;const[j,k]=t.dataset.pop.split('|'),img=t.querySelector('img');
 const d=document.createElement('dialog');d.className='pop';if(img)d.appendChild(img.cloneNode());
 d.insertAdjacentHTML('beforeend','<h2></h2><p></p><form method="dialog"><button>Tutup</button></form>');d.querySelector('h2').textContent=j;d.querySelector('p').textContent=k;
 if(img){const L=[...document.querySelectorAll('.dir')];let i=L.indexOf(t);
  const isi=n=>{i=(n+L.length)%L.length;const[a,b]=L[i].dataset.pop.split('|'),g=d.querySelector('img');g.src=L[i].querySelector('img').src;g.alt=a;d.querySelector('h2').textContent=a;d.querySelector('p').textContent=b};
  const nav=document.createElement('div');nav.className='geser';[['Sebelumnya',-1],['Berikutnya',1]].forEach(([x,s])=>{const k=document.createElement('button');k.textContent=x;k.className='ghost';k.onclick=()=>isi(i+s);nav.appendChild(k)});d.appendChild(nav);
  d.onkeydown=x=>{if(x.key==='ArrowLeft')isi(i-1);if(x.key==='ArrowRight')isi(i+1)}}
 d.onclose=()=>d.remove();d.onclick=x=>{if(x.target===d)d.close()};document.body.appendChild(d);d.showModal()})})();

// Tombol tema gelap/terang dan riak saat ditekan (semua menu)
(()=>{const h=document.documentElement,b=document.createElement('button'),nama=()=>b.textContent=h.dataset.theme==='dark'?'Mode terang':'Mode gelap';
b.className='tema ghost';nama();b.onclick=()=>{h.dataset.theme=h.dataset.theme==='dark'?'light':'dark';localStorage.setItem('tema',h.dataset.theme);nama()};
document.querySelector('.top img:last-child').before(b);
addEventListener('pointerdown',e=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches||e.target.closest('input,select,textarea,#map,dialog'))return;
 if(!e.target.closest('button,a,.tile,section,header'))return;const r=document.createElement('i');r.className='riak';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';document.body.appendChild(r);setTimeout(()=>r.remove(),600)})})();
