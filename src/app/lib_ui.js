/* ---------- reference library ---------- */
const BOOKS=/*BOOKS*/,CAT={
wafayat:['وفيات الأعيان وأنباء أبناء الزمان','ابن خلكان (ت 681هـ)','Complete text in 7 volumes. The modern editor\u2019s footnotes are left out.'],
jawahir:['جواهر الأدب في أدبيات وإنشاء لغة العرب','أحمد الهاشمي (ت 1943م)','Both volumes, as held in the scholarly digital text. Its page numbers jump in places, so check a printed copy before citing.'],
lugha:['اللغة العربية كائن حي','جرجي زيدان (ت 1914م)','Complete.'],
tamaddun:['تاريخ التمدن الإسلامي','جرجي زيدان (ت 1914م)','Complete in 5 volumes. Volume 3 covers language, poetry and the sciences.'],
tarajim:['تراجم مشاهير الشرق في القرن التاسع عشر','جرجي زيدان (ت 1914م)','Complete in 2 volumes. Volume 2 covers writers and journalists.'],
rafii:['تاريخ آداب العرب','مصطفى صادق الرافعي (ت 1937م)','Complete in 3 volumes. Added because it covers much of the same ground as the protected books.'],
shaykhu:['تاريخ الآداب العربية (1800–1925)','لويس شيخو (ت 1927م)','Complete. Added for the modern period and the press.']};
const ZURL='https://downloads.hindawi.org/books/18683951.epub';
const OWN=[['zayyat','تاريخ الأدب العربي','أحمد حسن الزيات (ت 1968م)','1 volume. Reported free of copyright in Egypt since 2018, but no reliable searchable text was found to include.'],
['fakhuri','الجامع في تاريخ الأدب العربي: الأدب القديم، الأدب الحديث','حنا الفاخوري (ت 2011م)','2 volumes. Protected by copyright.'],
['dayf','تاريخ الأدب العربي','شوقي ضيف (ت 2005م)','10 volumes: العصر الجاهلي، العصر الإسلامي، العصر العباسي الأول، العصر العباسي الثاني، ثم أجزاء عصر الدول والإمارات. Protected by copyright.'],
['farrukh','تاريخ الأدب العربي (الأجزاء 1–6)','عمر فروخ (ت 1987م)','6 volumes: 1–3 cover the East up to the Ottoman conquest, 4–6 the Maghrib and al-Andalus. Protected by copyright.']];
const cache={},wait={};let mine=[],find={q:'',s:'all',r:[],run:0,done:1},db=null;
window.LIB=(f,d)=>{cache[f]=d;if(wait[f])wait[f].ok(d)};
const LP=N?'file:///android_asset/lib/':'lib/';
function vol(f){if(cache[f])return Promise.resolve(cache[f]);if(wait[f])return wait[f].p;const w={};w.p=new Promise((ok,no)=>{w.ok=ok;const s=document.createElement('script');s.src=LP+f+'.js';s.onerror=()=>{delete wait[f];no(new Error('missing'))};document.head.append(s)});wait[f]=w;return w.p}
const norm=s=>s.replace(/[\u064b-\u0652\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
const allBooks=()=>Object.keys(BOOKS).map(id=>({id,t:CAT[id][0],a:CAT[id][1],n:CAT[id][2],v:BOOKS[id]})).concat(mine);
const bookOf=f=>allBooks().find(b=>b.v.some(v=>v.f==f));
const label=(f,g)=>{const b=bookOf(f),v=b.v.find(v=>v.f==f);return b.t+(b.v.length>1?'، '+v.t:'')+(g?'، ص '+g:'')};
/* the reader's own books live in this phone's storage only */
const idb=()=>db?Promise.resolve(db):new Promise((ok,no)=>{const r=indexedDB.open('apa-books',1);r.onupgradeneeded=()=>r.result.createObjectStore('b',{keyPath:'id'});r.onsuccess=()=>ok(db=r.result);r.onerror=()=>no(r.error)});
const tx=(m,f)=>idb().then(d=>new Promise((ok,no)=>{const r=f(d.transaction('b',m).objectStore('b'));r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
function adopt(b){b.v.forEach(v=>{cache[v.f]=v.d});mine=mine.filter(x=>x.id!=b.id).concat({id:b.id,t:b.t,a:b.a,n:'Added by you. Stored only on this device.',own:1,v:b.v.map(({f,t,w})=>({f,t,w}))})}
const loadMine=()=>tx('readonly',s=>s.getAll()).then(L=>L.forEach(adopt)).catch(()=>{});
async function unzip(buf){const u=new Uint8Array(buf),v=new DataView(buf);let e=u.length-22;while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;if(e<0)throw new Error('This is not an EPUB file.');
 let n=v.getUint16(e+10,true),p=v.getUint32(e+16,true);const m={},td=new TextDecoder();
 while(n--){const c=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),o=v.getUint32(p+42,true),name=td.decode(u.subarray(p+46,p+46+nl));const st=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true);m[name]={c,d:u.subarray(st,st+cs)};p+=46+nl+xl+cl}
 return async name=>{const f=m[name];if(!f)return null;if(!f.c)return td.decode(f.d);return new Response(new Blob([f.d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}}
const sp=s=>s.replace(/\s+/g,' ').trim(),BLK='p,li,blockquote,td,dd,dt,div,section,figure,table,ul,ol,h1,h2,h3,h4,h5,h6';
function harvest(doc,out){const walk=e=>{if(/^(nav|script|style|head|sup)$/i.test(e.localName))return;const h=/^h([1-6])$/i.exec(e.localName);
  if(h){const t=sp(e.textContent);if(t)out.push([+h[1],t]);return}
  const k=[...e.children].filter(c=>c.matches(BLK));
  if(k.length==2&&k.every(c=>!c.querySelector(BLK)&&c.textContent.length<90)&&/vers|bayt|line|poe|row|tr/i.test((e.className||'')+e.localName)){out.push([0,k.map(c=>sp(c.textContent)).join(' ... ')]);return}
  if(!k.length){const t=sp(e.textContent);if(t&&e.matches(BLK))out.push([0,t]);else[...e.children].forEach(walk);return}
  [...e.children].forEach(walk)};walk(doc.body||doc.documentElement)}
async function fromEpub(buf){const get=await unzip(buf),X=(s,t)=>new DOMParser().parseFromString(s,t),box=await get('META-INF/container.xml');if(!box)throw new Error('This is not an EPUB file.');
 const opf=X(box,'text/xml').getElementsByTagNameNS('*','rootfile')[0].getAttribute('full-path'),dir=opf.replace(/[^/]*$/,''),O=X(await get(opf),'text/xml'),tag=t=>[...O.getElementsByTagNameNS('*',t)],man={};
 tag('item').forEach(i=>man[i.getAttribute('id')]=i);const out=[];
 for(const r of tag('itemref')){const it=man[r.getAttribute('idref')];if(!it||/\bnav\b/.test(it.getAttribute('properties')||''))continue;const path=new URL(it.getAttribute('href'),'https://x/'+dir).pathname.slice(1);const s=await get(decodeURIComponent(path));if(!s)continue;let d=X(s,'application/xhtml+xml');if(d.querySelector('parsererror'))d=X(s,'text/html');harvest(d,out)}
 const g=t=>tag(t)[0]?sp(tag(t)[0].textContent):'';return{t:g('title')||'كتاب',a:g('creator'),out}}
function fromText(s,name){return{t:name.replace(/\.\w+$/,''),a:'',out:s.split(/\r?\n/).map(sp).filter(Boolean).map(l=>/^(الباب|الفصل|الجزء|المقدمة|مقدمة|تمهيد|القسم)(\s|$)/.test(l)&&l.length<90?[/^الجزء/.test(l)?1:2,l]:[0,l])}}
function makeBook(r,id){const parts=[];let cur=null;const PT=/^(الجزء|المجلد) (الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر)(?![\u0621-\u064a])/;
 const heads=new Set(r.out.filter(([l,t])=>l&&PT.test(t)).map(x=>PT.exec(x[1])[0])),split=heads.size>1,seen=new Set();
 for(const[l,t]of r.out){const m=split&&l&&PT.exec(t);if(!cur||m&&!seen.has(m[0])){if(m)seen.add(m[0]);cur={t:m?m[0]:split?'البداية':'الكتاب كاملًا',c:[],P:[]};parts.push(cur)}
  if(l)cur.c.push([l>2?2:1,t,cur.P.length]);cur.P.push((l?'\u0002':'')+t)}
 if(!parts.length||r.out.length<5)throw new Error('No readable text was found. A scanned book has only pictures of pages.');
 return{id,t:r.t,a:r.a,v:parts.map((p,i)=>{if(!p.c.length||p.c[0][2]>0)p.c.unshift([1,'البداية',0]);const x=p.P.join('\n');return{f:id+'v'+i,t:p.t,w:(x.match(/[\u0621-\u064a]+/g)||[]).length,d:{t:p.t,c:p.c,g:0,x}}})}}
let note='';const say=t=>{note=t;const e=$('ln');if(e)e.textContent=t};
async function addBook(buf,name,id,meta){try{say('Reading the book...');const r=/^PK/.test(new TextDecoder('latin1').decode(new Uint8Array(buf,0,2)))?await fromEpub(buf):/\.pdf$/i.test(name)||new TextDecoder('latin1').decode(new Uint8Array(buf,0,4))=='%PDF'?(()=>{throw new Error('PDF files cannot be searched here. Use an EPUB or TXT copy.')})():fromText(new TextDecoder().decode(buf),name);
  const b=makeBook(r,id||'own'+Date.now());Object.assign(b,meta||{});adopt(b);let kept=1;try{await tx('readwrite',s=>s.put(b))}catch(e){kept=0}
  note=kept?'Added: '+b.t:'Added for now, but this device did not let the app store it.';if(location.hash.slice(1,8)=='library')draw(1)}catch(e){say(e.message||'The book could not be read.')}}
window.onBook=(k,v)=>{if(k=='progress')say('Downloading: '+v);else if(k=='error')say('The download did not finish. Check your internet connection and try again.');else{let s='',n=+v;const parts=[];for(let i=0;i<n;i++)parts.push(atob(N.chunk(i)));let len=0;parts.forEach(p=>len+=p.length);const u=new Uint8Array(len);let o=0;parts.forEach(p=>{for(let i=0;i<p.length;i++)u[o++]=p.charCodeAt(i)});addBook(u.buffer,'zaydan.epub','zaydan',{t:'تاريخ آداب اللغة العربية',a:'جرجي زيدان (ت 1914م)'})}};
const ln=(m,re)=>{const h=m[0]=='\u0002',t=esc(h?m.slice(1):m),mk=s=>{if(!re)return s;return s.replace(re,'<mark>$&</mark>')};if(h)return`<h3 class="bh">${mk(t)}</h3>`;const a=m.split(' ... ');return a.length==2&&m.length<120?`<div class="v">${a.map(x=>`<span>${mk(esc(x))}</span>`).join('')}</div>`:`<p>${mk(t)}</p>`};
const loose=q=>{const c={'ا':'[اأإآٱ]','ه':'[هة]','ي':'[يىئ]','و':'[وؤ]'};return q.trim()?new RegExp(q.trim().split(/\s+/).map(w=>[...norm(w)].map(x=>(c[x]||x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))+'[\u064b-\u0652\u0640]*').join('')).join('|'),'g'):null};
function hits(){return find.r.map(h=>`<a class="hit" href="#read-${h.f}-${h.s}-${h.i}"><span class="mod">${esc(label(h.f,h.g))}: ${esc(h.h)}</span><span class="hx">${esc(h.x).replace(loose(find.q),'<mark>$&</mark>')}</span></a>`).join('')}
function showFind(){const e=$('res');if(!e)return;e.innerHTML=hits();$('cnt').textContent=find.q?(find.done?(find.r.length?find.r.length+(find.r.length>=200?' or more':'')+(find.r.length==1?' passage found':' passages found'):'No passage has all these words. Try fewer words or another spelling.'):'Searching... '+find.r.length+' so far'):''}
async function search(q,s){const run=++find.run;Object.assign(find,{q,s,r:[],done:0});showFind();const w=norm(q).split(/\s+/).filter(Boolean),fs=allBooks().filter(b=>s=='all'||b.id==s).flatMap(b=>b.v.map(v=>v.f));
 if(w.length)for(const f of fs){let d;try{d=await vol(f)}catch(e){continue}if(run!=find.run)return;const O=d.x.split('\n'),Z=norm(d.x).split('\n');
  for(let i=0;i<Z.length&&find.r.length<200;i++){const z=Z[i];if(!w.every(x=>z.includes(x)))continue;let c=0;while(c+1<d.c.length&&d.c[c+1][2]<=i)c++;const j=Math.max(0,z.indexOf(w[0])-70),t=O[i].replace('\u0002','');find.r.push({f,s:c,i,g:d.g?d.g[i]:0,h:d.c[c][1],x:(j?'...':'')+t.slice(j,j+260)+(t.length>j+260?'...':'')})}
  showFind();await new Promise(r=>setTimeout(r));if(find.r.length>=200)break}
 if(run==find.run){find.done=1;showFind()}}
const words=b=>Math.round(b.v.reduce((a,v)=>a+v.w,0)/1000)+',000 words';
Object.assign(V,{
library(){const has=mine.some(b=>b.id=='zaydan'),A=allBooks(),card=b=>`<a class="bk" href="#book-${b.id}"><b dir="rtl">${esc(b.t)}</b><span dir="rtl" class="mod">${esc(b.a||'')}</span><span class="mod">${b.v.length>1?b.v.length+' volumes, ':''}${words(b)}</span></a>`;return `
<h2 style="font-size:28px">Reference library</h2><p>Read and search the main books on the history of Arabic literature. ${N?'They work without internet.':''}</p>
<form id="sf2"><input id="fq" dir="rtl" type="search" placeholder="ابحث في الكتب: اسم أو كلمة أو عبارة" aria-label="Search the books" value="${esc(find.q)}"><div class="row"><select id="fs" aria-label="Where to search"><option value="all">All books</option>${A.map(b=>`<option value="${b.id}" ${find.s==b.id?'selected':''}>${esc(b.t)}</option>`).join('')}</select><button class="btn">Search</button></div></form>
<p id="cnt" role="status" style="margin:12px 0 0;font-weight:600"></p><div id="res" dir="rtl"></div>
<h3 class="lh">Ready to read</h3>${['wafayat','jawahir','tamaddun','tarajim','lugha'].map(i=>card(A.find(b=>b.id==i))).join('')}${mine.map(card).join('')}
${has?'':`<div class="bk"><b dir="rtl">تاريخ آداب اللغة العربية (4 أجزاء)</b><span dir="rtl" class="mod">جرجي زيدان (ت 1914م)</span><span class="mod">His main history of Arabic literature. Free of copyright; the Hindawi Foundation offers it as a free download.</span><span class="row" style="margin-top:8px">${N?'<button class="btn" id="zd">Download into the library</button>':`<a class="btn" href="${ZURL}">1. Get the free EPUB</a><span>2. Then add it with the button below.</span>`}</span></div>`}
<p id="ln" role="status" style="font-weight:600;margin:12px 0">${esc(note)}</p>
<h3 class="lh">Also included</h3>${['rafii','shaykhu'].map(i=>card(A.find(b=>b.id==i))).join('')}
<h3 class="lh">Books you need to add yourself</h3><p>These cannot be copied into a shared app. If you have an EPUB or TXT copy, add it here and it becomes searchable like the others. It stays on your device and is not sent when you share the app.</p>
${OWN.map(o=>`<div class="bk"><b dir="rtl">${o[1]}</b><span dir="rtl" class="mod">${o[2]}</span><span class="mod">${o[3]}</span></div>`).join('')}
<label class="btn o" style="margin-top:16px;cursor:pointer">Add my own copy<input type="file" id="fi" accept=".epub,.txt,application/epub+zip,text/plain" style="position:absolute;opacity:0;width:1px;height:1px"></label>
<h3 class="lh">Sources of the texts</h3><p class="mod"><a href="https://github.com/OpenITI">OpenITI corpus</a> (وفيات الأعيان، جواهر الأدب، الرافعي، شيخو) and <a href="https://www.hindawi.org">Hindawi Foundation</a> editions (زيدان). Keep this app free of charge when you share it.</p>`},
book(id){const b=allBooks().find(b=>b.id==id);if(!b)return V.library();return `<p><a href="#library">Library</a></p><h2 dir="rtl" style="font-size:28px">${esc(b.t)}</h2><p dir="rtl">${esc(b.a||'')}</p><p>${esc(b.n||'')}</p><input id="tf" dir="rtl" type="search" placeholder="ابحث في العناوين" aria-label="Filter headings"><div id="toc" dir="rtl"><p dir="ltr">Loading the contents...</p></div>${b.own?'<button class="btn o" id="del" style="margin-top:20px">Remove this book</button>':''}`},
read(){return '<div id="rd" dir="rtl"><p dir="ltr">Opening...</p></div>'}});
async function drawBook(id){const b=allBooks().find(b=>b.id==id);if(!b)return;const D=[];for(const v of b.v){try{D.push([v,await vol(v.f)])}catch(e){}}
 const put=()=>{const q=norm($('tf').value.trim());$('toc').innerHTML=D.length?D.map(([v,d])=>{const L=d.c.map((c,i)=>[c,i]).filter(([c])=>!q||norm(c[1]).includes(q));return L.length?`<details class="q" ${q||D.length==1?'open':''}><summary style="grid-template-columns:minmax(0,1fr) auto"><b>${esc(v.t)}</b><span class="mk" dir="ltr">${L.length} headings</span></summary><div>${L.slice(0,q?100:9999).map(([c,i])=>`<a class="tl l${c[0]}" href="#read-${v.f}-${i}">${esc(c[1])}</a>`).join('')}</div></details>`:''}).join('')||'<p dir="ltr">No heading matches.</p>':'<p dir="ltr">This book could not be opened. Update the app in Settings, then try again.</p>'};if(!$('toc'))return;put();$('tf').oninput=put;
 if($('del')){let s=0;$('del').onclick=async e=>{if(!s){s=1;e.target.textContent='Tap again to remove';return}try{await tx('readwrite',s=>s.delete(id))}catch(x){}mine=mine.filter(x=>x.id!=id);location.hash='library'}}}
async function drawRead(f,s,i){let d;try{d=await vol(f)}catch(e){$('rd').innerHTML='<p dir="ltr">This book could not be opened. Update the app in Settings, then try again.</p>';return}if(!$('rd'))return;
 const O=d.x.split('\n');s=Math.min(Math.max(0,s|0),d.c.length-1);const a=d.c[s][2];let e=s+1;while(e<d.c.length&&(d.c[e][2]==a||!O.slice(a,d.c[e][2]).some(m=>m[0]!='\u0002')))e++;const z=e<d.c.length?d.c[e][2]:O.length,b=bookOf(f);let prev=s-1;while(prev>0&&d.c[prev][2]==a)prev--;
 const re=i!=null&&find.q?loose(find.q):null;let from=i!=null?Math.max(a,i-30):a,to=Math.min(z,from+120),pg=0;
 const seg=(x,y)=>{let h='';for(let k=x;k<y;k++){if(d.g&&d.g[k]!=pg){pg=d.g[k];h+=`<div class="pg">ص ${pg}</div>`}h+=`<div id="p${k}" ${k==i?'class="here"':''}>${ln(O[k],re)}</div>`}return h};
 $('rd').innerHTML=`<p dir="ltr"><a href="#library">Library</a> / <a href="#book-${b.id}">Contents</a></p><p class="mod">${esc(label(f))}</p>${from>a?`<button class="btn o" id="up2" dir="ltr">Show earlier text</button>`:''}<article id="tx">${seg(from,to)}</article><button class="btn o" id="mo" dir="ltr" ${to<z?'':'hidden'}>Show more</button><div class="row" dir="ltr" style="margin-top:22px;justify-content:space-between">${prev>=0&&s>0?`<a class="btn o" href="#read-${f}-${prev}">Previous</a>`:'<span></span>'}${e<d.c.length?`<a class="btn" href="#read-${f}-${e}">Next section</a>`:''}</div>`;
 $('mo').onclick=()=>{const n=Math.min(z,to+120);$('tx').insertAdjacentHTML('beforeend',seg(to,n));to=n;$('mo').hidden=to>=z};if($('up2'))$('up2').onclick=()=>{pg=0;const n=Math.max(a,from-120);$('tx').insertAdjacentHTML('afterbegin',seg(n,from));from=n;$('up2').hidden=from<=a};
 if(i!=null&&$('p'+i))$('p'+i).scrollIntoView({block:'center'})}
function libOn(k,p){if(k=='library'){showFind();$('sf2').onsubmit=e=>{e.preventDefault();$('fq').blur();search($('fq').value.trim(),$('fs').value)};$('fi').onchange=async e=>{const f=e.target.files[0];if(f)addBook(await f.arrayBuffer(),f.name)};if($('zd'))$('zd').onclick=()=>{say('Starting the download...');N.fetchBook(ZURL)}}
 if(k=='book')drawBook(p[1]);if(k=='read')drawRead(p[1],p[2],p[3]==null?null:+p[3])}
