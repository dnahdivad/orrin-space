/* ---------- art assets ---------- */
const SPR={"Tern":[[0,0,78,63],[80,0,76,69],[158,0,64,56]],"Mule":[[224,0,82,71],[308,0,76,63],[386,0,88,73],[476,0,92,91],[570,0,136,94]],"Shrike":[[708,0,58,65],[768,0,58,70],[828,0,74,73],[904,0,162,92],[1068,0,110,101]],"Warden":[[1180,0,102,77],[1284,0,66,68],[1352,0,80,67],[1434,0,98,90],[1534,0,116,104]]};
const SHEET=new Image();let sheetOK=false;SHEET.onload=()=>{sheetOK=true;if(G)render()};SHEET.src='assets/ships.png';
const CAB=new Image();let cabOK=false;CAB.onload=()=>{cabOK=true;if(G){homeInit();if(G.home.v!==3){for(const it of G.home.items)[it.x,it.y]=cabSnap(IT(it.t).k,it.x,it.y);G.home.v=3;save()}render()}};CAB.src='assets/cabin2.jpg';
function sprRect(cls,id){const L=SPR[cls];if(!L)return null;let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))>>>0;return L[id==='you'?0:h%L.length]}
function drawSprite(x,cls,id,cx,cy,size,ang){const r=sprRect(cls,id);if(!sheetOK||!r)return false;const k=size/Math.max(r[2],r[3]);x.save();x.translate(cx,cy);x.rotate((ang??-Math.PI/2)+Math.PI/2);x.imageSmoothingEnabled=false;x.drawImage(SHEET,r[0],r[1],r[2],r[3],-r[2]*k/2,-r[3]*k/2,r[2]*k,r[3]*k);x.restore();return true}
function sprCss(cls,id,size){const r=sprRect(cls,id);if(!r)return'';const k=size/Math.max(r[2],r[3]);return`<i class="spr" style="width:${(r[2]*k).toFixed(1)}px;height:${(r[3]*k).toFixed(1)}px;background-position:-${(r[0]*k).toFixed(1)}px 0;background-size:${(1652*k).toFixed(1)}px ${(104*k).toFixed(1)}px"></i>`}
const CSURF=[{n:'shelf',a:.44,b:.63,f:x=>.532},{n:'desk',a:.71,b:.86,f:x=>.608},{n:'bed',a:.12,b:.37,f:x=>.612+(.376-x)*1.15},{n:'top',a:.12,b:.37,f:x=>.388-(.376-x)*.25}];
function cabSnap(k,x,y){if(k==='wall'){x=clamp(x,.27,.76);y=clamp(y,.27,.66);const dx=x-.5,dy=y-.405,d=Math.hypot(dx,dy);if(d<.09){const f=.09/(d||1);x=.5+(d?dx:.09)*f*(d?1:1);y=.405+(d?dy:0)*f}return[x,y]}
 if(k==='ceil')return[clamp(x,.3,.7),.235];if(k==='flat')return[clamp(x,.45,.8),clamp(y,.78,.92)];
 if(x>=.4&&x<=.88&&y>=.7)return[x,clamp(y,.72,.95)];
 const c=CSURF.filter(s=>x>=s.a-.015&&x<=s.b+.015&&s.f(clamp(x,s.a,s.b))>=y-.08).sort((p,q)=>p.f(clamp(x,p.a,p.b))-q.f(clamp(x,q.a,q.b)))[0];if(c){const cx=clamp(x,c.a,c.b);return[cx,c.f(cx)]}return[clamp(x,.42,.85),clamp(Math.max(y,.72),.72,.95)]}
function cabScale(it,H){const k=IT(it.t).k,b=H/16;if(k==='wall')return b*.8;if(k==='ceil')return b*.9;if(it.y<.45)return b*.7;return b*clamp(.75+(it.y-.6)*1.6,.65,1.3)}
const HOT=[{k:'crate',n:'Locker · your crate',a:.635,b:.758,c:.315,d:.71},{k:'log',n:'Wall screen · logbook',a:.79,b:.88,c:.365,d:.495}];
let ibuf=null;
function drawCabin(x,W,H,tt){const y=you(),u=y.p.eng+y.p.shd+y.p.wpn+y.p.sns,dark=!y.docked&&u<=2,trip=Object.values(G.brk).some(v=>!v);
 x.imageSmoothingEnabled=false;x.drawImage(CAB,0,0,W,H);
 const stars=(cx,cy,r,rect)=>{x.save();x.beginPath();rect?x.rect(cx,cy,r[0],r[1]):x.arc(cx,cy,r,0,7);x.clip();for(const[a,b,c]of M.stars.slice(0,60)){if(c<.45)continue;const tw=.4+.6*Math.abs(Math.sin(tt*1.7+a*50)),w=rect?r[0]:2*r,h=rect?r[1]:2*r,ox=rect?cx:cx-r,oy=rect?cy:cy-r;x.fillStyle=`rgba(225,235,255,${tw*.85})`;x.fillRect(Math.floor(ox+(((a*w)+tt*(y.docked?0:4)*c)%w)),Math.floor(oy+b*h),2,2)}x.restore()};
 stars(W*.5,H*.405,H*.066);
 // pixel item layer
 const bw=Math.round(W/3),bh=Math.round(H/3);if(!ibuf)ibuf=document.createElement('canvas');if(ibuf.width!==bw||ibuf.height!==bh){ibuf.width=bw;ibuf.height=bh}
 const b=ibuf.getContext('2d');b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,bw,bh);
 const order=it=>({wall:0,ceil:1,flat:2}[IT(it.t).k]??3);for(const it of G.home.items.slice().sort((p,q)=>order(p)-order(q)||p.y-q.y))drawItem(b,it,bw,bh,tt,cabScale(it,bh));
 b.globalCompositeOperation='source-atop';b.fillStyle='rgba(40,60,95,.14)';b.fillRect(0,0,bw,bh);b.globalCompositeOperation='source-over';
 x.imageSmoothingEnabled=false;x.drawImage(ibuf,0,0,W,H);
 // lighting
 x.save();x.globalCompositeOperation='lighter';
 if(!dark){const fl=trip||G.heat>85?(Math.sin(tt*31)>.3?1:.25):1;for(const[lx,ly]of[[.18,.18],[.33,.15],[.67,.15],[.82,.18]]){const g=x.createRadialGradient(W*lx,H*ly,0,W*lx,H*ly,H*.16);g.addColorStop(0,`rgba(190,215,255,${.22*fl})`);g.addColorStop(1,'rgba(190,215,255,0)');x.fillStyle=g;x.fillRect(W*lx-H*.16,H*ly-H*.16,H*.32,H*.32)}}
 for(const it of G.home.items){if(it.t==='lava'&&G.home.lava||it.t==='lantern'){const s=cabScale(it,H),g=x.createRadialGradient(it.x*W,it.y*H-s,0,it.x*W,it.y*H-s,s*3);g.addColorStop(0,it.t==='lava'?'rgba(255,90,50,.28)':'rgba(255,180,90,.3)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(it.x*W-s*3,it.y*H-s*4,s*6,s*6)}}
 if(G.home.party)for(let i=0;i<7;i++){const px=W*(.5+.3*Math.sin(tt*.9+i*1.3)),py=H*(.55+.3*Math.cos(tt*1.1+i*2)),g=x.createRadialGradient(px,py,0,px,py,H*.09);g.addColorStop(0,`hsla(${(i*51+tt*90)%360},95%,60%,.5)`);g.addColorStop(1,'hsla(0,0%,0%,0)');x.fillStyle=g;x.fillRect(px-H*.09,py-H*.09,H*.18,H*.18)}
 x.restore();
 x.save();x.beginPath();x.rect(W*.803,H*.388,W*.063,H*.093);x.clip();x.fillStyle='#0b1418';x.fillRect(W*.803,H*.388,W*.063,H*.093);x.fillStyle=G.heat>=80||trip?'#ff6b5b':'#8fd8ff';x.font=`${Math.max(9,H*.017)}px VT323,monospace`;
 [`HEAT ${Math.round(G.heat)}`,`HULL ${Math.max(0,y.hull)}`,`TICK ${G.tick}`,trip?(Math.sin(tt*6)>0?'BREAKER!':''):y.battle?'ALERT':'LOG ▸'].forEach((l,i)=>x.fillText(l,W*.808,H*(.41+i*.02)));x.restore();
 if(dark){x.fillStyle='rgba(0,6,22,.5)';x.fillRect(0,0,W,H)}
 if(trip||y.battle){x.fillStyle=`rgba(255,30,30,${.07+.07*Math.sin(tt*5)})`;x.fillRect(0,0,W,H)}
 if(G.ui.place!=null){x.fillStyle='rgba(255,210,122,.07)';x.fillRect(0,0,W,H);x.fillStyle='#ffd27a';x.font='18px VT323';x.fillText('Click where it goes',10,H-10)}
 if(G.ui.hot){const h=HOT.find(q=>q.n===G.ui.hot);if(h){x.strokeStyle='#ffd27a';x.setLineDash([5,4]);x.strokeRect(W*h.a,H*h.c,W*(h.b-h.a),H*(h.d-h.c));x.setLineDash([]);x.fillStyle='#ffd27a';x.font='18px VT323';x.fillText(h.n.toUpperCase(),W*h.a,H*h.c-6)}}}
function crateOverlay(){overlay(`<h2>Your crate</h2>${G.home.inv.length?`<div class="row">${G.home.inv.map((e,i)=>`<button class="key sm" data-act="hplace2" data-v="${i}">${esc(IT(e.t).n)}${e.label&&e.t==='plate'?' · '+esc(e.label):''}</button>`).join('')}</div><p class="muted">Pick something, then click in the cabin where it goes.</p>`:'<p class="muted">Empty. Station trinket stalls sell more.</p>'}<button data-act="close">Close</button>`)}
function logOverlay(){const rum=G.feed.filter(f=>/^Rumour:/.test(f.text)).slice(0,5);overlay(`<div class="paper"><h3>Logbook of the KITE</h3>${G.chron.length?G.chron.map(c=>`<p>${esc(c)}</p>`).join(''):'<p class="faint">Nothing worth writing down yet.</p>'}<h3>Overheard</h3>${rum.length?rum.map(f=>`<p>Tick ${f.t}: ${esc(f.text.replace(/^Rumour: /,''))}</p>`).join(''):'<p class="faint">Dock somewhere and listen at the bar.</p>'}</div><button data-act="close" style="margin-top:10px">Close</button>`)}

/* ---------- painted bridge ---------- */
const BRG=new Image();let brgOK=false,brgMask=null;
const BSCR=[{k:'win',n:'Viewport',r:[282,280,745,492]},{k:'main',n:'Main screen · nav and terminal',r:[405,495,618,600]},{k:'lt',n:'Comms screen',r:[108,268,202,432]},{k:'lb',n:'Status screen',r:[108,460,202,612]},{k:'rad',n:'Radar · go to sensor room',r:[836,340,920,522]}];
const BBTN=[{k:'dark',n:'DARK preset',c:[270,537]},{k:'quiet',n:'QUIET preset',c:[315,537]},{k:'cruise',n:'CRUISE preset',c:[362,537]},{k:'fight',n:'FIGHT preset',c:[262,578]},{k:'run',n:'RUN preset',c:[307,578]},{k:'engage',n:'ENGAGE · commit',c:[354,578]}];
const BSL=[{k:'eng',x:654},{k:'shd',x:690},{k:'wpn',x:728},{k:'sns',x:764}];
BRG.onload=()=>{brgOK=true;try{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.drawImage(BRG,0,0,512,512);const d=x.getImageData(0,0,512,512),p=d.data;
 for(let yy=0;yy<512;yy++)for(let xx=0;xx<512;xx++){const i=(yy*512+xx)*4,X=xx*2,Y=yy*2,inS=BSCR.some(s=>X>=s.r[0]&&X<=s.r[2]&&Y>=s.r[1]&&Y<=s.r[3]),l=.3*p[i]+.59*p[i+1]+.11*p[i+2];p[i]=p[i+1]=p[i+2]=255;p[i+3]=inS&&l<58?255:0}
 x.putImageData(d,0,0);brgMask=c}catch(e){brgMask=null}if(G)render()};BRG.src='assets/bridge.jpg';
let bov=null,bwin=null,bhov=null,bdrag=null;
function presetOn(k){const p=you().p,q=PRE[k];return q&&p.eng===q.eng&&p.shd===q.shd&&p.wpn===q.wpn&&p.sns===q.sns}
function drawBridge(x,W,H,tt){const y=you();x.imageSmoothingEnabled=false;x.drawImage(BRG,0,0,W,H);
 if(!bov){bov=document.createElement('canvas');bov.width=bov.height=512;bwin=document.createElement('canvas');bwin.width=232;bwin.height=106}
 const o=bov.getContext('2d');o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-over';o.clearRect(0,0,512,512);o.imageSmoothingEnabled=false;
 drawView(tt*1000,bwin);o.drawImage(bwin,141,140,232,106);
 const S=subject();o.fillStyle='#8fd8ff';o.font='8px VT323,monospace';o.fillText(S.label.toUpperCase().slice(0,36),156,152);
 // main screen: order + mini nav
 {const a=202,b=247,w=107,h=53;o.fillStyle='#120c04';o.fillRect(a,b,w,h);o.fillStyle='#ffb347';o.font='8px VT323,monospace';o.fillText((y.battle?'BATTLE · '+RN[(G.battles.find(q=>q.id===y.battle)||{}).range||'L']:'> '+orderText()).toUpperCase().slice(0,26),a+3,b+8);
  const P=(px,py)=>[a+4+px/100*(w-8),b+12+py/100*(h-15)];for(const l of SYS[y.sys].locs){const[p,q]=P(l.x,l.y);o.fillStyle=l.type==='jump'?'#8fd8ff':'#ffb347';o.fillRect(p-1,q-1,3,3)}
  for(const c of G.contacts){const s=ship(c.id),[p,q]=P(c.x,c.y);o.fillStyle=c.lv===1?'#b88a4a':s&&s.fac==='pirate'?'#ff5d5d':'#ffe08a';o.fillRect(p-1,q-1,2,2)}
  if(!y.docked){const[p,q]=P(y.x,y.y);o.fillStyle=Math.sin(tt*6)>0?'#ffffff':'#ffb347';o.fillRect(p-1,q-1,3,3)}else{o.fillText('DOCKED',a+3,b+20)}}
 // comms screen
 {const a=54,b=134,w=47;o.fillStyle='#04100a';o.fillRect(a,b,w,82);o.fillStyle='#9dff9f';o.font='7px VT323,monospace';o.fillText('COMMS',a+2,b+7);
  const f=G.feed[0];if(f){const words=f.text.toUpperCase().split(' ');let line='',ly=b+15;for(const wd of words){if((line+wd).length>10){o.fillText(line,a+2,ly);ly+=7;line='';if(ly>b+78)break}line+=wd+' '}if(ly<=b+78)o.fillText(line,a+2,ly)}}
 // status screen
 {const a=54,b=230;o.fillStyle='#0a0c16';o.fillRect(a,b,48,76);o.font='7px VT323,monospace';const tr=Object.values(G.brk).some(v=>!v);
  [['CR',G.credits],['HULL',Math.max(0,y.hull)+'/'+y.maxHull],['HEAT',Math.round(G.heat)+'%'],['HOLD',cargoN(y)+'/'+y.cap],['TICK',G.tick],['LIGHT',Math.round(light())+'%']].forEach(([k,v],i)=>{o.fillStyle=k==='HEAT'&&G.heat>=80||k==='HULL'&&y.hull<5?'#ff6b5b':'#8fd8ff';o.fillText(k,a+2,b+8+i*9);o.fillText(String(v),a+24,b+8+i*9)});
  if(tr&&Math.sin(tt*6)>0){o.fillStyle='#ff6b5b';o.fillText('BREAKER!',a+2,b+66)}}
 // radar
 {const cx=439,cy=215,rx=21,ry=45,an=tt*1.6;o.fillStyle='#0a0804';o.beginPath();o.ellipse(cx,cy,rx,ry,0,0,7);o.fill();o.strokeStyle='#ffb34766';o.lineWidth=1;o.beginPath();o.ellipse(cx,cy,rx*.6,ry*.6,0,0,7);o.stroke();
  o.strokeStyle='#ffb347';o.beginPath();o.moveTo(cx,cy);o.lineTo(cx+Math.cos(an)*rx,cy+Math.sin(an)*ry);o.stroke();
  if(!y.docked)for(const c of G.contacts){const d=Math.min(1,dist(y,c)/90),a2=Math.atan2(c.y-y.y,c.x-y.x),s=ship(c.id);o.fillStyle=s&&s.fac==='pirate'?'#ff5d5d':'#ffb347';o.fillRect(Math.round(cx+Math.cos(a2)*d*rx)-1,Math.round(cy+Math.sin(a2)*d*ry)-1,2,2)}}
 if(brgMask){o.globalCompositeOperation='destination-in';o.drawImage(brgMask,0,0);o.globalCompositeOperation='source-over'}
 // buttons
 for(const bt of BBTN){const on=bt.k==='engage'?Math.sin(tt*4)>-.2:presetOn(bt.k),cx=bt.c[0]/2,cy=bt.c[1]/2;if(!on)continue;o.fillStyle=bt.k==='engage'?'rgba(120,255,150,.55)':'rgba(255,179,71,.6)';o.fillRect(Math.round(cx-6),Math.round(cy-5),12,9);o.fillStyle='rgba(255,255,255,.5)';o.fillRect(Math.round(cx-5),Math.round(cy-5),10,1)}
 // sliders
 for(const sl of BSL){const v=y.p[sl.k],X=sl.x/2,top=262,bot=298;o.fillStyle='rgb(125,152,164)';o.fillRect(X-7,258,14,45);o.fillStyle='rgb(20,25,42)';o.fillRect(X-1,top,3,bot-top);
  for(let i=0;i<=6;i++){o.fillStyle='rgba(20,25,42,.5)';o.fillRect(X-5,Math.round(bot-i/6*(bot-top)),3,1)}
  const hy=Math.round(bot-v/6*(bot-top));o.fillStyle=G.brk[sl.k]?'#ff9e4a':'#777';o.fillRect(X-5,hy-2,11,5);o.fillStyle=G.brk[sl.k]?'#ffd2a0':'#999';o.fillRect(X-5,hy-2,11,1);if(!G.brk[sl.k]&&Math.sin(tt*6)>0){o.fillStyle='#ff3b30';o.fillRect(X-1,top-4,3,3)}}
 x.drawImage(bov,0,0,W,H);
 // ambient
 if(Object.values(G.brk).some(v=>!v)||y.battle){x.fillStyle=`rgba(255,30,30,${.06+.06*Math.sin(tt*5)})`;x.fillRect(0,0,W,H)}
 if(!y.docked&&y.p.eng+y.p.shd+y.p.wpn+y.p.sns<=2){x.fillStyle='rgba(0,6,22,.42)';x.fillRect(0,0,W,H)}
 if(bhov){x.font='18px VT323,monospace';const w=x.measureText(bhov.n).width+12;x.fillStyle='rgba(10,8,4,.85)';x.fillRect(bhov.x+12,bhov.y-26,w,22);x.fillStyle='#ffd27a';x.fillText(bhov.n,bhov.x+18,bhov.y-10)}}
function bridgeHit(X,Y){for(const sl of BSL)if(Math.abs(X-sl.x)<17&&Y>510&&Y<610)return{t:'sl',k:sl.k,n:PN[sl.k]+' · drag'};for(const bt of BBTN)if(Math.abs(X-bt.c[0])<19&&Math.abs(Y-bt.c[1])<16)return{t:'bt',k:bt.k,n:bt.n};
 for(const s of BSCR)if(X>=s.r[0]&&X<=s.r[2]&&Y>=s.r[1]&&Y<=s.r[3])return{t:'scr',k:s.k,n:s.n};return null}
function bxy(e){const r=e.currentTarget.getBoundingClientRect();return[(e.clientX-r.left)/r.width*1024,(e.clientY-r.top)/r.height*1024,e.clientX-r.left,e.clientY-r.top]}
function bslide(k,Y){setPow(k,Math.round(clamp((596-Y)/68,0,1)*6))}
function bDown(e){audioInit();const[X,Y]=bxy(e),h=bridgeHit(X,Y);if(!h)return;
 if(h.t==='sl'){bdrag=h.k;try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}bslide(h.k,Y);return}
 if(h.t==='bt'){sfx('key');if(h.k==='engage'){doCommit();return}const y=you();y.p={...PRE[h.k]};for(const k in G.brk)if(!G.brk[k]){G.brkPrev[k]=Math.max(G.brkPrev[k]||0,y.p[k]);y.p[k]=0}save();render();return}
 if(h.k==='main'){$('#mainc')&&$('#mainc').scrollIntoView({behavior:'smooth',block:'center'})}else if(h.k==='lt'){$('#comms')&&$('#comms').scrollIntoView({behavior:'smooth',block:'center'})}else if(h.k==='lb'){$('#power')&&$('#power').scrollIntoView({behavior:'smooth',block:'center'})}else if(h.k==='rad'){goRoom('sensor');rRooms()}}
function bMove(e){const[X,Y,px,py]=bxy(e);if(bdrag){bslide(bdrag,Y);return}const h=bridgeHit(X,Y);bhov=h?{n:h.n,x:px,y:py}:null;e.currentTarget.style.cursor=h?'pointer':'default'}
function bUp(){if(bdrag){bdrag=null;save();render()}}
function drawBridgeCv(){const cv=$('#bridgecv');if(!cv)return;const W=cv.clientWidth||600,dp=window.devicePixelRatio||1;if(cv.width!==Math.round(W*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(W*dp);cv.style.height=W+'px'}
 const x=cv.getContext('2d');x.setTransform(dp,0,0,dp,0,0);if(!brgOK){x.fillStyle='#07060d';x.fillRect(0,0,W,W);return}drawBridge(x,W,W,still?1.2:performance.now()/1000)}

/* ---------- painted reactor room ---------- */
const REA=new Image();let reaOK=false,reaMask=null,ventT=-99;
REA.onload=()=>{reaOK=true;try{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.drawImage(REA,0,0,512,512);const d=x.getImageData(0,0,512,512),p=d.data;
 for(let yy=0;yy<512;yy++)for(let xx=0;xx<512;xx++){const i=(yy*512+xx)*4,X=xx*2,Y=yy*2,inR=X>=430&&X<=600&&Y>=320&&Y<=740,on=inR&&p[i+1]>150&&p[i+2]>150&&p[i+1]-p[i]>12;p[i]=p[i+1]=p[i+2]=255;p[i+3]=on?255:0}
 x.putImageData(d,0,0);reaMask=c}catch(e){reaMask=null}if(G)render()};REA.src='assets/reactor.jpg';
let rbuf=null,rglow=null,rhov=null;
const RSW=Object.keys(PN).map((k,i)=>({k,cx:25+i*8.5}));
function drawReactorScene(x,W,H,tt){const y=you(),h=G.heat;x.imageSmoothingEnabled=false;x.drawImage(REA,0,0,W,H);
 // core colour
 if(reaMask){if(!rglow){rglow=document.createElement('canvas');rglow.width=rglow.height=512}const g=rglow.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,512,512);
  const col=h>=80?[255,70,50]:h>=60?[255,150,60]:[120,240,255],amt=h>=60?clamp((h-50)/40,.35,.9):0;g.fillStyle=`rgb(${col})`;g.fillRect(0,0,512,512);g.globalCompositeOperation='destination-in';g.drawImage(reaMask,0,0);
  if(amt){x.globalAlpha=amt*(h>=85?(.75+.25*Math.sin(tt*14)):1);x.drawImage(rglow,0,0,W,H);x.globalAlpha=1}
  x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.12+.1*Math.sin(tt*(2+h/25));x.drawImage(rglow,0,0,W,H);x.restore()}
 if(!rbuf){rbuf=document.createElement('canvas');rbuf.width=rbuf.height=256}const o=rbuf.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,256,256);o.imageSmoothingEnabled=false;
 const R=(a,b,w,hh,c)=>{o.fillStyle=c;o.fillRect(a,b,w,hh)};
 // dial
 {const cx=40,cy=86;o.fillStyle='#d7e4e4';o.beginPath();o.ellipse(cx,cy,8,12,0,0,7);o.fill();
  for(let i=0;i<=10;i++){const a=-2.36+i/10*4.71,col=i>=8?'#c0392b':i>=6?'#d98a2b':'#3f7a4a';o.fillStyle=col;o.fillRect(Math.round(cx+Math.sin(a)*6.5),Math.round(cy-Math.cos(a)*10),1,1)}
  const a=-2.36+h/100*4.71;o.strokeStyle='#1a2228';o.lineWidth=1;o.beginPath();o.moveTo(cx+.5,cy+.5);o.lineTo(cx+.5+Math.sin(a)*6,cy+.5-Math.cos(a)*9);o.stroke();R(cx-1,cy-1,2,2,'#1a2228')}
 // breaker panel (4 switches)
 {R(19,107,40,48,'#1a2228');R(20,108,38,46,'rgb(118,148,159)');R(20,108,38,1,'#a8c4cc');
  for(const s of RSW){const on=G.brk[s.k],cx=Math.round(s.cx);R(cx-2,111,5,3,'#1a2228');R(cx-1,112,3,1,on?'#7be07b':(Math.sin(tt*8)>0?'#ff5d5d':'#5a1d1d'));
   R(cx-2,119,5,28,'#1a2228');R(cx-1,120,3,26,'#2a363d');if(on){R(cx-2,120,5,9,'#1a2228');R(cx-1,121,3,7,'#c9d6da')}else{R(cx-2,137,5,9,'#1a2228');R(cx-1,138,3,7,'#e06a5a')}}
  if(resetting){const k=Object.keys(PN).indexOf(resetting.k),cx=Math.round(RSW[k].cx);R(cx-3,149,Math.round(7*Math.min(1,resetting.t/1.2)),2,'#ffd27a')}}
 // vent button: glows when armed (cover is painted open)
 if(covers.vent&&!y.vent){const on=Math.sin(tt*8)>-.3;if(on){o.fillStyle='rgba(255,210,122,.5)';o.beginPath();o.ellipse(212.5,131,12,14,0,0,7);o.fill();o.strokeStyle='#ffd27a';o.lineWidth=1;o.beginPath();o.ellipse(212.5,131,13,15,0,0,7);o.stroke()}}
 // steam
 const vt=tt-ventT;if(vt<2.2){for(let i=0;i<40;i++){const sx=75+(i*37%110),life=(vt*1.3+i*.03)%1.3,sy=200-life*90;o.fillStyle=`rgba(230,240,245,${Math.max(0,.6-life*.45)})`;o.fillRect(Math.round(sx+Math.sin(i+tt*3)*3),Math.round(sy),2+(i%3),2+(i%2))}}
 x.drawImage(rbuf,0,0,W,H);
 const trip=Object.values(G.brk).some(v=>!v);if(trip||y.battle){x.fillStyle=`rgba(255,30,30,${.07+.07*Math.sin(tt*5)})`;x.fillRect(0,0,W,H)}
 if(!y.docked&&y.p.eng+y.p.shd+y.p.wpn+y.p.sns<=2){x.fillStyle='rgba(0,6,22,.42)';x.fillRect(0,0,W,H)}
 if(rhov){x.font='18px VT323,monospace';const w=x.measureText(rhov.n).width+12;x.fillStyle='rgba(10,8,4,.85)';x.fillRect(rhov.x+12,rhov.y-26,w,22);x.fillStyle='#ffd27a';x.fillText(rhov.n,rhov.x+18,rhov.y-10)}}
function reactorHit(X,Y){for(const s of RSW)if(Math.abs(X-s.cx*4)<16&&Y>430&&Y<615)return{t:'sw',k:s.k,n:`${PN[s.k]} breaker · ${G.brk[s.k]?'closed':'TRIPPED — click to reset'}`};
 if(X>790&&X<915&&Y>470&&Y<600)return{t:'vent',n:you().vent?'Vented this tick':covers.vent?'ARMED — press again to VENT':'Vent · press once to arm, again to fire'};
 if(Math.hypot((X-160)/40,(Y-345)/56)<1)return{t:'dial',n:`Core heat ${Math.round(G.heat)}%`};
 if(X>420&&X<605&&Y>250&&Y<770)return{t:'core',n:`Reactor core · ${Math.round(G.heat)}% · ${G.heat>=80?'critical':G.heat>=60?'hot — hull glows on scopes':'stable'}`};return null}
function rDown(e){audioInit();const[X,Y]=bxy(e),h=reactorHit(X,Y);if(!h)return;const y=you();
 if(h.t==='sw'){if(!G.brk[h.k]&&!resetting){resetting={k:h.k,t:0};sfx('relay')}else sfx('switch')}
 else if(h.t==='vent'){if(!covers.vent){cover('vent')}else if(!y.docked&&!y.vent){covers.vent=false;G.heat=Math.max(0,G.heat-60);y.vent=true;ventT=performance.now()/1000;sfx('vent');log(`Coolant vented. The plume will show on every scope in the system next tick.`)}}
 save();render()}
function rMoveR(e){const[X,Y,px,py]=bxy(e),h=reactorHit(X,Y);rhov=h?{n:h.n,x:px,y:py}:null;e.currentTarget.style.cursor=h&&h.t!=='dial'&&h.t!=='core'?'pointer':'default'}
function drawReactorCv(){const cv=$('#reactcv');if(!cv)return;const W=cv.clientWidth||600,dp=window.devicePixelRatio||1;if(cv.width!==Math.round(W*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(W*dp);cv.style.height=W+'px'}
 const x=cv.getContext('2d');x.setTransform(dp,0,0,dp,0,0);if(!reaOK){x.fillStyle='#07060d';x.fillRect(0,0,W,W);return}drawReactorScene(x,W,W,still?1.2:performance.now()/1000)}

/* ---------- painted sensor room ---------- */
const SEN=new Image();let senOK=false,senMask=null,pingT=-99;
const SSCR=[[287,333,418,438],[440,333,588,440],[608,333,740,438],[444,505,580,640]];
SEN.onload=()=>{senOK=true;try{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.drawImage(SEN,0,0,512,512);const d=x.getImageData(0,0,512,512),p=d.data;
 for(let yy=0;yy<512;yy++)for(let xx=0;xx<512;xx++){const i=(yy*512+xx)*4,X=xx*2,Y=yy*2,inS=SSCR.some(r=>X>=r[0]&&X<=r[2]&&Y>=r[1]&&Y<=r[3]),l=.3*p[i]+.59*p[i+1]+.11*p[i+2];p[i]=p[i+1]=p[i+2]=255;p[i+3]=inS&&l<50?255:0}
 x.putImageData(d,0,0);senMask=c}catch(e){senMask=null}if(G)render()};SEN.src='assets/sensor.jpg';
let sbuf=null,shov=null;
function senContacts(){const y=you();return y.docked?[]:G.contacts.slice().sort((a,b)=>dist(y,a)-dist(y,b)).slice(0,5)}
function drawSensorScene(x,W,H,tt){const y=you();x.imageSmoothingEnabled=false;x.drawImage(SEN,0,0,W,H);
 if(!sbuf){sbuf=document.createElement('canvas');sbuf.width=sbuf.height=512}const o=sbuf.getContext('2d');o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-over';o.clearRect(0,0,512,512);o.imageSmoothingEnabled=false;
 const A='#ffb347',T=(s,a,b,c)=>{o.fillStyle=c||A;o.fillText(s,a,b)};o.font='8px VT323,monospace';
 // contacts monitor
 {const a=145,b=168;o.fillStyle='#120c04';o.fillRect(143,166,67,54);T('CONTACTS',a,b+6,'#ffd28a');const cs=senContacts();
  if(y.docked)T('MASKED',a,b+16);else if(!cs.length)T('NONE',a,b+16,'#b88a4a');
  cs.forEach((c,i)=>{const s=ship(c.id);if(!s)return;const sel=G.ui.sel&&G.ui.sel.v===c.id,col=c.lv===1?'#b88a4a':s.fac==='pirate'?'#ff6b5b':A;if(sel){o.fillStyle='#3a2410';o.fillRect(144,b+9+i*9,65,8)}
   T((c.lv===2?s.name:'UNKNOWN').toUpperCase().slice(0,10),a,b+15+i*9,col);T(String(Math.round(dist(y,c))),a+52,b+15+i*9,col)})}
 // lock monitor
 {const a=222,b=168;o.fillStyle='#120c04';o.fillRect(220,166,75,55);T('LOCK',a,b+6,'#ffd28a');const S=G.ui.sel,c=S&&G.contacts.find(q=>q.id===S.v),s=c&&ship(c.id);
  if(!s)T('NO TARGET',a,b+18,'#b88a4a');else{if(c.lv===2)drawSprite(o,s.cls,s.id,a+14,b+26,22,-Math.PI/2+Math.sin(tt)*.2);else T('?',a+11,b+30);
   T(c.lv===2?s.name.toUpperCase().slice(0,12):'UNKNOWN',a+30,b+18,s.fac==='pirate'&&c.lv===2?'#ff6b5b':A);T(c.lv===2?s.cls.toUpperCase():'FAINT',a+30,b+27);T('RNG '+Math.round(dist(y,c)),a+30,b+36);T('SIG '+(c.lv===2?c.sig:'?'),a+30,b+45)}}
 // status monitor
 {const a=306,b=168;o.fillStyle='#120c04';o.fillRect(304,166,67,54);T('SENSORS',a,b+6,'#ffd28a');T('OWN SIG '+sigNext(),a,b+16);T('SNS PWR '+y.p.sns,a,b+25);T(G.ui.ping?'PING ARMED':'PING READY',a,b+34,G.ui.ping?'#8fd8ff':A);
  const reach=Math.max(0,Math.round((30+y.p.sns*8+(G.ui.ping?24:0)+3*7-45)/0.6));T('QUIET@'+reach,a,b+43,'#b88a4a')}
 // radar
 {const cx=256,cy=286,r=33,an=tt*1.6;o.fillStyle='#0a0804';o.beginPath();o.arc(cx,cy,r,0,7);o.fill();o.strokeStyle='#ffb34755';o.lineWidth=1;for(const f of[1,.66,.33]){o.beginPath();o.arc(cx,cy,r*f,0,7);o.stroke()}
  if(y.docked){T('MASKED',cx-12,cy+3)}else{o.strokeStyle=A;o.beginPath();o.moveTo(cx,cy);o.lineTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r);o.stroke();
   const pt=tt-pingT;if(pt<1.5){o.strokeStyle=`rgba(143,216,255,${1-pt/1.5})`;o.beginPath();o.arc(cx,cy,r*pt/1.5,0,7);o.stroke()}
   for(const c of G.contacts){const d=Math.min(1,dist(y,c)/90),a2=Math.atan2(c.y-y.y,c.x-y.x),s=ship(c.id),fade=.35+.65*((Math.cos(a2-an)+1)/2);o.globalAlpha=fade;o.fillStyle=c.lv===1?'#b88a4a':s&&s.fac==='pirate'?'#ff5d5d':A;o.fillRect(Math.round(cx+Math.cos(a2)*d*r)-1,Math.round(cy+Math.sin(a2)*d*r)-1,3,3);o.globalAlpha=1;
    if(G.ui.sel&&G.ui.sel.v===c.id){o.strokeStyle='#fff';o.strokeRect(Math.round(cx+Math.cos(a2)*d*r)-3.5,Math.round(cy+Math.sin(a2)*d*r)-3.5,7,7)}}
   for(const l of SYS[y.sys].locs){const d=Math.min(1,dist(y,l)/90),a2=Math.atan2(l.y-y.y,l.x-y.x);o.fillStyle='#ffb34788';o.fillRect(Math.round(cx+Math.cos(a2)*d*r)-1,Math.round(cy+Math.sin(a2)*d*r)-1,2,2)}}}
 if(senMask){o.globalCompositeOperation='destination-in';o.drawImage(senMask,0,0);o.globalCompositeOperation='source-over'}
 // rack lights
 for(let i=0;i<26;i++){const lx=52+(i*13%70),ly=208+Math.floor(i/7)*16+(i%3);if(Math.sin(tt*(2+i%5)+i*1.7)>.3){o.fillStyle=['#7be07b','#ffd27a','#79d6e3','#ff7a6a'][i%4];o.fillRect(lx,ly,2,1)}}
 // ping button
 if(G.ui.ping||tt-pingT<.6){o.fillStyle=`rgba(160,240,255,${.35+.25*Math.sin(tt*6)})`;o.beginPath();o.ellipse(412,307,19,12,0,0,7);o.fill()}
 x.drawImage(sbuf,0,0,W,H);
 if(Object.values(G.brk).some(v=>!v)||y.battle){x.fillStyle=`rgba(255,30,30,${.06+.06*Math.sin(tt*5)})`;x.fillRect(0,0,W,H)}
 if(!G.brk.sns){x.fillStyle='rgba(0,4,12,.45)';x.fillRect(0,0,W,H)}
 if(shov){x.font='18px VT323,monospace';const w=x.measureText(shov.n).width+12;x.fillStyle='rgba(10,8,4,.85)';x.fillRect(shov.x+12,shov.y-26,w,22);x.fillStyle='#ffd27a';x.fillText(shov.n,shov.x+18,shov.y-10)}}
function sensorHit(X,Y){const y=you();
 if(X>=287&&X<=418&&Y>=333&&Y<=438){const i=Math.floor((Y-(336+18))/18),cs=senContacts();return{t:'i',n:'Contacts · click to look closer'}}
 if(X>=440&&X<=588&&Y>=333&&Y<=440)return{t:'i',n:'Locked target · click to look closer'};
 if(X>=608&&X<=740&&Y>=333&&Y<=438)return{t:'i',n:'Own emissions · click to look closer'};
 if(Math.hypot(X-512,Y-572)<70){if(y.docked)return{t:'i',n:'Radar · masked while docked'};let best=null,bd=14;const cx=512,cy=572,r=66;for(const c of G.contacts){const d=Math.min(1,dist(y,c)/90),a=Math.atan2(c.y-y.y,c.x-y.x),px=cx+Math.cos(a)*d*r,py=cy+Math.sin(a)*d*r,dd=Math.hypot(px-X,py-Y);if(dd<bd){bd=dd;best=c}}
  return{t:'i',n:'Radar · click to look closer'}}
 if(Math.hypot((X-825)/45,(Y-615)/32)<1)return{t:'ping',n:y.docked?'Ping · unavailable while docked':G.ui.ping?'Ping armed · click to disarm':'PING · see everything next tick, and be seen'};return null}
function sDown(e){audioInit();const[X,Y]=bxy(e),h=sensorHit(X,Y);if(!h)return;
 if(h.t==='c'||h.t==='i'){sfx('key');openZoom('sensor');return}else if(h.t==='ping'&&!you().docked){G.ui.ping=!G.ui.ping;if(G.ui.ping){pingT=performance.now()/1000;sfx('ping')}else sfx('switch')}else return;save();render()}
function sMove(e){const[X,Y,px,py]=bxy(e),h=sensorHit(X,Y);shov=h?{n:h.n,x:px,y:py}:null;e.currentTarget.style.cursor=h&&h.t!=='i'?'pointer':'default'}
function drawSensorCv(){const cv=$('#sensecv');if(!cv)return;const W=cv.clientWidth||600,dp=window.devicePixelRatio||1;if(cv.width!==Math.round(W*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(W*dp);cv.style.height=W+'px'}
 const x=cv.getContext('2d');x.setTransform(dp,0,0,dp,0,0);if(!senOK){x.fillStyle='#07060d';x.fillRect(0,0,W,W);return}drawSensorScene(x,W,W,still?1.2:performance.now()/1000)}

/* ---------- zoom views ---------- */
let zoomK=null;
function openZoom(k){zoomK=k;rZoom();$('#ov').classList.add('show')}
function rZoom(){if(!zoomK)return;const y=you(),b=$('#ovb');
 if(zoomK==='sensor'){const S=G.ui.sel,c=S&&G.contacts.find(q=>q.id===S.v),s=c&&ship(c.id);
  const list=y.docked?'<p>SENSORS MASKED WHILE DOCKED.</p>':G.contacts.length?G.contacts.slice().sort((p,q)=>dist(y,p)-dist(y,q)).map(ct=>{const t=ship(ct.id);if(!t)return'';const on=S&&S.v===ct.id;return`<div class="cl" style="grid-template-columns:46px minmax(0,1fr) auto"><div style="display:grid;place-items:center">${ct.lv===2?sprCss(t.cls,t.id,42):'<span style="font-size:30px">?</span>'}</div><div><span class="${ct.lv===1?'muted':t.fac==='pirate'?'rd':''}">${ct.lv===2?esc(t.name.toUpperCase()):'UNKNOWN · FAINT'}</span><br><small>RNG ${Math.round(dist(y,ct))} · SIG ${ct.lv===2?ct.sig:'?'}${ct.battle?' · <span class="rd">WEAPONS FIRE</span>':''}</small></div><div class="row"><button data-act="sel" data-k="ship" data-v="${ct.id}">${on?'LOCKED':'LOCK'}</button>${y.battle?'':`<button data-act="order" data-t="attack" data-v="${ct.id}">${t.battle?'JOIN':'ATTACK'}</button>`}</div></div>`}).join(''):'<p>NO CONTACTS.</p><p class="muted">THAT DOES NOT MEAN NOBODY IS THERE.</p>';
  b.innerHTML=`<div class="crt" style="font-size:22px"><div class="rgrid" style="align-items:start"><div><canvas id="scope" style="display:block;width:100%;border-radius:50%"></canvas></div>
   <div><h2>LOCK</h2>${s?`<div class="row">${c.lv===2?sprCss(s.cls,s.id,72):'<span style="font-size:40px">?</span>'}<div>${c.lv===2?esc(s.name.toUpperCase())+'<br><small>'+CLS[s.cls].d.toUpperCase()+'</small>':'UNKNOWN'}<br><small>RNG ${Math.round(dist(y,c))} · SIG ${c.lv===2?c.sig:'?'}</small></div></div>`:'<p class="muted">NO TARGET LOCKED.</p>'}
   <h2 style="margin-top:12px">OWN EMISSIONS</h2><p>SIGNATURE ${sigNext()} · SENSOR POWER ${y.p.sns}<br>${G.ui.ping?'<span class="cy">PING ARMED FOR NEXT TICK</span>':'PING READY'}</p></div></div>
   <h2 style="margin-top:12px">CONTACTS</h2>${list}</div><div class="row" style="margin-top:12px"><button class="key" data-act="ping" ${y.docked?'disabled':''}>${G.ui.ping?'DISARM PING':'ARM PING'}</button><button class="key" data-act="close">BACK TO THE ROOM</button></div>`}
 if(zoomK==='manifest'){const rows=Object.entries(y.cargo).map(([g,n])=>`<tr><td><span style="display:inline-block;width:12px;height:12px;background:${GC[g]};margin-right:8px"></span>${GOODS[g].n.toUpperCase()}</td><td>${n}T</td><td>${y.paid&&y.paid[g]?Math.round(y.paid[g]/n)+'CR/T':'—'}</td></tr>`).join('');
  const ms=G.missions.filter(m=>m.accepted).map(m=>`<p>CONTRACT: ${m.qty}T ${GOODS[m.good].n.toUpperCase()} → ${LOC[m.loc].name.toUpperCase()} BY T${m.due} (${m.done}/${m.qty})</p>`).join('');
  b.innerHTML=`<div class="crt" style="font-size:22px"><h2>CARGO MANIFEST · ${cargoN(y)}/${y.cap}T</h2><table><thead><tr><th>GOOD</th><th>HELD</th><th>PAID</th></tr></thead><tbody>${rows||'<tr><td colspan="3">HOLD EMPTY.</td></tr>'}</tbody></table>${ms?'<h2 style="margin-top:12px">CONTRACTS</h2>'+ms:''}</div><div class="row" style="margin-top:12px"><button class="key" data-act="close">BACK TO THE ROOM</button></div>`}}

/* ---------- painted cargo bay ---------- */
const CAR=new Image();let carOK=false,carMask=null,dumpAnim=null,chov=null,cbuf=null;
CAR.onload=()=>{carOK=true;try{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.drawImage(CAR,0,0,512,512);const d=x.getImageData(0,0,512,512),p=d.data;
 for(let yy=0;yy<512;yy++)for(let xx=0;xx<512;xx++){const i=(yy*512+xx)*4,X=xx*2,Y=yy*2,inS=X>=135&&X<=268&&Y>=528&&Y<=622,l=.3*p[i]+.59*p[i+1]+.11*p[i+2];p[i]=p[i+1]=p[i+2]=255;p[i+3]=inS&&l<45?255:0}
 x.putImageData(d,0,0);carMask=c}catch(e){carMask=null}if(G)render()};CAR.src='assets/cargo.jpg';
const BAYS=[];for(const yb of[480,605])for(const[a,b]of[[365,427],[442,505],[520,582],[597,660]])BAYS.push({a,b,yb});
function crateList(){const y=you(),l=[];for(const g of Object.keys(GOODS))for(let i=0;i<(y.cargo[g]||0);i++)l.push(g);return l}
function drawCrate(o,X,Y,g,a){const w=13,h=13,c=GC[g];o.globalAlpha=a??1;o.fillStyle='#141a22';o.fillRect(X-1,Y-h-1,w+2,h+2);o.fillStyle=c;o.fillRect(X,Y-h,w,h);o.fillStyle='rgba(255,255,255,.3)';o.fillRect(X,Y-h,w,2);o.fillStyle='rgba(0,0,0,.28)';o.fillRect(X,Y-h+5,w,2);o.fillRect(X+5,Y-h,2,h);o.fillStyle='rgba(0,0,0,.35)';o.fillRect(X,Y-1,w,1);o.globalAlpha=1}
function drawCargoScene(x,W,H,tt){const y=you();x.imageSmoothingEnabled=false;x.drawImage(CAR,0,0,W,H);
 if(!cbuf){cbuf=document.createElement('canvas');cbuf.width=cbuf.height=512}const o=cbuf.getContext('2d');o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-over';o.clearRect(0,0,512,512);o.imageSmoothingEnabled=false;
 // terminal
 {o.fillStyle='#120c04';o.fillRect(66,262,70,50);o.font='8px VT323,monospace';o.fillStyle='#ffd28a';o.fillText('MANIFEST',76,273);let ly=282;const ent=Object.entries(y.cargo);
  if(!ent.length){o.fillStyle='#b88a4a';o.fillText('EMPTY',78,ly)}for(const[g,n]of ent){o.fillStyle='#ffb347';o.fillText(GOODS[g].n.toUpperCase().slice(0,8)+' '+n,78,ly);ly+=8}o.fillStyle='#8fd8ff';o.fillText(cargoN(y)+'/'+y.cap+'T',78,ly+2)}
 if(carMask){o.globalCompositeOperation='destination-in';o.drawImage(carMask,0,0);o.globalCompositeOperation='source-over'}
 // crates in racks (2 per bay, left to right, top row first)
 const cl=crateList();cl.forEach((g,i)=>{const bay=BAYS[Math.floor(i/2)%8],k=i%2;if(!bay)return;drawCrate(o,Math.round(bay.a/2+2+k*15),Math.round(bay.yb/2),g)});
 if(dumpAnim){const t=tt-dumpAnim.t;if(t>1.6)dumpAnim=null;else{dumpAnim.l.forEach((g,i)=>{const bay=BAYS[Math.floor(i/2)%8],k=i%2,sx=bay.a/2+2+k*15,sy=bay.yb/2,p=Math.min(1,t/1.2),ex=380,ey=300;drawCrate(o,Math.round(sx+(ex-sx)*p*p),Math.round(sy+(ey-sy)*p*p-Math.sin(p*3)*8),g,1-p)});
   for(let i=0;i<30;i++){const p=(t*1.6+i*.07)%1;o.fillStyle=`rgba(230,240,250,${.5*(1-p)})`;o.fillRect(Math.round(170+p*220+(i*13%20)),Math.round(200+(i*29%110)),6,1)}}}
 // handle states
 const armed=y.battle&&G.border&&G.border.jettison;if(tHandle||armed){const on=Math.sin(tt*(armed?10:5))>0;if(on){o.strokeStyle=armed?'#ff3b30':'#ffd27a';o.lineWidth=1;o.strokeRect(422.5,219.5,37,94)}}
 if(tHandle&&!armed){o.fillStyle='#ffd27a';o.font='8px VT323,monospace';o.fillText('UNLOCKED',418,216)}
 x.drawImage(cbuf,0,0,W,H);
 if(dumpAnim||armed){x.fillStyle=`rgba(255,40,30,${.08+.08*Math.sin(tt*8)})`;x.fillRect(0,0,W,H)}
 else if(Object.values(G.brk).some(v=>!v)||y.battle){x.fillStyle=`rgba(255,30,30,${.06+.06*Math.sin(tt*5)})`;x.fillRect(0,0,W,H)}
 if(!y.docked&&y.p.eng+y.p.shd+y.p.wpn+y.p.sns<=2){x.fillStyle='rgba(0,6,22,.42)';x.fillRect(0,0,W,H)}
 if(chov){x.font='18px VT323,monospace';const w=x.measureText(chov.n).width+12;x.fillStyle='rgba(10,8,4,.85)';x.fillRect(chov.x+12,chov.y-26,w,22);x.fillStyle='#ffd27a';x.fillText(chov.n,chov.x+18,chov.y-10)}}
function cargoHit(X,Y){const y=you();
 if(X>=835&&X<=920&&Y>=440&&Y<=630){const can=cargoN(y)&&(y.battle||!y.docked);return{t:'h',n:!can?(y.docked?'Release handle · doors sealed while docked':'Release handle · hold empty'):tHandle?'PULL to release the hold':'Release handle · twist to unlock'}}
 if(X>=350&&X<=675&&Y>=395&&Y<=620)return{t:'m',n:cargoN(y)?`Hold ${cargoN(y)}/${y.cap}t · `+Object.entries(y.cargo).map(([g,n])=>`${GOODS[g].n} ${n}t`).join(' · '):'Racks empty'};
 if(X>=130&&X<=270&&Y>=525&&Y<=625)return{t:'m',n:'Manifest terminal'};
 if(X>=715&&X<=820&&Y>=325&&Y<=700)return{t:'i',n:'Cargo door'};return null}
function cDown(e){audioInit();const[X,Y]=bxy(e),h=cargoHit(X,Y);if(!h)return;const y=you();
 if(h.t==='m'){sfx('key');openZoom('manifest');return}
 if(h.t==='h'){const can=cargoN(y)&&(y.battle||!y.docked);if(!can){sfx('switch');return}
  if(!tHandle){tHandle=true;sfx('switch');setTimeout(()=>{tHandle=false;render()},5000)}
  else{tHandle=false;if(y.battle&&G.border){G.border.jettison=true;sfx('clunk');log(`Cargo release armed — the hold goes out when the round resolves.`)}
   else{dumpAnim={t:performance.now()/1000,l:crateList()};G.wrecks.push({id:'w'+(G.nid++),sys:y.sys,x:y.x,y:y.y,cargo:{...y.cargo},ttl:40,name:'Cargo dumped by KITE'});y.cargo={};y.paid={};sfx('vent');log(`Release handle pulled. The hold empties into space.`)}}
  save();render()}}
function cMove(e){const[X,Y,px,py]=bxy(e),h=cargoHit(X,Y);chov=h?{n:h.n,x:px,y:py}:null;e.currentTarget.style.cursor=h&&h.t!=='i'?'pointer':'default'}
function drawCargoCv(){const cv=$('#cargocv');if(!cv)return;const W=cv.clientWidth||600,dp=window.devicePixelRatio||1;if(cv.width!==Math.round(W*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(W*dp);cv.style.height=W+'px'}
 const x=cv.getContext('2d');x.setTransform(dp,0,0,dp,0,0);if(!carOK){x.fillStyle='#07060d';x.fillRect(0,0,W,W);return}drawCargoScene(x,W,W,still?1.2:performance.now()/1000)}

