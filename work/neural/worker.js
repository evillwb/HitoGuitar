import * as tf from './node_modules/@spotify/basic-pitch/node_modules/@tensorflow/tfjs';
import {BasicPitch,outputToNotesPoly,noteFramesToTime,addPitchBendsToNoteEvents} from '@spotify/basic-pitch';
import meta from './node_modules/@spotify/basic-pitch/model/model.json';
import weights from './node_modules/@spotify/basic-pitch/model/group1-shard1of1.bin';
self.onmessage=async ({data})=>{
 try{
  await tf.setBackend('cpu');await tf.ready();
  const source=tf.io.fromMemory({modelTopology:meta.modelTopology,weightSpecs:meta.weightsManifest[0].weights,weightData:weights.buffer});
  const model=new BasicPitch(tf.loadGraphModel(source)),frames=[],onsets=[],curves=[];
  await model.evaluateModel(data,(f,o,c)=>{frames.push(...f);onsets.push(...o);curves.push(...c)},p=>self.postMessage({progress:Math.round(p*100)}));
  const notes=noteFramesToTime(addPitchBendsToNoteEvents(curves,outputToNotesPoly(frames,onsets,.28,.25,4))).sort((a,b)=>a.startTimeSeconds-b.startTimeSeconds);
  self.postMessage({notes})
 }catch(e){self.postMessage({error:e.message})}
}
