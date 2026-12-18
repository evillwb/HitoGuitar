// Shapes use low E through high e. Course notes and tab views use the reverse order.
const shapes={
 C:['x32010','x32010'], Am:['x02210','x02310'], Em:['022000','023000'],
 E:['022100','023100'], A:['x02220','x01230'], D:['xx0232','xx0132'],
 Dm:['xx0231','xx0231'], G:['320003','210004'], F:['xx3211','xx3211'],
 Fmaj7:['xx3210','xx3210'], Cmaj7:['x32000','x32000'],
 G7:['xx546x','xx213x'], 'G7/F':['xx3433','xx1422'],
 Em7:['xx2433','xx1422'], 'Em7 shell':['xx203x','xx103x'], 'Am triad':['xxx210','xxx210'],
 Am7:['x02010','x02010'],Dm7:['xx0211','xx0211'],D7:['xx0212','xx0213'],A7:['x02020','x02030'],
 B7:['x21202','x21304'],E7:['020100','020100'],Amaj7:['x02120','x02130'],Dmaj7:['xx0222','xx0111'],
 Cadd9:['x32033','x32034'],Asus2:['x02200','x01200'],Dsus4:['xx0233','xx0123'],Dsus2:['xx0230','xx0120'],
 'C triad':['xxx553','xxx341'],'G triad':['xxx433','xxx211'],'F triad':['xxx211','xxx211'],
 'Cmaj7 shell':['x324xx','x213xx'],'G7 shell':['3x34xx','1x23xx'],'Dm7 shell':['x535xx','x213xx'],
 'Am7 shell':['5x55xx','1x23xx'],Bm7:['x24232','x13121'],Em9:['020002','010003'],A9:['x4545x','x1324x']
};
function shapeAt(u,i){
 if(parts.has(u))return lessons[u][6].split(' · ')[i>>3];
 if(u===6)return i<8?'Em':i<12?'Cmaj7':'C';
 return ({2:['Em','Am'],3:['G7','Em7 shell'],4:['G7/F','Em7'],9:['C','Am'],11:['Am triad','Am triad']})[u]?.[i>>3]||'';
}
function shapeNotes(name){
 if(!Object.hasOwn(shapes,name))return [];
 const [frets,digits]=shapes[name];
 return [...frets].flatMap((v,k)=>v==='x'?[]:[{s:5-k,f:+v,digit:+digits[k]}])
}
function courseDigit(n,i,u){
 if(!n.f)return 0;
 if(u===riffId)return riffPlan[i]?.digit||Math.min(4,n.f);
 if(u===7)return n.f===8?3:4;
 if(u===8)return n.f-1;
 const part=parts.get(u);
 if(part?.si===2||part?.si===1&&![2,4].includes(part.pi)){
  if(part.si===1&&part.pi===5&&i>=8)return n.s===3?3:2;
  return Math.min(4,n.f)
 }
 const shape=shapeAt(u,i),d=shapeNotes(shape).find(v=>v.s===n.s&&v.f===n.f);
 if(d)return d.digit;
 if(part?.si===0&&n.s<2)return n.f===1?1:4;
 return Math.min(4,n.f)
}
function heldCourseNotes(u,i,current){
 const part=parts.get(u);
 if(!current.length||!(part?.si===0||part?.si===1&&[2,4].includes(part.pi)||[4,6,9].includes(u)))return current;
 const extra=shapeNotes(shapeAt(u,i)).filter(n=>n.f&&!current.some(c=>c.s===n.s||courseDigit(c,i,u)===n.digit));
 return [...current,...extra]
}
// A barre cannot cross an open string or one sounding a lower fret.
function canPress(group,n,digit){
 const same=group.filter(v=>v.f&&v.digit===digit);
 return same.every(v=>v.f===n.f&&!group.some(y=>y.s>Math.min(n.s,v.s)&&y.s<Math.max(n.s,v.s)&&y.f<n.f))
}
// Derive a consistent position for an imported phrase. Preserve authored fingers.
function scoreFingers(events){
 return events.map((e,i)=>{
  const frets=e.notes.filter(n=>n.fret).map(n=>n.fret);
  let low=Math.min(...frets),high=Math.max(...frets);
  for(let j=Math.max(0,i-3);j<=Math.min(events.length-1,i+3);j++){
   const other=events[j];if(other.bar!==e.bar)continue;
   for(let n of other.notes)if(n.fret&&Math.max(high,n.fret)-Math.min(low,n.fret)<=3){
    low=Math.min(low,n.fret);high=Math.max(high,n.fret)
   }
  }
  const base=high<=4?1:low;
  const notes=e.notes.map(n=>studioNote(n,e));
  notes.forEach((n,k)=>{if(e.notes[k].pick)n.pick=e.notes[k].pick});
  const assigned=notes.filter((n,k)=>!n.f||e.notes[k].finger);
  for(let n of notes.filter((n,k)=>n.f&&!e.notes[k].finger).sort((a,b)=>a.f-b.f||b.s-a.s)){
   let want=Math.min(4,n.f-base+1);
   const options=[1,2,3,4].filter(d=>canPress(assigned,n,d));
   n.digit=options.sort((a,b)=>Math.abs(a-want)-Math.abs(b-want))[0]||want;
   assigned.push(n)
  }
  return notes
 })
}
function showShape(key,name){
 const el=$(key);
 if(!Object.hasOwn(shapes,name)){el.hidden=true;return}
 el.hidden=false;
 if(el.shapeName===name)return;
 el.shapeName=name;
 const [frets,digits]=shapes[name],offset=Math.max(1,Math.max(...[...frets].map(v=>+v||0))-3);
 const desc=name+' · low E to high e · '+[...frets].map((v,k)=>v==='x'?'mute':v==='0'?'open':'fret '+v+' finger '+digits[k]).join(', ');
 let grid='',dots='';
 for(let i=0;i<=4;i++)grid+='<path d="M21 '+(22+i*20)+'h100" stroke-width="'+(!i&&offset===1?4:1)+'"/>';
 for(let i=0;i<6;i++){
  const x=21+i*20,v=frets[i];
  grid+='<path d="M'+x+' 22v80"/>';
  if(v==='x'||v==='0')dots+='<text x="'+x+'" y="14">'+(v==='x'?'×':'○')+'</text>';
  else dots+='<circle cx="'+x+'" cy="'+(32+(+v-offset)*20)+'" r="7.7" fill="var(--accent)"/><text x="'+x+'" y="118">'+digits[i]+'</text>'
 }
 // Only names from the closed dictionary reach this static SVG.
 el.innerHTML='<strong>'+name+'</strong><svg aria-hidden="true" viewBox="0 0 140 124"><g stroke="var(--muted)">'+grid+'</g><g text-anchor="middle" fill="currentColor" font-size="14" font-weight="650">'+dots+(offset>1?'<text x="9" y="37">'+offset+'</text>':'')+'</g></svg>';
 el.title=desc;el.setAttribute('aria-label',desc)
}
