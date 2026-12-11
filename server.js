const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, "si13-data.json");
const PORT = Number(process.env.PORT || 4173);
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml" };
let data = { students: {} };
try { data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); } catch { /* First run. */ }
data.students ||= {};
data.settings ||= { courseStartDate: new Date().toISOString().slice(0,10) };
let writeChain = Promise.resolve();
function persist() { writeChain = writeChain.then(() => fs.promises.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8")); return writeChain; }
function json(res, status, value) { res.writeHead(status, { "Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store" }); res.end(JSON.stringify(value)); }
function readBody(req) { return new Promise((resolve,reject)=>{ let body=""; req.on("data",chunk=>{body+=chunk;if(body.length>200_000){reject(new Error("Request too large"));req.destroy();}});req.on("end",()=>{try{resolve(JSON.parse(body||"{}"));}catch{reject(new Error("Invalid JSON"));}});req.on("error",reject); }); }
function getStudent(id) { if (!data.students[id]) data.students[id] = { id, name:`Student ${id.slice(0,4).toUpperCase()}`, completed:[], quizScores:{}, selfChecks:{}, taskProgress:{}, taskNotes:{}, practices:[], feedback:[] }; return data.students[id]; }
function validId(value) { return typeof value === "string" && /^[a-zA-Z0-9-]{8,64}$/.test(value); }
function isAc(req) { const secret = process.env.AC_ACCESS_CODE; return !!secret && req.headers["x-ac-access-code"] === secret; }
function serveStatic(req,res,url) {
  const requested = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  const target = path.resolve(ROOT, `.${requested}`);
  if (!target.startsWith(ROOT + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) { res.writeHead(404); res.end("Not found"); return; }
  res.writeHead(200,{ "Content-Type":MIME[path.extname(target)]||"application/octet-stream", "Cache-Control":"no-cache" }); fs.createReadStream(target).pipe(res);
}
const server = http.createServer(async (req,res)=>{
  const url = new URL(req.url,"http://localhost");
  try {
    if (req.method === "GET" && url.pathname === "/api/student") {
      const id=url.searchParams.get("id"); if(!validId(id)) return json(res,400,{error:"A valid student id is required."});
      const student=getStudent(id); await persist(); return json(res,200,{...student,courseStartDate:data.settings.courseStartDate});
    }
    if (req.method === "POST" && url.pathname === "/api/student") {
      const id=url.searchParams.get("id"); if(!validId(id)) return json(res,400,{error:"A valid student id is required."});
      const body=await readBody(req); const student=getStudent(id);
      if(Array.isArray(body.completed)) student.completed=[...new Set(body.completed.filter(n=>Number.isInteger(n)&&n>=0&&n<13))];
      if(body.quizScores && typeof body.quizScores === "object") { student.quizScores={}; for(const [k,v] of Object.entries(body.quizScores)){const n=Number(k);if(Number.isInteger(n)&&n>=0&&n<13&&Number.isInteger(v)&&v>=0&&v<=5)student.quizScores[n]=v;} }
      if(body.selfChecks && typeof body.selfChecks === "object") { student.selfChecks={}; for(const [k,v] of Object.entries(body.selfChecks)){const n=Number(k);if(Number.isInteger(n)&&n>=0&&n<13&&v&&typeof v==="object"){const marks={};for(const [q,mark] of Object.entries(v.marks||{})){const qn=Number(q);if(Number.isInteger(qn)&&qn>=1&&qn<=5&&typeof mark==="boolean")marks[qn]=mark;}student.selfChecks[n]={revealed:!!v.revealed,marks};}} }
      if(body.taskProgress && typeof body.taskProgress === "object") { student.taskProgress={}; for(const [key,value] of Object.entries(body.taskProgress)){if(/^\d{1,2}-[0-3]$/.test(key)&&typeof value==="boolean")student.taskProgress[key]=value;} }
      if(body.taskNotes && typeof body.taskNotes === "object") { student.taskNotes={}; for(const [key,value] of Object.entries(body.taskNotes)){if(/^\d{1,2}-[0-3]$/.test(key)&&typeof value==="string")student.taskNotes[key]=value.slice(0,10000);} }
      if(Array.isArray(body.practices)) {
        const incoming=body.practices.slice(0,80).filter(p=>p&&validId(p.id)&&["shadowing","topic"].includes(p.kind));
        for(const item of incoming){ if(student.practices.some(p=>p.id===item.id)) continue;
          const link=typeof item.link==="string" && /^https:\/\/(www\.)?(voca\.ro|vocaroo\.com)\//i.test(item.link) ? item.link.slice(0,500) : "";
          student.practices.unshift({id:item.id,kind:item.kind,title:String(item.title||"Practice").slice(0,100),link,createdAt:new Date().toISOString(),status:item.kind==="shadowing"?"pending":"completed",lesson:Number.isInteger(item.lesson)?Math.min(12,Math.max(0,item.lesson)):0});
        }
      }
      await persist(); return json(res,200,student);
    }
    if (req.method === "GET" && url.pathname === "/api/ac/submissions") {
      if(!isAc(req)) return json(res,403,{error:"AC access code is missing or incorrect."});
      const submissions=Object.values(data.students).flatMap(student=>student.practices.filter(p=>p.kind==="shadowing"&&p.status==="pending").map(p=>({...p,studentId:student.id,studentName:student.name})));
      return json(res,200,{submissions:submissions.sort((a,b)=>b.createdAt.localeCompare(a.createdAt))});
    }
    if (req.method === "GET" && url.pathname === "/api/ac/schedule") {
      if(!isAc(req)) return json(res,403,{error:"AC access code is missing or incorrect."});
      return json(res,200,data.settings);
    }
    if (req.method === "POST" && url.pathname === "/api/ac/schedule") {
      if(!isAc(req)) return json(res,403,{error:"AC access code is missing or incorrect."});
      const body=await readBody(req); const date=String(body.courseStartDate||"");
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(`${date}T00:00:00Z`))) return json(res,400,{error:"Enter a valid course start date."});
      data.settings.courseStartDate=date; await persist(); return json(res,200,data.settings);
    }
    if (req.method === "POST" && url.pathname === "/api/ac/review") {
      if(!isAc(req)) return json(res,403,{error:"AC access code is missing or incorrect."});
      const body=await readBody(req); if(!validId(body.studentId)||!validId(body.practiceId)) return json(res,400,{error:"Student and submission identifiers are required."});
      const student=data.students[body.studentId]; const practice=student?.practices.find(p=>p.id===body.practiceId&&p.kind==="shadowing"&&p.status==="pending");
      if(!practice) return json(res,404,{error:"That recording is not waiting for review."});
      const scores=[body.fc,body.lr,body.grammar,body.pronunciation].map(Number); if(scores.some(s=>!Number.isFinite(s)||s<0||s>9)) return json(res,400,{error:"Each criterion score must be from 0 to 9."});
      const feedback={id:crypto.randomUUID(),title:practice.title,lesson:practice.lesson,fc:scores[0],lr:scores[1],grammar:scores[2],pronunciation:scores[3],overall:(scores.reduce((a,b)=>a+b,0)/4).toFixed(1),comment:String(body.comment||"").slice(0,2000),reviewedAt:new Date().toISOString()};
      student.feedback.unshift(feedback); practice.status="reviewed"; practice.feedbackId=feedback.id; await persist(); return json(res,200,{feedback});
    }
    if (req.method === "GET" && url.pathname.startsWith("/api/")) return json(res,404,{error:"API route not found."});
    serveStatic(req,res,url);
  } catch(error) { console.error(error); if(!res.headersSent) json(res,500,{error:"The server could not complete this request."}); }
});
server.listen(PORT,"0.0.0.0",()=>console.log(`SI13 MVP running at http://localhost:${PORT}`));
