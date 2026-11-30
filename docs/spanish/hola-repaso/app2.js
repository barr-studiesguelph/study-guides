const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));

// Shared drill feedback
function feedback(el,result,answers,extra=''){
  el.className='feedback show '+(result==='ok'?'ok':result==='almost'?'almost':'no');
  const head=result==='ok'?'¡Correcto!':result==='almost'?'Almost — check your accents.':result==='shown'?'Answer:':'Not quite.';
  el.innerHTML=`<div><b>${head}</b></div><div class="sol">${esc(answers[0])}</div>${answers.length>1?`<div class="muted">Also accepted: ${answers.slice(1).map(esc).join(' · ')}</div>`:''}${extra?`<div class="muted" style="margin-top:4px">${extra}</div>`:''}`;
}
function drillKeys(check,next,id){document.onkeydown=e=>{if(e.key!=='Enter')return;const inp=document.getElementById(id);if(!inp)return;e.preventDefault();if(inp.dataset.done==='1')next();else check()}}

// ================= NUMBERS =================
const nm={mode:(x=>x==='ord'?'toEs':x)(store.get('nmode','toEs')),range:store.get('nrange','mix'),nouns:store.get('nnouns',false),streak:0};
const RANGES=[['a','0–40','L1'],['b','40–199','L2'],['c','200–999','L3'],['d','1,000–2,000,000','L3'],['mix','Mixed','all']];
const MNOUNS=['libros','estudiantes','dólares','hombres','platos'], FNOUNS=['sillas','mesas','personas','mujeres','páginas'];
const ORDN=[['día','m'],['piso','m'],['año','m'],['semana','f'],['clase','f'],['lección','f']];
function genNum(){
  let r=nm.range==='mix'?pick(['a','b','c','d']):nm.range;
  if(r==='a')return rnd(0,40); if(r==='b')return rnd(40,199); if(r==='c')return rnd(200,999);
  const x=Math.random(); if(x<.4)return rnd(1000,2100); if(x<.7)return rnd(1,999)*1000+(Math.random()<.5?0:rnd(1,999)); return rnd(1,3)*1e6+(Math.random()<.5?0:rnd(1,999)*1000);
}
function renderNumbers(m){
  m.innerHTML=`<section class="panel"><h2>Números</h2><p class="sub">Type the number in Spanish (or the reverse). Watch <i>un/una</i>, <i>cien/ciento</i>, the feminine hundreds and <i>millón de</i>. Press <kbd>Enter</kbd> to check, then <kbd>Enter</kbd> again for the next one.</p>
   <div class="row"><div class="seg" id="nMode"><button data-v="toEs" aria-pressed="${nm.mode==='toEs'}">Number → Spanish</button><button data-v="toNum" aria-pressed="${nm.mode==='toNum'}">Spanish → number</button></div></div>
   ${nm.mode!=='ord'?`<div class="row" style="margin-top:10px"><div class="seg" id="nRange">${RANGES.map(([k,t,l])=>`<button data-v="${k}" aria-pressed="${nm.range===k}">${t} <span class="muted">${l}</span></button>`).join('')}</div>
   ${nm.mode==='toEs'?`<span class="checks"><label><input type="checkbox" id="nNouns" ${nm.nouns?'checked':''}> with nouns (agreement)</label></span>`:''}</div>`:''}
   <div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><span class="muted" id="nLabel"></span><span class="streak" id="nStreak"></span></div>
    <div class="prompt" id="nPrompt"></div>
    <div class="answer-row"><input id="nIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer"><button class="btn primary" id="nCheck">Check</button><button class="btn" id="nShow">Show</button><button class="btn" id="nNext">Next</button></div>
    ${nm.mode!=='toNum'?accentBar('nIn'):''}<div class="feedback" id="nFb" aria-live="polite"></div></div></section>`;
  const seg=(id,key,sk)=>{const el=$(id);if(el)el.onclick=e=>{const b=e.target.closest('button');if(!b)return;nm[key]=b.dataset.v;store.set(sk,nm[key]);renderNumbers(m)}};
  seg('#nMode','mode','nmode');seg('#nRange','range','nrange');
  if($('#nNouns'))$('#nNouns').onchange=e=>{nm.nouns=e.target.checked;store.set('nnouns',nm.nouns);next()};
  let cur;
  function next(){
    const inp=$('#nIn');inp.value='';inp.dataset.done='0';$('#nFb').className='feedback';
    if(nm.mode==='ord'){
      const n=rnd(1,10),[noun,g]=pick(ORDN),art=g==='f'?'la':'el',w=ordEs(n,g==='f');
      cur={answers:[`${art} ${w} ${noun}`,`${w} ${noun}`]};
      if(n===1&&g==='m')cur.extra='primero → primer before a masculine singular noun.';
      if(n===3&&g==='m')cur.extra='tercero → tercer before a masculine singular noun.';
      $('#nLabel').textContent='Write it with the article';$('#nPrompt').innerHTML=`${n}<sup>${g==='f'?'a':'o'}</sup> ${esc(noun)}`;inp.placeholder='el …';
    } else {
      const n=genNum();
      if(nm.mode==='toNum'){cur={num:n,answers:[n.toLocaleString('en-CA')]};$('#nLabel').textContent='Write the number in digits';$('#nPrompt').textContent=numEs(n);inp.placeholder='e.g. 1250';inp.inputMode='numeric'}
      else{
        let g='n',noun='';
        if(nm.nouns&&n>=2){const f=Math.random()<.5;noun=pick(f?FNOUNS:MNOUNS);g=f?'f':'m'}
        let ans=numEs(n,g); if(noun) ans+=(n>=1e6&&n%1e6===0?' de ':' ')+noun;
        cur={answers:[ans]};
        const notes=[];
        if(g==='f'&&/cient/.test(ans))notes.push('Hundreds agree with feminine nouns: -cientas.');
        if(/\bun\b|veintiún|\buna\b|veintiuna/.test(ans)&&noun)notes.push('uno shortens to un / una before a noun.');
        if(n===100)notes.push('Exactly 100 is cien.');
        if(n>100&&n<200)notes.push('101–199 use ciento.');
        if(n>=1e6&&n%1e6===0&&noun)notes.push('millón / millones takes de before a noun.');
        cur.extra=notes.join(' ');
        $('#nLabel').textContent=noun?'Write the number with the noun':'Write it in Spanish';
        $('#nPrompt').textContent=n.toLocaleString('en-CA')+(noun?' '+noun:'');inp.placeholder='en español…';inp.inputMode='text';
      }
    }
    $('#nStreak').textContent=nm.streak?`racha ${nm.streak}`:'';
    inp.focus({preventScroll:true});
  }
  function check(){
    const inp=$('#nIn');if(!inp.value.trim())return;
    let res;
    if(nm.mode==='toNum'){const v=+inp.value.replace(/[\s.,]/g,'');res=v===cur.num?'ok':'no'}
    else res=grade(inp.value,cur.answers);
    if(res==='ok')nm.streak++;else if(res==='no')nm.streak=0;
    feedback($('#nFb'),res,nm.mode==='toNum'?[cur.num.toLocaleString('en-CA')+' = '+numEs(cur.num)]:cur.answers,cur.extra||'');
    $('#nStreak').textContent=nm.streak?`racha ${nm.streak}`:'';inp.dataset.done='1';
  }
  $('#nCheck').onclick=check;$('#nNext').onclick=next;
  $('#nShow').onclick=()=>{nm.streak=0;feedback($('#nFb'),'shown',nm.mode==='toNum'?[cur.num.toLocaleString('en-CA')]:cur.answers,cur.extra||'');$('#nIn').dataset.done='1'};
  drillKeys(check,next,'nIn');next();
}

// ================= CLOCK =================
const ck={part:store.get('cpart',false),mode:store.get('cmode','choose'),streak:0};
function clockSvg(h,m){
  const hr=((h%12)+m/60)*30, mn=m*6;
  let ticks='';for(let i=0;i<60;i++){const a=i*6*Math.PI/180,big=i%5===0,r1=big?80:85;ticks+=`<line x1="${100+r1*Math.sin(a)}" y1="${100-r1*Math.cos(a)}" x2="${100+90*Math.sin(a)}" y2="${100-90*Math.cos(a)}" stroke="var(--${big?'ink':'muted'})" stroke-width="${big?2.5:1}" stroke-linecap="round"/>`}
  let nums='';for(let i=1;i<=12;i++){const a=i*30*Math.PI/180;nums+=`<text x="${100+67*Math.sin(a)}" y="${100-67*Math.cos(a)+5}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)" font-family="var(--display)">${i}</text>`}
  return `<svg class="clock" viewBox="0 0 200 200" role="img" aria-label="Clock showing ${h}:${String(m).padStart(2,'0')}">
   <circle cx="100" cy="100" r="96" fill="var(--surface)" stroke="var(--ink)" stroke-width="4"/>${ticks}${nums}
   <line x1="100" y1="100" x2="100" y2="54" stroke="var(--ink)" stroke-width="7" stroke-linecap="round" transform="rotate(${hr} 100 100)"/>
   <line x1="100" y1="100" x2="100" y2="26" stroke="var(--rosa)" stroke-width="4" stroke-linecap="round" transform="rotate(${mn} 100 100)"/>
   <circle cx="100" cy="100" r="6" fill="var(--rosa)"/></svg>`;
}
function renderClock(m){
  m.innerHTML=`<section class="panel"><h2>La hora</h2><p class="sub">Read the clock the textbook way: <i>Es la una / Son las…</i>, <i>y</i> up to the half hour, <i>menos</i> after it, <i>cuarto</i> and <i>media</i>.</p>
   <div class="row"><div class="seg" id="cMode"><button data-v="choose" aria-pressed="${ck.mode==='choose'}">Choose</button><button data-v="type" aria-pressed="${ck.mode==='type'}">Type it</button></div>
   <span class="checks"><label><input type="checkbox" id="cPart" ${ck.part?'checked':''}> add de la mañana / tarde / noche</label></span></div>
   <div class="drill-grid" style="margin-top:16px"><div class="card" style="text-align:center"><div id="cClock"></div><div class="prompt" id="cDigital" style="font-size:2rem"></div></div>
   <div class="card"><div class="row" style="justify-content:space-between"><b>¿Qué hora es?</b><span class="streak" id="cStreak"></span></div><div id="cAns" style="margin-top:12px"></div><div class="feedback" id="cFb" aria-live="polite"></div>
   <div class="row" style="margin-top:12px"><button class="btn" id="cNext">Next time</button></div></div></div></section>`;
  $('#cMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;ck.mode=b.dataset.v;store.set('cmode',ck.mode);renderClock(m)};
  $('#cPart').onchange=e=>{ck.part=e.target.checked;store.set('cpart',ck.part);next()};
  let cur;
  function next(){
    const h24=ck.part?rnd(0,23):rnd(1,12), mi=rnd(0,11)*5;
    cur={h24,m:mi,answers:timeEs(h24,mi,ck.part)};
    $('#cClock').innerHTML=clockSvg(h24,mi);
    const h12=h24%12||12;$('#cDigital').textContent=`${h12}:${String(mi).padStart(2,'0')}${ck.part?(h24<12?' a.m.':' p.m.'):''}`;
    $('#cFb').className='feedback';
    if(ck.mode==='type'){
      $('#cAns').innerHTML=`<div class="answer-row" style="margin-top:0"><input id="cIn" autocomplete="off" spellcheck="false" placeholder="Son las…" aria-label="Your answer"><button class="btn primary" id="cCheck">Check</button></div>${accentBar('cIn')}`;
      const inp=$('#cIn');inp.dataset.done='0';inp.focus({preventScroll:true});
      const check=()=>{if(!inp.value.trim())return;const r=grade(inp.value,cur.answers);ck.streak=r==='no'?0:ck.streak+(r==='ok');feedback($('#cFb'),r,cur.answers);$('#cStreak').textContent=ck.streak?`racha ${ck.streak}`:'';inp.dataset.done='1'};
      $('#cCheck').onclick=check;drillKeys(check,next,'cIn');
    } else {
      const alts=[[h24+1,mi],[h24-1+24,mi],[h24,(mi+15)%60],[h24,mi===0||mi===30?(mi+20)%60:60-mi]].map(([a,b])=>timeEs(a%24,b,ck.part)[0]);
      const g=cur.answers[0].startsWith('Es la una')?cur.answers[0].replace('Es la una','Son las una'):cur.answers[0].replace(/^Son las/,'Es las');
      const wrong=shuffle([...new Set([g,...alts])].filter(x=>!cur.answers.includes(x))).slice(0,3);
      const opts=shuffle([cur.answers[0],...wrong]);
      $('#cAns').innerHTML=`<div class="opts">${opts.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${i+1}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
      let done=false;
      const answer=i=>{if(done)return;done=true;const ok=opts[i]===cur.answers[0];ck.streak=ok?ck.streak+1:0;
        $('#cAns').querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(opts[j]===cur.answers[0])b.classList.add('right');else if(j===i)b.classList.add('wrong')});
        feedback($('#cFb'),ok?'ok':'no',cur.answers);$('#cStreak').textContent=ck.streak?`racha ${ck.streak}`:'';$('#cNext').focus()};
      $('#cAns').querySelector('.opts').onclick=e=>{const b=e.target.closest('.opt');if(b)answer(+b.dataset.i)};
      document.onkeydown=e=>{if(typing(e))return;const n=+e.key;if(n>=1&&n<=4)answer(n-1);else if(e.key==='Enter'&&done&&document.activeElement.id!=='cNext')next()};
    }
  }
  $('#cNext').onclick=next;next();
}

// ================= VERBS =================
const vb={tenses:new Set((a=>a.length?a:['present'])(store.get('vt',['present']).filter(id=>TENSES.some(t=>t.id===id&&t.l<=EXAM)))),vos:store.get('vvos',false),lessonOnly:store.get('vlo',true),streak:0,chart:false};
function renderVerbs(m){
  const avail=TENSES.filter(t=>t.l<=EXAM);
  m.innerHTML=`<section class="panel"><h2>Verbos</h2><p class="sub">Conjugate the verb for the person shown. Lecciones 1–6 cover the present tense (regular, stem-changing and irregular <i>yo</i> forms) and the present progressive from Lección 5.</p>
   <div class="drill-grid"><div class="card opts-box">
     <span class="lab">Tenses</span><div class="checks" id="vT">${avail.map(t=>`<label><input type="checkbox" value="${t.id}" ${vb.tenses.has(t.id)?'checked':''}> ${t.name} <span class="muted">L${t.l}</span></label>`).join('')}</div>
     <span class="lab">Options</span><div class="checks"><label><input type="checkbox" id="vVos" ${vb.vos?'checked':''}> include vosotros</label><label><input type="checkbox" id="vLo" ${vb.lessonOnly?'checked':''}> only verbs up to my latest selected lesson</label></div>
     <span class="muted" id="vCount"></span>
   </div>
   <div class="card" id="vCard"><div class="row" style="justify-content:space-between"><span id="vTense"></span><span class="streak" id="vStreak"></span></div>
     <div class="prompt" id="vInf" style="font-size:clamp(2rem,6vw,3rem)"></div><div class="muted" id="vEn"></div>
     <div style="margin-top:10px;font-size:1.15rem">Person: <b id="vPer"></b></div>
     <div class="answer-row"><input id="vIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer"><button class="btn primary" id="vCheck">Check</button><button class="btn" id="vShow">Show</button><button class="btn" id="vNext">Next</button></div>
     ${accentBar('vIn')}<div class="feedback" id="vFb" aria-live="polite"></div>
     <div class="row" style="margin-top:12px"><button class="mini" id="vChartBtn">Show full chart</button></div><div id="vChart" hidden></div>
   </div></div></section>`;
  $('#vT').onchange=e=>{e.target.checked?vb.tenses.add(e.target.value):vb.tenses.delete(e.target.value);store.set('vt',[...vb.tenses]);next()};
  $('#vVos').onchange=e=>{vb.vos=e.target.checked;store.set('vvos',vb.vos);next()};
  $('#vLo').onchange=e=>{vb.lessonOnly=e.target.checked;store.set('vlo',vb.lessonOnly);next()};
  let cur;
  const NOPROG=['estar','poder','saber'];
  function pool(){const base=VERBS.filter(v=>v.l<=EXAM);let p=vb.lessonOnly?base.filter(v=>v.l<=Math.max(2,maxL())):base;return p.length?p:base}
  function drawChart(){
    const forms=conjugate(cur.v,cur.t), labels=cur.t==='commands'?CMD_PERSONS:PERSONS;
    $('#vChart').innerHTML=`<table class="vtable">${forms.map((f,i)=>(!vb.vos&&i===(cur.t==='commands'?5:4))?'':`<tr><td>${labels[i]}</td><td>${esc(f)}</td></tr>`).join('')}</table>`;
  }
  function next(){
    const ts=[...vb.tenses];$('#vFb').className='feedback';
    if(!ts.length){$('#vInf').textContent='Pick a tense';$('#vEn').textContent='';$('#vPer').textContent='—';$('#vTense').innerHTML='';return}
    const t=pick(ts);let vs=pool();if(t==='progressive')vs=vs.filter(v=>!NOPROG.includes(v.inf));
    const v=pick(vs);
    let persons=t==='commands'?[0,1,2,3,4].concat(vb.vos?[5]:[]):[0,1,2,3,5].concat(vb.vos?[4]:[]);
    const p=pick(persons), forms=conjugate(v,t);
    cur={v,t,p,answers:[forms[p]]};
    const T=TENSES.find(x=>x.id===t);
    $('#vTense').innerHTML=`<span class="chip" ${hueStyle(T.l)}>${T.name} · ${T.es}</span>`;
    $('#vInf').textContent=v.inf;$('#vEn').textContent=v.en+'  ·  L'+v.l;
    $('#vPer').textContent=t==='commands'?CMD_PERSONS[p]:PERSONS[p];
    const inp=$('#vIn');inp.value='';inp.dataset.done='0';inp.placeholder=t==='perfect'?'he …':t==='pluperfect'?'había …':t==='progressive'?'estoy …':'';
    $('#vStreak').textContent=vb.streak?`racha ${vb.streak}`:'';
    $('#vCount').textContent=`${vs.length} verbs in the pool`;
    if(vb.chart)drawChart();
    inp.focus({preventScroll:true});
  }
  function check(){const inp=$('#vIn');if(!inp.value.trim()||!cur)return;const r=grade(inp.value,cur.answers);vb.streak=r==='no'?0:vb.streak+(r==='ok');feedback($('#vFb'),r,cur.answers);$('#vStreak').textContent=vb.streak?`racha ${vb.streak}`:'';inp.dataset.done='1'}
  $('#vCheck').onclick=check;$('#vNext').onclick=next;
  $('#vShow').onclick=()=>{if(!cur)return;vb.streak=0;feedback($('#vFb'),'shown',cur.answers);$('#vIn').dataset.done='1'};
  $('#vChartBtn').onclick=()=>{vb.chart=!vb.chart;$('#vChart').hidden=!vb.chart;$('#vChartBtn').textContent=vb.chart?'Hide chart':'Show full chart';if(vb.chart&&cur)drawChart()};
  drillKeys(check,next,'vIn');next();
}

// ================= NOTES =================
function renderNotes(m){
  const ls=[...state.sel].sort((a,b)=>a-b);
  m.innerHTML=`<section class="panel"><div class="row" style="justify-content:space-between"><div><h2>Apuntes</h2><p class="sub" style="margin-bottom:0">Grammar rules and culture facts for the lessons you picked. Tap a topic to open it.</p></div><button class="mini" id="nAll">Open all</button></div>
   ${ls.map(l=>{const N=NOTES[l];return `<div class="lesson-head" ${hueStyle(l)}><span class="num">${l}</span><h2>${esc(LESSONS[l-1])}</h2></div>
     <div class="notes-grid">${N.topics.map(([h,html])=>`<details class="topic"><summary><h3>${esc(h)}</h3></summary><div class="body">${html}</div></details>`).join('')}
     <details class="topic culture" ${hueStyle(l)}><summary><h3>Cultura y lecturas</h3></summary><div class="body">${N.culture}</div></details></div>`}).join('')}</section>`;
  $('#nAll').onclick=e=>{const open=e.target.textContent==='Open all';m.querySelectorAll('details').forEach(d=>d.open=open);e.target.textContent=open?'Close all':'Open all'};
}

// ----- Start -----
renderFlags();renderStats();fromHash();
