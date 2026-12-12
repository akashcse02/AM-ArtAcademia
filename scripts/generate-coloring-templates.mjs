import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'frontend/public/coloring/templates');
const manifestPath = path.join(root, 'frontend/lib/coloring/manifest.json');
fs.mkdirSync(outDir, { recursive: true });

const specs = [
  ['animals','Woodland fox','fox'],['animals','Sleepy forest owl','owl'],['animals','Garden cat','cat'],['animals','Gentle elephant','elephant'],['animals','Little tortoise','tortoise'],
  ['birds','Peacock in bloom','peacock'],['birds','Parrot on a branch','parrot'],['birds','Flamingo lagoon','flamingo'],['birds','Swan on the lake','swan'],['birds','Songbird nest','songbird'],
  ['ocean','Coral reef fish','fish'],['ocean','Moon jellyfish','jellyfish'],['ocean','Seahorse garden','seahorse'],['ocean','Sea turtle voyage','seaturtle'],['ocean','Whale and waves','whale'],
  ['nature','Sunflower afternoon','sunflower'],['nature','Wildflower meadow','wildflower'],['nature','Mushroom cottage','mushroom'],['nature','Butterfly leaves','butterfly'],['nature','Mountain pine valley','pinevalley'],
  ['mandala','Petal mandala','mandala8'],['mandala','Lotus mandala','mandala12'],['mandala','Sunburst mandala','mandala16'],['mandala','Garden mandala','mandala10'],['mandala','Starflower mandala','mandala6'],
  ['vehicles','Vintage bicycle','bicycle'],['vehicles','Sailing boat','sailboat'],['vehicles','Little steam train','train'],['vehicles','Hot-air balloon','balloon'],['vehicles','Rocket explorer','rocket'],
  ['fantasy','Friendly dragon','dragon'],['fantasy','Unicorn meadow','unicorn'],['fantasy','Storybook castle','castle'],['fantasy','Moon fairy','fairy'],['fantasy','Phoenix rising','phoenix'],
  ['food','Fruit basket','fruitbasket'],['food','Strawberry cupcake','cupcake'],['food','Garden pizza','pizza'],['food','Ice cream parade','icecream'],['food','Tea and biscuits','tea'],
  ['festivals','Eid lanterns','eidlantern'],['festivals','Pohela Boishakh alpana','alpana'],['festivals','Victory Day kites','kites'],['festivals','Festival diya lights','diya'],['festivals','Independence fireworks','fireworks'],
  ['bangladesh-heritage','Shapla water lily','shapla'],['bangladesh-heritage','Rural river boat','riverboat'],['bangladesh-heritage','Colourful rickshaw','rickshaw'],['bangladesh-heritage','Jamdani weave','jamdani'],['bangladesh-heritage','Village of Bengal','village'],
];

const esc = (s) => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const circle = (x,y,r) => ellipse(x,y,r,r);
const ellipse = (x,y,rx,ry) => `M ${x-rx} ${y} A ${rx} ${ry} 0 1 0 ${x+rx} ${y} A ${rx} ${ry} 0 1 0 ${x-rx} ${y} Z`;
const poly = (points) => `M ${points.map(p=>`${p[0]} ${p[1]}`).join(' L ')} Z`;
const rect = (x,y,w,h,r=0) => r ? `M ${x+r} ${y} H ${x+w-r} Q ${x+w} ${y} ${x+w} ${y+r} V ${y+h-r} Q ${x+w} ${y+h} ${x+w-r} ${y+h} H ${x+r} Q ${x} ${y+h} ${x} ${y+h-r} V ${y+r} Q ${x} ${y} ${x+r} ${y} Z` : `M ${x} ${y} H ${x+w} V ${y+h} H ${x} Z`;
const petal = (cx,cy,angle,len=72,width=25) => {
  const rad=angle*Math.PI/180, ux=Math.cos(rad), uy=Math.sin(rad), px=-uy, py=ux;
  const tip=[cx+ux*len,cy+uy*len], a=[cx+px*width,cy+py*width], b=[cx-px*width,cy-py*width];
  return `M ${a[0]} ${a[1]} Q ${cx+ux*len*.55+px*width*1.2} ${cy+uy*len*.55+py*width*1.2} ${tip[0]} ${tip[1]} Q ${cx+ux*len*.55-px*width*1.2} ${cy+uy*len*.55-py*width*1.2} ${b[0]} ${b[1]} Q ${cx-ux*10} ${cy-uy*10} ${a[0]} ${a[1]} Z`;
};
const star = (cx,cy,r1,r2,n=5) => poly(Array.from({length:n*2},(_,i)=>{const a=-Math.PI/2+i*Math.PI/n;const r=i%2?r2:r1;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r]}));
const leaf = (x,y,angle=0,scale=1) => {
  const rad=angle*Math.PI/180, dx=Math.cos(rad),dy=Math.sin(rad), px=-dy,py=dx;
  const L=58*scale,W=23*scale;
  return `M ${x} ${y} Q ${x+dx*L*.35+px*W} ${y+dy*L*.35+py*W} ${x+dx*L} ${y+dy*L} Q ${x+dx*L*.35-px*W} ${y+dy*L*.35-py*W} ${x} ${y} Z`;
};

function makeRegions(kind, variant) {
  const r=[];
  const add=(d,x,y)=>r.push({d,x,y});
  const addCircle=(x,y,rx,ry=rx)=>add(ellipse(x,y,rx,ry),x,y);
  if(kind==='fox') { add(poly([[205,190],[300,150],[385,190],[365,315],[225,315]]),295,240); add(poly([[215,190],[185,90],[270,155]]),225,145); add(poly([[300,155],[390,82],[372,195]]),355,145); addCircle(300,155,66,58); add(poly([[250,180],[300,235],[350,180],[327,280],[273,280]]),300,230); addCircle(275,155,8); addCircle(325,155,8); add(poly([[285,205],[300,216],[315,205],[300,226]]),300,215); add(leaf(400,315,-30,.9),425,340); }
  else if(kind==='owl') { addCircle(300,245,112,130); add(poly([[220,155],[245,70],[285,150]]),248,125); add(poly([[315,150],[355,70],[380,155]]),350,125); addCircle(258,205,42); addCircle(342,205,42); addCircle(258,205,17); addCircle(342,205,17); add(poly([[300,230],[280,265],[320,265]]),300,250); add(poly([[230,310],[270,350],[300,310],[330,350],[370,310],[350,390],[250,390]]),300,350); }
  else if(kind==='cat') { add(poly([[205,205],[190,90],[275,150]]),225,150); add(poly([[325,150],[410,90],[395,205]]),370,150); addCircle(300,245,108,112); add(ellipse(265,225,10,14),265,225); add(ellipse(335,225,10,14),335,225); add(poly([[286,260],[300,272],[314,260],[300,285]]),300,270); add(ellipse(245,315,35,48),245,315); add(ellipse(355,315,35,48),355,315); add(ellipse(300,365,92,45),300,365); }
  else if(kind==='elephant') { add(ellipse(290,250,128,105),290,250); add(ellipse(180,235,55,78),180,235); add(ellipse(400,235,55,78),400,235); add(ellipse(300,340,48,78),300,340); addCircle(260,220,9); addCircle(340,220,9); add(poly([[280,285],[300,300],[320,285],[300,315]]),300,300); add(ellipse(220,360,36,24),220,360); add(ellipse(380,360,36,24),380,360); }
  else if(kind==='tortoise') { add(ellipse(300,255,132,92),300,255); addCircle(448,245,38); add(ellipse(210,350,38,25),210,350); add(ellipse(385,350,38,25),385,350); add(ellipse(210,170,34,24),210,170); add(ellipse(385,170,34,24),385,170); add(poly([[300,175],[350,215],[330,275],[270,275],[250,215]]),300,225); addCircle(460,235,6); }
  else if(kind==='peacock') { for(let i=0;i<7;i++){const a=205+i*21;const x=300+Math.cos(a*Math.PI/180)*155,y=215+Math.sin(a*Math.PI/180)*150;add(ellipse(x,y,30,65),x,y);addCircle(x,y,13);} add(ellipse(300,310,35,88),300,310); addCircle(300,210,31); add(poly([[300,235],[275,275],[325,275]]),300,255); add(leaf(260,380,210,.9),280,400); add(leaf(340,380,-25,.9),355,400); }
  else if(kind==='parrot') { add(ellipse(285,275,72,118),285,275); addCircle(325,160,47); add(poly([[365,155],[425,178],[366,194]]),395,175); add(poly([[235,240],[145,325],[250,310]]),205,295); add(poly([[260,375],[220,430],[290,390]]),255,405); add(poly([[305,375],[330,435],[350,380]]),335,405); addCircle(338,145,8); add(leaf(390,300,-45,.8),415,325); }
  else if(kind==='flamingo') { add(ellipse(285,330,70,38),285,330); add(poly([[310,300],[300,190],[345,120],[365,145],[330,205],[350,310]]),335,230); addCircle(360,118,32); add(poly([[386,118],[440,132],[385,139]]),412,128); add(poly([[250,355],[235,440],[250,440],[270,355]]),250,400); add(poly([[300,355],[315,440],[330,440],[315,350]]),315,400); add(ellipse(275,325,35,19),275,325); }
  else if(kind==='swan') { add(ellipse(300,320,120,58),300,320); add(poly([[330,300],[340,205],[300,150],[315,120],[365,165],[370,255],[350,315]]),345,230); addCircle(310,130,28); add(poly([[332,125],[380,137],[333,145]]),356,135); add(ellipse(285,315,62,32),285,315); add(poly([[180,370],[420,370],[390,405],[210,405]]),300,390); addCircle(420,105,20); }
  else if(kind==='songbird') { add(ellipse(300,275,78,66),300,275); addCircle(350,200,38); add(poly([[385,195],[435,210],[385,222]]),410,210); add(poly([[235,260],[150,215],[185,300]]),185,255); add(poly([[275,330],[255,385],[285,360]]),270,365); add(poly([[325,330],[345,385],[315,360]]),330,365); add(ellipse(305,260,40,28),305,260); addCircle(360,190,6); }
  else if(kind==='fish') { add(ellipse(285,245,120,78),285,245); add(poly([[400,245],[500,175],[500,315]]),465,245); add(poly([[270,170],[325,110],[350,185]]),315,150); add(poly([[260,320],[325,370],[350,300]]),315,340); add(ellipse(275,245,45,55),275,245); addCircle(350,220,9); add(poly([[180,245],[145,225],[145,265]]),160,245); addCircle(450,100,13); addCircle(490,70,8); }
  else if(kind==='jellyfish') { add(poly([[180,245],[180,205],[195,165],[225,140],[270,125],[315,130],[355,155],[390,205],[390,245],[180,245]]),285,185); add(ellipse(215,250,22,16),215,250); add(ellipse(265,250,22,16),265,250); add(ellipse(315,250,22,16),315,250); add(ellipse(365,250,22,16),365,250); add(ellipse(210,340,16,72),210,340); add(ellipse(270,350,16,82),270,350); add(ellipse(330,345,16,78),330,345); add(ellipse(385,340,16,72),385,340); addCircle(110,125,12); addCircle(470,115,18); }
  else if(kind==='seahorse') { add(poly([[335,120],[390,145],[380,205],[345,235],[355,290],[400,330],[365,375],[310,355],[320,315],[285,270],[300,220],[270,180],[285,140]]),335,245); addCircle(350,150,20); add(poly([[365,150],[420,165],[365,180]]),395,165); add(leaf(260,260,160,.7),280,280); add(leaf(390,280,-20,.7),405,300); addCircle(180,110,14); addCircle(450,360,10); }
  else if(kind==='seaturtle') { add(ellipse(300,260,112,82),300,260); add(ellipse(445,250,38,31),445,250); add(ellipse(200,170,48,25),200,170); add(ellipse(400,170,48,25),400,170); add(ellipse(200,350,48,25),200,350); add(ellipse(400,350,48,25),400,350); add(poly([[180,260],[125,230],[125,290]]),150,260); add(poly([[300,185],[345,230],[300,275],[255,230]]),300,230); addCircle(455,242,5); }
  else if(kind==='whale') { add(poly([[145,245],[185,180],[270,155],[365,175],[440,225],[470,275],[430,330],[330,360],[235,345],[165,310]]),300,265); add(poly([[220,320],[170,390],[260,355]]),220,365); add(poly([[390,310],[455,365],[410,350]]),430,345); addCircle(390,225,8); add(ellipse(300,280,42,20),300,280); addCircle(470,145,11); addCircle(505,110,7); }
  else if(kind==='sunflower') { for(let i=0;i<12;i++){const a=i*30;const x=300+Math.cos(a*Math.PI/180)*100,y=210+Math.sin(a*Math.PI/180)*100;add(petal(300,210,a,142,27),x,y);} addCircle(300,210,65); add(poly([[290,275],[310,275],[330,430],[270,430]]),300,350); add(leaf(285,340,165,1),300,365); add(leaf(310,375,-20,1),330,395); }
  else if(kind==='wildflower') { for(let j=0;j<3;j++){const cx=190+j*110,cy=170+(j%2)*30;for(let i=0;i<6;i++)add(petal(cx,cy,i*60,66,18),cx+Math.cos(i*Math.PI/3)*35,cy+Math.sin(i*Math.PI/3)*35);addCircle(cx,cy,19);} add(leaf(205,255,130,.9),230,280);add(leaf(300,260,40,.9),325,285);add(leaf(400,260,150,.9),420,285);add(poly([[180,245],[195,430],[210,430],[210,245]]),195,335);add(poly([[290,250],[300,430],[315,430],[310,250]]),305,335);add(poly([[400,245],[390,430],[405,430],[415,245]]),400,335); }
  else if(kind==='mushroom') { add(poly([[210,230],[225,165],[270,125],[330,125],[375,165],[390,230]]),300,180); add(rect(260,225,80,165,28),300,305); addCircle(250,185,18);addCircle(300,155,20);addCircle(350,185,18);add(leaf(190,390,0,.7),210,410);add(leaf(400,390,180,.7),420,410);addCircle(445,335,12); }
  else if(kind==='butterfly') { add(ellipse(215,195,68,62),215,195);add(ellipse(385,195,68,62),385,195);add(ellipse(235,310,45,48),235,310);add(ellipse(365,310,45,48),365,310);add(ellipse(300,250,15,115),300,250);addCircle(300,125,18);add(poly([[290,130],[260,85],[270,80],[300,120]]),275,100);add(poly([[310,130],[340,85],[330,80],[300,120]]),325,100);addCircle(215,195,14);addCircle(385,195,14); }
  else if(kind==='pinevalley') { add(poly([[70,350],[190,115],[310,350]]),190,260);add(poly([[240,350],[405,90],[555,350]]),400,230);add(poly([[0,350],[150,260],[250,350]]),125,310);add(poly([[350,350],[475,250],[600,350]]),475,310);add(rect(0,350,600,90),300,395);addCircle(490,95,34);add(leaf(100,390,0,.7),120,410);add(leaf(500,390,180,.7),520,410); }
  else if(kind.startsWith('mandala')) { const count=Number(kind.replace('mandala',''));const outer=variant%2?150:132;for(let i=0;i<count;i++){const a=i*360/count;add(petal(300,240,a,outer,22+(variant%3)*3),300+Math.cos(a*Math.PI/180)*outer*.52,240+Math.sin(a*Math.PI/180)*outer*.52);}for(let i=0;i<count;i++){const a=(i+.5)*360/count;add(petal(300,240,a,85,16),300+Math.cos(a*Math.PI/180)*45,240+Math.sin(a*Math.PI/180)*45);}addCircle(300,240,36);for(let i=0;i<8;i++){const a=i*Math.PI/4;addCircle(300+Math.cos(a)*55,240+Math.sin(a)*55,10);} }
  else if(kind==='bicycle') { addCircle(185,315,78);addCircle(415,315,78);add(poly([[185,315],[260,190],[325,315],[185,315]]),245,275);add(poly([[260,190],[415,315],[325,315]]),340,260);add(rect(245,165,40,15,6),265,172);add(poly([[400,180],[455,180],[440,195],[405,195]]),430,188);addCircle(260,190,14);add(poly([[305,145],[345,145],[330,160],[305,160]]),325,152); }
  else if(kind==='sailboat') { add(poly([[110,300],[490,300],[430,390],[180,390]]),300,345);add(poly([[290,75],[290,285],[135,285]]),235,180);add(poly([[315,110],[315,285],[465,285]]),390,195);add(rect(292,75,12,230),298,190);add(poly([[90,415],[200,400],[310,415],[420,400],[520,415],[520,440],[90,440]]),300,420);addCircle(490,95,25); }
  else if(kind==='train') { add(rect(105,180,390,185,28),300,270);add(rect(135,125,115,65,14),190,155);add(rect(270,125,95,65,14),315,155);add(rect(385,125,75,65,14),420,155);addCircle(195,375,38);addCircle(400,375,38);add(rect(455,205,35,90,10),472,250);add(rect(80,385,440,14,7),300,392); }
  else if(kind==='balloon') { add(poly([[300,75],[390,120],[420,220],[380,300],[300,330],[220,300],[180,220],[210,120]]),300,200);add(poly([[260,315],[340,315],[325,365],[275,365]]),300,340);add(rect(275,365,50,55,8),300,390);add(poly([[250,105],[300,75],[300,320],[220,300]]),270,195);add(poly([[300,75],[350,105],[380,300],[300,320]]),340,195);addCircle(300,200,32); }
  else if(kind==='rocket') { add(poly([[300,65],[370,155],[390,320],[300,370],[210,320],[230,155]]),300,220);addCircle(300,210,38);add(poly([[220,280],[145,370],[235,345]]),190,335);add(poly([[380,280],[455,370],[365,345]]),410,335);add(poly([[260,360],[300,445],[340,360]]),300,405);add(poly([[280,445],[300,470],[320,445]]),300,455); }
  else if(kind==='dragon') { add(ellipse(300,275,105,75),300,275);addCircle(400,205,52);add(poly([[380,160],[365,100],[415,150]]),390,135);add(poly([[430,165],[475,120],[455,190]]),455,155);add(poly([[235,260],[120,155],[155,300],[235,315]]),170,235);add(poly([[330,245],[480,280],[390,335]]),410,285);add(poly([[255,320],[220,395],[280,360]]),250,365);add(poly([[345,320],[385,395],[320,360]]),355,365);addCircle(415,195,7); }
  else if(kind==='unicorn') { add(ellipse(300,270,105,78),300,270);addCircle(390,190,52);add(poly([[385,140],[410,55],[425,150]]),410,105);add(poly([[350,155],[325,100],[385,145]]),350,135);add(poly([[430,155],[475,110],[455,180]]),455,150);add(poly([[220,250],[160,190],[180,300]]),185,250);add(poly([[250,330],[225,410],[275,360]]),250,370);add(poly([[340,330],[370,410],[315,360]]),350,370);addCircle(405,185,7); }
  else if(kind==='castle') { add(rect(105,220,390,205,12),300,320);add(poly([[90,220],[180,110],[270,220]]),180,165);add(poly([[330,220],[420,110],[510,220]]),420,165);add(rect(245,290,110,135,55),300,355);add(rect(145,265,60,85,12),175,307);add(rect(395,265,60,85,12),425,307);add(poly([[280,290],[300,245],[320,290]]),300,265);addCircle(300,155,20); }
  else if(kind==='fairy') { addCircle(300,145,28);add(poly([[300,175],[240,315],[300,355],[360,315]]),300,260);add(ellipse(205,235,80,40),205,235);add(ellipse(395,235,80,40),395,235);add(poly([[280,350],[240,420],[300,390]]),270,395);add(poly([[320,350],[360,420],[300,390]]),330,395);add(star(170,115,26,11),170,115);add(star(430,110,22,9),430,110);addCircle(300,145,6); }
  else if(kind==='phoenix') { add(ellipse(300,275,58,105),300,275);addCircle(300,155,35);add(poly([[330,150],[390,165],[330,180]]),360,165);add(poly([[260,235],[110,135],[150,285],[250,320]]),180,235);add(poly([[340,235],[490,135],[450,285],[350,320]]),420,235);add(poly([[270,365],[220,440],[285,410]]),255,410);add(poly([[300,370],[300,465],[320,410]]),310,420);add(poly([[330,365],[380,440],[315,410]]),350,410); }
  else if(kind==='fruitbasket') { add(poly([[150,245],[450,245],[415,405],[185,405]]),300,325);addCircle(220,210,54);addCircle(300,180,58);addCircle(380,210,54);add(poly([[215,155],[245,120],[270,155]]),242,140);add(leaf(285,130,-30,.7),305,150);addCircle(255,225,7);addCircle(330,195,7);addCircle(400,225,7);add(poly([[150,245],[450,245],[430,275],[170,275]]),300,260); }
  else if(kind==='cupcake') { add(poly([[190,225],[410,225],[380,390],[220,390]]),300,305);add(poly([[175,225],[195,165],[245,145],[270,105],[325,110],[355,155],[405,175],[425,225]]),300,165);addCircle(300,90,28);addCircle(255,175,12);addCircle(345,175,12);add(poly([[225,270],[375,270],[365,305],[235,305]]),300,287);addCircle(300,245,10); }
  else if(kind==='pizza') { add(poly([[110,115],[490,115],[300,420]]),300,230);add(poly([[155,150],[445,150],[300,370]]),300,230);addCircle(260,205,23);addCircle(350,215,23);addCircle(300,290,22);add(ellipse(235,300,18,12),235,300);add(ellipse(365,300,18,12),365,300);add(poly([[110,115],[490,115],[455,145],[145,145]]),300,130); }
  else if(kind==='icecream') { addCircle(220,170,65);addCircle(300,130,70);addCircle(380,170,65);add(poly([[205,220],[395,220],[300,440]]),300,330);addCircle(220,170,16);addCircle(300,130,16);addCircle(380,170,16);add(star(300,65,18,8),300,65);addCircle(450,100,10); }
  else if(kind==='tea') { add(rect(205,185,190,180,22),300,275);add(poly([[395,220],[470,215],[485,285],[470,345],[395,335]]),445,280);add(rect(225,150,150,35,10),300,167);add(ellipse(300,150,74,18),300,150);addCircle(250,120,10);addCircle(300,100,13);addCircle(350,120,10);add(rect(215,365,170,22,8),300,376);addCircle(165,330,35); }
  else if(kind==='eidlantern') { add(poly([[240,120],[360,120],[390,200],[360,330],[240,330],[210,200]]),300,225);add(rect(260,70,80,50,8),300,95);add(rect(265,330,70,38,8),300,350);add(poly([[285,368],[300,420],[315,368]]),300,395);addCircle(300,220,36);add(poly([[285,220],[300,185],[315,220],[300,255]]),300,220);add(star(170,145,22,9),170,145);add(star(430,145,22,9),430,145); }
  else if(kind==='alpana') { for(let i=0;i<8;i++){const a=i*45;add(petal(300,245,a,140,30),300+Math.cos(a*Math.PI/180)*70,245+Math.sin(a*Math.PI/180)*70);}addCircle(300,245,42);for(let i=0;i<8;i++){const a=i*Math.PI/4;addCircle(300+Math.cos(a)*190,245+Math.sin(a)*160,13);}add(star(300,245,20,8),300,245); }
  else if(kind==='kites') { add(poly([[190,110],[300,60],[410,110],[300,260]]),300,145);add(poly([[190,110],[300,175],[410,110],[300,60]]),300,115);add(poly([[300,260],[280,310],[320,310]]),300,285);add(poly([[280,310],[320,310],[300,350]]),300,330);add(poly([[300,350],[280,390],[320,390]]),300,370);add(star(140,330,20,8),140,330);add(star(460,330,20,8),460,330); }
  else if(kind==='diya') { add(poly([[150,275],[450,275],[410,365],[190,365]]),300,320);add(poly([[200,275],[235,230],[275,260],[300,180],[325,260],[365,230],[400,275]]),300,245);add(ellipse(300,155,28,65),300,155);add(ellipse(255,180,18,36),255,180);add(ellipse(345,180,18,36),345,180);addCircle(180,150,15);addCircle(420,150,15); }
  else if(kind==='fireworks') { for(let j=0;j<3;j++){const cx=160+j*140,cy=180+(j%2)*55;for(let i=0;i<8;i++){const a=i*Math.PI/4;const x=cx+Math.cos(a)*45,y=cy+Math.sin(a)*45;add(star(x,y,18,8),x,y);}addCircle(cx,cy,18);}add(poly([[70,390],[120,365],[170,390],[220,365],[270,390],[320,365],[370,390],[420,365],[470,390],[520,365],[520,420],[70,420]]),300,395); }
  else if(kind==='shapla') { for(let i=0;i<8;i++){const a=200+i*20;add(petal(300,255,a,145,24),300+Math.cos(a*Math.PI/180)*65,255+Math.sin(a*Math.PI/180)*65);}addCircle(300,255,38);add(leaf(245,335,145,1.2),260,365);add(leaf(355,335,35,1.2),375,365);add(ellipse(300,415,125,24),300,415); }
  else if(kind==='riverboat') { add(poly([[100,290],[500,290],[430,390],[170,390]]),300,340);add(poly([[260,105],[260,280],[130,280]]),195,195);add(poly([[285,140],[285,280],[420,280]]),350,210);add(rect(270,105,12,190),276,200);add(ellipse(300,415,240,18),300,415);addCircle(470,105,22);add(poly([[175,390],[425,390],[405,410],[195,410]]),300,400); }
  else if(kind==='rickshaw') { addCircle(185,355,43);addCircle(415,355,43);add(rect(150,305,300,22,10),300,315);add(poly([[180,305],[220,180],[390,180],[430,305]]),305,245);add(poly([[205,180],[245,105],[365,105],[405,180]]),305,140);add(rect(235,195,130,85,12),300,237);addCircle(300,145,24);add(poly([[150,305],[110,260],[150,250],[180,305]]),145,275); }
  else if(kind==='jamdani') { add(rect(110,85,380,330,0),300,250); for(let y=125;y<=370;y+=65){for(let x=145;x<=455;x+=66){add(star(x,y,24,10,4),x,y);}} }
  else if(kind==='village') { add(poly([[80,250],[300,100],[520,250]]),300,175);add(rect(120,250,360,160,8),300,330);add(rect(255,300,90,110,8),300,355);add(rect(155,285,65,65,8),187,317);add(rect(380,285,65,65,8),412,317);add(ellipse(90,360,50,20),90,360);add(ellipse(510,360,50,20),510,360);add(poly([[0,420],[150,395],[300,420],[450,395],[600,420],[600,450],[0,450]]),300,425);addCircle(470,90,25); }
  return r;
}

function lineArt(kind, variant) {
  const lines=[];
  const line=(d,w=5)=>lines.push(`<path d="${d}" fill="none" stroke="#292720" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
  line('M 52 72 Q 300 24 548 72',3); line('M 52 408 Q 300 456 548 408',3);
  if(kind.includes('mandala')||kind==='alpana'||kind==='jamdani') { line('M 300 35 L 300 445',2);line('M 80 240 L 520 240',2); }
  if(kind==='fish'||kind==='whale'||kind==='seaturtle'||kind==='jellyfish') { line('M 55 445 Q 110 420 165 445 T 275 445 T 385 445 T 545 445',3); }
  if(kind==='bird'||kind==='peacock'||kind==='parrot'||kind==='flamingo'||kind==='swan'||kind==='songbird') { line('M 100 420 Q 300 395 500 420',4); }
  if(kind==='rickshaw') { line('M 170 170 L 130 95 L 410 95 L 390 170',4); }
  if(kind==='rocket'||kind==='balloon') { line('M 80 100 Q 105 75 130 100 M 465 365 Q 490 340 515 365',3); }
  for(let i=0;i<variant+2;i++){const x=75+i*90;line(`M ${x} 90 q 8 -12 16 0 q 8 12 16 0`,2.5);}
  return lines.join('');
}

function build(spec, index) {
  const [category,title,kind]=spec;
  const regions=makeRegions(kind,index);
  const regionData=regions.map((region,i)=>({id:`r${i+1}`,number:(i%5)+1,x:region.x,y:region.y}));
  const regionMarkup=regions.map((region,i)=>`<path data-region="r${i+1}" data-number="${(i%5)+1}" d="${region.d}" fill="#fffdf8" stroke="#292720" stroke-width="5" stroke-linejoin="round"/>`).join('\n');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" role="img" aria-label="${esc(title)} coloring template"><rect x="28" y="28" width="544" height="424" rx="26" fill="#fffdf8" stroke="#292720" stroke-width="3"/><g>${regionMarkup}</g><g>${lineArt(kind,index % 5)}</g></svg>`;
  const slug=`${category}-${String(index+1).padStart(2,'0')}-${kind}`;
  fs.writeFileSync(path.join(outDir,`${slug}.svg`),svg);
  return {id:slug,title,category,kind,icon:category==='animals'?'paw-print':category==='birds'?'bird':category==='ocean'?'waves':category==='nature'?'flower-2':category==='mandala'?'flower':category==='vehicles'?'car':category==='fantasy'?'sparkles':category==='food'?'apple':category==='festivals'?'sparkles':'landmark',description:`A ${kind.replaceAll(/([a-z])([A-Z])/g,'$1 $2')} themed fillable illustration.`,path:`/coloring/templates/${slug}.svg`,regionCount:regions.length,regions:regionData};
}

const manifest=specs.map(build);
fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
console.log(`Generated ${manifest.length} unique SVG coloring templates at ${outDir}`);
