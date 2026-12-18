// Audio stays session-only unless the user explicitly saves a copy on this device.
let vaultPromise;
function vault(method,...args){
 if(!vaultPromise)vaultPromise=new Promise((resolve,reject)=>{
  const request=indexedDB.open('HitoGuitarLibrary',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('files');
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)
 });
 return vaultPromise.then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction('files',method.startsWith('get')?'readonly':'readwrite');
  const task=tx.objectStore('files')[method](...args);
  tx.oncomplete=()=>resolve(task.result);tx.onabort=()=>reject(tx.error)
 }))
}
function lessonKey(x){
 const s=x.score;let h=2166136261;
 for(const char of JSON.stringify([x.title,x.artist,s.tuning,s.capo,s.events]))h=Math.imul(h^char.charCodeAt(0),16777619);
 return 'lesson-'+(h>>>0).toString(36)
}
function cacheJob(job,key){
 if(!key&&!$('recoverQueue').checked)return;
 job.cacheId=key||'queue-'+crypto.randomUUID();
 job.persisted=key?Promise.resolve():vault('put',job.file,job.cacheId).catch(()=>toast('Could not store the import. Continuing in this session.'))
}
async function forgetJob(job){
 if(!job.cacheId)return;
 await job.persisted;await vault('delete',job.cacheId).catch(()=>toast('Unable to clear pending import.'))
}
async function showPending(){
 const list=$('recoverList');
 try{
  const keys=await vault('getAllKeys');
  for(const key of keys.filter(k=>k.startsWith('queue-'))){
   const file=await vault('get',key);if(!file)continue;
   const row=element('div','','row');
   row.append(element('span',file.name+' · interrupted import'),action('Resume',()=>{row.remove();queueFiles([file],key)}),
   action('Discard',async()=>{await vault('delete',key);row.remove()}));list.append(row)
  }
 }catch{$('recoverQueue').disabled=true}
}
function mediaActions(row,x){
 const key=lessonKey(x);
 vault('get',key).then(file=>{
  if(file){
   if(!sources.has(x))sources.set(x,file);
   row.append(action('Forget offline media',async()=>{await vault('delete',key);sources.delete(x);shelf()}))
  }else if(sources.has(x))row.append(action('Keep media offline',async()=>{
   try{await vault('put',sources.get(x),key);shelf()}catch{toast('Insufficient storage for that recording.')}
  }))
 }).catch(()=>{});
 row.append(action('Relink',()=>chooseFile('audio/*,video/*',async f=>{
  try{await vault('delete',key)}catch{}
  sources.set(x,f);shelf()
 })))
}
function takeLog(){
 try{const entries=JSON.parse(localStorage.hitoTakeLog||'[]');if(Array.isArray(entries))return entries}catch{}
 return []
}
function rememberTake(result){
 const records=result.records;
 const ranked=records.map((r,i)=>({time:r.time,score:r.miss?140:Math.abs(r.delta),i})).sort((a,b)=>b.score-a.score);
 const focus=ranked[0],start=records[Math.max(0,focus.i-2)].time,end=records[focus.i+4]?.time??piece.score.duration;
 const entry={id:lessonKey(piece),date:Date.now(),summary:result.summary,start,end,time:focus.time};
 try{localStorage.hitoTakeLog=JSON.stringify([entry,...takeLog()].slice(0,75))}catch{}
 showTakeLog()
}
function showTakeLog(){
 const key=lessonKey(piece),target=$('pastTakes');target.replaceChildren();
 for(const row of takeLog().filter(r=>r.id===key).slice(0,5)){
  const label=element('small',new Date(row.date).toLocaleString()+' · '+row.summary);
  target.append(label,action('Practice '+seconds(row.time)+' at 60%',()=>{
   $('modal').close();loopIn=row.start;loopOut=row.end;loopLabels();toggle('abLoop',true);$('rate').value='.6';seekScore(loopIn);playScore()
  }))
 }
 if(target.children.length)target.append(action('Clear take history for this lesson',()=>{try{localStorage.hitoTakeLog=JSON.stringify(takeLog().filter(r=>r.id!==key));showTakeLog()}catch{toast('Storage unavailable.')}}))
}
if(typeof indexedDB!=='undefined')showPending();
