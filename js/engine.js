const $=s=>document.querySelector(s);
const R=Math.random,d6=()=>1+Math.floor(R()*6),pick=a=>a[Math.floor(R()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SEASON=80,KEY='orrin-slice1-v1';
const GOODS={food:{n:'Food',base:10},ore:{n:'Ore',base:14},mach:{n:'Machinery',base:32},meds:{n:'Medicine',base:48}};
const SYS={
 haldane:{name:'Haldane',fac:'haldane',bright:1,note:'Core system. Haldane Authority patrols.',locs:[
  {id:'hjp',name:'Haldane Jump Point',type:'jump',x:12,y:50},
  {id:'hst',name:'Haldane Station',type:'station',x:50,y:40,mkt:{food:1.45,ore:1.3,mach:.7,meds:.8}},
  {id:'hpl',name:'Haldane Prime',type:'planet',x:82,y:72,mkt:{food:1.55,ore:1.35,mach:.75,meds:.9}}]},
 vey:{name:'Vey',fac:'vey',bright:.8,note:'Co-op mining space. No patrols.',locs:[
  {id:'vjp',name:'Vey Jump Point',type:'jump',x:14,y:22},
  {id:'vbl',name:'Vey Belt',type:'belt',x:50,y:58},
  {id:'vho',name:'Vey Hollow',type:'station',x:84,y:36,mkt:{food:1.35,ore:.55,mach:1.4,meds:1.35}}]},
 cinder:{name:'Cinder Reach',fac:'lamp',bright:.6,note:'Frontier. The Lamplighters keep no police.',locs:[
  {id:'cjp',name:'Cinder Jump Point',type:'jump',x:18,y:78},
  {id:'clh',name:'Lamp House',type:'station',x:46,y:36,mkt:{food:.55,ore:1.15,mach:1.4,meds:1.5}},
  {id:'cas',name:'Ashfield',type:'planet',x:82,y:24,mkt:{food:.5,ore:1.2,mach:1.5,meds:1.6}},
  {id:'ced',name:'Ember Drift',type:'belt',x:64,y:70}]}
};
const LOC={};for(const k in SYS)for(const l of SYS[k].locs)LOC[l.id]={...l,sys:k};
const LANES=[{a:'haldane',b:'vey',close:0},{a:'vey',b:'cinder',close:70}];
const CLS={Tern:{hull:14,reactor:6,cap:16,miss:3,d:'Tern-class hauler'},Shrike:{hull:9,reactor:6,cap:8,miss:1,d:'Shrike raider'},Mule:{hull:10,reactor:4,cap:20,miss:0,d:'Mule freighter'},Warden:{hull:12,reactor:7,cap:4,miss:2,d:'Warden cutter'}};
const NAMES={Shrike:['Mag Ruin','Black Tally','Saint Nobody',"Rook's Wager",'Low Ember','Thin Mercy','Cold Ledger','Quiet Debt','Ash Vane'],Mule:['Patient Ox','Grain Four','Slow Arithmetic','Good Margin','Ninth Barrow','Heavy Promise','Old Ledger','Long Haul','Brother Ballast'],Warden:['Warden Ilse','Warden Cato','Warden Prue','Warden Moss','Warden Teague']};
const VOICE={haldane:['HALDANE AUTHORITY','vh'],vey:['VEY CO-OP WIRE','vv'],lamp:['LAMP HOUSE','vl'],ship:['SHIP','vs']};
const RN={L:'LONG',M:'MEDIUM',C:'CLOSE'},NEED={L:10,M:8,C:6},DMG={L:1,M:2,C:3};


/* ---------- state and players ----------
   Single-player (local): one ship 'you'; per-player fields live on G itself.
   Multiplayer (server): G.players[pid] holds per-player fields; withPlayer(pid,fn)
   swaps them onto G while fn runs, so the same code serves both. */
let G,CUR='you';
const PF=['credits','order','border','charge','heat','brk','brkPrev','contacts','rep','bounty','stats','home','mods','livery','chron','lastRound','ui','feed','talk','flags'];
const PN={eng:'Engines',shd:'Shields',wpn:'Weapons',sns:'Sensors'};
const ship=id=>G.ships.find(s=>s.id===id);
const you=()=>ship(CUR);
const isP=s=>!!s&&s.fac==='player';
const PL=id=>(!G.players||id===CUR)?G:G.players[id];
const pids=()=>G.players?Object.keys(G.players):['you'];
function withPlayer(pid,fn){
 if(!G.players){const prev=CUR;CUR=pid;try{return fn()}finally{CUR=prev}}
 const prev=CUR,P=G.players[pid];CUR=pid;for(const f of PF)G[f]=P[f];
 try{return fn()}finally{for(const f of PF){P[f]=G[f];delete G[f]}CUR=prev}}
const hasModOf=(id,m)=>{const P=PL(id);return !!P&&!!P.mods&&Object.values(P.mods).includes(m)};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const cargoN=s=>Object.values(s.cargo).reduce((a,b)=>a+b,0);
const light=()=>Math.min(100,100-0.6*G.tick+G.bonus);
const laneKey=(a,b)=>[a,b].sort().join('-');
const laneOpen=(a,b)=>{const l=LANES.find(l=>laneKey(l.a,l.b)===laneKey(a,b));return !!l&&!G.closed[laneKey(a,b)]};
const neigh=s=>LANES.filter(l=>l.a===s||l.b===s).map(l=>l.a===s?l.b:l.a);
const jumpLoc=s=>SYS[s].locs.find(l=>l.type==='jump');
const inBelt=t=>SYS[t.sys].locs.some(l=>l.type==='belt'&&dist(l,t)<14);
const speed=s=>isP(s)?Math.max(4,8+s.p.eng*7-(hasModOf(s.id,'pods')?3:0)-(hasModOf(s.id,'armour')?3:0)):8+s.p.eng*7;
function sigOf(s){if(s.docked)return 0;const pw=s.p.eng+s.p.shd+s.p.wpn+s.p.sns;let v=1+pw+(s.mining?3:0)+(s.ping?4:0)+(s.battle?4:0);
 if(isP(s)){const P=PL(s.id)||{};v+=(P.heat>=60?2:0)+(s.vent?5:0)+(hasModOf(s.id,'pods')?1:0)+(hasModOf(s.id,'mast')?1:0)-(hasModOf(s.id,'baffles')&&pw<=2?2:0)}return Math.max(1,v)}
function detect(o,t){if(t.docked||o.sys!==t.sys)return 0;if(o.battle&&o.battle===t.battle)return 2;
 const v=30+(o.p.sns+(isP(o)&&hasModOf(o.id,'mast')?1:0))*8+(o.ping?24:0)+(t.sig||1)*7-dist(o,t)*0.6-(inBelt(t)?22:0);return v>=45?2:v>=25?1:0}
function price(id,g){return GOODS[g].base*LOC[id].mkt[g]*Math.sqrt(100/Math.max(G.markets[id][g],8))}
const buyP=(id,g)=>Math.ceil(price(id,g)),sellP=(id,g)=>Math.floor(price(id,g)*0.9);

function pushFeed(pid,e){const P=PL(pid);if(!P)return;P.feed=P.feed||[];P.feed.unshift(e);if(P.feed.length>140)P.feed.length=140}
function feed(fac,text){const e={t:G.tick,fac,text};if(fac==='ship'){pushFeed(CUR,e);return}for(const pid of pids())pushFeed(pid,{...e})}
function feedMe(fac,text){pushFeed(CUR,{t:G.tick,fac,text})}
const logP=(pid,t)=>pushFeed(pid,{t:G.tick,fac:'ship',text:t});
const log=t=>logP(CUR,t);
function chronP(pid,t){const P=PL(pid);if(!P)return;(P.chron=P.chron||[]).push(`Tick ${G.tick}: ${t}`)}
const chron=t=>chronP(CUR,t);
function keepsakeFor(pid,t,label,msg){const P=PL(pid);if(!P||!P.home)return;P.home.inv.push({t,label});logP(pid,`Keepsake: ${msg} It's in the crate in your bunk room.`);chronP(pid,msg)}

function spawn(cls,fac,sys,x,y,extra){const c=CLS[cls];
 const used=G.ships.map(s=>s.name);const nm=(NAMES[cls].filter(n=>!used.includes(n)));
 const s={id:'s'+(G.nid++),cls,fac,name:nm.length?pick(nm):cls+' '+G.nid,sys,x:clamp(x,2,98),y:clamp(y,2,98),hull:c.hull,maxHull:c.hull,reactor:c.reactor,cap:c.cap,missiles:c.miss,p:{eng:2,shd:1,wpn:1,sns:2},cargo:{},docked:null,battle:null,sig:5,cool:0,order:{type:'hold'},...extra};
 G.ships.push(s);return s}
function spawnPirate(sys){const lair=sys==='vey'?'vbl':'ced',l=LOC[lair];
 const s=spawn('Shrike','pirate',sys,l.x+(R()*16-8),l.y+(R()*12-6),{lair,bounty:120+Math.round(R()*10)*10,p:{eng:0,shd:0,wpn:0,sns:1}});
 if(R()<.7)s.cargo[pick(['meds','mach','food'])]=2+Math.floor(R()*5);
 feed(SYS[sys].fac,sys==='vey'?`${s.name} is working the belt again. ${s.bounty}cr to whoever stops it. No questions.`:`A raider called ${s.name} hunts near Ember Drift. The House will pay ${s.bounty}cr for an end to it.`);
 return s}
function spawnMule(sys){const src=pick(neigh(sys).filter(n=>laneOpen(sys,n)));if(!src)return;
 const good={haldane:pick(['mach','meds']),vey:'ore',cinder:'food'}[src];
 const mk=SYS[sys].locs.filter(l=>l.mkt),dest=pick(mk),j=jumpLoc(sys);
 spawn('Mule',SYS[sys].fac,sys,j.x+R()*6,j.y+R()*6,{cargo:{[good]:12+Math.floor(R()*8)},order:{type:'deliver',loc:dest.id,from:src},p:{eng:3,shd:1,wpn:0,sns:1}})}

function newGame(){CUR='you';
 G={v:1,tick:0,bonus:0,credits:400,charge:0,ships:[],battles:[],wrecks:[],feed:[],chron:[],missions:[],rep:{haldane:0,vey:0,lamp:0},bounty:{haldane:0,vey:0,lamp:0},markets:{},closed:{},warned:{},lastDecile:9,nid:1,over:false,order:{type:'wait'},border:null,contacts:[],lastRound:null,heat:20,brk:{eng:true,shd:true,wpn:true,sns:true},brkPrev:{},ui:{tab:'station',sel:null,ping:false,room:'bridge'},stats:{kills:0,trades:0,profit:0,deaths:0}};
 for(const id in LOC)if(LOC[id].mkt)G.markets[id]={food:100,ore:100,mach:100,meds:100};
 const h=LOC.hst;
 G.ships.push({id:'you',cls:'Tern',fac:'player',name:'KITE',sys:'haldane',x:h.x,y:h.y,hull:14,maxHull:14,reactor:6,cap:16,missiles:3,p:{eng:2,shd:1,wpn:1,sns:2},cargo:{},docked:'hst',battle:null,sig:0,missions:[]});
 spawn('Warden','haldane','haldane',30,45,{order:{type:'patrol',loc:'hpl'}});
 spawn('Warden','haldane','haldane',70,60,{order:{type:'patrol',loc:'hjp'}});
 spawnMule('haldane');spawnMule('vey');spawnMule('cinder');
 G.feed=[];spawnPirate('vey');spawnPirate('vey');spawnPirate('cinder');
 feed('lamp',`This season's light will not last. The House reckons the Vey–Cinder lane fails in about fifty ticks. After that, Cinder Reach stands alone.`);
 feed('haldane',`Welcome to the Haldane core, KITE. Orrin burns at 100%. Lanes open: Haldane–Vey, Vey–Cinder. Patrols active in Haldane space only.`);
 log(`Docked at Haldane Station with 400cr and an empty hold. Click "How to play" if this is your first flight.`);
 for(const s of G.ships)s.sig=sigOf(s);
 homeInit();scan();save();
 if(typeof walk!=='undefined'){const rc=[11,3];walk.x=rc[0];walk.y=rc[1];walk.path=[]}
}
/* Server: build a shared galaxy for several players, e.g. [{id:'dave',name:'KITE'},{id:'dan',name:'MOTH'}]. */
function newWorld(list){newGame();
 const tmpl={};for(const f of PF)tmpl[f]=JSON.parse(JSON.stringify(G[f]===undefined?null:G[f]));
 const base=ship('you');G.ships=G.ships.filter(s=>s!==base);G.players={};
 for(const p of list){const s=JSON.parse(JSON.stringify(base));s.id=p.id;s.name=p.name;G.ships.push(s);
  const P=JSON.parse(JSON.stringify(tmpl));P.feed=P.feed.map(e=>({...e,text:e.text.replace(/KITE/g,p.name)}));P.ui={tab:'station',sel:null,ping:false,room:'bridge'};P.chron=[];G.players[p.id]=P}
 for(const f of PF)delete G[f];CUR=null;G.commits={};G.bcommits={};G.rev=1;
 for(const s of G.ships)s.sig=sigOf(s)}

/* ---------- combat ---------- */
function wants(s,t){if(!s||!t||s===t)return false;
 if(s.cls==='Mule')return false;if(isP(s))return true;
 if(s.cls==='Shrike')return t.cls==='Mule'||isP(t);
 if(s.cls==='Warden')return t.fac==='pirate'||(isP(t)&&PL(t.id).bounty.haldane>0);return false}
function setBattleFor(pid,target,msg){const P=PL(pid);P.border={stance:'hold',target,missile:false,jettison:false};if(P.ui)P.ui.tab='battle';logP(pid,msg)}
function engage(att,tgt,amb){
 if(tgt.battle){joinBattle(att,G.battles.find(b=>b.id===tgt.battle),tgt.id);return}
 const ambush=amb===undefined?detect(tgt,att)<2:amb;
 const b={id:'b'+(G.nid++),sys:att.sys,x:tgt.x,y:tgt.y,range:ambush?'M':'L',round:0,parts:[{id:att.id,target:tgt.id,arriving:false},{id:tgt.id,target:att.id,arriving:false}],log:[],reveal:{},crimes:{}};
 G.battles.push(b);att.battle=tgt.battle=b.id;
 if(isP(att)){setBattleFor(att.id,tgt.id,`You engage the ${CLS[tgt.cls].d} ${tgt.name} at ${RN[b.range]} range${ambush?' — they never saw you coming':''}.`);if(tgt.fac!=='pirate')crime(b,tgt,att)}
 if(isP(tgt))setBattleFor(tgt.id,att.id,`${ambush?'AMBUSH! ':''}${CLS[att.cls].d} ${att.name} engages you at ${RN[b.range]} range. Set your battle orders.`)}
function joinBattle(s,b,target){if(!b)return;s.battle=b.id;b.parts.push({id:s.id,target,arriving:true});
 if(isP(s)){setBattleFor(s.id,target,`You join the fight at LONG range, targeting ${ship(target).name}.`);const t=ship(target);if(t.fac!=='pirate')crime(b,t,s)}
 for(const p of b.parts){const h=ship(p.id);if(isP(h)&&h!==s)logP(h.id,`${CLS[s.cls].d} ${s.name} arrives at LONG range and joins the battle.`)}}
function crime(b,t,att){b.crimes=b.crimes||{};if(b.crimes[att.id])return;b.crimes[att.id]=1;const f=SYS[b.sys].fac,P=PL(att.id);P.bounty[f]+=150;P.rep[f]-=2;
 feed(f,f==='haldane'?`Notice: Tern-class ${att.name} is wanted for an attack on registered shipping. Bounty ${P.bounty[f]}cr. Docking privileges at Haldane are suspended.`:f==='vey'?`${att.name} jumped the ${t.name}. Co-op's not forgetting that. ${P.bounty[f]}cr on her.`:`${att.name} has drawn a weapon on the ${t.name}. The House notes it.`);chronP(att.id,`Attacked the ${t.name}; now wanted in ${SYS[b.sys].name}.`)}
function battleAI(s,b,pt){const r=pt.arriving?'L':b.range,h=s.hull/s.maxHull;let t=ship(pt.target);
 if(s.cls==='Mule')return{stance:'open',eng:3,shd:1,wpn:0,sns:0,jettison:h<=.6&&cargoN(s)>0};
 if(s.cls==='Shrike'){if(h<=.4)return{stance:'open',eng:4,shd:2,wpn:0,sns:0};
  const vsMule=t&&t.cls==='Mule';
  if(r==='L')return vsMule?{stance:'close',eng:4,shd:0,wpn:2,sns:0}:{stance:'close',eng:3,shd:1,wpn:2,sns:0,missile:s.missiles>0};
  if(r==='M')return vsMule?{stance:'close',eng:3,shd:0,wpn:3,sns:0}:{stance:'close',eng:2,shd:1,wpn:3,sns:0,missile:s.missiles>0&&R()<.5};
  return{stance:'hold',eng:1,shd:2,wpn:3,sns:0}}
 if(s.cls==='Warden'){if(h<=.3)return{stance:'open',eng:4,shd:3,wpn:0,sns:0};
  if(r==='L')return{stance:'close',eng:3,shd:2,wpn:2,sns:0,missile:s.missiles>0};
  if(r==='M')return{stance:'hold',eng:1,shd:2,wpn:4,sns:0,missile:s.missiles>0&&R()<.4};
  return{stance:'hold',eng:0,shd:3,wpn:4,sns:0}}
 return{stance:'hold',eng:0,shd:0,wpn:0,sns:0}}
function retarget(s,b){const o=b.parts.map(p=>ship(p.id)).filter(x=>x&&x!==s&&x.hull>0&&wants(s,x));return o.length?o[0].id:null}
function leave(s,b,away){b.parts=b.parts.filter(p=>p.id!==s.id);s.battle=null;
 if(away){const a=R()*6.283;s.x=clamp(s.x+Math.cos(a)*18,2,98);s.y=clamp(s.y+Math.sin(a)*18,2,98)}
 if(s.cls==='Shrike')s.cool=Math.max(s.cool,4)}
const humansIn=b=>b.parts.map(p=>ship(p.id)).filter(isP);
function resolveBattle(b){
 b.round++;const L=[],ord={};
 b.parts=b.parts.filter(p=>{const s=ship(p.id);return s&&s.hull>0});
 const H0=humansIn(b).map(s=>s.id);
 for(const pt of b.parts){const s=ship(pt.id);let o;
  if(isP(s)){const bo=PL(s.id).border||{stance:'hold'};o={...s.p,stance:bo.stance||'hold',missile:!!bo.missile,jettison:!!bo.jettison,target:bo.target};const bt=bo.target&&ship(bo.target);if(bt&&bt.battle===b.id)pt.target=bo.target}
  else o=battleAI(s,b,pt);
  ord[s.id]=o;s.p={eng:o.eng,shd:o.shd,wpn:o.wpn,sns:o.sns}}
 // jettison
 for(const pt of [...b.parts]){const s=ship(pt.id),o=ord[s.id];if(!o.jettison||!cargoN(s))continue;
  const w={id:'w'+(G.nid++),sys:s.sys,x:s.x+R()*4-2,y:s.y+R()*4-2,cargo:{...s.cargo},ttl:40,name:`Cargo dumped by ${s.name}`};G.wrecks.push(w);
  const what=Object.entries(s.cargo).map(([g,n])=>`${n}t ${GOODS[g].n}`).join(', ');s.cargo={};
  L.push(`${s.name} JETTISONS cargo (${what}).`);if(isP(s)&&PL(s.id).border)PL(s.id).border.jettison=false;
  for(const p2 of [...b.parts]){const a=ship(p2.id);if(a.cls==='Shrike'&&p2.target===s.id){leave(a,b,false);a.cool=0;a.order={type:'salvage',wreck:w.id};L.push(`${a.name} breaks off to chase the cargo.`)}}
  if(s.cls==='Mule'){leave(s,b,true);L.push(`${s.name} runs, hold empty.`);const d=s.order.loc;if(d){for(const g in w.cargo)G.markets[d][g]=Math.max(8,G.markets[d][g]-8);feed(SYS[LOC[d].sys].fac,`The ${s.name} was robbed on the way to ${LOC[d].name}. Expect ${what.replace(/\d+t /g,'')} to cost more.`);for(const pid of H0)chronP(pid,`The ${s.name} was robbed in ${SYS[s.sys].name}.`)}}}
 // range contest
 let c=0,op=0,h=0;for(const pt of b.parts){const o=ord[pt.id];if(o.stance==='close')c+=o.eng;else if(o.stance==='open')op+=o.eng;else h+=o.eng}
 const band=['C','M','L'];let i=band.indexOf(b.range);
 if(b.parts.length>1){
  if(op>c+h){if(b.range==='L'){for(const pt of [...b.parts]){if(ord[pt.id].stance==='open'){const s=ship(pt.id);leave(s,b,true);L.push(`${s.name} slips away at LONG range (engines ${op} vs ${c+h}).`);if(isP(s)){PL(s.id).order={type:'hold'};PL(s.id).border=null}}}}
   else{b.range=band[i+1];L.push(`Engines ${op} open vs ${c+h} → range opens to ${RN[b.range]}.`)}}
  else if(c>op+h&&b.range!=='C'){b.range=band[i-1];L.push(`Engines ${c} close vs ${op+h} → range closes to ${RN[b.range]}.`)}
  else L.push(`Range holds at ${RN[b.range]} (close ${c} · open ${op} · hold ${h}).`)}
 // fire
 const sh={};for(const pt of b.parts)sh[pt.id]=ord[pt.id].shd;
 const ini=b.parts.map(pt=>({pt,v:d6()+ord[pt.id].sns})).sort((a,b2)=>b2.v-a.v);
 for(const {pt,v} of ini){const s=ship(pt.id);if(!s||s.hull<=0||s.battle!==b.id)continue;
  let t=ship(pt.target);if(!t||t.hull<=0||t.battle!==b.id)continue;
  const o=ord[s.id],r=pt.arriving?'L':b.range;let dmg=0;const parts=[];
  if(o.wpn>0){const bn=o.sns>=3?1:0,rolls=[],dice=o.wpn+(isP(s)&&hasModOf(s.id,'turret')?1:0),nd=NEED[r]-(isP(t)&&r==='L'&&hasModOf(t.id,'fins')?1:0);for(let k=0;k<dice;k++){const a=d6(),e=d6(),tot=a+e+bn,hit=tot>=nd;if(hit)dmg+=DMG[r];rolls.push(`${a}+${e}${bn?'+1':''}=${tot}${hit?'✓':'✗'}`)}
   parts.push(`${dice} laser${dice>1?'s':''} at ${RN[r]} (need ${nd}) [${rolls.join(' ')}]`);if(isP(s)&&hasModOf(s.id,'turret')){const P=PL(s.id);P.heat=clamp((P.heat||0)+5,0,100)}}
  if(o.missile&&s.missiles>0&&r!=='C'){s.missiles--;const nd=(sh[t.id]>=3?8:7),a=d6(),e=d6(),hit=a+e>=nd;if(hit)dmg+=5;parts.push(`missile (need ${nd}) [${a}+${e}=${a+e}${hit?'✓ 5 dmg':'✗'}]`);if(isP(s)&&PL(s.id).border)PL(s.id).border.missile=false}
  if(!parts.length)continue;
  const ab=Math.min(sh[t.id]||0,dmg);sh[t.id]-=ab;t.hull-=dmg-ab;
  L.push(`(init ${v}) ${s.name} fires at ${t.name}: ${parts.join(' + ')} → ${dmg} dmg${ab?`, shields soak ${ab}`:''}${dmg-ab>0?`, hull −${dmg-ab}`:''}.`);
  if(isP(s)&&t.fac!=='pirate')crime(b,t,s);
  if(t.hull<=0)destroyed(t,b,L)}
 for(const pt of b.parts)pt.arriving=false;
 b.parts=b.parts.filter(p=>{const s=ship(p.id);return s&&s.hull>0&&s.battle===b.id});
 for(const pt of b.parts){const s=ship(pt.id);const t=ship(pt.target);if(!t||t.battle!==b.id||t.hull<=0)pt.target=isP(s)?(b.parts.find(p=>p.id!==s.id)||{}).id||null:retarget(s,b)}
 for(const s of humansIn(b)){const P=PL(s.id);if(P.border){const t=ship(P.border.target);if(!t||t.battle!==b.id){const p=b.parts.find(p=>p.id!==s.id);P.border.target=p?p.id:null}}}
 b.reveal={};for(const pt of b.parts)b.reveal[pt.id]=ord[pt.id];
 const active=b.parts.length>1&&b.parts.some(p=>{const s=ship(p.id);return p.target&&wants(s,ship(p.target))});
 for(const pid of H0){const P=PL(pid);if(!P)continue;P.lastRound={tick:G.tick,round:b.round,lines:L};for(const l of L)logP(pid,l)}
 if(!active)endBattle(b);
 G.rev=(G.rev||0)+1}
function destroyed(t,b,L){
 const loot={...t.cargo};if(t.cls==='Shrike'){loot.ore=(loot.ore||0)+2}
 if(Object.keys(loot).length)G.wrecks.push({id:'w'+(G.nid++),sys:t.sys,x:t.x,y:t.y,cargo:loot,ttl:40,name:`Wreck of ${t.name}`});
 const hs=b?b.parts.map(p=>ship(p.id)).filter(s=>isP(s)&&s!==t):[];
 const aimed=s=>{const p=b&&b.parts.find(q=>q.id===s.id);return p&&p.target===t.id};
 if(isP(t)){L&&L.push(`${t.name} IS DESTROYED.`);insurance(t.id,b);for(const h of hs)chronP(h.id,`Destroyed the ${t.name}.`);return}
 L&&L.push(`${t.name} breaks apart.`);t.battle=null;G.ships=G.ships.filter(s=>s!==t);
 const f=SYS[t.sys].fac;
 if(t.cls==='Shrike'){if(hs.length){for(const h of hs){const P=PL(h.id);P.credits+=t.bounty;P.rep[f]+=2;P.stats.kills++;keepsakeFor(h.id,'plate',t.name,`The nameplate of ${t.name}, pried from the wreck.`);chronP(h.id,`Destroyed the raider ${t.name} for ${t.bounty}cr.`)}
   const who=hs.map(h=>h.name).join(' and ');
   feed(f,f==='vey'?`Somebody finally put ${t.name} in the rocks. ${t.bounty}cr paid to ${who}. Drinks are on them.`:f==='lamp'?`${t.name} burns no longer. The House pays ${who} ${t.bounty}cr with thanks.`:`The raider ${t.name} has been destroyed. Bounty of ${t.bounty}cr paid to ${who}.`)}
  else feed(f,`The raider ${t.name} has been destroyed by a ${f==='haldane'?'Haldane patrol':'passing ship'}.`)}
 if(t.cls==='Mule'){const d=t.order.loc;if(d){for(const g in t.cargo)G.markets[d][g]=Math.max(8,G.markets[d][g]-15);
  const good=Object.keys(t.cargo).map(g=>GOODS[g].n).join(' and ')||'goods',df=SYS[LOC[d].sys].fac;
  feed(df,df==='haldane'?`Freighter ${t.name} failed to arrive at ${LOC[d].name}. ${good} will be rationed. Pilots with cargo are invited to tender.`:df==='vey'?`Lost the ${t.name} on the run to ${LOC[d].name}. ${good}'s gone dear. Bring some and name your price.`:`The ${t.name} will not reach ${LOC[d].name}. We are short of ${good}. The light remembers those who carry.`);
  for(const h of hs)chronP(h.id,`The freighter ${t.name} was destroyed in ${SYS[t.sys].name}, with ${h.name} in the fight.`)}
  for(const h of hs)if(aimed(h))PL(h.id).bounty[f]+=100}
 if(t.cls==='Warden')for(const h of hs)if(aimed(h)){const P=PL(h.id);P.bounty.haldane+=400;feed('haldane',`A Haldane patrol cutter has been lost. ${h.name} is to be stopped by any means. Bounty ${P.bounty.haldane}cr.`);chronP(h.id,`Destroyed ${t.name} of the Haldane Authority.`)}}
function insurance(pid,b){const y=ship(pid),P=PL(pid);P.stats.deaths++;
 if(b){b.parts=b.parts.filter(p=>p.id!==pid)}
 const lost=Math.floor(P.credits*0.3);P.credits-=lost;y.cargo={};y.paid={};y.hull=y.maxHull;y.missiles=1;y.battle=null;y.sys='haldane';y.x=LOC.hst.x;y.y=LOC.hst.y;y.docked='hst';P.charge=0;P.order={type:'wait'};P.border=null;if(P.ui)P.ui.tab='station';
 for(const mid of y.missions||[]){const m=G.missions.find(x=>x.id===mid);if(m){m.accepted=false;m.by=null}}y.missions=[];
 feed('haldane',`Insurance claim settled for Tern-class ${y.name}. A replacement hull is waiting at Haldane Station. Excess deducted: ${lost}cr.`);chronP(pid,`${y.name} was destroyed. Insurance paid out; ${lost}cr lost along with the cargo.`)}
function endBattle(b){const hs=[];for(const p of b.parts){const s=ship(p.id);if(s){s.battle=null;if(s.cls==='Shrike')s.cool=Math.max(s.cool,3);if(isP(s))hs.push(s)}}
 G.battles=G.battles.filter(x=>x!==b);
 for(const s of hs){const P=PL(s.id);logP(s.id,`The battle is over.`);P.border=null;if(!s.docked){P.order={type:'hold'};if(P.ui&&P.ui.tab==='battle')P.ui.tab='nav'}}}

/* ---------- movement / npc ---------- */
function moveTo(s,x,y){const d=Math.hypot(x-s.x,y-s.y),v=speed(s);if(d>.01)s.ang=Math.atan2(y-s.y,x-s.x);if(d<=v){s.x=x;s.y=y;return true}s.x+=(x-s.x)/d*v;s.y+=(y-s.y)/d*v;return false}
function doJump(s,to){const j=jumpLoc(to);s.sys=to;s.x=j.x+R()*4-2;s.y=j.y+R()*4-2}
function npcTick(s){
 if(s.battle||s.hull<=0)return;s.mining=false;
 if(s.cls==='Mule'){const l=LOC[s.order.loc];if(!l)return;
  if(moveTo(s,l.x,l.y)){for(const g in s.cargo)G.markets[l.id][g]=Math.min(170,G.markets[l.id][g]+s.cargo[g]);G.ships=G.ships.filter(x=>x!==s)}return}
 if(s.cls==='Shrike'){
  if(s.order.type==='salvage'){const w=G.wrecks.find(w=>w.id===s.order.wreck);s.p={eng:4,shd:0,wpn:0,sns:2};
   if(!w){s.order={type:'hold'}}else if(moveTo(s,w.x,w.y)){for(const g in w.cargo)s.cargo[g]=(s.cargo[g]||0)+w.cargo[g];G.wrecks=G.wrecks.filter(x=>x!==w);s.order={type:'hold'};s.cool=3}return}
  const lair=LOC[s.lair];
  if(s.cool>0){s.cool--;s.p={eng:1,shd:0,wpn:0,sns:1};moveTo(s,lair.x+(s.id.length%3)*4-4,lair.y+2);return}
  if(s.order.type==='attack'){const t=ship(s.order.target);
   if(!t||t.sys!==s.sys||t.docked||detect(s,t)===0||dist(s,t)>80||t.hull<=0){s.order={type:'hold'}}
   else{const amb=detect(t,s)<2;s.p={eng:3,shd:0,wpn:0,sns:1};moveTo(s,t.x,t.y);if(dist(s,t)<=10){engage(s,t,amb);s.order={type:'hold'}}return}}
  const prey=G.ships.filter(t=>t.sys===s.sys&&!t.docked&&!t.battle&&t!==s&&wants(s,t)&&dist(s,t)<60&&detect(s,t)===2&&(t.cls==='Mule'||cargoN(t)>0||R()<.25));
  if(prey.length&&R()<.6){const t=prey.sort((a,b)=>(a.cls==='Mule'?0:1)-(b.cls==='Mule'?0:1))[0];const amb=detect(t,s)<2;s.order={type:'attack',target:t.id};s.p={eng:3,shd:0,wpn:0,sns:1};moveTo(s,t.x,t.y);if(dist(s,t)<=10){engage(s,t,amb);s.order={type:'hold'}};return}
  s.p={eng:0,shd:0,wpn:0,sns:1};if(dist(s,lair)>16){s.p.eng=1;moveTo(s,lair.x,lair.y)}return}
 if(s.cls==='Warden'){
  const fight=G.battles.find(b=>b.sys===s.sys&&b.parts.some(p=>{const x=ship(p.id);return x&&(x.fac==='pirate'||(isP(x)&&PL(x.id).bounty.haldane>0))}));
  if(fight){s.p={eng:4,shd:2,wpn:1,sns:0};moveTo(s,fight.x,fight.y);if(dist(s,fight)<=12){const tg=fight.parts.map(p=>ship(p.id)).find(x=>x&&wants(s,x));if(tg)joinBattle(s,fight,tg.id)}return}
  const y=G.ships.filter(q=>isP(q)&&PL(q.id).bounty.haldane>0&&q.sys===s.sys&&!q.docked&&detect(s,q)>=1).sort((a,b)=>dist(s,a)-dist(s,b))[0];
  if(y){s.p={eng:4,shd:2,wpn:1,sns:0};moveTo(s,y.x,y.y);if(dist(s,y)<=10){engage(s,y);feed('haldane',`Patrol cutter ${s.name} is moving to intercept ${y.name}.`)}return}
  s.p={eng:2,shd:2,wpn:1,sns:2};const l=LOC[s.order.loc]||LOC.hst;if(moveTo(s,l.x,l.y))s.order={type:'patrol',loc:pick(SYS.haldane.locs.filter(x=>x.id!==l.id)).id}}}

function playerTick(){const y=you();if(y.battle)return;y.mining=false;const o=G.order;
 if(y.docked){if(o.type==='wait'||o.type==='hold')return;const dl=LOC[y.docked];y.docked=null;y.x=dl.x;y.y=dl.y;
  if(dl.type==='planet'){log(`Climbing out of ${dl.name}'s gravity well — no other movement this tick.`);return}}
 const arrive=(l)=>moveTo(y,l.x,l.y);
 if(o.type==='fly'){if(arrive(LOC[o.loc])){log(`Arrived at ${LOC[o.loc].name}.`);G.order={type:'hold'}}}
 else if(o.type==='dock'){const l=LOC[o.loc];if(arrive(l)){
   if(l.sys==='haldane'&&G.bounty.haldane>0){log(`Docking refused at ${l.name}: you are wanted by the Haldane Authority.`);G.order={type:'hold'};return}
   y.docked=l.id;G.order={type:'wait'};G.ui.tab='station';log(`Docked at ${l.name}.`);rumour(l)}}
 else if(o.type==='jump'){const j=jumpLoc(y.sys);if(arrive(j)){
   if(!laneOpen(y.sys,o.to)){log(`The lane to ${SYS[o.to].name} is dark. No jump possible.`);G.order={type:'hold'}}
   else if(G.charge>=100){const from=y.sys;doJump(y,o.to);G.charge=0;G.order={type:'hold'};log(`Jump complete: ${SYS[from].name} → ${SYS[o.to].name}.`);G.ui.sel=null}
   else log(`Holding at the jump point while the drive charges (${Math.floor(G.charge)}%).`)}}
 else if(o.type==='mine'){const l=LOC[o.loc];if(arrive(l)){const room=y.cap-cargoN(y);if(room<=0){log(`Hold full — mining stopped.`);G.order={type:'hold'};return}
   y.mining=true;const n=Math.min(room,1+(d6()>=4?1:0)+(y.p.wpn>=2?1:0));y.cargo.ore=(y.cargo.ore||0)+n;if(G.home&&!G.home.ore){G.home.ore=1;keepsakeFor(CUR,'orejar','First ore',`A jar of the first ore you ever cut, from ${l.name}.`)}log(`Mining laser cuts ${n}t of ore (laser glare raises your signature).`)}}
 else if(o.type==='salvage'){const w=G.wrecks.find(w=>w.id===o.wreck);if(!w){log(`The debris is gone.`);G.order={type:'hold'};return}
   if(moveTo(y,w.x,w.y)){let got=[];for(const g in w.cargo){const n=Math.min(w.cargo[g],y.cap-cargoN(y));if(n>0){y.cargo[g]=(y.cargo[g]||0)+n;w.cargo[g]-=n;got.push(`${n}t ${GOODS[g].n}`)}if(!w.cargo[g])delete w.cargo[g]}
    if(!Object.keys(w.cargo).length)G.wrecks=G.wrecks.filter(x=>x!==w);log(got.length?`Scooped ${got.join(', ')}.`:`Hold is full — nothing scooped.`);G.order={type:'hold'}}}
 else if(o.type==='attack'){const t=ship(o.target);if(!t||t.sys!==y.sys||t.docked||t.hull<=0){log(`Target lost.`);G.order={type:'hold'};return}
   const lv=G.contacts.find(c=>c.id===t.id);if(!lv){log(`You've lost the contact on sensors.`);G.order={type:'hold'};return}
   const amb=detect(t,y)<2;moveTo(y,t.x,t.y);if(dist(y,t)<=10){G.order={type:'hold'};engage(y,t,amb)}}
}
function rumour(l){{const cs=typeof CAST!=='undefined'&&CAST[l.id];if(cs&&cs.length&&R()<.75){const c=pick(cs),pir=G.ships.filter(s=>s.cls==='Shrike'&&s.sys===l.sys),pool=pir.length&&c.t.length&&R()<.7?c.t:(c.f.length?c.f:c.t);if(pool.length){const line=pick(pool).replace(/\{raider\}/g,pir.length?pick(pir).name:'someone');feedMe(SYS[l.sys].fac,`Rumour: ${c.name} says, "${line}"`);return}}}const pir=G.ships.filter(s=>s.cls==='Shrike'&&s.sys===l.sys);let t='';
 if(l.id==='vho')t=pir.length&&R()<.75?`A belter at the bar swears something is sitting dark in the belt. "Heat signature like a ghost."`:pir.length?`Bar talk says the belt's been quiet for days.`:R()<.3?`Somebody at the bar says there's a raider in the belt. Nobody can say which one.`:`The bar is talking about ore prices, nothing else.`;
 else if(l.id==='clh')t=pir.length&&R()<.7?`A Lamplighter mentions a ship that runs without lights near Ember Drift.`:`The Lamplighters are arguing about how long the lane has left.`;
 else if(l.sys==='haldane')t=G.ships.some(s=>s.cls==='Shrike'&&s.sys==='vey')?`Haulers in the canteen say nobody crosses Vey with their engines lit.`:`The canteen is quiet.`;
 if(t)feedMe(SYS[l.sys].fac,`Rumour: ${t}`)}

/* ---------- world tick ---------- */
function scan(){const y=you();G.contacts=[];if(y.docked)return;
 for(const s of G.ships){if(s===y||s.sys!==y.sys)continue;const lv=detect(y,s);if(!lv)continue;
  const c={id:s.id,lv,x:s.x,y:s.y,sig:s.sig,battle:!!s.battle};if(lv===1){c.x=clamp(s.x+R()*12-6,1,99);c.y=clamp(s.y+R()*12-6,1,99)}G.contacts.push(c)}}
function tripCore(){const y=you();const on=Object.keys(G.brk).filter(k=>G.brk[k]&&y.p[k]>0);if(!on.length){G.heat=90;return null}
 const k=on.sort((a,b)=>y.p[b]-y.p[a])[0];G.brkPrev[k]=y.p[k];y.p[k]=0;G.brk[k]=false;G.heat=70;
 log(`BREAKER TRIPPED: ${PN[k]} lost power. Reset it in the reactor room.`);return k}
/* force: in multiplayer, also resolve battles that have human players in them (used at the deadline). */
function advance(force){if(G.over)return;const multi=!!G.players;
 G.tick++;
 for(const pid of pids())withPlayer(pid,()=>{const y=you();y.ping=G.ui.ping;G.ui.ping=false});
 for(const b of [...G.battles]){if(b.round<0||b.made===G.tick)continue;if(!multi||force||!b.parts.some(p=>isP(ship(p.id))))resolveBattle(b)}
 for(const pid of pids())withPlayer(pid,playerTick);
 for(const s of [...G.ships])if(!isP(s)&&G.ships.includes(s))npcTick(s);
 for(const b of G.battles)if(!b.made)b.made=G.tick;
 // economy
 for(const id in G.markets)for(const g in GOODS){const m=LOC[id].mkt[g];let st=G.markets[id][g];
  if(m<.8)st=Math.min(st+1.8,130);else if(m>1.1)st=Math.max(st-1,8);else st+=(100-st)*.04;G.markets[id][g]=st}
 // spawns
 for(const k in SYS)if(R()<.15)spawnMule(k);
 if(G.ships.filter(s=>s.cls==='Shrike'&&s.sys==='vey').length<2&&R()<.06)spawnPirate('vey');
 if(G.ships.filter(s=>s.cls==='Shrike'&&s.sys==='cinder').length<1&&R()<.06)spawnPirate('cinder');
 if(G.ships.filter(s=>s.cls==='Warden').length<2&&R()<.08){const j=LOC.hjp;spawn('Warden','haldane','haldane',j.x+4,j.y,{order:{type:'patrol',loc:'hst'}})}
 G.wrecks=G.wrecks.filter(w=>--w.ttl>0);
 // light
 const Lt=light();
 if(Math.floor(Lt/10)<G.lastDecile){G.lastDecile=Math.floor(Lt/10);feed('lamp',`Orrin burns at ${Math.round(Lt)}%. The lanes to the outer dark grow thin.`)}
 for(const l of LANES){if(!l.close)continue;const k=laneKey(l.a,l.b);if(G.closed[k])continue;
  if(Lt<l.close){G.closed[k]=true;feed('lamp',`The Vey–Cinder lane has gone dark. Cinder Reach stands alone now.`);for(const pid of pids()){const s=ship(pid);if(s)chronP(pid,`The Vey–Cinder lane closed. ${s.name} was in ${SYS[s.sys].name}.`)}
   for(const m of G.missions)if(LOC[m.loc].sys==='cinder'&&!m.accepted)m.due=G.tick;continue}
  const rem=Math.ceil((Lt-l.close)/0.6);if((rem===10||rem===3)&&!G.warned[rem]){G.warned[rem]=1;feed('lamp',`The Vey–Cinder lane will go dark in about ${rem} ticks. Choose which side of it you mean to be on.`)}}
 for(const pid of pids())withPlayer(pid,()=>{const y=you();G.charge=Math.min(100,G.charge+60*SYS[y.sys].bright*Lt/100*(hasModOf(CUR,'scoop')?1+(1-SYS[y.sys].bright)*1.5:1))});
 // missions
 for(const id in G.markets)for(const g in GOODS){if(LOC[id].mkt[g]<=1.1)continue;
  if(G.markets[id][g]<50&&!G.missions.some(m=>m.loc===id&&m.good===g)&&(LOC[id].sys!=='cinder'||!G.closed['cinder-vey'])){
   const q=8+Math.floor(R()*7);G.missions.push({id:'m'+(G.nid++),loc:id,good:g,qty:q,done:0,reward:Math.round(q*GOODS[g].base*LOC[id].mkt[g]*.6+80),due:G.tick+22,accepted:false});
   feed(SYS[LOC[id].sys].fac,`Contract posted at ${LOC[id].name}: ${q}t of ${GOODS[g].n} wanted. Board has details.`)}}
 for(const m of [...G.missions])if(m.due<G.tick){G.missions=G.missions.filter(x=>x!==m);if(m.accepted){const pid=m.by||'you',s=ship(pid);if(s){s.missions=(s.missions||[]).filter(x=>x!==m.id);PL(pid).rep[SYS[LOC[m.loc].sys].fac]-=1;logP(pid,`Contract for ${m.qty}t ${GOODS[m.good].n} to ${LOC[m.loc].name} expired unfulfilled.`)}}}
 for(const s of G.ships)s.sig=sigOf(s);
 for(const pid of pids())withPlayer(pid,()=>{const y=you();scan();y.ping=false;y.vent=false;
  const u=y.p.eng+y.p.shd+y.p.wpn+y.p.sns;if(!y.docked){G.heat=clamp(G.heat+(u-5+(y.battle?1:0))*6,0,100);if(G.heat>=100)(typeof trip==='function'?trip():tripCore())}else G.heat=Math.max(0,G.heat-30);
  if(y.battle&&G.ui)G.ui.tab='battle'});
 if(G.tick>=SEASON){G.over=true;for(const pid of pids()){const s=ship(pid),P=PL(pid);if(s)chronP(pid,`The last light of the season failed with ${s.name} in ${SYS[s.sys].name}.`);if(P.ui)P.ui.tab='final'}}
 G.rev=(G.rev||0)+1;
 save()}

function save(){try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}}
function load(){try{const s=localStorage.getItem(KEY);if(s){const g=JSON.parse(s);if(g&&g.v===1){G=g;return true}}}catch(e){}return false}

/* ---------- trading ---------- */
function buy(g,n){const y=you(),id=y.docked;if(!id||!GOODS[g])return;n=Math.min(n,y.cap-cargoN(y),Math.floor(G.markets[id][g])-5);let k=0,spent=0;
 while(k<n){const p=buyP(id,g);if(G.credits<p)break;G.credits-=p;spent+=p;G.markets[id][g]--;k++}
 if(k){y.cargo[g]=(y.cargo[g]||0)+k;y.paid=y.paid||{};y.paid[g]=((y.paid[g]||0)+spent);log(`Bought ${k}t ${GOODS[g].n} for ${spent}cr.`)}}
function sell(g,n){const y=you(),id=y.docked;if(!id||!GOODS[g])return;n=Math.min(n,y.cargo[g]||0);let got=0;
 for(let k=0;k<n;k++){got+=sellP(id,g);G.markets[id][g]++}
 if(!n)return;y.cargo[g]-=n;if(!y.cargo[g])delete y.cargo[g];G.credits+=got;G.stats.trades++;
 const paid=y.paid&&y.paid[g]?Math.round(y.paid[g]*n/((y.cargo[g]||0)+n)):0;if(y.paid&&y.paid[g]){y.paid[g]-=paid;G.stats.profit+=got-paid}
 log(`Sold ${n}t ${GOODS[g].n} for ${got}cr${paid?` (${got-paid>=0?'+':''}${got-paid}cr on cost)`:''}.`);
 for(const m of G.missions)if(m.accepted&&(!m.by||m.by===CUR)&&m.loc===id&&m.good===g&&m.done<m.qty){m.done=Math.min(m.qty,m.done+n);if(m.done>=m.qty){G.credits+=m.reward;G.rep[SYS[LOC[id].sys].fac]+=2;G.missions=G.missions.filter(x=>x!==m);y.missions=(y.missions||[]).filter(x=>x!==m.id);
  feed(SYS[LOC[id].sys].fac,`Contract fulfilled: ${y.name} delivered ${m.qty}t of ${GOODS[g].n} to ${LOC[id].name}. ${m.reward}cr paid.`);chron(`Delivered ${m.qty}t of ${GOODS[g].n} to ${LOC[id].name} on contract (${m.reward}cr).`)}}}

/* ---------- docked actions (shared by the local game and the server) ---------- */
const ACTS=['buy','sell','accept','repair','rearm','donate','clear','fit','unfit','trinket','dump','livery','talk'];
/* ---------- bar conversations (written by pack authors; see CONTENT.md) ---------- */
function castAt(st,id){return(typeof CAST!=='undefined'&&CAST[st]||[]).find(c=>c.id===id&&c.talk)}
function talkFill(t,c){const y=you(),l=LOC[y.docked],pir=G.ships.filter(s=>s.cls==='Shrike'&&s.sys===y.sys);
 return String(t||'').replace(/\{raider\}/g,pir.length?pick(pir).name:'nobody').replace(/\{ship\}/g,y.name).replace(/\{station\}/g,l?l.name:'').replace(/\{system\}/g,SYS[y.sys].name)}
function talkOk(c,o){const F=G.flags||{},k=f=>c.pack+':'+f;
 if(o.if&&![].concat(o.if).every(f=>F[k(f)]))return false;if(o.unless&&[].concat(o.unless).some(f=>F[k(f)]))return false;
 if(o.raider===true&&!G.ships.some(s=>s.cls==='Shrike'&&s.sys===you().sys))return false;if(o.raider===false&&G.ships.some(s=>s.cls==='Shrike'&&s.sys===you().sys))return false;return true}
function talkGo(c,n){const node=c.talk.nodes[n];if(!node){G.talk=null;return}
 G.flags=G.flags||{};if(node.set)for(const f of [].concat(node.set))G.flags[c.pack+':'+f]=true;
 const raider=G.ships.some(s=>s.cls==='Shrike'&&s.sys===you().sys);
 const say=talkFill(!raider&&node.say_quiet?node.say_quiet:node.say,c);
 const opts=(node.options||[]).map((o,i)=>({o,i})).filter(({o})=>talkOk(c,o)).slice(0,6).map(({o,i})=>({i,text:talkFill(o.text,c),cost:Math.max(0,Math.round(+o.cost||0)),end:!o.go}));
 G.talk={st:you().docked,c:c.id,n,say,opts};if(!opts.length)G.talk.opts=[{i:-1,text:'Leave',cost:0}]}
function talkAct(ds){const y=you();if(!y.docked){G.talk=null;return}
 const c=castAt(y.docked,String(ds.c||''));if(!c){G.talk=null;return}
 if(ds.o===undefined||ds.o===''||!G.talk||G.talk.c!==c.id||G.talk.st!==y.docked){talkGo(c,c.talk.start||'start');return}
 const i=+ds.o;if(i<0||!G.talk.opts.some(o=>o.i===i)){G.talk=null;return}
 const o=(c.talk.nodes[G.talk.n].options||[])[i];if(!o||!talkOk(c,o)){G.talk=null;return}
 const cost=Math.max(0,Math.round(+o.cost||0));if(cost>G.credits){G.talk.say='You check your pockets. Not enough credits.';return}
 G.credits-=cost;G.flags=G.flags||{};if(o.set)for(const f of [].concat(o.set))G.flags[c.pack+':'+f]=true;
 if(o.gift){const t='pk_'+c.pack+'_'+o.gift;if(ITEMS[t]&&G.home){G.home.inv.push({t});log(`${c.name} gave you a ${ITEMS[t].n.toLowerCase()}. It's in the crate in your bunk room.`)}}
 if(o.log)chron(talkFill(o.log,c));
 if(o.go)talkGo(c,o.go);else G.talk=null}
function doAct(a,ds){const y=you();ds=ds||{};if(!ACTS.includes(a))return;
 const docked=y.docked,needDock=['buy','sell','accept','repair','rearm','donate','clear','fit','unfit','trinket'];if(needDock.includes(a)&&!docked)return;
 if(a==='buy')buy(ds.g,+ds.n);
 else if(a==='sell')sell(ds.g,+ds.n);
 else if(a==='accept'){const m=G.missions.find(m=>m.id===ds.id);y.missions=y.missions||[];if(m&&!m.accepted&&y.missions.length<2){m.accepted=true;m.by=CUR;y.missions.push(m.id);log(`Accepted contract: ${m.qty}t ${GOODS[m.good].n} to ${LOC[m.loc].name} by tick ${m.due}.`)}}
 else if(a==='repair'){const c=(y.maxHull-y.hull)*10;if(c>0&&G.credits>=c){G.credits-=c;y.hull=y.maxHull;log(`Hull repaired for ${c}cr.`)}}
 else if(a==='rearm'){const c=(3-y.missiles)*35;if(c>0&&G.credits>=c){G.credits-=c;y.missiles=3;log(`Missiles restocked for ${c}cr.`)}}
 else if(a==='donate'){if(docked==='clh'&&G.credits>=100){G.credits-=100;if(G.home&&!G.home.lamp){G.home.lamp=1;keepsakeFor(CUR,'lantern','Gift of the House','The Lamplighters gave you a lantern for your gift.')}G.bonus+=1.2;G.rep.lamp+=1;feed('lamp',`${y.name} gives 100cr to the work. The House buys back a little light: Orrin now burns at ${Math.round(light())}%.`)}}
 else if(a==='clear'){const c=Math.round(G.bounty.haldane*1.2);if(c>0&&y.sys!=='haldane'&&G.credits>=c){G.credits-=c;G.bounty.haldane=0;feedMe('vey',`Your Haldane record has gone missing. Nobody here knows how. ${c}cr, thanks.`)}}
 else if(a==='fit'){const m=ds.v,sl=ds.s,d=MODS[m];if(d&&YARD[docked]&&YARD[docked].includes(m)&&G.mods&&!G.mods[sl]&&!hasModOf(CUR,m)&&G.credits>=d.p&&d.slots.includes(sl)){G.credits-=d.p;G.mods[sl]=m;applyMods();log(`${d.n} fitted to the ${SLOTS[sl].toLowerCase()} hardpoint.`);chron(`Fitted ${d.n.toLowerCase()}.`)}}
 else if(a==='unfit'){const sl=ds.s,m=G.mods&&G.mods[sl];if(m){if(m==='pods'&&cargoN(y)>16){log(`Empty the pods first: you are carrying more than the main hold takes.`)}else{G.mods[sl]=null;G.credits+=Math.floor(MODS[m].p/2);applyMods();log(`${MODS[m].n} removed and sold back.`)}}}
 else if(a==='trinket'){const t=ds.v,it=ITEMS[t];if(it&&SHOP[docked]&&SHOP[docked].includes(t)&&G.credits>=it.p){G.credits-=it.p;G.home.inv.push({t});log(`Bought a ${it.n.toLowerCase()}. It's in the crate in your bunk room.`)}}
 else if(a==='dump'){if(cargoN(y)&&!docked&&!y.battle){G.wrecks.push({id:'w'+(G.nid++),sys:y.sys,x:y.x,y:y.y,cargo:{...y.cargo},ttl:40,name:`Cargo dumped by ${y.name}`});y.cargo={};y.paid={};log(`Release handle pulled. The hold empties into space.`)}}
 else if(a==='talk')talkAct(ds);
 else if(a==='livery'){if(G.livery&&(ds.k==='hull'||ds.k==='acc')&&/^#[0-9a-f]{6}$/i.test(ds.v||''))G.livery[ds.k]=ds.v}
 G.rev=(G.rev||0)+1}
