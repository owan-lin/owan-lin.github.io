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
   const opacity=1-.39*w[5]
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
     if(w[3]>.001){
       c.save();c.globalAlpha*=w[3];c.translate(x,h);c.scale(k,k)
       for(let b=0;b<2;b++){
         c.translate(0,24);c.rotate(.18)
         c.fillRect(0,-2,18,3);c.fillRect(13,-12,36,12);c.fillRect(44,-5,6,4)
         c.fillStyle='#ff1325';c.fillRect(48,-5,2,2);c.fillStyle=color
       }
       c.restore()
     }
     c.globalAlpha*=.41
     for(let m=0;m<30;m++){
       c.fillRect(x+sin(m*1.23+t)*m*.11*k,y+4*k*m,3*k,k*(m<12?3:1.6))
     }
   }
   c.restore()
 }
 function horizon(w,t){
   if(w[3]>.001){
     c.save()
     for(let i=0;i<3;i++){
       const x=[-75,310,1420][i],y=[522,652,600][i],width=[225,90,125][i]
       c.globalAlpha=.57*w[3];c.fillStyle='#281413'
       c.beginPath();c.moveTo(x-33,745);c.quadraticCurveTo(x+10,y+118,x,y);c.lineTo(x+width,y);c.quadraticCurveTo(x+width-5,y+103,x+width+28,745);c.fill()
       c.globalAlpha=w[3]*.44
       c.save();c.clip()
       const H=745-y
       for(let j=-5;j<21;j++){
         const a=j*width/12
         for(const dir of [-1,1])line(x+a,y,x+a+dir*H*.32,745,'#180703',.82)
       }
       for(let j=1;j<9;j++)line(x-33,y+H*j/9,x+width+30,y+H*j/9,'#180703',.85)
       c.restore()
       line(x-2,y,x+width+2,y,'#120608',3)
       c.globalAlpha=w[3]*(.72+.27*cos(t*3))
       c.shadowColor='#ff240d';c.shadowBlur=8
       c.fillStyle='#ff3728'
       for(let j=0;j<4;j++)c.fillRect(x+width*j/3,y-2,3,3)
       c.shadowBlur=0
     }
     c.restore()
   }
   if(w[4]>.001){
     c.save();c.globalAlpha=w[4]*.63;c.fillStyle='#48eaff'
     for(let j=0;j<120;j++){
       const x=j*14,h=(rnd(j+4)**5*44+5)*Math.abs(x-840)/870
       c.strokeStyle='#34cdff';c.lineWidth=.78;c.strokeRect(x,742-h,5+11*rnd(j),h)
       if(h>24){
         line(x,740-h,x,733-h,'#ff29cc',1)
         for(let k=6;k<h;k+=5)if(rnd(j*9+k)>.48)line(x+2,744-k,x+5,744-k,'#65edff',1.2)
       }
       if(h>8){
         c.globalAlpha=w[4]*.29
         for(let k=1;k<h;k+=3)c.fillRect(x+3*sin(k+t),748+k,2+3*rnd(k+j),1)
         c.globalAlpha=w[4]*.63
       }
     }
     c.restore()
   }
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
 function title(d,opacity){
   if(opacity<=0)return
   c.save()
   c.globalAlpha=opacity
   const m=c.getTransform(),ratio=m.a/m.d
   if(ratio<.78){c.translate(32,65);c.scale(.91,.91*ratio)}
   else if(ratio>1.12)c.scale(1/ratio,1)
   if(ratio>=.78){
     c.beginPath();c.moveTo(0,0);c.lineTo(949,0);c.lineTo(480,718);c.lineTo(0,718);c.clip()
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
 // Each island is attached to a different point along a flexible triangular sail.
 function cape(t,amount,d,pose){
   if(amount<.001)return
   c.save();c.translate(857+pose.chest,734+pose.rise*.8+pose.shoulder);c.scale(amount,amount)
   const sail=(x,y,col,n)=>{
     const lift=sin(t*2.45-x*.005+n)*min(x*.08,29)+sin(8*PI*d)*5
     const u=y+lift
     poly([0,0,x*.4,u*.55,x*.40,u*.49,x,u,x*.84,u*.57,x*.6,u*.43,x*.65,u*.49,x*.20,u*.14],col)
     poly([x*.28,u*.27,x*.94,u*.91,x*.8,u*.575,x*.64,u*.54], '#ff804a')
     poly([x*.48,u*.47,x*.87,u*.813,x*.77,u*.59],'#fff45c')
     line(x*.17,u*.15,x*.93,u*.91,'#fff8c4',1.5)
     for(let j=0;j<4;j++){
       const f=.45+.13*rnd(n*4+j)+j*.1
       poly([x*f,u*f,x*(f+.034),u*(f+.08),x*(f+.1),u*(f+.11)],j%2?'#ffea57':'#fff')
     }
     poly([x*.66,u*.6,x*.765,u*.709,x*.73,u*.613],'#fffef3')
   }
   for(let j=1;j>=0;j--){
     c.save()
     if(j){c.translate(0,170/amount);c.scale(1,-.27)}
     c.globalAlpha=amount*(j?.54:.98)
     sail(677,-149,'#ff1385',1)
     sail(551,-279,'#fc2592',4)
     sail(786,-559,'#ff0a88',2)
     sail(397,-416,'#ff238a',5)
     sail(308,-131,'#ff305e',0)
     sail(313,52,'#e71081',3)
     for(let i=0;i<87;i++){
       const u=(rnd(i+4)*.92+.04+t*(.044+.043*rnd(i)))%1
       const wind=rnd(i+16)
       const x=30+u*(1090+wind*127)-587*wind
       const y=-(44+(rnd(i+37)*745))*u-60*sin(i+t*1.3)
       const s=sin(u*PI)**.65*(9+85*rnd(i+3)**3)
       c.save();c.translate(x,y);c.rotate(-.16+.56*sin(2.6*i+.91*t));c.scale(s,s*(.5+.42*rnd(i)))
       const p=new Path2D('M-.75 .25L.89 -.6 .05 .61Z M-.28 .21L.38 -.16 .02 .32Z')
       c.fillStyle=i%8===0?'#02edcc':'#ff1287';c.fill(p,'evenodd')
       if(i%3===0)poly([-.28,.21,.38,-.16,.02,.32],'#fff05b')
       c.restore()
     }
     c.restore()
   }
   c.restore()
 }
 function foliage(t,w){
   if(w<=.001)return
   c.save();c.globalAlpha=w;c.lineWidth=.97
   function sprig(x,y,a,s,i){
     c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
     c.fillStyle=['#ebffab','#d8ef70','#f0ffa6','#cde758','#cfedb4'][i%5]
     c.strokeStyle='#a3c494';c.lineWidth=.6/s
     const leaf=new Path2D('M0 0Q-18 -17 0 -37Q13 -23 0 0Z')
     c.fill(leaf);c.stroke(leaf)
     if(s>.36){
       c.clip(leaf);c.fillStyle='#89bc6033';c.fillRect(-14,-38,14,39)
       for(let j=8;j<28;j+=6)for(const side of [-1,1])line(0,-j,side*8,-j-6,'#fafddd',.48/s)
     }
     line(0,0,0,-34,'#fffbd9',.85/s);c.restore()
   }
   for(let j=0;j<10;j++){
     const run=420+230*rnd(j),dx=(rnd(j+14)-.56)*1080
     let x=1125,y=-9
     for(let k=1;k<=38;k++){
       const u=k/38
       const tx=1125+dx*u*u+u*52*sin(7*u+t*.7+j)
       const ty=(run*u-139*u*u)*w*(dx>200?.47:1)
       line(x,y,tx,ty,['#d1cf90','#adcbaf','#dddbff'][j%3],.8)
       x=tx;y=ty
       if(k>8&&rnd(k+j*31)>.9)sprig(x,y,2+2*rnd(j*k*9)+.29*sin(t+j),(.25+.84*rnd(k*14+j))*w,j+k)
     }
   }
   for(let i=0;i<33;i++){
     let u=(rnd(i)+t*.057)%1
     sprig(1117-674*u+728*rnd(i*25),u*856,1.35+t*.75+i*(.6+u),(.16+.4*rnd(i+14))*sin(PI*u),i)
   }
   for(let i=0;i<145;i++){
     const x=rnd(i+166)*1672,y=759+rnd(i)*184
     if(Math.abs(x-850)<185)continue
     const s=(y-737)/190
     const bx=x+(rnd(i+23)-.5)*42*s,by=y-(12+rnd(i)*26)*s
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x,y-13*s,bx,by)
     c.strokeStyle='#a7c475';c.lineWidth=.95;c.stroke()
     if(i%3===0)sprig(x,y,-.8+sin(i+t*.23),.36*s,i)
     if(i%4===0){
       c.fillStyle='white';c.strokeStyle='#ebbab9';c.lineWidth=.65
       for(let j=0;j<5;j++){c.beginPath();c.arc(bx+cos(j*1.256)*s*6,by+sin(j*1.256)*s*6,5*s,0,PI*2);c.fill();c.stroke()}
       c.fillStyle="#e5bc47";c.beginPath();c.arc(bx,by,3*s,0,PI*2);c.fill()
     }
   }
   c.restore()
 }
 return function draw(ctx,d,t,v,typeOpacity,step=d){
   c=ctx;c.clearRect(0,0,1672,941)
   const w=[0,1,2,3,4,5].map(i=>smooth((d-i+.93)/.85)-smooth((d-i-.08)/.85))
   horizon(w,t);power(d,t,w)
   title(d,typeOpacity)
   const pose=gait(step,t,v)
   cape(t,smooth((d-1.09)/.91)*smooth((2.9-d)/.83),d,pose)
   foliage(t,w[5])
   if(d<1){w[1]=smooth((d-.21)/.2);w[0]=1-w[1]}
   walk(c,step,t,v,w,pose)
 }
})()
