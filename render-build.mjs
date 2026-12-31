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
app.get('/api/health',async(req,res)=>res.json({questions:await Question.count()}))
app.use('/api',(req,res)=>res.sendStatus(404))
app.use(express.static('../client/dist'))
app.get(/.*/,(req,res)=>res.sendFile('index.html',{root:'../client/dist'}))
try{
 await sequelize.authenticate()
 await sequelize.sync()
 await seed()
 app.listen(process.env.PORT||8000,'0.0.0.0')
}catch(e){console.error(e.name,e.original?.code,e.original?.message||e.message.split('://')[0]);process.exit(1)}
`)
