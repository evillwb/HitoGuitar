// Independent Three.js scene for course playback. Keep the playable flat neck for input drills.
let courseScene=null;
$('courseToggle').onclick=()=>{prefs.course=!prefs.course;draw()};
function courseView(){
 const cv=$('courseGuitar');
 const use=prefs.course&&!reading&&!$('practice').hidden&&!drill&&!!window.buildHitoGuitar&&steps.length;
 cv.hidden=!use;canvas.hidden=!!use;toggle('courseToggle',!!use);$('courseToggle').hidden=reading||!!drill;
 $('hand').hidden=!!use;$('angleWrap').hidden=!!use||!handAvailable();$('courseToggle').textContent=use?'Show diagram':'3D guitar';
 $('viewTitle').textContent=use?'Live guitar':handAvailable()?'Hand diagram':'Fretboard';
 if(!use)return false;
 try{
  if(!courseScene){courseScene=window.buildHitoGuitar(cv);courseScene.view('follow')}
  const [lo,hi]=range();let i=pos,j=i+1;
  while(i>lo&&!steps[i]?.length)i--;
  while(j<hi&&!steps[j]?.length)j++;
  const interval=Math.max(.04,(j-i)*30/+$('tempo').value);
  if(j>=hi)j=lo;
  const ns=k=>(steps[k]||[]).map(n=>({...n,digit:finger(n,k)}));
  const notes=manual?[{...manual,digit:finger(manual,i)}]:ns(i),next=manual?[]:ns(j);
  const t=run?Math.max(0,(performance.now()-hit)/1000):0;
  const pluck=[6,9].includes(id)||parts.get(id)?.si===0;
  courseScene.update({notes,next,hold:prefs.held&&!manual?heldCourseNotes(id,i,notes):notes,future:prefs.held?heldCourseNotes(id,j,next):next,
   capo:0,frets:prefs.frets,t,interval,remaining:interval-t,up:!!(i%2),nextUp:!!(j%2),pluck,nextPluck:pluck,guide:prefs.guide,reduced:prefs.reduced,showHands:prefs.hand});
  if(run&&!prefs.reduced)raf=requestAnimationFrame(draw);return true
 }catch(e){console.warn(e);prefs.course=false;cv.hidden=true;canvas.hidden=false;return false}
}
// Presets are percentages. Rebuild only the effect graph when a control changes.
const presets={'Studio clean':[24,0,0,48,48,74,0,9],'Velvet soul':[58,12,16,57,64,43,10,19],'Glass math':[49,5,0,36,50,86,31,12],'Cloud trails':[39,9,28,46,43,55,55,68],'Muted funk':[69,16,54,32,64,71,0,5],'Indie crunch':[35,61,4,51,65,58,14,14],'Midnight lead':[56,73,19,47,74,59,36,22]};
const knobs=['Compression','Drive','Phaser','Bass','Mids','Treble','Delay','Room'];
const rack={enabled:false,values:[...presets['Studio clean']],name:'Studio clean'};
try{
 const v=JSON.parse(localStorage.hitoRack);
 if(Array.isArray(v)&&v.length===8&&v.every(n=>Number.isFinite(n)&&n>=0&&n<=100)){rack.values=v;rack.name='Custom'}
}catch{}
let pedalGraph=null;
const extraFx={...rigDefaults};
const bypassFx=new Set();
let soloString=0,bendsOn=true;
presets['Sunset stack']=[46,83,44,52,43,59,23,18];
presets['Sea glass']=[45,7,0,40,62,77,36,44];
presets['Pulse clean']=[50,12,0,51,45,56,9,19];
function applyTone(values,name='Custom'){
 bypassFx.clear();
 if(name!=='Custom')Object.assign(extraFx,{...rigDefaults,speed:30,chorus:name==='Sea glass'?62:0,tremolo:name==='Pulse clean'?72:0,cut:name==='Sunset stack'?43:65,decay:name==='Cloud trails'?85:32,pick:50,damping:25});
 rack.enabled=true;rack.name=name;rack.values=values.slice();updateRig();renderRack()
}
function renderRack(){
 const el=$('effectRack');el.innerHTML='<div class="row"><b>Tone studio</b><button id="powerFx">Effects</button><button id="hideRack" class="push">Close</button></div><p>Tab guitar only · switch to Audio · Tab to hear effects.</p><select id="palette" aria-label="Tone preset">'+chosenOptions([...Object.keys(presets),'Custom'],rack.name)+'</select><div id="knobs"></div><div class="row"><button id="storeTone">Save custom</button><button id="toneAI">AI tone match</button></div>';
 toggle('powerFx',rack.enabled);$('powerFx').onclick=()=>{rack.enabled=!rack.enabled;clearPedals();toggle('powerFx',rack.enabled)};
 $('palette').onchange=e=>{
  const name=e.target.value;
  if(name==='Custom'){try{const saved=JSON.parse(localStorage.hitoRack);if(saved.length===8&&saved.every(v=>v>=0&&v<=100&&Number.isFinite(v)))applyTone(saved)}catch{toast('Save a custom preset first.');e.target.value=rack.name}}
  else applyTone(presets[name],name)
 };
 knobs.forEach((name,i)=>{
  const l=element('label',''),title=element('strong',name),dial=element('i',''),v=element('output',''),sl=element('input','');
  sl.type='range';sl.min=0;sl.max=100;sl.value=rack.values[i];sl.setAttribute('aria-label',name);
  const update=()=>{v.textContent=sl.value+'%';dial.style.transform='rotate('+(-135+2.7*sl.value)+'deg)'};
  sl.oninput=()=>{rack.values[i]=+sl.value;rack.enabled=true;toggle('powerFx',true);rack.name=$('palette').value='Custom';update();updateRig()};
  update();l.append(title,dial,sl,v);$('knobs').append(l)
 });
 $('storeTone').onclick=()=>{try{localStorage.hitoRack=JSON.stringify(rack.values);toast('Custom tone saved.')}catch{toast('Storage unavailable.')}};
 $('toneAI').onclick=()=>openAssistant(false,true);$('hideRack').onclick=()=>$('rackToggle').click()
 stylePedals()
}
$('rackToggle').onclick=()=>{
 const on=$('effectRack').hidden;$('effectRack').hidden=!on;$('reader').classList.toggle('withRack',on);toggle('rackToggle',on);$('rackToggle').setAttribute('aria-expanded',on);if(on)renderRack()
};
function studyScore(title,groups){
 const ev=groups.map((g,i)=>({time:i*.65,bar:1+Math.floor(i/4),duration:.61,notes:g.notes,chord:g.chord||'',attack:g.notes.length>1?'down':'pluck'}));
 const x=standardScore(title,ev,ev.length*.65);x.score.bpm=60/.65;x.artist='HitoGuitar studies';
 $('modal').close();openScore(x)
}
$('shapeLab').onclick=()=>{
 popup('Chord explorer','<div class="wideForm"><div class="row"><select id="shapeSelect" aria-label="Choose a shape">'+chosenOptions(Object.keys(shapes),'Am7')+'</select><button id="hearChord">Strum</button><button id="hearArp">Pick</button></div><div class="row"><div class="shapeBox" id="labDiagram"></div><div><b id="tones"></b><p id="gripText"></p><small>Low E to high e · x means mute</small></div></div><button id="addGrip">Add to progression</button><p id="chain"></p><div class="row"><button id="clearChain">Clear</button><button class="solid" id="playChain">Practice in 3D</button></div></div>');
 const menu=$('shapeSelect'),sequence=[];
 menu.onchange=()=>{showShape('labDiagram',menu.value);$('tones').textContent=shapeNotes(menu.value).map(n=>nameOf(strings[n.s]+n.f)).join(' · ');$('gripText').textContent=shapes[menu.value][0].split('').join('  ')};
 menu.onchange();
 const audition=gap=>{setup();stop();shapeNotes(menu.value).forEach((n,i)=>pluck(strings[n.s]+n.f,ctx.currentTime+.02+i*gap,1.6,.32,'',true))};
 $('hearChord').onclick=()=>audition(.016);$('hearArp').onclick=()=>audition(.26);
 $('addGrip').onclick=()=>{if(sequence.length<16)sequence.push(menu.value);$('chain').textContent=sequence.join(' → ')};
 $('clearChain').onclick=()=>{sequence.length=0;$('chain').textContent=''};
 $('playChain').onclick=()=>studyScore('Chord changes',(sequence.length?sequence:[menu.value]).flatMap(chord=>Array.from({length:4},()=>({chord,notes:shapeNotes(chord).map(n=>({string:n.s+1,fret:n.f,finger:n.digit,tech:''}))}))))
};
$('scaleLab').onclick=()=>{
 const roots=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
 const scales={'Major':[0,2,4,5,7,9,11,12],'Natural minor':[0,2,3,5,7,8,10,12],'Minor pentatonic':[0,3,5,7,10,12],'Major pentatonic':[0,2,4,7,9,12],'Blues':[0,3,5,6,7,10,12],'Dorian':[0,2,3,5,7,9,10,12],'Mixolydian':[0,2,4,5,7,9,10,12]};
 popup('Scale builder','<div class="row"><select id="scaleRoot" aria-label="Root">'+chosenOptions(roots,'A')+'</select><select id="scaleName" aria-label="Scale">'+chosenOptions(Object.keys(scales),'Minor pentatonic')+'</select></div><p id="scaleTones"></p><button class="solid" id="runScale">Practice up and down</button>');
 const root=$('scaleRoot'),name=$('scaleName');
 const pitches=()=>scales[name.value].map(i=>48+roots.indexOf(root.value)+i);
 root.onchange=name.onchange=()=>$('scaleTones').textContent=pitches().map(nameOf).join('  ·  ');root.onchange();
 $('runScale').onclick=()=>studyScore(root.value+' '+name.value,planRiff([...pitches(),...pitches().reverse().slice(1)],92).map(n=>({notes:[{string:n.s+1,fret:n.f,finger:n.digit,tech:''}]})))
};
$('spectrum').onclick=()=>{
 popup('Live spectrum','<div class="wideForm"><p>Pick one note, then try the same phrase softly and loudly. The left bars show lower frequencies. The white ticks hold recent peaks.</p><canvas id="analyzeCanvas" width="680" height="210" style="width:100%"></canvas><p id="meterRead"></p><button id="startMeter">Start microphone</button></div>');
 const button=$('startMeter');
 button.onclick=async()=>{
  if(mic){release();button.textContent='Start microphone';return}
  setup();if(!await input())return;
  button.textContent='Stop microphone';
  reader=ctx.createMediaStreamSource(mic);const fft=ctx.createAnalyser();fft.fftSize=4096;fft.smoothingTimeConstant=.5;reader.connect(fft);
  const bins=new Uint8Array(fft.frequencyBinCount),data=new Float32Array(fft.fftSize),top=Array(56).fill(0),g=$('analyzeCanvas').getContext('2d');
  function paint(){
   if(!mic||button!==$('startMeter'))return;
   fft.getByteFrequencyData(bins);fft.getFloatTimeDomainData(data);g.fillStyle='#141625';g.fillRect(0,0,680,210);
   let peak=0;for(let x of data)peak=Math.max(peak,Math.abs(x));
   for(let i=0;i<56;i++){
    const bin=k=>Math.floor(60*140**(k/56)*4096/ctx.sampleRate);
    const y=Math.max(0,...bins.subarray(bin(i),bin(i+1)+1))*.73;top[i]=Math.max(y,top[i]-1.3);
    g.fillStyle=i<18?'#ffb57c':i<37?'#bcb4ff':'#7fd2c6';g.fillRect(5+i*12,201-y,9,y);
    g.fillStyle='#fff';g.fillRect(5+i*12,198-top[i],9,2)
   }
   $('meterRead').textContent='Peak '+Math.round(20*Math.log10(Math.max(.00001,peak)))+' dBFS'+(peak>.98?' · Reduce input gain':'');
   tunerFrame=requestAnimationFrame(paint)
  }
  paint()
 }
};
