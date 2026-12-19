'use strict';
const QS=window.QUESTIONS,BY=Object.fromEntries(QS.map(q=>[q.id,q]));
const LIMIT=7200,KEY='cpe341.v1';
const GROUPS=[['Ch 1-9','Fundamentals, modeling, SQL, algebra',1,9],['Ch 10','JDBC',10,10],['Ch 11','Java EE',11,11],['Ch 14','Normalization',14,14],['Ch 16','Storage and hashing',16,16],['Ch 17','Indexes',17,17],['Ch 24','NOSQL',24,24]];
const SUB=[['Ch 1-2 Database concepts',1,2],['Ch 3-4 ER and EER',3,4],['Ch 5 Keys and constraints',5,5],['Ch 6-7 SQL',6,7],['Ch 8 Relational algebra',8,8],['Ch 9 Mapping',9,9],['Ch 10 JDBC',10,10],['Ch 11 Java EE',11,11],['Ch 14 Normalization',14,14],['Ch 16 Storage and hashing',16,16],['Ch 17 Indexes',17,17],['Ch 24 NOSQL',24,24]];
const TYPE={TF:'True/false',MC:'Choose one',MS:'Select all',MT:'Matching'},LEVEL={E:'Easy',M:'Medium',H:'Hard'};
const TIPS={1:'the three-schema architecture, data independence and the DBMS catalog',3:'(min, max) constraints, weak entities, and disjoint/overlapping with total/partial',5:'key, entity integrity and referential integrity, and which insert, delete or update breaks each one',6:'outer joins, NULL comparisons, GROUP BY with HAVING, and NOT EXISTS. Trace each query row by row',8:'division, duplicate removal in PROJECT, and the size of join results',9:'mapping 1:N, M:N, weak and recursive relationships, and options 8A to 8D',10:'executeQuery vs executeUpdate, the cursor, wasNull, commit and rollback',11:'GET/POST with doGet/doPost, getParameter, and what goes in WEB-INF',14:'finding every candidate key first, then checking partial and transitive dependencies',16:'bfr and number of blocks, disk access time, RAID capacity, hashing overflow and LRU',17:'primary vs secondary index size, search cost, B-tree insertion and tree order',24:'the four NOSQL categories, CAP, replica sets vs sharding, and $match/$group/$sort'};
const BLOCKS=[['mix','Mixed exam','Random questions from every exam, in the real format. A new exam each time.'],['1','Mock exam 1','At the level of your earlier exams.'],['2','Mock exam 2','At the level of your earlier exams.'],['3','Mock exam 3','At the level of your earlier exams.'],['4','Mock exam 4','Harder than the others. Leave it for last.']];
const $=s=>document.querySelector(s),M=$('#m');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mk=q=>q.k==='MS'||q.k==='MT'?2:1,sum=a=>a.reduce((x,y)=>x+y,0),r2=x=>Math.round(x*100)/100,fx=x=>r2(x).toFixed(2),pc=(a,b)=>b?Math.round(100*a/b):0;
const subOf=q=>SUB.findIndex(s=>q.ch>=s[1]&&q.ch<=s[2]);
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const hms=s=>{s=Math.max(0,Math.round(s));return`${s/3600|0}:${String((s/60|0)%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
const dur=s=>{s=Math.round(s);const h=s/3600|0,m=(s/60|0)%60,x=s%60;return h?`${h} h ${m} min`:m?`${m} min ${x} s`:`${x} s`};
const when=t=>new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
let D={done:[],cur:null,instant:true,hide:false},view='home',cur=0,tick=null,last=0,warned=false;
try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.done))D={...D,...x}}catch(e){}
D.done=D.done.filter(valid);if(D.cur&&!valid(D.cur))D.cur=null;
function valid(a){return a&&a.id&&Array.isArray(a.items)&&a.items.length&&a.items.every(i=>BY[i.q])}
function save(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){if(!warned){warned=true;toast('This device is not saving your progress. Export the PDF before you close the page.')}}}
let tt;function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),4500)}
function ask(text,yes){return new Promise(r=>{const d=$('#dlg');$('#dt').textContent=text;$('#dy').textContent=yes;d.returnValue='';$('#dy').onclick=()=>d.close('y');$('#dn').onclick=()=>d.close('');d.onclose=()=>r(d.returnValue==='y');d.showModal()})}

/* ---------- building attempts ---------- */
function seen(){const s={};for(const a of D.done)for(const i of a.items){const o=s[i.q]||(s[i.q]={n:0,last:null});if(i.ans!=null){o.n++;o.last=i.m/mk(BY[i.q])}}return s}
function order(q){const n=q.o.length,id=[...Array(n).keys()];
  if(q.k==='TF'||q.k==='MC'&&q.o.every(t=>/^[\d.,]+( \w+)?$/.test(t)))return id;return shuf(id)}
function mixed(){const s=seen(),out=[];
  const pick=(f,n)=>{const p=QS.filter(q=>f(q)&&!out.includes(q)).map(q=>[(s[q.id]?.n||0)+Math.random()*.9,q]).sort((a,b)=>a[0]-b[0]);out.push(...p.slice(0,n).map(x=>x[1]))};
  const one=(a,b,n,more)=>pick(q=>mk(q)===1&&(q.ch>=a&&q.ch<=b||q.ch===more),n),two=(a,b,n)=>pick(q=>mk(q)===2&&q.ch>=a&&q.ch<=b,n);
  one(1,2,2);one(3,4,3,9);one(5,5,1);one(6,7,5);one(8,8,3);two(1,9,2);
  one(10,10,5);two(10,10,1);one(11,11,2);two(11,11,1);one(14,14,6);two(14,14,1);one(16,16,7);one(17,17,4);two(17,17,1);one(24,24,3);two(24,24,1);
  return out}
function start(block,title,qs,limit,instant){const now=Date.now();
  D.cur={id:'a'+now,block,title,start:now,limit,instant,items:shuf(qs).map(q=>({q:q.id,ord:order(q),ans:null,chk:false,m:0,t:0,f:false}))};save();cur=0;go('attempt')}

/* ---------- marking ---------- */
// ans holds original option indexes: number (TF/MC), array (MS), array by item with -1 for empty (MT)
function answered(i){const q=BY[i.q];if(i.ans==null)return false;return q.k==='MS'?i.ans.length>0:q.k==='MT'?i.ans.some(x=>x>=0):true}
function complete(i){return BY[i.q].k==='MT'?i.ans!=null&&i.ans.every(x=>x>=0):answered(i)}
function grade(i){const q=BY[i.q];if(!answered(i))return 0;
  if(q.k==='MS'){const u=2/q.a.length;return r2(Math.max(0,sum(i.ans.map(x=>q.a.includes(x)?u:-u))))}
  if(q.k==='MT')return r2(2/q.m.length*sum(q.m.map((_,j)=>i.ans[j]===q.a[j]?1:0)));
  return i.ans===q.a[0]?1:0}
const state=i=>{if(!answered(i))return'none';const m=mk(BY[i.q]);return i.m>=m-.011?'ok':i.m>0?'part':'no'};
const WORD={ok:'Correct',part:'Partially correct',no:'Incorrect',none:'Not answered'};
const letter=(i,o)=>'abcdef'[i.ord.indexOf(o)];
function finish(auto){const a=D.cur;if(!a)return;clock();const end=Date.now();
  for(const i of a.items)i.m=grade(i);
  a.end=a.limit?Math.min(end,a.start+a.limit*1000):end;a.max=sum(a.items.map(i=>mk(BY[i.q])));a.marks=r2(sum(a.items.map(i=>i.m)));
  D.done.push(a);D.cur=null;save();go('result',a.id);if(auto)toast('Time is up. Your attempt was submitted.')}

/* ---------- pieces ---------- */
const extra=x=>x.t==='code'?`<pre tabindex="0">${esc(x.text)}</pre>`:x.t==='row'?`<div class="tbls">${x.items.map(tbl).join('')}</div>`:`<div class="tbls">${tbl(x)}</div>`;
const tbl=t=>`<div class="dt scroll">${t.name?`<b>${esc(t.name)}</b>`:''}<table><tr>${t.rows[0].map(c=>`<th scope="col">${c}</th>`).join('')}</tr>${t.rows.slice(1).map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
function body(i,n,lock,show){const q=BY[i.q];let h=`<div class="q${lock?' lock':''}"><div id="qt${n}">${q.q}</div>${q.x.map(extra).join('')}`;
  if(q.k==='MT'){h+=`<div class="opts mt">${q.m.map((t,j)=>{const v=i.ans?i.ans[j]:-1,ok=v===q.a[j];
    return`<div><label for="s${n}_${j}">${t}</label><div><select id="s${n}_${j}" data-mt="${j}"${lock?' disabled':''}><option value="-1">Choose...</option>${i.ord.map(o=>`<option value="${o}"${v===o?' selected':''}>${q.o[o]}</option>`).join('')}</select>${show?`<div class="r ${ok?'ok':'no'}">${ok?'✓ Correct':`✗ Correct answer: ${q.o[q.a[j]]}`}</div>`:lock||v<0?'':`<div class="sm mute">${q.o[v]}</div>`}</div></div>`}).join('')}</div>`}
  else{const multi=q.k==='MS';h+=`<div class="opts" role="${multi?'group':'radiogroup'}" aria-labelledby="qt${n}">${multi?'<div class="sm mute" style="padding:6px 10px 0">Select one or more:</div>':''}${i.ord.map((o,p)=>{
    const on=multi?(i.ans||[]).includes(o):i.ans===o,ok=q.a.includes(o);let c='',t='';
    if(show){if(ok){c=' ok';t=`<span class="tag ok">✓ ${on?'Your answer, correct':multi?'You missed this one':'Correct answer'}</span>`}else if(on){c=' no';t='<span class="tag no">✗ Your answer</span>'}}
    return`<label class="opt${c}"><input type="${multi?'checkbox':'radio'}" name="o${n}" data-o="${o}"${on?' checked':''}${lock?' disabled':''}>${q.k==='TF'?'':`<span class="lt">${'abcdef'[p]}.</span>`}<span class="tx">${q.o[o]}${t}</span></label>`}).join('')}</div>`}
  h+='</div>';
  if(show){const s=state(i);h+=`<div class="fb" role="status"><h3 class="${s==='none'?'no':s}">${WORD[s]}: ${fx(i.m)} out of ${fx(mk(q))}</h3>${s==='ok'?'':`<p><b>The correct answer is:</b> ${correct(i)}</p>`}<p><b>${s==='ok'?'Why this is right':'Why'}:</b> ${q.e}</p></div>`}
  return h}
function correct(i){const q=BY[i.q];return q.k==='MT'?q.m.map((t,j)=>`${t} → ${q.o[q.a[j]]}`).join('; '):q.k==='TF'?q.o[q.a[0]]:i.ord.filter(o=>q.a.includes(o)).map(o=>`${letter(i,o)}. ${q.o[o]}`).join('; ')}
function status(i,a){const s=state(i);return a.end||i.chk?WORD[s]:answered(i)?complete(i)?'Answer saved':'Incomplete answer':'Not yet answered'}
const navCls=(i,a)=>(a.end||i.chk?{none:'no'}[state(i)]||state(i):answered(i)?'a':'')+(i.f?' f':'');
const navGrid=(a,c)=>`<div class="grid">${a.items.map((i,n)=>`<button class="${navCls(i,a)}${n===c?' cur':''}" data-q="${n}" aria-label="Question ${n+1}, ${status(i,a)}${i.f?', flagged':''}"${n===c?' aria-current="true"':''}>${n+1}</button>`).join('')}</div>`;

/* ---------- views ---------- */
let arg=null;
function go(v,x=null){clock();view=v;arg=x;render();scrollTo(0,0);M.focus({preventScroll:true})}
function render(){clearInterval(tick);document.querySelectorAll('header button').forEach(b=>b.dataset.go===view?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  ({home,progress,intro,bank,attempt,summary,result,review})[view]();if(view==='attempt'||view==='summary'){last=Date.now();tick=setInterval(timer,500);timer()}}
function best(b){const l=D.done.filter(a=>a.block===b);return l.length?`Best ${fx(Math.max(...l.map(a=>100*a.marks/a.max)))}%  ·  ${l.length} attempt${l.length>1?'s':''}`:'Not attempted yet'}
const resume=()=>D.cur?`<div class="resume"><span><b>${esc(D.cur.title)}</b> is in progress.${D.cur.limit?' The timer is still running.':''}</span><button class="p" data-go="attempt">Continue attempt</button></div>`:'';
function home(){const s=seen(),n=Object.values(s).filter(x=>x.n).length,w=Object.values(s).filter(x=>x.last!=null&&x.last<.99).length;
  M.innerHTML=`${resume()}<h1>Final exam practice</h1><p class="mute">48 questions, 55 marks, 2 hours, like the real final.</p>
  <h2>Exams</h2><div class="blocks">${BLOCKS.map((b,k)=>`<button class="blk${k?'':' hero'}" data-intro="${b[0]}"><strong>${b[1]}</strong><span>${b[2]}</span><span class="st">${best(b[0])}</span></button>`).join('')}</div>
  <h2>Question bank</h2><div class="blocks"><button class="blk" data-go="bank"><strong>All ${QS.length} questions</strong><span>Practice by chapter, type or level, with no timer.</span><span class="st">${n} of ${QS.length} answered</span></button>
  <button class="blk" data-bank="wrong"${w?'':' disabled'}><strong>My mistakes</strong><span>Questions you got wrong the last time you answered them.</span><span class="st">${w?`${w} to fix`:'None yet'}</span></button></div>
  <p class="sm mute" style="margin-top:26px">Unofficial practice site, not connected to Moodle or the university. Your results are saved only on this device.</p>`}
function intro(){const b=BLOCKS.find(b=>b[0]===arg),l=D.done.filter(a=>a.block===arg);
  M.innerHTML=`${resume()}<h1>${b[1]}</h1><p>${b[2]}</p><div class="card" style="margin-top:14px"><p><b>Time limit:</b> 2 hours</p><p><b>Questions:</b> 48, in random order</p><p><b>Marks:</b> 55 (worth 40% of the course grade)</p><p><b>Grading:</b> a wrong true/false or multiple-choice answer costs nothing. In "select all" questions, each wrong choice takes marks away.</p>
  <label class="ck"><input type="checkbox" id="inst"${D.instant?' checked':''}><span><b>Check each answer right away</b><br><span class="sm mute">Adds a Check button that marks the question and explains it. You cannot change an answer after checking. Turn this off to practice like the real exam.</span></span></label>
  <p class="sm mute">The timer keeps running if you close the app. At zero, your attempt is submitted.</p></div>
  <div class="rowb"><button class="p" data-start="${arg}">${l.length?'Re-attempt exam':'Attempt exam now'}</button><button data-go="home">Back</button></div>
  ${l.length?`<h2>Your previous attempts</h2>${attTable(l)}`:''}`}
const attTable=l=>`<div class="scroll"><table class="sum"><tr><th>Exam</th><th>Marks</th><th>Grade</th><th>Review</th></tr>${[...l].reverse().map(a=>`<tr><td>${esc(a.title)}<br><span class="sm mute">${when(a.start)}, ${dur((a.end-a.start)/1000)}</span></td><td>${fx(a.marks)} / ${fx(a.max)}</td><td>${fx(100*a.marks/a.max)}%</td><td><button class="l" data-result="${a.id}" aria-label="Open ${esc(a.title)}, ${when(a.start)}">Open</button></td></tr>`).join('')}</table></div>`;
let BF={ch:'',k:'',l:'',s:'',n:'10'};
function bankList(){const s=seen(),g=BF.ch===''?null:SUB[BF.ch];return QS.filter(q=>(!g||q.ch>=g[1]&&q.ch<=g[2])&&(!BF.k||q.k===BF.k)&&(!BF.l||q.l===BF.l)&&(!BF.s||(BF.s==='new'?!s[q.id]?.n:s[q.id]?.last!=null&&s[q.id].last<.99)))}
function bank(){if(arg==='wrong'){BF={ch:'',k:'',l:'',s:'wrong',n:'all'};arg=null}
  const n=bankList().length,sel=(k,lab,o)=>`<label>${lab}<select data-f="${k}">${o.map(([v,t])=>`<option value="${v}"${String(BF[k])===String(v)?' selected':''}>${t}</option>`).join('')}</select></label>`;
  M.innerHTML=`${resume()}<h1>Question bank</h1><p>All ${QS.length} questions from the four exams. There is no timer, and you can check each answer right away.</p><div class="card f" style="margin-top:14px">
  ${sel('ch','Chapter',[['','All chapters'],...SUB.map((x,i)=>[i,x[0]])])}${sel('k','Question type',[['','All types'],...Object.entries(TYPE)])}${sel('l','Level',[['','All levels'],...Object.entries(LEVEL)])}${sel('s','Show',[['','All questions'],['new','Not answered yet'],['wrong','My mistakes']])}${sel('n','How many',[['10','10'],['20','20'],['48','48'],['all','All']])}</div>
  <p role="status">${n} question${n===1?' matches':'s match'}.</p><div class="rowb"><button class="p" data-startbank${n?'':' disabled'}>Start practice</button><button data-go="home">Back</button></div>`}
function attempt(){const a=D.cur;if(!a)return go('home');cur=Math.min(cur,a.items.length-1);const i=a.items[cur],q=BY[i.q],open=$('.nav')?.classList.contains('open');
  M.innerHTML=`<div class="att"><div><div class="tbar"><button id="navb" data-nav aria-expanded="false">Questions</button>${a.limit?`<div class="timer" id="tm"></div><button data-hide>${D.hide?'Show':'Hide'}</button>`:''}</div>
  <div class="info"><span class="n">Question <b>${cur+1}</b></span><span>${status(i,a)}</span><span>${i.chk?`Mark ${fx(i.m)} out of ${fx(mk(q))}`:`Marked out of ${fx(mk(q))}`}</span><button class="l flag${i.f?' on':''}" data-flag aria-pressed="${i.f}">⚑ ${i.f?'Remove flag':'Flag question'}</button></div>
  ${body(i,cur,i.chk,i.chk)}${a.instant&&!i.chk?`<div class="rowb"><button data-check${complete(i)?'':' disabled'}>Check</button></div>`:''}
  <div class="pn"><button data-q="${cur-1}"${cur?'':' disabled'}>Previous page</button>${cur<a.items.length-1?`<button class="p" data-q="${cur+1}">Next page</button>`:'<button class="p" data-go="summary">Finish attempt ...</button>'}</div></div>
  <aside class="nav card" aria-label="Quiz navigation"><h3>Quiz navigation</h3>${navGrid(a,cur)}<button class="l" data-go="summary">Finish attempt ...</button></aside></div>`}
function refresh(){ // keep inputs (and keyboard focus) in place, update only the status parts
  const a=D.cur,i=a.items[cur];save();$('.info span:nth-child(2)').textContent=status(i,a);const c=$('[data-check]');if(c)c.disabled=!complete(i);$('.nav .grid').outerHTML=navGrid(a,cur)}
function summary(){const a=D.cur;if(!a)return go('home');const e=a.items.filter(i=>!answered(i)).length;
  M.innerHTML=`<div class="tbar" style="margin-bottom:8px">${a.limit?`<div class="timer" id="tm"></div><button data-hide>${D.hide?'Show':'Hide'}</button>`:''}</div><h1>Summary of attempt</h1><p>${esc(a.title)}. ${e?`<b>${e} question${e>1?'s are':' is'} not answered.</b>`:'All questions are answered.'}</p>
  <div class="scroll"><table class="sum"><tr><th>Question</th><th>Status</th></tr>${a.items.map((i,n)=>`<tr><td><button class="l" data-q="${n}">${n+1}</button>${i.f?'<span style="color:var(--bad)" title="Flagged">⚑</span>':''}</td><td>${status(i,a)}</td></tr>`).join('')}</table></div>
  <div class="rowb"><button data-go="attempt">Return to attempt</button><button class="p" data-submit>Submit all and finish</button><button class="l" data-discard>Delete this attempt</button></div>`}
function timer(){const a=D.cur;if(!a||!a.limit)return;const left=(a.start+a.limit*1000-Date.now())/1000;if(left<=0)return finish(true);const t=$('#tm');if(!t)return;t.hidden=false;t.textContent=D.hide&&left>300?'Time left hidden':`Time left ${hms(left)}`;t.classList.toggle('low',left<=300)}
function clock(){if(view==='attempt'&&D.cur&&last){const d=(Date.now()-last)/1000;if(d>0&&!document.hidden)D.cur.items[cur].t+=Math.min(d,1800);last=Date.now();save()}}

/* ---------- insights ---------- */
function stats(items){const t=(list,key)=>{const o={};for(const i of list){const k=key(BY[i.q]);(o[k]||(o[k]={m:0,x:0,n:0})).m+=i.m;o[k].x+=mk(BY[i.q]);o[k].n++}return o};
  const c=t(items,subOf),l=t(items,q=>q.l),k=t(items,q=>q.k),rows=(o,f,keys)=>keys.filter(x=>o[x]).map(x=>({key:x,name:f(x),...o[x],p:pc(o[x].m,o[x].x)}));
  return{ch:rows(c,x=>SUB[x][0],[...SUB.keys()]),lv:rows(l,x=>LEVEL[x],['E','M','H']),ty:rows(k,x=>TYPE[x],['TF','MC','MS','MT'])}}
const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
function insights(a){const s=stats(a.items),T=[],un=a.items.filter(i=>!answered(i)).length,sec=(a.end-a.start)/1000;
  const prev=D.done.filter(x=>x!==a&&x.limit&&a.limit&&x.end<a.start).pop();
  if(prev){const d=r2(100*a.marks/a.max-100*prev.marks/prev.max);T.push(d===0?'Same grade as your exam before this one.':`${Math.abs(d)} points ${d>0?'higher':'lower'} than your exam before this one (${fx(100*prev.marks/prev.max)}%).`)}
  const weak=s.ch.filter(x=>x.p<70).sort((p,q)=>(q.x-q.m)-(p.x-p.m)).slice(0,3);
  for(const w of weak)T.push(`${w.name}: you lost ${fx(w.x-w.m)} of ${fx(w.x)} marks. Review ${TIPS[SUB[w.key][1]]}.`);
  if(!weak.length)T.push('No chapter is below 70%. Keep practicing with a new mixed exam.');
  const e=s.lv.find(x=>x.key==='E');if(e&&e.p<75)T.push(`You got ${e.p}% on easy questions. These test definitions, so they are the fastest marks to win back.`);
  const ms=s.ty.find(x=>x.key==='MS');if(ms&&ms.p<60)T.push('In "select all" questions, tick only the choices you are sure of, because wrong ones take marks away.');
  if(un)T.push(`You left ${un} question${un>1?'s':''} empty. A guess in true/false or choose-one costs nothing.`);
  const slow=a.items.map((i,n)=>[i.t||0,n]).sort((x,y)=>y[0]-x[0]).filter(x=>x[0]>180).slice(0,3);
  if(slow.length)T.push(`Slowest: ${slow.map(x=>`question ${x[1]+1} (${dur(x[0])})`).join(', ')}. The exam gives about 2.5 minutes per question.`);
  return{s,T,sec,un}}
const bars=r=>`<div class="bars">${r.map(x=>`<div class="bar"><span>${x.name}</span><span>${fx(x.m)} / ${fx(x.x)} (${x.p}%)</span><div class="t"><i style="width:${x.p}%"></i></div></div>`).join('')}</div>`;
const find=id=>D.done.find(a=>a.id===id);
function result(){const a=find(arg);if(!a)return go('home');const{s,T,sec}=insights(a),c={ok:0,part:0,no:0,none:0};a.items.forEach(i=>c[state(i)]++);
  M.innerHTML=`<h1>${esc(a.title)}: result</h1><div class="card" style="margin-top:14px"><div class="score"><span class="big">${fx(100*a.marks/a.max)}%</span><span><b>${fx(a.marks)} / ${fx(a.max)}</b> marks</span>${a.limit?`<span><b>${fx(40*a.marks/a.max)} / 40</b> of the course grade</span>`:''}</div>
  <p class="mute">${when(a.start)}. Time taken: ${dur(sec)}.</p><p>${c.ok} correct, ${c.part} partially correct, ${c.no} incorrect, ${c.none} not answered.</p></div>
  <div class="rowb"><button class="p" data-pdf="${a.id}">Export PDF</button><button data-review="${a.id}">Review questions</button>${a.items.some(i=>state(i)!=='ok')?`<button data-retry="${a.id}">Practice my mistakes</button>`:''}<button data-go="home">Home</button></div>
  <h2>What to do next</h2><div class="card"><ul class="tips">${T.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>
  <h2>By chapter</h2><div class="card">${bars(s.ch)}</div><div class="two"><div><h2>By level</h2><div class="card">${bars(s.lv)}</div></div><div><h2>By question type</h2><div class="card">${bars(s.ty)}</div></div></div>`}
let only=false;
function review(){const a=find(arg);if(!a)return go('home');const l=a.items.map((i,n)=>[i,n]).filter(([i])=>!only||state(i)!=='ok');
  M.innerHTML=`<h1>Review: ${esc(a.title)}</h1><p>${fx(a.marks)} / ${fx(a.max)} marks (${fx(100*a.marks/a.max)}%)</p><div class="rowb"><button class="p" data-pdf="${a.id}">Export PDF</button><button data-result="${a.id}">Back to result</button></div>
  <label class="ck"><input type="checkbox" id="only"${only?' checked':''}><span>Show only the questions I did not get fully right</span></label>${navGrid(a,-1)}
  ${l.map(([i,n])=>`<section id="rq${n}" style="margin-top:22px;scroll-margin-top:calc(64px + env(safe-area-inset-top))"><div class="info"><span class="n">Question <b>${n+1}</b></span><span>${WORD[state(i)]}</span><span>Mark ${fx(i.m)} out of ${fx(mk(BY[i.q]))}</span><span class="mute">Ch ${BY[i.q].chl}, ${LEVEL[BY[i.q].l].toLowerCase()}</span></div>${body(i,n,true,true)}</section>`).join('')||'<p>You got every question right.</p>'}`}
function progress(){const ex=D.done.filter(a=>a.limit),l=[...D.done],all=D.done.flatMap(a=>a.items.filter(answered));
  M.innerHTML=`${resume()}<h1>Progress</h1>${l.length?`${ex.length?`<h2>Exam grades</h2><div class="card">${chart(ex)}</div>`:''}<h2>All attempts by chapter</h2><div class="card">${all.length?bars(stats(all).ch):'<p>No answered questions yet.</p>'}</div><h2>Attempts</h2>${attTable(l)}
  <div class="rowb"><button class="p" data-pdfall>Export progress PDF</button></div>`:'<p>Finish an exam or a practice set to see your progress here.</p>'}
  <h2>Move to another device</h2><p>Your iPad and iPhone save their results separately. Save a backup file here, then open it on the other device.</p><div class="rowb">${l.length?'<button data-backup>Save backup file</button>':''}<button data-restore>Open backup file</button><input type="file" id="bf" accept=".json,application/json" hidden></div>`}
function chart(ex){const l=ex.slice(-12),W=640,H=230,x=k=>l.length<2?W/2:52+k*(W-90)/(l.length-1),y=p=>H-32-p*(H-62)/100,v=l.map(a=>100*a.marks/a.max);
  return`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Exam grades in order: ${v.map(p=>Math.round(p)+'%').join(', ')}">${[0,50,100].map(p=>`<line x1="40" x2="${W-8}" y1="${y(p)}" y2="${y(p)}" stroke="#d5e0ea"/><text x="0" y="${y(p)+4}">${p}%</text>`).join('')}<polyline fill="none" stroke="#2b74b3" stroke-width="2.5" points="${v.map((p,k)=>x(k)+','+y(p)).join(' ')}"/>${v.map((p,k)=>`<circle cx="${x(k)}" cy="${y(p)}" r="5" fill="#0f3d63"/><text x="${x(k)}" y="${y(p)-11}" text-anchor="middle" style="fill:#14243a;font-weight:600">${Math.round(p)}</text><text x="${x(k)}" y="${H-8}" text-anchor="middle">${new Date(l[k].start).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</text>`).join('')}</svg>`}

/* ---------- files ---------- */
const load=src=>new Promise((r,j)=>{if(document.querySelector(`script[src="${src}"]`)?.dataset.ok)return r();const s=document.createElement('script');s.src=src;s.onload=()=>{s.dataset.ok=1;r()};s.onerror=()=>{s.remove();j(Error(src))};document.head.append(s)});
const pdfLib=()=>load('jspdf.umd.min.js').then(()=>load('fonts.js')).then(()=>load('pdf.js'));
async function give(blob,name){const f=new File([blob],name,{type:blob.type}),touch=matchMedia('(pointer:coarse)').matches;
  if(touch&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
async function pdf(b,make){b.disabled=true;const t=b.textContent;b.textContent='Making PDF ...';try{await pdfLib();await new Promise(r=>setTimeout(r,30));const[blob,name]=make();await give(blob,name)}catch(e){console.error(e);toast('The PDF could not be made. Connect to the internet once, then try again.')}b.disabled=false;b.textContent=t}
const stamp=t=>{const d=new Date(t),p=x=>String(x).padStart(2,'0');return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}${p(d.getMinutes())}`};

/* ---------- events ---------- */
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,a=D.cur;
  if(d.go){if(d.go==='home'||d.go==='progress'||d.go==='bank')arg=null;go(d.go)}
  else if('intro'in d)go('intro',d.intro);
  else if('bank'in d)go('bank',d.bank);
  else if('start'in d){if(!await replace())return;const t=BLOCKS.find(x=>x[0]===d.start)[1];start(d.start,t,d.start==='mix'?mixed():QS.filter(q=>q.ex==d.start),LIMIT,D.instant)}
  else if('startbank'in d){if(!await replace())return;const l=shuf(bankList());start('bank',BF.s==='wrong'?'My mistakes':BF.ch===''?'Question bank':SUB[BF.ch][0],BF.n==='all'?l:l.slice(0,+BF.n),0,true)}
  else if('retry'in d){if(!await replace())return;start('bank','My mistakes',find(d.retry).items.filter(i=>state(i)!=='ok').map(i=>BY[i.q]),0,true)}
  else if('q'in d){if(view==='review'){if(only&&!$('#rq'+d.q)){only=false;review()}$('#rq'+d.q).scrollIntoView();return}clock();cur=+d.q;go('attempt')}
  else if('nav'in d){const o=$('.nav').classList.toggle('open');b.setAttribute('aria-expanded',o);if(o)$('.nav').scrollIntoView({block:'center'})}
  else if('hide'in d){D.hide=!D.hide;save();b.textContent=D.hide?'Show':'Hide';timer()}
  else if('flag'in d){const i=a.items[cur];i.f=!i.f;b.classList.toggle('on',i.f);b.setAttribute('aria-pressed',i.f);b.textContent=i.f?'⚑ Remove flag':'⚑ Flag question';refresh()}
  else if('check'in d){const i=a.items[cur];i.m=grade(i);i.chk=true;clock();save();const y=scrollY;render();scrollTo(0,y);$('.fb').scrollIntoView({block:'nearest'})}
  else if('submit'in d){const n=a.items.filter(i=>!answered(i)).length;if(await ask(`${n?`${n} question${n>1?'s are':' is'} not answered. `:''}After you submit, you cannot change your answers.`,'Submit all and finish')&&D.cur===a)finish()}
  else if('discard'in d){if(await ask('Delete this attempt? Its answers will be lost and it will not count in your progress.','Delete attempt')&&D.cur===a){D.cur=null;save();go('home')}}
  else if('result'in d)go('result',d.result);
  else if('review'in d){only=false;go('review',d.review)}
  else if('pdf'in d){const x=find(d.pdf);pdf(b,()=>[window.attemptPDF(x),`CpE341 ${x.title} ${stamp(x.start)}.pdf`])}
  else if('pdfall'in d)pdf(b,()=>[window.progressPDF(D.done),`CpE341 progress ${stamp(Date.now())}.pdf`]);
  else if('backup'in d)give(new Blob([JSON.stringify({app:'cpe341',done:D.done})],{type:'application/json'}),`CpE341 backup ${stamp(Date.now())}.json`);
  else if('restore'in d)$('#bf').click()});
const replace=async()=>!D.cur||await ask(`${D.cur.title} is still in progress. Starting a new one deletes it.`,'Delete it and start');
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset;
  if(t.id==='inst'){D.instant=t.checked;save()}
  else if(t.id==='only'){only=t.checked;review()}
  else if('f'in d){BF[d.f]=t.value;const k=d.f;bank();$(`[data-f=${k}]`).focus()}
  else if(t.id==='bf'&&t.files[0]){try{const x=JSON.parse(await t.files[0].text());if(x.app!=='cpe341'||!Array.isArray(x.done))throw 0;const have=new Set(D.done.map(a=>a.id)),add=x.done.filter(a=>valid(a)&&a.end&&!have.has(a.id));D.done=[...D.done,...add].sort((a,b)=>a.start-b.start);save();progress();toast(add.length?`Added ${add.length} attempt${add.length>1?'s':''}.`:'Nothing new in this file.')}catch(err){toast('This is not a backup file from this app.')}}
  else if(view==='attempt'&&D.cur){const i=D.cur.items[cur],q=BY[i.q];if(i.chk)return;
    if('o'in d){if(q.k==='MS')i.ans=[...document.querySelectorAll('[data-o]:checked')].map(x=>+x.dataset.o);else i.ans=+d.o}
    else if('mt'in d){i.ans=i.ans||q.m.map(()=>-1);i.ans[+d.mt]=+t.value;let s=t.nextElementSibling;if(!s){s=document.createElement('div');s.className='sm mute';t.after(s)}s.innerHTML=+t.value<0?'':q.o[+t.value]}
    refresh()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(view==='attempt'&&D.cur&&last){D.cur.items[cur].t+=Math.min((Date.now()-last)/1000,1800);last=0;save()}}else{last=Date.now();timer()}});
addEventListener('pagehide',clock);
if(D.cur&&D.cur.limit&&Date.now()>D.cur.start+D.cur.limit*1000)finish(true);else go('home');
navigator.storage?.persist?.();
if('serviceWorker'in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});}
