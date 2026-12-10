"""Generate ten additional original scenes without changing saved region IDs.
Dev only: Python, shapely 2.1.2, svgpathtools. Run from the repository root.
"""
import json,math,runpy
from pathlib import Path
from shapely.geometry import Polygon,LineString,Point
from shapely.affinity import rotate
from shapely.ops import unary_union
M=runpy.run_path(str(Path(__file__).with_name('build-coloring-scenes.py')))
Art,FRAME,curve,ellipse=[M[k] for k in ['Art','FRAME','curve','ellipse']]
ROOT=M['ROOT'];scenes=[]
def art(id,en,ar,icon):
 a=Art(id,en,ar,icon);a.add('Background mosaic','فسيفساء الخلفية',FRAME,38);scenes.append(a);return a
def star(x,y,r,n=5):
 return Polygon([(x+math.cos(-math.pi/2+k*math.pi/n)*(r if k%2==0 else r*.44),y+math.sin(-math.pi/2+k*math.pi/n)*(r if k%2==0 else r*.44)) for k in range(n*2)])
def fish(a,x,y,r):
 a.add('Fish tail','ذيل السمكة',Polygon([(x+r*.65,y),(x+r*1.4,y-r*.55),(x+r*1.4,y+r*.55)]),2)
 a.add('Fish scales','حراشف السمكة',ellipse(x,y,r,r*.48),8);a.add('Fish eye','عين السمكة',ellipse(x-r*.5,y-3,4,5))
def hill(a,d,n=12):a.add('Landscape','الطبيعة',curve(d),n)
def palm(a,x,y,h):
 a.add('Palm trunk','جذع النخلة',curve(f'M{x-10} {y+h} Q{x+18} {y+h*.5} {x-7} {y} L{x+8} {y} Q{x+39} {y+h*.5} {x+12} {y+h} Z'),8)
 for i,ang in enumerate([-60,-30,0,30,60]):
  leaf=curve(f'M{x} {y} Q{x-65} {y-76} {x-140} {y+25} Q{x-58} {y-26} {x} {y} Z')
  a.add('Palm frond','سعف النخيل',rotate(leaf,ang,origin=(x,y)),4)
 a.add('Dates','التمر',ellipse(x+12,y+28,20,28),5)
# 1: butterfly with layered patterned wings and flowers.
a=art('butterfly-meadow','Butterfly meadow','مرج الفراشات','🦋')
for x,y,r in [(103,565,67),(528,567,76),(480,142,58)]:a.flower(x,y,r)
for sign in [-1,1]:
 wing=curve('M320 347 C215 171 75 183 133 355 C141 410 254 424 320 372 Z')
 lower=curve('M320 367 C189 349 142 476 244 511 C305 511 322 429 320 367 Z')
 if sign==1:
  from shapely.affinity import scale
  wing=scale(wing,-1,1,origin=(320,360));lower=scale(lower,-1,1,origin=(320,360))
 a.add('Upper wing pattern','نقشة الجناح العلوي',wing,18);a.add('Lower wing pattern','نقشة الجناح السفلي',lower,12)
a.add('Butterfly body','جسم الفراشة',ellipse(320,367,14,89),5);a.add('Butterfly head','رأس الفراشة',ellipse(320,278,19,19),3)
a.add('Antenna','قرن الاستشعار',LineString([(309,267),(292,243),(275,249)]).buffer(3));a.add('Antenna','قرن الاستشعار',LineString([(331,267),(348,243),(365,249)]).buffer(3))
# 2: honeycomb, bees and blossoms.
a=art('bee-blossoms','Bees & blossoms','النحل والأزهار','🐝')
for row in range(5):
 for col in range(5):
  x=165+col*62+(row%2)*31;y=150+row*55
  a.add('Honeycomb cell','خلية العسل',Polygon([(x+35*math.cos(math.pi/6+k*math.pi/3),y+35*math.sin(math.pi/6+k*math.pi/3)) for k in range(6)]))
for x,y in [(174,441),(470,480)]:
 for dx in [-23,23]:a.add('Bee wing','جناح النحلة',ellipse(x+dx,y-48,24,40,dx),3)
 a.add('Bee body','جسم النحلة',ellipse(x,y,48,33),7);a.add('Bee head','رأس النحلة',ellipse(x-48,y-5,23,24),3);a.add('Bee eye','عين النحلة',ellipse(x-57,y-12,4,5))
a.flower(97,606,66);a.flower(526,594,66)
# 3: camel in an oasis.
a=art('desert-camel','Camel at the oasis','الجمل في الواحة','🐪')
hill(a,'M10 465 Q170 352 336 461 Q498 347 630 432 L630 710 L10 710 Z',15)
a.add('Oasis pool','بركة الواحة',ellipse(390,615,145,48),12);palm(a,514,178,345)
a.add('Camel body','جسم الجمل',curve('M155 389 Q153 294 230 334 Q265 244 314 336 Q387 341 388 401 L361 451 L184 449 Z'),20)
for x in [190,240,333,367]:a.add('Camel leg','ساق الجمل',Polygon([(x-10,425),(x+11,425),(x+7,552),(x-15,552)]),3)
a.add('Camel neck','رقبة الجمل',curve('M169 422 Q113 384 130 287 L143 227 L181 228 Q160 330 200 383 Z'),9)
a.add('Camel head','رأس الجمل',ellipse(153,229,49,24),6);a.add('Camel ear','أذن الجمل',ellipse(179,204,9,16,-25));a.add('Camel eye','عين الجمل',ellipse(139,225,4,4))
a.add('Sun','الشمس',ellipse(150,109,48,48),8)
# 4: fruit trees with large fig and olive leaves.
a=art('fig-olive-grove','Fig & olive grove','بستان التين والزيتون','🫒')
hill(a,'M10 524 Q190 400 330 515 Q470 419 630 486 L630 710 L10 710 Z',12)
for x in [180,457]:a.add('Tree trunk','جذع الشجرة',curve(f'M{x-21} 625 L{x-12} 260 L{x+13} 260 L{x+24} 625 Z'),9)
a.add('Fig tree crown','أغصان التين',ellipse(183,286,139,153),21);a.add('Olive tree crown','أغصان الزيتون',ellipse(457,286,132,153),21)
for x,y in [(123,223),(218,209),(122,346),(239,334)]:
 a.leaf(x,y,45,-22);a.add('Fig fruit','ثمرة التين',curve(f'M{x} {y+15} Q{x-42} {y+59} {x-22} {y+81} Q{x+25} {y+104} {x+33} {y+66} Q{x+20} {y+36} {x} {y+15} Z'),5)
for x,y in [(413,213),(492,248),(423,348),(511,355)]:a.leaf(x,y,39,40);a.add('Olives','ثمار الزيتون',ellipse(x+7,y+26,12,18),2)
a.flower(318,610,51)
# 5: alpine river and meadow.
a=art('mountain-river','Mountain river','نهر الجبال','🏔️')
a.add('Sun','الشمس',ellipse(490,116,48,48),7)
for pts in [[(20,392),(194,116),(388,392)],[(227,394),(417,164),(630,394)]]:a.add('Mountain facets','تفاصيل الجبل',Polygon(pts),16)
a.add('Mountain snow','ثلج الجبل',Polygon([(139,205),(194,116),(258,210),(218,192),(191,220),(170,192)]),5)
hill(a,'M10 390 Q180 362 320 419 Q500 366 630 401 L630 710 L10 710 Z',18)
a.add('Winding river','النهر المتعرج',curve('M294 397 Q427 461 319 517 Q176 570 402 710 L204 710 Q55 561 245 503 Q365 454 294 397 Z'),15)
for x,y,r in [(90,489,39),(528,514,43),(469,645,46)]:a.flower(x,y,r)
# 6: patterned sails and sea life.
a=art('sailboat-sea','Sailboat at sea','قارب في البحر','⛵')
hill(a,'M10 458 Q94 421 170 458 Q246 494 322 458 Q398 422 474 458 Q552 494 630 458 L630 710 L10 710 Z',22)
a.add('Boat hull','هيكل القارب',curve('M131 406 L504 406 Q457 483 334 488 Q192 481 131 406 Z'),15)
a.add('Mast','الصاري',Polygon([(310,125),(322,125),(322,415),(310,415)]),6)
a.add('Left sail','الشراع الأيسر',Polygon([(301,146),(148,390),(301,390)]),18)
a.add('Right sail','الشراع الأيمن',curve('M332 160 Q396 259 492 387 L332 387 Z'),18)
a.add('Flag','الراية',Polygon([(322,125),(392,141),(322,161)]),3)
fish(a,133,566,56);fish(a,442,603,62)
a.add('Sun','الشمس',ellipse(524,112,48,48),8)
# 7: peacock with radial tail feathers.
a=art('peacock-garden','Peacock garden','حديقة الطاووس','🦚')
for k in range(13):
 ang=-165+k*12.5;r=math.radians(ang);x=320+math.cos(r)*170;y=442+math.sin(r)*240
 feather=ellipse(x,y,39,120,ang+90)
 a.add('Tail feather','ريشة الذيل',feather,5);a.add('Feather eye','نقشة الريشة',ellipse(x,y-25,18,26,ang+90),3)
a.add('Peacock body','جسم الطاووس',ellipse(321,458,70,94),15)
a.add('Peacock neck','رقبة الطاووس',curve('M300 431 Q285 335 310 293 Q333 278 344 307 Q319 369 351 436 Z'),9)
a.add('Peacock head','رأس الطاووس',ellipse(326,284,26,25),4);a.add('Beak','المنقار',Polygon([(349,278),(379,291),(347,299)]));a.add('Eye','العين',ellipse(333,279,4,4))
for x in [299,343]:a.add('Peacock foot','قدم الطاووس',LineString([(x,536),(x,581),(x-22,590),(x+20,590)]).buffer(3),2)
a.flower(98,605,64);a.flower(540,604,62)
# 8: lotus pond with patterned leaves and dragonflies.
a=art('lotus-pond','Lotus pond','بركة اللوتس','🪷')
hill(a,'M10 248 Q170 214 320 253 Q482 214 630 248 L630 710 L10 710 Z',24)
for x,y,r in [(149,395,98),(449,522,102),(286,625,79)]:
 pad=ellipse(x,y,r,r*.55).difference(Polygon([(x,y),(x-r,y-r),(x+r*.2,y-r)]))
 a.add('Lily pad','ورقة زنبق الماء',pad,9)
for x,y,r in [(164,359,73),(455,482,79),(313,174,66)]:a.flower(x,y,r)
for x,y in [(96,167),(526,208)]:
 for dx,dy in [(-24,-12),(24,-12),(-23,14),(23,14)]:a.add('Dragonfly wing','جناح اليعسوب',ellipse(x+dx,y+dy,29,11,dx/3),3)
 a.add('Dragonfly body','جسم اليعسوب',ellipse(x,y,5,34),3)
# 9: waterfall between stone cliffs with ferns.
a=art('waterfall-valley','Waterfall valley','وادي الشلال','🏞️')
a.add('Left cliff','الجرف الأيسر',curve('M10 110 L264 110 Q222 326 256 514 L10 602 Z'),25)
a.add('Right cliff','الجرف الأيمن',curve('M389 110 L630 110 L630 599 L365 512 Q408 330 389 110 Z'),25)
a.add('Waterfall','الشلال',curve('M264 110 L389 110 Q370 268 394 472 Q422 559 320 577 Q223 552 246 469 Q278 277 264 110 Z'),24)
a.add('Water pool','بركة الشلال',ellipse(324,596,210,78),18)
for x,y,r,ang in [(91,270,50,-40),(544,300,48,45),(131,490,51,24),(515,512,49,-32)]:a.leaf(x,y,r,ang)
a.flower(106,626,52);a.flower(544,630,53)
# 10: geometric blossom with nested petals and corner rosettes.
a=art('geometric-blossom','Geometric blossom','الزهرة الهندسية','🌼')
for n,r1,r2 in [(16,242,124),(12,166,85)]:
 for k in range(n):
  ang=k*2*math.pi/n;step=math.pi/n
  pts=[(320+math.cos(ang-step)*r2,354+math.sin(ang-step)*r2),(320+math.cos(ang)*r1,354+math.sin(ang)*r1),(320+math.cos(ang+step)*r2,354+math.sin(ang+step)*r2),(320,354)]
  a.add('Geometric petal','بتلة هندسية',Polygon(pts),3)
a.add('Center star','النجمة الوسطى',star(320,354,76,8),12)
for x,y in [(90,109),(552,110),(91,616),(548,618)]:a.flower(x,y,60)
file=ROOT/'lib/data/coloring-detailed.json';old=json.loads(file.read_text());new=[s.finish() for s in scenes];ids={s['id'] for s in new};kept=[s for s in old if s['id'] not in ids];result=kept+new
assert len(new)==10 and len({s['id'] for s in result})==len(result)
assert all(len(s['parts'])>100 for s in new)
file.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
print([(s['id'],len(s['parts'])) for s in new]);print('Detailed scenes:',len(result),'Bytes:',file.stat().st_size)
