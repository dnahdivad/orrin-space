/* ---------- online play ----------
   With ?p=TOKEN in the address, the galaxy lives on the server (server/server.js).
   The browser shows this player's view, sends orders when they commit, and
   sends docked actions (trading, shipyard and so on) straight away.
   Heat, breakers, power and pending orders stay local until commit. */
const TOKEN=new URLSearchParams(location.search).get('p');
window.ONLINE=!!TOKEN;
let netBusy=false,homeDirty=false,homeTimer=null,netErr='';
async function api(path,body){
 const r=await fetch(path+'?p='+encodeURIComponent(TOKEN),body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 if(!r.ok)throw new Error((await r.text())||r.statusText);return r.json()}
function applyView(v,keepPending){
 const ui=G&&G.ui?G.ui:{tab:'station',sel:null,ping:false,room:'bridge',view:'int'};
 const fresh=!G||v.tick!==G.tick||v.round!==G.round;
 const y0=G&&you();
 const local=G&&keepPending&&!fresh?{order:G.order,border:G.border,heat:G.heat,brk:G.brk,brkPrev:G.brkPrev,p:y0&&{...y0.p},vent:y0&&y0.vent,ping:ui.ping}:null;
 const home=G&&homeDirty?G.home:null;
 G=v;G.ui={...ui,ping:local?local.ping:false};
 if(local){G.order=local.order;G.border=local.border;G.heat=local.heat;G.brk=local.brk;G.brkPrev=local.brkPrev;const y=you();if(y&&local.p)y.p=local.p;if(y)y.vent=local.vent}
 if(home)G.home=home;
 homeInit();netErr='';render()}
async function netRefresh(){if(netBusy||drag||hdrag)return;
 try{const v=await api('/api/view');if(!G||v.rev!==G.rev)applyView(v,true)}catch(e){netErr='Connection lost. Retrying.';if(G)rHud()}}
async function netCommit(auto){if(netBusy)return;netBusy=true;const y=you();
 try{const v=await api('/api/commit',{order:G.order,border:G.border,p:y.p,ping:G.ui.ping,heat:G.heat,brk:G.brk,brkPrev:G.brkPrev,vent:!!y.vent,auto:!!auto});sfx('commit');roundLeft=null;applyView(v,false)}
 catch(e){netErr='Commit failed: '+e.message;rHud()}
 netBusy=false}
async function netAct(a,ds){try{const v=await api('/api/act',{a,ds});applyView(v,true)}catch(e){netErr='Action failed: '+e.message;rHud()}}
function runAct(a,ds){if(window.ONLINE){netAct(a,ds);return}doAct(a,ds);save();render()}
async function syncHome(){try{const v=await api('/api/cosmetic',{home:G.home});homeDirty=false;applyView(v,true)}catch(e){}}
function waitText(){const w=G&&G.wait;if(!w)return'';
 const left=Math.max(0,w.deadline-Date.now()),hrs=Math.floor(left/3600000),mins=Math.floor(left%3600000/60000);
 const others=(w.others||[]).map(o=>`${o.name} ${o.inBattle?'(in battle)':o.ready?'✓':'…'}`).join(' · ');
 const waiting=(w.others||[]).filter(o=>!o.ready&&!o.inBattle).map(o=>o.name);
 const tail=`The galaxy moves on when everyone has committed, or in ${hrs}h ${mins}m at the latest.`;
 if(w.me)return waiting.length?`✓ Your orders are in. Waiting for ${waiting.join(' and ')} to commit. ${tail} You can still change your orders and commit again.`:`✓ Your orders are in. ${tail}`;
 return `Your orders are not in yet. Others: ${others}. ${tail}`}
function waitLabel(){const w=G&&G.wait;if(!w||!w.me)return null;const n=(w.others||[]).filter(o=>!o.ready&&!o.inBattle).map(o=>o.name);return n.length?`✓ WAITING FOR ${n.join(' & ')}`:null}
async function netStart(){
 $('#console').innerHTML='<section class="mon"><h2>Connecting to the galaxy…</h2></section>';
 try{const v=await api('/api/view');applyView(v,false);boot();setInterval(netRefresh,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)netRefresh()})}
 catch(e){$('#console').innerHTML=`<section class="mon"><h2>Can't reach the galaxy</h2><p>${esc(e.message)}</p><p class="muted">Check your link, or try again in a minute.</p></section>`}}
if(window.ONLINE){
 // cosmetic changes (decorating) are sent a moment after they happen
 save=function(){if(!G)return;homeDirty=true;clearTimeout(homeTimer);homeTimer=setTimeout(syncHome,900)};
}
