dirty=false;openScore(originals[0]);startStage();applyTone(presets['Sunset stack'],'Sunset stack');
if(stageInfo.hidden||!piece)throw Error('Stage unavailable');
const original=piece.score.events[0].notes[0].fret;
selectFret(0,0);adjustFret(original<24?1:-1);
if(piece.score.events[0].notes[0].fret===original)throw Error('Fret edit failed');
$('undoScore').click();
if(piece.score.events[0].notes[0].fret!==original)throw Error('Undo failed');
dirty=false;seekScore(2.4);endStage();startStage();
if(playTime!==2.4)throw Error('Mode reset time');
stepScore(2);const rig=pedalGraph;
const knob=$('knobs').querySelector('input');knob.value=31;knob.dispatchEvent(new Event('input'));
if(rig!==pedalGraph||!rig)throw Error('Disconnected held note');
window.concertResult={stage:true,edit:true,rig:true};
(async()=>{
 const s=piece.score,result=window.concertResult;
 result.styles=styleStudies().map(x=>[x.title,x.score.events.length]);
 const match=compareLead(s,s);
 if(match.count!==match.rows.length||match.strings!==match.count)throw Error('Comparison failed');
 result.matched=match.count;
 const key='test-'+Date.now();await vault('put',new File(['guitar'],'demo.txt'),key);
 result.storage=await (await vault('get',key)).text();await vault('delete',key);
 const xml=new DOMParser().parseFromString(await xmlTab(s,0).text(),'text/xml');
 if(xml.querySelector('parsererror')||!xml.querySelector('technical fret'))throw Error('Invalid XML');
 result.notes=xml.querySelectorAll('technical').length;
 result.midi=await midiFile(s,0).slice(0,4).text();
 for(const mode of ['dry','wet','mix','cabinet']){
  const wav=await renderStem(mode,0);
  const a=new DataView(await wav.arrayBuffer());let peak=0;
  for(let i=44;i<a.byteLength-2;i+=mode==='cabinet'?3:2)peak=Math.max(peak,Math.abs(a.getInt16(i,true)));
  if(peak<2)throw Error('Silent '+mode);
  result[mode]=[a.getUint16(22,true),a.getUint16(34,true),peak]
 }
 const samples=Float32Array.from({length:44100},(_,i)=>Math.sin(2*Math.PI*(i<22050?220:330)*i/22050)*Math.exp(-(i%22050)/11025)*.8);
 const raw=await runPitch(samples,()=>{},()=>true);
 result.neural=raw.map(n=>n.pitchMidi);const x=leadFromRaw(raw,2,90,false,'Fixture');validateScore(x);result.draft=x.score.events.length;
 const wav=await renderStem('dry',0),di=await new OfflineAudioContext(1,1,44100).decodeAudioData(await wav.arrayBuffer());
 result.reamped=(await renderStem('di',0,di)).size;
 const testEvents=[5,7,5,8,6].map((f,i)=>({time:i*.13,duration:.12,notes:[{fret:f,string:1,tech:i===2?'/':i===3?'/':''}]}));
 suggestLinks(testEvents);resolveLinks(testEvents);
 result.symbols=testEvents.map(e=>tabCell(e.notes[0])).join('');
 if(result.symbols!=='5h7p5/8\\6'||pitchMark([0,0,1,2,3,3])!=='b'||pitchMark([3,3,2,1,0,0])!=='r')throw Error('Technique symbols');
 const sel=document.createElement('select');sel.innerHTML=techOptions('p');if(sel.value!=='p')throw Error('Technique editor');
 dirty=false;endStage();$('videoTab').click();
 if($('generator').hidden||!$('libIndex').hidden)throw Error('Generator navigation');
 const dt=new DataTransfer(),film=JSON.parse($('tutorialAssets').textContent)[0];
 dt.items.add(new File([Uint8Array.from(atob(film.data),c=>c.charCodeAt(0))],'solo.webm',{type:'video/webm'}));
 $('clipIn').files=dt.files;$('clipEngine').value='quick';await $('clipGo').onclick();
 if($('clipResult').hidden||!$('clipPreview').textContent.includes('hammer-on'))throw Error('Generator '+$('clipState').textContent);
 result.generator=$('clipState').textContent;$('clipReview').click();
 if(!reading||!dirty||!sources.has(scoreSource))throw Error('Generator playback');
 dirty=false;openScore(originals[0]);startStage();seekScore(2.4);
 result.done=true
})().catch(e=>{window.concertResult.error=e.stack;window.concertResult.done=true});
return window.concertResult
