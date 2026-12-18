// Reader transport, local defaults and inline learning tools.
let studioFrame=0,playGeneration=0,scrubbing=false,resumeDrag=false;
const defaults={rate:'1',spacing:132,volume:85,camera:'reset',frets:true,held:true,guide:true,reduced:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,hand:true,course:true};
let prefs={...defaults};
try{
 const saved=JSON.parse(localStorage.hitoPlayer||'{}');
 for(const k in defaults)if(typeof saved[k]===typeof defaults[k])prefs[k]=saved[k];
 if(!['.4','.5','.6','.75','.9','1','1.1','1.25'].includes(prefs.rate))prefs.rate='1';
 if(![96,132,180,240].includes(prefs.spacing))prefs.spacing=132;
 if(!['reset','follow','picking','front','director'].includes(prefs.camera))prefs.camera='reset'
}catch{}
function setCamera(mode){
 guitar3D?.view(mode);
 for(const [id,v] of Object.entries({orbitReset:'reset',followFret:'follow',straight:'front',pickView:'picking',director:'director'}))toggle(id,v===mode)
}
function applyPrefs(){
 setLevel(prefs.volume);numberFrets=prefs.frets;
 for(const [k,v] of Object.entries({digitMode:!numberFrets,labelType:numberFrets,held:prefs.held,guideJump:prefs.guide,poseHands:prefs.hand}))toggle(k,v);
 $('roll').classList.toggle('digits',!numberFrets);
 if(reading)$('rate').value=prefs.rate;
 guitar3D?.hands(prefs.hand);
 if(reading){layoutRoll();setCamera(prefs.camera);paintScore(true)}
}
function settingsPanel(){
 popup('Settings','<div id="settingsForm" class="wideForm"></div>');
 const form=$('settingsForm'),values={...prefs,dark:document.documentElement.classList.contains('dark')};
 function section(title){form.append(element('h3',title))}
 function field(k,label,opts){
  const l=element('label',label),input=element(opts?'select':'input','');input.id='setting-'+k;
  if(opts)for(const [v,t] of opts){const o=element('option',t);o.value=v;input.append(o)}
  else if(k==='volume'){input.type='range';input.min=0;input.max=100}
  else input.type='checkbox';
  input.oninput=()=>{values[k]=opts?(k==='spacing'?+input.value:input.value):k==='volume'?+input.value:input.checked;if(k==='volume')l.firstChild.textContent='Player volume · '+input.value+'%'};
  l.append(input);form.append(l)
 }
 section('Playback');
 field('volume','Player volume');field('rate','Starting speed',[...$('rate').options].map(o=>[o.value,o.textContent]));
 field('spacing','Tab spacing',[[96,'Compact'],[132,'Standard'],[180,'Wide'],[240,'Extra wide']]);
 field('frets','Show fret numbers by default');field('held','Show held notes');
 section('Guitar & motion');
 field('camera','Opening camera',[['reset','Full guitar'],['follow','Follow frets'],['picking','Picking hand'],['front','Front'],['director','Auto camera']]);
 field('guide','Beat guide');field('hand','Animated hands');field('course','3D in course lessons');field('reduced','Reduce motion');field('dark','Dark theme');
 function populate(){for(const k in values){const el=$('setting-'+k);if(typeof values[k]==='boolean')el.checked=values[k];else el.value=values[k]}$('setting-volume').oninput()}
 populate();const row=element('div','','row');form.append(row);
 row.append(action('Reset defaults',()=>{Object.assign(values,defaults,{dark:true});populate()}),action('Save settings',()=>{
  if(values.dark!==document.documentElement.classList.contains('dark'))$('theme').click();
  delete values.dark;prefs={...values};
  try{localStorage.hitoPlayer=JSON.stringify(prefs)}catch{toast('Settings apply to this session only.')}
  applyPrefs();$('modal').close();if(!reading)draw()
 },'solid push'))
}
$('settings').onclick=settingsPanel;
$('director').onclick=()=>setCamera('director');
for(const [k,v] of Object.entries({followFret:'follow',pickView:'picking',orbitReset:'reset',straight:'front'}))$(k).onclick=()=>setCamera(v);
$('guideJump').onclick=()=>{toggle('guideJump',!yes('guideJump'));paintScore(true)};
$('widePlayer').onclick=()=>{
 const on=!yes('widePlayer');toggle('widePlayer',on);$('studio').classList.toggle('immersive',on);
 $('widePlayer').textContent=on?'Exit focus':'Focus';window.scrollTo(0,0)
};
function validCurve(c){return Array.isArray(c)&&c.length>=2&&c.length<128&&c.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=1&&Math.abs(p[1])<=12)}
function curvePitch(c,t){
 let j=1;while(j<c.length-1&&c[j][0]<t)j++;
 const [u,a]=c[j-1],[v,b]=c[j];
 return a+(b-a)*Math.max(0,Math.min(1,(t-u)/Math.max(.00001,v-u)))
}
let rollPositions=[];
function layoutRoll(){
 let x=-50;
 rollPositions=piece.score.events.map((e,i,list)=>x=i?x+Math.max(34,(e.time-list[i-1].time)*prefs.spacing):e.time*prefs.spacing)
}
function rollX(t,i){
 const ev=piece.score.events,a=ev[i],b=ev[i+1];
 return rollPositions[i]+(t-a.time)*(b&&t>=a.time?(rollPositions[i+1]-rollPositions[i])/Math.max(.00001,b.time-a.time):prefs.spacing)
}
function rollTime(x){
 const ev=piece.score.events;
 let j=rollPositions.findIndex(v=>v>x);
 if(j<0)j=ev.length;
 const i=Math.max(0,j-1);
 return ev[i].time+(x-rollPositions[i])*(j>0&&ev[j]?(ev[j].time-ev[i].time)/(rollPositions[j]-rollPositions[i]):1/prefs.spacing)
}
function beatGuide(e,next,unit,dx,i){
 const dot=$('beatBall'),show=yes('guideJump')&&!prefs.reduced;
 dot.hidden=!show;if(!show)return;
 const a=e.notes[0],b=next?.notes[0]||a;
 const span=next?Math.max(.001,next.time-e.time):1;
 const p=next?Math.max(0,Math.min(1,1-(next.time-playTime)/Math.min(span,.48))):0;
 const k=p*p*(3-2*p),rise=4*p*(1-p);
 const x=rollPositions[i]-dx+(next?(rollPositions[i+1]-rollPositions[i])*k:0);
 const y=40+(a.string-1+(b.string-a.string)*k)*24-13-19*rise;
 dot.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(1+.22*rise)+')'
}
// Read input.value before stop() repaints the old time. Native range handles pointer capture.
function startSeek(){
 if(scrubbing)return;resumeDrag=playing;scrubbing=true;if(playing)pauseScore()
}
function previewSeek(t){
 startSeek();playTime=Math.max(0,Math.min(piece.score.duration,t));
 $('scrub').value=playTime;paintScore()
}
function finishSeek(){
 if(!scrubbing)return;scrubbing=false;if(!reading)return;
 if(yes('abLoop')&&(playTime<loopIn||playTime>=loopOut))toggle('abLoop',false);
 seekScore(playTime);if(resumeDrag&&playTime<piece.score.duration-.005)playScore();resumeDrag=false
}
$('scrub').oninput=e=>previewSeek(+e.target.value);
$('scrub').onchange=finishSeek;
$('scrub').onpointerup=$('scrub').onpointercancel=$('scrub').onblur=finishSeek;
let dragTab=null,ignoreClick=false;
$('roll').onpointerdown=e=>{
 if(e.button!==0)return;dragTab={x:e.clientX,t:playTime,id:e.pointerId};ignoreClick=false
};
$('roll').onpointermove=e=>{
 if(!dragTab||dragTab.id!==e.pointerId||!e.buttons)return;
 const dx=e.clientX-dragTab.x;
 if(Math.abs(dx)<5&&!ignoreClick)return;
 ignoreClick=true;$('roll').setPointerCapture(e.pointerId);previewSeek(rollTime(rollX(dragTab.t,indexAt(dragTab.t))-dx))
};
$('roll').onpointerup=$('roll').onpointercancel=$('roll').onlostpointercapture=()=>{if(dragTab&&ignoreClick)finishSeek();dragTab=null};
$('roll').addEventListener?.('click',e=>{if(ignoreClick&&e.detail){e.stopImmediatePropagation();e.preventDefault();ignoreClick=false}},true);
function tutorial(index){
 const film=JSON.parse($('tutorialAssets').textContent)[index];
 const x=standardScore(film.title,film.events,16);x.artist='HitoGuitar video lab';x.score.bpm=60;x.score.tips=film.tips;
 x.score.sections=[{time:0,name:'Listen'},{time:8,name:'Play along'}];
 const data=Uint8Array.from(atob(film.data),c=>c.charCodeAt(0));
 const file=new File([data],film.title+'.webm',{type:'video/webm'});
 sources.set(x,file);openScore(x);
 if(scoreSource===x){recordingMode=true;$('media').muted=false;$('sourceMode').textContent='Audio · Recording'}
}
function showFilms(){
 if($('films').childElementCount)return;
 JSON.parse($('tutorialAssets').textContent).forEach((f,i)=>{
  const b=action('',()=>tutorial(i),'filmTile');b.append(element('small','▶   0'+(i+1)+'   /   '+['Fretting','Picking','Chords','Intervals'][i]),element('strong',f.title));$('films').append(b)
 })
}
const symbols={'':'Plain',h:'Hammer-on',p:'Pull-off','h/p':'Legato',b:'Bend',r:'Release','~':'Vibrato','/':'Slide up','\\':'Slide down',x:'Muted',harm:'Harmonic',T:'Tap',whammy:'Whammy'};
const symbolGuide='h hammer-on   p pull-off   b bend   r release   ~ vibrato   / slide up   \\ slide down   T tap   x muted   <> harmonic   w whammy';
function techLabel(t){return Object.hasOwn(symbols,t)?symbols[t]:t||'Plain'}
function techOptions(t){
 const select=document.createElement('select');
 for(const key of new Set([...Object.keys(symbols),t||''])){
  select.add(new Option(key?key+' · '+techLabel(key):'Plain',key||'plain',key===(t||'')))
 }
 return select.innerHTML
}
function tabCell(n,f=n.fret){
 if(n.tech==='x')return 'x';
 if(n.tech==='harm')return '<'+f+'>';
 if(n.tech==='T')return 'T'+f;
 return String(f)+(n.whammy||n.tech==='whammy'?'w':n.tech||'')
}
$('symbolKey').onclick=()=>popup('Tab symbols','<p>5h7 means pick fret 5 and hammer onto 7. For 7p5, pull off from 7 to 5. Mark the first note in the editor.</p><p>'+symbolGuide.replace('<>','&lt;&gt;')+'</p>');
$('videoTab').onclick=$('convert').onclick=()=>showLibrary(false,true);
let clipRun=0;
function resetClip(){
 clipRun++;$('clipState').textContent='';$('clipGo').disabled=false;$('clipCancel').hidden=$('clipResult').hidden=true;
 for(const id of ['clipReview','clipRaw','clipText','clipSave'])$(id).onclick=null;
 $('clipPreview').textContent=''
}
for(const id of ['clipIn','clipTempo','clipEngine','clipHints'])$(id).onchange=resetClip;
$('clipCancel').onclick=()=>{resetClip();$('clipState').textContent='Cancelled'};
$('clipGo').onclick=async()=>{
 const f=$('clipIn').files[0],bpm=+$('clipTempo').value,output=$('clipState');
 resetClip();
 if(!f||!(bpm>=30&&bpm<=260)){output.textContent='Choose a file and a tempo from 30 to 260.';return}
 const token=clipRun,live=()=>clipRun===token;
 $('clipGo').disabled=true;$('clipCancel').hidden=false;output.textContent='Decoding audio…';
 const progress=n=>{if(live())output.textContent='Analyzing locally · '+n+'%';else throw Error('Cancelled')};
 try{
  const {x,raw}=$('clipEngine').value==='quick'?{x:await localScore(f,progress,bpm)}:await neuralDraft(f,bpm,$('clipEngine').value==='flat',progress,live);
  if(!live())return;
  if($('clipHints').checked)suggestLinks(x.score.events);
  else for(const e of x.score.events)for(const n of e.notes){n.tech='';delete n.curve}
  validateScore(x);
  const tab=textTab(x),count=x.score.events.filter(e=>e.notes.some(n=>n.tech)).length;
  output.textContent=x.score.events.length+' attacks · '+count+' marked · Verify positions and techniques.';
  $('clipPreview').textContent=tab;$('clipResult').hidden=false;
  $('clipReview').onclick=()=>{sources.set(x,f);openScore(x);if(scoreSource===x){dirty=true;rebuildPiece()}};
  $('clipText').onclick=()=>downloadFile(new Blob([tab],{type:'text/plain'}),'HitoGuitar-tab.txt');
  $('clipSave').onclick=()=>downloadFile(new Blob([JSON.stringify(x)],{type:'application/json'}),'HitoGuitar.glesson');
  $('clipRaw').hidden=!raw;
  $('clipRaw').onclick=()=>downloadFile(new Blob([JSON.stringify(raw)]),'pitch-candidates.json')
 }catch(err){if(live())output.textContent=err.message}
 finally{if(live()){$('clipGo').disabled=false;$('clipCancel').hidden=true}}
};






















const study={bpm:90,click:false,ramp:false,laps:0};
function resetStudy(){
 const s=piece.score,first=s.events[0],change=s.events.find(e=>e.bar>first.bar);
 study.bpm=Math.max(30,Math.min(260,Math.round(Number.isFinite(s.bpm)?s.bpm:change?240/(change.time-first.time):90)));
 study.laps=0;study.click=study.ramp=false;
 $('practiceTools').hidden=true;toggle('studyMode',false);updateStudy()
}
function updateStudy(){
 const tools=$('practiceTools');
 tools.innerHTML='<div class="row"><button id="beatClick">Metronome</button><input aria-label="Beats per minute" type="number" min="30" max="260" id="studyTempo"><small>BPM · 4/4</small><button id="tempoTap">Tap tempo</button><button id="ladder">Speed ladder</button><small id="lapCount"></small><button id="reviewTake">Analyze take</button><button id="fretCam">Fret camera</button></div>';
 $('studyTempo').value=study.bpm;toggle('beatClick',study.click);toggle('ladder',study.ramp);
 $('beatClick').onclick=()=>{study.click=!study.click;toggle('beatClick',study.click);if(playing)playScore()};
 $('studyTempo').onchange=e=>{study.bpm=Math.min(260,Math.max(30,Math.round(+e.target.value||90)));e.target.value=study.bpm;if(playing)playScore()};
 const taps=[];
 $('tempoTap').onclick=()=>{let t=performance.now();if(t-taps.at(-1)>2100)taps.length=0;taps.push(t);if(taps.length>6)taps.shift();if(taps.length>1){$('studyTempo').value=Math.round(60000*(taps.length-1)/(t-taps[0]));$('studyTempo').dispatchEvent(new Event('change'))}};
 $('ladder').onclick=()=>{study.ramp=!study.ramp;study.laps=0;toggle('ladder',study.ramp);if(study.ramp){toggle('abLoop',true);$('rate').value='.5';if(playing)playScore()}lapInfo()};
 $('reviewTake').onclick=analyzeTake;$('fretCam').onclick=cameraGuide;lapInfo()
}
function lapInfo(){$('lapCount').textContent=study.ramp?'Loop '+(study.laps+1)+' · faster every 3 repeats up to 100%':'Repeat a loop to build speed.'}
function nextLap(){study.laps++;if(study.ramp&&study.laps%3===0&&+$('rate').value<1)$('rate').selectedIndex++;lapInfo()}
$('studyMode').onclick=()=>{toggle('studyMode',$('practiceTools').hidden);$('practiceTools').hidden=!yes('studyMode')};
function textTab(score){
 let rows=[],s=score.score;
 for(let i=0;i<s.events.length;i+=16){
  let block=s.events.slice(i,i+16);rows.push(seconds(block[0].time)+'   Bar '+block[0].bar);
  const staff=s.tuning.map(t=>t.padEnd(3)+'|');
  for(const e of block){
   const cells=staff.map((_,k)=>{const n=e.notes.find(n=>n.string===k+1);return n?tabCell(n):''});
   const w=Math.max(2,...cells.map(c=>c.length))+1;
   cells.forEach((c,k)=>staff[k]+=c.padEnd(w,'-'))
  }
  rows.push(...staff.map(s=>s+'|'),'')
 }
 return [score.title,'Capo '+s.capo+' · one column per attack',symbolGuide,'',...rows].join('\n')
}
$('paperTab').onclick=()=>{
 const text=textTab(piece);
 popup('Text tab','<pre id="ascii"></pre><button id="saveAscii">Save .txt</button>');$('ascii').textContent=text;
 $('saveAscii').onclick=()=>downloadFile(new Blob([text],{type:'text/plain'}),'HitoGuitar-tab.txt')
};
applyPrefs();
