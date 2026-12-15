/* ---------- input ---------- */
const PRE={dark:{eng:0,shd:0,wpn:0,sns:1},quiet:{eng:1,shd:0,wpn:0,sns:1},cruise:{eng:2,shd:1,wpn:0,sns:2},fight:{eng:1,shd:2,wpn:3,sns:0},run:{eng:4,shd:2,wpn:0,sns:0}};
function overlay(h){$('#ovb').innerHTML=h;$('#ov').classList.add('show')}
function closeOv(){$('#ov').classList.remove('show');zoomK=null}
const HELP=`<h2>How to play slice 1</h2>
<p>You fly <b>KITE</b>, a small hauler, for an 80-tick season while Orrin, the star that powers every jump drive, slowly dies. Every action costs one tick. Pick orders, set power, then <b>Commit</b>.</p>
<p><b>Make money</b> by buying where a good is exported (cheap) and selling where it's imported. Machinery and medicine flow out of Haldane; ore out of Vey; food out of Cinder Reach. The best margins are on the frontier, across raider space. Shortages post contracts that pay a bonus.</p>
<p><b>Power</b> (6 points) is everything. Engines move you and win range contests. Shields soak damage. Weapons are laser dice. Sensors find others. Every point you use also raises your <b>signature</b>, which is how others find you. Run dark to cross Vey unseen, slowly.</p>
<p><b>Sensors</b> show identified ships, and faint unknowns you can't name. Raiders sit quiet in asteroid belts, where rock clutter hides them. An active ping sees through it but lights you up for everyone.</p>
<p><b>Combat</b> is turn-based with secret orders. Ranges: LONG (hit on 10+, 1 dmg, missiles fine), MEDIUM (8+, 2 dmg), CLOSE (6+, 3 dmg, no missiles). Engines decide whether range closes or opens. Win an OPEN contest at LONG range to escape. Dumping cargo usually makes raiders let you go. Raiders who never saw you coming start the fight at MEDIUM.</p>
<p><b>Your ship:</b> click a room (or the room buttons) and you walk there. The bridge has the viewscreen, nav, orders, trading and power. The sensor room has contacts and the active ping. The reactor room has heat, breakers and the coolant vent. The cargo bay is where you jettison. The bunk room keeps your logbook. Committing works from anywhere.</p><p><b>Your ship's outside:</b> the EXTERIOR switch above the ship shows KITE from outside, built from your floor plan, in your own paint. Cargo rides on the roof rack. Drag to turn her.</p><p><b>Your quarters:</b> the bunk room is yours to fill. Station trinket stalls sell silly things, and some keepsakes you earn. Pick from the crate, click where it goes, drag to move, click things to poke them.</p><p><b>Modules:</b> shipyards at Haldane Station, Vey Hollow and Lamp House fit bolt-on modules to six hardpoints: cargo pods, radiator fins, armour, a turret, a sensor mast, baffled exhaust and a light scoop. Each one helps and costs something, and each changes how KITE looks from outside.</p><p><b>Heat:</b> running more than 5 points of power heats the core in real time, and battle makes it worse. At 100% a breaker trips and that system loses power until you walk to the reactor and reset it. Battle rounds auto-commit after 45 seconds, so a trip mid-fight is a race.</p><p><b>The light:</b> when Orrin falls below 70% (around tick 50), the Vey–Cinder lane goes dark. Be on the right side of it. Score at season's end: credits, cargo, reputation, and where you were when the light failed.</p>
<button data-act="close">Back to the cockpit</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,y=you();
 if(a==='help')return overlay(HELP);if(a==='close')return closeOv();
 if(a==='new')return overlay(`<h2>Start a new season?</h2><p>This clears the current game in this browser.</p><div class="row"><button data-act="newyes">Yes, new season</button><button data-act="close">Keep playing</button></div>`);
 if(a==='newyes'){closeOv();newGame();render();return}
 if(a==='tab')G.ui.tab=b.dataset.v;
 if(a==='pw'){const k=b.dataset.k,d=+b.dataset.d,used=y.p.eng+y.p.shd+y.p.wpn+y.p.sns;if(d>0&&(used>=y.reactor||!G.brk[k]))return;y.p[k]=clamp(y.p[k]+d,0,6)}
 if(a==='preset'){y.p={...PRE[b.dataset.v]};for(const k in G.brk)if(!G.brk[k]){G.brkPrev[k]=Math.max(G.brkPrev[k]||0,y.p[k]);y.p[k]=0}}
 if(a==='ping'){G.ui.ping=!G.ui.ping;if(G.ui.ping)sfx('ping')}
 if(a==='room'){goRoom(b.dataset.v);rRooms();return}
 if(a==='reset'){const k=b.dataset.v;if(!G.brk[k]&&!resetting&&G.ui.room==='reactor'){resetting={k,t:0};sfx('relay')}}
 if(a==='vent'&&!y.docked&&!y.vent){covers.vent=false;ventT=performance.now()/1000;G.heat=Math.max(0,G.heat-60);y.vent=true;sfx('vent');log(`Coolant vented. The plume will show on every scope in the system next tick.`)}
 if(a==='dump'&&cargoN(y)&&!y.docked){G.wrecks.push({id:'w'+(G.nid++),sys:y.sys,x:y.x,y:y.y,cargo:{...y.cargo},ttl:40,name:'Cargo dumped by KITE'});y.cargo={};y.paid={};log(`Hold dumped into space.`)}
 if(a==='mute'){muted=!muted;if(AU){muted?AU.c.suspend():AU.c.resume()}else if(!muted)audioInit();b.textContent=muted?'Sound off':'Sound on'}
 if(a==='order'&&zoomK)closeOv();
 if(a==='order'){const t=b.dataset.t,v=b.dataset.v;G.order=t==='jump'?{type:t,to:v}:t==='attack'?{type:t,target:v}:t==='salvage'?{type:t,wreck:v}:{type:t,loc:v};if(t==='wait'||t==='hold')G.order={type:t}}
 if(a==='sel')G.ui.sel={k:b.dataset.k,v:b.dataset.v};
 if(a==='stance'&&G.border){G.border.stance=b.dataset.v;sfx('clunk')}
 if(a==='missile'&&G.border){G.border.missile=!G.border.missile;sfx('switch')}
 if(a==='jett'&&G.border)G.border.jettison=!G.border.jettison;
 if(a==='buy')buy(b.dataset.g,+b.dataset.n);
 if(a==='sell')sell(b.dataset.g,+b.dataset.n);
 if(a==='accept'){const m=G.missions.find(m=>m.id===b.dataset.id);if(m&&y.missions.length<2){m.accepted=true;y.missions.push(m.id);log(`Accepted contract: ${m.qty}t ${GOODS[m.good].n} to ${LOC[m.loc].name} by tick ${m.due}.`)}}
 if(a==='repair'){const c=(y.maxHull-y.hull)*10;if(G.credits>=c){G.credits-=c;y.hull=y.maxHull;log(`Hull repaired for ${c}cr.`)}}
 if(a==='rearm'){const c=(3-y.missiles)*35;if(G.credits>=c){G.credits-=c;y.missiles=3;log(`Missiles restocked for ${c}cr.`)}}
 if(a==='donate'&&G.credits>=100){G.credits-=100;if(!G.home.lamp){G.home.lamp=1;keepsake('lantern','Gift of the House','The Lamplighters gave you a lantern for your gift.')}G.bonus+=1.2;G.rep.lamp+=1;feed('lamp',`KITE gives 100cr to the work. The House buys back a little light: Orrin now burns at ${Math.round(light())}%.`)}
 if(a==='clear'){const c=Math.round(G.bounty.haldane*1.2);if(G.credits>=c){G.credits-=c;G.bounty.haldane=0;feed('vey',`Your Haldane record has gone missing. Nobody here knows how. ${c}cr, thanks.`)}}
 if(a==='commit'){doCommit();return}
 if(a==='cover'){cover(b.dataset.v)}
 if(a==='fit'){const m=b.dataset.v,sl=b.dataset.s,d=MODS[m];if(y.docked&&!G.mods[sl]&&!hasMod(m)&&G.credits>=d.p&&d.slots.includes(sl)){G.credits-=d.p;G.mods[sl]=m;applyMods();sfx('clunk');log(`${d.n} fitted to the ${SLOTS[sl].toLowerCase()} hardpoint.`);chron(`Fitted ${d.n.toLowerCase()}.`)}}
 if(a==='unfit'){const sl=b.dataset.s,m=G.mods[sl];if(m&&y.docked){if(m==='pods'&&cargoN(y)>16){log(`Empty the pods first: you are carrying more than the main hold takes.`)}else{G.mods[sl]=null;G.credits+=Math.floor(MODS[m].p/2);applyMods();sfx('relay');log(`${MODS[m].n} removed and sold back.`)}}}
 if(a==='shipview'){G.ui.view=b.dataset.v}
 if(a==='livery'){G.livery[b.dataset.k]=b.dataset.v;sfx('switch')}
 if(a==='trinket'){const t=b.dataset.v,c=ITEMS[t].p;if(G.credits>=c){G.credits-=c;G.home.inv.push({t});log(`Bought a ${ITEMS[t].n.toLowerCase()}. It's in the crate in your bunk room.`)}}
 if(a==='hplace2'){G.ui.place=+b.dataset.v;closeOv()}
 if(a==='hplace'){const i=+b.dataset.v;G.ui.place=G.ui.place===i?null:i}
 if(a==='hstore'){const it=G.home.items.find(i=>i.id===G.ui.hsel);if(it){G.home.items=G.home.items.filter(i=>i!==it);G.home.inv.push({t:it.t,label:it.label});if(IT(it.t).tog==='party')G.home.party=false;G.ui.hsel=null}}
 if(a==='thandle'){if(!tHandle){tHandle=true;sfx('switch');setTimeout(()=>{tHandle=false;render()},5000)}else{tHandle=false;if(y.battle&&G.border){G.border.jettison=true;sfx('clunk');log(`Cargo release armed — the hold goes out when the round resolves.`)}else if(cargoN(y)&&!y.docked){G.wrecks.push({id:'w'+(G.nid++),sys:y.sys,x:y.x,y:y.y,cargo:{...y.cargo},ttl:40,name:'Cargo dumped by KITE'});y.cargo={};y.paid={};sfx('vent');log(`Release handle pulled. The hold empties into space.`)}}}
 if(b.classList.contains('key')||b.closest('.slot3'))sfx('key');
 save();render()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.target.closest('select,button')&&!G.over&&!$('#ov').classList.contains('show'))doCommit()});
document.addEventListener('pointerdown',()=>audioInit());
function beep(){sfx('commit')}
function oldBeep(){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=you().battle?180:440;g.gain.setValueAtTime(.04,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.12);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.13)}catch(e){}}
new ResizeObserver(()=>{if(G&&G.ui.tab==='nav')drawNav();drawShip()}).observe(document.body);

if(!load())newGame();
if(!G.ui)G.ui={tab:'station',sel:null,ping:false};
if(G.heat===undefined)G.heat=20;if(!G.brk)G.brk={eng:true,shd:true,wpn:true,sns:true};G.brkPrev=G.brkPrev||{};if(!ROOMS[G.ui.room])G.ui.room='bridge';
{const rc=ROOMS[G.ui.room].c;walk.x=rc[0];walk.y=rc[1]}
homeInit();$('#ship').onclick=shipClick;
{const cv=$('#ship');cv.addEventListener('pointerdown',e=>{if(G.ui.view!=='ext')return;ext.drag={x:e.clientX,y:e.clientY,yaw:ext.yaw,pitch:ext.pitch};try{cv.setPointerCapture(e.pointerId)}catch(_){}});cv.addEventListener('pointermove',e=>{if(!ext.drag)return;ext.yaw=ext.drag.yaw+(e.clientX-ext.drag.x)*.01;ext.pitch=clamp(ext.drag.pitch+(e.clientY-ext.drag.y)*.01,-1.2,1.2)});cv.addEventListener('pointerup',()=>{ext.drag=null})}
render();requestAnimationFrame(frame);
window.__orrin={get G(){return G},advance,newGame,render,setStill:v=>{still=v;drawShip();drawView(0);if(!v)requestAnimationFrame(frame)},scan,goRoom,walk,trip,doCommit};
