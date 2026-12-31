import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const run=(cwd,...args)=>execFileSync('npm',args,{cwd,stdio:'inherit'})
const edit=(file,transform)=>fs.writeFileSync(file,transform(fs.readFileSync(file,'utf8')))
run('client','install','--legacy-peer-deps')
edit('client/src/utils/firebase.js',s=>s.replace('getAuth(app)','firebaseConfig.apiKey ? getAuth(app) : null'))
edit('client/src/pages/Auth.jsx',s=>s
 .replace(/const handleGoogleAuth = async[\s\S]*?const handleForgotPassword/, `const handleGoogleAuth = async () => {
 try {
 const {data}=await axios.post('/api/auth/guest')
 dispatch(setUserData(data.user))
 navigate(redirectUrl,{replace:true})
 } catch {setErrorMsg('Guest access unavailable. Please try again later.')}
 };
 const handleForgotPassword`)
 .replace(/<FaGoogle[^>]*\/>\s*Continue with Google/,'Try as guest')
 .replace(/<FaGoogle[^>]*\/>/,'Guest')
 .replace('Sign in with Google','Try as guest')
 .replace('w-10 h-10 rounded-full','px-5 h-10 rounded-full')
 .replace('or you can sign in with','Guest progress is tied to this session')
 .replace(/<button[^>]*?type="button"\s*onClick=\{\(\) => \{ setMode\('forgot'\)[\s\S]*?<\/button>/,'<span>Username login</span>')
 .replace('Username or E-mail','Username')
 .replace('Step 1 of 2: Account Details','Choose a username and password. No email recovery.')
 .replace(/<input\s*type="email"[\s\S]*?\/>/,'<small>3–30 letters, digits or underscores</small>')
 .replace('!username.trim() || !email.trim()', '!username.trim()')
 .replace('/api/auth/send-register-otp','/api/auth/signup')
 .replace(/setSuccessMsg\(res.data.message \|\| .6-digit[\s\S]*?setResendCooldown\(60\);/,'dispatch(setUserData(res.data.user)); navigate(redirectUrl,{replace:true});')
 .replace('Sending Code...','Creating...').replace('Get Verification Code ➔','Create account')
 .replace('password.length < 6','password.length < 10').replace('least 6 characters','least 10 characters'))
run('client','run','build')
run('server','install','pg@8','pg-hstore','express-rate-limit@8','--no-save')
fs.writeFileSync('server/config/db.js',`import {Sequelize} from 'sequelize'
const url=new URL(process.env.DATABASE_URL)
url.search=''
export default new Sequelize(url.toString(),{dialect:'postgres',logging:false,pool:{max:3},dialectOptions:{ssl:{rejectUnauthorized:true,ca:process.env.PG_CA?.replaceAll('\\\\n','\\n')}}})`)
const helpers=fs.readFileSync('server/scripts/importCleanLeetCode.cjs','utf8').split('async function runImport')[0].split('function cleanMarkdown')[1]
fs.writeFileSync('server/seed-cloud.js',`import fs from 'node:fs'
import {sequelize,Question,QuestionTestCase} from './models/index.js'
function cleanMarkdown${helpers}
export async function seed(){
 if(await Question.count()) return
 const data=JSON.parse(fs.readFileSync('data/leetcode_clean.json','utf8'))
 await sequelize.transaction(async transaction=>{
 for(let i=0;i<data.length;i+=80){
 const group=data.slice(i,i+80)
 const rows=group.map((x,j)=>{
 const {description,constraints}=parseContent(x.content)
 return {title:x.title,difficulty:x.difficulty||'Medium',description:description||x.title,constraints,topic:inferTopic(x.title,x.slug),company:'top-tech',sort_order:Number(x.id)||i+j+1,snippet_js:cleanCodeSnippet(x.javascript)||'',snippet_cpp:cleanCodeSnippet(x['c++'])||'',snippet_java:cleanCodeSnippet(x.java)||'',snippet_python:cleanCodeSnippet(x.python)||''}
 })
 const qs=await Question.bulkCreate(rows,{transaction,returning:['id']})
 const cases=group.flatMap((x,k)=>parseContent(x.content).testCases.map(t=>({question_id:qs[k].id,input:t.input,expected_output:t.expectedOutput,is_hidden:false})))
 if(cases.length)await QuestionTestCase.bulkCreate(cases,{transaction})
 }
 })
}`)
edit('server/index.js',s=>s.slice(0,s.indexOf('const app =')).replace(/import (paymentRouter|ttsRouter|adminRouter) .*/g,'')+`
import {rateLimit} from 'express-rate-limit'
import {sequelize,Question} from './models/index.js'
import {seed} from './seed-cloud.js'
import crypto from 'node:crypto'
process.env.JWT_SECRET ||= crypto.randomBytes(48).toString('hex')
const app=express()
app.set('trust proxy',1)
app.use(express.json({limit:'256kb'}),cookieParser())
let ready=false
app.get('/api/health',async(req,res)=>{
 res.set('Access-Control-Allow-Origin','https://algopilot-rahulsingh.onrender.com')
 res.set('Cache-Control','no-store')
 if(ready)try{return res.json({questions:await Question.count()})}catch{ready=false;connect()}
 res.status(503).json({status:'starting'})
})
app.use((req,res,next)=>{
 if(!ready&&req.path.startsWith('/api/'))return res.status(503).json({message:'Database is connecting'})
 if(!ready&&req.method==='GET'&&req.accepts('html'))return res.sendFile('preview.html',{root:'../client/dist'})
 next()
})
app.use('/api',(req,res,next)=>{
 if(req.headers.origin && req.headers.origin!=='https://'+req.hostname)return res.sendStatus(403)
 next()
})
app.use('/api/auth',rateLimit({windowMs:60000,limit:15}))
app.use(['/api/questions/run','/api/questions/submit','/api/payment','/api/tts','/api/auth/send-register-otp','/api/auth/resend-register-otp','/api/auth/verify-register-otp','/api/auth/google','/api/auth/register','/api/auth/forgot-password','/api/auth/reset-password'],(req,res)=>res.status(503).json({message:'Integration unavailable on this free deployment.'}))
import {register} from './controllers/auth.controller.js'
app.post(['/api/auth/signup','/api/auth/guest'],(req,res)=>{
 const guest=req.path.endsWith('/guest')
 const username=guest?'guest_'+crypto.randomBytes(10).toString('hex'):String(req.body.username||'').trim().toLowerCase()
 const password=guest?crypto.randomBytes(24).toString('hex'):req.body.password
 if(!/^[a-z0-9_]{3,30}$/.test(username)||(!guest&&username.startsWith('guest_'))||typeof password!=='string'||password.length<10||Buffer.byteLength(password)>72)return res.status(400).json({message:'Use a valid username and a password of 10–72 bytes.'})
 req.body={username,password,email:username+'@users.invalid'}
 return register(req,res)
})
app.use('/api/auth',authRouter)
app.use('/api/user',userRouter)
app.use('/api/questions',questionRouter)
app.use('/api/roadmap',roadmapRouter)
app.use('/api/interview',interviewRouter)

app.use('/api',(req,res)=>res.sendStatus(404))
app.use(express.static('../client/dist'))
app.get(/.*/,(req,res)=>res.sendFile('index.html',{root:'../client/dist'}))
let connecting=false
async function connect(){
 if(connecting)return
 connecting=true
 try{
  await sequelize.authenticate()
  await sequelize.sync()
  await seed()
  ready=true
 }catch(e){console.error('Database startup',e.name,e.original?.code);setTimeout(connect,15000)}
 finally{connecting=false}
}
app.listen(process.env.PORT||8000,'0.0.0.0',connect)
`)
fs.writeFileSync('client/dist/preview.html',"<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>AlgoPilot | Rahul Singh Bhandari</title>\n<style>*{box-sizing:border-box}body{background:#101114;color:#f8f8fa;font:16px/1.6 system-ui;margin:0}main{max-width:920px;margin:auto;padding:5vw}header,nav{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}a,b,small{color:#ffb343}h1{font-size:clamp(44px,8vw,76px);line-height:1;margin:60px 0 20px;letter-spacing:-.06em}p,footer{color:#c0c2cc}article{background:#1a1c22;border:1px solid #343740;border-radius:18px;padding:4%;margin:32px 0}button,#demo{font:inherit;background:#2a2d36;color:white;border:none;border-radius:8px;padding:10px 15px;cursor:pointer;text-decoration:none}button[aria-pressed=true],#demo{background:#ffb343;color:#141414}code{color:#97e4c1}summary{cursor:pointer}footer{font-size:14px;margin-top:40px}</style>\n<main><header><b>Rahul Singh Bhandari</b><a href=\"https://github.com/bhandarirahulsingh/Algopilot\">GitHub ↗</a></header>\n<h1>Algo<span style=\"color:#ffb343\">Pilot</span></h1>\n<p>Explore 2,360 coding problems by topic and difficulty. Preview three examples below, or open the full library and select Guest.</p>\n<small>React · Express · PostgreSQL</small>\n<article><nav id=\"tabs\"></nav><div id=\"question\"></div></article>\n<nav><span id=\"status\" role=\"status\">Connecting to the full library…</span><a hidden id=\"demo\" href=\"https://algopilot-app-rahul.onrender.com/problems\">Open live demo →</a></nav>\n<footer>Interactive preview · The free server can take a minute to start. Code execution and AI interviews are disabled.</footer></main>\n<script>\nconst examples=[['Arrays','Two Sum','Find the two indices whose values add up to 9.','[2, 7, 11, 15]','[0, 1]','Store each number and its index in a map. Look up the complement before inserting the next number.'],['Strings','Longest Common Prefix','Find the longest prefix shared by all three words.','flower, flow, flight','fl','Compare characters column by column until the first mismatch.'],['Stacks','Valid Parentheses','Does every opening bracket have a matching closing bracket in the correct order?','([)]','false','The closing parenthesis appears before the square bracket closes. Use a stack to check the most recent opening bracket.']]\nconst el=id=>document.getElementById(id)\nexamples.forEach(([topic,title,prompt,input,output,hint],i)=>{\nconst button=document.createElement('button');button.textContent=topic;el('tabs').append(button)\nbutton.onclick=()=>{for(const b of el('tabs').children)b.setAttribute('aria-pressed',String(b===button))\nel('question').innerHTML='<h2>'+title+'</h2><p>'+prompt+'</p><code>'+input+'</code><details><summary>Reveal answer</summary><b>'+output+'</b><p>'+hint+'</p></details>'}\nif(!i)button.click()})\nasync function check(){\n const local=location.hostname==='algopilot-app-rahul.onrender.com'\n for(let i=0;i<8;i++){\n try{const res=await fetch('https://algopilot-app-rahul.onrender.com/api/health',{cache:'no-store',signal:AbortSignal.timeout(12000)})\n if(res.ok&&(await res.json()).questions>0){if(local){location.reload();return}el('status').textContent='Library online';el('demo').hidden=false;return}}catch{}\n await new Promise(done=>setTimeout(done,5000))}\n el('status').textContent='Full library temporarily unavailable. ';const b=document.createElement('button');b.textContent='Retry';b.onclick=()=>location.reload();el('status').append(b)}\ncheck()\n</script></html>")
