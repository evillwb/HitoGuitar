if(!window.reviewReady)throw Error(window.reviewError||'Missing bootstrap');
if(+$('rate').value!==.6)throw Error('Wrong speed');
seekScore(6.45);
return [piece.title,libNotes.length,videoLayout,document.body.scrollWidth,innerWidth,$('go').getBoundingClientRect().bottom,innerHeight]
