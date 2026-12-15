/* ---------- home / decorating ---------- */
const IT=t=>ITEMS[t]||{n:'(loading)',k:'small',p:0,c:'#888888'};
const ITEMS={duck:{n:'Rubber duck',k:'small',p:8,c:'#ffd43b',snd:'squeak'},mug:{n:'Mug of tea',k:'small',p:6,c:'#e8e1cc'},rug:{n:'Round rug',k:'flat',p:20,c:'#8b3a3a'},plant:{n:'Potted fern',k:'floor',p:20,c:'#5fa052'},
 lava:{n:'Lava lamp',k:'small',p:50,c:'#ff5a3a',tog:'lava'},poster:{n:'"Hang in there" poster',k:'wall',p:20,c:'#e9dcb4'},regs:{n:'Haldane regulations poster',k:'wall',p:25,c:'#e9e4d6'},cat:{n:'Station cat',k:'floor',p:70,c:'#8d8d9a',snd:'purr'},
 disco:{n:'Disco ball',k:'ceil',p:70,c:'#d8d8e8',tog:'party'},lights:{n:'String lights',k:'ceil',p:30,c:'#ffd27a'},gnome:{n:'Garden gnome',k:'floor',p:45,c:'#d9443a',snd:'gnome'},fish:{n:'Fishbowl',k:'small',p:60,c:'#79d6e3',snd:'bloop'},
 bobble:{n:'Warden bobblehead',k:'small',p:40,c:'#9cc7ff',snd:'bobble'},rock:{n:'Pet rock with googly eyes',k:'small',p:15,c:'#8a8478',snd:'rock'},pizza:{n:'Pizza box',k:'floor',p:12,c:'#b98a55'},clock:{n:'Wall clock',k:'wall',p:35,c:'#efe6cf',snd:'tick'},
 chicken:{n:'Rubber chicken',k:'wall',p:18,c:'#f2d64b',snd:'squawk'},lantern:{n:'Lamplighter lantern',k:'small',p:35,c:'#ffb347'},orejar:{n:'Jar of first ore',k:'small',p:0,c:'#c2a77c'},plate:{n:'Raider nameplate',k:'wall',p:0,c:'#9a9aa6'}};
const SHOP={hst:['bobble','regs','clock','fish'],hpl:['plant','gnome','pizza','cat'],vho:['rock','lava','chicken','lights'],clh:['lantern','lights','disco'],cas:['plant','cat','poster']};
const SURF=[{y:.9,a:0,b:1},{y:.665,a:.05,b:.36},{y:.625,a:.64,b:.86},{y:.385,a:.38,b:.62}];
function homeInit(){if(!G.home)G.home={v:3,items:[{id:'h0',t:'rug',x:.6,y:.84},{id:'h1',t:'plant',x:.6,y:.53}],inv:[{t:'duck'},{t:'mug'}],party:false,lava:true};if(!G.livery)G.livery={hull:HULLS.Stock,acc:ACCS.Stock};modInit();applyMods();if(!G.ui.view)G.ui.view='int'}
function keepsake(t,label,msg){G.home.inv.push({t,label});log(`Keepsake: ${msg} It's in the crate in your bunk room.`);chron(msg)}
function snapItem(k,x,y){if(cabOK)return cabSnap(k,x,y);x=clamp(x,.05,.95);if(k==='wall')return[x,clamp(y,.16,.72)];if(k==='ceil')return[x,.065];if(k==='flat')return[x,.935];
 const c=SURF.filter(s=>x>=s.a&&x<=s.b&&s.y>=y-.06).sort((a,b)=>a.y-b.y);return[x,(c[0]||SURF[0]).y]}
function itemCenter(it,W,H){const s=cabOK?cabScale(it,H):H/10,k=IT(it.t).k,X=it.x*W,Y=it.y*H;return k==='wall'?[X,Y]:k==='ceil'?[X,Y+s*1.1]:k==='flat'?[X,Y]:[X,Y-s*.5]}
let hdrag=null;
function homeXY(e){const r=e.currentTarget.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,r.width,r.height]}
function homeDown(e){const[nx,ny,W,H]=homeXY(e);audioInit();
 if(G.ui.place!=null){const ent=G.home.inv[G.ui.place];if(ent){const[x,y]=snapItem(ITEMS[ent.t].k,nx,ny);G.home.items.push({id:'h'+(G.nid++),t:ent.t,label:ent.label,x,y});G.home.inv.splice(G.ui.place,1);sfx('clunk')}G.ui.place=null;save();render();return}
 let best=null,bd=(cabOK?H/16:H/10)*1.1;for(const it of G.home.items){const[cx,cy]=itemCenter(it,W,H),d=Math.hypot(cx-nx*W,cy-ny*H);if(d<bd){bd=d;best=it}}
 if(best){hdrag={it:best,sx:nx,sy:ny,ox:best.x,oy:best.y,moved:false};try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}}else{G.ui.hsel=null;const h=cabOK&&HOT.find(q=>nx>=q.a&&nx<=q.b&&ny>=q.c&&ny<=q.d);if(h){sfx('switch');if(h.k==='crate')crateOverlay();else logOverlay();return}rBunk()}}
function homeHover(e){if(hdrag||!cabOK)return;const r=e.currentTarget.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width,ny=(e.clientY-r.top)/r.height,h=HOT.find(q=>nx>=q.a&&nx<=q.b&&ny>=q.c&&ny<=q.d);G.ui.hot=h?h.n:null}
function homeMove(e){homeHover(e);if(!hdrag)return;const[nx,ny]=homeXY(e);if(Math.hypot(nx-hdrag.sx,ny-hdrag.sy)>.012)hdrag.moved=true;if(hdrag.moved){hdrag.it.x=clamp(hdrag.ox+nx-hdrag.sx,.03,.97);hdrag.it.y=clamp(hdrag.oy+ny-hdrag.sy,.05,.95)}}
function homeUp(){if(!hdrag)return;const it=hdrag.it;if(hdrag.moved){[it.x,it.y]=snapItem(IT(it.t).k,it.x,it.y);sfx('clunk')}else poke(it);hdrag=null;G.ui.hsel=it.id;save();rBunk()}
function poke(it){const d=IT(it.t);it.poked=performance.now()/1000;if(d.tog==='party'){G.home.party=!G.home.party;sfx(G.home.party?'disco':'switch')}else if(d.tog==='lava'){G.home.lava=!G.home.lava;sfx('switch')}else if(d.snd)sfx(d.snd)}
function drawItem(x,it,W,H,tt,S){const s=S||H/10,X=it.x*W,Y=it.y*H,t=it.t,pk=tt-(it.poked||-99);const def=ITEMS[t];if(!def)return;if(def.img){if(def.img.complete&&def.img.naturalWidth){const k=def.k,hh=s*(k==='wall'?1.8:1.3),ww=hh*def.img.naturalWidth/def.img.naturalHeight,top=k==='wall'?Y-hh/2:k==='ceil'?Y:k==='flat'?Y-hh/2:Y-hh;x.imageSmoothingEnabled=false;x.drawImage(def.img,X-ww/2,top,ww,hh)}return}x.save();x.lineWidth=Math.max(1,s*.05);x.strokeStyle='#1a1410';
 const ell=(cx,cy,rx,ry,col)=>{x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill();x.stroke()};const rect=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);x.strokeRect(a,b,w,h)};
 const txt=(str,cx,cy,sz,col)=>{x.fillStyle=col;x.font=`${sz}px VT323,monospace`;x.textAlign='center';x.fillText(str,cx,cy);x.textAlign='start'};
 if(t==='duck'){const sq=pk<.3?1-pk*2:0;ell(X,Y-s*.3,s*.5*(1+sq*.15),s*.3*(1-sq*.2),'#ffd43b');ell(X+s*.28,Y-s*.72,s*.24,s*.24,'#ffd43b');x.fillStyle='#ff8a1a';x.beginPath();x.moveTo(X+s*.48,Y-s*.74);x.lineTo(X+s*.72,Y-s*.68);x.lineTo(X+s*.48,Y-s*.62);x.fill();x.fillStyle='#111';x.beginPath();x.arc(X+s*.33,Y-s*.78,s*.04,0,7);x.fill()}
 else if(t==='mug'){rect(X-s*.25,Y-s*.55,s*.5,s*.55,'#e8e1cc');x.beginPath();x.arc(X+s*.3,Y-s*.3,s*.14,-1.4,1.4);x.stroke();x.strokeStyle='#ffffff55';for(let i=0;i<2;i++){x.beginPath();for(let k=0;k<8;k++){const yy=Y-s*.6-k*s*.08;x.lineTo(X-s*.08+i*s*.16+Math.sin(tt*2+k*.8+i)*s*.06,yy)}x.stroke()}}
 else if(t==='rug'){ell(X,Y,s*1.6,s*.17,'#8b3a3a');x.strokeStyle='#d9a441';x.beginPath();x.ellipse(X,Y,s*1.15,s*.11,0,0,7);x.stroke()}
 else if(t==='plant'){x.fillStyle='#c0643a';x.beginPath();x.moveTo(X-s*.35,Y-s*.7);x.lineTo(X+s*.35,Y-s*.7);x.lineTo(X+s*.25,Y);x.lineTo(X-s*.25,Y);x.closePath();x.fill();x.stroke();x.strokeStyle='#5fa052';x.lineWidth=s*.09;
  for(let i=0;i<7;i++){const an=-2.6+i*.37+Math.sin(tt*.8+i)*.04;x.beginPath();x.moveTo(X,Y-s*.7);x.quadraticCurveTo(X+Math.cos(an)*s*.6,Y-s*.7+Math.sin(an)*s*1.1,X+Math.cos(an)*s*1.1,Y-s*.7+Math.sin(an)*s*.6);x.stroke()}}
 else if(t==='lava'){const on=G.home.lava;if(on){const g=x.createRadialGradient(X,Y-s*1.1,0,X,Y-s*1.1,s*1.6);g.addColorStop(0,'rgba(255,90,60,.35)');g.addColorStop(1,'rgba(255,90,60,0)');x.fillStyle=g;x.fillRect(X-s*1.6,Y-s*2.7,s*3.2,s*3.2)}
  rect(X-s*.3,Y-s*.4,s*.6,s*.4,'#333');x.fillStyle=on?'#ff7a3a':'#3a2a2a';x.beginPath();x.moveTo(X-s*.2,Y-s*.4);x.lineTo(X-s*.28,Y-s*1.4);x.quadraticCurveTo(X,Y-s*1.9,X+s*.28,Y-s*1.4);x.lineTo(X+s*.2,Y-s*.4);x.closePath();x.fill();x.stroke();
  if(on){x.fillStyle='#ffd24a';for(let i=0;i<3;i++){const by=Y-s*.6-((tt*.25+i*.33)%1)*s*.9;x.beginPath();x.arc(X+Math.sin(tt+i*2)*s*.06,by,s*(.08+.03*Math.sin(tt*1.3+i)),0,7);x.fill()}}rect(X-s*.12,Y-s*1.72,s*.24,s*.14,'#333')}
 else if(t==='poster'){rect(X-s*.7,Y-s*.95,s*1.4,s*1.9,'#e9dcb4');x.beginPath();x.moveTo(X-s*.5,Y-s*.55);x.lineTo(X+s*.5,Y-s*.6);x.stroke();x.beginPath();x.arc(X,Y-s*.25,s*.18,0,7);x.stroke();x.beginPath();x.moveTo(X-s*.08,Y-s*.4);x.lineTo(X-s*.12,Y-s*.58);x.moveTo(X+s*.08,Y-s*.4);x.lineTo(X+s*.12,Y-s*.58);x.stroke();txt('HANG IN',X,Y+s*.3,s*.36,'#3a2a14');txt('THERE',X,Y+s*.62,s*.36,'#3a2a14')}
 else if(t==='regs'){rect(X-s*.75,Y-s*1,s*1.5,s*2,'#e9e4d6');x.fillStyle='#2a4a7a';x.fillRect(X-s*.75,Y-s,s*1.5,s*.4);txt('HALDANE REG 7.3',X,Y-s*.7,s*.26,'#fff');txt('NO SINGING',X,Y-s*.2,s*.32,'#1a1410');txt('IN CORRIDORS',X,Y+s*.1,s*.32,'#1a1410');for(let i=0;i<3;i++){x.fillStyle='#bbb';x.fillRect(X-s*.55,Y+s*(.35+i*.18),s*1.1,s*.06)}}
 else if(t==='cat'){const br=1+.05*Math.sin(tt*2.2);ell(X,Y-s*.3,s*.72,s*.32*br,'#8d8d9a');ell(X+s*.58,Y-s*.5,s*.28,s*.26,'#8d8d9a');x.fillStyle='#8d8d9a';for(const o of[-.15,.15]){x.beginPath();x.moveTo(X+s*(.58+o-.1),Y-s*.68);x.lineTo(X+s*(.58+o),Y-s*.9);x.lineTo(X+s*(.58+o+.1),Y-s*.68);x.fill();x.stroke()}
  x.beginPath();x.arc(X+s*.5,Y-s*.52,s*.05,0,3.14);x.arc(X+s*.68,Y-s*.52,s*.05,0,3.14);x.stroke();x.beginPath();x.moveTo(X-s*.7,Y-s*.25);x.quadraticCurveTo(X-s*1.1,Y-s*.1,X-s*.8,Y);x.stroke();
  if(pk<2.5){txt('prrr',X+s*.9,Y-s*1.1-pk*s*.3,s*.4,`rgba(255,240,220,${1-pk/2.5})`)}else{txt('z',X+s*.85,Y-s*.9-((tt*.6)%1)*s*.5,s*.35,'#ffffff88')}}
 else if(t==='disco'){x.strokeStyle='#aaa';x.beginPath();x.moveTo(X,cabOK?Y-s*.3:0);x.lineTo(X,Y+s*.55);x.stroke();const cy=Y+s*1,r=s*.45;ell(X,cy,r,r,'#c9c9d6');x.save();x.beginPath();x.arc(X,cy,r,0,7);x.clip();
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const sh=(i+j+Math.floor(tt*(G.home.party?8:1)))%3;x.fillStyle=sh===0?'#ffffff':sh===1?'#9a9ab0':'#6a6a80';x.fillRect(X+i*r*.3-r*.13,cy+j*r*.3-r*.13,r*.26,r*.26)}x.restore()}
 else if(t==='lights'){const w=s*1.6;x.strokeStyle='#333';x.beginPath();for(let k=0;k<=20;k++){const px=X-w+k/20*2*w,py=Y+Math.sin(k/20*Math.PI)*s*.5;k?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();
  for(let k=1;k<10;k++){const px=X-w+k/10*2*w,py=Y+Math.sin(k/10*Math.PI)*s*.5+s*.1,on=Math.sin(tt*3+k*1.7)>-.3,col=['#ff5d5d','#ffd27a','#79d6e3','#a6d36d'][k%4];x.fillStyle=on?col:'#444';if(on){x.shadowColor=col;x.shadowBlur=8}x.beginPath();x.arc(px,py,s*.09,0,7);x.fill();x.shadowBlur=0}}
 else if(t==='gnome'){x.fillStyle='#3d6fb8';x.beginPath();x.moveTo(X-s*.35,Y);x.lineTo(X,Y-s*.7);x.lineTo(X+s*.35,Y);x.closePath();x.fill();x.stroke();x.fillStyle='#f4f0e2';x.beginPath();x.moveTo(X-s*.2,Y-s*.6);x.lineTo(X,Y-s*.15);x.lineTo(X+s*.2,Y-s*.6);x.fill();
  ell(X,Y-s*.72,s*.16,s*.13,'#f2b8a0');x.fillStyle='#d9443a';x.beginPath();x.moveTo(X-s*.22,Y-s*.78);x.lineTo(X+(pk<1?Math.sin(pk*30)*s*.1:0),Y-s*1.4);x.lineTo(X+s*.22,Y-s*.78);x.closePath();x.fill();x.stroke()}
 else if(t==='fish'){const cy=Y-s*.45;x.fillStyle='rgba(121,214,227,.25)';x.beginPath();x.arc(X,cy,s*.45,0,7);x.fill();x.strokeStyle='#cfefff';x.stroke();x.strokeStyle='#79d6e3';x.beginPath();x.moveTo(X-s*.4,cy-s*.15);x.lineTo(X+s*.4,cy-s*.15);x.stroke();
  const fx=X+Math.sin(tt*.9)*s*.22,dir=Math.cos(tt*.9)>0?1:-1;x.fillStyle='#ff8a3d';x.beginPath();x.ellipse(fx,cy+s*.08,s*.12,s*.07,0,0,7);x.fill();x.beginPath();x.moveTo(fx-dir*s*.1,cy+s*.08);x.lineTo(fx-dir*s*.2,cy);x.lineTo(fx-dir*s*.2,cy+s*.16);x.fill();
  if(pk<1){x.strokeStyle='#cfefff';x.beginPath();x.arc(fx+dir*s*.1,cy-s*.05-pk*s*.35,s*.05,0,7);x.stroke()}}
 else if(t==='bobble'){const w=pk<3?Math.sin(pk*14)*(1-pk/3)*.5:Math.sin(tt*1.5)*.04;rect(X-s*.25,Y-s*.15,s*.5,s*.15,'#333');rect(X-s*.14,Y-s*.55,s*.28,s*.4,'#2a4a7a');x.save();x.translate(X,Y-s*.55);x.rotate(w);ell(0,-s*.3,s*.3,s*.3,'#f2c8a8');rect(-s*.32,-s*.62,s*.64,s*.16,'#2a4a7a');x.fillStyle='#111';x.fillRect(-s*.12,-s*.32,s*.05,s*.05);x.fillRect(s*.07,-s*.32,s*.05,s*.05);x.restore()}
 else if(t==='rock'){ell(X,Y-s*.22,s*.42,s*.24,'#8a8478');for(const o of[-.12,.14]){ell(X+s*o,Y-s*.34,s*.1,s*.1,'#fff');x.fillStyle='#111';const j=pk<1?Math.sin(pk*40)*s*.03:Math.sin(tt*.7+o*10)*s*.02;x.beginPath();x.arc(X+s*o+j,Y-s*.32+Math.abs(j),s*.045,0,7);x.fill()}}
 else if(t==='pizza'){rect(X-s*.7,Y-s*.18,s*1.4,s*.18,'#b98a55');x.save();x.translate(X-s*.7,Y-s*.18);x.rotate(-.35);rect(0,-s*.06,s*1.4,s*.08,'#c99a65');x.restore();x.fillStyle='#f0c060';x.beginPath();x.moveTo(X+s*.1,Y-s*.2);x.lineTo(X+s*.6,Y-s*.24);x.lineTo(X+s*.42,Y-s*.42);x.fill();txt('PIZZA',X,Y-s*.03,s*.18,'#5a3a1a')}
 else if(t==='clock'){ell(X,Y,s*.45,s*.45,'#efe6cf');for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.moveTo(X+Math.cos(a)*s*.36,Y+Math.sin(a)*s*.36);x.lineTo(X+Math.cos(a)*s*.4,Y+Math.sin(a)*s*.4);x.stroke()}
  const ha=(G.tick%12)/12*6.283-1.57,ma=(tt%60)/60*6.283-1.57;x.lineWidth=s*.06;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(ha)*s*.2,Y+Math.sin(ha)*s*.2);x.stroke();x.lineWidth=s*.03;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(ma)*s*.32,Y+Math.sin(ma)*s*.32);x.stroke()}
 else if(t==='chicken'){x.save();x.translate(X,Y-s*.6);x.rotate(pk<1.5?Math.sin(pk*12)*(1-pk/1.5)*.6:Math.sin(tt*.8)*.05);x.strokeStyle='#666';x.beginPath();x.moveTo(0,0);x.lineTo(0,s*.15);x.stroke();x.strokeStyle='#1a1410';
  ell(0,s*.75,s*.2,s*.55,'#f2d64b');ell(0,s*.15,s*.14,s*.14,'#f2d64b');x.fillStyle='#d9443a';x.beginPath();x.arc(0,s*.02,s*.07,0,7);x.fill();x.fillStyle='#ff8a1a';x.fillRect(-s*.12,s*1.28,s*.08,s*.15);x.fillRect(s*.04,s*1.28,s*.08,s*.15);x.restore()}
 else if(t==='lantern'){const fl=.85+.15*Math.sin(tt*9)*Math.sin(tt*5.3),g=x.createRadialGradient(X,Y-s*.5,0,X,Y-s*.5,s*1.4*fl);g.addColorStop(0,'rgba(255,190,90,.45)');g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.fillRect(X-s*1.5,Y-s*2,s*3,s*3);
  rect(X-s*.25,Y-s*.85,s*.5,s*.85,'rgba(255,200,120,.25)');x.fillStyle='#ffd27a';x.beginPath();x.ellipse(X,Y-s*.4,s*.06,s*.16*fl,0,0,7);x.fill();rect(X-s*.3,Y-s*.95,s*.6,s*.12,'#8a6a2a');x.beginPath();x.arc(X,Y-s*1.02,s*.12,3.14,6.28);x.stroke()}
 else if(t==='orejar'){x.fillStyle='rgba(200,230,240,.25)';x.fillRect(X-s*.28,Y-s*.75,s*.56,s*.75);x.strokeRect(X-s*.28,Y-s*.75,s*.56,s*.75);rect(X-s*.3,Y-s*.85,s*.6,s*.12,'#6e6754');for(let i=0;i<6;i++){x.fillStyle=['#c2a77c','#8a7a5a','#a99060'][i%3];x.beginPath();x.arc(X-s*.15+(i%3)*s*.15,Y-s*.12-Math.floor(i/3)*s*.15,s*.08,0,7);x.fill()}rect(X-s*.24,Y-s*.5,s*.48,s*.16,'#efe6cf')}
 else if(t==='plate'){rect(X-s*.85,Y-s*.25,s*1.7,s*.5,'#9a9aa6');x.fillStyle='#555';for(const o of[-.75,.75])x.fillRect(X+s*o-2,Y-2,4,4);txt((it.label||'RAIDER').toUpperCase(),X,Y+s*.12,s*.34,'#1a1410')}
 if(G.ui.hsel===it.id){const[cx,cy]=itemCenter(it,W,H);x.strokeStyle='#ffd27a';x.setLineDash([4,4]);x.strokeRect(cx-s*.9,cy-s*.9,s*1.8,s*1.8);x.setLineDash([])}
 x.restore()}
function drawHome(){const cv=$('#home');if(!cv)return;const W=cv.clientWidth||600,H=Math.round(cabOK?W:W*.6),dp=window.devicePixelRatio||1;
 if(cv.width!==Math.round(W*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(H*dp);cv.style.height=H+'px'}
 const x=cv.getContext('2d'),tt=still?1.2:performance.now()/1000,s=H/10;x.setTransform(dp,0,0,dp,0,0);if(cv.height!==Math.round(H*dp)){cv.height=Math.round(H*dp);cv.style.height=H+'px'}if(cabOK){drawCabin(x,W,H,tt);return}
 const wg=x.createLinearGradient(0,0,0,H);wg.addColorStop(0,'#2c2642');wg.addColorStop(1,'#1d1830');x.fillStyle=wg;x.fillRect(0,0,W,H);
 x.strokeStyle='#ffffff10';for(let i=1;i<6;i++){x.beginPath();x.moveTo(W*i/6,H*.06);x.lineTo(W*i/6,H*.9);x.stroke()}x.fillStyle='#ffffff18';for(let i=0;i<=6;i++)for(const yy of[.1,.86]){x.beginPath();x.arc(W*i/6+6,H*yy,2,0,7);x.fill()}
 x.fillStyle='#15121f';x.fillRect(0,0,W,H*.06);x.fillStyle='#3d3459';x.fillRect(0,H*.035,W,H*.015);
 // porthole
 {const cx=W*.76,cy=H*.3,r=H*.12;x.fillStyle='#05040a';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();for(const[a,b,c]of M.stars.slice(0,40)){x.fillStyle=`rgba(235,229,211,${.3+c*.6})`;x.fillRect(cx-r+((a*2*r+tt*6*c)%(2*r)),cy-r+b*2*r,1.5,1.5)}
  const Lt=light()/100,g=x.createRadialGradient(cx+r*.5,cy-r*.4,0,cx+r*.5,cy-r*.4,r*Lt);g.addColorStop(0,'rgba(255,150,70,.8)');g.addColorStop(1,'rgba(255,150,70,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r);x.restore();
  x.strokeStyle='#6a5f94';x.lineWidth=H*.025;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();x.lineWidth=1}
 // floor
 x.fillStyle='#14111c';x.fillRect(0,H*.9,W,H*.1);x.strokeStyle='#2b2540';for(let i=0;i<W;i+=10){x.beginPath();x.moveTo(i,H*.9);x.lineTo(i+6,H);x.stroke()}
 // bed
 x.fillStyle='#3d3459';x.fillRect(W*.04,H*.665,W*.33,H*.09);x.fillRect(W*.05,H*.755,W*.02,H*.145);x.fillRect(W*.34,H*.755,W*.02,H*.145);
 x.fillStyle='#e6e0cf';x.fillRect(W*.045,H*.62,W*.32,H*.05);x.fillStyle='#f4f0e2';x.beginPath();x.ellipse(W*.09,H*.61,W*.04,H*.03,0,0,7);x.fill();x.fillStyle='#7a2f3a';x.fillRect(W*.15,H*.615,W*.22,H*.06);x.fillStyle='#a8434f';for(let i=0;i<4;i++)x.fillRect(W*(.16+i*.055),H*.615,W*.02,H*.06);
 // wall lamp
 {const g=x.createRadialGradient(W*.2,H*.3,0,W*.2,H*.3,H*.5);g.addColorStop(0,'rgba(255,200,120,.22)');g.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=g;x.fillRect(0,0,W*.5,H*.9);x.fillStyle='#ffd27a';x.beginPath();x.arc(W*.2,H*.28,H*.025,0,7);x.fill();x.fillStyle='#3d3459';x.fillRect(W*.185,H*.24,W*.03,H*.025)}
 // shelf + table
 x.fillStyle='#6e5a3a';x.fillRect(W*.38,H*.385,W*.24,H*.02);x.fillStyle='#3d3459';x.fillRect(W*.41,H*.405,W*.01,H*.05);x.fillRect(W*.58,H*.405,W*.01,H*.05);
 x.fillStyle='#5a5a66';x.fillRect(W*.64,H*.625,W*.22,H*.025);x.strokeStyle='#5a5a66';x.lineWidth=3;x.beginPath();x.moveTo(W*.84,H*.65);x.lineTo(W*.86,H*.8);x.stroke();x.lineWidth=1;
 // items
 const order=it=>({wall:0,ceil:1,flat:2}[IT(it.t).k]??3);for(const it of G.home.items.slice().sort((a,b)=>order(a)-order(b)||a.y-b.y))drawItem(x,it,W,H,tt);
 if(G.home.party){for(let i=0;i<6;i++){const px=W*(.5+.45*Math.sin(tt*.9+i*1.3)),py=H*(.5+.35*Math.cos(tt*1.1+i*2)),g=x.createRadialGradient(px,py,0,px,py,H*.12);g.addColorStop(0,`hsla(${(i*60+tt*90)%360},90%,65%,.35)`);g.addColorStop(1,'hsla(0,0%,0%,0)');x.fillStyle=g;x.fillRect(px-H*.12,py-H*.12,H*.24,H*.24)}}
 if(G.ui.place!=null){x.fillStyle='rgba(255,210,122,.08)';x.fillRect(0,0,W,H);x.fillStyle='#ffd27a';x.font='16px VT323';x.fillText('Click where it goes',10,H-8)}}

