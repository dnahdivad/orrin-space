/* Runs inside the server's sandbox, next to the game code, so it can use
   G, withPlayer, advance, resolveBattle and the rest directly.
   Everything the server does to the galaxy goes through __W. */
var __W=(()=>{
 const clampi=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v||0)));
 function maybeTick(){const ps=Object.keys(G.players);
  if(ps.some(q=>G.commits[q])&&ps.every(q=>G.commits[q]||ship(q).battle)){advance(false);G.commits={};G.deadline=Date.now()+DL}}
 function ensurePlayer(id,name){if(G.players[id]){const s=ship(id);if(s)s.name=name;return}
  const h=LOC.hst;
  G.ships.push({id,cls:'Tern',fac:'player',name,sys:'haldane',x:h.x,y:h.y,hull:14,maxHull:14,reactor:6,cap:16,missiles:3,p:{eng:2,shd:1,wpn:1,sns:2},cargo:{},docked:'hst',battle:null,sig:0,missions:[]});
  G.players[id]={credits:400,order:{type:'wait'},border:null,charge:0,heat:20,brk:{eng:true,shd:true,wpn:true,sns:true},brkPrev:{},contacts:[],rep:{haldane:0,vey:0,lamp:0},bounty:{haldane:0,vey:0,lamp:0},stats:{kills:0,trades:0,profit:0,deaths:0},home:null,mods:null,livery:null,chron:[],lastRound:null,ui:{tab:'station',sel:null,ping:false,room:'bridge'},feed:[]};
  withPlayer(id,()=>{homeInit();log(`${name} joins the galaxy, docked at Haldane Station with 400cr.`)});G.rev++}
 function view(pid){return withPlayer(pid,()=>{
  const y=ship(pid),map=id=>id===pid?'you':id;
  const vis=new Set([pid]);for(const c of G.contacts)vis.add(c.id);
  const myB=y.battle&&G.battles.find(b=>b.id===y.battle);if(myB)for(const p of myB.parts)vis.add(p.id);
  const ships=[];
  for(const s of G.ships){
   if(vis.has(s.id)){const c=JSON.parse(JSON.stringify(s));c.id=map(c.id);if(c.order&&c.order.target)c.order.target=map(c.order.target);
    if(isP(s)&&s.id!==pid){c.order={type:'hold'};c.cargo={};c.missions=[];delete c.paid;c.livery=PL(s.id).livery;c.mods=PL(s.id).mods}
    ships.push(c)}
   else if(s.cls==='Shrike')ships.push({id:s.id,cls:s.cls,fac:s.fac,name:s.name,bounty:s.bounty,sys:s.sys,x:-999,y:-999,hull:s.hull,maxHull:s.maxHull,p:{eng:0,shd:0,wpn:0,sns:0},cargo:{},battle:null,docked:null,order:{type:'hold'}})}
  const battles=myB?[(()=>{const b=JSON.parse(JSON.stringify(myB));for(const p of b.parts){p.id=map(p.id);p.target=p.target&&map(p.target)}const rv={};for(const k in b.reveal)rv[map(k)]=b.reveal[k];b.reveal=rv;return b})()]:[];
  const others=Object.keys(G.players).filter(q=>q!==pid).map(q=>({name:ship(q).name,ready:!!G.commits[q],inBattle:!!ship(q).battle}));
  return JSON.parse(JSON.stringify({v:1,online:true,tick:G.tick,round:myB?myB.round:0,rev:G.rev,bonus:G.bonus,markets:G.markets,
   missions:G.missions.map(m=>({...m,by:m.by?map(m.by):m.by})),closed:G.closed,warned:G.warned,lastDecile:G.lastDecile,over:G.over,nid:G.nid,
   credits:G.credits,charge:G.charge,heat:G.heat,brk:G.brk,brkPrev:G.brkPrev,rep:G.rep,bounty:G.bounty,stats:G.stats,home:G.home,mods:G.mods,livery:G.livery,
   chron:G.chron,talk:G.talk||null,flags:G.flags||{},lastRound:G.lastRound,feed:G.feed,order:G.order,border:G.border?{...G.border,target:G.border.target&&map(G.border.target)}:null,
   contacts:G.contacts.map(c=>({...c,id:map(c.id)})),ships,battles,wrecks:G.wrecks.filter(w=>w.sys===y.sys),
   wait:{me:y.battle?!!G.bcommits[pid]:!!G.commits[pid],others,deadline:G.deadline}}))})}
 function commit(pid,o){o=o||{};
  withPlayer(pid,()=>{const y=you(),unmap=id=>id==='you'?pid:id;
   const r=o.order||{};const T=['hold','wait','fly','dock','jump','mine','salvage','attack'];let ord={type:T.includes(r.type)?r.type:'hold'};
   if(r.loc){if(LOC[r.loc])ord.loc=r.loc;else ord={type:'hold'}}
   if(r.to){if(SYS[r.to])ord.to=r.to;else ord={type:'hold'}}
   if(ord.type==='salvage')ord.wreck=String(r.wreck||'');
   if(ord.type==='attack'){ord.target=unmap(String(r.target||''));if(ord.target===pid)ord={type:'hold'}}
   if(['fly','dock','mine'].includes(ord.type)&&!ord.loc)ord={type:'hold'};if(ord.type==='jump'&&!ord.to)ord={type:'hold'};
   G.order=ord;
   if(o.border&&y.battle){const bo=o.border;G.border={stance:['close','hold','open'].includes(bo.stance)?bo.stance:'hold',target:bo.target?unmap(String(bo.target)):null,missile:!!bo.missile,jettison:!!bo.jettison}}
   const p=o.p||{},brk=o.brk||G.brk||{};const P={eng:clampi(p.eng,0,6),shd:clampi(p.shd,0,6),wpn:clampi(p.wpn,0,6),sns:clampi(p.sns,0,6)};
   G.brk={eng:brk.eng!==false,shd:brk.shd!==false,wpn:brk.wpn!==false,sns:brk.sns!==false};for(const k in P)if(!G.brk[k])P[k]=0;
   if(hasModOf(pid,'baffles'))P.eng=Math.min(P.eng,4);
   if(P.eng+P.shd+P.wpn+P.sns<=y.reactor)y.p=P;
   G.brkPrev=typeof o.brkPrev==='object'&&o.brkPrev?o.brkPrev:{};
   G.ui.ping=!!o.ping;G.heat=Math.max(0,Math.min(100,+o.heat||0));y.vent=!!o.vent});
  const y=ship(pid);
  if(y.battle){G.bcommits[pid]=true;const b=G.battles.find(b=>b.id===y.battle),hs=b?b.parts.map(p=>ship(p.id)).filter(isP):[];
   if(b&&hs.every(h=>G.bcommits[h.id])){resolveBattle(b);for(const h of hs)delete G.bcommits[h.id];for(const s of G.ships)s.sig=sigOf(s);for(const h of hs)withPlayer(h.id,scan)}}
  else G.commits[pid]=true;
  G.rev++;maybeTick()}
 function act(pid,a,ds){withPlayer(pid,()=>doAct(a,ds||{}))}
 function cosmetic(pid,h){withPlayer(pid,()=>{const cur=G.home;if(!cur||!h||!Array.isArray(h.items)||!Array.isArray(h.inv))return;
  const key=x=>[...x.items.map(i=>i.t),...x.inv.map(i=>i.t)].sort().join('|');if(key(h)!==key(cur))return;
  G.home={...cur,items:h.items.map(i=>({id:String(i.id).slice(0,24),t:i.t,label:i.label?String(i.label).slice(0,40):undefined,x:Math.max(0,Math.min(1,+i.x||0)),y:Math.max(0,Math.min(1,+i.y||0))})),inv:h.inv.map(i=>({t:i.t,label:i.label?String(i.label).slice(0,40):undefined})),party:!!h.party,lava:h.lava!==false}});G.rev++}
 function deadline(){if(G.over||Date.now()<G.deadline)return false;advance(true);G.commits={};G.bcommits={};G.deadline=Date.now()+DL;return true}
 return{
  create(list){newWorld(list);G.deadline=Date.now()+DL},
  load(txt){G=JSON.parse(txt);CUR=null;G.commits=G.commits||{};G.bcommits=G.bcommits||{};G.deadline=G.deadline||Date.now()+DL},
  dump(){return JSON.stringify(G)},
  ensurePlayer,view,commit,act,cosmetic,deadline}})();
