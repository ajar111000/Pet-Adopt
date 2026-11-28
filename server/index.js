import http from 'node:http';
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {db,list,put,connect} from './db.js';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const adminPassword = process.env.ADMIN_PASSWORD;

if (!adminPassword) {
  throw new Error('ADMIN_PASSWORD is required');
}
if(process.env.NODE_ENV==='production'&&(!process.env.ADMIN_PASSWORD||adminPassword==='ajar123'||adminPassword.length<12))throw Error('Set ADMIN_PASSWORD in production');
const hash=(p,s=randomBytes(16).toString('hex'))=>s+':'+scryptSync(p,s,64).toString('hex');
const verify=(p,h)=>{const a=Buffer.from(hash(p,h.split(':')[0]));const b=Buffer.from(h);return a.length===b.length&&timingSafeEqual(a,b)};
const fail=(status,message)=>{throw Object.assign(Error(message),{status})};
const json=(res,data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
const statuses=['Available','Pending','Adopted','On Hold'];
const conditions=['Healthy','Needs Medical Care','Recovering','Under Observation','Special Care'];
const newId=()=>Number('0x'+randomBytes(6).toString('hex'));
const getPet=id=>db.pets.findOne({id},{_id:0}).lean();
await connect();
const attempts=new Map();
const cleanup=setInterval(()=>{for(const [key,v] of attempts)if(v.until<Date.now())attempts.delete(key)},60000);cleanup.unref();
const server=http.createServer(async(req,res)=>{try{
 const path=new URL(req.url,'http://localhost').pathname,m=req.method;
 if(path==='/api/health'&&m==='GET')return json(res,{ok:true});
 if(!path.startsWith('/api/')){let file=resolve(root,'.'+decodeURIComponent(path));if(!file.startsWith(resolve(root)+sep)&&file!==resolve(root))fail(403,'Forbidden');try{if(!(await stat(file)).isFile())throw Error()}catch{if(extname(file))fail(404,'File not found');file=resolve(root,'index.html')}const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};const content=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});return res.end(content);}
 const token=(req.headers.cookie||'').match(/(?:^|;\s*)session=([a-f0-9]+)/)?.[1];const session=token&&await db.sessions.findOne({token,expires:{$gt:new Date()}}).lean();const user=session?session.profile:null;
 const auth=()=>{if(!user)fail(401,'Sign in first')};const admin=()=>{auth();if(user.role!=='admin')fail(403,'Admin only')};
 let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>100000)fail(413,'Request too large')}let b={};try{if(raw)b=JSON.parse(raw)}catch{fail(400,'Invalid JSON')}
 if(!b||typeof b!=='object'||Array.isArray(b))fail(400,'Expected a JSON object');
 if(m!=='GET'&&req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)fail(403,'Invalid origin');
 if(m==='POST'&&['/api/login','/api/admin/login','/api/signup'].includes(path)){const key=req.socket.remoteAddress;let v=attempts.get(key);if(!v||v.until<Date.now())v={count:0,until:Date.now()+60000};if(++v.count>15)fail(429,'Too many attempts; try again in a minute');attempts.set(key,v)}
 const login=async profile=>{if(token)await db.sessions.deleteOne({token});const t=randomBytes(32).toString('hex');await db.sessions.create({token:t,profile,expires:new Date(Date.now()+86400000)});res.setHeader('Set-Cookie',`session=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400${process.env.NODE_ENV==='production'?'; Secure':''}`);return json(res,profile)};
 if(path==='/api/me'&&m==='GET')return json(res,user);
 if(path==='/api/logout'&&m==='POST'){if(token)await db.sessions.deleteOne({token});res.setHeader('Set-Cookie','session=; Path=/; HttpOnly; Max-Age=0');return json(res,{ok:true})}
 if(path==='/api/admin/login'&&m==='POST'){if(b.password!==adminPassword)fail(401,'Incorrect password');return await login({id:0,name:'Administrator',role:'admin'})}
 if(path==='/api/signup'&&m==='POST'){const email=String(b.email||'').trim().toLowerCase(),name=String(b.name||'').trim();if(!name||!/^\S+@\S+\.\S+$/.test(email)||typeof b.password!=='string'||b.password.length<8||b.password.length>128)fail(400,'Enter name, valid email and password (8–128 characters)');if(await db.users.exists({email}))fail(409,'Email already registered');const id=newId();await db.users.create({id,email,name,password:hash(b.password)});return await login({id,name,email,role:'user'})}
 if(path==='/api/login'&&m==='POST'){const u=await db.users.findOne({email:String(b.email||'').trim().toLowerCase()}).lean();if(!u||typeof b.password!=='string'||b.password.length>128||!verify(b.password,u.password))fail(401,'Invalid credentials');return await login({id:u.id,name:u.name,email:u.email,role:'user'})}
 if(path==='/api/pets'&&m==='GET')return json(res,await list('pets'));
 if(path==='/api/pets'&&m==='POST'){admin();if(!String(b.name||'').trim()||!['Dog','Cat','Rabbit'].includes(b.species))fail(400,'Invalid pet');if(b.status&&!statuses.includes(b.status)||b.condition&&!conditions.includes(b.condition))fail(400,'Invalid pet status or condition');const id=newId();const p={...Object.fromEntries(['name','breed','species','age','gender','image','description','condition','status','mix','location','distance','shelter'].filter(k=>typeof b[k]==='string').map(k=>[k,b[k]])),id,traits:Array.isArray(b.traits)?b.traits:[],gallery:Array.isArray(b.gallery)?b.gallery:[],health:b.health&&typeof b.health==='object'&&!Array.isArray(b.health)?b.health:{},condition:b.condition||'Healthy',status:b.status||'Available'};await put('pets',id,p);return json(res,p,201)}
 const pm=path.match(/^\/api\/pets\/(\d+)$/);if(pm){admin();const id=Number(pm[1]),p=await getPet(id);if(!p)fail(404,'Pet not found');if(m==='DELETE'){await db.pets.deleteOne({id});await db.saved.deleteMany({pet_id:id});return json(res,{ok:true})}if(m==='PATCH'){if(b.status!==undefined&&!statuses.includes(b.status)||b.condition!==undefined&&!conditions.includes(b.condition))fail(400,'Invalid pet status or condition');const next={...p};for(const k of ['status','condition'])if(typeof b[k]==='string')next[k]=b[k];if(next.status==='Adopted'&&p.status!=='Adopted'){next.adoptedAt=new Date().toISOString();await put('adoptions',newId(),{petId:id,petName:p.name,shelter:p.shelter,adoptedAt:next.adoptedAt})}if(next.status!=='Adopted')next.adoptedAt=null;await put('pets',id,next);return json(res,next)}}
 if(path==='/api/adoptions'&&m==='GET'){admin();return json(res,await list('adoptions'))}
 if(path==='/api/saved'&&['GET','POST'].includes(m)){auth();if(m==='POST'){if(!await getPet(b.id))fail(404,'Pet not found');const r=await db.saved.deleteOne({user_id:user.id,pet_id:b.id});if(!r.deletedCount)await db.saved.create({user_id:user.id,pet_id:b.id})}return json(res,(await db.saved.find({user_id:user.id}).lean()).map(x=>x.pet_id))}
 if(path==='/api/inquiries'){auth();if(m==='GET')return json(res,await list('inquiries',user.role==='admin'?{}:{user_id:user.id}));if(m==='POST'){if(user.role!=='user')fail(403,'Adopter only');const p=await getPet(b.petId);if(!p||p.status!=='Available')fail(400,'Pet unavailable');if(typeof b.message!=='string'||!b.message.trim()||b.message.length>5000)fail(400,'Message required');const id=newId(),item={id,petId:p.id,pet:p.name,name:user.name,email:user.email,location:String(b.location||''),message:String(b.message),date:new Date().toISOString().slice(0,10),status:'New'};await db.inquiries.create({...item,user_id:user.id});return json(res,item,201)}}
 const im=path.match(/^\/api\/inquiries\/(\d+)$/);if(im&&m==='PATCH'){admin();const id=Number(im[1]),r=await db.inquiries.findOne({id},{_id:0,user_id:0}).lean();if(!r)fail(404,'Inquiry not found');if(!['New','In Review','Contacted','Approved','Rejected'].includes(b.status))fail(400,'Invalid status');const item={...r,status:b.status};await db.inquiries.updateOne({id},{$set:{status:b.status}});return json(res,item)}
 if(path==='/api/settings'&&['GET','POST'].includes(m)){admin();if(m==='POST')await put('settings',1,Object.fromEntries(['displayName','email','imageSize','notifications','weeklyReport','compact'].filter(k=>['string','boolean'].includes(typeof b[k])).map(k=>[k,b[k]])));return json(res,(await list('settings'))[0]||{})}
 fail(404,'Route not found');
 }catch(e){if(!res.headersSent)json(res,{error:e.status?e.message:e.code===11000?'Duplicate record':'Server error'},e.status||(e.code===11000?409:500));else res.end();if(!e.status)console.error(e)}});
server.listen(Number(process.env.PORT||4000),'0.0.0.0',()=>console.log('PetAdopt running on port '+(process.env.PORT||4000)));
