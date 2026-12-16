/* ---------- content packs ----------
   Loads every pack listed in content/packs/index.json.
   Format: see CONTENT.md. Packs add trinkets (with their own images)
   and bar characters (portraits + rumours). They never touch game rules. */
const CAST={};
async function loadPacks(){
 let list=[];
 try{const r=await fetch('content/packs/index.json',{cache:'no-store'});if(!r.ok)return;list=await r.json()}catch(e){return}
 for(const name of list){
  if(!/^[a-z0-9_-]+$/i.test(name))continue;
  const base=`content/packs/${name}/`;
  try{
   const p=await (await fetch(base+'pack.json',{cache:'no-store'})).json();
   for(const it of p.items||[]){
    if(!it.id||!it.image)continue;
    const id='pk_'+name+'_'+it.id,img=new Image();img.src=base+it.image;
    ITEMS[id]={n:String(it.name||it.id),k:['small','floor','wall','ceil','flat'].includes(it.kind)?it.kind:'small',p:Math.max(0,Math.round(+it.price||10)),c:/^#[0-9a-f]{6}$/i.test(it.colour||'')?it.colour:'#cccccc',img,desc:String(it.description||''),by:String(p.author||name)};
    for(const loc of it.sold_at||[]){if(!LOC[loc]||!LOC[loc].mkt)continue;SHOP[loc]=SHOP[loc]||[];if(!SHOP[loc].includes(id))SHOP[loc].push(id)}
   }
   for(const c of p.cast||[]){
    if(!c.name||!LOC[c.station])continue;
    (CAST[c.station]=CAST[c.station]||[]).push({id:String(c.id||c.name).toLowerCase().replace(/[^a-z0-9_-]/g,''),pack:name,talk:c.talk&&typeof c.talk==='object'&&c.talk.nodes?c.talk:null,name:String(c.name),bio:String(c.bio||''),portrait:c.portrait?base+c.portrait:null,t:(c.rumours_true||[]).map(String),f:(c.rumours_false||[]).map(String)});
   }
  }catch(e){console.warn('Content pack failed to load:',name,e)}
 }
 if(typeof G!=='undefined'&&G)render();
}
loadPacks();
