import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const run=(cwd,...args)=>execFileSync('npm',args,{cwd,stdio:'inherit'})
const edit=(file,transform)=>fs.writeFileSync(file,transform(fs.readFileSync(file,'utf8')))
run('client','install','--legacy-peer-deps')
edit('client/src/utils/firebase.js',s=>s.replace('getAuth(app)','firebaseConfig.apiKey ? getAuth(app) : null'))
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
