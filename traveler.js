// Behind the traveler, +x is screen right and +z is the walking direction.
// 2 steps per chapter. All oscillators share one phase, including reversed travel.
function gait(d,time,speed){
 const {sin,cos,PI}=Math
 const phase=2*PI*d, step=d, a=speed
 const load=sin(phase-.19)*a
 const twist=cos(phase-.15)*a
 // A low, brief compression just after contact, then rise through mid-stance.
 const rise=(-1.05+1.32*cos(2*phase-.79)+.29*cos(4*phase-1.58))*a
 const hip=2.04*load-1.55*(1-a)
 const chest=1.24*load-.88*(1-a)
 const shoulder=-.72*twist+.62*(1-a)
 const leg=side=>{
   const u=(step+(side<0?.5:0))%1
   const plant=.59
   const q=Math.max(0,(u-plant)/(1-plant))
   // Toe rolls off before the foot passes the support leg. The swing
   // trajectory meets the ground with the velocity of the planted foot.
   const roll=a*Math.sin(PI*Math.min(1,Math.max(0,(u-.43)/.41)))**1.32
   const high=a*sin(PI*q)**1.6
   const depth=(.39-1.56*u+1.56*q*q*(3-2*q))*a+.24*side*(1-a)
   const heel=.099*roll+.066*high
   const x=side*(5.1-1.65*a+.72*high)+hip*.09
   const ground=-78+78*14/(14+depth)
   const y=ground-71*heel
   // Two links with the knee bending forward; project back to the camera.
   const hipHeight=(70.5-rise)/71,dy=hipHeight-heel-.069
   const length=Math.hypot(dy,depth)
   const bend=Math.sqrt(Math.max(0,.5**2-length**2/4))
   const kneeZ=depth*.5+bend*dy/length
   const kneeH=hipHeight-.5*dy+bend*depth/length
   const kneeY=-78+(78-71*kneeH)*14/(14+kneeZ)
   return {side,x,y,depth,ground,roll,high,kneeY,kneeX:side*4.45+.48*hip}
 }
 const breeze=sin(2.55*time)+.38*sin(4.7*time-1.2)
 const sweep=2.3*breeze+a*(3.4*sin(phase-1.66)+1.7*sin(2*phase-1.41))
 const lift=2.8*sin(time*2.55-.7)+a*(3.65*cos(phase-1.47)+1.8*sin(2*phase-1.85))
 return {phase,a,rise,load,twist,hip,chest,shoulder,sweep,lift,breeze,legs:[leg(-1),leg(1)]}
}

function walk(c,d,time,speed,weights,pose=gait(d,time,speed)){
 const {sin,cos,PI}=Math
 const [paper,stone,flame,red,wire,life]=weights
 const {a,phase,rise,load,twist,hip,chest,shoulder,sweep,lift,breeze,legs}=pose
 const color=(...tones)=>'rgb('+[16,8,0].map(b=>Math.round(tones.reduce((sum,t,i)=>sum+weights[i]*((t>>b)&255),0))).join(',')+')'
 const edge=color(0x14151a,0x090b11,0x100537,0x0d0508,0xe6baff,0x9782ab)
 const coat=color(0xffffff,0x16181e,0x180c4c,0x15070b,0x080920,0xf9f8ff)
 const shade=color(0xffffff,0x090b10,0x0b0531,0x080309,0x040418,0xe0dced)
 const silk=color(0xffffff,0x31353e,0x332078,0x390d18,0x17103c,0xffffff)
 const lining=color(0xffffff,0x242730,0x571367,0x410710,0x150d36,0xd5d0e8)
 const seam=color(0x45454b,0x464852,0x754397,0x641022,0xad83e7,0xb49eca)
 const piping=color(0x181920,0xff6832,0xff298c,0xff1f38,0x67ffff,0xa6c765)
 const metal=color(0x3b3c42,0xb7b5aa,0x57e4ff,0xab4347,0xf1d2ff,0xbaa088)
 const hair=color(0xffffff,0x0c0e13,0x0b0627,0x0c0509,0x070518,0x41394e)
 const hairLight=color(0x696971,0x343744,0x402575,0x460e17,0x8e6cc1,0x8e758d)
 const skin=color(0xffffff,0x86716a,0xbe83a1,0x742729,0x312054,0xffe1d7)
 const path=(s,fill,stroke=edge,width=.75)=>{
   const p=new Path2D(s)
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 }
 const trace=(s,ink=seam,width=.49)=>path(s,null,ink,width)
 const panel=(s,fill)=>path(s,fill,null)
 const grad=(left,right,stops)=>{
   const g=c.createLinearGradient(left,0,right,0)
   for(const [at,col] of stops)g.addColorStop(at,col)
   return g
 }
 function leg({x,y,side,kneeY,kneeX,roll,high}){
   c.save();c.translate(x,y);c.scale(side,1);c.rotate(-.08-.09*roll)
   // High ankle boot, heel and sole exposed during push-off.
   const sole=1.05+roll*5.8
   path('M-3.1 -14L3 -14 2.75 -7 Q4.9 -4 3.75 -.4L2.5 .3 -2.7 .15 -3.5 -1.8 -3 -6Z',shade)
   path('M-3.25 -1L-3.4 0Q-3 1.15 0 1L3.8 .4 4.2 -1.1 3.2 '+(-sole)+' -2.4 '+(-sole-.2)+'Z',lining,edge,.57)
   if(roll>.16)trace('M-2 '+(-sole+.5)+'L2.6 '+(-sole+.6)+'M-2 -1.3L2.8 -1.1',seam,.52)
   trace('M-3 -7.9L2.9 -8.6 M-3 -6.6L3 -7.3 M1 -6L1 -3.5',seam,.5)
   c.restore()
   const k=kneeX,ky=kneeY,h=hip+side*5.25,b=y-10
   path(`M${h-5} -69 L${h+5} -69 Q${k+4.3} ${ky-8} ${k+4} ${ky}
    L${k+4.25} ${ky+3} L${x+3.1} ${b-2} l.4 2.5 -6.9 -.4 .4 -2
    Q${k-4.4} ${ky+7} ${k-4} ${ky}Z`,grad(k-4,k+4,[[0,silk],[.25,coat],[1,shade]]))
   trace(`M${k+side*2.5} ${ky+4} L${x+side*2} ${b-3} M${x-3} ${b-3}l4.2 1`,seam,.45)
 }
 function arm(side){
   // Shoulder leads the opposite foot. Foreshortening and elbow angle
   // change with the depth of the wrist, even from a rear camera.
   const back=side*(.96*twist+.18*(1-a))
   const elbow=2.55+.72*a+1.2*back
   const wrist=1.44+.7*a+3.15*back+.54*sin(phase-.15)*a*side
   const drop=38.6-4.7*back**2+3.68*back
   c.save();c.translate(chest,rise*.8+side*shoulder);c.scale(side,1);c.translate(12.65,-105.3)
   c.save();c.translate(wrist,drop);c.rotate(.09-.24*back)
   path('M-2 -2L2 -1 2.7 3.2 2 6.3 1 7.4 -.4 7.1 -1.6 6.5 -2.4 4.4 -2.5 2.2Z',shade,edge,.58)
   trace('M1.5 6.8L1.7 4.4 M.2 7L.25 5 M-2.1 2L-.7 3.8',seam,.4)
   c.restore()
   path(`M-2.3 1 L-.2 .36 Q3.05 1.8 3.28 6.4 L${elbow+2.7} 17.8 l-.35 1.9 .67 1.5
      Q${elbow+3.2} 23 ${wrist+2.72} ${drop}l-5.55 .5 L${elbow-3.6} 22.2 l-.5 -2.4 L-3.6 10Z`,
      grad(-4,elbow+3,[[0,shade],[.63,coat],[1,silk]]))
   trace(`M${elbow-3.7} 19l4 -1.7 M${elbow-2} 21.2l3 1.1 M${wrist-2.8} ${drop-3}l5.6 -.57`)
   if(side===-1){
     path('M-3 7.8L3.4 7.2 3.75 10.6 -3 11.4Z',lining,seam,.46)
     trace('M-.3 8.7L2.9 8.34',piping,1.12)
   }
   c.restore()
 }
 function tails(){
   // Two separate vent panels. The hem trails the belt and folds back
   // on itself at the windward tip, leaving the lower stride visible.
   const tip=39+sweep,top=-35-lift
   const fold=2.3*sin(phase-.85)*a+1.6*sin(time*2.55-.9)
   const left=-10+sweep*.34-2*legs[0].high
   const low=-24+fold-2*legs[0].high, curl=2.8*sin(time*2.55-1.7)+1.3*twist
   c.save();c.translate(hip,rise*.72)
   // A continuous back with a deep vent and a rolled, wind-lifted lining.
   path(`M-9 -77L9 -77 Q14 -50 ${tip} ${top}
     Q${tip-10} ${top+13} 9 ${low+2} L${left} ${low-3}Z`,shade)
   path(`M-9 -78 C-13 -65 -12 -40 ${left} ${low}
     Q${left+5} ${low-1.9} 2 ${low+1} L1 -49
     Q4 -33 8 ${low+3} C20 ${low+6} ${tip-7} ${top+7} ${tip} ${top}
     C${tip-9} ${top-9} 14 -54 9 -78 Z`,
     grad(-12,tip,[[0,silk],[.12,coat],[.26,shade],[.45,coat],[.59,silk],[.81,coat],[1,shade]]))
   panel(`M-8 -75Q-10 -50 ${left+3} ${low-1} Q-6 -40 -8 -75 M5 -71 Q10 -40 17 ${low+2} Q9 -46 5 -71`,lining)
   trace(`M0 -75 Q-1 -60 1 -49 M-7 -71 Q-8 -43 ${left+5} ${low-3}
     M9 -66 Q16 -46 ${tip-6} ${top+1}`,seam,.35)
   path(`M8 ${low+3} C19 ${low+1+curl} ${tip-7} ${top+6} ${tip} ${top} Q${tip-14} ${top+14+curl} 8 ${low+3}Z`,lining,edge,.45)
   trace(`M${tip-10} ${top+6+curl*.4} Q${tip-7} ${top+5+curl*.23} ${tip-3} ${top+2}`,piping,.72)
   c.restore()
 }
 function jacket(){
   c.save();c.translate(hip,rise*.81)
   const dx=chest-hip
   c.transform(1,0,-dx/28,1,-dx*77/28,0)
   c.translate(0,-77)
   const l=-27.9-shoulder,r=-27.9+shoulder
   path(`M-5 -31L-13 ${l} Q-14 -23 -12.1 -17 L-9.2 -4 -9.35 1.4
      Q0 2 9.4 1.4L9.35 -4 12 -16 Q14 -25 13 ${r}L5 -31Z`,
      grad(-13,13,[[0,silk],[.16,coat],[.58,shade],[.88,coat],[1,silk]]))
   path(`M-5 -31 L-13 ${l} L-12.1 ${l+8} Q${twist} -21.5 12 ${r+7.8} L13 ${r} 5 -31Z`,coat,edge,.64)
   trace(`M-11.6 ${l+.9}L-6 -29.1 M-10 ${l+6.5} Q1 -22.3 10 ${r+6.25} M${twist} -19.9L0 -3`,seam,.46)
   trace('M-9 -16L-6 -6 -8 -7 M10 -15L6 -5 9 -6',seam,.48)
   path('M-9.3 -3Q0 -2.3 9.35 -3L9.5 .2Q0 1.1 -9.45 .2Z',shade,edge,.58)
   path('M3 -2.8H7V.25H3Z',lining,metal,.5)
   trace('M4.9 -1.38H7',metal,.58)
   path('M-1.4 -27.3 L1.4 -27.3 1.4 -21.4 0 -20.1 -1.4 -21.4Z',lining,edge,.48)
   trace('M0 -25.8V-22',piping,1.22)
   c.restore()
 }
 function head(){
   c.save();c.translate(.96*load-.8,rise*.65-108)
   c.rotate(.023*twist-.038)
   c.scale(.84,.9);c.translate(0,108)
   path('M-4 -119 L-4.3 -107 4 -107 4 -118Z',skin)
   path('M-8 -113L-4 -111 7.8 -114 6 -107 Q0 -105 -6.5 -107Z',silk)
   trace('M-5 -109L6 -110.7',seam,.65)
   path('M-6.8 -118Q-9.2 -121 -8 -116.6L-6 -114.7Z',skin,edge,.45)
   trace('M-8 -116.7Q-8 -114.5 -6.8 -115.2',metal,.75)
   // Asymmetric layered hair. The small locks at the tips lag the coat.
   const flick=.66*breeze+.61*twist
   path(`M-4 -112 Q-5 -116 -7 -117 L-6.7 -119 Q-9 -120 -8.6 -124
     L-9.8 -122 Q-9 -128 -5.2 -129.5 L-7 -130
     Q-3 -133 1 -132 Q4 -134 ${8+flick} -132 L5 -131
     Q9 -131 ${11+flick} -128.5 L7 -129 Q9 -127 9 -124 L${11+flick} -125
     Q10 -122 7.5 -121 L8.6 -119 Q7 -119 6 -120
     Q6 -116 4 -114 L4 -116 L1 -112.6 L1 -114 Q-2 -114 -4 -112Z`,hair,edge,.63)
   trace('M-7 -125 Q-5 -130 2 -130 M-6 -123 Q-1 -124 3 -129 M1 -122 Q5 -124 6 -127 M-5 -120 L-3 -117',hairLight,.44)
   trace(`M-6 -128 Q-2 -134 ${4+flick} -133 M5 -129 Q10 -129 ${11+flick} -127`,edge,.39)
   c.restore()
 }
 function figure(mirror=false){
   c.save();c.lineJoin='round';c.lineCap='round'
   for(const item of legs){
     c.save()
     // Each heel meets its own reflection at its projected waterline.
     if(mirror)c.translate(0,-1.89*item.ground/.89)
     leg(item)
     c.restore()
   }
   tails();jacket()
   arm(-1);arm(1);head()
   c.restore()
 }
 c.save();c.translate(849,824)
 const m=c.getTransform()
 c.scale(m.d/m.a,1)
 // Mirror the articulated pose in the water and break its outline with ripples.
 c.save()
 c.transform(1,0,.021*sin(2*time),-.89,0,1)
 c.globalAlpha=.53-.15*stone-.2*life-.17*red
 figure(true);c.restore()
 c.save()
 for(let i=0;i<31;i++){
   const y=4+3.64*i,x=sin(i*968.2+time*.59)*13
   c.globalCompositeOperation='destination-out'
   c.fillStyle='#000';c.globalAlpha=.42+.34*sin(i*12.7+time)
   c.fillRect(x-16,y,31+cos(i)*13,.63+Math.abs(cos(i)))
 }
 c.restore()
 for(let i=0;i<3;i++){
   const count=Math.floor(d*2)-i
   const t=(d*2-count)/3
   c.globalAlpha=(1-t)*(.13+.72*a)
   c.strokeStyle=paper+life>.5?seam:'#f4fbff'
   const side=count%2?-1:1
   c.lineWidth=.74;c.beginPath();c.ellipse(side*4,-1.9+15*t,6+97*t,.16+t*10,0,.06,6.11);c.stroke()
   if(i===0&&t<.12&&a>0){
     const u=t/.12
     c.globalAlpha=.87*a*sin(PI*u)
     c.fillStyle=c.strokeStyle
     for(let j=0;j<5;j++){
       const dx=(j%2?-1:1)*(3+(6+3*j)*u)
       const dy=-1.9+15*t-(3+j%3*2)*4*u*(1-u)
       c.beginPath();c.ellipse(side*(4+dx),dy,.39,.87+.17*(j%3),side*dx*.06,0,2*PI);c.fill()
     }
   }
 }
 c.globalAlpha=1
 // Soft contact shadow anchors the weight even on the brightest water.
 for(const foot of legs){
   c.globalAlpha=.18*(1-foot.high)*(1-foot.roll)
   c.fillStyle=edge;c.beginPath();c.ellipse(foot.x,foot.ground+.7,6,1.1,0,0,2*PI);c.fill()
 }
 c.globalAlpha=1
 figure()
 c.restore()
}
