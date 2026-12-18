const before=localStorage.hitoPlayer;
$('settingsForm').querySelector('.solid').click();
const spacing=JSON.parse(localStorage.hitoPlayer).spacing;
if(before==null)localStorage.removeItem('hitoPlayer');else localStorage.hitoPlayer=before;
$('sourceMode').click();scene('3d');$('rackToggle').click();applyTone(presets['Glass math'],'Glass math');$('pickView').click();stepScore(4);return [!!pedalGraph,$('knobs').children.length,level,spacing]
