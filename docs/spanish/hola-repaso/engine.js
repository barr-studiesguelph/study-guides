// ---------- Numbers ----------
const ONES=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
const TENS={3:'treinta',4:'cuarenta',5:'cincuenta',6:'sesenta',7:'setenta',8:'ochenta',9:'noventa'};
const HUND={2:'doscient',3:'trescient',4:'cuatrocient',5:'quinient',6:'seiscient',7:'setecient',8:'ochocient',9:'novecient'};
// g: 'n' bare counting (uno), 'm' before masc. noun (un), 'f' before fem. noun (una)
function one(g){return g==='f'?'una':g==='m'?'un':'uno'}
function u100(n,g){
  if(n===1) return one(g);
  if(n===21) return g==='f'?'veintiuna':g==='m'?'veintiún':'veintiuno';
  if(n<30) return ONES[n];
  const t=Math.floor(n/10), u=n%10;
  return TENS[t]+(u?' y '+(u===1?one(g):ONES[u]):'');
}
function u1000(n,g){
  if(n<100) return u100(n,g);
  if(n===100) return 'cien';
  const h=Math.floor(n/100), r=n%100;
  const hw=h===1?'ciento':HUND[h]+(g==='f'?'as':'os');
  return hw+(r?' '+u100(r,g):'');
}
function numEs(n,g='n'){
  if(n===0) return 'cero';
  let out=[];
  const m=Math.floor(n/1e6), rest=n%1e6;
  if(m) out.push(m===1?'un millón':u1000(m,'m')+' millones');
  const t=Math.floor(rest/1000), r=rest%1000;
  if(t) out.push(t===1?'mil':u1000(t,g==='f'?'f':'m')+' mil');
  if(r) out.push(u1000(r,g));
  return out.join(' ');
}
const ORD=['','primero','segundo','tercero','cuarto','quinto','sexto','séptimo','octavo','noveno','décimo'];
function ordEs(n,fem){let w=ORD[n]; if(fem) return w.slice(0,-1)+'a'; if(n===1) return 'primer'; if(n===3) return 'tercer'; return w}

// ---------- Time ----------
const HOURS=['','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce'];
function minWords(m){ if(m===15) return ['cuarto','quince']; if(m===30) return ['media','treinta']; return [u100(m,'n')]; }
function timeEs(h24,m,withPart){
  // returns array of acceptable answers, first is the textbook form
  let h=h24%12||12, conj='y', mm=m;
  if(m>30){h=h%12+1; conj='menos'; mm=60-m;}
  const verb=h===1?'Es la':'Son las';
  let part='';
  if(withPart){
    const hh=m>30?(h24+1)%24:h24;
    part=hh<12&&hh>0?' de la mañana':hh>=12&&hh<20?' de la tarde':' de la noche';
  }
  const base=`${verb} ${HOURS[h]}`;
  const list=[];
  if(mm===0){list.push(base+part, base+' en punto'+part);}
  else minWords(mm).forEach(w=>list.push(`${base} ${conj} ${w}${part}`));
  if(withPart && m===0 && h24===12){list.unshift('Es mediodía','Es el mediodía');}
  if(withPart && m===0 && h24===0){list.unshift('Es medianoche','Es la medianoche');}
  return list;
}

// ---------- Verbs ----------
const V=(inf,en,l,o={})=>Object.assign({inf,en,l},o);
const VERBS=[
V('hablar','to speak',2),V('estudiar','to study',2),V('trabajar','to work',2),V('tomar','to take, drink',2),V('bailar','to dance',2),V('necesitar','to need',2),
V('comer','to eat',3),V('beber','to drink',3),V('aprender','to learn',3),V('vivir','to live',3),V('recibir','to receive',3),
V('escribir','to write',3,{part:'escrito'}),V('abrir','to open',3,{part:'abierto'}),V('llegar','to arrive',3,{spell:'gar'}),
V('leer','to read',3,{ger:'leyendo',part:'leído',forms:{preterite:['leí','leíste','leyó','leímos','leísteis','leyeron']}}),
V('tener','to have',3,{sc:'ie',yo:'tengo',strong:'tuv',fut:'tendr',cmdTu:'ten'}),
V('venir','to come',3,{sc:'ie',yo:'vengo',strong:'vin',fut:'vendr',cmdTu:'ven',ger:'viniendo'}),
V('hacer','to do, make',3,{yo:'hago',strong:'hic',pret3:'hizo',fut:'har',cmdTu:'haz',part:'hecho'}),
V('ser','to be (essence)',1,{cmdTu:'sé',forms:{present:['soy','eres','es','somos','sois','son'],preterite:['fui','fuiste','fue','fuimos','fuisteis','fueron'],imperfect:['era','eras','era','éramos','erais','eran'],subjunctive:['sea','seas','sea','seamos','seáis','sean']}}),
V('estar','to be (state, place)',4,{strong:'estuv',cmdTu:'está',forms:{present:['estoy','estás','está','estamos','estáis','están'],subjunctive:['esté','estés','esté','estemos','estéis','estén']}}),
V('ir','to go',4,{ger:'yendo',part:'ido',cmdTu:'ve',cmdNos:'vamos',forms:{present:['voy','vas','va','vamos','vais','van'],preterite:['fui','fuiste','fue','fuimos','fuisteis','fueron'],imperfect:['iba','ibas','iba','íbamos','ibais','iban'],subjunctive:['vaya','vayas','vaya','vayamos','vayáis','vayan']}}),
V('dar','to give',4,{forms:{present:['doy','das','da','damos','dais','dan'],preterite:['di','diste','dio','dimos','disteis','dieron'],subjunctive:['dé','des','dé','demos','deis','den']}}),
V('ver','to see',4,{part:'visto',forms:{present:['veo','ves','ve','vemos','veis','ven'],preterite:['vi','viste','vio','vimos','visteis','vieron'],imperfect:['veía','veías','veía','veíamos','veíais','veían']}}),
V('salir','to go out, leave',4,{yo:'salgo',fut:'saldr',cmdTu:'sal'}),
V('poner','to put',4,{yo:'pongo',strong:'pus',fut:'pondr',cmdTu:'pon',part:'puesto'}),
V('traer','to bring',4,{yo:'traigo',strong:'traj',ger:'trayendo',part:'traído'}),
V('conducir','to drive',4,{yo:'conduzco',strong:'conduj'}),
V('traducir','to translate',4,{yo:'traduzco',strong:'traduj'}),
V('conocer','to know (people, places)',4,{yo:'conozco'}),
V('saber','to know (facts)',4,{yo:'sé',strong:'sup',fut:'sabr',forms:{subjunctive:['sepa','sepas','sepa','sepamos','sepáis','sepan']}}),
V('querer','to want',5,{sc:'ie',strong:'quis',fut:'querr'}),
V('pensar','to think',5,{sc:'ie'}),V('cerrar','to close',5,{sc:'ie'}),V('entender','to understand',5,{sc:'ie'}),
V('empezar','to begin',5,{sc:'ie',spell:'zar'}),V('preferir','to prefer',5,{sc:'ie',pc:'i'}),V('pagar','to pay',5,{spell:'gar'}),
V('poder','to be able, can',6,{sc:'ue',strong:'pud',fut:'podr',ger:'pudiendo'}),
V('volver','to return',6,{sc:'ue',part:'vuelto'}),V('dormir','to sleep',6,{sc:'ue',pc:'u'}),
V('encontrar','to find',6,{sc:'ue'}),V('almorzar','to have lunch',6,{sc:'ue',spell:'zar'}),
V('pedir','to ask for, order',6,{sc:'i',pc:'i'}),V('servir','to serve',6,{sc:'i',pc:'i'}),
V('seguir','to follow',6,{sc:'i',pc:'i',yo:'sigo'}),
V('decir','to say, tell',6,{sc:'i',yo:'digo',strong:'dij',fut:'dir',cmdTu:'di',part:'dicho',ger:'diciendo'}),
V('buscar','to look for',7,{spell:'car'}),V('romper','to break',7,{part:'roto'}),
V('jugar','to play (sport)',8,{sc:'ue',spell:'gar'}),V('morir','to die',8,{sc:'ue',pc:'u',part:'muerto'}),
V('oír','to hear',10,{fut:'oir',ger:'oyendo',part:'oído',forms:{present:['oigo','oyes','oye','oímos','oís','oyen'],preterite:['oí','oíste','oyó','oímos','oísteis','oyeron']}}),
V('mentir','to lie',10,{sc:'ie',pc:'i'})
];
const PERSONS=['yo','tú','él / ella / Ud.','nosotros','vosotros','ellos / Uds.'];
const TENSES=[
 {id:'present',name:'Present',es:'Presente',l:2},
 {id:'progressive',name:'Present progressive',es:'Estar + -ndo',l:5},
 {id:'preterite',name:'Preterite',es:'Pretérito',l:7},
 {id:'imperfect',name:'Imperfect',es:'Imperfecto',l:8},
 {id:'perfect',name:'Present perfect',es:'Pretérito perfecto',l:10},
 {id:'pluperfect',name:'Past perfect',es:'Pluscuamperfecto',l:10},
 {id:'subjunctive',name:'Present subjunctive',es:'Subjuntivo',l:10},
 {id:'commands',name:'Commands',es:'Mandatos',l:11},
 {id:'future',name:'Future',es:'Futuro',l:12},
 {id:'conditional',name:'Conditional',es:'Condicional',l:12}
];
const CMD_PERSONS=['tú (affirmative)','tú (negative)','Ud.','Uds.','nosotros (let’s)','vosotros (affirmative)'];

function vtype(v){const e=v.inf.slice(-2).replace('í','i');return e}
function vstem(v){return v.inf.slice(0,-2)}
function lastSwap(s,from,to){const i=s.lastIndexOf(from);return i<0?s:s.slice(0,i)+to+s.slice(i+from.length)}
function scStem(v,stem){
  if(v.sc==='ie') return lastSwap(stem,'e','ie');
  if(v.sc==='i') return lastSwap(stem,'e','i');
  if(v.sc==='ue') return stem.includes('o')?lastSwap(stem,'o','ue'):lastSwap(stem,'u','ue');
  return stem;
}
function pcStem(v,stem){ if(v.pc==='i') return lastSwap(stem,'e','i'); if(v.pc==='u') return lastSwap(stem,'o','u'); return stem; }
function spellFix(v,stem){
  if(v.spell==='car') return stem.replace(/c$/,'qu');
  if(v.spell==='gar') return stem.replace(/g$/,'gu');
  if(v.spell==='zar') return stem.replace(/z$/,'c');
  return stem;
}
const END={
 present:{ar:['o','as','a','amos','áis','an'],er:['o','es','e','emos','éis','en'],ir:['o','es','e','imos','ís','en']},
 preterite:{ar:['é','aste','ó','amos','asteis','aron'],er:['í','iste','ió','imos','isteis','ieron'],ir:['í','iste','ió','imos','isteis','ieron']},
 imperfect:{ar:['aba','abas','aba','ábamos','abais','aban'],er:['ía','ías','ía','íamos','íais','ían'],ir:['ía','ías','ía','íamos','íais','ían']}
};
function present(v){
  if(v.forms&&v.forms.present) return v.forms.present;
  const t=vtype(v), s=vstem(v);
  return END.present[t].map((e,i)=>{
    if(i===0&&v.yo) return v.yo;
    const st=(v.sc&&[0,1,2,5].includes(i))?scStem(v,s):s;
    return st+e;
  });
}
function preterite(v){
  if(v.forms&&v.forms.preterite) return v.forms.preterite;
  if(v.strong){
    const s=v.strong, j=s.endsWith('j');
    const f=['e','iste','o','imos','isteis',j?'eron':'ieron'].map(e=>s+e);
    if(v.pret3) f[2]=v.pret3;
    return f;
  }
  const t=vtype(v), s=vstem(v);
  return END.preterite[t].map((e,i)=>{
    let st=s;
    if(i===0&&t==='ar') st=spellFix(v,s);
    if(v.pc&&(i===2||i===5)) st=pcStem(v,s);
    return st+e;
  });
}
function imperfect(v){
  if(v.forms&&v.forms.imperfect) return v.forms.imperfect;
  const t=vtype(v); return END.imperfect[t].map(e=>vstem(v)+e);
}
function future(v){const s=v.fut||v.inf;return ['é','ás','á','emos','éis','án'].map(e=>s+e)}
function conditional(v){const s=v.fut||v.inf;return ['ía','ías','ía','íamos','íais','ían'].map(e=>s+e)}
function subjunctive(v){
  if(v.forms&&v.forms.subjunctive) return v.forms.subjunctive;
  const t=vtype(v), yo=present(v)[0], base=yo.slice(0,-1), s=vstem(v);
  const end=t==='ar'?['e','es','e','emos','éis','en']:['a','as','a','amos','áis','an'];
  return end.map((e,i)=>{
    let st=base;
    if((i===3||i===4)&&v.sc&&!v.yo) st=v.pc?pcStem(v,s):s;
    if(t==='ar') st=spellFix(v,st);
    return st+e;
  });
}
function participle(v){return v.part||vstem(v)+(vtype(v)==='ar'?'ado':'ido')}
function gerund(v){if(v.ger) return v.ger; const s=vstem(v); return vtype(v)==='ar'?s+'ando':(v.pc?pcStem(v,s):s)+'iendo'}
function commands(v){
  const sub=subjunctive(v);
  return [v.cmdTu||present(v)[2],'no '+sub[1],sub[2],sub[5],v.cmdNos||sub[3],v.inf.replace(/r$/,'d')];
}
function conjugate(v,tense){
  switch(tense){
    case 'present':return present(v);
    case 'progressive':{const g=gerund(v);return ['estoy','estás','está','estamos','estáis','están'].map(a=>a+' '+g)}
    case 'preterite':return preterite(v);
    case 'imperfect':return imperfect(v);
    case 'perfect':{const p=participle(v);return ['he','has','ha','hemos','habéis','han'].map(a=>a+' '+p)}
    case 'pluperfect':{const p=participle(v);return ['había','habías','había','habíamos','habíais','habían'].map(a=>a+' '+p)}
    case 'subjunctive':return subjunctive(v);
    case 'commands':return commands(v);
    case 'future':return future(v);
    case 'conditional':return conditional(v);
  }
}

// ---------- Answer checking ----------
function norm(s){return s.toLowerCase().replace(/[¡!¿?.,;:"“”]/g,'').replace(/\s+/g,' ').trim()}
function strip(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'')}
function grade(input,answers){
  const a=norm(input); if(!a) return 'empty';
  if(answers.some(x=>norm(x)===a)) return 'ok';
  if(answers.some(x=>strip(norm(x))===strip(a))) return 'almost';
  return 'no';
}
if(typeof module!=='undefined') module.exports={numEs,ordEs,timeEs,VERBS,conjugate,grade};
