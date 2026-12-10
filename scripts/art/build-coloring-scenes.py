"""Rebuild original interactive line art. Dev only: Python + shapely 2.1.2 + svgpathtools.
No raster image downloads or tracing; all composition paths are original geometry.
Run: python scripts/art/build-coloring-scenes.py
"""
import json,math,random
from pathlib import Path
from shapely.geometry import Polygon,Point,LineString,box,MultiPoint
from shapely.affinity import scale,rotate,translate
from shapely.ops import unary_union,voronoi_diagram
from svgpathtools import parse_path
ROOT=Path(__file__).resolve().parents[2]
FRAME=box(10,10,630,710)
def curve(d):
 p=parse_path(d);return Polygon([(p.point(i/220).real,p.point(i/220).imag) for i in range(221)]).buffer(0)
def ellipse(x,y,rx,ry,angle=0):return rotate(scale(Point(x,y).buffer(1,quad_segs=32),rx,ry,origin=(x,y)),angle,origin=(x,y))
def paths(g):
 if g.is_empty:return []
 if g.geom_type=='Polygon':return [g] if g.area>14 else []
 if hasattr(g,'geoms'):return [p for c in g.geoms for p in paths(c)]
 return []
def dpath(poly):
 def ring(coords):return 'M'+' L'.join(f'{x:.2f} {y:.2f}' for x,y in list(coords)[:-1])+' Z'
 return ring(poly.exterior.coords)+''.join(ring(r.coords) for r in poly.interiors)
def tiles(shape,n,seed):
 rng=random.Random(seed);x0,y0,x1,y1=shape.bounds;pts=[]
 for _ in range(n*400):
  p=Point(rng.uniform(x0,x1),rng.uniform(y0,y1))
  if shape.contains(p):pts.append(p)
  if len(pts)==n:break
 return [p for cell in voronoi_diagram(MultiPoint(pts),envelope=FRAME).geoms for p in paths(cell.intersection(shape))]
class Art:
 def __init__(self,id,en,ar,icon):self.id=id;self.en=en;self.ar=ar;self.icon=icon;self.layers=[]
 def add(self,name,ar,shape,n=1):
  cells=tiles(shape,n,len(self.layers)+401) if n>1 else paths(shape)
  self.layers.append((name,ar,shape,cells))
 def flower(self,x,y,r):
  self.add('Flower stem','ساق الزهرة',LineString([(x,y),(x+15,y+90),(x-8,y+155)]).buffer(4))
  for k in range(8):
   a=k*math.pi/4;cx=x+math.cos(a)*r*.52;cy=y+math.sin(a)*r*.52
   self.add('Flower petal','بتلة الزهرة',ellipse(cx,cy,r*.49,r*.23,k*45),2)
  self.add('Flower center','قلب الزهرة',ellipse(x,y,r*.21,r*.21),4)
 def leaf(self,x,y,r,angle):
  shape=curve(f'M{x-r} {y} Q{x} {y-r*.8} {x+r} {y} Q{x} {y+r*.8} {x-r} {y} Z')
  self.add('Leaf','ورقة',rotate(shape,angle,origin=(x,y)),3)
 def finish(self):
  covered=Polygon();out=[]
  for name,ar,shape,cells in reversed(self.layers):
   regions=[]
   for cell in cells:
    for p in paths(cell.difference(covered).intersection(FRAME)):
     regions.append({'en':name,'ar':ar,'d':dpath(p)})
   out=regions+out;covered=unary_union([covered,shape])
  for i,p in enumerate(out):p.update(id=f'{self.id}-{i+1}',en=f'{p["en"]} {i+1}',ar=f'{p["ar"]} {i+1}')
  return dict(id=self.id,en=self.en,ar=self.ar,icon=self.icon,detail=True,parts=out,lines=[])
a=Art('bird-garden','Hummingbird & blossoms','الطائر والأزهار','🪷')
a.add('Glass mosaic','قطعة الفسيفساء',FRAME,48)
a.add('Branch','الغصن',curve('M430 710 Q489 577 501 402 Q526 246 576 121 L584 121 Q538 305 512 425 Q510 582 441 710 Z'),6)
a.flower(533,125,71);a.flower(144,588,65);a.flower(546,586,57)
for args in [(499,263,55,-48),(536,365,55,30),(488,550,45,-28),(144,680,49,-25),(67,555,47,50),(548,670,41,48)]:a.leaf(*args)
a.add('Tail feather','ريشة الذيل',curve('M349 402 Q437 413 473 544 L419 530 Q392 456 322 431 Z'),9)
a.add('Far wing feather','ريشة الجناح البعيد',curve('M327 320 Q398 216 526 214 Q476 320 375 360 Z'),15)
a.add('Near wing feather','ريشة الجناح القريب',curve('M283 349 Q186 276 138 80 Q294 119 352 295 L354 343 Z'),21)
a.add('Body feather','ريشة الجسم',curve('M246 314 C291 287 369 297 397 337 C437 391 381 442 327 432 C272 423 244 390 212 399 C175 396 167 345 199 325 C213 314 231 310 246 314 Z'),30)
a.add('Beak','المنقار',Polygon([(195,372),(84,447),(210,394)]))
a.add('Eye ring','حلقة العين',ellipse(214,352,12,13));a.add('Eye','العين',ellipse(213,353,5,7))
b=Art('coral-reef','Turtle’s coral garden','حديقة السلحفاة المرجانية','🐢')
b.add('Water mosaic','فسيفساء الماء',FRAME,45)
b.add('Seabed mosaic','فسيفساء القاع',curve('M10 570 Q190 520 320 583 Q480 529 630 568 L630 710 L10 710 Z'),15)
for i in range(6):
 x=42+i*108
 b.add('Coral branch','غصن مرجاني',LineString([(x,650),(x+15,605),(x-3,565),(x+12,510)]).buffer(9,cap_style='round'),3)
 b.add('Coral tip','طرف المرجان',LineString([(x+8,607),(x+43,577),(x+42,544)]).buffer(7,cap_style='round'),2)
for x,y,r in [(74,102,19),(108,53,9),(555,344,18),(585,303,10),(465,84,16)]:b.add('Bubble','فقاعة',ellipse(x,y,r,r))
for x,y,angle in [(189,242,-26),(402,243,28),(189,425,30),(408,420,-36)]:b.add('Turtle flipper','زعنفة السلحفاة',ellipse(x,y,61,29,angle),4)
b.add('Turtle head','رأس السلحفاة',ellipse(304,203,39,48),8)
b.add('Turtle shell rim','حافة الدرع',ellipse(300,337,133,117),12)
b.add('Turtle shell','درع السلحفاة',ellipse(300,337,116,100),19)
b.add('Turtle eye','عين السلحفاة',ellipse(288,182,4,6));b.add('Turtle eye','عين السلحفاة',ellipse(318,182,4,6))
for x,y,r in [(99,382,57),(502,155,52),(462,474,45)]:
 b.add('Fish tail','ذيل السمكة',Polygon([(x+r*.65,y),(x+r*1.4,y-r*.6),(x+r*1.4,y+r*.6)]),3)
 b.add('Fish scales','حراشف السمكة',ellipse(x,y,r,r*.52),9)
 b.add('Fish eye','عين السمكة',ellipse(x-r*.5,y-r*.1,4,4))
c=Art('moon-mosaic','Moonlight mosaic','فسيفساء ضوء القمر','🌙')
c.add('Night mosaic','فسيفساء الليل',FRAME,48)
for k in range(16):
 a0=k*math.pi/8;a1=(k+.5)*math.pi/8;a2=(k+1)*math.pi/8
 pts=[(320+math.cos(a0)*135,357+math.sin(a0)*135),(320+math.cos(a1)*255,357+math.sin(a1)*255),(320+math.cos(a2)*135,357+math.sin(a2)*135),(320,357)]
 c.add('Star petal','بتلة النجمة',Polygon(pts),3)
c.add('Moon medallion','ميدالية القمر',ellipse(320,357,128,128),14)
moon=ellipse(320,357,101,101).difference(ellipse(360,325,92,92))
c.add('Crescent moon','الهلال',moon,13)
for k in range(8):
 angle=k*math.pi/4;x=320+math.cos(angle)*282;y=357+math.sin(angle)*282
 pts=[]
 for j in range(10):
  ang=-math.pi/2+j*math.pi/5;r=24 if j%2==0 else 11;pts.append((x+r*math.cos(ang),y+r*math.sin(ang)))
 c.add('Little star','نجمة صغيرة',Polygon(pts),2)
if __name__=='__main__':
 result=[x.finish() for x in [a,b,c]]
 output=ROOT/'lib/data/coloring-detailed.json';output.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
 print([(s['id'],len(s['parts'])) for s in result]);print(output.stat().st_size,'bytes')
