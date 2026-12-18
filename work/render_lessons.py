"""Optional rebuild of the original video lessons. Run from work with Pillow, numpy and imageio-ffmpeg."""
import json, subprocess, sys, wave, os
from pathlib import Path
from functools import lru_cache
os.chdir(Path(__file__).parent)
sys.path.insert(0,'renderlib')
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont
import numpy as np

@lru_cache(None)
def font(size,bold=False):
    return ImageFont.truetype('segoeuib.ttf' if bold else 'segoeui.ttf',size)

# Each row contains a title, two teaching prompts and eight attacks in string/fret/finger order.
series=[
 ('First three notes','Keep your thumb relaxed','Curl the fingertip just behind the fret.',
  'Lift without pulling','Let the open E ring as you release.', '100 111 133 111 133 111 100 111'),
 ('Cross the strings','Alternate your pick','Start down on B, then up on high E.',
  'Keep the strokes tiny','Move just far enough to clear the string.', '200 100 211 100 233 100 211 100'),
 ('A minor arpeggio','Build the shape','Hold B1, G2 and D2 through the bar.',
  'Reverse the pattern','Let each string ring under the next note.', '500 323 211 100 100 211 323 422'),
 ('Twin-note harmony','Two notes together','Pinch strings 3 and 1 with thumb and middle.',
  'Keep the spacing','Release pressure before you move the shape.', '321+133 341+153 351+173 341+153 321+133 300+100 321+133 300+100')]
purple='#beb6ff'; orange='#ffb77d'; muted='#bcbfdc'
fps=16; sr=24000; sec=16
lessons=[]
for idx,(title,a,b,c,d,pattern) in enumerate(series):
    attacks=[[tuple(map(int,n)) for n in ch.split('+')] for ch in pattern.split()]*2
    audio=np.zeros(sr*sec);events=[]
    for i,ch in enumerate(attacks):
        events.append(dict(time=i,duration=.9,bar=1+i//4,attack=('down' if i%2==0 else 'up') if idx==1 else 'pluck',chord='Am' if idx==2 else '',notes=[dict(string=s,fret=f,finger=j,tech='') for s,f,j in ch]))
        for s,f,j in ch:
            t=np.arange(sr)/sr; phase=t*2*np.pi*440*2**(([64,59,55,50,45,40][s-1]+f-69)/12)
            wavelet=sum(np.sin(h*phase)*np.exp(-(1.9+h*.65)*t)/h**1.38 for h in range(1,9))
            audio[i*sr:(i+1)*sr]+=wavelet*np.minimum(1,t*350)*np.minimum(1,(1-t)*25)*.42/len(ch)
    with wave.open('guide.wav','wb') as out:
        out.setparams((1,2,sr,0,'NONE',''));out.writeframes((audio*32767).astype('<i2').tobytes())
    name='lesson'+str(idx)+'.webm'
    enc=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x432','-r',str(fps),'-i','-','-i','guide.wav','-c:v','libvpx-vp9','-threads','4','-speed','5','-crf','23','-b:v','0','-c:a','libopus','-b:a','48k',name],stdin=subprocess.PIPE)
    for frame in range(fps*sec):
        i=frame//fps;t=frame/fps-i
        pic=Image.new('RGB',(960,432),'#101321');g=ImageDraw.Draw(pic)
        def tx(x,y,v,size=20,col='white',bold=False,anchor='lm'):
            g.text((x,y),v,font=font(size,bold),fill=col,anchor=anchor)
        tx(38,34,'HITO  /  0'+str(idx+1)+'      '+title.upper(),17,purple,True)
        tx(915,34,'LISTEN    /    01' if i<8 else 'PLAY ALONG    /    02',15,orange,True,'rm')
        tx(38,83,a if i%8<4 else c,33,'white',True)
        tx(38,122,b if i%8<4 else d,21,muted)
        g.rounded_rectangle((38,151,922,345),20,'#212439')
        for f in range(8):
            x=180+f*101
            g.line((x,179,x,329),'#d7ccbe' if not f else '#555872',5 if not f else 2)
            if f<7:tx(x+50,168,str(f+1),14,muted,True,'mm')
        for s,label in enumerate('eBGDAE'):
            y=190+26*s
            tx(65,y,label,16,muted,True,'mm')
            g.line((92,y,899,y),'#797f9e',1+s//2)
        for s,f,j in attacks[i]:
            x=130+101*f;y=190+26*(s-1)
            r=15+int(5*max(0,1-4*t))
            g.ellipse((x-r,y-r,x+r,y+r),orange)
            tx(x,y-1,str(j or 'O'),19,'#141528',True,'mm')
        tx(39,383,'O   Open      1   Index      2   Middle      3   Ring',16,muted,True)
        for k in range(4):
            x=656+k*71
            g.rounded_rectangle((x,366,x+57,403),10,purple if k==i%4 else '#292c43')
            tx(x+28,383,str(k+1),18,'#17152d' if k==i%4 else muted,True,'mm')
        g.rectangle((0,428,int(960*(i+t)/sec),431),orange)
        enc.stdin.write(pic.tobytes())
    enc.stdin.close()
    if enc.wait():raise RuntimeError(name)
    lessons.append(dict(title=title,events=events,tips=[dict(time=k*4,headline=h,body=p,chord='') for k,(h,p) in enumerate([(a,b),(c,d),(a,b),(c,d)])]))
Path('lessons.json').write_text(json.dumps(lessons))
