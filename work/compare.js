// Align a separately imported score against a finished draft. No automatic corrections.
function comparisonRows(score){
 return score.events.flatMap((e,i)=>e.notes.map((n,j)=>({i,j,time:e.time,pitch:rootPitch(score.tuning[n.string-1],n.string-1)+n.fret+score.capo,string:n.string,fret:n.fret})))
}
function compareLead(draft,reference){
 const rows=comparisonRows(draft),refs=comparisonRows(reference);
 if(rows.length>1500||refs.length>1500)throw Error('Compare shorter excerpts with up to 1,500 notes per track.');
 const pitches=new Map();
 for(const r of rows){
  if(!pitches.has(r.pitch))pitches.set(r.pitch,[]);
  pitches.get(r.pitch).push(r)
 }
 let best={count:-1};
 for(let k=970;k<=1030;k+=2){
  const scale=k/1000;
  // Count candidate offsets on a 20 ms grid. Verify the best candidates with one-to-one matching.
  const bins=new Int32Array(302);
  for(const b of refs)for(const a of pitches.get(b.pitch)||[]){
   const t=(a.time-b.time*scale)*50;
   const lo=Math.max(0,Math.ceil(t-4.00005)+150),hi=Math.min(300,Math.floor(t+4.00005)+150);
   if(lo<=hi){bins[lo]++;bins[hi+1]--}
  }
  for(let i=1;i<=300;i++)bins[i]+=bins[i-1];
  const offsets=Array.from({length:301},(_,i)=>i).sort((a,b)=>bins[b]-bins[a]).slice(0,8);
  for(const ix of offsets){
   const offset=(ix-150)/50,used=new Map();
   let strings=0;
   for(const b of refs){
    let bestDist=.080001,found=null;
    for(const a of pitches.get(b.pitch)||[]){
     const diff=Math.abs(a.time-(b.time*scale+offset));
     if(diff<bestDist&&!used.has(a)){found=a;bestDist=diff}
    }
    if(found){used.set(found,b);if(found.string===b.string)strings++}
   }
   if(best.count<used.size)best={scale,offset,count:used.size,strings,used}
  }
 }
 return {...best,rows,refs}
}
function compareStudy(){
 learnerPopup('Check the transcription','<div class="aiForm"><p>Compare this finished draft with a separate Guitar Pro or .glesson lead. The app searches ±3 seconds and ±3% tempo for equal pitches within 80 ms. Different performances and bends can disagree.</p><input id="refPick" type="file" accept=".gp,.gp3,.gp4,.gp5,.gpx,.glesson"><div role="status" id="matchStatus"></div><div id="disputes" class="aiForm"></div></div>');
 const file=$('refPick'),status=$('matchStatus'),list=$('disputes');
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return;list.replaceChildren();status.textContent='Comparing locally…';
  try{
   if(f.size>12582912)throw Error('Comparison files must be under 12 MB.');
   const bytes=new Uint8Array(await f.arrayBuffer());if(!$('modal').open||file!==$('refPick'))return;
   const x=/\.glesson$/i.test(f.name)?validateScore(JSON.parse(new TextDecoder().decode(bytes))):readGP(bytes,f.name);
   const result=compareLead(piece.score,x.score);
   status.textContent=result.count+' matching pitches · '+result.strings+' same string · '+result.refs.length+' reference notes · '+result.rows.length+' draft notes · offset '+result.offset.toFixed(2)+' s · tempo scale '+result.scale.toFixed(3);
   for(const n of result.rows){
    const ref=result.used.get(n);
    if(ref?.string===n.string)continue;
    const text=seconds(n.time)+'  ·  S'+n.string+' fret '+n.fret+'   →   '+(ref?'Reference S'+ref.string+' fret '+ref.fret:'No pitch match');
    list.append(action(text,()=>{$('modal').close();selectFret(n.i,n.j);if(stageInfo.hidden)$('editEvent').click()}))
   }
  }catch(e){status.textContent=e.message}
 }
}
function alternateString(){
 if(!fretSelection)return;
 const {k,j}=fretSelection,s=piece.score,e=s.events[k],n=e.notes[j];
 const pitch=rootPitch(s.tuning[n.string-1],n.string-1)+n.fret;
 learnerPopup('Same pitch · different position','<div class="aiForm" id="positions"></div>');
 s.tuning.forEach((v,i)=>{
  const fret=pitch-rootPitch(v,i);
  if(fret<0||fret+s.capo>24||e.notes.some(other=>other!==n&&other.string===i+1))return;
  const b=action('String '+(i+1)+'   ·   '+v+'   /   '+(fret?'Fret '+fret:'Open'),()=>{
   $('modal').close();addHistory();n.string=i+1;n.fret=fret;delete n.finger;rebuildPiece();selectFret(k,j)
  });b.disabled=i+1===n.string;$('positions').append(b)
 })
}
