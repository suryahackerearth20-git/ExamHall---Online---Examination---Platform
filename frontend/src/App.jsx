import React,{useEffect,useRef,useState} from 'react'; import {createRoot} from 'react-dom/client'; import {io} from 'socket.io-client'; import './index.css';
const URL=import.meta.env.VITE_API_URL||'http://localhost:4000';
const token=()=>sessionStorage.getItem('token');
async function api(path,body,method=body?'POST':'GET'){const r=await fetch(URL+'/api'+path,{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token()},body:body&&JSON.stringify(body)});
 const d=await r.json();if(!r.ok)throw new Error(d.error);return d}

function Login({done}){const [f,set]=useState({email:'',password:''}),[reg,setReg]=useState(false),[err,setErr]=useState('');
 const go=async e=>{e.preventDefault();try{const d=await api('/auth/'+(reg?'register':'login'),f);sessionStorage.setItem('token',d.token);done(d.user)}catch(x){setErr(x.message)}};
 return <form onSubmit={go} className="box mx-auto mt-20 max-w-sm"><h1 className="text-2xl font-bold">ExamHall</h1>
  {(reg?['name','email','password']:['email','password']).map(k=><input key={k} required type={k==='name'?'text':k} placeholder={k} onChange={e=>set({...f,[k]:e.target.value})}/>)}
  <p className="text-rose-300">{err}</p><button>{reg?'Create account':'Sign in'}</button>
  <button type="button" className="!bg-transparent" onClick={()=>setReg(!reg)}>{reg?'I have an account':'Register as student'}</button></form>}

function Camera({report}){const video=useRef(),[note,setNote]=useState('Starting camera…');
 useEffect(()=>{let stream,timer,model,dead=false,last={},away=0,missing=0;
  const flag=(t,msg)=>{setNote(msg);if(Date.now()-(last[t]||0)>15000){last[t]=Date.now();report(t)}};
  const vis=()=>document.hidden&&flag('TAB_HIDDEN','Tab switch recorded'),blur=()=>flag('WINDOW_BLUR','Leaving the window was recorded');
  document.addEventListener('visibilitychange',vis);window.addEventListener('blur',blur);
  (async()=>{try{stream=await navigator.mediaDevices.getUserMedia({video:true});if(dead)return stream.getTracks().forEach(t=>t.stop());
    video.current.srcObject=stream;stream.getVideoTracks()[0].onended=()=>flag('CAMERA_LOST','Camera disconnected')}catch{return flag('CAMERA_LOST','Camera unavailable')}
   try{const {FaceLandmarker,FilesetResolver}=await import('@mediapipe/tasks-vision');
    const files=await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
    model=await FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'VIDEO',numFaces:2});
    if(dead)return model.close();setNote('Monitoring is on');
    timer=setInterval(()=>{if(video.current.readyState<2)return;const faces=model.detectForVideo(video.current,performance.now()).faceLandmarks;
     missing=faces.length?0:missing+1;if(missing>3)flag('NO_FACE','Please stay in view');
     if(faces.length>1)flag('MULTIPLE_FACES','More than one face in view');
     const p=faces[0];if(p){const turn=(p[1].x-p[234].x)/(p[454].x-p[234].x);away=turn<.25||turn>.75?away+1:0;if(away>3)flag('LOOKING_AWAY','Please face the screen')}},1000)
   }catch{setNote('Face detection unavailable. Tab and camera checks remain on.')}})();
  return()=>{dead=true;clearInterval(timer);model?.close();stream?.getTracks().forEach(t=>t.stop());document.removeEventListener('visibilitychange',vis);window.removeEventListener('blur',blur)}},[]);
 return <div className="box"><video ref={video} autoPlay muted playsInline className="w-40 rounded"/><p className="text-amber-200">{note}</p></div>}

function Take({attempt,exit}){const [ans,setAns]=useState(attempt.answers),[i,setI]=useState(0),[marks,setMarks]=useState({}),[err,setErr]=useState('');
 const end=useRef(Date.now()+attempt.msLeft),latest=useRef(ans),[left,setLeft]=useState(attempt.msLeft),path='/attempts/'+attempt.id;latest.current=ans;
 const submit=async()=>{try{await api(path+'/submit',{answers:latest.current});exit()}catch(x){setErr(x.message)}};
 useEffect(()=>{let sent=false;const t=setInterval(()=>{const ms=end.current-Date.now();setLeft(Math.max(0,ms));if(ms<=1500&&!sent){sent=true;submit()}},500);return()=>clearInterval(t)},[]);
 useEffect(()=>{const t=setTimeout(()=>api(path,{answers:ans},'PUT').catch(x=>setErr(x.message)),700);return()=>clearTimeout(t)},[ans]);
 const q=attempt.questions[i];
 return <div className="space-y-4"><Camera report={type=>api(path+'/events',{type}).catch(()=>{})}/>
  <p className="text-xl">{Math.floor(left/60000)}:{String(Math.floor(left/1000)%60).padStart(2,'0')} left</p><p className="text-rose-300">{err}</p>
  <div className="flex flex-wrap gap-2">{attempt.questions.map((x,n)=><button key={x.id} onClick={()=>setI(n)} className={marks[x.id]?'!bg-purple-600':ans[x.id]?'!bg-emerald-700':'!bg-slate-700'}>{n+1}</button>)}</div>
  <div className="box"><h2>{q.text} ({q.marks} marks)</h2>{q.options.map(o=><label key={o} className="flex gap-2"><input type="radio" checked={ans[q.id]===o} onChange={()=>setAns({...ans,[q.id]:o})}/>{o}</label>)}
  <button onClick={()=>setMarks({...marks,[q.id]:!marks[q.id]})}>{marks[q.id]?'Unmark':'Mark for review'}</button></div>
  <button onClick={()=>confirm('Submit your exam?')&&submit()}>Submit exam</button>{err&&<button onClick={exit}>Back to exams</button>}</div>}

function Student(){const [list,setList]=useState(),[pick,setPick]=useState(),[ok,setOk]=useState(false),[att,setAtt]=useState(),[err,setErr]=useState('');
 const load=()=>api('/exams').then(setList).catch(x=>setErr(x.message));useEffect(()=>{load()},[]);
 if(att)return <Take attempt={att} exit={()=>{setAtt();setPick();setOk(false);load()}}/>;
 return <div className="space-y-3"><p className="text-rose-300">{err}</p>{!list?<p>Loading…</p>:!list.length&&<p>No exams yet.</p>}
  {list?.map(e=><div key={e.id} className="box"><h2 className="text-lg">{e.title} ({e.minutes} min, pass {e.passPct}%)</h2>
   {e.done?<p>{e.score==null?'Submitted. Result not published yet.':`Score: ${e.score}`}</p>:pick===e.id?<>
    <label className="flex gap-2"><input type="checkbox" onChange={x=>setOk(x.target.checked)}/>I agree to webcam and tab monitoring. Face checks run in my browser; only event types and times are saved for staff to review.</label>
    <button disabled={!ok} onClick={()=>api(`/exams/${e.id}/start`,{consent:true}).then(setAtt).catch(x=>setErr(x.message))}>Start exam</button></>
   :<button onClick={()=>{setPick(e.id);setOk(false)}}>Open exam</button>}</div>)}</div>}

function Staff(){const [rows,setRows]=useState([]),[alerts,setAlerts]=useState([]),[json,setJson]=useState(''),[msg,setMsg]=useState('');
 const load=()=>api('/report').then(setRows).catch(x=>setMsg(x.message));
 useEffect(()=>{load();const s=io(URL,{auth:{token:token()}});s.on('alert',a=>{setAlerts(x=>[a,...x].slice(0,20));load()});return()=>s.close()},[]);
 const sample={title:'New exam',minutes:15,passPct:50,questions:[{text:'Question',marks:1,options:['A','B'],correct:'A'}]};
 return <div className="space-y-4"><div className="box"><h2>Live alerts (for review, not proof of cheating)</h2>{alerts.map(a=><p key={a.id}>{a.student}: {a.type}</p>)}{!alerts.length&&<p>No alerts yet.</p>}</div>
  <div className="box overflow-x-auto"><h2>Attempts</h2><table className="w-full text-left"><tbody>{rows.map(r=><tr key={r.id}><td>{r.user.name}</td><td>{r.exam.title}</td><td>{r.doneAt?r.score:'In progress'}</td><td>{r.events.map(e=>e.type).join(', ')}</td>
   <td>{!r.exam.published&&<button onClick={()=>api(`/exams/${r.exam.id}/publish`,{}).then(load)}>Publish</button>}</td></tr>)}</tbody></table></div>
  <div className="box"><h2>Create exam (JSON)</h2><textarea rows="6" value={json||JSON.stringify(sample,null,1)} onChange={e=>setJson(e.target.value)}/>
   <button onClick={async()=>{try{await api('/exams',JSON.parse(json||JSON.stringify(sample)));setMsg('Exam created')}catch(x){setMsg(x.message)}}}>Create exam</button><p>{msg}</p></div></div>}

function App(){const [user,setUser]=useState();
 return <main className="mx-auto max-w-3xl p-4">{!user?<Login done={setUser}/>:<><header className="mb-4 flex justify-between"><b>ExamHall: {user.name}</b><button onClick={()=>{sessionStorage.clear();location.reload()}}>Sign out</button></header>{user.role==='STUDENT'?<Student/>:<Staff/>}</>}</main>}
createRoot(document.getElementById('root')).render(<App/>);
