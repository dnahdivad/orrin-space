/* ---------- rendering ---------- */
function rHeader(){const y=you(),Lt=light();
 const cells=[['Tick',`${G.tick}/${SEASON}`],['Orrin light',`${Math.round(Lt)}%`],['Credits',`${G.credits}cr`],['Hull',`${Math.max(0,y.hull)}/${y.maxHull}`],['Cargo',`${cargoN(y)}/${y.cap}t`],['Missiles',y.missiles],['Jump drive',`${Math.floor(G.charge)}%`],['System',SYS[y.sys].name]];
 $('#ro').innerHTML=cells.map(([a,b])=>`<div><small>${a}</small><b${a==='Orrin light'?' class="em"':''}>${esc(b)}</b></div>`).join('')}
function rMain(){if(!$('#mainc'))return;tabs();const c=$('#mainc');const tb=G.ui.tab;
 if(tb==='nav'){c.innerHTML=`<h2>Nav · ${esc(SYS[you().sys].name)}</h2><div class="scr"><canvas id="nav"></canvas></div><p class="muted" style="font-size:13px;margin:8px 0 0">${esc(SYS[you().sys].note)} Click a place, contact or debris on the plot to select it. Dashed ring: how far your engines carry you this tick.</p>`;drawNav();$('#nav').onclick=navClick}
 else if(tb==='station')c.innerHTML=rStation();
 else if(tb==='battle')c.innerHTML=rBattle();
 else if(tb==='jump')c.innerHTML=rJump();
 else if(tb==='final')c.innerHTML=rFinal()}
function rStation(){const y=you(),id=y.docked;if(!id)return'';const l=LOC[id],f=SYS[l.sys].fac;
 const rows=Object.keys(GOODS).map(g=>{const have=y.cargo[g]||0,st=Math.floor(G.markets[id][g]);const trend=l.mkt[g]<.8?'exports':l.mkt[g]>1.1?'imports':'';
  return`<tr><td>${GOODS[g].n} <span class="muted" style="font-size:13px">${trend}</span></td><td class="em">${buyP(id,g)}</td><td class="cy">${sellP(id,g)}</td><td>${st}</td><td>${have}</td><td><div class="row"><button data-act="buy" data-g="${g}" data-n="1">+1</button><button data-act="buy" data-g="${g}" data-n="5">+5</button><button data-act="buy" data-g="${g}" data-n="99">Max</button><button data-act="sell" data-g="${g}" data-n="1" ${have?'':'disabled'}>−1</button><button data-act="sell" data-g="${g}" data-n="99" ${have?'':'disabled'}>Sell all</button></div></td></tr>`}).join('');
 const ms=G.missions.filter(m=>m.loc===id||LOC[m.loc].sys===l.sys);
 const mh=ms.length?ms.map(m=>`<div class="card"><b>${m.qty}t ${GOODS[m.good].n}</b> to ${LOC[m.loc].name} · pays <span class="gd">${m.reward}cr</span> on top of the sale · due tick ${m.due}${m.accepted&&m.by&&m.by!=='you'?' · <span class="muted">taken by a rival</span>':m.accepted?` · <span class="cy">accepted (${m.done}/${m.qty})</span>`:` <button data-act="accept" data-id="${m.id}" ${y.missions.length>=2?'disabled':''}>Accept</button>`}</div>`).join(''):'<p class="muted">No contracts posted here. Shortages create them.</p>';
 const bounties=G.ships.filter(s=>s.cls==='Shrike').map(s=>`<li>${esc(s.name)} — ${s.bounty}cr · last seen ${SYS[s.sys].name}</li>`).join('');
 const dmg=y.maxHull-y.hull,rc=dmg*10,mc=(3-y.missiles)*35;
 let svc=`<button data-act="repair" ${dmg&&G.credits>=rc?'':'disabled'}>Repair hull (${rc}cr)</button><button data-act="rearm" ${y.missiles<3&&G.credits>=mc?'':'disabled'}>Restock missiles (${mc}cr)</button>`;
 if(id==='clh')svc+=`<button data-act="donate" ${G.credits>=100?'':'disabled'}>Give 100cr to the Lamplighters</button>`;
 if(l.sys!=='haldane'&&G.bounty.haldane>0)svc+=`<button data-act="clear" ${G.credits>=Math.round(G.bounty.haldane*1.2)?'':'disabled'}>Pay a fixer to clear your Haldane record (${Math.round(G.bounty.haldane*1.2)}cr)</button>`;
 return`<h2>${esc(l.name)} · ${l.type==='planet'?'planetary port':'station'}</h2>
 <p class="muted" style="margin:0 0 8px">Docked and hidden from sensors. Trading costs no time. ${l.type==='planet'?'Leaving a planet costs a tick climbing out of the gravity well.':''}</p>
 <div class="scroll"><table><thead><tr><th>Good</th><th>Buy</th><th>Sell</th><th>Stock</th><th>Hold</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
 <h2 style="margin-top:14px">Contract board</h2>${mh}
 <h2 style="margin-top:14px">Bounty board</h2><ul style="margin:0;padding-left:20px">${bounties||'<li class="muted">No known raiders.</li>'}</ul>
 <h2 style="margin-top:14px">Trinket stall</h2>${(SHOP[id]||[]).map(t=>`<div class="row" style="justify-content:space-between;margin:4px 0"><span>${ITEMS[t].n.toUpperCase()} · ${ITEMS[t].p}CR</span><button data-act="trinket" data-v="${t}" ${G.credits>=ITEMS[t].p?'':'disabled'}>BUY</button></div>`).join('')}${typeof CAST!=='undefined'&&CAST[id]?'<h2 style="margin-top:14px">At the bar</h2>'+CAST[id].map(c=>{const tk=G.talk&&G.talk.st===id&&G.talk.c===c.id?G.talk:null;
 return`<div class="row" style="align-items:flex-start;margin:6px 0">${c.portrait?`<img src="${esc(c.portrait)}" alt="" width="64" height="64" style="image-rendering:pixelated;border:2px solid #ffb34766">`:''}<div style="flex:1"><b>${esc(c.name.toUpperCase())}</b><br><small>${esc(c.bio)}</small>${c.talk&&!tk?`<div><button data-act="talk" data-c="${esc(c.id)}">Talk to ${esc(c.name)}</button></div>`:''}
 ${tk?`<div class="talkbox"><p class="talksay">“${esc(tk.say)}”</p>${tk.opts.map(o=>`<button class="talkopt" data-act="talk" data-c="${esc(c.id)}" data-o="${o.i}" ${o.cost>G.credits?'disabled':''}>▸ ${esc(o.text)}${o.cost?` <span class="gd">(${o.cost}cr)</span>`:''}</button>`).join('')}${tk.opts.some(o=>o.i===-1||o.end)?'':`<button class="talkopt muted" data-act="talk" data-c="${esc(c.id)}" data-o="-1">▸ Leave</button>`}</div>`:''}</div></div>`}).join(''):''}${rYard(id)}<h2 style="margin-top:14px">Services</h2><div class="row">${svc}</div>
 <p class="muted" style="font-size:13px">Reputation — Haldane ${G.rep.haldane} · Vey Co-op ${G.rep.vey} · Lamplighters ${G.rep.lamp}${G.bounty.haldane?` · <span class="rd">wanted in Haldane (${G.bounty.haldane}cr)</span>`:''}</p>`}
function rBattle(){const y=you();const b=G.battles.find(b=>b.id===y.battle);if(!b)return'<p>No battle.</p>';
 const ic=s=>`<div style="margin:4px 0">${sprCss(s.cls,s.id,44)}<br><span class="${s.id==='you'?'cy':s.fac==='pirate'?'rd':'gd'}">${esc(s.name)}</span><div class="bar"><i style="width:${Math.max(0,s.hull/s.maxHull*100)}%"></i></div></div>`;
 const parts=b.parts.map(p=>({p,s:ship(p.id)})).filter(x=>x.s);
 const bands=['L','M','C'].map(r=>`<div class="band ${b.range===r?'cur':''}"><h3>${RN[r]}</h3>${b.range===r?parts.filter(x=>!x.p.arriving).map(x=>ic(x.s)).join(''):''}${r==='L'?parts.filter(x=>x.p.arriving).map(x=>ic(x.s)).join(''):''}<div class="muted" style="font-size:13px">hit ${NEED[r]}+ · ${DMG[r]} dmg${r==='C'?' · no missiles':''}</div></div>`).join('');
 const rev=Object.entries(b.reveal).filter(([id])=>id!=='you').map(([id,o])=>{const s=ship(id);return s?`<li>${esc(s.name)} (${CLS[s.cls].d}, hull ${s.hull}/${s.maxHull}): engines ${o.eng}, shields ${o.shd}, weapons ${o.wpn}${o.stance?` · trying to ${o.stance==='close'?'CLOSE':o.stance==='open'?'OPEN range':'HOLD'}`:''}</li>`:''}).join('');
 const lr=G.lastRound&&G.lastRound.tick===G.tick?G.lastRound.lines.map(l=>`<p class="roll">${esc(l)}</p>`).join(''):'<p class="muted">First round resolves when you commit orders.</p>';
 return`<h2>Battle · round ${b.round+1}</h2><div class="bands">${bands}</div>
 <div class="card"><b>Sensor read of their last orders</b><ul style="margin:6px 0 0;padding-left:20px">${rev||'<li class="muted">Nothing yet — orders are secret until a round resolves.</li>'}</ul></div>
 <div class="card"><b>Last round</b>${lr}</div>
 <p class="muted" style="font-size:13px">Each round: secret orders, then engines decide range (close vs open vs hold), initiative (d6 + sensors) decides who fires first, then every weapon point rolls 2d6. Shields soak damage first. Win an OPEN contest at LONG range to escape.</p>`}
function rJump(){const y=you(),pos={haldane:[20,50],vey:[50,30],cinder:[82,62]};
 const lanes=LANES.map(l=>{const o=laneOpen(l.a,l.b),[x1,y1]=pos[l.a],[x2,y2]=pos[l.b];const rem=l.close?Math.max(0,Math.ceil((light()-l.close)/0.6)):null;
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o?'#79d6e3':'#ff5d5d'}" stroke-width=".8" stroke-dasharray="${o?'':'2 2'}"/><text x="${(x1+x2)/2}" y="${(y1+y2)/2-3}" fill="#9a92ad" font-size="3.4" text-anchor="middle">${o?(rem!==null?`dark in ~${rem} ticks`:'stable'):'DARK'}</text>`}).join('');
 const nodes=Object.entries(pos).map(([k,[x,yy]])=>`<circle cx="${x}" cy="${yy}" r="${4*SYS[k].bright+1}" fill="#ff8a3d" opacity="${.3+.7*SYS[k].bright*light()/100}"/><text x="${x}" y="${yy+9}" fill="${k===y.sys?'#ffd27a':'#ebe5d3'}" font-size="4.2" text-anchor="middle">${SYS[k].name}${k===y.sys?' ◆':''}</text>`).join('');
 return`<h2>Jump map · the Orrin cluster</h2><div class="scr"><svg viewBox="0 0 100 80" style="display:block;width:100%">${lanes}${nodes}</svg></div>
 <p class="muted">Jump drives charge on Orrin's light: fastest in bright Haldane (${Math.round(60*light()/100)}%/tick), slowest in dim Cinder Reach (${Math.round(36*light()/100)}%/tick). The light falls 0.6% a tick. When it drops below 70%, the Vey–Cinder lane goes dark for the rest of the season. Gifts to the Lamplighters buy back a little light.</p>`}
function rFinal(){const y=you();let cv=0;for(const g in y.cargo)cv+=y.cargo[g]*GOODS[g].base;
 const loc=y.sys==='haldane'?150:y.sys==='vey'?50:0,rep=(G.rep.haldane+G.rep.vey+G.rep.lamp)*25,score=G.credits+cv+loc+rep;
 return`<h2>The last light of the season</h2><p class="big gd">Score ${score}</p>
 <div class="card">Credits ${G.credits} · cargo at base value ${cv} · where the dark found you (${SYS[y.sys].name}) +${loc} · reputation ×25 = ${rep}</div>
 <div class="card">Raiders destroyed ${G.stats.kills} · sales ${G.stats.trades} · trading profit ${G.stats.profit}cr · ships lost ${G.stats.deaths}</div>
 <h2>Chronicle</h2>${G.chron.map(c=>`<p class="roll">${esc(c)}</p>`).join('')||'<p class="muted">A quiet season.</p>'}
 <button data-act="new">Start a new season</button>`}
function tabs(){const y=you(),t=[['nav','NAV'],['jump','JUMP MAP']];if(y.docked)t.unshift(['station','TERMINAL']);if(y.battle)t.unshift(['battle','BATTLE']);if(G.over)t.unshift(['final','SEASON END']);
 if(!t.some(x=>x[0]===G.ui.tab))G.ui.tab=t[0][0];
 $('#tabs').innerHTML=t.map(([k,n])=>`<button class="key ${G.ui.tab===k?'on':''}" data-act="tab" data-v="${k}"><i class="led"></i>${n}</button>`).join('')}
function sigNext(){const y=you(),u=y.p.eng+y.p.shd+y.p.wpn+y.p.sns;return y.docked?'--':1+u+(G.ui.ping?4:0)+(y.battle?4:0)+(G.heat>=60?2:0)+(y.vent?5:0)}
function lever(k,label,v,locked){return`<div class="levw"><div class="lev ${locked?'lock':''}" data-k="${k}" tabindex="0" role="slider" aria-label="${label} power" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${v}"><div class="trk"></div><div class="hdl" style="--v:${v}"></div>${locked?'<span class="tag">TRIPPED</span>':''}</div><div class="lcd">${v}</div><div class="plate">${label}</div></div>`}
function rPower(){const el=$('#power');if(!el)return;const y=you(),p=y.p,used=p.eng+p.shd+p.wpn+p.sns;
 el.innerHTML=`<div class="plate">Power distribution</div><p class="hwnote">Drag a lever, or focus it and use the arrow keys. ${y.reactor} points total.</p><div class="levs">${[['eng','Engines'],['shd','Shields'],['wpn','Weapons'],['sns','Sensors']].map(([k,n])=>lever(k,n,p[k],!G.brk[k])).join('')}</div>
 <div class="lcds"><div><span class="lcd" id="pwsum">${used}/${y.reactor}</span><small>LOAD</small></div><div><span class="lcd" id="sigv">${sigNext()}</span><small>SIGNATURE</small></div><div><span class="lcd" id="spdv">${speed(y)}</span><small>SPEED</small></div></div>
 <div class="row">${['dark','quiet','cruise','fight','run'].map(k=>`<button class="key" data-act="preset" data-v="${k}">${k.toUpperCase()}</button>`).join('')}</div>`}
function setPow(k,v){const y=you();if(!G.brk[k])return;const other=y.p.eng+y.p.shd+y.p.wpn+y.p.sns-y.p[k];v=clamp(v,0,Math.min(k==='eng'&&hasMod('baffles')?4:6,y.reactor-other));if(v===y.p[k])return;y.p[k]=v;sfx('clunk');
 document.querySelectorAll(`.lev[data-k="${k}"]`).forEach(l=>{l.querySelector('.hdl').style.setProperty('--v',v);l.setAttribute('aria-valuenow',v);l.parentNode.querySelector('.lcd').textContent=v});
 const u=y.p.eng+y.p.shd+y.p.wpn+y.p.sns;document.querySelectorAll('#pwsum').forEach(e=>e.textContent=`${u}/${y.reactor}`);document.querySelectorAll('#sigv').forEach(e=>e.textContent=sigNext());document.querySelectorAll('#spdv').forEach(e=>e.textContent=speed(y))}
let drag=null;
function levSet(L,e){const r=L.getBoundingClientRect();if(!r.height)return;const f=1-(e.clientY-r.top-23)/(r.height-46);setPow(L.dataset.k,Math.round(clamp(f,0,1)*6))}
document.addEventListener('pointerdown',e=>{const L=e.target.closest('.lev');if(!L||L.classList.contains('lock'))return;drag=L;try{L.setPointerCapture(e.pointerId)}catch(_){}levSet(L,e);e.preventDefault()});
document.addEventListener('pointermove',e=>{if(drag)levSet(drag,e)});
document.addEventListener('pointerup',()=>{if(drag){drag=null;save();render()}});
document.addEventListener('keydown',e=>{const L=e.target.closest&&e.target.closest('.lev');if(!L)return;const d=e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0;if(!d)return;e.preventDefault();setPow(L.dataset.k,you().p[L.dataset.k]+d);save()});

function rSensors(){const y=you();const el=$('#sens');if(!el)return;
 if(y.docked){el.innerHTML=`<div class="plate">Contacts</div><div class="crt"><p>SENSORS MASKED BY STATION</p><p class="muted">LAUNCH TO SEE THE SYSTEM.</p></div>`;return}
 const cs=G.contacts.map(c=>{const s=ship(c.id);if(!s)return'';const sel=G.ui.sel&&G.ui.sel.v===c.id;
  return`<div class="cl" style="grid-template-columns:44px minmax(0,1fr) auto"><div style="display:grid;place-items:center">${c.lv===2?sprCss(s.cls,s.id,40):'<span style="font-size:30px">?</span>'}</div><div><span class="${c.lv===1?'muted':s.fac==='pirate'?'rd':''}">${c.lv===2?esc(s.name.toUpperCase()):'UNKNOWN · FAINT'}</span><br><small>${c.lv===2?CLS[s.cls].d.toUpperCase()+' · ':''}RNG ${Math.round(dist(y,c))} · SIG ${c.lv===2?c.sig:'?'}${c.battle?' · <span class="rd">WEAPONS FIRE</span>':''}</small></div><div class="row"><button class="key sm ${sel?'on':''}" data-act="sel" data-k="ship" data-v="${c.id}"><i class="led"></i>LOCK</button>${y.battle?'':`<button class="key sm" data-act="order" data-t="attack" data-v="${c.id}">${s.battle?'JOIN':'ATTACK'}</button>`}</div></div>`}).join('');
 const ws=G.wrecks.filter(w=>w.sys===y.sys&&dist(y,w)<70).map(w=>`<div class="cl"><div>${esc(w.name.toUpperCase())}<br><small>RNG ${Math.round(dist(y,w))} · ${Object.entries(w.cargo).map(([g,n])=>`${n}T ${GOODS[g].n.toUpperCase()}`).join(', ')}</small></div><button class="key sm" data-act="order" data-t="salvage" data-v="${w.id}">SCOOP</button></div>`).join('');
 el.innerHTML=`<div class="plate">Contacts</div><div class="crt">${cs||'<p>NO CONTACTS.</p><p class="muted">THAT DOES NOT MEAN NOBODY IS THERE.</p>'}${ws}</div>`}
function orderText(){const o=G.order;switch(o.type){case'wait':return'Stay docked';case'hold':return'Hold position';case'fly':return`Fly to ${LOC[o.loc].name}`;case'dock':return`Fly to and dock at ${LOC[o.loc].name}`;case'jump':return`Jump to ${SYS[o.to].name}`;case'mine':return`Mine at ${LOC[o.loc].name}`;case'salvage':return'Salvage debris';case'attack':{const s=ship(o.target);return`Attack ${s?(G.contacts.find(c=>c.id===s.id&&c.lv===2)?s.name:'unknown contact'):'?'}`}}return''}
let covers={};function cover(k){covers[k]=true;sfx('switch');setTimeout(()=>{covers[k]=false;render()},4000)}
function rOrders(){const y=you(),el=$('#orders');if(!el)return;
 if(G.over){el.innerHTML=`<div class="plate">Helm</div><div class="crt"><p>SEASON OVER.</p></div>`;return}
 if(y.battle){const b=G.battles.find(b=>b.id===y.battle);if(!G.border){const p=b.parts.find(p=>p.id!=='you');G.border={stance:'hold',target:p?p.id:null,missile:false,jettison:false}}const bo=G.border;
  const opts=b.parts.filter(p=>p.id!=='you').map(p=>{const s=ship(p.id);return s?`<option value="${s.id}" ${bo.target===s.id?'selected':''}>${esc(s.name.toUpperCase())}</option>`:''}).join('');
  el.innerHTML=`<div class="plate">Fire control</div>
  <p class="hwnote">Range intent — engine power decides who gets their way.</p>
  <div class="slot3">${[['close','CLOSE'],['hold','HOLD'],['open','OPEN']].map(([k,n])=>`<button data-act="stance" data-v="${k}" class="${bo.stance===k?'on':''}">${n}</button>`).join('')}</div>
  <div class="hwrow2"><div><small class="hwl">TARGET</small><select id="btarget" class="crtsel" aria-label="Target">${opts}</select></div>
  <div class="mslw"><small class="hwl">MISSILE · ${y.missiles} LEFT${b.range==='C'?' · TOO CLOSE':''}</small><div class="row">${[0,1,2].map(i=>`<i class="led ${i<y.missiles?'lit':''}"></i>`).join('')}
  <button class="toggle ${bo.missile?'up':''} ${covers.msl?'':'covered'}" data-act="${covers.msl?'missile':'cover'}" data-v="msl" ${y.missiles>0&&b.range!=='C'?'':'disabled'} aria-label="${covers.msl?'Arm missile':'Lift missile cover'}"><span></span></button><small>${bo.missile?'ARMED':covers.msl?'SAFE':'COVER'}</small></div></div></div>
  <p class="hwnote">Weapons = laser dice · shields = damage soaked · engines = range contest · sensors = initiative. Jettison from the cargo bay; breakers reset in the reactor room. The round auto-commits when the timer runs out.</p>
  <div class="engw"><button class="bigbtn" data-act="commit">FIRE</button><small class="hwl">COMMIT ROUND</small></div>`;$('#btarget').onchange=e=>{G.border.target=e.target.value;sfx('switch');render()};return}
 const sys=SYS[y.sys],dc=y.docked,o=G.order;
 const on=(t,v)=>o.type===t&&(o.loc===v||o.to===v);
 const rows=sys.locs.map(l=>{const b=[`<button class="key sm ${on('fly',l.id)?'on':''}" data-act="order" data-t="fly" data-v="${l.id}"><i class="led"></i>FLY</button>`];
  if(l.mkt)b.push(`<button class="key sm ${on('dock',l.id)?'on':''}" data-act="order" data-t="dock" data-v="${l.id}" ${dc===l.id?'disabled':''}><i class="led"></i>DOCK</button>`);
  if(l.type==='belt')b.push(`<button class="key sm ${on('mine',l.id)?'on':''}" data-act="order" data-t="mine" data-v="${l.id}"><i class="led"></i>MINE</button>`);
  if(l.type==='jump')for(const n of neigh(y.sys))b.push(`<button class="key sm ${on('jump',n)?'on':''}" data-act="order" data-t="jump" data-v="${n}" ${laneOpen(y.sys,n)?'':'disabled'}><i class="led"></i>JUMP ${SYS[n].name.split(' ')[0].toUpperCase()}</button>`);
  return`<div class="hrow"><div><span class="dymo">${esc(l.name)}</span><small class="hwl">${dc===l.id?'DOCKED HERE':'RNG '+Math.round(dist(y,l))}</small></div><div class="row">${b.join('')}</div></div>`}).join('');
 let sel='';const S=G.ui.sel;
 if(S&&S.k==='ship'){const c=G.contacts.find(c=>c.id===S.v),s=ship(S.v);if(c&&s)sel=`<div class="hrow"><div><span class="dymo">LOCK: ${c.lv===2?esc(s.name):'UNKNOWN'}</span><small class="hwl">${c.lv===2&&s.fac!=='pirate'?'NOT A RAIDER — ATTACKING MAKES YOU WANTED':c.lv===1?'UNIDENTIFIED':'RAIDER · BOUNTY ON KILL'}</small></div><button class="key sm" data-act="order" data-t="attack" data-v="${s.id}">${s.battle?'JOIN':'ATTACK'}</button></div>`}
 el.innerHTML=`<div class="plate">Helm</div><div class="crt strip">ORDER&gt; ${esc(orderText().toUpperCase())}</div>${sel}${rows}
 <div class="hrow"><div><span class="dymo">${dc?'Stay docked':'Hold position'}</span><small class="hwl">${dc?'ANY MOVE ORDER LAUNCHES YOU':'PING IS IN THE SENSOR ROOM'}</small></div><button class="key sm ${o.type==='hold'||o.type==='wait'?'on':''}" data-act="order" data-t="${dc?'wait':'hold'}"><i class="led"></i>${dc?'WAIT':'HOLD'}</button></div>
 <div class="engw"><button class="bigbtn" data-act="commit">ENGAGE</button><small class="hwl">COMMIT · TICK ${G.tick+1}</small></div>`}
function rComms(){if(!$('#comms'))return;$('#comms').innerHTML=`<div class="plate">Comms</div><div class="crt g" id="feed">${G.feed.slice(0,60).map(f=>{const v=VOICE[f.fac]||VOICE.ship;return`<p><span class="tg ${v[1]}">${v[0]}</span> T${f.t} ${esc(f.text)}</p>`}).join('')}</div><p class="hwnote">Faction bulletins are stand-in text in this slice. Later each faction is written by its own AI model.</p>`}
function render(){if(zoomK)rZoom();homeInit();{const h=$('#shiph');if(h&&you())h.textContent=`${you().name} · Tern-class hauler`}rHeader();rViewTog();rRooms();rLivery();rConsole();rHud();drawShip()}
function rViewTog(){$('#viewtog').innerHTML=[['int','INTERIOR'],['ext','EXTERIOR']].map(([k,n])=>`<button class="key sm ${G.ui.view===k?'on':''}" data-act="shipview" data-v="${k}"><i class="led"></i>${n}</button>`).join('')}
function rLivery(){const el=$('#livery');if(!el)return;if(G.ui.view!=='ext'){el.innerHTML='';return}
 const hp=Object.entries(SLOTS).map(([s,n])=>`<span class="dymo" style="margin:2px">${n}: ${G.mods[s]?MODS[G.mods[s]].n:'empty'}</span>`).join(' ');
 el.innerHTML=`<div class="plate">Hardpoints</div><div class="row">${hp}</div><p class="muted" style="font-size:13px">Modules are bought and fitted at shipyards: Haldane Station, Vey Hollow and Lamp House.</p><div class="plate">Hull paint</div><div class="row">${Object.entries(HULLS).map(([n,h])=>`<button class="swatch ${G.livery.hull===h?'on':''}" data-act="livery" data-k="hull" data-v="${h}" style="background:${h}" aria-label="Hull ${n}" title="${n}"></button>`).join('')}</div><div class="plate">Trim</div><div class="row">${Object.entries(ACCS).map(([n,h])=>`<button class="swatch ${G.livery.acc===h?'on':''}" data-act="livery" data-k="acc" data-v="${h}" style="background:${h}" aria-label="Trim ${n}" title="${n}"></button>`).join('')}</div>`}

/* ---------- nav plot ---------- */
let navMap=null;
function drawNav(){const cv=$('#nav');if(!cv)return;const W=cv.clientWidth||600,H=Math.round(W*.62),dp=window.devicePixelRatio||1;cv.width=W*dp;cv.height=H*dp;cv.style.height=H+'px';const x=cv.getContext('2d');x.scale(dp,dp);
 const y=you(),P=(px,py)=>[16+px/100*(W-32),12+py/100*(H-24)];navMap={W,H,P};
 x.strokeStyle='#1d1830';x.lineWidth=1;for(let i=0;i<=10;i++){let[a,b]=P(i*10,0),[c,d]=P(i*10,100);x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();[a,b]=P(0,i*10);[c,d]=P(100,i*10);x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}
 x.font='14px "Share Tech Mono",monospace';
 for(const l of SYS[y.sys].locs){const[a,b]=P(l.x,l.y);x.strokeStyle=l.type==='jump'?'#79d6e3':'#ff8a3d';x.fillStyle=x.strokeStyle;
  if(l.type==='planet'){x.beginPath();x.arc(a,b,13,0,7);x.stroke();x.beginPath();x.ellipse(a,b,20,5,-.3,0,7);x.stroke()}
  else if(l.type==='station'){x.strokeRect(a-7,b-7,14,14);x.beginPath();x.moveTo(a-3,b);x.lineTo(a+3,b);x.stroke()}
  else if(l.type==='jump'){x.beginPath();x.arc(a,b,9,0,7);x.stroke();x.beginPath();x.arc(a,b,4,0,7);x.stroke()}
  else{x.globalAlpha=.6;for(let i=0;i<26;i++){const r=((i*37)%100)/100*W*.11,t=i*2.4;x.fillRect(a+Math.cos(t)*r,b+Math.sin(t)*r*.55,2,2)}x.globalAlpha=1}
  x.fillStyle='#ebe5d3';x.fillText(l.name,a+16,b-10)}
 for(const w of G.wrecks.filter(w=>w.sys===y.sys&&dist(y,w)<70)){const[a,b]=P(w.x,w.y);x.fillStyle='#ffd27a';x.fillText('✕',a-4,b+5)}
 for(const c of G.contacts){const s=ship(c.id);if(!s)continue;const[a,b]=P(c.x,c.y);
  if(c.lv===1){x.strokeStyle='#9a92ad';x.setLineDash([3,3]);x.beginPath();x.arc(a,b,10,0,7);x.stroke();x.setLineDash([]);x.fillStyle='#9a92ad';x.fillText('?',a-4,b+5)}
  else{x.fillStyle=s.fac==='pirate'?'#ff5d5d':s.cls==='Warden'?'#ffd27a':'#79d6e3';if(!drawSprite(x,s.cls,s.id,a,b,28,s.ang)){x.beginPath();x.moveTo(a,b-6);x.lineTo(a+5,b+5);x.lineTo(a-5,b+5);x.fill()}x.fillText(s.name,a+16,b+4)}
  if(c.battle){x.strokeStyle='#ff5d5d';x.beginPath();x.arc(a,b,16,0,7);x.stroke()}
  if(G.ui.sel&&G.ui.sel.v===c.id){x.strokeStyle='#fff';x.strokeRect(a-12,b-12,24,24)}}
 const[ya,yb]=P(y.x,y.y);
 if(!y.docked){const r=speed(y)/100*(W-32);x.strokeStyle='#79d6e355';x.setLineDash([4,5]);x.beginPath();x.arc(ya,yb,r,0,7);x.stroke();x.setLineDash([])}
 const o=G.order;let tg=null;if(o.loc)tg=LOC[o.loc];if(o.type==='jump')tg=jumpLoc(y.sys);if(o.type==='salvage')tg=G.wrecks.find(w=>w.id===o.wreck);if(o.type==='attack')tg=G.contacts.find(c=>c.id===o.target);
 if(tg){const[a,b]=P(tg.x,tg.y);x.strokeStyle='#ffd27a';x.setLineDash([6,4]);x.beginPath();x.moveTo(ya,yb);x.lineTo(a,b);x.stroke();x.setLineDash([])}
 if(!drawSprite(x,'Tern','you',ya,yb,30,y.ang)){x.fillStyle='#ffffff';x.beginPath();x.moveTo(ya,yb-9);x.lineTo(ya+7,yb+7);x.lineTo(ya,yb+3);x.lineTo(ya-7,yb+7);x.fill()}x.fillStyle='#ffffff';x.fillText(y.name,ya+10,yb+16)}
function navClick(e){if(!navMap)return;const r=e.target.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;const y=you();let best=null,bd=26;
 const chk=(k,v,px,py)=>{const[a,b]=navMap.P(px,py);const d=Math.hypot(a-mx,b-my);if(d<bd){bd=d;best={k,v}}};
 for(const c of G.contacts)chk('ship',c.id,c.x,c.y);for(const w of G.wrecks.filter(w=>w.sys===y.sys))chk('wreck',w.id,w.x,w.y);for(const l of SYS[y.sys].locs)chk('loc',l.id,l.x,l.y);
 if(!best)return;if(best.k==='loc'){const l=LOC[best.v];G.order={type:l.mkt?'dock':l.type==='belt'?'fly':'fly',loc:l.id};G.ui.sel=null}else G.ui.sel=best;render()}

/* ---------- viewscreen (wireframe 3D) ---------- */
const M={};
(function(){const oct=(r,z)=>Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r,z]);
 let v=[...oct(1,-.45),...oct(1,.45),[-.3,-.08,.46],[.3,-.08,.46],[.3,.08,.46],[-.3,.08,.46]],e=[];for(let i=0;i<8;i++){e.push([i,(i+1)%8],[8+i,8+(i+1)%8],[i,8+i])}e.push([16,17],[17,18],[18,19],[19,16]);M.station={v,e};
 v=[];e=[];const la=7,lo=12;for(let a=1;a<la;a++)for(let b=0;b<lo;b++){const th=a/la*Math.PI,ph=b/lo*2*Math.PI;v.push([Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)])}
 for(let a=0;a<la-1;a++)for(let b=0;b<lo;b++){const i=a*lo+b;e.push([i,a*lo+(b+1)%lo]);if(a<la-2)e.push([i,i+lo])}M.planet={v,e};
 v=[];e=[];for(let i=0;i<16;i++){const t=i/16*2*Math.PI;v.push([Math.cos(t),Math.sin(t),0],[Math.cos(t)*.7,Math.sin(t)*.7,.15])}for(let i=0;i<16;i++){e.push([i*2,((i+1)%16)*2],[i*2+1,((i+1)%16)*2+1]);if(i%2===0)e.push([i*2,i*2+1])}M.jump={v,e};
 const ico=[[0,1,1.6],[0,-1,1.6],[0,1,-1.6],[0,-1,-1.6],[1,1.6,0],[-1,1.6,0],[1,-1.6,0],[-1,-1.6,0],[1.6,0,1],[-1.6,0,1],[1.6,0,-1],[-1.6,0,-1]];
 const ie=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++){const d=Math.hypot(...ico[i].map((c,k)=>c-ico[j][k]));if(d<2.1)ie.push([i,j])}
 M.rock=k=>({v:ico.map((p,i)=>p.map(c=>c*(.35+((i*7+k*13)%5)/18))),e:ie});
 M.Tern={v:[[0,0,1.2],[-.9,0,-.6],[.9,0,-.6],[0,.3,-.6],[0,-.25,-.6]],e:[[0,1],[0,2],[0,3],[0,4],[1,3],[3,2],[2,4],[4,1]]};
 M.Shrike={v:[[0,0,1.4],[-1.1,0,-.8],[1.1,0,-.8],[0,.2,-.3],[-.35,0,-.5],[.35,0,-.5],[0,-.15,-.5]],e:[[0,1],[0,2],[1,4],[2,5],[4,3],[5,3],[0,3],[4,6],[5,6],[0,6]]};
 const bx=(w,h,d)=>[[-w,-h,-d],[w,-h,-d],[w,h,-d],[-w,h,-d],[-w,-h,d],[w,-h,d],[w,h,d],[-w,h,d]];
 M.Mule={v:[...bx(.7,.45,1)],e:[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7],[4,6],[5,7]]};
 M.Warden={v:[[0,0,1.3],[-.8,.2,-.7],[.8,.2,-.7],[-.8,-.2,-.7],[.8,-.2,-.7],[0,.4,-.2]],e:[[0,1],[0,2],[0,3],[0,4],[1,2],[3,4],[1,3],[2,4],[0,5],[5,1],[5,2]]};
 M.stars=Array.from({length:120},()=>[R(),R(),R()])})();
function subject(){const y=you();
 if(y.battle){const b=G.battles.find(b=>b.id===y.battle),t=b&&ship((G.border||{}).target);if(t)return{kind:t.cls,id:t.id,label:`TARGET · ${t.name} · ${RN[b.range]}`,z:{L:7,M:4.2,C:2.6}[b.range],col:t.fac==='pirate'?'#ff5d5d':'#ffd27a'}}
 if(y.docked){const l=LOC[y.docked];return{kind:l.type==='planet'?'planet':'station',label:`DOCKED · ${l.name}`,z:l.type==='planet'?2.2:2.4,col:'#ff8a3d'}}
 let best=null,bd=1e9;for(const l of SYS[y.sys].locs){const d=dist(y,l);if(d<bd){bd=d;best=l}}
 if(best&&bd<30)return{kind:best.type,label:`${best.name} · ${Math.round(bd)} out`,z:2.5+bd/5,col:best.type==='jump'?'#79d6e3':'#ff8a3d'};
 const c=G.contacts.filter(c=>c.lv===2).sort((a,b)=>dist(y,a)-dist(y,b))[0];if(c&&dist(y,c)<35){const s=ship(c.id);if(s)return{kind:s.cls,id:s.id,label:`${s.name} · ${Math.round(dist(y,c))} out`,z:3+dist(y,c)/6,col:s.fac==='pirate'?'#ff5d5d':'#79d6e3'}}
 return{kind:'none',label:`DEEP SPACE · ${SYS[y.sys].name}`,z:5,col:'#79d6e3'}}
let vt=0,still=false;
function drawView(ts,cvx){const cv=cvx||$('#view');if(!cv||!G)return;const W=cvx?cv.width:cv.clientWidth,H=cvx?cv.height:cv.clientHeight,dp=cvx?1:(window.devicePixelRatio||1);if(!cvx&&cv.width!==W*dp){cv.width=W*dp;cv.height=H*dp}
 const x=cv.getContext('2d');x.setTransform(dp,0,0,dp,0,0);x.fillStyle='#07060d';x.fillRect(0,0,W,H);vt=still?1.2:(ts||0)/1000;
 for(const[a,b,c]of M.stars){x.fillStyle=`rgba(235,229,211,${.25+c*.6})`;x.fillRect(((a*W+vt*4*c)%W),b*H,c>.8?2:1,c>.8?2:1)}
 const Lt=G?light()/100:1,y=you(),gr=x.createRadialGradient(W*.88,H*.18,0,W*.88,H*.18,H*.32*Lt+6);gr.addColorStop(0,`rgba(255,160,80,${.85*Lt})`);gr.addColorStop(.25,`rgba(255,120,50,${.35*Lt})`);gr.addColorStop(1,'rgba(255,120,50,0)');x.fillStyle=gr;x.fillRect(0,0,W,H);
 const S=subject();const vl=$('#vlab');if(vl&&!cvx)vl.textContent=S.label;
 const draw=(m,ox,oy,oz,scale,rotY,rotX)=>{const cy=Math.cos(rotY),sy=Math.sin(rotY),cx=Math.cos(rotX),sx=Math.sin(rotX),f=H*1.1;
  const pts=m.v.map(([a,b,c])=>{a*=scale;b*=scale;c*=scale;let X=a*cy+c*sy,Z=-a*sy+c*cy,Y=b*cx-Z*sx;Z=b*sx+Z*cx;Z+=oz;return[W/2+ox*f/Z+X*f/Z,H/2+oy*f/Z+Y*f/Z,Z]});
  x.strokeStyle=S.col;x.lineWidth=1.3;x.shadowColor=S.col;x.shadowBlur=6;for(const[i,j]of m.e){x.globalAlpha=clamp(1.6-(pts[i][2]+pts[j][2])/2/(oz+1.5),.25,1);x.beginPath();x.moveTo(pts[i][0],pts[i][1]);x.lineTo(pts[j][0],pts[j][1]);x.stroke()}x.globalAlpha=1;x.shadowBlur=0};
 if(S.kind==='station')draw(M.station,0,0,S.z,1,vt*.35,.35);
 else if(S.kind==='planet'){draw(M.planet,0,0,S.z,1.1,vt*.12,.25)}
 else if(S.kind==='jump')draw(M.jump,0,0,S.z,1.2,vt*.5,1.1);
 else if(S.kind==='belt'){for(let k=0;k<7;k++)draw(M.rock(k),Math.sin(k*2.1)*1.6,Math.cos(k*1.7)*.8,S.z+k*.4,1,vt*(.2+k*.05)+k,k)}
 else if(S.id&&sheetOK&&SPR[S.kind]){const sz=H*1.9/S.z;x.save();x.shadowColor=S.col;x.shadowBlur=14;drawSprite(x,S.kind,S.id,W/2+Math.sin(vt*.7)*W*.03,H/2+Math.cos(vt*.5)*H*.03,sz,-Math.PI/2+Math.sin(vt*.4)*.35);x.restore()}
 else if(M[S.kind])draw(M[S.kind],Math.sin(vt*.7)*.15,Math.cos(vt*.5)*.1,S.z,1,Math.PI+Math.sin(vt*.4)*.6,.25+Math.sin(vt*.3)*.15);
 if(y&&y.battle&&!still){x.strokeStyle='#ff5d5d55';x.strokeRect(6,6,W-12,H-12)}}
let lastT=0;function frame(ts){const dt=Math.min(.1,((ts||0)-lastT)/1000||0);lastT=ts||0;if(!still){realtime(dt);audioUpd()}drawShip();drawView(ts);drawScope(ts);drawHome();drawBridgeCv();drawReactorCv();drawSensorCv();drawCargoCv();if(!still)requestAnimationFrame(frame)}

