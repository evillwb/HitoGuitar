const peaksByFile=new WeakMap();
async function loadWave(file){
 if(file.size>120*1024*1024||peaksByFile.has(file)){drawWave();return}
 try{
  const {rms,duration}=await audioFeatures(file);
  peaksByFile.set(file,{rms,duration});
  if(reading&&sources.get(scoreSource)===file)drawWave()
 }catch{} // Planned attacks remain visible if there is no audio stream.
}
function drawWave(){
 const cv=$('wave'),g=cv.getContext('2d'),s=piece.score,data=peaksByFile.get(sources.get(scoreSource));
 const bins=new Float32Array(400);
 if(data){
  for(let j=0;j<bins.length;j++){
   const from=Math.floor(mapped(j*s.duration/400)*100),end=Math.ceil(mapped((j+1)*s.duration/400)*100);
   for(let k=from;k<Math.min(end,data.rms.length);k++)bins[j]=Math.max(bins[j],data.rms[k])
  }
  cv.title='Recording amplitude'
 }else{
  for(const e of s.events){
   const x=Math.floor(400*e.time/s.duration),len=Math.min(400-x,Math.ceil(400*e.duration/s.duration));
   for(let j=0;j<len;j++)bins[x+j]=Math.max(bins[x+j],Math.sqrt(e.notes.length)*Math.exp(-j*3/len))
  }
  cv.title='Tab attack overview'
 }
 const scale=26/Math.max(.001,...bins);g.clearRect(0,0,1200,60);g.fillStyle='#9d94dc';
 bins.forEach((v,i)=>g.fillRect(3*i,29-v*scale,2,2+2*v*scale));
 g.fillStyle='#ffa26d';
 for(const section of s.sections)g.fillRect(1200*section.time/s.duration,0,3,60)
}
// Analyze locally at 12 kHz. Onset strength is positive change in log energy.
async function audioFeatures(file){
 if(!file||file.size>120*1024*1024)throw Error('Choose audio or video under 120 MB.');
 const buf=await new OfflineAudioContext(1,1,12000).decodeAudioData(await file.arrayBuffer());
 if(buf.duration>900)throw Error('Use up to 15 minutes of audio.');
 const x=buf.getChannelData(0),onsets=[],rms=[];
 let last=0;
 for(let i=0;i<x.length;i+=120){
  let power=0;for(let j=i;j<Math.min(i+120,x.length);j++)power+=x[j]*x[j];
  const amp=Math.sqrt(power/120);rms.push(amp);
  onsets.push(Math.max(0,Math.log((amp+.005)/(last+.005)))*Math.min(1,amp*30));
  last=.75*amp+.25*last
 }
 return {x,onsets,rms,duration:buf.duration}
}
function alignGuess(events,onsets){
 if(events.length<4)throw Error('Mark at least four attacks before aligning.');
 const times=events.filter((_,i)=>i%Math.max(1,Math.ceil(events.length/160))===0).map(e=>e.time*100);
 let best={score:0},second=0;
 const score=(d,r)=>{
  let sum=0,hits=0;
  for(let t of times){
   const i=Math.round(t*r+d);
   let value=0;
   for(let j=-3;j<=3;j++)value=Math.max(value,(onsets[i+j]||0)*(1-.12*Math.abs(j)));
   if(value>.17)hits++;sum+=Math.min(2,value)
  }
  const rank=sum/times.length-.04*Math.abs(r-1)-.00001*Math.abs(d);
  if(rank>best.score){if(Math.abs(d-best.d)>10)second=best.score;best={score:rank,d,r,hits}}
  else if(Math.abs(d-best.d)>10)second=Math.max(second,rank)
 };
 for(let d=-Math.min(3000,Math.ceil(times[0])+500);d<Math.min(3001,onsets.length);d+=2)score(d,1);
 const seed=best.d;
 if(seed==null)throw Error('No clear attack pattern. Try manual sync.');
 for(let d=seed-10;d<=seed+10;d++)for(let k=-20;k<=20;k++)score(d,1+k*.001);
 if(best.hits<times.length*.45)throw Error('Too few matching attacks. Use manual sync.');
 return {...best,delay:best.d/100,confidence:best.score-second<.05?'Several offsets match. Check the first bar.':'Check the first and last bars before saving.'}
}
async function alignRecording(){
 const btn=$('autoSync'),file=sources.get(scoreSource),original=piece;
 btn.disabled=true;btn.textContent='Listening…';
 try{
  const a=await audioFeatures(file);
  if(piece!==original||btn!==$('autoSync')||!$('modal').open)return;
  const s=piece.score,result=alignGuess(s.events,a.onsets);
  const end=Math.min(s.duration-.01,(s.duration-.01)/result.r);
  $('anchors').textContent='Suggested offset '+Math.round(result.delay*1000)+' ms · speed ratio '+result.r.toFixed(3)+' · '+result.confidence;
  btn.disabled=false;btn.textContent='Apply estimate';
  btn.onclick=()=>{
   const x=copy(piece);x.score.sync=result.r===1?[]:[[0,0],[end,end*result.r]];x.score.delay=result.delay;
   validateScore(x);addHistory();piece=x;changed();seekScore(playTime);$('modal').close()
  }
 }catch(err){btn.disabled=false;btn.textContent='Auto-align';if(btn===$('autoSync'))$('anchors').textContent=err.message}
}
function takeMetrics(s,a,offset){
 const records=[];
 let last=-1;
 for(let k=0;k<s.events.length;k++){
  const e=s.events[k],t=Math.round((e.time+offset)*100);
  if(t>=a.rms.length)break;
  const half=Math.min(16,Math.round(((s.events[k+1]?.time??e.time+.4)-e.time)*48));
  let best=0,at=-1;
  for(let j=Math.max(last+1,t-half,0);j<=t+half;j++){
   const score=(a.onsets[j]||0)*(1-.35*Math.abs(j-t)/Math.max(1,half));
   if(score>best&&score>.12){best=score;at=j}
  }
  if(at<0){records.push({time:e.time,miss:true});continue}
  last=at;
  const row={time:e.time,delta:(at-t)*10,db:20*Math.log10(Math.max(.0001,...a.rms.slice(at,at+7)))};
  if(e.notes.length===1){
   const n=e.notes[0],target=rootPitch(s.tuning[n.string-1],n.string-1)+s.capo+n.fret;
   const pitches=[];
   for(let j=at+3;j<at+Math.min(55,e.duration*100-4);j+=4){
    const f=detect(a.x.subarray(j*120,j*120+700),12000);
    if(f)pitches.push(Math.round((69+12*Math.log2(f/440)-target)*100))
   }
   if(pitches.length)row.pitch=/bend|^b$/.test(n.tech)?'Bend peak '+Math.max(...pitches)+'¢':(median(pitches)>0?'+':'')+median(pitches)+'¢'
  }
  records.push(row)
 }
 const hits=records.filter(r=>!r.miss);
 if(!hits.length)throw Error('No matching attacks. Align the start or use a clearer take.');
 const mean=key=>hits.reduce((v,r)=>v+r[key],0)/hits.length;
 const avg=mean('delta'),db=mean('db'),sd=Math.sqrt(hits.reduce((sum,r)=>sum+(r.db-db)**2,0)/hits.length);
 return {records,summary:hits.length+'/'+records.length+' attacks matched · '+(Math.abs(avg)<.5?'on time':Math.round(Math.abs(avg))+' ms '+(avg<0?'early':'late'))+' on average · '+sd.toFixed(1)+' dB level variation'}
}
function analyzeTake(){
 popup('Analyze a take','<div class="wideForm"><p>Play the same arrangement at original speed, then load your isolated take. Compare attack timing, note level and single-note pitch. Bends show the peak above the starting note.</p><input type="file" id="takeFile" accept="audio/*,video/*"><label>Intro offset (seconds) <input id="takeOffset" type="number" step=".01" value="0"></label><button id="takeGo">Analyze locally</button><p id="takeSummary"></p><pre id="takeLines"></pre><h3>Recent attempts</h3><div id="pastTakes" class="aiForm"></div></div>');
 showTakeLog();const btn=$('takeGo');btn.onclick=async()=>{
  btn.disabled=true;
  try{
   const a=await audioFeatures($('takeFile').files[0]);
   if(btn!==$('takeGo'))return;
   const result=takeMetrics(piece.score,a,+$('takeOffset').value);
   $('takeSummary').textContent=result.summary;rememberTake(result);
   $('takeLines').textContent=result.records.slice(0,300).map(r=>seconds(r.time)+'   '+(r.miss?'No clear attack':(r.delta>0?'+':'')+r.delta+' ms   '+Math.round(r.db)+' dB   '+(r.pitch||''))).join('\n')
  }catch(e){if(btn===$('takeGo'))$('takeSummary').textContent=e.message}
  btn.disabled=false
 }
}
// Calibrate an unobstructed neck, then estimate the most changed fret region.
function fretRegion(a,b,start,end,w,h){
 const dx=end.x-start.x,dy=end.y-start.y,len=Math.hypot(dx,dy);
 if(len<80)throw Error('Move closer so the first twelve frets span at least 80 pixels.');
 const scores=Array(12).fill(0),sizes=Array(12).fill(0);
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const t=((x-start.x)*dx+(y-start.y)*dy)/(len*len);
  if(t<0||t>=1||Math.abs((x-start.x)*dy-(y-start.y)*dx)>len*len*.08)continue;
  const k=Math.min(11,Math.floor(-12*Math.log2(1-t/2))),i=(y*w+x)*4;
  let diff=0;for(let c=0;c<3;c++)diff+=Math.abs(a[i+c]-b[i+c]);
  sizes[k]++;if(diff>105)scores[k]++
 }
 const fractions=scores.map((v,i)=>v/Math.max(1,sizes[i])),max=Math.max(...fractions);
 return max<.12||fractions.filter(v=>v>.4).length>7?0:fractions.indexOf(max)+1
}
function cameraGuide(){
 popup('Fret camera · experimental','<div class="wideForm"><p>Fix the camera facing the neck. Keep your hand away, then tap the nut and the 12th fret wire at the center of the neck. After calibration, press a note. This estimates the active region from movement, not individual fingers.</p><canvas id="cameraPreview" width="640" height="360"></canvas><p id="camMsg">Waiting for camera permission…</p><div class="row"><button id="recalibrate">Start over</button><button id="useFret" disabled>Use equivalent position</button></div></div>');
 const cv=$('cameraPreview'),msg=$('camMsg'),v=document.createElement('video'),g=cv.getContext('2d',{willReadFrequently:true});
 let points=[],base,stream,loop,proposal;
 const close=()=>{clearInterval(loop);stream?.getTracks().forEach(t=>t.stop());v.srcObject=null};
 $('modal').addEventListener('close',close,{once:true});
 $('recalibrate').onclick=()=>{points=[];base=null;$('useFret').disabled=true};
 cv.onclick=e=>{
  if(!v.videoWidth||points.length===2)return;
  points.push({x:e.offsetX*640/cv.clientWidth,y:e.offsetY*360/cv.clientHeight});
  if(points.length===2){g.drawImage(v,0,0,640,360);base=g.getImageData(0,0,640,360).data}
 };
 $('useFret').onclick=()=>{
  if(!proposal)return;
  addHistory();const n=piece.score.events[attack].notes[0];n.string=proposal.string;n.fret=proposal.fret;n.finger=0;
  changed();$('modal').close()
 };
 (async()=>{
  try{
   stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
   if(!$('modal').open||cv!==$('cameraPreview'))return close();
   v.muted=true;v.srcObject=stream;await v.play();
   if(!$('modal').open||cv!==$('cameraPreview'))return close();
   loop=setInterval(()=>{
    g.drawImage(v,0,0,640,360);
    const image=base&&g.getImageData(0,0,640,360).data;
    for(const p of points){g.fillStyle='#ffb070';g.fillRect(p.x-4,p.y-4,8,8)}
    if(!base){msg.textContent=points.length?'Tap fret 12':'Tap the nut';return}
    let f;try{f=fretRegion(base,image,...points,640,360)}catch(err){msg.textContent=err.message;return}
    const s=piece.score,notes=s.events[attack].notes,n=notes[0],pitch=rootPitch(s.tuning[n.string-1],n.string-1)+n.fret;
    proposal=notes.length===1&&f?s.tuning.map((v,k)=>({string:k+1,fret:pitch-rootPitch(v,k)})).find(x=>x.fret+s.capo===f&&x.fret>0&&x.string!==n.string):null;
    $('useFret').disabled=!proposal;
    msg.textContent=f?'Estimated fret '+f+(proposal?' · Same pitch on string '+proposal.string+' at fret '+proposal.fret:' · No alternative for the current note'):'No clear fret region'
   },160)
  }catch{close();msg.textContent='Camera unavailable. Allow camera access or use Edit tab.'}
 })()
}
