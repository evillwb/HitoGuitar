let kind=videoLayout;pauseScore();stepScore(61);$('followFret').click();
const label=()=>document.querySelector('#event61 span').textContent;
$('labelType').click();const fret=label();
$('digitMode').click();const digit=label();
const lines=getComputedStyle($('roll'),'::before').backgroundImage.includes('repeating-linear-gradient')&&$('lanes').getBoundingClientRect().right<$('roll').getBoundingClientRect().left;
$('level').value=37;$('level').dispatchEvent(new Event('input'));
$('silence').click();const muted=level===0&&$('media').volume===0;
$('silence').click();
return [kind,!!guitar3D,lines,fret,digit,muted,level,$('media').volume]
