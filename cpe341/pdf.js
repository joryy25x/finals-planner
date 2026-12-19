'use strict';
(()=>{const{jsPDF}=window.jspdf,PW=210,PH=297,MG=16,CW=PW-2*MG,NAVY=[177,24,89],INK=[61,18,56],MUTE=[128,73,107],OK=[27,122,72],BAD=[179,38,30],PART=[138,90,0];
const COL={ok:OK,part:PART,no:BAD,none:BAD};
function doc(title){const d=new jsPDF({unit:'mm',format:'a4',compress:true});for(const[k,f]of[['R','normal'],['B','bold'],['M','mono']]){d.addFileToVFS(k+'.ttf',window.PDFFONTS[k]);d.addFont(k+'.ttf','D',f)}
  d.setProperties({title});const o={d,y:MG};
  o.need=h=>{if(o.y+h>PH-18){d.addPage();o.y=MG}};
  o.font=(f,s,c)=>{d.setFont('D',f);d.setFontSize(s);d.setTextColor(...c)};
  // runs: walk simple HTML and wrap words
  o.rich=(html,{x=MG,w=CW,s=10,c=INK,bold=false,gap=1.5,lead=1.45}={})=>{const el=document.createElement('div');el.innerHTML=html;const tok=[];
    (function walk(n,f){for(const k of n.childNodes){if(k.nodeType===3){for(const t of k.textContent.split(/(\s+)/))if(t)tok.push({...f,t:/^\s+$/.test(t)?' ':t})}else if(k.tagName==='BR')tok.push({br:1});else{const g={...f},T=k.tagName;if(T==='B')g.f='bold';if(T==='CODE')g.f='mono';if(T==='SUB')g.p=1;if(T==='SUP')g.p=-1;if(T==='U')g.u=1;walk(k,g)}}})(el,{f:bold?'bold':'normal',p:0,u:0});
    const size=t=>s*(t.p?.72:1)*(t.f==='mono'?.92:1),wid=t=>{d.setFont('D',t.f);d.setFontSize(size(t));return d.getTextWidth(t.t)},lh=s*.3528*lead;
    const lines=[[]];let cw=0,k=0;while(k<tok.length){if(tok[k].br){lines.push([]);cw=0;k++;continue}
      const word=[tok[k++]];if(word[0].t!==' ')while(k<tok.length&&!tok[k].br&&tok[k].t!==' ')word.push(tok[k++]);
      let ww=word.reduce((a,t)=>a+(t.w=wid(t)),0);if(word[0].t===' '){if(cw){lines.at(-1).push(word[0]);cw+=ww}continue}
      if(cw+ww>w&&cw){lines.push([]);cw=0}
      if(ww>w){for(const t of word){for(const ch of t.t){const z={...t,t:ch};z.w=wid(z);if(cw+z.w>w){lines.push([]);cw=0}lines.at(-1).push(z);cw+=z.w}}continue}
      lines.at(-1).push(...word);cw+=ww}
    for(const l of lines){o.need(lh);let px=x;for(const t of l){o.font(t.f,size(t),c);d.text(t.t,px,o.y+lh*.72+t.p*s*.06);if(t.u&&t.t!==' '){d.setDrawColor(...c);d.setLineWidth(.2);d.line(px,o.y+lh*.72+.6,px+t.w,o.y+lh*.72+.6)}px+=t.w}o.y+=lh}o.y+=gap};
  o.code=t=>{const L=t.split('\n'),s=8.4,lh=4.1;o.font('mono',s,INK);const cw=d.getTextWidth('x'),max=Math.floor((CW-6)/cw),W=L.flatMap(l=>l.length<=max?[l]:l.match(new RegExp(`.{1,${max}}`,'g')));const h=W.length*lh+3;if(h<PH-40)o.need(h);d.setFillColor(255,243,248);d.rect(MG,o.y,CW,h,'F');o.font('mono',s,INK);W.forEach((l,i)=>d.text(l,MG+3,o.y+4.2+i*lh));o.y+=h+2.5};
  o.tables=items=>{const s=8.8,rh=5.4,M=items.map(t=>{o.font('bold',s,INK);const cw=t.rows[0].map((_,j)=>Math.max(...t.rows.map(r=>d.getTextWidth(plain(r[j]))))+5);return{t,cw,w:cw.reduce((a,b)=>a+b,0),h:t.rows.length*rh+(t.name?5:0)}});
    o.need(Math.max(...M.map(m=>m.h))+3);let x=MG,top=o.y,low=0;for(const m of M){if(x+m.w>PW-MG&&x>MG){o.y=top=top+low+3;x=MG;low=0;o.need(m.h+3);top=o.y}let y=top;if(m.t.name){o.font('bold',s,INK);d.text(m.t.name,x,y+3.4);y+=5}
      m.t.rows.forEach((r,i)=>{let px=x;r.forEach((c,j)=>{d.setDrawColor(243,188,209);d.setLineWidth(.2);d.setFillColor(...(i?[255,255,255]:[255,219,232]));d.rect(px,y,m.cw[j],rh,'FD');o.font(i?'normal':'bold',s,INK);d.text(plain(c),px+2.2,y+3.8);px+=m.cw[j]});y+=rh});x+=m.w+9;low=Math.max(low,m.h)}o.y=top+low+3};
  o.h=(t,s=13)=>{o.need(16);o.y+=3;o.rich(esc(t),{s,c:NAVY,bold:true,gap:2})};
  o.bars=rows=>{for(const r of rows){o.need(8);o.font('normal',9.5,INK);d.text(r.name,MG,o.y+4);d.setFillColor(255,227,237);d.rect(MG+62,o.y+1,70,4,'F');if(r.p){d.setFillColor(232,104,154);d.rect(MG+62,o.y+1,.7*r.p,4,'F')}d.text(`${fx(r.m)} / ${fx(r.x)}`,MG+162,o.y+4,{align:'right'});o.font('bold',9.5,INK);d.text(r.p+'%',PW-MG,o.y+4,{align:'right'});o.y+=6.8}o.y+=2};
  o.end=foot=>{const n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);o.font('normal',8,MUTE);d.text(foot,MG,PH-9);d.text(`Page ${i} of ${n}`,PW-MG,PH-9,{align:'right'})}return d.output('blob')};
  return o}
const ques=(o,i,head,note)=>{const q=BY[i.q],st=state(i);const tl=x=>x.t==='code'?x.text.split('\n').length*4.1+6:Math.max(...(x.items||[x]).map(t=>t.rows.length*5.4+8));o.need(Math.min(230,44+q.o.length*(q.k==='MT'?13:6.4)+q.x.reduce((a,x)=>a+tl(x),0)));o.d.setDrawColor(246,207,223);o.d.setLineWidth(.3);o.d.line(MG,o.y,PW-MG,o.y);o.y+=2;
    const y=o.y;o.rich(head,{s:11.5,c:NAVY,bold:true,gap:.5});o.font('bold',9.5,COL[st]);o.d.text(`${WORD[st]}  ${fx(i.m)} / ${fx(mk(q))}`,PW-MG,y+4.2,{align:'right'});
    o.rich(`${TYPE[q.k]}, Ch ${q.chl}, ${LEVEL[q.l].toLowerCase()}${note}`,{s:8.5,c:MUTE,gap:1});
    o.rich(q.q,{gap:2});q.x.forEach(x=>x.t==='code'?o.code(x.text):o.tables(x.t==='row'?x.items:[x]));
    if(q.k==='MT')q.m.forEach((t,j)=>{const v=i.ans?i.ans[j]:-1,ok=v===q.a[j];o.rich(`<b>${j+1}.</b> ${t}`,{x:MG+3,w:CW-3,gap:.2});o.rich(`${ok?'✓':'✗'} Your answer: ${v<0?'none':q.o[v]}`,{x:MG+9,w:CW-9,s:9.5,c:ok?OK:BAD,gap:ok?1:.2});if(!ok)o.rich(`Correct answer: ${q.o[q.a[j]]}`,{x:MG+9,w:CW-9,s:9.5,c:OK,gap:1})});
    else i.ord.forEach((x,p)=>{const on=q.k==='MS'?(i.ans||[]).includes(x):i.ans===x,ok=q.a.includes(x);
      const tag=on?(ok?' <b>(your answer, correct)</b>':' <b>(your answer, wrong)</b>'):ok?' <b>(correct answer)</b>':'';
      o.rich(`${on?(q.k==='MS'?'■':'●'):(q.k==='MS'?'□':'○')}  ${q.k==='TF'?'':'abcdef'[p]+'. '}${q.o[x]}${tag}`,{x:MG+3,w:CW-3,c:ok&&(on||st!=='ok')?OK:on?BAD:INK,gap:.6})});
    o.y+=1;if(st==='none')o.rich('<b>You did not answer this question.</b>',{s:9.5,c:BAD,gap:.6});
    o.rich(`<b>Why:</b> ${q.e}`,{s:9.5,c:[90,60,15],gap:4})};
const attemptPart=(o,a)=>{const{s,T,sec}=insights(a),c={ok:0,part:0,no:0,none:0};a.items.forEach(i=>c[state(i)]++);
  o.rich('CpE 341 Exam Practice',{s:10,c:MUTE,gap:0});o.rich(esc(a.title),{s:20,c:NAVY,bold:true,gap:2});
  o.rich(`<b>Grade: ${fx(100*a.marks/a.max)}%</b>`,{s:16,gap:1});
  o.rich(`Marks: <b>${fx(a.marks)} / ${fx(a.max)}</b>${a.limit?`<br>Course grade: <b>${fx(40*a.marks/a.max)} / 40</b>`:''}`,{gap:.5});
  o.rich(`Started: ${when(a.start)}<br>Time taken: ${dur(sec)}<br>${c.ok} correct, ${c.part} partially correct, ${c.no} incorrect, ${c.none} not answered`,{gap:2});
  o.h('What to do next');T.forEach(t=>o.rich('•  '+esc(t),{gap:1}));
  o.h('By chapter');o.bars(s.ch);o.h('By level');o.bars(s.lv);o.h('By question type');o.bars(s.ty);
  o.y+=4;o.need(60);o.h('Questions and your answers',15);
  a.items.forEach((i,n)=>ques(o,i,`Question ${n+1}`,i.t?`, ${dur(i.t)}`:''))};
window.attemptPDF=a=>{const o=doc(`CpE 341 ${a.title}`);attemptPart(o,a);return o.end(`CpE 341 ${a.title}, ${when(a.start)}`)};
window.attemptsPDF=all=>{const o=doc('CpE 341 all attempts');o.rich('CpE 341 Exam Practice',{s:10,c:MUTE,gap:0});o.rich('All my attempts',{s:20,c:NAVY,bold:true,gap:1});o.rich(`${all.length} attempt${all.length>1?'s':''}, saved ${when(Date.now())}`,{c:MUTE,gap:4});
  for(const a of all){o.need(13);o.rich(`<b>${esc(a.title)}</b>, ${when(a.start)}`,{gap:0});o.bars([{name:a.limit?'Exam':'Practice',m:a.marks,x:a.max,p:pc(a.marks,a.max)}])}
  for(const a of all){o.d.addPage();o.y=MG;attemptPart(o,a)}return o.end('CpE 341 all attempts')};
window.mistakesPDF=w=>{const o=doc('CpE 341 my mistakes');o.rich('CpE 341 Exam Practice',{s:10,c:MUTE,gap:0});o.rich('My mistakes',{s:20,c:NAVY,bold:true,gap:1});o.rich(`${w.length} question${w.length>1?'s':''} to fix, saved ${when(Date.now())}. Each one shows your latest answer.`,{c:MUTE,gap:3});
  let ch=-1,n=0;for(const{i,a,n:k}of w){const c=subOf(BY[i.q]);if(c!==ch){ch=c;o.need(50);const m=w.filter(x=>subOf(BY[x.i.q])===c).length;o.h(`${SUB[c][0]} (${m})`)}ques(o,i,`Mistake ${++n}`,`. ${esc(a.title)}, ${when(a.start)}${k>1?`. Missed ${k} times`:''}`)}
  return o.end('CpE 341 my mistakes')};
window.progressPDF=all=>{const o=doc('CpE 341 progress'),ex=all.filter(a=>a.limit);o.rich('CpE 341 Exam Practice',{s:10,c:MUTE,gap:0});o.rich('Progress report',{s:20,c:NAVY,bold:true,gap:1});o.rich(when(Date.now()),{c:MUTE});
  if(ex.length){const g=ex.map(a=>100*a.marks/a.max);o.rich(`Exams: <b>${ex.length}</b>     Latest: <b>${fx(g.at(-1))}%</b>     Best: <b>${fx(Math.max(...g))}%</b>     Average: <b>${fx(sum(g)/g.length)}%</b>`,{s:11,gap:3})}
  const items=all.flatMap(a=>a.items.filter(answered));if(items.length){const s=stats(items);o.h('All attempts by chapter');o.bars(s.ch);o.h('By level');o.bars(s.lv);o.h('By question type');o.bars(s.ty)}
  o.h('Attempts');for(const a of all){const p=pc(a.marks,a.max);o.need(13);o.rich(`<b>${esc(a.title)}</b>, ${when(a.start)}, ${dur((a.end-a.start)/1000)}`,{gap:0});o.bars([{name:a.limit?'Exam':'Practice',m:a.marks,x:a.max,p}])}
  return o.end('CpE 341 progress report')};
})();
