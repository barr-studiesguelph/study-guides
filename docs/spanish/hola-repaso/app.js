const LESSONS=['En la universidad','Estudiantes y profesores','En casa','Celebraciones','En un restaurante','En el mercado','Un fin de semana','Actividades al aire libre','Ir de compras','La tecnología','¡Buen viaje!','En el hotel'];
const HUES=[336,18,42,95,152,176,198,218,244,268,292,4];
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const store={get(k,d){try{const v=localStorage.getItem('hola:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('hola:'+k,JSON.stringify(v))}catch(e){}}};

// ----- Parse vocabulary -----
const WORDS=[];
for(let l=1;l<=12;l++){let cat='';(VOCAB[l]||'').split('\n').forEach(line=>{line=line.trim();if(!line)return;if(line.startsWith('#')){cat=line.slice(1).trim();return}const i=line.indexOf(' = ');if(i<0)return;WORDS.push({l,cat,es:line.slice(0,i),en:line.slice(i+3),id:l+':'+line.slice(0,i)})})}

// ----- State -----
const state={sel:new Set(store.get('sel',[1,2,3,4,5,6,7,8,9,10,11,12])),known:new Set(store.get('known',[])),tab:'cards'};
const saveSel=()=>store.set('sel',[...state.sel]);
const saveKnown=()=>store.set('known',[...state.known]);
const selWords=()=>WORDS.filter(w=>state.sel.has(w.l));
const maxL=()=>Math.max(0,...state.sel);
const hueStyle=l=>`style="--h:${HUES[l-1]}"`;
const chip=l=>`<span class="chip" ${hueStyle(l)}>L${l}</span>`;

// ----- Bunting -----
function renderFlags(){
  $('#flags').innerHTML=LESSONS.map((t,i)=>`<button class="flag" ${hueStyle(i+1)} data-l="${i+1}" aria-pressed="${state.sel.has(i+1)}" title="Lección ${i+1}: ${esc(t)}"><span class="n">${i+1}</span><span class="t">${esc(t)}</span></button>`).join('');
}
$('#flags').addEventListener('click',e=>{const b=e.target.closest('.flag');if(!b)return;const l=+b.dataset.l;state.sel.has(l)?state.sel.delete(l):state.sel.add(l);saveSel();renderFlags();renderStats();render()});
$('#allL').onclick=()=>{state.sel=new Set([1,2,3,4,5,6,7,8,9,10,11,12]);saveSel();renderFlags();renderStats();render()};
$('#noneL').onclick=()=>{state.sel=new Set();saveSel();renderFlags();renderStats();render()};

function renderStats(){
  const w=selWords(), k=w.filter(x=>state.known.has(x.id)).length;
  $('#stats').innerHTML=`<span class="stat"><b>${state.sel.size}</b> lessons</span><span class="stat"><b>${w.length}</b> words</span><span class="stat"><b>${k}</b> known</span>`;
}

// ----- Tabs -----
const TABS=[['cards','Tarjetas','Flashcards'],['quiz','Prueba','Quiz'],['numbers','Números','Numbers'],['clock','La hora','Telling time'],['verbs','Verbos','Conjugation'],['notes','Apuntes','Grammar & culture']];
function renderTabs(){$('#tablist').innerHTML=TABS.map(([id,es,en])=>`<button class="tab" role="tab" id="tab-${id}" data-t="${id}" aria-selected="${state.tab===id}"><span class="es">${es}</span><span class="en">${en}</span></button>`).join('')}
$('#tablist').addEventListener('click',e=>{const b=e.target.closest('.tab');if(b) location.hash=b.dataset.t});
function fromHash(){const h=location.hash.slice(1);state.tab=TABS.some(t=>t[0]===h)?h:'cards';renderTabs();render()}
window.addEventListener('hashchange',fromHash);

function render(){
  const m=$('#main'); document.onkeydown=null;
  if(!state.sel.size&&state.tab!=='numbers'&&state.tab!=='clock'){m.innerHTML=`<div class="card empty">Pick at least one lesson on the string above to start.</div>`;return}
  ({cards:renderCards,quiz:renderQuiz,numbers:renderNumbers,clock:renderClock,verbs:renderVerbs,notes:renderNotes})[state.tab](m);
}
const typing=e=>/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);

// ----- Accent helper -----
function accentBar(id){return `<div class="accents" data-for="${id}" aria-label="Insert accented letters">${['á','é','í','ó','ú','ñ','ü','¿','¡'].map(c=>`<button type="button" tabindex="-1">${c}</button>`).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('.accents button');if(!b)return;const inp=document.getElementById(b.parentElement.dataset.for);if(!inp)return;const s=inp.selectionStart??inp.value.length,t=inp.selectionEnd??s;inp.value=inp.value.slice(0,s)+b.textContent+inp.value.slice(t);inp.focus();inp.setSelectionRange(s+1,s+1)});

// ================= FLASHCARDS =================
const fc={dir:store.get('dir','es'),only:store.get('only','all'),list:false,deck:[],i:0,again:[],flipped:false};
function buildDeck(){let w=selWords();if(fc.only==='learning')w=w.filter(x=>!state.known.has(x.id));fc.deck=shuffle(w);fc.i=0;fc.again=[];fc.flipped=false}
function renderCards(m){
  buildDeck();
  m.innerHTML=`<section class="panel">
   <h2>Tarjetas</h2><p class="sub">Flip with a click or <kbd>Space</kbd>. Mark <kbd>←</kbd> again or <kbd>→</kbd> got it. Words you get are saved as known in this browser.</p>
   <div class="row" style="justify-content:space-between">
    <div class="row">
     <div class="seg" id="fcDir"><button data-v="es" aria-pressed="${fc.dir==='es'}">Español → English</button><button data-v="en" aria-pressed="${fc.dir==='en'}">English → Español</button></div>
     <div class="seg" id="fcOnly"><button data-v="all" aria-pressed="${fc.only==='all'}">All words</button><button data-v="learning" aria-pressed="${fc.only==='learning'}">Still learning</button></div>
    </div>
    <div class="row"><button class="mini" id="fcList">${fc.list?'Back to cards':'Word list'}</button><button class="mini" id="fcReset">Reset known</button></div>
   </div>
   <div id="fcBody"></div></section>`;
  $('#fcDir').onclick=e=>{const b=e.target.closest('button');if(!b)return;fc.dir=b.dataset.v;store.set('dir',fc.dir);renderCards(m)};
  $('#fcOnly').onclick=e=>{const b=e.target.closest('button');if(!b)return;fc.only=b.dataset.v;store.set('only',fc.only);renderCards(m)};
  $('#fcList').onclick=()=>{fc.list=!fc.list;renderCards(m)};
  $('#fcReset').onclick=e=>{const b=e.currentTarget;if(b.dataset.armed){selWords().forEach(w=>state.known.delete(w.id));saveKnown();renderStats();renderCards(m)}else{b.dataset.armed=1;b.textContent='Tap again to reset';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Reset known'}},2500)}};
  fc.list?drawList():drawCard();
}
function drawCard(){
  const body=$('#fcBody');
  if(!fc.deck.length){body.innerHTML=`<div class="card empty">${fc.only==='learning'?'You know every word in these lessons. Switch to "All words" to review.':'No words here.'}</div>`;return}
  if(fc.i>=fc.deck.length){
    const n=fc.deck.length, a=fc.again.length;
    body.innerHTML=`<div class="card" style="text-align:center;margin-top:16px"><div class="big-score">${n-a}/${n}</div><p>got on the first try.</p><div class="row" style="justify-content:center">${a?`<button class="btn primary" id="fcMissed">Study the ${a} I missed</button>`:''}<button class="btn" id="fcAgain">Shuffle and restart</button></div></div>`;
    $('#fcAgain').onclick=()=>{buildDeck();drawCard()};
    if(a) $('#fcMissed').onclick=()=>{fc.deck=shuffle(fc.again);fc.again=[];fc.i=0;drawCard()};
    document.onkeydown=null;return;
  }
  const w=fc.deck[fc.i], front=fc.dir==='es'?w.es:w.en, back=fc.dir==='es'?w.en:w.es;
  const pct=Math.round(fc.i/fc.deck.length*100);
  body.innerHTML=`
   <div class="row" style="margin-top:16px"><span class="muted" style="font-variant-numeric:tabular-nums">${fc.i+1} / ${fc.deck.length}</span><div class="progress"><i style="width:${pct}%"></i></div></div>
   <div class="fc-stage"><div class="fc${fc.flipped?' flipped':''}" id="fcCard" tabindex="0" role="button" aria-label="Flip card" ${hueStyle(w.l)}>
    <div class="face front">${chip(w.l)}<span class="cat">${esc(w.cat)}</span><div class="word">${esc(front)}</div><div class="hint">tap to flip</div></div>
    <div class="face back">${chip(w.l)}<span class="cat">${esc(w.cat)}</span><div class="word">${esc(back)}</div><div class="hint">${esc(front)}</div></div>
   </div></div>
   <div class="fc-actions"><button class="btn bad" id="fcNo">Again</button><button class="btn good" id="fcYes">Got it</button></div>`;
  const flip=()=>{fc.flipped=!fc.flipped;$('#fcCard').classList.toggle('flipped',fc.flipped)};
  const next=ok=>{if(ok)state.known.add(w.id);else{state.known.delete(w.id);fc.again.push(w)}saveKnown();renderStats();fc.i++;fc.flipped=false;drawCard()};
  $('#fcCard').onclick=flip; $('#fcNo').onclick=()=>next(false); $('#fcYes').onclick=()=>next(true);
  document.onkeydown=e=>{if(typing(e))return;if(e.key===' '||e.key==='Enter'){e.preventDefault();flip()}else if(e.key==='ArrowRight')next(true);else if(e.key==='ArrowLeft')next(false)};
}
function drawList(){
  const body=$('#fcBody');
  body.innerHTML=`<div class="row" style="margin-top:16px"><input class="search" id="vq" type="search" placeholder="Search Spanish or English…" aria-label="Search vocabulary"><span class="muted">Tap a word to mark it known.</span></div><div id="vgroups"></div>`;
  const draw=()=>{
    const q=strip(($('#vq').value||'').toLowerCase());
    let html='';
    [...state.sel].sort((a,b)=>a-b).forEach(l=>{
      const items=WORDS.filter(w=>w.l===l&&(!q||strip((w.es+' '+w.en).toLowerCase()).includes(q)));
      if(!items.length)return;
      html+=`<div class="lesson-head" ${hueStyle(l)}><span class="num">${l}</span><h2>${esc(LESSONS[l-1])}</h2><span class="muted">${items.length} words</span></div><div class="vlist">${items.map(w=>`<div class="vitem${state.known.has(w.id)?' known':''}" data-id="${esc(w.id)}" role="button" tabindex="0"><span class="es">${esc(w.es)}</span><span class="en">${esc(w.en)}</span></div>`).join('')}</div>`;
    });
    $('#vgroups').innerHTML=html||'<div class="empty">No matches.</div>';
  };
  $('#vq').oninput=draw;
  $('#vgroups').onclick=e=>{const it=e.target.closest('.vitem');if(!it)return;const id=it.dataset.id;state.known.has(id)?state.known.delete(id):state.known.add(id);saveKnown();renderStats();it.classList.toggle('known')};
  draw();
}

// ================= QUIZ =================
const qz={n:store.get('qn',15),mix:store.get('qmix','both'),qs:[],i:0,score:0,missed:[],answered:false};
function vocabQ(pool){
  const w=pick(pool), same=pool.filter(x=>x.l===w.l&&x.id!==w.id), others=same.length>=3?same:pool.filter(x=>x.id!==w.id);
  const rev=Math.random()<.5, key=rev?'es':'en';
  const wrong=shuffle(others).map(x=>x[key]).filter((v,i,a)=>v!==w[key]&&a.indexOf(v)===i).slice(0,3);
  return {l:w.l,q:rev?`How do you say “${w.en}”?`:`What does “${w.es}” mean?`,a:w[key],o:wrong,why:`${w.es} = ${w.en}`};
}
function buildQuiz(){
  const hand=shuffle(QUIZ.filter(q=>state.sel.has(q[0]))).map(q=>({l:q[0],q:q[1],a:q[2],o:q[3].split('|'),why:q[4]}));
  const pool=selWords(); let qs=[];
  if(qz.mix==='grammar') qs=hand.slice(0,qz.n);
  else if(qz.mix==='vocab') qs=Array.from({length:qz.n},()=>vocabQ(pool));
  else {const h=hand.slice(0,Math.ceil(qz.n*.6)); qs=shuffle(h.concat(Array.from({length:qz.n-h.length},()=>vocabQ(pool))))}
  qz.qs=qs.map(q=>({...q,opts:shuffle([q.a,...q.o])}));qz.i=0;qz.score=0;qz.missed=[];qz.answered=false;
}
function renderQuiz(m){
  m.innerHTML=`<section class="panel"><h2>Prueba</h2><p class="sub">Multiple choice from the lessons you picked: grammar traps, culture facts and vocabulary. Answer with a click or keys <kbd>1</kbd>–<kbd>4</kbd>, then <kbd>Enter</kbd> for the next question.</p>
   <div class="row"><div class="seg" id="qMix"><button data-v="both" aria-pressed="${qz.mix==='both'}">Mixed</button><button data-v="grammar" aria-pressed="${qz.mix==='grammar'}">Grammar & culture</button><button data-v="vocab" aria-pressed="${qz.mix==='vocab'}">Vocabulary</button></div>
   <div class="seg" id="qN">${[10,15,25,40].map(n=>`<button data-v="${n}" aria-pressed="${qz.n===n}">${n} questions</button>`).join('')}</div>
   <button class="btn primary" id="qStart">New quiz</button></div><div id="qBody"></div></section>`;
  $('#qMix').onclick=e=>{const b=e.target.closest('button');if(!b)return;qz.mix=b.dataset.v;store.set('qmix',qz.mix);renderQuiz(m)};
  $('#qN').onclick=e=>{const b=e.target.closest('button');if(!b)return;qz.n=+b.dataset.v;store.set('qn',qz.n);renderQuiz(m)};
  $('#qStart').onclick=()=>{buildQuiz();drawQ()};
  buildQuiz();drawQ();
}
function drawQ(){
  const body=$('#qBody');
  if(!qz.qs.length){body.innerHTML='<div class="card empty">No questions for this selection.</div>';return}
  if(qz.i>=qz.qs.length){
    const n=qz.qs.length, pct=Math.round(qz.score/n*100);
    body.innerHTML=`<div class="card" style="margin-top:16px"><div class="row" style="gap:20px"><div class="big-score">${qz.score}/${n}</div><div><b>${pct}%</b><div class="muted">${pct>=90?'¡Excelente!':pct>=70?'¡Muy bien!':pct>=50?'Más o menos — review the misses below.':'Keep practising — review the misses below.'}</div></div></div>
     ${qz.missed.length?`<h3 style="margin-top:18px">Review</h3><div class="opts" style="margin-top:8px">${qz.missed.map(q=>`<div class="opt" ${hueStyle(q.l)} style="flex-direction:column;align-items:flex-start;cursor:default">${chip(q.l)}<span>${esc(q.q)}</span><span><b style="color:var(--good)">${esc(q.a)}</b> <span class="muted">— you said ${esc(q.pickd)}</span></span><span class="muted">${esc(q.why)}</span></div>`).join('')}</div>`:''}
     <div class="row" style="margin-top:16px"><button class="btn primary" id="qAgain">Another quiz</button></div></div>`;
    $('#qAgain').onclick=()=>{buildQuiz();drawQ()};document.onkeydown=null;return;
  }
  const q=qz.qs[qz.i];
  body.innerHTML=`<div class="card" style="margin-top:16px" ${hueStyle(q.l)}>
   <div class="row"><span class="muted" style="font-variant-numeric:tabular-nums">Question ${qz.i+1} of ${qz.qs.length}</span><div class="progress"><i style="width:${qz.i/qz.qs.length*100}%"></i></div><span class="streak">${qz.score} ✓</span></div>
   <div style="margin-top:12px">${chip(q.l)}</div><div class="q-text">${esc(q.q)}</div>
   <div class="opts">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${i+1}</span><span>${esc(o)}</span></button>`).join('')}</div>
   <div id="qWhy"></div></div>`;
  qz.answered=false;
  const answer=i=>{
    if(qz.answered)return;qz.answered=true;const pickd=q.opts[i],ok=pickd===q.a;
    if(ok)qz.score++;else qz.missed.push({...q,pickd});
    body.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(q.opts[j]===q.a)b.classList.add('right');else if(j===i)b.classList.add('wrong')});
    $('#qWhy').innerHTML=`<div class="why"><b>${ok?'¡Correcto!':'Not quite.'}</b> ${esc(q.why)}</div><div class="row" style="margin-top:12px"><button class="btn primary" id="qNext">${qz.i+1<qz.qs.length?'Next question':'See results'}</button></div>`;
    $('#qNext').onclick=()=>{qz.i++;drawQ()};$('#qNext').focus();
  };
  body.querySelector('.opts').onclick=e=>{const b=e.target.closest('.opt');if(b)answer(+b.dataset.i)};
  document.onkeydown=e=>{if(typing(e))return;const n=+e.key;if(n>=1&&n<=q.opts.length&&!qz.answered)answer(n-1);else if(e.key==='Enter'&&qz.answered&&document.activeElement.id!=='qNext'){qz.i++;drawQ()}};
}
