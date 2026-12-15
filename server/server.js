/* Orrin multiplayer server.
   Runs the same game code as the browser (js/engine.js, home.js, mods.js, content.js)
   inside a sandbox, holds the one shared galaxy, and gives each player a private view.

   Environment:
     PLAYERS         id:SHIPNAME:token,id:SHIPNAME:token   (required; tokens are the private links)
     STATE_FILE      where the galaxy is saved (default data/state.json; on Render use a disk, e.g. /data/state.json)
     DEADLINE_HOURS  hours before a tick goes ahead without someone's orders (default 12)
     PORT            set by the host

   No dependencies: plain Node 18+. */
const http=require('http'),fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..');
const PORT=+process.env.PORT||8000;
const STATE=process.env.STATE_FILE||path.join(ROOT,'data','state.json');
const DL=(+process.env.DEADLINE_HOURS||12)*3600e3;
const PLAYERS=(process.env.PLAYERS||'').replace(/^["']|["']$/g,'').split(/[,;\n]/).map(s=>s.trim()).filter(Boolean).map(s=>{const[id,name,token]=s.split(':').map(x=>(x||'').trim());return{id:id.toLowerCase(),name:name.toUpperCase(),token}});
for(const p of PLAYERS){const why=!/^[a-z0-9]{2,16}$/.test(p.id)?'the id should be 2-16 letters or digits':p.id==='you'?'the id cannot be "you"':!p.name?'the ship name is missing':!p.token?'the token is missing':p.token.length<16?`the token is only ${p.token.length} characters (needs 16+)`:'';if(why){console.error(`Bad PLAYERS entry for "${p.id}" (ship "${p.name}"): ${why}. Format: id:SHIPNAME:token, entries separated by commas.`);process.exit(1)}}
if(!PLAYERS.length){console.error('Set PLAYERS, e.g. dave:KITE:longrandomtoken,dan:MOTH:anotherlongtoken');process.exit(1)}

/* ---- load the game code into a sandbox ---- */
class FakeImage{constructor(){this.complete=false;this.naturalWidth=0}set src(v){this._s=v}get src(){return this._s}}
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,performance:{now:()=>Date.now()},Image:FakeImage,
 document:{querySelector:()=>null,addEventListener:()=>{}},window:{},localStorage:{getItem:()=>null,setItem:()=>{}},
 fetch:async u=>{const p=path.normalize(path.join(ROOT,decodeURIComponent(String(u).split('?')[0])));if(!p.startsWith(path.join(ROOT,'content')))throw new Error('blocked');const t=fs.readFileSync(p,'utf8');return{ok:true,json:async()=>JSON.parse(t)}},
 render:()=>{},sfx:()=>{},DL};
vm.createContext(ctx);
for(const f of['engine.js','home.js','mods.js','content.js'])vm.runInContext(fs.readFileSync(path.join(ROOT,'js',f),'utf8'),ctx,{filename:'js/'+f});
vm.runInContext(fs.readFileSync(path.join(__dirname,'world.js'),'utf8'),ctx,{filename:'server/world.js'});
const W=ctx.__W;

/* ---- state on disk ---- */
function persist(){const tmp=STATE+'.tmp';fs.mkdirSync(path.dirname(STATE),{recursive:true});fs.writeFileSync(tmp,W.dump());fs.renameSync(tmp,STATE)}
if(fs.existsSync(STATE)){W.load(fs.readFileSync(STATE,'utf8'));console.log('Galaxy loaded from',STATE)}
else{W.create(PLAYERS.map(p=>({id:p.id,name:p.name})));console.log('New galaxy created')}
for(const p of PLAYERS)W.ensurePlayer(p.id,p.name);
persist();

/* ---- deadline ---- */
setInterval(()=>{try{if(W.deadline()){persist();console.log('Deadline tick')}}catch(e){console.error(e)}},60e3);

/* ---- http ---- */
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8'};
function who(url){const t=url.searchParams.get('p')||'';for(const p of PLAYERS){const a=Buffer.from(t),b=Buffer.from(p.token);if(a.length===b.length&&crypto.timingSafeEqual(a,b))return p.id}return null}
function body(req){return new Promise((res,rej)=>{let d='';req.on('data',c=>{d+=c;if(d.length>200e3){req.destroy();rej(new Error('too big'))}});req.on('end',()=>{try{res(d?JSON.parse(d):{})}catch(e){rej(e)}})})}
function send(res,code,obj,type){res.writeHead(code,{'Content-Type':type||'application/json','Cache-Control':'no-store'});res.end(typeof obj==='string'||Buffer.isBuffer(obj)?obj:JSON.stringify(obj))}
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://x');
  if(url.pathname.startsWith('/api/')){
   const pid=who(url);if(!pid)return send(res,403,'Unknown player link.','text/plain');
   if(req.method==='GET'&&url.pathname==='/api/view')return send(res,200,W.view(pid));
   if(req.method!=='POST')return send(res,405,'POST only','text/plain');
   const b=await body(req);
   if(url.pathname==='/api/commit')W.commit(pid,b);
   else if(url.pathname==='/api/act')W.act(pid,String(b.a||''),b.ds||{});
   else if(url.pathname==='/api/cosmetic')W.cosmetic(pid,b.home);
   else return send(res,404,'Not found','text/plain');
   persist();return send(res,200,W.view(pid))}
  // static files
  let p=decodeURIComponent(url.pathname);if(p==='/')p='/index.html';
  const f=path.normalize(path.join(ROOT,p));
  if(!f.startsWith(ROOT)||/[\\/](server|data|\.git)([\\/]|$)/.test(f.slice(ROOT.length))||path.basename(f).startsWith('.'))return send(res,404,'Not found','text/plain');
  fs.readFile(f,(e,d)=>{if(e)return send(res,404,'Not found','text/plain');res.writeHead(200,{'Content-Type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream','Cache-Control':'no-cache'});res.end(d)});
 }catch(e){console.error(e);send(res,500,'Server error','text/plain')}
}).listen(PORT,()=>console.log('Orrin server on port',PORT,'· players:',PLAYERS.map(p=>p.id).join(', ')));
