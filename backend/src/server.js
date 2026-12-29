import 'dotenv/config'; import express from 'express'; import http from 'http'; import cors from 'cors'; import helmet from 'helmet';
import limit from 'express-rate-limit'; import jwt from 'jsonwebtoken'; import bcrypt from 'bcrypt'; import {z} from 'zod';
import {Server} from 'socket.io'; import {PrismaClient} from '@prisma/client';
const {JWT_SECRET:secret,CLIENT_URL:origin='http://localhost:5173',PORT=4000}=process.env;
if(!secret) throw new Error('JWT_SECRET is required');
const db=new PrismaClient(), app=express(), server=http.createServer(app), io=new Server(server,{cors:{origin}});
app.use(helmet(),cors({origin}),express.json({limit:'50kb'}));
const fail=(s,m)=>{throw Object.assign(new Error(m),{status:s})};
const auth=(...roles)=>async(req,res,next)=>{let id;try{id=jwt.verify(req.headers.authorization?.slice(7),secret).id}catch{fail(401,'Please sign in')}
 req.user=await db.user.findUnique({where:{id}})||fail(401,'Please sign in');
 if(roles.length&&!roles.includes(req.user.role)) fail(403,'Not allowed'); next()};
const staff=auth('ADMIN','TEACHER'), student=auth('STUDENT'), id=v=>z.coerce.number().int().positive().parse(v);
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const creds=z.object({email:z.string().email(),password:z.string().min(8).max(72),name:z.string().min(1).max(80).optional()});
const session=u=>({token:jwt.sign({id:u.id},secret,{expiresIn:'4h'}),user:{name:u.name,role:u.role}});
app.use('/api/auth',limit({windowMs:600000,limit:50}));
app.post('/api/auth/register',async(req,res)=>{const {email,password,name='Student'}=creds.parse(req.body);
 res.json(session(await db.user.create({data:{email,name,password:await bcrypt.hash(password,10)}})))});
app.post('/api/auth/login',async(req,res)=>{const b=creds.parse(req.body);const u=await db.user.findUnique({where:{email:b.email}});
 if(!u||!await bcrypt.compare(b.password,u.password)) fail(401,'Wrong email or password'); res.json(session(u))});

app.get('/api/exams',auth(),async(req,res)=>{const list=await db.exam.findMany({include:{attempts:{where:{userId:req.user.id}}}});
 res.json(list.map(({attempts:[a],...e})=>({...e,done:!!a?.doneAt,score:e.published?a?.score:null})))});
const examBody=z.object({title:z.string().min(1),minutes:z.number().int().min(1).max(300),passPct:z.number().int().min(0).max(100),
 questions:z.array(z.object({text:z.string().min(1),marks:z.number().int().positive(),options:z.array(z.string()).min(2),correct:z.string()})
 .refine(q=>q.options.includes(q.correct),'correct must be one of the options')).min(1)});
app.post('/api/exams',staff,async(req,res)=>{const {questions,...e}=examBody.parse(req.body);
 res.status(201).json(await db.exam.create({data:{...e,questions:{create:questions}}}))});
app.post('/api/exams/:id/publish',staff,async(req,res)=>res.json(await db.exam.update({where:{id:id(req.params.id)},data:{published:true}})));

async function finish(a){const qs=await db.question.findMany({where:{examId:a.examId}});
 const score=qs.reduce((s,q)=>s+(a.answers[q.id]===q.correct?q.marks:0),0);
 await db.attempt.updateMany({where:{id:a.id,doneAt:null},data:{doneAt:new Date(),score}})}
async function own(req){const a=await db.attempt.findUnique({where:{id:id(req.params.id)}});
 if(!a||a.userId!==req.user.id) fail(404,'Attempt not found'); if(a.doneAt) fail(409,'Exam already submitted');
 if(Date.now()>+a.deadline){await finish(a);fail(409,'Time is up. Your saved answers were submitted')} return a}
app.post('/api/exams/:id/start',student,async(req,res)=>{z.object({consent:z.literal(true)}).parse(req.body);
 const exam=await db.exam.findUnique({where:{id:id(req.params.id)},include:{questions:true}})||fail(404,'Exam not found');
 const a=await db.attempt.upsert({where:{userId_examId:{userId:req.user.id,examId:exam.id}},update:{},create:{userId:req.user.id,examId:exam.id,
  deadline:new Date(Date.now()+exam.minutes*60000),layout:shuffle(exam.questions).map(q=>({id:q.id,options:shuffle(q.options)}))}});
 req.params.id=a.id; await own(req);
 res.json({id:a.id,answers:a.answers,msLeft:a.deadline-Date.now(),questions:a.layout.map(l=>{const q=exam.questions.find(q=>q.id===l.id);
  return {id:q.id,text:q.text,marks:q.marks,options:l.options}})})});
const answers=z.object({answers:z.record(z.string().max(500))});
app.put('/api/attempts/:id',student,async(req,res)=>{const a=await own(req);
 await db.attempt.update({where:{id:a.id},data:{answers:answers.parse(req.body).answers}});res.json({saved:true})});
app.post('/api/attempts/:id/submit',student,async(req,res)=>{const a=await own(req);a.answers=answers.parse(req.body).answers;
 await db.attempt.update({where:{id:a.id},data:{answers:a.answers}});await finish(a);res.json({submitted:true})});
app.post('/api/attempts/:id/events',student,async(req,res)=>{const a=await own(req);
 const {type}=z.object({type:z.enum(['NO_FACE','MULTIPLE_FACES','LOOKING_AWAY','CAMERA_LOST','TAB_HIDDEN','WINDOW_BLUR'])}).parse(req.body);
 const e=await db.event.create({data:{attemptId:a.id,type}});io.to('staff').emit('alert',{...e,student:req.user.name});res.json(e)});
app.get('/api/report',staff,async(req,res)=>res.json(await db.attempt.findMany({orderBy:{id:'desc'},
 select:{id:true,score:true,doneAt:true,user:{select:{name:true,email:true}},exam:{select:{id:true,title:true,published:true}},events:true}})));

app.use((err,req,res,next)=>{const s=err instanceof z.ZodError?400:err.code==='P2002'?409:err.status||500;
 if(s===500)console.error(err);res.status(s).json({error:s===500?'Server error':err.code==='P2002'?'Already exists':err.issues?.[0].message||err.message})});
io.use(async(s,next)=>{try{const {id}=jwt.verify(s.handshake.auth.token,secret);const u=await db.user.findUnique({where:{id}});
 if(u.role==='STUDENT') throw 0; s.join('staff');next()}catch{next(new Error('Not allowed'))}});
setInterval(async()=>{try{for(const a of await db.attempt.findMany({where:{doneAt:null,deadline:{lt:new Date()}}}))await finish(a)}catch(e){console.error(e.message)}},30000);
server.listen(PORT,()=>console.log('API on',PORT));
