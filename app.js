const $=s=>document.querySelector(s),m=$('#m');
let items=[],cam=null,q='';
const db=new Promise((ok,no)=>{const r=indexedDB.open('wardrobe',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function load(){try{const d=await db;let v=await new Promise((ok,no)=>{const r=d.transaction('s').objectStore('s').get('items');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
items=v||JSON.parse(localStorage.wardrobe||'[]');home()}catch(e){m.innerHTML='<p>Could not read your saved clothes. Close the app and open it again.</p>'}}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function save(){const data=items,fail=()=>alert('Could not save. Free some phone storage and try again.');db.then(d=>{const t=d.transaction('s','readwrite');t.objectStore('s').put(data,'items');t.onabort=fail}).catch(fail);return true}
function stop(){cam?.getTracks().forEach(t=>t.stop());cam=null}
function show(h){stop();const sub=!h.startsWith('<h1>My Wardrobe');m.innerHTML=(sub?'<button id="hm" aria-label="Back to home" style="background:none;color:#1c1c1e;font-size:28px;padding:0 12px 0 0;min-width:48px;text-align:left">&#8592;</button>':'')+h;if(sub)$('#hm').onclick=home;scrollTo(0,0)}
const status=i=>i.out?'OUT':'IN';
const pic=i=>i.photo?`<span class="pic"><img src="${i.photo}" alt="Open photo"><em>&#8599;</em></span>`:'<span class="pic">No photo</span>';
m.addEventListener('click',e=>{const p=e.target.closest('.pic'),im=p&&p.querySelector('img');if(!im)return;e.stopPropagation();
const v=document.createElement('div');v.id='full';v.innerHTML='<div class="zs"><img alt="Product photo"></div><button class="bk" aria-label="Back">&#8592;</button><div class="zb"><button aria-label="Zoom out">&minus;</button><button aria-label="Zoom in">+</button></div>';
const box=v.querySelector('.zs'),g=box.firstChild,[out,inn]=v.querySelectorAll('.zb button');g.src=im.src;let z=1,d0=0,z0=1;
const zoom=n=>{n=Math.min(5,Math.max(1,n));const k=n/z,cx=box.scrollLeft+box.clientWidth/2,cy=box.scrollTop+box.clientHeight/2;z=n;g.style.width=g.style.height=n*100+'%';box.scrollLeft=cx*k-box.clientWidth/2;box.scrollTop=cy*k-box.clientHeight/2};
out.onclick=()=>zoom(z-.5);inn.onclick=()=>zoom(z+.5);g.ondblclick=()=>zoom(z>1?1:2.5);
const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
box.addEventListener('touchstart',t=>{if(t.touches.length===2){d0=dist(t.touches);z0=z}},{passive:true});
box.addEventListener('touchmove',t=>{if(t.touches.length===2&&d0){t.preventDefault();zoom(z0*dist(t.touches)/d0)}},{passive:false});
v.querySelector('.bk').onclick=()=>v.remove();document.body.append(v)},true);
const info=i=>{const j=a=>a.filter(Boolean).map(esc).join(' | ');return `<span><b class="nm">${esc(i.name)}</b><small>${j([i.category,i.brand])}</small><small>${j([i.size&&'Size '+i.size,i.colour,i.owner])}</small><small>${j([i.code])}</small></span><b class="${status(i)}">${status(i)}</b>`};
const row=i=>`<button class="row card" data-id="${i.id}" style="border-left-color:${catColour(i.category)}">${pic(i)}${info(i)}</button>`;
const list=(key,base,field)=>{let p=[];try{p=JSON.parse(localStorage[key]||'[]')}catch(e){}return [...new Set([...base,...p,...items.map(i=>i[field]).filter(Boolean)])]};
const people=()=>list('people',['Parv'],'owner'),cats=()=>list('categories',['Shirt','T-shirt','Pant','Jeans'],'category');
const pick=(id,label,all,val,add)=>`<label>${label}<select id="${id}">${(val?all:['',...all]).map(p=>`<option value="${esc(p)}"${p===val?' selected':''}>${esc(p||'Choose')}</option>`).join('')}<option value="+">${add}</option></select></label>`;
function adder(id,key,all,ask){const sel=$('#'+id);let last=sel.value;
sel.onchange=()=>{if(sel.value!=='+'){last=sel.value;return}
const n=(prompt(ask)||'').trim();if(!n||n==='+'){sel.value=last;return}
if(![...sel.options].some(o=>o.value===n)){sel.add(new Option(n,n),sel.options.length-1);try{localStorage[key]=JSON.stringify([...all(),n])}catch(e){}}
sel.value=last=n}}
const norm=t=>String(t||'').toLowerCase().replace(/[\s-]/g,'');
const match=(i,t)=>{const f=[i.name,i.brand,i.code,i.owner,i.colour,i.category,i.size,i.desc].map(norm),all=f.join('|');return t.trim().split(/\s+/).map(norm).filter(Boolean).every(x=>x.length<2?norm(i.size)===x:all.includes(x))};
function rows(list){m.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>detail(b.dataset.id))}
function home(){
show(`<h1>My Wardrobe<button id="set" aria-label="Settings" style="position:absolute;right:0;top:0;bottom:0;width:44px;min-height:0;padding:0;background:none;color:#111"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button></h1><div id="rem"></div><div style="position:relative"><input id="q" placeholder="Search type, colour, size, brand" value="${esc(q)}" style="padding-right:52px"><button id="qscan" aria-label="Scan barcode or QR" style="position:absolute;right:0;top:0;bottom:0;width:48px;min-height:0;padding:0;background:transparent;color:#1c1c1e"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7V4h4M17 4h4v3M21 17v3h-4M7 20H3v-3M7 8v8M10.5 8v8M14 8v8M17 8v8"/></svg></button></div><p id="count"></p><div id="list"></div>
<button class="soft wide" id="all">All history</button>
<div class="bar"><button id="scan">Scan</button><button id="add" aria-label="Add new item">+</button></div>`);
const draw=()=>{const l=items.filter(i=>match(i,q));
const o=items.filter(i=>i.out).length;$('#count').textContent=`All ${items.length}, in ${items.length-o}, out ${o}`;
$('#list').innerHTML=l.map(row).join('')||'<p>No clothes here. Tap Scan or + to add one.</p>';rows()};
draw();remind();$('#set').onclick=settings;$('#q').oninput=e=>{q=e.target.value;draw()};$('#scan').onclick=$('#qscan').onclick=scan;$('#add').onclick=()=>form();$('#all').onclick=history_;

}
const codeField=v=>`<label>Barcode / QR code<span style="display:block;position:relative"><input id="code" value="${esc(v)}" style="padding-right:52px"><button type="button" id="cscan" aria-label="Scan barcode or QR into this box" style="position:absolute;right:0;top:4px;bottom:0;width:48px;min-height:0;padding:0;background:transparent;color:#1c1c1e"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7V4h4M17 4h4v3M21 17v3h-4M7 20H3v-3M7 8v8M10.5 8v8M14 8v8M17 8v8"/></svg></button></span></label>`;
function overlay(body){const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:8;overflow:auto;background:#f5f5f3;padding:calc(env(safe-area-inset-top) + 16px) 16px 16px';o.innerHTML='<h1>Scan barcode or QR</h1>'+body+'<button class="soft wide" id="cx">Cancel</button>';document.body.append(o);o.querySelector('#cx').onclick=()=>{stop();o.remove()};return o}
const SWATCH=['#111111','#d93025','#e8710a','#f2b400','#188038','#1a73e8','#8430ce','#e52592'];
const savedColours=()=>{try{return JSON.parse(localStorage.catColours||'{}')}catch(e){return {}}};
const catColour=c=>{const v=items.find(i=>i.category===c&&i.catColour)?.catColour||savedColours()[c];return /^#[0-9a-f]{6}$/i.test(v)?v:'#111111'};
function colourPicker(){
const sel=$('#category'),box=document.createElement('div');
box.innerHTML='<label>Category colour<input type="color" id="cc" style="height:48px;padding:4px"></label><div style="display:flex;gap:6px;justify-content:space-between">'+SWATCH.map(c=>`<button type="button" data-c="${c}" aria-label="Colour ${c}" style="background:${c};width:32px;height:32px;min-height:0;padding:0;border-radius:50%"></button>`).join('')+'</div>';
sel.closest('label').after(box);
const show_=()=>{box.hidden=!sel.value||sel.value==='+';$('#cc').value=catColour(sel.value)};
box.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>$('#cc').value=b.dataset.c);
sel.addEventListener('change',show_);show_();
}
function setColour(cat,colour){if(!cat)return;items.forEach(i=>{if(i.category===cat)i.catColour=colour});
try{localStorage.catColours=JSON.stringify({...savedColours(),[cat]:colour})}catch(e){}}
function form(item,code=''){
const i=item||{code};let photo=i.photo||'';
const f=(k,l)=>`<label>${l}<input id="${k}" value="${esc(i[k])}"></label>`;
show(`<h1>${item?'Edit item':'Add item'}</h1><label>Photo (optional)<input type="file" id="ph" accept="image/*"></label>
${f('name','Name')}${f('desc','Description')}${f('brand','Company / brand')}${codeField(i.code)}${f('size','Size')}${f('colour','Colour')}${pick('category','Category',cats(),i.category||'','+ Add category')}${pick('owner','Whose is it',people(),i.owner||'Parv','+ Add person')}
<button class="wide" id="ok">Save item</button><button class="soft wide" id="no">Cancel</button>`);
$('#ph').onchange=e=>{const file=e.target.files[0];if(!file)return;const im=new Image();im.onload=()=>{const k=Math.min(1,1200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.7)};im.src=URL.createObjectURL(file)};
$('#cscan').onclick=scanInto;
adder('category','categories',cats,'Category name');adder('owner','people',people,'Person name');colourPicker();
$('#no').onclick=()=>item?detail(item.id):home();
$('#ok').onclick=()=>{const d={photo};for(const k of ['name','desc','brand','code','size','colour','category','owner'])d[k]=$('#'+k).value.trim();
if(!d.name)return alert('Enter a name.');
const colour=$('#cc').value;
let t=item;if(t)Object.assign(t,d);else{t={id:String(Date.now()),out:false,log:[{t:Date.now(),a:'Added'}],...d};items.unshift(t)}
setColour(d.category,colour);
if(save())detail(t.id)};
}
function detail(id){
const i=items.find(x=>x.id===id);if(!i)return home();
show(`<div class="card">${pic(i)}${info(i)}</div>${i.desc?`<p>${esc(i.desc)}</p>`:''}
<button class="wide" id="go">${i.out?'Put back (IN)':'Wear (OUT)'}</button>${i.log.length>1?`<button class="soft wide" id="undo">Undo mistake (${i.out?'mark IN':'mark OUT'})</button>`:''}<h2>History</h2>
${[...i.log].reverse().map(h=>`<p>${h.a}<small>${when(h.t)}</small></p>`).join('')}
<button class="soft wide" id="ed">Edit</button><button class="soft wide" id="del">Delete</button><button class="soft wide" id="back">Home</button>`);
$('#go').onclick=()=>{i.out=!i.out;i.log.push({t:Date.now(),a:i.out?'Worn (OUT)':'Put back (IN)'});save();detail(id)};
const u=$('#undo');if(u)u.onclick=()=>{i.log.pop();i.out=i.log[i.log.length-1].a==='Worn (OUT)';save();detail(id)};
$('#ed').onclick=()=>form(i);$('#back').onclick=home;
$('#del').onclick=()=>{if(confirm('Delete this item and its history?')){items=items.filter(x=>x!==i);save();home()}};
}
const when=t=>new Date(t).toLocaleString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true});
function history_(){
const l=items.flatMap(i=>i.log.map(h=>({i,h}))).sort((a,b)=>b.h.t-a.h.t);
show(`<h1>All history</h1><button class="soft wide" id="back">Home</button>${l.map(({i,h})=>`<button class="row" data-id="${i.id}"><span><b>${esc(i.name)}</b><small>${when(h.t)}</small></span>${esc(h.a)}</button>`).join('')||'<p>No history yet.</p>'}`);
rows();$('#back').onclick=home;
}
let hideRem=false;
const DAY=864e5;
const backupDue=()=>{let t=0;try{t=+localStorage.backupAt||0}catch(e){}t=t||Math.min(...items.flatMap(i=>i.log.map(h=>h.t)));return items.length>0&&Date.now()-t>30*DAY};
function remind(){
const box=$('#rem');
if(hideRem||!backupDue()){box.innerHTML='';return}
box.innerHTML='<div style="border:2px solid #111;border-radius:14px;padding:4px 4px 4px 12px;margin-bottom:12px;display:flex;align-items:center"><p id="remgo" style="flex:1;margin:8px 0;font-size:14px;text-decoration:underline">No backup in 30 days. Tap to save one.</p><button id="remx" aria-label="Close reminder" style="background:none;color:#111;font-size:22px">&times;</button></div>';
$('#remx').onclick=()=>{hideRem=true;box.innerHTML=''};$('#remgo').onclick=settings;
}
function settings(){
show(`<h1>Settings</h1><h2>Backup</h2><button class="soft wide" id="exp">Save backup</button><label class="file soft wide" style="display:block;text-align:center">Restore backup<input type="file" id="imp" accept=".json" hidden></label>`);
$('#exp').onclick=async()=>{try{localStorage.backupAt=Date.now()}catch(e){}hideRem=false;
const f=new File([JSON.stringify(items)],'wardrobe-backup.json',{type:'application/json'});
if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});
const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()};
$('#imp').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d))throw 0;
if(confirm('Replace all clothes with this backup?')){items=d;save();home()}}catch(x){alert('That file is not a wardrobe backup.')}};
}
function found(code){
const l=items.filter(i=>i.code===code);
if(!l.length)return form(null,code);
if(l.length===1)return detail(l[0].id);
show(`<h1>Which one?</h1>${l.map(row).join('')}<button class="soft wide" id="back">Home</button>`);rows();$('#back').onclick=home;
}
async function scan(){
show(`<h1>Scan barcode or QR</h1><div id="reader"><video playsinline muted autoplay></video><i></i></div><p id="msg">Allow camera. Hold the code 10 to 20 cm away, in good light.</p>
<label>Or type the code<input id="n"></label><button class="wide" id="use">Find</button><button class="soft wide" id="back">Home</button>`);
$('#back').onclick=home;$('#use').onclick=()=>{const v=$('#n').value.trim();if(v)found(v)};
camera($('#reader'),$('#msg'),found);
}
async function camera(box,msg,done){
const v=box.querySelector('video'),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1080}}});
if(!box.isConnected){s.getTracks().forEach(t=>t.stop());return}
cam=s;v.srcObject=s;await v.play()}
catch(e){msg.textContent='Camera did not open. Allow camera access in Settings, or type the code.';return}
try{while(box.isConnected){
if(v.videoWidth){c.width=v.videoWidth;c.height=v.videoHeight;x.drawImage(v,0,0);
const r=await ZXingWASM.readBarcodes(x.getImageData(0,0,c.width,c.height),{tryHarder:true,maxNumberOfSymbols:1});
if(box.isConnected&&r[0]?.text){navigator.vibrate?.(80);return done(r[0].text)}}
await new Promise(f=>setTimeout(f,150))}}
catch(e){msg.textContent='Scanner could not start. Close the app and open it again, or type the code.'}
}
function scanInto(){
document.activeElement?.blur();
const o=overlay('<div id="reader"><video playsinline muted autoplay></video><i></i></div><p>Allow camera. Hold the code 10 to 20 cm away, in good light.</p>');
camera(o.querySelector('#reader'),o.querySelector('p'),t=>{stop();o.remove();$('#code').value=t});
}
ZXingWASM.prepareZXingModule({overrides:{locateFile:(p,d)=>p.endsWith('.wasm')?'zxing.wasm':d+p}});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
load();
