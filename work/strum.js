$('wireView').click();
$('poseHands').click();
const toggled=yes('wireView')&&!yes('poseHands');
$('wireView').click();
$('poseHands').click();
const e=piece.score.events[attack];
guitar3D.update({notes:libNotes[attack],hold:libGrip(),next:[],future:[],playing:false,interval:e.duration,remaining:e.duration,t:0,up:false,pluck:false});
return [toggled,yes('poseHands'),!yes('wireView')]
