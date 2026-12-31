
(()=>{
const C=window.CONFIG,$=s=>document.querySelector(s);
const norm=s=>(s||"").toString().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\.(jpe?g|png|webp|heic)$/i,"").replace(/[^a-z0-9]+/gi," ").trim().toLowerCase();
const state={all:[],cat:"Todos",sub:"",q:"",view:[]};
const ICON={phone:'<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
wa:'<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 19z"/></svg>',user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',zoom:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M11 8v6M8 11h6"/></svg>'};
const esc=s=>(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const thumb=(id,w)=>`https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;
const digits=t=>(t||"").replace(/\D/g,"");
const wa=t=>{let d=digits(t);if(d.length===9)d="51"+d;return d.length>=11?`https://wa.me/${d}`:""};

async function sheet(){
 const u=`https://docs.google.com/spreadsheets/d/${C.SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(C.SHEET_TAB)}&headers=1&_=${Date.now()}`;
 const t=await (await fetch(u)).text();
 const j=JSON.parse(t.slice(t.indexOf("{"),t.lastIndexOf("}")+1));
 const cols=j.table.cols.map(c=>norm(c.label).replace(/ /g,"_"));
 return j.table.rows.map(r=>{const o={};cols.forEach((k,i)=>o[k]=r.c[i]&&r.c[i].v!=null?(r.c[i].f&&typeof r.c[i].v==="number"?r.c[i].f:r.c[i].v):"");return o});
}
async function drive(){
 if(!C.API_KEY||!C.FOLDER_ID)return{};
 const m={};let pt="";
 do{const u=`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(`'${C.FOLDER_ID}' in parents and trashed=false and mimeType contains 'image/'`)}&fields=nextPageToken,files(id,name,modifiedTime)&pageSize=1000&key=${C.API_KEY}${pt?"&pageToken="+pt:""}`;
 const j=await (await fetch(u)).json();(j.files||[]).forEach(f=>m[norm(f.name)]={id:f.id,v:f.modifiedTime});pt=j.nextPageToken||""}while(pt);
 return m;
}
const RR_N=['relacionista','nombre_relacionista','relaciones_publicas','rrpp','responsable_rrpp'];
const RR_T=['telefono_relacionista','tel_relacionista','celular_relacionista','telefono_rrpp','tel_rrpp','relacionista_telefono'];
const pick=(r,ks)=>{for(const k of ks)if(r[k]!==undefined&&String(r[k]).trim()!=="")return r[k];return""};
function build(rows,files){
 return rows.filter(r=>r.nombre&&String(r.activo||"si").toLowerCase()!=="no").map(r=>{
  const f=files[norm(r.nombre)]||{};const id=r.foto_id||f.id||"";
  return{nombre:String(r.nombre).trim(),cargo:r.cargo||"",cat:/reg/i.test(r.categoria)?"Regional":/prov/i.test(r.categoria)?"Provincial":(r.categoria||"Otros"),
   sub:r.subcategoria||r.entidad||"",tel:String(r.telefono||"").trim(),rr:String(pick(r,RR_N)).trim(),rrtel:String(pick(r,RR_T)).trim(),orden:Number(r.orden)||999,id,v:f.v||""}
 }).sort((a,b)=>a.orden-b.orden||a.nombre.localeCompare(b.nombre,"es"));
}
function tabs(){
 const cats=["Todos",...new Set(state.all.map(a=>a.cat))];
 $("#tabs").innerHTML=cats.map(c=>`<button role="tab" class="${c===state.cat?"on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
 const subs=[...new Set(state.all.filter(a=>state.cat==="Todos"||a.cat===state.cat).map(a=>a.sub).filter(Boolean))];
 $("#chips").innerHTML=subs.length?[`<button class="${!state.sub?"on":""}" data-s="">Todas</button>`,...subs.map(s=>`<button class="${state.sub===s?"on":""}" data-s="${esc(s)}">${esc(s)}</button>`)].join(""):"";
}
function render(){
 const q=norm(state.q);
 const rank=c=>({Regional:0,Provincial:1}[c]??2);
 const f=state.all.filter(a=>(state.cat==="Todos"||a.cat===state.cat)&&(!state.sub||a.sub===state.sub)&&(!q||norm(a.nombre+" "+a.cargo+" "+a.sub).includes(q)));
 const cats={};f.forEach(a=>{const s=a.sub||"General";((cats[a.cat]??={})[s]??=[]).push(a)});
 const catKeys=Object.keys(cats).sort((x,y)=>rank(x)-rank(y)||x.localeCompare(y,"es"));
 let html="",flat=[];
 catKeys.forEach(c=>{
  const subs=Object.entries(cats[c]).sort((x,y)=>Math.min(...x[1].map(a=>a.orden))-Math.min(...y[1].map(a=>a.orden)));
  const total=subs.reduce((n,s)=>n+s[1].length,0);
  html+=`<h2 class="sec-cat ${esc(c)}"><span>${esc(c)}</span><em>${total}</em></h2>`;
  subs.forEach(([s,list])=>{
   if(s!=="General"||subs.length>1)html+=`<h3 class="sec-sub">${esc(s)}<em>${list.length}</em></h3>`;
   html+=`<div class="grid">`+list.map(a=>{const i=flat.push(a)-1;
    return `<article class="card" style="animation-delay:${Math.min(i,12)*30}ms"><button class="ph" data-i="${i}" aria-label="Ampliar foto de ${esc(a.nombre)}">${a.id?`<img loading="lazy" src="${thumb(a.id,500)}" alt="${esc(a.nombre)}" onerror="this.remove()">`:""}<span class="badge ${esc(a.cat)}">${esc(a.cat)}</span><span class="zoom">${ICON.zoom}</span></button>
    <div class="info"><h3>${esc(a.nombre)}</h3><p>${esc(a.cargo)}</p>${acts(a)}</div></article>`}).join("")+`</div>`;
  });
 });
 state.view=flat;
 $("#count").textContent=`${flat.length} autoridad${flat.length===1?"":"es"}`;
 $("#msg").textContent=flat.length?"":"Sin resultados.";
 $("#grid").innerHTML=html;
}
function btns(t,label){const w=wa(t);return `<div class="acts">${t?`<a href="tel:${digits(t)}">${ICON.phone}${esc(t)}</a>`:`<a class="off">${ICON.phone}${label}</a>`}${w?`<a class="wa" href="${w}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON.wa}</a>`:""}</div>`}
function acts(a){
 let h=btns(a.tel,"Sin teléfono");
 if(a.rr||a.rrtel)h+=`<div class="rr"><span class="rr-l">${ICON.user}Relaciones públicas</span>${a.rr?`<span class="rr-n">${esc(a.rr)}</span>`:""}${a.rrtel?btns(a.rrtel,""):""}</div>`;
 return h}
let cur=0;
function open(i){cur=(i+state.view.length)%state.view.length;const a=state.view[cur];
 $("#lbi").src=a.id?thumb(a.id,1600):"";$("#lbi").alt=a.nombre;$("#lbk").textContent=a.cat+(a.sub?" · "+a.sub:"");
 $("#lbname").textContent=a.nombre;$("#lbrole").textContent=a.cargo;$("#lbact").innerHTML=acts(a);$("#lb").hidden=false;document.body.style.overflow="hidden"}
function close(){$("#lb").hidden=true;document.body.style.overflow=""}
async function load(force){
 $("#reload").classList.add("spin");
 const cached=!force&&localStorage.getItem("mpch_auth");
 if(cached){try{state.all=JSON.parse(cached);tabs();render()}catch(e){}}
 try{const [r,f]=await Promise.all([sheet(),drive()]);state.all=build(r,f);localStorage.setItem("mpch_auth",JSON.stringify(state.all));
  $("#stamp").textContent="· Actualizado "+new Date().toLocaleString("es-PE",{dateStyle:"short",timeStyle:"short"});tabs();render()}
 catch(e){if(!state.all.length)$("#msg").textContent="No se pudo cargar la hoja. Verifique que sea pública y que el SHEET_ID sea correcto."}
 $("#reload").classList.remove("spin");
}
$("#tabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;state.cat=b.dataset.c;state.sub="";tabs();render()};
$("#chips").onclick=e=>{const b=e.target.closest("button");if(!b)return;state.sub=b.dataset.s;tabs();render()};
$("#q").oninput=e=>{state.q=e.target.value;render()};
$("#grid").onclick=e=>{const b=e.target.closest(".ph");if(b)open(+b.dataset.i)};
$("#reload").onclick=()=>load(true);
$("#lbc").onclick=close;$("#lbp").onclick=()=>open(cur-1);$("#lbn").onclick=()=>open(cur+1);
$("#lb").onclick=e=>{if(e.target.id==="lb")close()};
document.onkeydown=e=>{if($("#lb").hidden)return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")open(cur-1);if(e.key==="ArrowRight")open(cur+1)};
let x0;$("#lb").ontouchstart=e=>x0=e.touches[0].clientX;$("#lb").ontouchend=e=>{const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>60)open(cur+(d<0?1:-1))};
load();
})();
