import {PrismaClient} from '@prisma/client'; import bcrypt from 'bcrypt';
const db=new PrismaClient();
for(const role of ['ADMIN','TEACHER','STUDENT']){const email=`${role.toLowerCase()}@exam.test`;
 await db.user.upsert({where:{email},update:{},create:{email,role,name:role,password:await bcrypt.hash('Password123!',10)}});}
if(!await db.exam.count()) await db.exam.create({data:{title:'General Knowledge',minutes:10,passPct:50,questions:{create:[
 {text:'2 + 2 × 3 = ?',marks:2,options:['8','12','10'],correct:'8'},
 {text:'HTTP is a stateless protocol.',marks:1,options:['True','False'],correct:'True'},
 {text:'Which is a relational database?',marks:2,options:['PostgreSQL','Redis','Nginx'],correct:'PostgreSQL'}]}}});
await db.$disconnect();
