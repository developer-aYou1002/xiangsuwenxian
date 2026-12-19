from PIL import Image, ImageDraw, ImageFont
from math import sin,cos,pi
from pathlib import Path
import json, random, os
os.chdir(Path(__file__).parent)
K='#161327'
def color(c):return c if c.startswith('#') else '#'+c
def pts(a):return [(round(X+x),round(Y+y)) for x,y in a]
def poly(c,*a):d.polygon(pts(a),color(c))
def line(c,w,*a):d.line(pts(a),color(c),w,joint='curve')
def oval(c,x,y,w,h):d.ellipse(pts([(x-w,y-h),(x+w,y+h)]),color(c))
def box(c,x,y,w,h):d.rectangle(pts([(x,y),(x+w-1,y+h-1)]),color(c))
def head(blink,s):
 oval(K,0,-34,15,13)
 oval('27243b',0,-34,14,12)
 oval('da8660',3,-32,12,10)
 oval('ffd49d',4,-31,11,9)
 oval('ffe0b6',5,-31,10,8)
 oval(K,-7,-29,3,3)
 oval('ffa875',-7,-29,2,2)
 poly('29243a',(-15,-36),(-2,-43),(13,-42),(16,-36),(15,-32),(12,-36),(10,-34),(10,-38),(3,-33),(4,-37),(-3,-32),(-4,-27),(-6,-29),(-7,-33),(-11,-28),(-10,-31),(-14,-28))
 poly('423958',(-12,-36),(-4,-39),(-8,-35),(-7,-37))
 for x in (1,11):
  if blink:line(K,1,(x-1,-28),(x+2,-29))
  else:
   box('fff6db',x-1,-32,3,5);box(K,x,-32,3,6);box('503444',x,-28,2,1)
   line(K,1,(x-1,-33),(x+2,-32))
 box('ed966a',-2,-27,3,1);line('b5563e',1,(6,-25),(8,-25),(9,-26))
 # 斗笠的编织纹沿各圈透视收窄
 poly(K,(-28,-35),(-22,-40),(-6,-51),(0,-54),(6,-52),(27,-43),(29,-40),(21,-36),(16,-35),(-8,-33),(-23,-32),(-28,-33))
 poly('784021',(-25,-34),(0,-48),(27,-41),(19,-37),(16,-38),(8,-41),(-10,-37),(-16,-34))
 poly('b66a29',(-26,-35),(-6,-50),(0,-53),(5,-51),(27,-42),(27,-41),(-8,-37))
 poly('e99c39',(-23,-36),(-1,-52),(6,-50),(26,-42),(4,-41))
 poly('ffd66e',(-12,-41),(0,-51),(6,-50),(21,-43),(5,-43))
 for x in range(-19,25,6):
  y=-38-round((x+19)*.105)
  line('ba7028',1,(x,y),(int(x*.68),y-4))
  line('ffe18a',1,(x+2,y-1),(x+5,y-2))
 line('a96027',1,(-16,-42),(1,-46),(16,-46))
 line('fff2aa',1,(-5,-48),(2,-50),(6,-49))
 line('ffc14d',1,(-25,-35),(-10,-37),(4,-40),(23,-41))
 line(K,2,(-6,-48),(-9+s,-54))
 for a,b in [(-17+s,-55),(-6+s,-60)]:
  line(K,6,(-8,-53),(a,b))
  line('96bf37',4,(-8,-53),(a,b))
  line('d2ed68',1,(-9,-54),(a,b))
def gourd(x,y):
 for r,h in [(6,0),(8,10)]:
  oval(K,x-h*.25,y+h,r,r)
  oval('b85021',x-h*.25,y+h,r-1,r-1)
  oval('f48b26',x-h*.25,y+h-1,r-2,r-2)
  oval('ffb637',x-h*.25-1,y+h-2,r-3,r-3)
  box('ffe496',x-h*.25-3,y+h-3,2,3)
 line(K,4,(x-5,y+4),(x+4,y+5))
 line('ce3724',2,(x-5,y+4),(x+4,y+5))
 box(K,x-1,y-8,4,4);box('cc7730',x,y-7,2,2)
def boot(a,b,near):
 x,y=a;u,v=b
 knee=((x+u)/2+2,(y+v)/2-1)
 line(K,8,a,knee,b)
 line('704438' if near else '392637',5,a,knee,b)
 line('f6c787' if near else 'a57654',3,(u,v-2),(u+1,v))
 box(K,u-3,v,10,4);box('493143',u-2,v,7,2)
 box('e7a657',u+1,v+1,4,1)
def staff(hand,ang,swing):
 x,y=hand
 def pt(u,v):return (x+u*cos(ang)-v*sin(ang),y+u*sin(ang)+v*cos(ang))
 a=[pt(0,11),pt(0,-9),pt(2,-14),pt(5,-15),pt(7,-14),pt(7,-12)]
 for c,w in [(K,6),('874322',3),('d38534',1)]:line(c,w,*a)
 line('ffd579',1,pt(1,-10),pt(3,-14),pt(6,-14))
 for j in [-6,5]:line('e6a345',1,pt(-1,j),pt(1,j))
 u,v=a[-1];m=u+swing;n=min(v+7,-10)
 line(K,2,(u,v),(m,n),(m+swing*.6,n+8))
 oval(K,m,n,4,4);oval('56b6a6',m,n,3,3);oval('a5fae2',m,n-1,2,2);box(K,m,n,1,1)
 line('fbd479',2,(m,n+4),(m+swing*.6,n+8))
def fist(x,y):
 oval(K,x,y,4,4);oval('e09260',x,y,3,3);oval('ffdcac',x+1,y-1,2,2)
# 身体重心、前手、杖的仰角、前脚位置。出招时后脚保持支撑。
poses=[(0,0,14,-14,5,5),(-2,1,11,-14,-18,5),(-4,2,8,-15,-42,4),(-5,3,6,-16,-55,3),(-4,1,9,-19,-34,6),(1,-2,16,-22,8,10),(6,-1,21,-19,49,13),(9,1,24,-14,83,15),(9,2,24,-16,91,15),(8,2,22,-17,97,14),(6,2,20,-16,98,12),(4,1,18,-15,90,11),(2,0,16,-13,51,8),(1,0,15,-13,23,6),(0,0,14,-13,10,5),(0,0,14,-14,5,5)]
def effect(i):
 # 扫击弧从杖头追至落点，余波逐帧收短。
 if i not in range(5,13):return
 j=i-5;end=[-70,-25,9,16,17,17,17,17][j]
 start=[-98,-110,-104,-80,-48,-25,-12,1][j]
 r=33+j*1.6
 def arc(rad,a,b):
  return [(17+rad*cos(t*pi/180),-13+rad*sin(t*pi/180)) for t in range(a,b+1,2)]
 for c,w in [('218b8b',8),('61e8be',6),('eaffbd',3)]:
  poly(c,*arc(r,start,end),*arc(r-w*(1-abs(j-2)/7),start+10,end)[::-1])
 line('ffffff',1,*arc(r-1,start+8,end))
 if 1<=j<=5:line('a0fedd',1,*arc(r+3,start+14,end-6))
 for k in range(7):
  u=22+k*5+j;v=-38+k*4-j
  line('e9fc83' if k%2 else '77eac7',2,(u,v),(u+3,v-2))
 if j in (2,3,4):
  for k in range(8):
   a=k*pi/4+.1;u=2*(j-2);v=u+(12 if k%2==0 else 6)
   line('fffbad',2,(53+u*cos(a),-14+u*sin(a)),(53+v*cos(a),-14+v*sin(a)))
def draw(kind,i):
 global d,X,Y
 im=Image.new('RGBA',(128,96));d=ImageDraw.Draw(im);X,Y=44,84
 walk=kind==1;hit=kind==2;t=i*pi/(4 if walk else 8)
 x=0;y=round(cos(t)) if not walk else [0,1,0,-1][i%4]
 u,v,ang=14,-14,5
 far=(5,-4);near=(-5,-4);hand=(-6,-12)
 if walk:
  # 交替承重，支撑腿的水平移动与路面速度一致
  feet=[(8,-4),(4,-4),(0,-4),(-4,-4),(-8,-4),(-5,-6),(0,-8),(6,-7)]
  near=feet[i];far=feet[(i+4)%8]
  u+=round(3*cos(t));ang+=round(12*cos(t));hand=(-6-round(6*cos(t)),-12-round(2*abs(cos(t))))
 if hit:
  x,y,u,v,ang,front=poses[i];far=(front,-4);hand=(-6-round(x*.6),-12-round(x*.4))
  effect(i)
 boot((x+4,-10+y),far,False);boot((x-4,-10+y),near,True)
 X+=x;Y+=y
 flow=round(2*sin(t-.4))-(4 if walk or hit else 0)
 poly(K,(-6,-22),(-23+flow,-8),(-17+flow,-9),(-13,-5),(-2,-7),(6,-17))
 poly('46592e',(-6,-20),(-20+flow,-9),(-15+flow,-10),(-12,-7),(2,-10))
 poly('7b953d',(-9,-19),(-18+flow,-10),(-9,-12),(-11,-8),(-4,-14))
 gourd(-20+flow*.5,-25+round(sin(t*2)))
 poly(K,(-7,-22),(7,-23),(11,-6),(-11,-6))
 poly('bb6729',(-6,-21),(6,-21),(9,-8),(-9,-8))
 poly('ffbe45',(-3,-21),(6,-21),(7,-9),(-6,-9))
 line('ffe178',1,(-5,-8),(8,-8));line('995225',1,(6,-21),(-2,-14))
 box(K,-9,-14,19,4);box('743728',-8,-13,16,2);box('ffdb61',2,-14,5,4);box('9e4923',3,-13,3,2)
 arm=(u,v-y)
 line(K,8,(6,-18),arm);line('ed9d30',5,(6,-18),arm)
 staff(arm,ang*pi/180,round(-2*sin(t)) if not hit else round(5*sin(ang*pi/180)))
 fist(*arm)
 line(K,8,(-5,-18),hand);line('f8af3e',5,(-5,-18),hand);fist(*hand)
 poly(K,(-9,-25),(8,-23),(11,-18),(4,-19),(-5,-15),(-17+flow,-13),(-13,-19))
 poly('627731',(-9,-24),(7,-22),(9,-19),(3,-20),(-6,-16),(-15+flow,-14))
 line('abc04a',2,(-13,-16),(-7,-19),(-1,-20))
 line('c9ca63',1,(-8,-22),(2,-20))
 X+=round(x*.24);Y+=round(.7*sin(t)) if not hit else 0
 head(kind==0 and i==10,round(sin(t)*2))
 return im
seq=[[draw(k,i) for i in range(n)] for k,n in enumerate([16,8,16])]
sheet=Image.new('RGBA',(1024,480))
for i,f in enumerate(sum(seq,[])):
 sheet.paste(f,(i%8*128,i//8*96))
sheet.save('竹隐散修.png')
dur=[[150]*16,[100]*8,[80,80,100,120,60,40,40,60,80,60,60,60,80,80,80,120]]
names=['待机','行走','攻击']
def export(images,times,file):
 images[0].save(file,format='PNG',save_all=True,append_images=images[1:],duration=times,loop=0,disposal=0,blend=0)
 with Image.open(file) as a:
  assert a.n_frames==len(images),(file,a.n_frames)
  for j,b in enumerate(images):
   a.seek(j)
   assert a.tobytes()==b.tobytes()
   assert not a.info['disposal'] and not a.info['blend']
meta=dict(frameWidth=128,frameHeight=96,anchor=[44,84],columns=8,animations={})
for k,row in enumerate(seq):
 for f in row:
  x,y,r,b=f.getbbox()
  assert min(x,y,128-r,96-b)>0,(k,f.getbbox())
  assert set(f.getchannel('A').getdata())=={0,255}
 export(row,dur[k],names[k]+'.apng')
 meta['animations'][['idle','walk','attack'][k]]=dict(first=[0,16,24][k],duration_ms=dur[k],repeat=-1 if k<2 else 0)
meta['animations']['attack']['hitFrames']=[31,32]
Path('竹隐散修.json').write_text(json.dumps(meta,indent=2))
def stage(offset):
 a=Image.new('RGB',(136,114),'#d7e9d4');g=ImageDraw.Draw(a)
 for j in range(75):
  g.line((0,j,135,j),tuple(int(u+(v-u)*j/74) for u,v in zip((122,180,182),(255,233,177))))
 g.ellipse((86,15,112,41),'#fff2bc')
 for j,c in enumerate(['#9fc6b9','#73aaa7','#478080']):
  for x in range(136):
   u=x+offset*(j+1)*.2
   h=48+j*12+int(sin(u*pi/48+j*3)*12+sin(u*pi/16)*4+sin(u*pi/6)*2)
   g.line((x,h,x,90),c)
 for x in range(136):
  u=(x+offset)%32
  g.line((x,86,x,96),'#425b56')
  g.line((x,86,x,90),'#8a9d76' if u>1 else '#596d59')
  if 3<u<21:g.point((x,87),'#c2b972')
  if 15<u<30:g.point((x,93),'#263e43')
  g.line((x,97,x,114),'#142e38')
  for n in (3,16,20,29):
   if u==n:g.line((x,85,x-1,82+n%3),'#789450')
 return a
def index(k,t):
 for i,m in enumerate(dur[k]):
  if t<m:return i
  t-=m
 return 0
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Songti.ttc',26)
def preview(t):
 im=Image.new('RGB',(416,116),'#142e38')
 for k in range(3):
  a=stage(round(t*.04) if k==1 else 0)
  g=ImageDraw.Draw(a);x=[66,65,49][k]
  g.ellipse((x-21,84,x+20,89),'#324944')
  f=seq[k][index(k,t%[2400,800,1200][k])]
  a.paste(f,(x-44,2),f)
  im.paste(a,(2+k*138,1))
 im=im.resize((1248,348),0);g=ImageDraw.Draw(im)
 for k,n in enumerate(names):
  g.text((210+414*k,319),n,'#ffe2a1',font=font,anchor='mm')
 return im
times=set(range(0,2401,50))
for start in [0,1200]:
 for m in dur[2]:
  start+=m;times.add(start)
times=sorted(times)
frames=[];ticks=[]
for a,b in zip(times,times[1:]):
 f=preview(a)
 if frames and frames[-1].tobytes()==f.tobytes():
  ticks[-1]+=b-a
 else:
  frames.append(f);ticks.append(b-a)
assert sum(ticks)==2400
export(frames,ticks,'三动作预览.png')
preview(540).save('动作一览.png')
