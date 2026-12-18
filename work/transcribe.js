// Origin markers describe the movement into the next note on the same string.
function resolveLinks(events){
 const next=new Map();
 for(let i=events.length-1;i>=0;i--)for(const n of events[i].notes){
  const dest=next.get(n.string);
  if(dest&&dest.fret!==n.fret){
   if(n.tech==='h/p')n.tech=dest.fret>n.fret?'h':'p';
   if(n.tech==='/'&&dest.fret<n.fret)n.tech='\\'
  }
  next.set(n.string,n)
 }
}
function suggestLinks(events){
 for(let i=0;i<events.length-1;i++){
  const e=events[i],after=events[i+1],n=e.notes[0],dest=after.notes[0];
  if(n.tech||n.curve||e.notes.length!==1||after.notes.length!==1||n.string!==dest.string)continue;
  const dt=after.time-e.time,diff=dest.fret-n.fret;
  if(!diff||Math.abs(diff)>4||dt<.065||dt>.215||dt-e.duration>.035)continue;
  if(after.confidence&&e.confidence&&after.confidence>e.confidence*1.12)continue;
  n.tech=diff>0?'h':'p'
 }
}
function pitchMark(bend){
 const edge=Math.max(1,Math.floor(bend.length/5)),avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
 const start=avg(bend.slice(0,edge)),end=avg(bend.slice(-edge));
 if(start-end>=2)return 'r';
 if(end-start>=2||Math.max(...bend.slice(edge,-edge))-start>=3&&Math.abs(end-start)<1&&Math.min(...bend)>=start-1)return 'b';
 return '~'
}
// Inference runs in a disposable worker. Cancel or change the input to stop it.
function runPitch(samples,progress,live){
 return new Promise((resolve,reject)=>{
  const source=Uint8Array.from(atob($('pitchEngine').textContent),c=>c.charCodeAt(0));
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  let worker,timer;
  function done(err,result){clearInterval(timer);worker?.terminate();URL.revokeObjectURL(url);err?reject(err):resolve(result)}
  try{
   worker=new Worker(url);
   timer=setInterval(()=>{if(!live())done(Error('Analysis cancelled'))},150);
   worker.onerror=e=>done(Error(e.message||'Worker failed. Try Quick mode.'));
   worker.onmessage=({data})=>{
    if(!live())return done(Error('Analysis cancelled'));
    if(data.error)return done(Error(data.error));
    if(data.notes)return done(null,data.notes);
    progress(data.progress)
   };
   worker.postMessage(samples,[samples.buffer])
  }catch(e){done(e)}
 })
}
function leadFromRaw(raw,duration,bpm,flat,name){
 const chosen=[],tuning=flat?[63,58,54,49,44,39]:[64,59,55,50,45,40];
 for(const n of raw){
  if(n.pitchMidi<tuning[5]||n.pitchMidi>tuning[0]+24||n.amplitude<.32||n.startTimeSeconds<0||n.startTimeSeconds>=duration)continue;
  const p=chosen.at(-1),strength=x=>x.amplitude*Math.sqrt(Math.min(.16,x.durationSeconds));
  if(p&&n.startTimeSeconds-p.startTimeSeconds<.066){if(strength(n)>strength(p))chosen.pop();else continue}
  chosen.push(n)
 }
 if(!chosen.length)throw Error('No clear lead notes. Try a cleaner recording.');
 let states=[{cost:0}];
 for(const n of chosen){
  const next=[];
  tuning.forEach((root,k)=>{
   const f=n.pitchMidi-root;if(f<0||f>24)return;
   const options=states.map(prev=>{
    const p=prev.note,d=p?Math.abs(f-p.fret):0;
    const cost=prev.cost+(p?Math.abs(k+1-p.string)*1.35+Math.max(0,d-3)*1.8+d*.17:0)+Math.abs(f-11)*.07;
    return {cost,prev,note:{string:k+1,fret:f,tech:''}}
   });next.push(options.sort((a,b)=>a.cost-b.cost)[0])
  });states=next
 }
 const path=[];for(let p=states.sort((a,b)=>a.cost-b.cost)[0];p.note;p=p.prev)path.push(p.note);path.reverse();
 const events=chosen.map((n,i)=>{
  const note=path[i],time=n.startTimeSeconds,len=Math.min(duration-time,n.durationSeconds,(chosen[i+1]?.startTimeSeconds??duration)-time);
  const bend=n.pitchBends||[];
  if(bend.length>=6&&Math.max(...bend)-Math.min(...bend)>=3&&len>.14){
   note.curve=bend.slice(0,100).map((v,j)=>[j/(Math.min(bend.length,100)-1),v/3]);note.tech=pitchMark(bend)
  }
  return {time,duration:len,notes:[note],bar:1+Math.floor(time*bpm/240),attack:i%2?'up':'down',evidence:'estimated',confidence:+n.amplitude.toFixed(3)}
 });
 const x=standardScore(name,events,duration);x.score.bpm=bpm;
 if(flat)x.score.tuning=['E♭4','B♭3','G♭3','D♭3','A♭2','E♭2'];
 x.score.sections=[];x.score.tips=[];
 for(let i=0;i<events.length;i+=16){
  const group=events.slice(i,i+16),time=i?group[0].time:0,headline='Phrase '+(i/16+1);
  const stringChanges=group.filter((e,j)=>j&&e.notes[0].string!==group[j-1].notes[0].string).length;
  const cue=group.some(e=>e.notes[0].curve)?'Listen for pitch movement and check the bend against the original.':stringChanges>5?'Isolate the string crossings. Keep your picking motion small.':'Play slowly with a steady pulse. Check the note releases.';
  x.score.sections.push({name:headline,time});x.score.tips.push({time,headline,body:cue+' Estimated lead · verify strings and picking.',chord:''})
 }
 return x
}
async function neuralDraft(f,bpm,flat,progress,live){
 if(f.size>120*1024*1024)throw Error('Choose a clip under 120 MB.');
 const offline=new OfflineAudioContext(1,1,22050);
 const audio=await offline.decodeAudioData(await f.arrayBuffer());
 if(audio.duration<.75||audio.duration>120)throw Error('For neural mode use a clip between 0.75 seconds and 2 minutes.');
 if(!live())throw Error('Cancelled');
 const samples=new Float32Array(audio.length);
 for(let c=0;c<audio.numberOfChannels;c++){
  const channel=audio.getChannelData(c);for(let i=0;i<samples.length;i++)samples[i]+=channel[i]/audio.numberOfChannels
 }
 const raw=await runPitch(samples,progress,live);
 return {raw,x:leadFromRaw(raw,audio.duration,bpm,flat,f.name.replace(/\.[^.]+$/,''))}
}
