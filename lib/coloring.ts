import detailedScenes from './data/coloring-detailed.json';
export const coloringPalette=[
 {hex:'#ef596f',en:'Rose',ar:'وردي'}, {hex:'#f28b43',en:'Orange',ar:'برتقالي'},
 {hex:'#ffd45b',en:'Sunshine',ar:'أصفر'}, {hex:'#a5ce58',en:'Lime',ar:'أخضر فاتح'},
 {hex:'#3ca878',en:'Leaf green',ar:'أخضر'}, {hex:'#3bbfc4',en:'Turquoise',ar:'فيروزي'},
 {hex:'#5aade6',en:'Sky blue',ar:'أزرق سماوي'}, {hex:'#5868bd',en:'Indigo',ar:'نيلي'},
 {hex:'#a77bd1',en:'Lavender',ar:'بنفسجي'}, {hex:'#ec91bf',en:'Pink',ar:'زهري'},
 {hex:'#aa7955',en:'Earth brown',ar:'بني'}, {hex:'#f5d6ad',en:'Sand',ar:'رملي'},
 {hex:'#404957',en:'Charcoal',ar:'رمادي داكن'}, {hex:'#ffffff',en:'White / eraser',ar:'أبيض / ممحاة'},
];
const colorFamilies=[
 ['Red','أحمر',['#fff1f2','#fecdd3','#fb7185','#e11d48','#be123c','#881337']],
 ['Orange','برتقالي',['#fff7ed','#fed7aa','#fdba74','#f97316','#c2410c','#7c2d12']],
 ['Yellow','أصفر',['#fefce8','#fef08a','#fde047','#eab308','#a16207','#713f12']],
 ['Green','أخضر',['#f0fdf4','#bbf7d0','#86efac','#22c55e','#15803d','#14532d']],
 ['Teal','فيروزي',['#f0fdfa','#99f6e4','#2dd4bf','#14b8a6','#0f766e','#134e4a']],
 ['Blue','أزرق',['#eff6ff','#bfdbfe','#60a5fa','#2563eb','#1e40af','#172554']],
 ['Purple','بنفسجي',['#faf5ff','#e9d5ff','#c084fc','#9333ea','#6b21a8','#3b0764']],
 ['Pink','زهري',['#fdf2f8','#fbcfe8','#f472b6','#db2777','#9d174d','#500724']],
 ['Neutral','محايد',['#fafaf9','#e7e5e4','#a8a29e','#78716c','#44403c','#1c1917']],
] as const;
for(const [en,ar,shades] of colorFamilies)for(const [i,hex] of shades.entries())coloringPalette.push({hex,en:`${en} ${i+1}`,ar:`${ar} ${i+1}`});
export const validColor=(value:unknown):value is string=>typeof value==='string'&&/^#[a-fA-F0-9]{6}$/.test(value);
export type ColoringPart={id:string;en:string;ar:string;d:string};
export type ColoringScene={id:string;en:string;ar:string;icon:string;detail?:boolean;parts:ColoringPart[];lines:string[]};
const part=(id:string,en:string,ar:string,d:string):ColoringPart=>({id,en,ar,d});
const oval=(x:number,y:number,rx:number,ry=rx)=>`M ${x-rx} ${y} a ${rx} ${ry} 0 1 0 ${rx*2} 0 a ${rx} ${ry} 0 1 0 ${-rx*2} 0 Z`;
const cloud=(x:number,y:number)=>`M${x} ${y} c-25 0-30-32-8-43 c-2-35 48-45 60-15 c30-15 56 15 42 36 c28 10 14 30-8 30 Z`;
const flower=(x:number,y:number)=>`M${x} ${y-12} C${x-40} ${y-62} ${x-55} ${y-2} ${x-16} ${y+3} C${x-62} ${y+20} ${x-20} ${y+56} ${x} ${y+18} C${x+20} ${y+56} ${x+62} ${y+20} ${x+16} ${y+3} C${x+55} ${y-2} ${x+40} ${y-62} ${x} ${y-12} Z`;
const star=(x:number,y:number,r:number)=>Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,R=i%2?r*.44:r;return `${i?'L':'M'}${(x+Math.cos(a)*R).toFixed(1)} ${(y+Math.sin(a)*R).toFixed(1)}`}).join(' ')+' Z';
export const coloringScenes:ColoringScene[]=[
 ...detailedScenes,
 {id:'garden',en:'Garden of gratitude',ar:'حديقة الشكر',icon:'🌷',parts:[
  part('sky','Garden sky','سماء الحديقة','M8 8H632V590H8Z'),
  part('sun','Sun','الشمس',oval(495,102,48)),part('cloud','Cloud','السحابة',cloud(124,130)),
  part('hill','Distant hill','التل البعيد','M8 390Q165 235 340 390Q480 260 632 360V590H8Z'),
  part('grass','Meadow','المرج','M8 450Q175 365 335 465Q490 380 632 425V712H8Z'),
  part('path','Garden path','ممر الحديقة','M290 712Q520 595 345 490Q305 463 350 445Q270 450 275 495Q430 600 135 712Z'),
  part('trunk','Tree trunk','جذع الشجرة','M118 490L130 248L165 248L182 490Z'),
  part('tree','Tree leaves','أوراق الشجرة','M65 345C5 320 23 245 74 242C42 188 108 150 143 188C175 124 244 186 212 226C280 263 236 334 201 331C175 381 94 382 65 345Z'),
  part('fruit1','First fruit','الثمرة الأولى',oval(92,280,19)),part('fruit2','Second fruit','الثمرة الثانية',oval(191,265,19)),
  part('leaf1','First leaf','الورقة الأولى','M96 615Q40 585 62 550Q108 555 96 615Z'),
  part('leaf2','Second leaf','الورقة الثانية','M110 643Q173 595 160 568Q111 563 110 643Z'),
  part('flower1','First flower','الزهرة الأولى',flower(107,535)),part('center1','First flower center','قلب الزهرة الأولى',oval(107,535,12)),
  part('leaf3','Third leaf','الورقة الثالثة','M490 620Q425 600 439 562Q490 560 490 620Z'),
  part('flower2','Second flower','الزهرة الثانية',flower(505,540)),part('center2','Second flower center','قلب الزهرة الثانية',oval(505,540,12)),
  part('stone','Garden stone','حجر الحديقة','M392 668Q377 622 424 623Q467 619 479 664Z'),
 ],lines:['M107 578L107 670','M505 583L505 658','M473 40L465 23 M520 40L529 23 M557 90L579 86 M550 132L570 144 M444 100L424 100','M144 358L144 462']},
 {id:'ocean',en:'Ocean wonders',ar:'عجائب البحر',icon:'🐠',parts:[
  part('water','Ocean water','ماء البحر','M8 8H632V712H8Z'),
  part('sand','Ocean floor','قاع البحر','M8 595Q160 555 330 601Q490 560 632 607V712H8Z'),
  part('tail1','Big fish tail','ذيل السمكة الكبيرة','M396 235L489 174Q465 231 492 283Z'),
  part('fish1','Big fish','السمكة الكبيرة','M169 233Q278 99 408 230Q290 373 169 233Z'),
  part('fin1','Big fish fin','زعنفة السمكة الكبيرة','M278 214Q351 233 280 269Z'),
  part('tail2','Small fish tail','ذيل السمكة الصغيرة','M226 418L166 374Q179 417 165 457Z'),
  part('fish2','Small fish','السمكة الصغيرة','M222 418Q299 321 385 420Q293 512 222 418Z'),
  part('fin2','Small fish fin','زعنفة السمكة الصغيرة','M296 398Q255 418 296 438Z'),
  part('seaweed1','Left seaweed','العشب البحري الأيسر','M72 652Q13 570 53 511Q18 467 56 419Q44 504 86 529Q40 569 101 652Z'),
  part('seaweed2','Right seaweed','العشب البحري الأيمن','M541 647Q590 589 556 538Q603 500 570 450Q630 509 586 546Q622 609 572 647Z'),
  part('shell','Seashell','الصدفة','M371 659Q288 595 326 571Q342 545 365 570Q384 531 406 571Q433 547 449 578Q480 608 409 659Z'),
  part('starfish','Starfish','نجم البحر',star(211,625,47)),
  part('bubble1','First bubble','الفقاعة الأولى',oval(153,151,20)),part('bubble2','Second bubble','الفقاعة الثانية',oval(119,88,12)),
  part('bubble3','Third bubble','الفقاعة الثالثة',oval(434,365,22)),part('bubble4','Fourth bubble','الفقاعة الرابعة',oval(470,314,13)),
 ],lines:['M210 227a4 4 0 1 0 0 8a4 4 0 1 0 0-8','M348 410a4 4 0 1 0 0 8a4 4 0 1 0 0-8','M379 646L339 582 M388 642L386 575 M401 645L436 587','M60 66Q130 26 197 66 M440 67Q510 28 577 67','M71 347Q104 325 139 345','M472 470Q505 450 536 472']},
 {id:'sky',en:'A sky full of wonder',ar:'سماء مليئة بالعجائب',icon:'🌙',parts:[
  part('sky','Night sky','سماء الليل','M8 8H632V712H8Z'),
  part('moon','Crescent moon','الهلال','M483 63A79 79 0 1 0 537 192A85 85 0 0 1 483 63Z'),
  ...[[115,101,29],[282,75,23],[348,227,39],[128,314,32],[536,347,28],[265,406,25]].map(([x,y,r],i)=>part('star'+i,`Star ${i+1}`,`النجمة ${i+1}`,star(x,y,r))),
  part('cloud1','Floating cloud','السحابة العائمة',cloud(390,429)),
  part('hill1','Distant mountains','الجبال البعيدة','M8 610L165 423L288 579L405 470L632 650V712H8Z'),
  part('hill2','Near mountains','الجبال القريبة','M8 695L93 577L197 675L348 520L520 712H8Z'),
  part('snow','Mountain snow','ثلج الجبل','M299 576L348 520L403 582L367 573L346 596L324 567Z'),
  part('cloud2','Little cloud','السحابة الصغيرة',cloud(66,488)),
 ],lines:['M205 192h24 M217 180v24','M551 247h20 M561 237v20','M435 303h18 M444 294v18','M211 329h16 M219 321v16','M54 229h18 M63 220v18']},
];
export type ColoringWork={scene:string;surah:number;paintings:Record<string,Record<string,string>>};
export function validateColoring(value:unknown,known:number[]):ColoringWork{
 const v=value as ColoringWork;
 if(!v||typeof v!=='object'||!coloringScenes.some(s=>s.id===v.scene)||!Number.isInteger(v.surah)||!known.includes(v.surah)||!v.paintings||typeof v.paintings!=='object'||Array.isArray(v.paintings))throw Error('Choose a scene and a surah from your approved memorization / اختر مشهدًا وسورة من حفظك المعتمد');
 const paintings:ColoringWork['paintings']={};
 for(const [id,colors] of Object.entries(v.paintings)){
  const scene=coloringScenes.find(s=>s.id===id);
  if(!scene||!colors||typeof colors!=='object'||Array.isArray(colors))throw Error('Invalid coloring scene');
  const clean:Record<string,string>={};
  for(const [region,color] of Object.entries(colors)){
   if(!scene.parts.some(p=>p.id===region)||!validColor(color))throw Error('Invalid coloring area or color');
   clean[region]=color.toLowerCase();
  }
  paintings[id]=clean;
 }
 return {scene:v.scene,surah:v.surah,paintings};
}
