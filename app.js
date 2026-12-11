const lessons = [
  { title: "IELTS Speaking overview", subtitle: "Part 1 strategy 1 · Chunking", focus: "Fluency · Pronunciation", topics: ["Work & Studies", "Weekends"], mins: 20, description: "Build a clear Part 1 answer: answer directly, choose one detail or feeling, then explain it with a reason or example.", objectives: ["Know the 3 part test format and four assessment criteria.", "Recognise six common Part 1 question types.", "Develop a direct answer with one supporting detail.", "Group words into thought chunks when speaking."], concepts: ["Direct answer", "Detail or feeling", "Reason or example", "Chunking"], quiz: true },
  { title: "Part 1: It depends", subtitle: "Fillers · Five grammar traps", focus: "Fluency · Grammar", topics: ["Transport", "Animals & Nature"], mins: 20, description: "Handle questions where your answer changes by situation, use natural thinking time, and avoid common grammar mistakes.", concepts: ["It depends", "Natural fillers", "Grammar accuracy"] },
  { title: "Spoken language", subtitle: "Paraphrasing · Consonants", focus: "Vocabulary · Pronunciation", topics: ["Home & Accommodation", "The area you live in"], mins: 20, description: "Sound more conversational by paraphrasing the question and adding a personal experience.", concepts: ["Personal stories", "Listener connection", "Paraphrasing"] },
  { title: "Word stress & sentence building", subtitle: "Tenses · Sentence structure · Checkpoint", focus: "Grammar · Pronunciation", topics: ["Clothes, Colours & Accessories", "Food"], mins: 20, description: "Use accurate tenses, build stronger sentences, and review the Part 1 skills from the first four lessons.", concepts: ["Word stress", "Verb tenses", "Complex sentences"], checkpoint: true },
  { title: "IELTS Speaking Part 3", subtitle: "Discourse markers · HESTLE", focus: "Fluency · Coherence", topics: ["Tourism", "Advertising"], mins: 25, description: "Explore the Part 3 format and organise broader answers with linking phrases and the HESTLE idea tool.", concepts: ["Part 3 format", "Discourse markers", "HE STLE idea prompts"] },
  { title: "Counter-arguments", subtitle: "Ending sounds · Connected speech", focus: "Fluency · Pronunciation", topics: ["Technology", "Education & Decision-making"], mins: 25, description: "Support an opinion, consider another point of view, and practise clear endings and connected speech.", concepts: ["Opinion → reason → counterpoint", "-s / -es", "-ed", "Linking sounds"] },
  { title: "Intonation & sentence stress", subtitle: "Review Part 3 · Checkpoint", focus: "Pronunciation · Fluency", topics: ["Environment & Wildlife", "Health"], mins: 25, description: "Make your meaning easier to follow through intonation and sentence stress, then review Part 3.", concepts: ["Intonation", "Sentence stress", "Part 3 review"], checkpoint: true },
  { title: "IELTS Speaking Part 2", subtitle: "Cue cards · Describing people", focus: "Fluency · Coherence", topics: ["Famous people", "People we admire"], mins: 30, description: "Use a clear beginning, two organised body sections, and a concise ending to talk about a person.", concepts: ["One minute of notes", "Cue card structure", "Describing people"] },
  { title: "Describing places", subtitle: "Part 2 response structure", focus: "Fluency · Coherence", topics: ["Buildings & Monuments", "Nature & Peaceful places"], mins: 30, description: "Build a memorable place description from a general introduction, concrete details, and personal experience.", concepts: ["Exterior", "Interior", "Atmosphere", "Personal connection"] },
  { title: "Describing objects", subtitle: "Useful · Special · Sentimental", focus: "Fluency · Vocabulary", topics: ["Useful & everyday objects", "Special & sentimental objects"], mins: 30, description: "Describe an object and explain how it became part of your life using specific details.", concepts: ["Object introduction", "Everyday use", "Personal meaning"] },
  { title: "Events & experiences", subtitle: "Tell a story in sequence", focus: "Fluency · Grammar", topics: ["Happy events", "Challenges, advice & decisions"], mins: 30, description: "Set the scene, tell events in time order, and show how the experience made you feel.", concepts: ["Context", "Sequence", "Feelings", "Past tenses"] },
  { title: "Favourite & abstract topics", subtitle: "Books · Films · Sports", focus: "Fluency · Vocabulary", topics: ["Books & Films", "Sports"], mins: 30, description: "Turn a broad topic into specific details and reuse a prepared idea across related cue cards.", concepts: ["Abstract to concrete", "Two specific details", "Idea reuse"] },
  { title: "Difficult topics & exam strategy", subtitle: "Thinking time · Full mock test", focus: "Integrated review", topics: ["A historical period", "A rule"], mins: 30, description: "Stay composed when a cue card feels unfamiliar, ask for clarification when needed, and bring all three parts together in a mock test.", concepts: ["Stalling naturally", "Clarification", "Full 3 part mock test"], checkpoint: true }
];

const lesson1Quiz = [
  { q: "Which set lists all four IELTS Speaking assessment criteria?", options: ["Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation", "Vocabulary, Listening, Reading, Writing", "Fluency, Accent, Speed, Confidence"], answer: 0 },
  { q: "“Would you like to live in a big city?” is which Part 1 question type?", options: ["Types of", "Would / hypothetical", "Basic description"], answer: 1 },
  { q: "In the sample about reading on the bus, what is the supporting detail?", options: ["The speaker likes reading", "Reading is the best hobby", "They read on the bus on the way to work"], answer: 2 },
  { q: "What makes answer B about Hue stronger than answer A?", options: ["It gives a direct answer, one detail, and a personal example", "It repeats the question more clearly", "It uses more place names"], answer: 0 },
  { q: "Choose a natural chunking pattern for: “When I have some free time I usually go to a small café near my house to read.”", options: ["When I / have / some free / time I usually / go to a small café", "When I have some free time / I usually go / to a small café / near my house / to read", "When / I have some / free time I / usually go to / a small café near"], answer: 1 }
];

const KEY = "tra-ielts-si13-mvp-v1";
const STUDENT_ID_KEY = "tra-ielts-si13-student-id";
const API_ENABLED = location.protocol === "http:" || location.protocol === "https:";
let courseContent={lessons:[]};
let activeLessonIndex=0;
let activeLessonTab="theory";
let activeTheoryStep=0;
const courseContentReady=API_ENABLED?fetch("course-content.json").then(r=>r.ok?r.json():{lessons:[]}).then(d=>{courseContent=d;for(const [i,entry] of (d.lessons||[]).entries()){if(lessons[i]){lessons[i].sourceTitle=entry.title;lessons[i].sourceSubtitle=entry.subtitle;}}updateStats();}).catch(()=>{}):Promise.resolve();
const STUDENT_ID = (() => { let id=localStorage.getItem(STUDENT_ID_KEY); if(!id){id=crypto.randomUUID();localStorage.setItem(STUDENT_ID_KEY,id);} return id; })();
const starterState = { completed: [], quizScores: {}, selfChecks:{}, taskProgress:{}, taskNotes:{}, practices: [], feedback: [], role: "student", currentLesson: 0, courseStartDate:new Date().toLocaleDateString("en-CA") };
let state;
try { state = { ...starterState, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { state = { ...starterState }; }
state.studentId=STUDENT_ID;
let toastTimer;
let remoteSubmissions=[];
let apiSaveChain=Promise.resolve();
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
function save() {
  localStorage.setItem(KEY, JSON.stringify(state)); updateStats();
  if(API_ENABLED){
    const payload={completed:state.completed,quizScores:state.quizScores,selfChecks:state.selfChecks,taskProgress:state.taskProgress,taskNotes:state.taskNotes,practices:state.practices};
    apiSaveChain=apiSaveChain.then(()=>fetch(`/api/student?id=${encodeURIComponent(STUDENT_ID)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)})).catch(()=>{});
  }
}
async function syncStudent() {
  if(!API_ENABLED)return;
  try {
    const response=await fetch(`/api/student?id=${encodeURIComponent(STUDENT_ID)}`,{cache:"no-store"}); if(!response.ok)return;
    const remote=await response.json();
    const scheduleChanged=!!remote.courseStartDate&&remote.courseStartDate!==state.courseStartDate;
    state={...state,completed:remote.completed||[],quizScores:remote.quizScores||{},selfChecks:remote.selfChecks||state.selfChecks||{},taskProgress:remote.taskProgress||{},taskNotes:remote.taskNotes||{},practices:remote.practices||[],feedback:remote.feedback||[],courseStartDate:remote.courseStartDate||state.courseStartDate,studentId:STUDENT_ID};
    localStorage.setItem(KEY,JSON.stringify(state)); $("#student-label").textContent=remote.name||"Student"; updateStats();
    if($("#lesson-view").classList.contains("active-view")){if(scheduleChanged)renderLessonWorkspace(activeLessonIndex,activeLessonTab);else renderLessonFeedback();}
    if($("#results-view").classList.contains("active-view"))renderStudentFeedback();
  }catch{/* Keep the local preview usable when the shared server is offline. */}
}
function escapeHtml(value = "") { return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c])); }
function localDate(value=new Date()){return `${value.getFullYear()}-${String(value.getMonth()+1).padStart(2,"0")}-${String(value.getDate()).padStart(2,"0")}`;}
function plusDays(date,days){const [y,m,d]=date.split("-").map(Number);const value=new Date(y,m-1,d);value.setDate(value.getDate()+days);return localDate(value);}
function shortDate(date){const [y,m,d]=date.split("-").map(Number);return new Intl.DateTimeFormat("en",{month:"short",day:"numeric"}).format(new Date(y,m-1,d));}
function lessonOpenDate(index){return plusDays(state.courseStartDate||localDate(),index*4);}
function taskOpenDate(index,task){return plusDays(state.courseStartDate||localDate(),index*4+task);}
function isLessonUnlocked(index){return localDate()>=lessonOpenDate(index);}
function isTaskUnlocked(index,task){return localDate()>=taskOpenDate(index,task);}
function lessonDisplayTitle(index){return lessons[index]?.sourceTitle||lessons[index]?.title||"Lesson";}
function lessonDisplaySubtitle(index){return lessons[index]?.sourceSubtitle||lessons[index]?.subtitle||"";}
function dateLabel(value) { return new Intl.DateTimeFormat("en", { month:"short", day:"numeric", hour:"numeric", minute:"2-digit" }).format(new Date(value)); }
function showToast(message) { const toast = $("#toast"); toast.textContent = message; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2300); }
function updateStats() {
  const done = new Set(state.completed);
  $("#completed-lessons").innerHTML = `${done.size} <small>/ 13</small>`;
  $("#progress-percent").textContent = `${Math.round(done.size / 13 * 100)}%`;
  $("#practice-count").textContent = state.practices.length;
  $("#feedback-dot").classList.toggle("show", state.feedback.length > 0);
  renderLessons();
}
function renderLessons() {
  const list = $("#lesson-list");
  if (!list) return;
  list.innerHTML = lessons.map((lesson, index) => {
    const complete = state.completed.includes(index);
    const score = state.quizScores[index];
    const unlocked=isLessonUnlocked(index);
    const status = complete ? "Completed" : unlocked ? (index === state.currentLesson ? "In progress" : "Available") : `Opens ${shortDate(lessonOpenDate(index))}`;
    return `<button class="lesson-card ${complete ? "completed" : ""} ${index === state.currentLesson ? "selected" : ""} ${unlocked?"":"locked"}" data-lesson="${index}" ${unlocked?"":"disabled"}>
      <span class="lesson-num">${complete ? "✓" : String(index + 1).padStart(2,"0")}</span><span class="lesson-info"><strong>${escapeHtml(lessonDisplayTitle(index))}</strong><small>${escapeHtml(lessonDisplaySubtitle(index))}</small></span><span class="lesson-status">${score != null && index === 0 ? `${score}/5` : status}</span></button>`;
  }).join("");
  $$(".lesson-card", list).forEach(card => card.addEventListener("click", () => selectLesson(Number(card.dataset.lesson))));
  renderPreview(state.currentLesson);
}
function renderPreview(index) {
  const lesson = lessons[index]; const preview = $("#lesson-preview");
  const unlocked=isLessonUnlocked(index);
  preview.innerHTML = `<div class="preview-top"><span>LESSON ${String(index + 1).padStart(2,"0")}</span><span class="preview-tag">${lesson.mins} MIN</span></div>
    <h3>${escapeHtml(lessonDisplayTitle(index))}</h3><p class="preview-subtitle">${escapeHtml(lessonDisplaySubtitle(index))}</p><p class="preview-desc">${escapeHtml(lesson.description)}</p>
    <div class="preview-topics">${lesson.topics.map(t => `<span>${escapeHtml(t)}</span>`).join("")}</div><div class="preview-meta"><span>${escapeHtml(lesson.focus)}</span><span>${state.completed.includes(index) ? "✓ Completed" : "4 tasks"}</span></div>
    ${unlocked?`<button class="button preview-button" id="preview-open">Open lesson theory <span> ↗</span></button>`:`<div class="preview-locked">Theory and tasks open ${shortDate(lessonOpenDate(index))}</div>`}`;
  if(unlocked)$("#preview-open").addEventListener("click", () => openLesson(index));
}
function selectLesson(index) { state.currentLesson = index; save(); }
function switchView(name) {
  $$(".view").forEach(v => v.classList.remove("active-view"));
  const target = $(`#${name}-view`); if (target) target.classList.add("active-view");
  $$(".nav-item").forEach(btn => btn.classList.toggle("active", btn.dataset.view === name));
  $("#crumb-current").textContent = ({ course:"Overview", lesson:"Lesson", practice:"Practice log", results:"Feedback", ac:"Coach review" })[name] || "Overview";
  if (name === "practice") renderPractices();
  if (name === "results") renderStudentFeedback();
  if (name === "ac") renderAcQueue();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
async function openLesson(index) {
  await courseContentReady;
  if(!isLessonUnlocked(index)){showToast(`This lesson opens on ${shortDate(lessonOpenDate(index))}.`);return;}
  state.currentLesson = index; activeLessonIndex=index; activeLessonTab="theory"; activeTheoryStep=0; save();
  renderLessonWorkspace(index,"theory");
  switchView("lesson");
}
function renderSourceText(text){return escapeHtml(text).replace(/\n/g,"<br>").replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noreferrer">$1 ↗</a>');}
function renderSourceLinks(links=[]){return links.map(link=>{try{const url=new URL(link.url);if(!["https:","http:"].includes(url.protocol))return "";return `<a class="si13-link" href="${escapeHtml(url.href)}" target="_blank" rel="noreferrer">${escapeHtml(link.label)} ↗</a>`;}catch{return "";}}).join(" ");}
function renderSourceBlock(block){
  if(block.type==="heading")return `<h${Math.min(4,Math.max(2,block.level+1))} class="si13-heading">${renderSourceText(block.text)}${renderSourceLinks(block.links)}</h${Math.min(4,Math.max(2,block.level+1))}>`;
  if(block.type==="table")return `<div class="source-table-wrap"><table class="source-table"><tbody>${block.rows.map((row,i)=>`<tr>${row.map(cell=>i===0?`<th>${renderSourceText(cell)}</th>`:`<td>${cell?renderSourceText(cell):"&nbsp;"}</td>`).join("")}</tr>`).join("")}</tbody></table>${renderSourceLinks(block.links)}</div>`;
  return `<p class="si13-paragraph">${renderSourceText(block.text)}${renderSourceLinks(block.links)}</p>`;
}
function renderSourceBlocks(blocks){
  const isVocarooSubmissionTable=block=>{if(block.type!=="table"||!block.rows?.length)return false;const header=block.rows[0].map(cell=>String(cell).normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().trim());return header.includes("phan")&&header.includes("link vocaroo")&&header.some(cell=>cell.startsWith("ac chu"));};
  const visible=[],answers=[];for(const block of blocks||[]){if(isVocarooSubmissionTable(block))continue;(block.answerKey?answers:visible).push(block);}
  return `<div class="si13-content">${visible.map(renderSourceBlock).join("")}</div>${answers.length?`<details class="source-answer-key"><summary>Đáp án · Show answer key after trying</summary><div class="si13-content">${answers.map(renderSourceBlock).join("")}</div></details>`:""}`;
}
function splitTheorySections(blocks=[]){const sections=[];let current=null;for(const block of blocks){if(block.type==="heading"&&block.level<=2){if(current?.blocks.length)sections.push(current);current={title:block.text,blocks:[]};}else{if(!current)current={title:"Introduction",blocks:[]};current.blocks.push(block);}}if(current?.blocks.length)sections.push(current);return sections.length?sections:[{title:"Lesson theory",blocks}];}
function renderLessonWorkspace(index,tab){
  const lesson=lessons[index],source=courseContent.lessons?.[index];
  if(!source){$("#lesson-content").innerHTML=`<div class="lesson-hero"><div><div class="eyebrow">LESSON ${index+1}</div><h1>${escapeHtml(lessonDisplayTitle(index))}</h1><p>Course content is loading. Refresh this page after the SI13 content file is available.</p></div></div>`;return;}
  const taskIndex=tab.startsWith("task-")?Number(tab.slice(5)):null;
  const tabs=`<div class="lesson-tabs"><button class="lesson-tab ${tab==="theory"?"active":""}" data-section="theory">Theory</button>${source.tasks.map((task,i)=>{const unlocked=isTaskUnlocked(index,i);const complete=state.taskProgress?.[`${index}-${i}`];return `<button class="lesson-tab ${tab===`task-${i}`?"active":""} ${unlocked?"":"locked"}" data-section="task-${i}" ${unlocked?"":"disabled"}><span>Pre-task ${i+1}</span><small>${complete?"✓ Complete":unlocked?"Available":`Opens ${shortDate(taskOpenDate(index,i))}`}</small></button>`;}).join("")}</div>`;
  let panel="";
  if(tab==="theory"){const sections=splitTheorySections(source.theory);activeTheoryStep=Math.max(0,Math.min(activeTheoryStep,sections.length-1));const section=sections[activeTheoryStep];panel=`<article class="panel source-lesson-theory"><div class="source-section-heading"><span class="activity-type">A · LÝ THUYẾT</span><span class="source-time">Mục ${activeTheoryStep+1} / ${sections.length}</span></div><div class="theory-progress" aria-label="Theory progress">${sections.map((_,i)=>`<span class="${i<=activeTheoryStep?"done":""}"></span>`).join("")}</div><h2 class="theory-step-title">${escapeHtml(section.title)}</h2><div class="si13-content">${section.blocks.map(renderSourceBlock).join("")}</div><div class="theory-step-footer"><button class="button theory-nav-button" data-theory-prev ${activeTheoryStep===0?"disabled":""}>← Mục trước</button><span class="helper-text">Đọc lần lượt từng mục</span><button class="button button-primary" data-theory-next>${activeTheoryStep===sections.length-1?"Hoàn tất lý thuyết":"Mục tiếp theo"}<span>→</span></button></div>${activeTheoryStep===sections.length-1?`<div class="theory-start-note">Bạn đã hoàn tất lý thuyết. Chọn pre-task đã mở phía trên; các pre-task tiếp theo sẽ mở theo lịch.</div>`:""}</article>`;}
  else if(taskIndex!=null&&!isTaskUnlocked(index,taskIndex))panel=`<article class="panel locked-task-panel"><span class="locked-icon">◷</span><h2>This pre-task isn’t open yet</h2><p>It opens on <b>${shortDate(taskOpenDate(index,taskIndex))}</b>. You can return to the lesson theory while you wait.</p><button class="button button-primary" data-section="theory">Back to theory</button></article>`;
  else if(taskIndex!=null){
    const task=source.tasks[taskIndex];let taskBlocks=task.blocks||[];let quizPanel="";
    if(index===0&&taskIndex===0){const checkAt=taskBlocks.findIndex(b=>b.text==="① Kiểm tra hiểu bài");const shadowAt=taskBlocks.findIndex(b=>b.text==="② Shadowing");const intro=checkAt>=0?taskBlocks.slice(0,checkAt):[];taskBlocks=shadowAt>=0?taskBlocks.slice(shadowAt):[];quizPanel=`${renderSourceBlocks(intro)}${renderQuickCheck()}`;}
    else if(taskIndex===0&&source.selfCheck?.length){taskBlocks=taskBlocks.filter(block=>!block.answerKey);quizPanel=renderSelfCheck(index,source.selfCheck);}
    const savedNote=state.taskNotes?.[`${index}-${taskIndex}`]||"";
    const notesPanel=taskIndex===1||taskIndex===2?`<article class="panel task-work-panel"><h2 class="panel-title">Your work</h2><p class="panel-intro">Add your vocabulary sentences, brainstorming keywords, or practice links here. This is saved to your student record.</p><label class="field-label" for="task-notes">My notes and answer</label><textarea id="task-notes" class="comment-field" placeholder="Write your answer or brainstorm keywords…">${escapeHtml(savedNote)}</textarea><button class="button" id="save-task-notes" style="background:#eef1e9;color:#3d5947;margin-top:8px">Save my work</button></article>`:"";
    const recordingPanel=taskIndex===0?`<article class="panel upload-panel"><h2 class="panel-title">Shadowing recording</h2><p class="panel-intro">Practise the lesson audio, then paste your Vocaroo link here to send it to your AC.</p><label class="field-label" for="vocaroo-link">Paste Vocaroo link</label><input id="vocaroo-link" class="text-field" type="url" inputmode="url" placeholder="Paste https://voca.ro/… here"/><p class="field-help">Record at <a href="https://vocaroo.com" target="_blank" rel="noreferrer">Vocaroo ↗</a>.</p><button class="button button-primary" id="submit-recording">Send to AC for review <span>→</span></button><div id="lesson-feedback"></div></article>`:"";
    const completed=!!state.taskProgress?.[`${index}-${taskIndex}`];
    panel=`<div class="task-title-row"><div><span class="activity-type">B · PRE-CLASS TASK ${taskIndex+1}</span><h2>${escapeHtml(task.title)}</h2><p>One task a day · ${lesson.mins} minutes</p></div><span class="task-date-pill">Open since ${shortDate(taskOpenDate(index,taskIndex))}</span></div><article class="panel source-task-panel">${quizPanel}${renderSourceBlocks(taskBlocks)}</article>${notesPanel}${recordingPanel}<div class="task-finish-row"><label class="finish-check"><input id="task-finished" type="checkbox" ${completed?"checked":""}/><span>Mark this pre-task complete</span></label><span class="helper-text">The next task opens on its scheduled day.</span></div>`;
  }
  activeLessonIndex=index;activeLessonTab=tab;
  $("#lesson-content").innerHTML=`<div class="lesson-hero"><div><div class="eyebrow"><span class="eyebrow-line"></span> LESSON ${String(index+1).padStart(2,"0")}</div><h1>${escapeHtml(lessonDisplayTitle(index))}<br/><span>${escapeHtml(lessonDisplaySubtitle(index))}</span></h1><p>${escapeHtml(lesson.description)}</p></div><span class="lesson-tag">${lesson.mins} MIN · ${escapeHtml(lesson.focus)}</span></div>${tabs}<div class="lesson-workspace-content">${panel}</div>`;
  renderLessonFeedback();
  $$(".lesson-tab").forEach(button=>button.addEventListener("click",()=>renderLessonWorkspace(index,button.dataset.section)));
  $("[data-section='theory']:not(.lesson-tab)")?.addEventListener("click",()=>renderLessonWorkspace(index,"theory"));
  $("[data-theory-prev]")?.addEventListener("click",()=>{activeTheoryStep=Math.max(0,activeTheoryStep-1);renderLessonWorkspace(index,"theory");window.scrollTo({top:0,behavior:"smooth"});});
  $("[data-theory-next]")?.addEventListener("click",()=>{const sections=splitTheorySections(source.theory);if(activeTheoryStep<sections.length-1){activeTheoryStep++;renderLessonWorkspace(index,"theory");window.scrollTo({top:0,behavior:"smooth"});}else if(isTaskUnlocked(index,0)){renderLessonWorkspace(index,"task-0");window.scrollTo({top:0,behavior:"smooth"});}else showToast(`Theory complete. Pre-task 1 opens ${shortDate(taskOpenDate(index,0))}.`);});
  if(index===0&&taskIndex===0&&$("#quiz-form"))$("#quiz-form").addEventListener("submit",submitQuiz);
  $$("[data-selfcheck-reveal]").forEach(button=>button.addEventListener("click",()=>{state.selfChecks[index]={...(state.selfChecks[index]||{}),revealed:true};save();renderLessonWorkspace(index,tab);}));
  $$("[data-selfcheck-mark]").forEach(button=>button.addEventListener("click",()=>{const item=state.selfChecks[index]||{revealed:true,marks:{}};item.marks={...(item.marks||{}),[button.dataset.selfcheckMark]:button.dataset.mark==="correct"};state.selfChecks[index]=item;save();renderLessonWorkspace(index,tab);}));
  if(taskIndex===0&&$("#submit-recording"))$("#submit-recording").addEventListener("click",submitRecording);
  $("#save-task-notes")?.addEventListener("click",()=>{state.taskNotes[`${index}-${taskIndex}`]=$("#task-notes").value;save();showToast("Your work has been saved.");});
  $("#task-finished")?.addEventListener("change",event=>markTaskComplete(index,taskIndex,event.target.checked));
}
function renderQuickCheck(){return `<article class="panel quick-check-panel"><h2 class="panel-title">Quick check</h2><p class="panel-intro">Try the questions before revealing the answer key. Your result is saved on this device.</p><form id="quiz-form">${lesson1Quiz.map((item,i)=>`<div class="quiz-question"><p>${i+1}. ${escapeHtml(item.q)}</p>${item.options.map((option,j)=>`<label class="answer-option"><input type="radio" name="q${i}" value="${j}"/><span>${escapeHtml(option)}</span></label>`).join("")}</div>`).join("")}<div class="quiz-actions"><span class="helper-text">Self-scored from the SI13 lesson check.</span><button type="submit" class="button button-primary">Submit answers <span>→</span></button></div></form><div id="quiz-result" class="quiz-result ${state.quizScores[0]!=null?"visible":""}">${state.quizScores[0]!=null?`<strong>${state.quizScores[0]} / 5 — saved</strong>Your latest Lesson 1 score is recorded.`:""}</div></article>`;}
function renderSelfCheck(index,items){const saved=state.selfChecks[index]||{revealed:false,marks:{}};const score=Object.values(saved.marks||{}).filter(Boolean).length;return `<article class="panel self-check-panel"><h2 class="panel-title">Knowledge check</h2><p class="panel-intro">Try each question first. Reveal the SI13 answer key when you’re ready, then mark your own result.</p>${items.map(item=>`<div class="self-check-item"><p><b>${item.number}.</b> ${renderSourceText(item.prompt)}</p>${saved.revealed?`<div class="self-check-answer"><b>SI13 answer</b><div>${renderSourceText(item.answer)}</div></div><div class="self-check-actions"><button type="button" class="button self-check-mark ${saved.marks?.[item.number]===true?"selected":""}" data-selfcheck-mark="${item.number}" data-mark="correct">I got it</button><button type="button" class="button self-check-mark ${saved.marks?.[item.number]===false?"selected":""}" data-selfcheck-mark="${item.number}" data-mark="review">Review again</button></div>`:`<div class="self-check-hidden">Answer before revealing the key.</div>`}</div>`).join("")}${saved.revealed?`<div class="self-check-score"><b>Your self-score: ${score} / ${items.length}</b><span>Saved with your student progress</span></div>`:`<button type="button" class="button button-primary" data-selfcheck-reveal>Show answers to self-score <span>→</span></button>`}</article>`;}
function markTaskComplete(index,task,complete){const key=`${index}-${task}`;state.taskProgress[key]=complete;if(complete&&[0,1,2,3].every(i=>state.taskProgress[`${index}-${i}`])&&!state.completed.includes(index))state.completed.push(index);if(!complete)state.completed=state.completed.filter(i=>i!==index);save();showToast(complete?"Pre-task marked complete.":"Pre-task marked incomplete.");}
function renderLessonOverview(lesson, index) {
  $("#lesson-content").innerHTML = `<div class="lesson-hero"><div><div class="eyebrow"><span class="eyebrow-line"></span> LESSON ${String(index + 1).padStart(2,"0")}</div><h1>${escapeHtml(lesson.title)}<br /><span>${escapeHtml(lesson.subtitle)}</span></h1><p>${escapeHtml(lesson.description)}</p></div><span class="lesson-tag">${lesson.mins} MIN · ${escapeHtml(lesson.focus)}</span></div>
    <div class="lesson-inner"><div><article class="panel"><h2 class="panel-title">What you’ll practise</h2><p class="panel-intro">This module follows the SI13 lesson plan: theory, two topic tasks, a review task, and a live session with your teacher.</p><div class="objective-list">${lesson.concepts.map((item,i)=>`<div class="objective"><b>0${i+1}</b>${escapeHtml(item)}</div>`).join("")}</div><details class="accordion" open><summary>Lesson activities</summary><div class="accordion-body"><ul><li>Read the lesson theory and watch the class video if available.</li><li>Complete a short understanding check and shadowing practice.</li><li>Read input for ${lesson.topics.map(escapeHtml).join(" and ")}, learn vocabulary, then brainstorm and practise speaking.</li><li>Record a Vocaroo shadowing link for your AC and revisit feedback in the review task.</li></ul></div></details></article>
    <article class="panel"><h2 class="panel-title">Practice checklist</h2><p class="panel-intro">Track your progress through this lesson. Your checklist is saved in this browser.</p><div class="task-list">${["Read the lesson theory", "Complete the understanding check", "Practise both speaking topics", "Submit a shadowing recording"].map((task,i)=>`<label class="task-row"><input class="task-check" type="checkbox" data-task="${index}-${i}" ${getTask(index,i)?"checked":""}/><span><b>${task}</b><span>${i===3?"Share your Vocaroo link with the AC":"Mark this step when you finish"}</span></span><em>${i===3?"AC review":"Self-study"}</em></label>`).join("")}</div><div style="margin-top:14px"><button class="button button-primary" id="mark-complete">Mark lesson complete <span>✓</span></button></div></article></div>
    <aside><article class="panel"><h2 class="panel-title">Topics</h2><p class="panel-intro">From the SI13 pre-class practice tasks</p><div class="preview-topics">${lesson.topics.map(t=>`<span style="color:#53705c;border-color:#dce3d8">${escapeHtml(t)}</span>`).join("")}</div><div class="feedback-preview"><b>AC review</b>ACs give detailed shadowing feedback on accuracy, ending sounds, and chunking. Comments are shown here after review.</div></article><article class="panel"><h2 class="panel-title">Assessment focus</h2><p class="panel-intro">${escapeHtml(lesson.focus)}</p>${lesson.concepts.map(c=>`<div class="vocab-chip" style="margin:6px 0">${escapeHtml(c)}</div>`).join("")}</article></aside></div>`;
  $$(".task-check").forEach(box => box.addEventListener("change", () => setTask(box.dataset.task,box.checked)));
  $("#mark-complete").addEventListener("click", () => markComplete(index));
}
function renderLessonOne(lesson) {
  $("#lesson-content").innerHTML = `<div class="lesson-hero"><div><div class="eyebrow"><span class="eyebrow-line"></span> LESSON 01 · ${lesson.mins} MINUTES</div><h1>IELTS Speaking<br /><span>Part 1 strategy 1 · Chunking</span></h1><p>${escapeHtml(lesson.description)}</p></div><span class="lesson-tag">START HERE</span></div>
  <div class="lesson-inner"><div><article class="panel"><h2 class="panel-title">Today’s learning goals</h2><p class="panel-intro">By the end of this lesson, you can:</p><div class="objective-list">${lesson.objectives.map((item,i)=>`<div class="objective"><b>0${i+1}</b>${escapeHtml(item)}</div>`).join("")}</div>
    <details class="accordion" open><summary>IELTS Speaking: the 3 parts</summary><div class="accordion-body">The Speaking test takes about 11–14 minutes. Part 1 covers familiar topics (4–5 minutes); Part 2 gives you one minute to prepare before a 1–2 minute talk; Part 3 explores broader questions (4–5 minutes).<br /><br /><b>Four assessment criteria:</b> Fluency &amp; Coherence, Lexical Resource, Grammatical Range &amp; Accuracy, and Pronunciation.</div></details>
    <details class="accordion"><summary>Part 1 answers: answer, add a detail, develop it</summary><div class="accordion-body"><ul><li><b>Step 1:</b> answer the question directly.</li><li><b>Step 2:</b> choose one detail (who, what, when, where) or one feeling.</li><li><b>Step 3:</b> explain the idea or add a personal example.</li></ul><b>Example:</b> “Do you prefer to study in the mornings or afternoons?” → “I’m a morning learner. I study at a cosy café near home because the quiet atmosphere helps me focus.”</div></details>
    <details class="accordion"><summary>Chunking: speak in thought groups</summary><div class="accordion-body">A chunk is a group of words that belongs together. Join the words inside a thought group and pause briefly between groups. For example: <b>When I have some free time / I usually go / to a small café / near my house / to read.</b></div></details>
    <details class="accordion"><summary>Video and lesson references</summary><div class="accordion-body"><a href="https://youtu.be/tkZxa6IKGWA" target="_blank" rel="noreferrer">Watch the Lesson 1 video ↗</a><br /><br />Content adapted from the SI13 lesson document. The original course also includes a Vocaroo shadowing exercise and the Week 01 topics shown below.</div></details></article>
    <article class="panel" id="quick-check"><h2 class="panel-title">Quick check</h2><p class="panel-intro">Answer all five questions, then submit to see your score and explanations.</p><form id="quiz-form">${lesson1Quiz.map((item,i)=>`<div class="quiz-question"><p>${i+1}. ${escapeHtml(item.q)}</p>${item.options.map((o,j)=>`<label class="answer-option"><input type="radio" name="q${i}" value="${j}"/><span>${escapeHtml(o)}</span></label>`).join("")}</div>`).join("")}<div class="quiz-actions"><span class="helper-text">Your result is saved to this device.</span><button type="submit" class="button button-primary">Submit answers <span>→</span></button></div></form><div id="quiz-result" class="quiz-result"></div></article>
    <article class="panel"><h2 class="panel-title">Vocabulary to keep</h2><p class="panel-intro">Useful emotion words from the SI13 lesson. Try adding one to your next answer.</p><div class="vocab-grid">${[["Grateful","thankful"],["Relieved","less worried"],["Overwhelmed","having too much to deal with"],["Inspired","feeling motivated by something"],["Confident","sure of your ability"],["Perplexed","confused"]].map(([w,m])=>`<div class="vocab-chip"><b>${w}</b>${m}</div>`).join("")}</div></article></div>
  <aside><article class="panel upload-panel"><h2 class="panel-title">Shadowing submission</h2><p class="panel-intro">Practise the sample aloud, then paste your best Vocaroo link. Your AC will review pronunciation accuracy, ending sounds, and chunking.</p><div class="feedback-preview"><b>Shadowing text</b>Do you prefer to study in the mornings or in the afternoons? I am totally a morning learner. Every day after waking up, I spend most of my morning in a cosy café learning, because there is just something about the tranquil atmosphere that really boosts my focus and productivity.</div><label class="field-label" for="vocaroo-link">Vocaroo recording link</label><input id="vocaroo-link" class="text-field" type="url" placeholder="https://voca.ro/…"/><p class="field-help">Record at <a href="https://vocaroo.com" target="_blank" rel="noreferrer">Vocaroo ↗</a>. Practise at least twice and share your strongest recording.</p><button class="button button-primary" id="submit-recording">Send to AC for review <span>→</span></button></article>
  <article class="panel"><h2 class="panel-title">Your task plan</h2><p class="panel-intro">The course suggests one focused task a day.</p><div class="task-list">${[["Read the theory","10 min"],["Understanding check + shadowing","10 min"],["Work & Studies topic","20 min"],["Weekends topic","20 min"],["Review and practise again","20 min"]].map(([a,b],i)=>`<label class="task-row"><input class="task-check" type="checkbox" data-task="0-${i}" ${getTask(0,i)?"checked":""}/><span><b>${a}</b><span>Lesson 1 · SI13</span></span><em>${b}</em></label>`).join("")}</div></article>
  <article class="panel"><h2 class="panel-title">Speaking topics</h2><p class="panel-intro">Use the SI13 topics to practise your answer aloud.</p>${["Work & Studies","Weekends"].map((topic,i)=>`<div style="border-top:1px solid var(--line);padding:10px 0"><b style="font:700 10px Manrope">${topic}</b><p style="font-size:9px;color:#87928a;line-height:1.55;margin:7px 0">${i===0?"What subjects are you studying? · Do you enjoy it? · Morning or afternoon? · Anything you dislike?":"What do you do at weekends? · What did you do last weekend? · Who do you spend time with? · How do you relax?"}</p><button class="button" style="background:#eef1e9;color:#3d5947" data-practice="${topic}">Log topic practice</button></div>`).join("")}</article>
  <article class="panel"><h2 class="panel-title">Coach feedback</h2><div id="lesson-feedback" class="feedback-preview">No feedback yet. After your AC reviews your recording, their scores and notes will show here.</div></article></aside></div>`;
  $("#quiz-form").addEventListener("submit", submitQuiz);
  $("#submit-recording").addEventListener("click", submitRecording);
  $$("[data-practice]").forEach(btn=>btn.addEventListener("click",()=>logTopicPractice(btn.dataset.practice)));
  $$(".task-check").forEach(box=>box.addEventListener("change",()=>setTask(box.dataset.task,box.checked)));
  renderLessonFeedback();
}
function submitQuiz(event) {
  event.preventDefault();
  const answers = lesson1Quiz.map((_,i)=>$( `input[name="q${i}"]:checked`, event.currentTarget)?.value);
  if (answers.some(answer => answer == null)) { showToast("Answer all five questions to see your score."); return; }
  const score = answers.reduce((total,answer,i)=>total+(Number(answer)===lesson1Quiz[i].answer?1:0),0);
  state.quizScores[activeLessonIndex]=score; save();
  const res=$("#quiz-result"); res.classList.add("visible"); res.innerHTML=`<strong>${score} / 5 ${score===5?"— great work":"— review and try again"}</strong>${score===5?"You’ve got the key Lesson 1 ideas. Your score is saved; finish the remaining pre-task steps to complete the lesson.":"Check the theory and hidden answer key, then try again. Your latest score is saved."}`;
  renderLessonFeedback(); showToast("Your quick check has been scored.");
}
function submitRecording() {
  const link=$("#vocaroo-link").value.trim();
  if (!/^https?:\/\//i.test(link) || !/voca\.ro|vocaroo\.com/i.test(link)) { showToast("Add a valid Vocaroo link first."); $("#vocaroo-link").focus(); return; }
  state.practices.unshift({id:crypto.randomUUID(),kind:"shadowing",title:`Lesson ${activeLessonIndex+1} · Shadowing`,link,createdAt:new Date().toISOString(),status:"pending",lesson:activeLessonIndex}); save();
  $("#vocaroo-link").value=""; showToast("Sent to your AC for review.");
}
function logTopicPractice(topic) {
  state.practices.unshift({id:crypto.randomUUID(),kind:"topic",title:`Lesson 1 · ${topic}`,createdAt:new Date().toISOString(),status:"completed",lesson:0}); save(); showToast(`${topic} practice added to your log.`);
}
function taskMap(){try{return JSON.parse(localStorage.getItem(`${KEY}-tasks`)||"{}")}catch{return {}}}
function getTask(lesson,index){return !!taskMap()[`${lesson}-${index}`]}
function setTask(key,checked){const tasks=taskMap();tasks[key]=checked;localStorage.setItem(`${KEY}-tasks`,JSON.stringify(tasks));}
function markComplete(index){if(!state.completed.includes(index))state.completed.push(index);save();showToast(`Lesson ${index+1} marked complete.`);}
function renderPractices() {
  const root=$("#practice-list");
  if(!state.practices.length){root.innerHTML=emptyState("⌁","Your practice starts here","Submit a Vocaroo link or log a topic practice from a lesson. Your work will appear here.");return;}
  root.innerHTML=state.practices.map(p=>`<article class="activity-card"><div class="activity-card-head"><span class="activity-type">${p.kind==="shadowing"?"Shadowing recording":"Speaking topic"}</span><span class="status-pill ${p.status==="pending"?"pending":""}">${p.status==="pending"?"Waiting for AC":"Practised"}</span></div><h3>${escapeHtml(p.title)}</h3><p>${dateLabel(p.createdAt)}</p>${p.link?`<a class="activity-link" href="${escapeHtml(p.link)}" target="_blank" rel="noreferrer">${escapeHtml(p.link)} ↗</a>`:""}</article>`).join("");
}
function emptyState(icon,title,copy){return `<div class="empty-state"><span>${icon}</span><h3>${title}</h3><p>${copy}</p></div>`;}
function renderStudentFeedback(){const root=$("#student-feedback");if(!state.feedback.length){root.innerHTML=emptyState("✳","Your coach notes will appear here","When your AC reviews a Vocaroo submission, you’ll see their four criterion scores and notes here.");return;}root.innerHTML=state.feedback.map(feedbackCard).join("");}
function feedbackCard(f){return `<article class="feedback-card"><div class="feedback-card-head"><div><span class="activity-type">AC REVIEW · ${dateLabel(f.reviewedAt)}</span><h3 style="font:800 13px Manrope;margin:10px 0 2px">${escapeHtml(f.title)}</h3></div><span class="feedback-score">${escapeHtml(f.overall)}<small style="font:500 9px 'DM Sans';color:#87928a"> / 9</small></span></div><div class="feedback-scores">${[["Fluency & coherence",f.fc],["Lexical resource",f.lr],["Grammar",f.grammar],["Pronunciation",f.pronunciation]].map(([label,score])=>`<div><b>${escapeHtml(score)}</b><span>${label}</span></div>`).join("")}</div><p>${escapeHtml(f.comment||"No additional comment.")}</p></article>`;}
function renderLessonFeedback(){const panel=$("#lesson-feedback");if(!panel)return;const f=state.feedback.find(item=>item.lesson===activeLessonIndex);if(!f){panel.innerHTML="<div class=\"feedback-preview\"><b>Coach feedback</b>No feedback yet. After your AC reviews your recording, their scores and notes will show here.</div>";return;}panel.innerHTML=feedbackCard(f);}
async function renderAcQueue({preserveDrafts=false}={}){
  if(API_ENABLED&&sessionStorage.getItem("si13-ac-code")){
    try { const response=await fetch("/api/ac/submissions",{headers:{"x-ac-access-code":sessionStorage.getItem("si13-ac-code")},cache:"no-store"}); if(!response.ok){showToast("AC code expired or was rejected. Re-enter it to review work.");sessionStorage.removeItem("si13-ac-code");setRole("student");return;} remoteSubmissions=(await response.json()).submissions||[]; }
    catch { remoteSubmissions=[]; }
  }
  const dateField=$("#course-start-date");
  if(dateField){
    let scheduled=state.courseStartDate||localDate();
    if(API_ENABLED&&sessionStorage.getItem("si13-ac-code")){try{const response=await fetch("/api/ac/schedule",{headers:{"x-ac-access-code":sessionStorage.getItem("si13-ac-code")},cache:"no-store"});if(response.ok){const setting=await response.json();scheduled=setting.courseStartDate||scheduled;}}catch{}}
    if(document.activeElement!==dateField)dateField.value=scheduled;
  }
  const pending=API_ENABLED?remoteSubmissions:state.practices.filter(p=>p.kind==="shadowing"&&p.status==="pending");$("#pending-count").textContent=pending.length;
  const root=$("#ac-queue");if(preserveDrafts&&root.querySelector("details[open],.review-form input:focus,.review-form textarea:focus"))return;if(preserveDrafts&&[...root.querySelectorAll(".review-form input,.review-form textarea")].some(field=>field.value.trim()))return;if(!pending.length){root.innerHTML=emptyState("✓","All caught up","New student recordings will appear here when they are submitted.");return;}
  root.innerHTML=pending.map(p=>`<article class="review-card"><details><summary><div><span class="activity-type">SHADOWING · LESSON ${p.lesson+1}</span><h3>${escapeHtml(p.title)}</h3></div><span class="status-pill pending">Waiting for review</span></summary><div class="review-details"><span>Student: ${escapeHtml(p.studentName||"Student")}</span><span>${dateLabel(p.createdAt)}</span><a href="${escapeHtml(p.link)}" target="_blank" rel="noreferrer">Open Vocaroo recording ↗</a></div><form class="review-form" data-review="${escapeHtml(p.id)}" data-student="${escapeHtml(p.studentId||STUDENT_ID)}"><div class="rubric-grid">${[["fc","Fluency & coherence"],["lr","Lexical resource"],["grammar","Grammar"],["pronunciation","Pronunciation"]].map(([key,label])=>`<label>${label}<input class="score-input" type="number" name="${key}" min="0" max="9" step="0.5" placeholder="0–9" required /></label>`).join("")}</div><label class="field-label">AC feedback</label><textarea name="comment" class="comment-field" placeholder="Note pronunciation accuracy, ending sounds, chunking, and one clear next step."></textarea><div class="review-actions"><button class="button button-primary" type="submit">Publish feedback <span>↗</span></button></div></form></details></article>`).join("");
  $$(".review-form",root).forEach(form=>form.addEventListener("submit",publishFeedback));
}
async function publishFeedback(event){event.preventDefault();const form=event.currentTarget;const data=new FormData(form);const scores=["fc","lr","grammar","pronunciation"].map(k=>Number(data.get(k)));if(scores.some(s=>s<0||s>9||!Number.isFinite(s))){showToast("Enter a score from 0 to 9 for every criterion.");return;}
  if(API_ENABLED){try{const response=await fetch("/api/ac/review",{method:"POST",headers:{"Content-Type":"application/json","x-ac-access-code":sessionStorage.getItem("si13-ac-code")||""},body:JSON.stringify({studentId:form.dataset.student,practiceId:form.dataset.review,fc:scores[0],lr:scores[1],grammar:scores[2],pronunciation:scores[3],comment:String(data.get("comment")||"").trim()})});const result=await response.json();if(!response.ok){showToast(result.error||"Could not publish feedback.");return;}remoteSubmissions=remoteSubmissions.filter(p=>p.id!==form.dataset.review);await renderAcQueue();showToast("Feedback published to the student’s account.");return;}catch{showToast("Could not reach the shared server.");return;}}
  const practice=state.practices.find(p=>p.id===form.dataset.review);if(!practice)return;const feedback={id:crypto.randomUUID(),title:practice.title,lesson:practice.lesson,fc:scores[0],lr:scores[1],grammar:scores[2],pronunciation:scores[3],overall:(scores.reduce((a,b)=>a+b,0)/4).toFixed(1),comment:String(data.get("comment")||"").trim(),reviewedAt:new Date().toISOString()};state.feedback.unshift(feedback);practice.status="reviewed";practice.feedbackId=feedback.id;save();renderAcQueue();showToast("Feedback published to the student view.");}
function activateRole(role){state.role=role;save();document.body.dataset.role=role;document.body.classList.toggle("body-ac",role==="ac");$$(".role-option").forEach(b=>b.classList.toggle("selected",b.dataset.role===role));$("#ac-access-overlay").hidden=true;if(role==="ac")switchView("ac");else switchView("course");}
function openAcAccess(){const overlay=$("#ac-access-overlay");overlay.hidden=false;$("#ac-access-code")?.focus();}
async function setRole(role){if(role!=="ac"){activateRole(role);return;}if(!API_ENABLED){activateRole("ac");return;}const code=sessionStorage.getItem("si13-ac-code");if(!code){openAcAccess();return;}try{const response=await fetch("/api/ac/submissions",{headers:{"x-ac-access-code":code},cache:"no-store"});if(!response.ok)throw new Error();const result=await response.json();remoteSubmissions=result.submissions||[];activateRole("ac");}catch{sessionStorage.removeItem("si13-ac-code");showToast("AC code was rejected or the server is offline.");openAcAccess();}}
async function submitAcAccess(event){event.preventDefault();const field=$("#ac-access-code"),code=field.value.trim();if(!code)return;try{const response=await fetch("/api/ac/submissions",{headers:{"x-ac-access-code":code},cache:"no-store"});if(!response.ok)throw new Error();const result=await response.json();remoteSubmissions=result.submissions||[];sessionStorage.setItem("si13-ac-code",code);field.value="";activateRole("ac");}catch{showToast("AC code was rejected or the server is offline.");field.focus();}}
async function saveCourseSchedule(){const field=$("#course-start-date");const date=field?.value;if(!date){showToast("Choose the course start date first.");return;}if(API_ENABLED){try{const response=await fetch("/api/ac/schedule",{method:"POST",headers:{"Content-Type":"application/json","x-ac-access-code":sessionStorage.getItem("si13-ac-code")||""},body:JSON.stringify({courseStartDate:date})});const result=await response.json();if(!response.ok){showToast(result.error||"Could not save the schedule.");return;}state.courseStartDate=result.courseStartDate;}catch{showToast("Could not reach the shared server.");return;}}else state.courseStartDate=date;save();if($("#lesson-view").classList.contains("active-view"))renderLessonWorkspace(activeLessonIndex,activeLessonTab);showToast("Course release schedule saved.");}
$("#continue-btn").addEventListener("click",()=>openLesson(state.completed.includes(0)?Math.min(state.currentLesson+1,12):0));
$("#back-to-course").addEventListener("click",()=>switchView("course"));
$$('.nav-item').forEach(item=>item.addEventListener("click",()=>switchView(item.dataset.view)));
$$('.role-option').forEach(item=>item.addEventListener("click",()=>setRole(item.dataset.role)));
$("#ac-access-form").addEventListener("submit",submitAcAccess);
$("#cancel-ac-access").addEventListener("click",()=>{$("#ac-access-overlay").hidden=true;});
$("#save-course-schedule").addEventListener("click",saveCourseSchedule);
state.currentLesson=Math.min(state.currentLesson||0,12);
updateStats();
if(state.role==="ac")setRole("ac");
renderStudentFeedback();
syncStudent();
setInterval(()=>{if(state.role==="student")syncStudent();else renderAcQueue({preserveDrafts:true});},12000);
