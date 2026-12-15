/* ---------- modules & pixel exterior ---------- */
const HULLS={Stock:'#a2b9c1',Bone:'#c9c0a4',Slate:'#7d8794',Rust:'#a0563a',Teal:'#3f8f8f',Plum:'#6e4a78'},ACCS={Stock:'#46918f',Ember:'#ff8a3d',Cyan:'#79d6e3',Gold:'#ffd27a',Red:'#d9443a',White:'#f2efe6'};
const ext={yaw:-.7,pitch:.42,drag:null};
const hex2=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function mix(a,b,t){t=clamp(t,0,1);const A=hex2(a),B=hex2(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const MODS={pods:{n:'Cargo pods',p:250,slots:['flank','belly'],d:'+8t hold · slower · +1 signature · anyone who IDs you sees you are laden'},
 fins:{n:'Radiator fins',p:200,slots:['top1','top2'],d:'Heat bleeds off much faster · easier to hit at long range'},
 armour:{n:'Armour plating',p:300,slots:['flank'],d:'+5 hull · slower'},
 turret:{n:'Gun turret',p:350,slots:['top1','top2','belly','nose'],d:'+1 laser die · runs hotter in battle'},
 mast:{n:'Sensor mast',p:180,slots:['top1','top2'],d:'+1 sensors · +1 signature'},
 baffles:{n:'Baffled exhaust',p:320,slots:['stern'],d:'−2 signature when running dark · engines max 4'},
 scoop:{n:'Light scoop',p:220,slots:['nose'],d:'Jump drive charges faster in dim systems'}};
const SLOTS={top1:'Dorsal aft',top2:'Dorsal fore',flank:'Flank',belly:'Belly',stern:'Stern',nose:'Nose'};
const YARD={hst:['armour','turret','mast'],vho:['pods','fins','turret'],clh:['scoop','baffles','fins']};
const hasMod=m=>hasModOf(CUR,m);
function modInit(){if(!G.mods)G.mods={top1:null,top2:null,flank:null,belly:null,stern:null,nose:null}}
function applyMods(){const y=you();y.cap=16+(hasMod('pods')?8:0);const mh=14+(hasMod('armour')?5:0);if(y.maxHull!==mh){const d=mh-y.maxHull;y.maxHull=mh;y.hull=clamp(y.hull+Math.max(0,d),0,mh)}if(hasMod('baffles')&&y.p.eng>4)y.p.eng=4}
const HULL=new Image();let hullOK=false,hullData=null,hullCv=null,hullKey='';
HULL.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.drawImage(HULL,0,0);hullData=x.getImageData(0,0,1024,1024);hullOK=true}catch(e){hullOK=false}};HULL.src='assets/hull.png';
function hullCanvas(){const L=G.livery,key=L.hull+L.acc;if(hullCv&&hullKey===key)return hullCv;hullKey=key;
 const c=hullCv||document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),d=new ImageData(new Uint8ClampedArray(hullData.data),1024,1024),p=d.data,H=hex2(L.hull),A=hex2(L.acc);
 for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2],mx=Math.max(r,g,b);if(mx<14){p[i+3]=0;continue}
  if(g-r>40){const f=(r+g+b)/(70+145+147);p[i]=A[0]*f;p[i+1]=A[1]*f;p[i+2]=A[2]*f}else if(r>110){const f=(r+g+b)/(162+185+193);p[i]=H[0]*f;p[i+1]=H[1]*f;p[i+2]=H[2]*f}}
 x.putImageData(d,0,0);hullCv=c;return c}
function drawMods(o,tt){const L=G.livery,y=you(),OUT='#1e1c2a',HL=mix(L.hull,'#ffffff',.15),HM=mix(L.hull,'#000000',.22),HD=mix(L.hull,'#000000',.45),TR=L.acc;
 const R=(a,b,w,h,c)=>{o.fillStyle=c;o.fillRect(a,b,w,h)},box=(a,b,w,h,c)=>{R(a,b,w,h,OUT);R(a+1,b+1,w-2,h-2,c)};
 const fins=(x0,base)=>{const hot=G.heat>=60,fc=hot?mix(HM,'#ff7a2a',(G.heat-60)/40):HM;[[0,9],[5,12],[10,9]].forEach(([dx,h])=>{box(x0+dx,base-h,4,h+1,fc);R(x0+dx+1,base-h+1,1,h-1,TR)})};
 const mast=(x0,base)=>{R(x0+7,base-16,2,16,OUT);R(x0+7,base-16,1,16,HL);box(x0+3,base-19,10,3,HM);if(Math.sin(tt*4)>0)R(x0+7,base-21,2,2,'#ff4040')};
 const turretUp=(x0,base)=>{box(x0+2,base-4,11,5,HD);box(x0+4,base-7,7,4,HM);R(x0+10,base-6,8,2,OUT);R(x0+11,base-6,6,1,HL)};
 const turretDown=(x0,top)=>{box(x0+2,top-1,11,5,HD);box(x0+4,top+3,7,4,HM);R(x0+10,top+4,8,2,OUT);R(x0+11,top+4,6,1,HL)};
 const at=(slot,m)=>{
  if(slot==='top1'||slot==='top2'){const x0=slot==='top1'?25:80,base=slot==='top1'?41:43;if(m==='fins')fins(x0,base);if(m==='mast')mast(x0,base);if(m==='turret')turretUp(x0,base)}
  if(slot==='flank'){if(m==='armour'){box(44,37,32,54,HD);for(let i=0;i<4;i++)R(45,49+i*11,30,1,OUT);for(let yy=40;yy<88;yy+=6){R(46,yy,1,1,HL);R(73,yy,1,1,HL)}R(45,38,30,1,HM)}
   if(m==='pods'){box(42,60,36,20,HL);R(43,61,34,1,'#ffffff55');for(let i=0;i<4;i++)R(48+i*8,61,2,18,TR);const n=Math.ceil(cargoN(y)/y.cap*6);for(let i=0;i<6;i++)R(46+i*5,83-6,3,2,i<n?'#ffb347':HD)}}
  if(slot==='belly'){if(m==='pods'){R(52,92,2,3,OUT);R(66,92,2,3,OUT);box(44,95,32,9,HL);for(let i=0;i<3;i++)R(50+i*9,96,2,7,TR);const n=Math.ceil(cargoN(y)/y.cap*5);for(let i=0;i<5;i++)R(48+i*5,101,3,1,i<n?'#ffb347':HD)}if(m==='turret')turretDown(54,92)}
  if(slot==='stern'&&m==='baffles'){for(const yy of[46,68]){box(3,yy,10,15,HD);for(let i=0;i<5;i++)R(4,yy+2+i*3,8,1,OUT)}}
  if(slot==='nose'){if(m==='scoop'){const dim=1-SYS[y.sys].bright;o.fillStyle=OUT;o.beginPath();o.moveTo(116,74);o.lineTo(125,66);o.lineTo(125,94);o.lineTo(116,88);o.closePath();o.fill();o.fillStyle=TR;o.beginPath();o.moveTo(117,75);o.lineTo(124,68);o.lineTo(124,92);o.lineTo(117,87);o.closePath();o.fill();R(123,68,1,24,dim>.2?`rgba(255,190,90,${.4+.4*Math.sin(tt*3)})`:HL)}
   if(m==='turret'){box(115,76,6,8,HD);R(120,78,8,2,OUT);R(121,78,6,1,HL)}}};
 for(const s in G.mods)if(G.mods[s])at(s,G.mods[s])}
let mbuf=null;
function drawExterior(x,W,H,tt){const y=you();const sp=y.docked?0:4+y.p.eng*6;
 for(const[a,b,c]of M.stars){x.fillStyle=`rgba(235,229,211,${.2+c*.55})`;const px=((a*W-tt*sp*(1+c*3))%W+W)%W;x.fillRect(Math.floor(px),Math.floor(b*H),c>.85?2:1,c>.85?2:1)}
 const Lt=light()/100,gr=x.createRadialGradient(W*.88,H*.15,0,W*.88,H*.15,H*.45*Lt+6);gr.addColorStop(0,`rgba(255,160,80,${.7*Lt})`);gr.addColorStop(1,'rgba(255,120,50,0)');x.fillStyle=gr;x.fillRect(0,0,W,H);
 if(!hullOK||!G.livery){x.fillStyle='#ebe5d3';x.font='16px "Share Tech Mono",monospace';x.fillText('Loading hull…',12,H-14);return}
 const u=Math.min(W*.74/122,H*.78/82),X0=W*.5-64*u,Y0=H*.46-64*u+Math.sin(tt*.9)*u*1.2;
 // engine plume behind
 if(!y.docked&&y.p.eng>0){for(const ey of[53,75]){const ex=X0+11*u,ey2=Y0+ey*u,len=u*(6+y.p.eng*5)*(1+.08*Math.sin(tt*30+ey)),g=x.createLinearGradient(ex,ey2,ex-len,ey2);g.addColorStop(0,'rgba(210,245,255,.95)');g.addColorStop(.3,'rgba(120,200,255,.6)');g.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=g;x.fillRect(Math.floor(ex-len),Math.floor(ey2-u*4),Math.ceil(len),Math.ceil(u*8))}}
 x.imageSmoothingEnabled=false;x.drawImage(hullCanvas(),X0,Y0,128*u,128*u);
 if(!mbuf){mbuf=document.createElement('canvas');mbuf.width=mbuf.height=128}const o=mbuf.getContext('2d');o.clearRect(0,0,128,128);drawMods(o,tt);x.drawImage(mbuf,X0,Y0,128*u,128*u);
 // window + lights
 x.fillStyle=`rgba(255,200,120,${.18+.06*Math.sin(tt*2)})`;x.fillRect(X0+95*u,Y0+55*u,13*u,14*u);
 const blink=Math.sin(tt*4)>.3;if(blink){for(const[lx,ly,c]of[[44,37,'#ff4040'],[116,86,'#40ff70'],[12,62,'#ffffff']]){x.fillStyle=c;x.shadowColor=c;x.shadowBlur=12;x.fillRect(X0+lx*u,Y0+ly*u,u,u);x.shadowBlur=0}}
 if(G.home&&G.home.party){x.fillStyle=`hsla(${(tt*120)%360},90%,60%,.5)`;x.fillRect(X0+98*u,Y0+58*u,7*u,7*u)}
 if(Object.values(G.brk).some(v=>!v)&&Math.sin(tt*6)>0){x.fillStyle='rgba(255,60,40,.25)';x.fillRect(X0+11*u,Y0+36*u,108*u,58*u)}
 const fit=Object.values(G.mods).filter(Boolean).map(m=>MODS[m].n.toLowerCase());
 x.fillStyle='#ebe5d3';x.font='15px "Share Tech Mono",monospace';x.fillText(`${you().name} · Tern-class${fit.length?' · '+fit.join(', '):' · stock hull'}`,12,H-14)}
function rYard(id){const y=you(),list=YARD[id];if(!list)return'';const free=s=>!G.mods[s];
 const offer=list.map(m=>{const d=MODS[m],own=hasMod(m),slots=d.slots.filter(free);return`<div class="card"><b>${d.n.toUpperCase()}</b> · ${d.p}CR<br><small>${esc(d.d)}</small><div class="row" style="margin-top:6px">${own?'<span class="muted">FITTED</span>':slots.length?slots.map(s=>`<button data-act="fit" data-v="${m}" data-s="${s}" ${G.credits>=d.p?'':'disabled'}>FIT · ${SLOTS[s].toUpperCase()}</button>`).join(''):'<span class="muted">NO FREE HARDPOINT</span>'}</div></div>`}).join('');
 const fitted=Object.entries(G.mods).filter(([s,m])=>m).map(([s,m])=>`<div class="row" style="justify-content:space-between;margin:4px 0"><span>${SLOTS[s].toUpperCase()}: ${MODS[m].n.toUpperCase()}</span><button data-act="unfit" data-s="${s}">REMOVE · +${Math.floor(MODS[m].p/2)}CR</button></div>`).join('');
 return`<h2 style="margin-top:14px">Shipyard</h2>${offer}${fitted?'<h2 style="margin-top:10px">Fitted</h2>'+fitted:''}`}

