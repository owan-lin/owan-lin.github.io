const art=(()=>{
 const {min,max,cos,sin,PI}=Math
 const sat=x=>min(1,max(0,x))
 function smooth(x){x=sat(x);return x*x*(3-2*x)}
 const rnd=n=>{let t=sin(n*78.233+15.71)*43758.545;return t-Math.floor(t)}
 let c
 function line(x,y,u,v,color,w=1){
   c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 function poly(points,color){
   c.beginPath()
   for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.closePath();c.fillStyle=color;c.fill()
 }
 function blend(w,colors){
   return 'rgb('+[0,1,2].map(i=>Math.round(colors.reduce((a,t,j)=>a+w[j]*parseInt(t.slice(i*2,i*2+2),16),0))).join(',')+')'
 }
 function power(d,t,w){
   const color=blend(w,['111319','484347','070555','140507','69fcff','a798b8'])
   const opacity=(1-.39*w[5])*(1-w[3])
   c.save()
   for(let j=48;j>=-2;j--){
     const z=1+.48*(j-d)
     if(z<=.19)continue
     const k=1/z,x=635-399*k,y=746+17*k
     const u=635-399/(z+.48),v=746-97/(z+.48)
     const h=y-114*k
     c.globalAlpha=opacity*min(1,k*2.3)
     c.fillStyle=color;c.strokeStyle=color;c.lineWidth=max(.54,1.12*k)
     if(x>-30){
       // Cross braces and pairs of ceramic insulators.
       for(const side of [-1,1]){
         line(x,h+18*k,x+side*10*k,h+9*k,color,.86*k)
         for(let a=0;a<2;a++)c.fillRect(x+(side*9-1.8)*k,h+(3+a*2)*k,3.6*k,k)
       }
       c.fillRect(x-1.5*k,h,3*k,114*k)
       c.fillRect(x-12*k,h+7*k,24*k,2*k)
       for(let b=-1;b<=1;b+=2)c.fillRect(x+(b*9-1)*k,h+4*k,2*k,5*k)
     }
     for(let b=-1;b<=1;b++){
       c.beginPath();c.moveTo(x+b*8*k,h+(7-b*3)*k)
       c.quadraticCurveTo((x+u)*.5,(h+v)*.5+17*k*k-4*k*b,u+8*b/(z+.48),v+(7-b*3)/(z+.48));c.stroke()
     }
     c.globalAlpha*=.41
     for(let m=0;m<30;m++){
       c.fillRect(x+sin(m*1.23+t)*m*.11*k,y+4*k*m,3*k,k*(m<12?3:1.6))
     }
   }
   c.restore()
 }
 function beacon(x,y,size,t){
   c.save();c.translate(x,y);c.scale(size*.75,size*.75)
   const light=c.createRadialGradient(0,0,0,0,0,11)
   light.addColorStop(0,'#ff3933');light.addColorStop(.25,'#ff000552');light.addColorStop(1,'#ff000000')
   const pulse=(.5+.5*sin(2.75*t))**3
   c.globalAlpha*=.48+.52*pulse
   c.scale(1+.64*pulse,1+.64*pulse)
   c.fillStyle=light;c.fillRect(-11,-11,22,22)
   c.fillStyle='#ff6261';c.fillRect(-1.1,-1.1,2.2,2.2);c.restore()
 }
 function tower(x,y,s,opacity,t){
   c.save();c.translate(x,y);c.scale(s,s)
   // Staggered lattice rings tighten near the throat, opening out into the mist.
   const point=(row,i)=>{
     const a=(i+(row%2)*.5)*PI/10
     return [(85+.54*row*row)*sin(a),row*19+8*(1-row/16)*(1+cos(a))]
   }
   const fog=c.createLinearGradient(0,0,0,233)
   fog.addColorStop(0,'#1d0e0bd9');fog.addColorStop(.55,'#25120e73');fog.addColorStop(1,'#28100b00')
   c.globalAlpha=opacity*.61
   c.fillStyle=fog;c.beginPath();c.moveTo(-85,8);c.quadraticCurveTo(0,-9,85,8)
   c.quadraticCurveTo(89,120,165,235);c.lineTo(-165,235);c.quadraticCurveTo(-89,120,-85,8);c.fill()
   for(let r=0;r<12;r++){
     c.globalAlpha=opacity*Math.pow(1-r/12,1.92)
     for(let i=-5;i<=5;i++){
       const [u,v]=point(r,i)
       for(const b of [-1,1]){
         const [l,h]=point(r+1,i+(r%2)+(b-1)/2)
         line(u,v,l,h,'#1e0e0bc9',1.85)
         line(u+1.9,v,l+1.9,h,'#1b0b086c',.86)
       }
       if(i<5){
         const [l,h]=point(r,i+1)
         // Riveted gussets, crossed ties and shaded secondary ribs.
         const mx=(u+l)*.5,my=(v+h)*.5+9
         for(const [px,py] of [[u,v],[l,h],[u,v+18],[l,h+18]]){
           line(mx,my,px,py,'#1c0e0baf',1.04)
           line(mx+1,my+.8,px+1.4,py,'#70412c52',.53)
         }
         poly([mx-2.5,my,mx,my-2.4,mx+2.7,my,mx,my+2.8],'#1c0e0bca')
         line(u,v,l,h,'#22110ca6',1.38)
         line(u,v,u+(l-u)*.42,h+8,'#21120ebd',1.28)
         line(u+(l-u)*.42,h+8,l,h+16,'#1f110da8',1.38)
         line(u,v,u-3,v+19,'#160d0a85',1.06)
         line(u,v,(u+l)/2,h+17,'#190c0a9c',.92)
         line(l,h,(u+l)/2,h+17,'#190c0a9c',.92)
       }
     }
   }
   c.globalAlpha=opacity;c.beginPath();c.ellipse(0,9,85,9,0,0,PI*2);c.strokeStyle='#1c0b08';c.lineWidth=1.6;c.stroke()
   for(let j=0;j<3;j++){
     c.beginPath();c.ellipse(0,10+2*j,85-j*.45,9,0,0,PI*2)
     c.strokeStyle=j===1?'#77442a55':'#1c0b0880';c.lineWidth=.78;c.stroke()
   }
   for(const a of [-.96,-.62,0,.62,.96])beacon(85*a,9-11*Math.sqrt(1-a*a),1.28/Math.sqrt(s),t+a)
   c.restore()
 }
 function mast(x,y,k,t,first){
   c.save();c.translate(x,y);c.scale(k,k)
   const metal=c.createLinearGradient(-6,0,6,0)
   metal.addColorStop(0,'#28100f');metal.addColorStop(.37,'#100707');metal.addColorStop(1,'#070205')
   poly([-5.6,213,-3.8,14,3.8,14,5.6,213],metal)
   line(0,0,0,22,'#180908',2)
   beacon(0,0,1.3,t)
   line(-24,30,24,30,'#100504',4)
   for(const b of [-1,1])line(0,50,b*21,30,'#140807',2.3)
   for(const b of [-22,21])line(b,23,b,32,'#130605',4)
   if(first){
     for(const h of [17,25,32,49,70,76,91]){
       line(-5,h,5,h,'#090405',2)
       line(-4,h-1,1,h-1,'#75443299',.69)
     }
     for(const a of [-21,21]){
       for(let j=0;j<3;j++)line(a-3,22+j*2,a+3,22+j*2,'#140806',1.29)
     }
     brush('M-5 34Q-12 42 -6 54C-3 62 -11 72 -5 75M4 75Q19 72 25 85Q14 91 11 84','#180807',.98)
     line(-3,96,-4,207,'#8e492958',.72)
     for(const [dx,dy,size] of [[24,30,1],[46,72,.8]]){
       line(-10,dy,dx,dy,'#130807',3.4)
       line(dx,dy,dx,dy-12,'#110706',4)
       line(3,dy+12,20,dy,'#160909',2.5)
       c.fillStyle='#0b0507';c.fillRect(-5,dy-5,11,9)
       c.save();c.translate(dx,dy-12);c.rotate(.28);c.scale(size,size)
       poly([-14,-7,20,-7,21,5,-14,5],'#0e0506')
       poly([-21,-10,20,-10,24,-6,-23,-4],'#281819')
       poly([-23,-4,17,-5,16,2,-18,2],'#211314')
       c.fillStyle='#090405';c.beginPath();c.ellipse(21,-4,4.3,5.8,0,0,PI*2);c.fill()
       line(-21,-9,18,-9,'#6740328a',.83)
       line(-16,2,14,2,'#70402a8e',.68)
       for(let r=0;r<5;r++)line(-12+2*r,-3,-11+2*r,0,'#0d0706',.93)
       for(let r=0;r<2;r++){
         c.beginPath();c.ellipse(21,-4,3.8-r*1.2,5.4-r*1.6,0,0,2*PI)
         c.strokeStyle=r?'#81352b':'#4a2418';c.lineWidth=.72;c.stroke()
       }
       line(21,-7,22,-6,'#c48e65',.85)
       brush('M-11 5Q-9 16 1 11L5 4','#100604',1.35)
       beacon(18,1,1,t);c.restore()
     }
   }
   c.restore()
 }
 function industrial(w,t){
   c.save()
   tower(423,690,.25,w*.48,t);tower(369,648,.42,w*.74,t);tower(80,521,1,w,t)
   const poles=[[204,587,1],[330,673,.49],[389,698,.31],[425,712,.23],[450,722,.17],[469,728,.14],[483,733,.112],[495,737,.095],[505,741,.08],[514,743,.071],[521,745,.06],[528,747,.052],[534,749,.044],[539,750,.038]]
   for(let i=poles.length-1;i>=0;i--){
     const [x,y,k]=poles[i],[a,b,q]=poles[i-1]||[-136,452,1.52]
     c.globalAlpha=w*Math.min(1,k*4.4)
     for(let j=0;j<4;j++){
       const h=50+j*10
       c.beginPath();c.moveTo(a,b+h*q);c.quadraticCurveTo((x+a)*.5,(y+b+h*(q+k))*.5+q*(22+j*3),x,y+h*k)
       c.strokeStyle='#1809089e';c.lineWidth=max(.4,1.16*q);c.stroke()
     }
     mast(x,y,k,t,i===0)
     const base=y+213*k
     const g=c.createLinearGradient(x,base,x,base+133*k)
     g.addColorStop(0,'#250009ad');g.addColorStop(1,'#3b000300')
     poly([x-5*k,base,x+5*k,base,x+1*k,base+133*k,x-2*k,base+133*k],g)
   }
   c.restore()
 }
 function skyline(w,t){
   c.save()
   const cyan='#22eafa',pink='#fe1da7'
   function building(x,width,h,antenna=0){
     const y=744-h,top=y-antenna
     const glow=(.5+.5*sin(t*1.72-x*.016))**4
     c.globalAlpha=w*(.46+.51*glow)
     line(x,744,x,y,cyan,.85);line(x,y,x+width,y,cyan,.82)
     line(x+width,y,x+width,744,'#9288fd',.85)
     if(h>10){
       const front=x+width*.69
       line(front,744,front,y+1,'#9473f2',.58)
       line(x+1,y-2,front,y-2,cyan,.64)
       line(x+1,y-2,x+1,y+1,cyan,.58)
       for(let row=0;row<h-3;row+=3){
         for(let col=2;col<width-1;col+=2.8){
           const k=rnd(x+row*9+col)
           if(k<.57)continue
           c.fillStyle=k>.93?pink:'#65f7ff'
           c.fillRect(x+col,742-row,1.12,.83)
         }
       }
       if(h>=20){
         line(x-4,y+6,x+width+4,y+6,'#67d6fb',.75)
         line(x+width-1,y,x+width-1,744,'#30729e',.81)
         line(front,y,front,y-6,'#66d9f4',.72)
         line(front-2,y-5,front+1,y-5,pink,.78)
       }
       line(x+3,744,x+3,y,cyan,.64)
       for(let l=3;l<h;l+=3)if(rnd(l+x)>.6)line(x+5,y+l,x+width*.72,y+l,'#55aadc',.56)
     }
     if(antenna){
       line(x+width*.36,y,x+width*.36,top,cyan,.87)
       for(let j=0;j<antenna;j+=6){
         c.fillStyle=rnd(x)>.53?pink:cyan;c.globalAlpha=w*(.62+.38*sin(t*2+x))
         c.fillRect(x+width*.36-1,top+j,2,1.8)
       }
     }
     c.globalAlpha=w*(.18+.48*glow)
     for(let j=0;j<h*1.45;j+=3){
       const drift=2.3*sin(j*1.4+t*2.5+x)
       line(x+drift,768+j,x+2+drift,769+j,cyan,1)
     }
   }
   for(let i=0;i<95;i++){
     const x=18*i,h=(1+16*rnd(29*i)**4)*(.25+.75*Math.abs(x-830)/830)
     c.globalAlpha=w*.28
     c.strokeStyle=i%4?'#2286c1':'#8350d3'
     c.lineWidth=.68;c.strokeRect(x,742-h,8+rnd(i+5)*13,h)
     if(h>7)line(x+4,742-h,x+4,737-h,cyan,.56)
   }
   for(let i=0;i<133;i++){
     const x=13*i,h=(2+13*rnd(i)**4)*(.42+.58*Math.abs(x-830)/830)
     building(x,5+16*rnd(i+41),h,rnd(i+145)>.66?4+rnd(i)*9:0)
   }
   for(const item of [[56,19,17,8],[91,10,28,11],[106,19,23],[398,12,16,6],[1299,6,14,3],[1324,9,21,6],[1439,5,26,15],[1470,24,12,5],[1489,26,32,19],[1515,9,11],[1568,12,9,7]])building(...item)
   c.restore()
 }
 function horizon(w,t){
   if(w[3]>.001)industrial(w[3],t)
   if(w[4]>.001)skyline(w[4],t)
 }
 function word(text,x,y,width,height,fill,outline=0,font='900 180px Arial Black, Arial'){
   c.save()
   c.font=font;c.letterSpacing=text==='LAND.'?'-3px':'-9px';c.textBaseline='alphabetic'
   const m=c.measureText(text)
   c.translate(x,y+height);c.scale(width/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),height/m.actualBoundingBoxAscent)
   c.translate(m.actualBoundingBoxLeft,0)
   if(outline){c.strokeStyle='#0b0b0c';c.lineWidth=outline;c.strokeText(text,0,0)}
   if(fill){c.fillStyle=fill;c.fillText(text,0,0)}
   c.restore()
 }
 // Individual marker strokes for the two lines of the graffiti signature.
 const tags=[
   'M0 91L73 19 120 1 88 25 46 64 114 29 51 77 32 91 72 79 95 56 61 68 140 34 94 81 116 74 8 114 25 79Z',
 'M0 37L90 0 112 6 59 47 113 73 69 72 36 58 0 110 21 48 53 36 76 15Z',
 'M0 99L94 0 69 56 105 42 62 72 48 110 43 78 0 96 23 68 53 60 64 35Z',
 'M-12 40L130 0 101 19 47 29 32 52 121 28 20 73 0 117 13 43Z',
 'M30 14L66 0 6 99Z','M0 39L130 0 99 20 73 29 5 116 39 36Z']
 function tag(){
   c.save();c.translate(26,128)
   for(const off of [1,0]){
     c.save();c.translate(6*off,19*off);c.fillStyle=off?'#ff168c':'#100047'
     const glyphs=[[0,-7,19,1.65,2.24],[1,182,6,1.89,2.45],[2,308,3,1.81,2.42],[3,486,0,1.97,2.27],
       [3,20,258,2,2.14],[4,198,262,1.87,2.14],[5,262,251,1.95,2.1],[4,415,259,1.96,1.99]]
     for(const [id,x,y,a,b] of glyphs){
       c.save();c.translate(x,y);c.scale(a,b);c.fill(new Path2D(tags[id]));c.restore()
     }
     c.fill(new Path2D('M475 415L515 402 506 439 466 453Z'));c.restore()
   }
   c.restore()
 }
 const neon='M54 413V288L195 413V288 M346 288H231Q215 288 215 305V396Q215 413 231 413H346 M215 347H335 M405 288H466Q512 288 512 335V366Q512 413 466 413H405Q358 413 358 366V335Q358 288 405 288 M528 413V288L664 413V288'
 function title(d,opacity,camera){
   if(opacity<=0)return
   c.save()
   c.globalAlpha=opacity
   const m=c.getTransform(),ratio=m.a/m.d
   if(ratio<.78){c.translate(32,65);c.scale(.91,.91*ratio)}
   else if(ratio>1.12)c.scale(1/ratio,1)
   if(ratio>=.78){
     c.beginPath();c.moveTo(0,0);c.lineTo(949+camera.x+camera.y/1.53,0);c.lineTo(480+camera.x,718+camera.y);c.lineTo(0,718+camera.y);c.clip()
   }
   c.beginPath();c.rect(0,84,1020,572);c.clip()
   const base=Math.floor(d)
   const progress=base===0?smooth((d-.56)/.36):smooth((d-base-.28)/.44)
   for(let i=base;i<=Math.min(base+1,5);i++){
     const offset=i-base-progress
     if(Math.abs(offset)>=1)continue
     c.save()
     c.translate(0,offset*580)
     if(i===0){
       word('TRUTH',16,145,657,129,null,2.15)
       word('STANDS',12,280,819,132,null,2.15)
       word('ALONE.',12,418,717,132,null,2.15)
     }
     if(i===1){
       word('WASTE',16,207,737,156,'#101113')
       word('LAND.',19,374,620,157,'#101113')
     }
     if(i===2)tag()
     if(i===3){
       word('RED',57,155,533,164,'#f10016')
       word('TIDE.',46,333,610,173,'#f10016')
     }
     if(i===4){
       c.strokeStyle='#57ffff';c.lineWidth=1.65;c.lineJoin='round'
       c.shadowColor='#00f7ff';c.shadowBlur=8
       c.stroke(new Path2D(neon));c.shadowBlur=0;c.beginPath();c.arc(687,396,9,0,2*PI);c.stroke()
     }
     if(i===5)word('LIFE.',32,277,624,183,'#97c820',0,'italic 180px Times New Roman')
     c.restore()
   }
   c.restore()
 }
 // 04C. Coordinates are drawn in the reference plane. Each cubic control
 // point follows a travelling wave, with the shoulder kept fixed.
 const ribbons=[
   ['lower','M852 731 C903 722 953 618 1072 601 Q1180 665 1296 594 C1361 553 1405 531 1464 525 Q1409 536 1396 561 C1517 555 1574 522 1641 459 C1575 555 1600 577 1494 622 C1599 539 1441 581 1384 673 L1424 656 Q1362 702 1308 715 L1271 701 Q1218 697 1175 714 C1133 706 1093 671 1042 711 C1014 741 1000 785 951 772 Q918 772 898 795 L855 744Z'],
   ['back','M856 733 Q882 710 898 649 C879 492 986 445 1104 428 C1192 420 1232 371 1302 305 Q1247 460 1111 501 Q965 580 919 699Z'],
   ['body','M856 733 C920 684 893 566 1083 452 Q1109 435 1147 424 C1298 381 1280 257 1462 138 Q1386 211 1434 210 Q1547 208 1658 154 C1627 175 1599 214 1572 241 C1604 174 1464 286 1438 385 L1463 367 L1413 427 Q1527 388 1656 328 Q1567 363 1518 450 L1479 482 C1504 441 1418 483 1391 500 L1399 489 Q1347 481 1296 510 Q1209 582 1295 548 Q1249 577 1238 612 Q1156 688 1047 651 C927 604 952 712 856 733Z'],
   ['fold','M856 733 C945 707 916 609 1023 641 C1060 652 1104 676 1187 649 C1076 698 1037 672 966 746 Q901 748 856 733Z'],
   ['hem','M856 732 Q889 750 950 748 C985 749 1038 688 1084 694 C1014 715 1021 781 963 774 Q933 768 898 795 L866 774Z'],
   ['#fa4fbb9e','M856 731 Q908 758 994 716 L1071 687 Q1010 749 953 750Z'],
   ['#80046065','M854 731 Q898 742 961 762 Q916 751 890 789Z'],
   ['#ffc982','M1004 436Q1045 400 1079 395L1047 415Z M1094 404L1146 375L1121 394Z M1529 381L1655 328L1583 364Z'],
   ['#fff832','M899 610Q886 509 988 463Q1044 431 1149 424 Q1004 447 952 490Q938 511 936 548 Q903 573 899 610Z M1108 456Q1195 416 1259 360Q1290 317 1315 280L1268 361L1315 323L1240 399Z M1292 315 Q1348 209 1435 165Q1391 196 1375 226Q1334 246 1292 315Z'],
   ['#fff950','M1287 452L1344 404L1381 342L1454 299L1419 379L1347 412Z M1200 574L1227 552L1274 524L1235 559Z M938 659L1004 595L1111 573L1032 612Q958 622 938 659Z M1218 724Q1252 723 1274 701Q1247 699 1217 702Q1243 689 1303 698Q1345 703 1383 680Q1308 735 1218 724Z'],
   ['#ffacc0','M1482 142Q1556 86 1657 56Q1606 78 1584 112Q1547 102 1482 142Z'],
   ['#00efce','M1533 328L1557 294L1586 279L1603 283L1588 304L1556 320L1546 316Z M1183 332L1248 294L1243 303L1183 336Z M1508 645L1569 621L1567 625Z M1457 684L1495 668L1494 672Z']
 ].map(([color,d])=>[color,d.match(/[A-Z]|\d+/g).map(v=>isNaN(v)?v:Number(v))])
 function cape(t,amount,d,pose,camera){
   if(amount<.001)return
   const x=859+pose.chest,y=732+pose.rise*.8+pose.shoulder
   const gloss=(a,b,u,v,...stops)=>{
     const g=c.createLinearGradient(a,b,u,v)
     stops.forEach(([s,col])=>g.addColorStop(s,col));return g
   }
   const folds={
     body:gloss(944,560,1637,160,[0,'#fe5bd0'],[.39,'#fc62c2'],[.7,'#ff86bd'],[1,'#ffbba7']),
     lower:gloss(1060,520,1190,809,[0,'#fd24a7'],[.53,'#fe70ac'],[.84,'#ffd49f'],[1,'#fff385']),
     back:gloss(922,648,1100,446,[0,'#f439b8'],[1,'#ff25bd']),
     fold:gloss(892,700,1144,695,[0,'#c50087'],[.42,'#fc1099'],[1,'#ff57a75e']),
     hem:gloss(858,750,1009,733,[0,'#700568'],[.35,'#e21694'],[.8,'#ff31ac'],[1,'#ef0095'])
   }
   const cloth=ribbons.map(([color,commands],i)=>{
     const p=new Path2D()
     for(let j=0;j<commands.length;){
       const op=commands[j++],pts=[]
       const n={M:1,L:1,Q:2,C:3,Z:0}[op]
       for(let k=0;k<n;k++){
         const px=commands[j++],py=commands[j++],r=max(0,(px-858)/800)
         const phase=t*2.15-7.8*r+py*.0026
         const sway=sin(phase)+.32*sin(phase*1.88+.2)
         pts.push(px+r*13*cos(phase*.88),py+r*(28*sway+8*sin(t*1.32+i*.08))+min(1,r*4)*pose.lift*.8)
       }
       p[{M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo',Z:'closePath'}[op]](...pts)
     }
     return [folds[color]||color,p]
   })
   for(const mirror of [true,false]){
     c.save()
     if(mirror){
       c.beginPath();c.rect(0,807,1672,134);c.clip()
       c.translate(x,826-(y-732)*.22);c.transform(.94,.003,-.06,-.225,0,0)
     }else c.translate(x,y)
     c.scale(amount,amount);c.translate(-858,-732)
     c.globalAlpha=amount*(mirror?.88:1)
     for(const [color,p] of cloth){c.fillStyle=color;c.fill(p)}
     if(!mirror){
       const light=c.createRadialGradient(859,732,1,859,732,30)
       light.addColorStop(0,'#fffdd6');light.addColorStop(.18,'#ffbc80bc');light.addColorStop(1,'#fb188000')
       c.fillStyle=light;c.fillRect(829,702,60,60)
       brush('M855 731Q864 736 893 740','#fff5b8',1.16)
     }
     c.restore()
   }
   c.save();c.globalAlpha=amount
   for(let i=0;i<37;i++){
     const x=855+rnd(i+22)*760+5*sin(t+i),y=807+42*rnd(i)
     line(x,y,x+9+104*rnd(2*i),y,i%3?'#b6f9ffb3':'#ff39b56e',.67+rnd(i+8)*2.49)
   }
   const cut=1122+38*sin(d*2*PI)+camera.x
   line(cut,0,cut,746,'#ff0a9fbc',4.3)
   line(cut,746,cut,941,'#a9018ccc',3.7)
   c.restore()
 }
 // Cache small pieces of pencil work at 3x resolution. Grain stays attached
 // to the drawing while the petiole and stem move in the wind.
 const studies=new Map()
 function study(key,left,top,width,height,draw){
   let tile=studies.get(key)
   if(!tile){
     tile=document.createElement('canvas')
     tile.width=width*3;tile.height=height*3
     const target=c
     c=tile.getContext('2d');c.setTransform(3,0,0,3,-left*3,-top*3)
     c.lineCap='round';c.lineJoin='round'
     draw()
     const pigment=c.getImageData(0,0,tile.width,tile.height)
     let seed=32171
     for(let j=3;j<pigment.data.length;j+=4){
       seed=(Math.imul(1664525,seed)+1013904223)>>>0
       pigment.data[j]*=.81+.29*seed/4294967296
     }
     c.putImageData(pigment,0,0);c=target
     studies.set(key,tile)
   }
   c.imageSmoothingQuality='high'
   c.drawImage(tile,left,top,width,height)
 }
 function brush(path,ink,width=.8,fill){
   const shape=typeof path==='string'?new Path2D(path):path
   if(fill){c.fillStyle=fill;c.fill(shape)}
   c.strokeStyle=ink;c.lineWidth=width;c.stroke(shape)
 }
 function pencil(path,ink,width,seed){
   c.save()
   c.setLineDash([1.2,1.4,4.2,.6,2.6,.8,7,1.4])
   for(let j=0;j<3;j++){
     c.lineDashOffset=seed+j*6.7
     c.translate(.55*sin(seed+j*5),.56*cos(seed+j*7))
     brush(path,ink,width*(j===1?1:.55))
   }
   c.restore()
 }
 function bladeLeaf(x,y,a,s,i){
   if(s<.025)return
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
   const n=i%7
   study('leaf'+n,-25,-76,50,83,()=>{
     const bend=sin(n*2.4)*5
     const shape=new Path2D()
     shape.moveTo(0,0)
     shape.bezierCurveTo(-12,-9,-16+bend,-26,-7+bend,-39)
     shape.quadraticCurveTo(-3+bend,-47,3,-65)
     shape.bezierCurveTo(1,-49,12+bend,-41,11+bend,-26)
     shape.quadraticCurveTo(11,-10,0,0)
     const wash=c.createLinearGradient(-9,0,6,-55)
     wash.addColorStop(0,'#65bb869e');wash.addColorStop(.41,'#c3e65891')
     wash.addColorStop(.74,'#fff73fb0');wash.addColorStop(1,'#fffac244')
     brush(shape,'#96b75d69',.56,wash)
     pencil(shape,'#acc74168',.6,3+n)
     c.save();c.clip(shape)
     const spine=h=>bend*sin(h*PI/65)+3*h/65-1.3*sin(h*.071)
     // The hatching follows the lateral veins, never a screen-space noise fill.
     for(let j=0;j<129;j++){
       const side=j%2?1:-1,h=64*rnd(n*319+j)
       const from=rnd(j+8)*8, to=from+5+10*rnd(j+86)
       const u=spine(h)
       c.beginPath();c.moveTo(u+side*from,-h-.52*from)
       c.quadraticCurveTo(u+side*to*.77,-h-to*.45,u+side*to,-h-to*.91)
       c.strokeStyle=j%7===1?'#fffedea8':h<20?'#63ae6830':side===1?'#ffdc163f':'#b9cb283f'
       c.lineWidth=.19+.69*rnd(j*23);c.stroke()
     }
     for(let j=0;j<6;j++)for(const side of [-1,1]){
       const h=4+7.4*j+side*1.9+rnd(n+j)*2
       const u=spine(h)
       c.beginPath();c.moveTo(u,-h);c.bezierCurveTo(u+side*6,-h-3,u+side*8,-h-8,u+side*14,-h-13)
       c.strokeStyle='#93ac5a63';c.lineWidth=.59;c.stroke()
       c.save();c.translate(.3,.6);c.strokeStyle='#ffffc28a';c.lineWidth=.79;c.stroke();c.restore()
       for(let k=0;k<3;k++)line(u+side*(3+2*k),-h-2*k-2,u+side*(8+2*k),-h-2*k-3.6,'#f8ffa7a9',.46)
     }
     c.restore()
     c.beginPath();c.moveTo(0,4)
     for(let j=0;j<=65;j++)c.lineTo(spine(j),-j)
     c.strokeStyle='#96b95676';c.lineWidth=.84;c.stroke()
     c.translate(.65,.25);c.strokeStyle='#fcffc46e';c.lineWidth=.64;c.stroke()
   })
   c.restore()
 }
 function blossom(x,y,s,angle,bud=false){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s*(.69+.23*rnd(x)))
   const n=Math.abs(Math.floor(x+y))%7
   study((bud?'bud':'flower')+n,-24,-24,48,48,()=>{
     if(bud){
       const outline='M0 0C-3 2 -8 6 -4 10Q-1 12 0 10Q7 12 5 6Q3 2 0 0Z'
       brush(outline,'#eea59caa',.8,'#fffdfdf4')
       pencil(outline,'#e5827780',.73,n)
       brush('M-5 7Q-2 2 0 -5Q4 2 5 6L1 3L0 7L-1 3Z','#babb4c',.56,'#eade60ae')
       line(-3,9,-2,6,'#f18c7d',.81)
       return
     }
     for(let i=0;i<5;i++){
       c.save();c.rotate(i*1.257+.19*rnd(n+i))
       c.scale(.66+.24*rnd(n*17+i),.91+.27*rnd(n*31+i+11))
       const petal='M0 1C-4 -1 -10 -7 -7 -13Q-5 -18 -1 -16Q4 -19 7 -13C10 -7 5 -2 0 1Z'
       brush(petal,'#ebb5a65a',.64,'#ffffffef')
       pencil(petal,'#c9867760',.69,i*4+n)
       for(let j=0;j<15;j++){
         const u=rnd(j+i*33)*11-5.5
         line(u*.14,-1,u,-3-rnd(j+n)*8,j%3?'#eaa69447':'#efa35950',.39)
       }
       c.restore()
     }
     for(let j=0;j<14;j++){
       c.rotate(.4488)
       const d=2+4*rnd(j+n)
       line(0,0,-.72,-d,'#e8b833c9',.55)
       c.fillStyle=j%3?'#ebae1c':'#a59441';c.beginPath();c.ellipse(-.78,-d,.49,.91,.41,0,2*PI);c.fill()
     }
   })
   c.restore()
 }
 // Match the finite far cap of beam() in landscape.js. Keep even the
 // broad pencil washes out of the space behind the cap.
 function lifeEdges(){
   const far=58,left=480+far,base=718-.472*far
   const top=718-1.53*far,right=480+.472*far/.155
   c.save()
   c.beginPath();c.rect(left-1,0,1674-left,base+1);c.clip()
   brush('M'+left+' '+top+'V'+base+'H'+right,'#a290b68a',.93)
   brush('M539 630Q537 661 539 689L656 690','#aec6cf70',.72)
   const pigments=['#88c6c474','#d39ada62','#efb94895','#9bb4e379','#e993a064','#99bd6990']
   const edges=[[left,top,941,-6],[left,base,1680,263],[right,base,1680,530],[595,base,1680,461]]
   for(const [n,[sx,sy,ex,ey]] of edges.entries()){
     const length=Math.hypot(ex-sx,ey-sy),nx=(sy-ey)/length,ny=(ex-sx)/length
     for(let k=0;k<7;k++){
       const phase=n*6+k*7
       const layer=new Path2D()
       for(let j=0;j<=152;j++){
         const u=j/152
         const drift=(k===0?.85:(1.8+k*1.53)*sin(u*PI*2+phase))*(.35+1.18*sin(u*PI))
         const waviness=sin(u*36+phase)+.43*sin(u*77-k)+.37*(rnd(phase+j)-.5)
         const offset=smooth(u*12)*(drift+waviness*(k===0?.36:1.33))
         layer.lineTo(sx+u*(ex-sx)+nx*offset,sy+u*(ey-sy)+ny*offset)
       }
       c.save()
       c.globalAlpha*=n===3?.17:k===0?.67:.32
       if(k>0){c.setLineDash([78,21,26,13,164,62,11,3,46,1]);c.lineDashOffset=phase*17}
       brush(layer,k===0?'#907d9e88':pigments[(k+n)%6],k===0?1.05:.92)
       c.globalAlpha*=.09;brush(layer,pigments[k%6],4+k*.83)
       c.restore()
     }
   }
   for(const [d,color] of [
     ['M539 630Q560 593 588 554T678 424L750 305Q770 270 793 248T852 139L908 48','#efb93885'],
     ['M590 556Q711 406 752 308T840 158L929 17','#70bad474'],
     ['M541 689C702 632 744 624 853 565S1040 515 1123 460Q1326 403 1431 364T1672 259','#ffaf728d'],
     ['M650 658Q815 545 1013 511T1338 395Q1454 376 1672 278','#92bbe574'],
     ['M715 681C918 630 1143 632 1280 595S1483 544 1672 531','#dd9cc370']
   ])pencil(d,color,.58,4)
   c.restore()
 }
 function hangingFlower(x,y,s,a){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
   brush('M-4 -2L0 -8L3 -3L1 -4Z','#9ca7449a',.55,'#c0cd50a4')
   for(const [j,p] of [
     'M0 1Q-6 -7 -14 -3C-23 2 -11 8 -3 4Z',
     'M1 0C9 -5 19 0 17 6Q14 12 6 6Z',
     'M1 0C-6 1 -10 15 -3 15Q6 16 5 7Z'
   ].entries()){
     brush(p,'#e7b5ab89',.72,'#fffffff7')
     c.save();c.setLineDash([.9,3,4,5,1,11]);c.lineDashOffset=j*5
     brush(p,'#ca837ca1',.97);c.restore()
   }
   for(let k=0;k<10;k++){
     const dx=8*rnd(k+51)-4,dy=5*rnd(k+41)
     line(0,-1,dx,dy,'#e9c0339c',.51)
     c.fillStyle='#ecbe37c9';c.fillRect(dx,dy,1.15,1.2)
   }
   c.restore()
 }
 function foliage(t,w,camera){
   if(w<=.001)return
   c.save();c.globalAlpha=w
   c.save();c.translate(camera.x,camera.y);lifeEdges();c.restore()
   line(0,751,1672,751,'#a5a5cc61',.83)
   for(let i=0;i<90;i++){
     const x=1672*rnd(i+75),y=754+151*rnd(i)**3
     line(x,y,x+24+68*rnd(i+16)+4*sin(t+i),y,['#dbb3bb48','#c8db9d49','#a4a9e144'][i%3],.76)
   }
   const washes=['#aec9ee60','#f9adc65e','#f7cd5c70','#98dbbc74','#c7b5de62']
   c.save();c.translate(1127+camera.x,camera.y);c.transform(1,0,(.025*sin(t*1.09)+.007*sin(2.33*t)),w,0,0);c.translate(-489,0)
   const trails=[
     'M489 -7C492 116 490 187 450 239C408 301 356 320 332 352S210 466 258 489',
     'M486 -8C512 143 431 215 445 322C469 450 429 450 389 540S336 615 327 681',
     'M496 -10C478 132 478 201 520 274S576 435 549 493Q543 532 513 581',
     'M519 -4Q486 60 486 146C518 206 577 240 648 245Q708 238 765 151',
     'M493 0C472 185 588 217 756 151S927 143 1034 50',
     'M536 -8C529 84 405 173 380 244Q366 363 143 426Q75 457 44 521',
     'M489 0Q475 192 534 141T670 0',
     'M479 -9Q495 144 556 214Q696 325 749 274'
   ]
   trails.forEach((p,i)=>{
     brush(p,i<4?'#91ad6580':washes[i%5],i<3?.94:.75)
     pencil(p,i<4?'#8eab5968':washes[(i+1)%5],.44,i*6)
     c.save();c.setLineDash([19,43,4,5,21,9,2,3]);c.lineDashOffset=i*23
     brush(p,i%2?'#ffda338c':'#8fcdb877',1.45);c.restore()
     c.save();c.transform(1,0,(i%2?1:-1)*.007,1.009,i-3,0)
     brush(p,washes[(i+2)%5],.71);c.restore()
     c.save();c.transform(1,.011*cos(i),.014*sin(i),.99,2,1)
     c.setLineDash([83,23,62,11,41,32]);c.globalAlpha*=.56
     brush(p,['#8ad3d274','#fabe6a82','#c195cb66'][i%3],.73)
     c.restore()
   })
   for(const p of ['M453 205Q442 270 462 288 M446 272Q424 313 424 335 M443 335L431 391M445 347Q472 370 469 385','M330 352Q318 367 322 396M272 434L256 461 M270 443L274 477M403 510L408 531M380 563L371 582M377 575L388 592','M522 273Q570 304 576 330M541 291L530 317M539 310L553 348M556 369L565 399M553 463L566 494M546 490L530 519M541 521L550 546M522 562L517 594','M583 233L602 261M599 235L624 266M673 247L698 275'])brush(p,'#a4b75fbc',.89)
   for(const stem of [
     'M486 123Q490 162 511 174Q521 184 538 183M508 169L520 190M485 162L471 157M489 132Q529 238 583 233M670 244L673 247',
     'M490 144Q480 203 453 205M445 320L443 335L445 347M443 233Q402 285 386 316M398 294L374 316L368 337M360 331L330 352',
     'M285 407Q272 423 270 443M283 411L272 434M436 428L431 447M410 493L403 510M394 525L385 523M389 540L377 575',
     'M507 247Q525 274 541 291L539 310M549 347L556 369M560 430L553 463L546 490L541 521M531 550L522 562M724 284L698 287 M450 239L446 272 M449 244L453 205L471 180 M486 130Q474 158 453 205 M443 317L443 335M431 447L435 426L450 404 M522 273L527 258L509 244M537 283L541 291M581 232L599 235 M670 244L698 275',
     'M143 426L140 465M61 497Q108 426 192 405Q254 378 311 364M515 175Q599 216 658 184T782 147'
   ])brush(stem,'#a3bf819c',.81)
   for(const joint of [
     'M488 161Q502 199 516 172Q543 192 542 185M516 172L522 191 M486 166L471 157',
     'M445 223Q409 268 386 316L374 316Q367 327 368 337 M430 451L445 430M387 516L385 523',
     'M536 303L552 343M565 381L565 394M436 361L431 387M536 496L530 515',
     'M481 188Q467 212 470 246Q478 227 481 188 M495 198Q485 214 496 261L498 200'
   ])brush(joint,'#a1b449ab',1.18,'#ebed581c')
   for(const sprout of [
     'M486 132Q496 167 497 204T534 325 M451 226Q431 278 398 296T367 341',
     'M405 491Q372 546 379 591M352 618Q331 643 337 660 M366 601Q339 629 330 645',
     'M527 258Q531 305 558 326M550 366Q576 419 547 470T543 537L554 552',
     'M472 0Q479 126 448 196T384 262 M518 0Q495 79 470 174T428 239',
     'M510 178Q571 225 607 212T703 168 M373 318Q359 359 315 368T220 413',
     'M328 354Q275 421 206 427T93 510L82 547'
   ])pencil(sprout,'#afbd5b72',.79,5)
   const blooms=[[337,660],[330,645],[554,552],[82,547],[46,516],[542,519],[387,563],[462,288],[424,335],[431,391,1],[469,385],[322,396],[256,461],[274,477],[258,489],[408,531],[371,582],[388,592],[576,330],[530,317],[553,348,1],[565,399,1],[566,494],[530,519,1],[550,546],[517,594],[602,261],[624,266],[698,275]]
   blooms.forEach(([x,y,open],i)=>{
     if(open)hangingFlower(x,y-4,.8+.23*rnd(i),.22*sin(i+t*.57))
     else blossom(x,y,.51+rnd(i)*.29,.54*sin(i+t*.73),true)
   })
   const leaves=[[516,172,.41,.97],[542,185,1.381,1.46],[522,191,3.27,.86],[471,157,-1.16,.32],[374,316,-2.05,.97],[386,316,3.34,1.04],[368,337,-2.42,.61],[431,447,-2.02,.9],[385,523,-2.31,.58],[140,465,-1.93,.47],[698,287,1.32,.77]]
   leaves.forEach(([x,y,a,s],i)=>bladeLeaf(x,y,a+.108*sin(1.51*t+i),s,i))
   c.restore()
   for(let i=0;i<20;i++){
     const u=(rnd(i)+t*(.036+.016*rnd(i+5)))%1
     bladeLeaf(801+880*rnd(i+25)-263*u+19*sin(9*u+i),u*888,.85+.39*sin(i+2*t),(.15+.43*rnd(i+53))*sin(PI*u),i)
   }
   // Curves are anchored at the banks. The lighter second edge converges
   // on the tip, so the individual strips thin into single pencil strokes.
   function grass(x,y,h,dx,rise,width,i){
     const bend=dx*(.21+.35*rnd(i+3))
     const tone=['#83b15bb0','#bec736c7','#f3d934bc','#73c6b0a0','#a7aed578'][i%5]
     const sway=sin(1.47*t+.008*x+i*.11)*h*.092
     const u=x+dx+sway,v=y-rise
     c.beginPath();c.moveTo(x,y)
     c.quadraticCurveTo(x+bend,y-h,u,v)
     c.quadraticCurveTo(x+bend+width*.59,y-h+width*.6,x+width,y)
     c.strokeStyle=tone;c.lineWidth=.59;c.stroke()
     c.fillStyle=['#fbec5538','#c9e44230','#97d6d321'][i%3];c.fill()
     for(let j=1;j<=width;j+=1.4){
       c.beginPath();c.moveTo(x+j,y)
       c.quadraticCurveTo(x+bend+j*.59,y-h+j*.69,u,v)
       c.strokeStyle=j%3<1.5?'#efdf655c':'#89b38b4a';c.lineWidth=.48;c.stroke()
     }
   }
   const foreground=[
     [-20,944,60,63,144,1],[-13,946,115,133,139,1],[0,944,59,144,87,9],
     [14,951,62,79,100,2],[41,951,83,157,135,1],[60,949,80,115,130,1],
     [84,951,76,133,69,3],[114,948,51,87,81,1],[144,948,64,135,84,1],
     [173,952,49,114,48,1],[218,946,44,69,73,1],[235,945,41,104,71,1],
     [265,953,90,106,84,4],[273,951,83,185,50,10],[295,952,35,124,37,1],
     [386,954,36,79,72,1],[405,949,64,111,30,2],[455,946,63,137,71,2],
     [-36,959,120,82,161,2],[19,954,70,130,87,7],[74,954,87,135,88,3],
     [144,960,98,81,116,2],[202,960,55,116,103,1],[224,952,76,120,85,2],
     [280,954,44,91,67,2],[315,953,86,183,45,4],[413,962,48,71,49,1],
     [492,946,51,80,71,1],[535,950,79,104,41,1],[603,952,54,53,62,1]
   ]
   foreground.forEach((args,i)=>grass(...args,i))
   const banks=[[53,797,.21],[298,819,.34],[618,844,.46],[995,773,.13],[1274,793,.17],
     [1468,814,.36],[1048,828,.22],[1264,883,.49],[1590,806,.19],[677,922,.27],[201,920,.16]]
   for(const [x,y,s] of banks){
     for(let j=0;j<24;j++){
       const u=x+(rnd(j+x)-.5)*540*s, v=y+(rnd(x-j)-.5)*6
       line(u,v,u+12+41*rnd(j),v,washes[j%5],.68)
     }
     for(const mirror of [true,false]){
       c.save();c.translate(x,y)
       if(mirror){c.scale(1,-.54);c.globalAlpha*=.28;c.setLineDash([4,3,1,2])}
       for(let i=0;i<16;i++){
         const seed=i+x
         const base=(rnd(seed)-.5)*328*s,h=(12+88*rnd(seed+78)**2)*s
         grass(base,0,h*.88,(17+60*rnd(seed+3))*s,h*.93,i%4?.4:2,seed)
       }
       c.restore()
     }
   }
   const meadow=[[35,865,1],[83,885,.9],[110,858,1.07],[191,904,.54],[283,901,.39],[345,870,.66],
     [459,887,1.12],[461,912,.55],[565,836,.36],[664,802,.29],[685,893,.33],[701,917,.43],
     [1319,783,.34],[1510,798,.29],[1352,831,.28],[1059,816,.27],[42,785,.28]]
   meadow.forEach(([x,y,s],i)=>{
     const ground=y<850?({836:844,802:844,783:793,798:814,831:883,816:828,785:797})[y]:min(970,y+84*s)
     const dx=6*s*sin(1.15*t+i)
     c.beginPath();c.moveTo(x-52*s,ground);c.quadraticCurveTo(x-19*s,y+12*s,x+dx,y)
     c.lineWidth=.56+.37*s;c.strokeStyle='#9eaf62cc';c.stroke()
     blossom(x+dx,y,s,i*.62)
   })
   c.restore()
 }
 return function draw(ctx,d,t,v,typeOpacity,step=d,camera={x:0,y:0}){
   c=ctx;c.clearRect(0,0,1672,941)
   const w=[0,1,2,3,4,5].map(i=>smooth((d-i+.93)/.85)-smooth((d-i-.08)/.85))
   c.save();c.translate(camera.x*.38,camera.y*.38);horizon(w,t);c.restore()
   c.save();c.translate(camera.x*.57,camera.y*.57);power(d,t,w);c.restore()
   title(d,typeOpacity,camera)
   const pose=gait(step,t,v)
   // Breathing and breeze continue between steps, without advancing distance.
   const rest=1-min(1,Math.abs(v))
   pose.rise+=rest*.82*sin(t*1.86)
   pose.shoulder+=rest*.32*sin(t*1.86+.2)
   pose.chest+=rest*.35*sin(t*1.25)
   if(rest>.01){
     c.save()
     for(let j=0;j<3;j++){
       const u=(t*.27+j/3)%1
       c.globalAlpha=rest*sin(PI*u)*(.55*w[0]+.45*w[1]+.17*w[2]+.31*w[3]+.49*w[4]+.19*w[5])
       c.lineWidth=.92
       c.strokeStyle=blend(w,['33343a','f5ede6','ff138c','ff9488','80fff5','ad9dbc'])
       c.beginPath()
       c.ellipse(849+4*sin(j*2),824+u*3,7+92*u,1+10*u,0,.25+j*2,5.96+j*2)
       c.stroke()
     }
     c.restore()
   }
   cape(t,smooth((d-1.09)/.91)*smooth((2.9-d)/.83),d,pose,camera)
   foliage(t,w[5],camera)
   if(d<1){w[1]=smooth((d-.21)/.2);w[0]=1-w[1]}
   walk(c,step,t,v,w,pose)
 }
})()
