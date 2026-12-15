/* ---------- ship interior ---------- */
const PN={eng:'Engines',shd:'Shields',wpn:'Weapons',sns:'Sensors'};
const ROOMS={
 reactor:{n:'Reactor',x:0,y:2,w:2,h:3,c:[1,3],col:'#24130f'},
 cargo:{n:'Cargo bay',x:3,y:0,w:4,h:3,c:[4,2],col:'#181923'},
 bunk:{n:'Bunk room',x:3,y:4,w:3,h:3,c:[4,4],col:'#1d1521'},
 sensor:{n:'Sensor room',x:7,y:4,w:3,h:3,c:[8,4],col:'#0f1d23'},
 bridge:{n:'Bridge',x:10,y:2,w:3,h:3,c:[11,3],col:'#151729'}};
const GW=13,GH=7,DOORS=['1,3|2,3','4,2|4,3','4,4|4,3','8,4|8,3','10,3|9,3'];
function roomAt(x,y){for(const k in ROOMS){const r=ROOMS[k];if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)return k}if(y===3&&x>=2&&x<=9)return'corr';return null}
const isDoor=(a,b,c,d)=>DOORS.includes(`${a},${b}|${c},${d}`)||DOORS.includes(`${c},${d}|${a},${b}`);
const walk={x:11,y:3,path:[],dest:null};
function bfs(sx,sy,tx,ty){const K=(x,y)=>x+','+y,prev={[K(sx,sy)]:null},q=[[sx,sy]];
 while(q.length){const[x,y]=q.shift();if(x===tx&&y===ty)break;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=K(nx,ny),a=roomAt(x,y),b=roomAt(nx,ny);
   if(k in prev||!b)continue;if(a!==b&&!isDoor(x,y,nx,ny))continue;prev[k]=[x,y];q.push([nx,ny])}}
 if(!(K(tx,ty) in prev))return[];const path=[];let c=[tx,ty];while(c){path.unshift(c);c=prev[K(c[0],c[1])]}return path.slice(1)}
function goRoom(k){const r=ROOMS[k];walk.path=bfs(Math.round(walk.x),Math.round(walk.y),r.c[0],r.c[1]);walk.dest=k;if(!walk.path.length)arrive(k)}
function arrive(k){walk.dest=null;if(G.ui.room!==k){G.ui.room=k;save();render()}}
function shipClick(e){if(G.ui.view==='ext')return;const r=e.currentTarget.getBoundingClientRect(),T=r.width/14;const tx=Math.floor((e.clientX-r.left-T*.5)/T),ty=Math.floor((e.clientY-r.top-T*.5)/T);const k=roomAt(tx,ty);if(k&&k!=='corr'){audioInit();goRoom(k);rRooms()}}

let roundLeft=null,resetting=null;
function trip(){const y=you();const on=Object.keys(G.brk).filter(k=>G.brk[k]&&y.p[k]>0);if(!on.length){G.heat=90;return}
 const k=on.sort((a,b)=>y.p[b]-y.p[a])[0];G.brkPrev[k]=y.p[k];y.p[k]=0;G.brk[k]=false;G.heat=70;sfx('klaxon');
 log(`BREAKER TRIPPED: ${PN[k]} lost power. Reset it in the reactor room.`);render()}
function realtime(dt){const y=you();if(!y)return;if(G.ui.view==='ext'&&!ext.drag)ext.yaw+=dt*.22;
 if(walk.path.length){const[tx,ty]=walk.path[0],sp=4.2*dt,dx=tx-walk.x,dy=ty-walk.y,d=Math.hypot(dx,dy);
  if(d<=sp){walk.x=tx;walk.y=ty;walk.path.shift();sfx('step');if(!walk.path.length&&walk.dest)arrive(walk.dest)}else{walk.x+=dx/d*sp;walk.y+=dy/d*sp}}
 if(($('#ov').classList.contains('show')&&!zoomK)||G.over)return;
 const u=y.p.eng+y.p.shd+y.p.wpn+y.p.sns;
 if(y.docked)G.heat=Math.max(0,G.heat-10*dt);else{let hr=(u-5+(y.battle?1:0)+(y.mining?1:0))*(y.battle?2.5:1.5);if(hasMod('fins'))hr=hr>0?hr*.6:hr*2-1;G.heat=clamp(G.heat+hr*dt,0,100);if(G.heat>=100)trip()}
 if(resetting){resetting.t+=dt;const pb=$('#rprog');if(pb)pb.style.width=Math.min(100,resetting.t/1.2*100)+'%';
  if(resetting.t>=1.2){const k=resetting.k;resetting=null;
   if(G.ui.room!=='reactor'){}else if(G.heat>=90){sfx('klaxon');log(`The ${PN[k]} breaker won't hold — the core is too hot. Vent or cut power first.`)}
   else{const used=y.p.eng+y.p.shd+y.p.wpn+y.p.sns;G.brk[k]=true;y.p[k]=Math.min(G.brkPrev[k]||0,y.reactor-used);sfx('relay');log(`${PN[k]} breaker reset.`)}
   save();render()}}
 if(y.battle){if(roundLeft===null)roundLeft=45;roundLeft-=dt;if(roundLeft<=0){roundLeft=null;doCommit(true)}}else roundLeft=null;
 updHud()}
function doCommit(auto){if(G.over)return;const h0=you().hull;if(auto)log(`Round timer ran out — orders committed as they stood.`);advance();sfx('commit');if(you().hull<h0)sfx('hit');roundLeft=null;save();render()}

/* ---------- audio ---------- */
let AU=null,muted=false;
function audioInit(){if(AU||muted)return;try{const c=new (window.AudioContext||window.webkitAudioContext)();
 const g=c.createGain();g.gain.value=0;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=300;f.Q.value=4;
 const o1=c.createOscillator();o1.type='sawtooth';o1.frequency.value=46;const o2=c.createOscillator();o2.type='sine';o2.frequency.value=92.4;
 const o3=c.createOscillator();o3.type='triangle';o3.frequency.value=139;const g3=c.createGain();g3.gain.value=.3;o3.connect(g3);g3.connect(f);
 const lfo=c.createOscillator();lfo.frequency.value=.21;const lg=c.createGain();lg.gain.value=60;lfo.connect(lg);lg.connect(f.frequency);
 o1.connect(f);o2.connect(f);f.connect(g);g.connect(c.destination);[o1,o2,o3,lfo].forEach(o=>o.start());AU={c,g,f,o1,o2,o3};if(c.state==='suspended')c.resume()}catch(e){AU=null}}
function audioUpd(){if(!AU||muted)return;const y=you(),u=y.p.eng+y.p.shd+y.p.wpn+y.p.sns,t=AU.c.currentTime,base=42+u*1.3+G.heat*.13;
 AU.g.gain.setTargetAtTime(y.docked?.05:.07+u*.012,t,.4);AU.o1.frequency.setTargetAtTime(base,t,.6);AU.o2.frequency.setTargetAtTime(base*2.01,t,.6);AU.o3.frequency.setTargetAtTime(base*3.02,t,.6);
 AU.f.frequency.setTargetAtTime(200+G.heat*5+u*30,t,.4)}
function sfx(k){if(!AU||muted)return;const c=AU.c,n=c.currentTime;try{
 const tone=(f,dur,type,vol,f2,dl=0)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,n+dl);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+dl+dur);g.gain.setValueAtTime(vol,n+dl);g.gain.exponentialRampToValueAtTime(.0001,n+dl+dur);o.connect(g);g.connect(c.destination);o.start(n+dl);o.stop(n+dl+dur+.02)};
 const noise=(dur,vol,dl=0,hp=800)=>{const b=c.createBuffer(1,Math.ceil(c.sampleRate*dur),c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const g=c.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(c.destination);s.start(n+dl)};
 if(k==='step')noise(.04,.04,0,1800);
 if(k==='relay'){noise(.03,.35,0,2200);noise(.03,.25,.08,2600)}
 if(k==='klaxon')for(let i=0;i<3;i++){tone(620,.22,'square',.05,null,i*.5);tone(440,.22,'square',.05,null,i*.5+.25)}
 if(k==='ping'){tone(1500,1,'sine',.14,520);tone(1500,1,'sine',.05,520,.5)}
 if(k==='vent')noise(1.3,.3,0,250);
 if(k==='commit')tone(you().battle?180:440,.12,'square',.035);
 if(k==='squeak'){tone(1300,.12,'sine',.12,1900);tone(1900,.12,'sine',.08,1400,.11)}
 if(k==='squawk'){tone(520,.4,'sawtooth',.06,1300);tone(1300,.25,'square',.03,600,.3)}
 if(k==='purr')for(let i=0;i<9;i++)noise(.11,.14,i*.15,40);
 if(k==='bloop')tone(320,.16,'sine',.1,900);
 if(k==='bobble'){tone(240,.5,'triangle',.06,170);tone(300,.4,'triangle',.04,220,.08)}
 if(k==='tick'){noise(.012,.35,0,4000);noise(.012,.25,.45,4000)}
 if(k==='disco')[523,659,784,1046,784,659,523,784].forEach((f,i)=>tone(f,.11,'square',.03,null,i*.12));
 if(k==='gnome')tone(170,.3,'square',.035,130);
 if(k==='rock')tone(95,.08,'triangle',.09);
 if(k==='clunk'){noise(.07,.35,0,200);tone(110,.09,'triangle',.12,60)}
 if(k==='key'){noise(.025,.25,0,2500);tone(900,.03,'square',.02)}
 if(k==='switch'){noise(.02,.4,0,3000);noise(.02,.2,.04,1500)}
 if(k==='hit'){noise(.35,.5,0,80);tone(90,.4,'sawtooth',.08,40)}}catch(e){}}

/* ---------- interior drawing ---------- */
const GC={food:'#a6d36d',ore:'#c2a77c',mach:'#79d6e3',meds:'#ff8f8f'};
function drawShip(){const cv=$('#ship');if(!cv||!G)return;const W=cv.clientWidth||600,T=W/14,H=Math.round(T*8),dp=window.devicePixelRatio||1;
 if(cv.width!==Math.round(W*dp)||cv.height!==Math.round(H*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(H*dp);cv.style.height=H+'px'}
 const x=cv.getContext('2d');x.setTransform(dp,0,0,dp,0,0);const P=(a,b)=>[T*.5+a*T,T*.5+b*T],y=you(),tt=still?1.2:performance.now()/1000,u=y.p.eng+y.p.shd+y.p.wpn+y.p.sns;
 x.fillStyle='#07060d';x.fillRect(0,0,W,H);
 if(G.ui.view==='ext'){drawExterior(x,W,H,tt);return}
 for(const[a,b,c]of M.stars){x.fillStyle=`rgba(235,229,211,${.15+c*.45})`;x.fillRect((((a*W-tt*(y.docked?0:8)*c)%W)+W)%W,b*H,c>.85?2:1,1)}
 if(!y.docked&&y.p.eng>0){const[ex,ey]=P(-.5,3.5),r=T*(.8+y.p.eng*.35)*(1+.06*Math.sin(tt*20)),g=x.createRadialGradient(ex,ey,0,ex,ey,r);g.addColorStop(0,'rgba(140,220,255,.75)');g.addColorStop(.4,'rgba(255,140,60,.35)');g.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=g;x.fillRect(ex-r,ey-r,r*2,r*2)}
 const hull=[[-.5,1.6],[2.5,-.5],[7.5,-.5],[10,1.5],[13.9,3.5],[10,5.5],[10.4,7.5],[2.5,7.5],[-.5,5.4]];
 x.beginPath();hull.forEach(([a,b],i)=>{const[p,q]=P(a,b);i?x.lineTo(p,q):x.moveTo(p,q)});x.closePath();x.fillStyle='#110e1a';x.fill();x.strokeStyle='#3d3459';x.lineWidth=2;x.stroke();
 for(let ty=0;ty<GH;ty++)for(let tx=0;tx<GW;tx++){const r=roomAt(tx,ty);if(!r)continue;const[p,q]=P(tx,ty);x.fillStyle=r==='corr'?'#1b1729':ROOMS[r].col;x.fillRect(p,q,T,T);x.strokeStyle='#ffffff0a';x.lineWidth=1;x.strokeRect(p+.5,q+.5,T-1,T-1)}
 // corridor floor lights
 for(let i=2;i<=9;i++){const[p,q]=P(i+.5,3.5);x.fillStyle=`rgba(121,214,227,${.12+.1*Math.sin(tt*2-i*.7)})`;x.fillRect(p-2,q-2,4,4)}
 // reactor core
 {const[cx,cy]=P(1,3.6),hz=1+u*.4+G.heat/40,pulse=.5+.5*Math.sin(tt*hz*2),col=G.heat>=80?'255,80,60':G.heat>=60?'255,150,60':'121,214,227',r=T*.5;
  const g=x.createRadialGradient(cx,cy,0,cx,cy,r*2.2);g.addColorStop(0,`rgba(${col},${.55+.3*pulse})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(cx-r*2.2,cy-r*2.2,r*4.4,r*4.4);
  x.strokeStyle=`rgb(${col})`;x.lineWidth=2;x.beginPath();x.arc(cx,cy,r*.6,0,7);x.stroke();x.beginPath();x.arc(cx,cy,r*.95,tt*hz,tt*hz+4);x.stroke();
  Object.keys(PN).forEach((k,i)=>{const[bx,by]=P(.12+i*.45,4.62);x.fillStyle=G.brk[k]?'#4f6':(Math.sin(tt*8)>0?'#ff5d5d':'#5a1d1d');x.fillRect(bx,by,T*.32,T*.22)})}
 // cargo crates
 {const crates=[];for(const g of Object.keys(GOODS))for(let i=0;i<(y.cargo[g]||0);i++)crates.push(g);
  for(let i=0;i<16;i++){const cx=3.12+(i%8)*.47,cy=.45+Math.floor(i/8)*.52,[p,q]=P(cx,cy),s=T*.4;
   if(crates[i]){x.fillStyle=GC[crates[i]];x.globalAlpha=.85;x.fillRect(p,q,s,s);x.globalAlpha=1;x.strokeStyle='#0008';x.strokeRect(p+.5,q+.5,s-1,s-1);x.beginPath();x.moveTo(p,q);x.lineTo(p+s,q+s);x.stroke()}
   else{x.strokeStyle='#ffffff12';x.strokeRect(p+.5,q+.5,s-1,s-1)}}}
 // bunk
 {const[p,q]=P(3.15,5.35);x.fillStyle='#2e2544';x.fillRect(p,q,T*1.7,T*.95);x.fillStyle='#4a3f66';x.fillRect(p+3,q+3,T*.45,T*.95-6);
  const[sp,sq]=P(5.05,4.1);x.fillStyle='#3d3459';x.fillRect(sp,sq,T*.85,T*.12);const[lp,lq]=P(5.55,6.4),lg=x.createRadialGradient(lp,lq,0,lp,lq,T*.7);lg.addColorStop(0,'rgba(255,200,120,.35)');lg.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=lg;x.fillRect(lp-T,lq-T,T*2,T*2)}
 // sensor scope
 {const[cx,cy]=P(8.5,5.65),r=T*.78,a=tt*1.6;x.strokeStyle='#79d6e3';x.lineWidth=1.5;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();x.globalAlpha=.4;x.beginPath();x.arc(cx,cy,r*.5,0,7);x.stroke();x.globalAlpha=1;
  if(!y.docked){x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);x.stroke();
   for(const c of G.contacts){const d=Math.min(1,dist(y,c)/90),an=Math.atan2(c.y-y.y,c.x-y.x),bx=cx+Math.cos(an)*d*r,by=cy+Math.sin(an)*d*r;const s=ship(c.id);x.fillStyle=c.lv===1?'#9a92ad':s&&s.fac==='pirate'?'#ff5d5d':'#79d6e3';x.fillRect(bx-2,by-2,4,4)}}}
 // bridge
 {const[p,q]=P(12.55,2.35);for(let i=0;i<3;i++){x.fillStyle=`rgba(121,214,227,${.35+.25*Math.sin(tt*3+i)})`;x.fillRect(p,q+i*T*.85,T*.28,T*.55)}
  const[cx,cy]=P(11.7,3.5);x.fillStyle='#3d3459';x.beginPath();x.arc(cx,cy,T*.3,0,7);x.fill();
  const[np,nq]=P(13.25,3.5);x.strokeStyle='#79d6e3';x.globalAlpha=.6;x.beginPath();x.moveTo(np-T*.3,nq-T*.55);x.lineTo(np+T*.35,nq);x.lineTo(np-T*.3,nq+T*.55);x.stroke();x.globalAlpha=1}
 if(G.home){for(const it of G.home.items){const k=IT(it.t).k,[p,q]=P(3.1+it.x*2.8,4.1+(k==='wall'||k==='ceil'?.1:it.y*2.7));x.fillStyle=IT(it.t).c;x.fillRect(p-3,q-3,6,6)}
  if(G.home.party){const[p,q]=P(3,4);x.fillStyle=`hsla(${(tt*120)%360},80%,60%,.22)`;x.fillRect(p,q,T*3,T*3)}}
 // walls
 x.strokeStyle='#6a5f94';x.lineWidth=3;x.lineCap='round';
 for(let ty=0;ty<GH;ty++)for(let tx=0;tx<GW;tx++){const r=roomAt(tx,ty);if(!r)continue;
  for(const[dx,dy,a1,b1,a2,b2]of[[1,0,1,0,1,1],[-1,0,0,0,0,1],[0,1,0,1,1,1],[0,-1,0,0,1,0]]){const nr=roomAt(tx+dx,ty+dy);if(nr===r)continue;if(nr&&isDoor(tx,ty,tx+dx,ty+dy))continue;
   const[p1,q1]=P(tx+a1,ty+b1),[p2,q2]=P(tx+a2,ty+b2);x.beginPath();x.moveTo(p1,q1);x.lineTo(p2,q2);x.stroke()}}
 for(const d of DOORS){const[[a,b],[c,e]]=d.split('|').map(s=>s.split(',').map(Number)),[p,q]=P((a+c)/2+.5,(b+e)/2+.5);x.fillStyle='#79d6e366';if(a===c)x.fillRect(p-T*.3,q-2,T*.6,4);else x.fillRect(p-2,q-T*.3,4,T*.6)}
 // labels + console marks
 x.font=`${Math.max(11,T*.24)}px "Share Tech Mono",monospace`;
 for(const k in ROOMS){const r=ROOMS[k],[p,q]=P(r.x,r.y);x.fillStyle=G.ui.room===k?'#ffd27a':'#9a92ad';x.fillText(r.n,p+5,q+T*.3);
  const[cp,cq]=P(r.c[0],r.c[1]);x.strokeStyle=G.ui.room===k?'#ffd27a88':'#ffffff22';x.lineWidth=1;x.strokeRect(cp+3,cq+3,T-6,T-6)}
 // lighting
 const tr=Object.values(G.brk).some(v=>!v);
 if(!y.docked&&u<=2){x.fillStyle='rgba(0,6,20,.42)';x.fillRect(0,0,W,H)}
 if(tr){x.fillStyle=`rgba(255,40,40,${.08+.07*Math.sin(tt*6)})`;x.fillRect(0,0,W,H)}
 if(y.battle&&!still){x.strokeStyle=`rgba(255,93,93,${.4+.3*Math.sin(tt*4)})`;x.lineWidth=3;x.strokeRect(2,2,W-4,H-4)}
 // pilot
 {const[p,q]=P(walk.x+.5,walk.y+.5),bob=walk.path.length?Math.sin(tt*14)*1.5:0;x.fillStyle='#ffd27a';x.beginPath();x.arc(p,q+bob,T*.2,0,7);x.fill();x.fillStyle='#14111e';x.beginPath();x.arc(p+T*.06,q+bob-T*.03,T*.09,0,7);x.fill()}
 x.fillStyle='#ebe5d3';x.font=`${Math.max(12,T*.26)}px "Share Tech Mono",monospace`;
 const st=y.docked?`DOCKED · ${LOC[y.docked].name}`:y.battle?'BATTLE STATIONS':u<=2?'RUNNING DARK':`IN FLIGHT · ${SYS[y.sys].name}`;x.fillText(st,T*.5,H-T*.15)}

/* ---------- room consoles ---------- */
function rRooms(){const el=$('#rooms');if(el)el.innerHTML=Object.entries(ROOMS).map(([k,r])=>`<button data-act="room" data-v="${k}" class="${G.ui.room===k?'on':''}">${walk.dest===k?'→ ':''}${r.n}</button>`).join('')}
function rHud(){const y=you(),S=$('#hud');if(!S)return;
 S.innerHTML=`<div><div>${y.battle?'In battle':'Order'}: <span class="gd">${esc(y.battle?'stance '+((G.border||{}).stance||'hold'):orderText())}</span></div>
 <div class="muted" style="font-size:13px;margin-top:4px">Reactor heat <span id="heatv"></span></div><div class="heat"><i id="heatb"></i></div>
 <div id="btimer" class="em" style="margin-top:4px"></div><div id="alert"></div></div>
 <div><button class="key big" data-act="commit">${G.over?'SEASON OVER':y.battle?'COMMIT ROUND ▸':'COMMIT ▸ TICK '+(G.tick+1)}</button></div>`;updHud()}
function updHud(){const y=you(),hb=$('#heatb');if(!hb)return;const col=G.heat>=80?'var(--red)':G.heat>=60?'var(--ember)':'var(--cyan)';hb.style.width=G.heat+'%';hb.style.background=col;
 const nd=$('#needle');if(nd)nd.style.transform=`rotate(${-90+G.heat*1.8}deg)`;const hn=$('#heatn');if(hn)hn.textContent=Math.round(G.heat);
 $('#heatv').textContent=`${Math.round(G.heat)}%${G.heat>=60?' · heat bloom +2 signature':''}`;
 const bt=y.battle&&roundLeft!==null?`Round auto-commits in ${Math.ceil(roundLeft)}s`:'';$('#btimer').textContent=bt;const bt2=$('#btimer2');if(bt2)bt2.textContent=bt?Math.ceil(roundLeft):'--';
 const tr=Object.keys(G.brk).filter(k=>!G.brk[k]);$('#alert').textContent=tr.length?`BREAKER TRIPPED: ${tr.map(k=>PN[k]).join(', ')} — reset it in the reactor room`:''}
function rConsole(){const k=G.ui.room,c=$('#console');if(!c)return;let h='';
 if(k==='bridge')h=`<section class="hw"><div class="plate">Bridge</div><div class="crt vs"><canvas id="bridgecv" style="display:block;width:100%;touch-action:none" aria-label="The bridge. Buttons on the left set power presets and the green one commits. The four sliders on the right set power. The side screens show comms and status, the round one is the radar."></canvas></div><p class="hwnote">Left buttons: DARK · QUIET · CRUISE / FIGHT · RUN · ENGAGE. Right sliders: engines · shields · weapons · sensors. Hover anything to see what it is.</p></section>
  <section class="hw"><div class="tabs" id="tabs"></div><div class="crt main" id="mainc"></div></section>
  <section class="hw" id="orders"></section><section class="hw" id="power"></section><section class="hw" id="comms"></section>`;
 else if(k==='sensor')h=`<section class="hw"><div class="plate">Sensor room</div><div class="crt vs"><canvas id="sensecv" style="display:block;width:100%;touch-action:none" aria-label="Sensor room. Three monitors show contacts, your locked target and your own emissions. The round radar sweeps live. The cyan button fires an active ping."></canvas></div><p class="hwnote">Click any monitor or the radar to look closer. The cyan button arms an active ping.</p></section><section class="hw" id="sens"></section>`;
 else if(k==='reactor')h=`<section class="hw"><div class="plate">Reactor room</div><div class="crt vs"><canvas id="reactcv" style="display:block;width:100%;touch-action:none" aria-label="Reactor room. Left wall: heat dial and four breaker switches. Right wall: the vent button under its safety cover. The core glows cyan, orange when hot, red when critical."></canvas></div><p class="hwnote">Breakers left to right: engines · shields · weapons · sensors. Click a tripped one to reset it. Press the red button once to arm it, then again to vent.</p></section><section class="hw" id="reactor"></section><section class="hw" id="power"></section>`;
 else if(k==='cargo')h=`<section class="hw"><div class="plate">Cargo bay</div><div class="crt vs"><canvas id="cargocv" style="display:block;width:100%;touch-action:none" aria-label="Cargo bay. Your cargo sits as crates in the racks. The terminal shows the manifest. The red T-handle releases the hold."></canvas></div><p class="hwnote">Click the racks or the terminal for the manifest. The red T-handle: click once to unlock, again to pull.</p></section><section class="hw" id="cargo"></section>`;
 else h=`<section class="hw" id="bunk"></section>`;
 c.innerHTML=h;{const cc=$('#cargocv');if(cc){cc.onpointerdown=cDown;cc.onpointermove=cMove;cc.onpointerleave=()=>{chov=null}}}{const sc=$('#sensecv');if(sc){sc.onpointerdown=sDown;sc.onpointermove=sMove;sc.onpointerleave=()=>{shov=null}}}{const rc=$('#reactcv');if(rc){rc.onpointerdown=rDown;rc.onpointermove=rMoveR;rc.onpointerleave=()=>{rhov=null}}}{const bc=$('#bridgecv');if(bc){bc.onpointerdown=bDown;bc.onpointermove=bMove;bc.onpointerup=bUp;bc.onpointerleave=()=>{bhov=null}}}rMain();rSensors();rPower();rOrders();rComms();rReactor();rCargo();rBunk();rPing();drawScope()}
function gauge(){let t='';for(let i=0;i<=10;i++){const th=Math.PI*(1-i/10),c=Math.cos(th),s=Math.sin(th);t+=`<line x1="${70+48*c}" y1="${74-48*s}" x2="${70+(i%5?44:40)*c}" y2="${74-(i%5?44:40)*s}" stroke="#2a2721" stroke-width="${i%5?1:2}"/>`}
 return`<svg viewBox="0 0 140 84" class="gauge" role="img" aria-label="Core heat gauge"><rect x="2" y="2" width="136" height="80" rx="8" fill="#ece4cc" stroke="#6e6754"/><path d="M14 74 A56 56 0 0 1 87.3 20.7" fill="none" stroke="#5c8a4a" stroke-width="6"/><path d="M87.3 20.7 A56 56 0 0 1 115.3 41.1" fill="none" stroke="#d98a2b" stroke-width="6"/><path d="M115.3 41.1 A56 56 0 0 1 126 74" fill="none" stroke="#c0392b" stroke-width="6"/>${t}<text x="70" y="58" text-anchor="middle" font-size="8" fill="#2a2721" font-family="Share Tech Mono">CORE HEAT</text><line id="needle" x1="70" y1="74" x2="70" y2="24" stroke="#151515" stroke-width="2.5" stroke-linecap="round" style="transform-origin:70px 74px;transform:rotate(${-90+G.heat*1.8}deg);transition:transform .25s"/><circle cx="70" cy="74" r="6" fill="#222"/></svg>`}
function rReactor(){const el=$('#reactor');if(!el)return;const y=you();
 el.innerHTML=`<div class="plate">Reactor control</div>
 <div class="rgrid"><div>${gauge()}<div class="lcds"><div><span class="lcd" id="heatn">${Math.round(G.heat)}</span><small>CORE %</small></div><div><span class="lcd">${G.heat>=60?'BLOOM':'OK'}</span><small>THERMAL</small></div></div></div>
 <div class="ventw"><button class="bigbtn red ${covers.vent?'':'covered'}" data-act="${covers.vent?'vent':'cover'}" data-v="vent" ${y.docked||y.vent?'disabled':''}>VENT</button><small class="hwl">${y.vent?'VENTED THIS TICK':covers.vent?'COVER UP · PRESS TO VENT':'LIFT COVER'}</small><small class="hwl">−60% HEAT · +5 SIG NEXT TICK</small></div></div>
 <div class="plate" style="margin-top:12px">Breakers</div>
 <div class="brk">${Object.keys(PN).map(k=>`<button data-act="reset" data-v="${k}" class="${G.brk[k]?'':'off'}" aria-label="${PN[k]} breaker${G.brk[k]?' closed':' tripped, reset'}"><span class="sw"></span><span class="dymo">${PN[k]}</span><small class="hwl ${G.brk[k]?'':'rd'}">${G.brk[k]?'CLOSED':resetting&&resetting.k===k?'RESETTING':'TRIPPED · RESET'}</small>${resetting&&resetting.k===k?'<span class="prog"><i id="rprog" style="width:0"></i></span>':''}</button>`).join('')}</div>
 <p class="hwnote">More than 5 points of power heats the core, and battle runs it hotter. At 100% the busiest system's breaker trips. A breaker won't hold above 90%.</p>`}
function rPing(){const el=$('#pingp');if(!el)return;const y=you();
 el.innerHTML=`<div class="plate">Sensor station</div><div class="rgrid"><div class="crt scope"><canvas id="scope"></canvas></div>
 <div class="ventw"><button class="bigbtn cyan ${G.ui.ping?'lit':''}" data-act="ping" ${y.docked?'disabled':''}>PING</button><small class="hwl">${G.ui.ping?'ARMED FOR NEXT TICK':'ACTIVE SWEEP'}</small><small class="hwl">SEES THROUGH ROCK · EVERYONE HEARS IT</small></div></div>`}
function drawScope(ts){const cv=$('#scope');if(!cv)return;const W=cv.clientWidth||200,dp=window.devicePixelRatio||1;if(cv.width!==Math.round(W*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(W*dp);cv.style.height=W+'px'}
 const x=cv.getContext('2d'),y=you(),r=W/2-8,c=W/2,a=(still?1.2:performance.now()/1000)*1.6;x.setTransform(dp,0,0,dp,0,0);x.fillStyle='#0a0804';x.fillRect(0,0,W,W);
 x.strokeStyle='#ffb34755';x.lineWidth=1;for(const f of[1,.66,.33]){x.beginPath();x.arc(c,c,r*f,0,7);x.stroke()}x.beginPath();x.moveTo(c-r,c);x.lineTo(c+r,c);x.moveTo(c,c-r);x.lineTo(c,c+r);x.stroke();
 if(y.docked){x.fillStyle='#ffb347';x.font='16px VT323';x.textAlign='center';x.fillText('MASKED',c,c+5);return}
 const g=x.createConicGradient?x.createConicGradient(a-.6,c,c):null;if(g){g.addColorStop(0,'rgba(255,179,71,0)');g.addColorStop(.1,'rgba(255,179,71,.35)');g.addColorStop(.1001,'rgba(255,179,71,0)');x.fillStyle=g;x.beginPath();x.arc(c,c,r,0,7);x.fill()}
 x.strokeStyle='#ffb347';x.lineWidth=1.5;x.beginPath();x.moveTo(c,c);x.lineTo(c+Math.cos(a)*r,c+Math.sin(a)*r);x.stroke();
 for(const ct of G.contacts){const d=Math.min(1,dist(y,ct)/90),an=Math.atan2(ct.y-y.y,ct.x-y.x),bx=c+Math.cos(an)*d*r,by=c+Math.sin(an)*d*r,s=ship(ct.id);const fade=.35+.65*((Math.sin(an-a+Math.PI)+1)/2);
  x.globalAlpha=fade;x.fillStyle=ct.lv===1?'#b88a4a':s&&s.fac==='pirate'?'#ff5d5d':'#ffb347';x.beginPath();x.arc(bx,by,ct.lv===1?3:4,0,7);x.fill();if(ct.lv===2&&s){x.font='13px VT323';x.fillText(s.name.toUpperCase(),bx+6,by-4)}x.globalAlpha=1}
 for(const l of SYS[y.sys].locs){const d=Math.min(1,dist(y,l)/90),an=Math.atan2(l.y-y.y,l.x-y.x);x.strokeStyle='#ffb34788';x.strokeRect(c+Math.cos(an)*d*r-3,c+Math.sin(an)*d*r-3,6,6)}}
let tHandle=false;
function rCargo(){const el=$('#cargo');if(!el)return;const y=you(),bo=G.border||{};
 const rows=Object.entries(y.cargo).map(([g,n])=>`<tr><td><span style="display:inline-block;width:10px;height:10px;background:${GC[g]};margin-right:6px"></span>${GOODS[g].n.toUpperCase()}</td><td>${n}T</td><td>${y.paid&&y.paid[g]?Math.round(y.paid[g]/n)+'CR/T':'—'}</td></tr>`).join('');
 const can=cargoN(y)&&(y.battle||!y.docked),armed=y.battle&&bo.jettison;
 el.innerHTML=`<div class="plate">Cargo manifest · ${cargoN(y)}/${y.cap}T</div><div class="crt"><table><thead><tr><th>GOOD</th><th>HELD</th><th>PAID</th></tr></thead><tbody>${rows||'<tr><td colspan="3">HOLD EMPTY.</td></tr>'}</tbody></table></div>
 <div class="plate" style="margin-top:12px">Emergency cargo release</div>
 <div class="rgrid"><div class="hazard"><button class="thandle ${tHandle?'twist':''} ${armed?'pulled':''}" data-act="thandle" ${can?'':'disabled'} aria-label="${tHandle?'Pull the release handle':'Twist the release handle to unlock'}"><span></span></button></div>
 <div><p class="hwnote" style="margin-top:0">${armed?'RELEASE ARMED — the hold goes out when this round resolves.':!can?(y.docked?'Doors sealed while docked.':'Hold empty.'):tHandle?'Unlocked. Click again to pull.':'Twist to unlock, then pull.'}</p><p class="hwnote">${y.battle?'Dumping the hold usually makes raiders break off to chase it.':'It floats as debris that you, or anyone, can scoop later.'} Trading is done at the terminal on the bridge.</p></div></div>`}
function rBunk(){const el=$('#bunk');if(!el)return;homeInit();const rum=G.feed.filter(f=>/^Rumour:/.test(f.text)).slice(0,5);
 const inv=G.home.inv.map((e,i)=>`<button class="key sm ${G.ui.place===i?'on':''}" data-act="hplace" data-v="${i}"><i class="led"></i>${esc(IT(e.t).n)}${e.label&&e.t==='plate'?' · '+esc(e.label):''}</button>`).join('');
 const sel=G.home.items.find(i=>i.id===G.ui.hsel);
 el.innerHTML=`<div class="plate">Your quarters</div><div class="crt vs"><canvas id="home" style="display:block;width:100%;touch-action:none;cursor:pointer" aria-label="Your bunk room. Click things to poke them, drag them to move them."></canvas></div>
 <div class="row" style="margin-top:10px;min-height:44px">${sel?`<span class="dymo">${esc(IT(sel.t).n)}${sel.label?' · '+esc(sel.label):''}</span><button class="key sm" data-act="hstore">PUT BACK IN CRATE</button>`:'<span class="hwnote" style="margin:0">Click things to poke them. Drag them to move them.</span>'}</div>
 <div class="plate" style="margin-top:10px">The crate · ${G.home.inv.length}</div><div class="row">${inv||'<span class="hwnote">Empty. Station trinket stalls sell more.</span>'}</div>
 <p class="hwnote">Pick something, then click in the room where it goes. Things settle onto the floor, bed, table or shelf; posters and plates go on the wall; lights and the disco ball hang from the ceiling.</p>
 <div class="paper" style="margin-top:12px"><h3>Logbook of the KITE</h3>${G.chron.length?G.chron.map(c=>`<p>${esc(c)}</p>`).join(''):'<p class="faint">Nothing worth writing down yet.</p>'}
 <h3>Overheard</h3>${rum.length?rum.map(f=>`<p>Tick ${f.t}: ${esc(f.text.replace(/^Rumour: /,''))}</p>`).join(''):'<p class="faint">Dock somewhere and listen at the bar.</p>'}</div>`;
 const cv=$('#home');cv.onpointerdown=homeDown;cv.onpointermove=homeMove;cv.onpointerup=homeUp;drawHome()}
/* ---------- exterior ---------- */
const HULLS={Stock:'#a2b9c1',Bone:'#c9c0a4',Slate:'#7d8794',Rust:'#a0563a',Teal:'#3f8f8f',Plum:'#6e4a78'},ACCS={Stock:'#46918f',Ember:'#ff8a3d',Cyan:'#79d6e3',Gold:'#ffd27a',Red:'#d9443a',White:'#f2efe6'};
const ext={yaw:-.7,pitch:.42,drag:null};
const hex2=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function mix(a,b,t){t=clamp(t,0,1);const A=hex2(a),B=hex2(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function faceN(p,c){const u=p[1].map((v,i)=>v-p[0][i]),w=p[2].map((v,i)=>v-p[1][i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l);
 const fc=[0,1,2].map(i=>p.reduce((a,q)=>a+q[i],0)/p.length);if((fc[0]-c[0])*n[0]+(fc[1]-c[1])*n[1]+(fc[2]-c[2])*n[2]<0)n=n.map(v=>-v);return n}
function box(f,x0,x1,z0,z1,h,col,tag,yb=0){const y0=yb-h/2,y1=yb+h/2,P=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],c=[(x0+x1)/2,yb,(z0+z1)/2];
 for(const q of[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]]){const p=q.map(j=>P[j]);f.push({p,n:faceN(p,c),col,tag})}}

