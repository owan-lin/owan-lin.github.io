'use strict'
const $=s=>document.querySelector(s)
const canvas=$('#stage'),air=$('#air'),ctx=air.getContext('2d')
const gate=$('#gate'),advance=$('#advance'),inside=$('#inside'),world=$('#world')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const chapters=[
  {name:'Truth stands alone',key:'start'},
  {name:'Wasteland',key:'about',label:'PROFILE',ink:'#191919',paper:'#e9e9e6',accent:'#c33c06'},
  {name:'Graffiti',key:'work',label:'VISUAL NOVEL',ink:'#100858',paper:'#bcfcff',accent:'#b90062'},
  {name:'Red Tide',key:'essay',label:'ESSAY',ink:'#f3ebdd',paper:'#190c0d',accent:'#ff294d'},
  {name:'Neon',key:'lab',label:'SOFTWARE',ink:'#c9e9f4',paper:'#030414',accent:'#59fffb'},
  {name:'Life',key:'end',label:'EPILOGUE',ink:'#233223',paper:'#fcfcf7',accent:'#58751b'}
]

const last=chapters.length-1
const stops=chapters.map(({name},i)=>{
  const stop=document.createElement('button')
  stop.setAttribute('aria-label',name)
  stop.title=name
  stop.onclick=()=>seek(i)
  $('#rail').append(stop)
  return stop
})
let flight=null, terrain
try{terrain=landscape(canvas)}catch(error){
  $('#announce').className='';$('#announce').textContent=error.message
  canvas.hidden=true;air.hidden=true
  throw error
}
let distance=0,goal=0,velocity=0,stride=0,active=0,time=0,previous=0,hover=0,pointing=false,typeOpacity=1
let request=0,clockId,closing=false,owned=false,afterClose=null
const clamp=n=>Math.max(0,Math.min(last,n))
const chapterOf=()=>chapters.findIndex(c=>location.hash==='#'+c.key)
const accents=['#111','#ff6c26','#ff007d','#ff0034','#ff06e6','#85c038']
const controls=['#101010','#fff','#0d0456','#fff','#55ffff','#414039']
function size(){
  const w=innerWidth,h=innerHeight,dpr=Math.min(2,devicePixelRatio,2200/w)
  for(const el of [canvas,air]){
    el.width=Math.round(w*dpr);el.height=Math.round(h*dpr)
  }
  ctx.setTransform(air.width/1672,0,0,air.height/941,0,0)
  render()
}
function render(){
  // The slot travels on the rail. A single coordinate drives the ray-cast
  // seam, water glint, hover hitbox and the origin of the reading panel.
  const x=1122+38*Math.sin(distance*2*Math.PI)
  // Long jumps travel farther with the camera, not faster with the feet.
  const step=2*(flight?.skip ? distance-flight.skip*(distance-flight.from)/(goal-flight.from) : distance)
  // Tie parallax to the planted foot, so reversing retraces the same arc.
  const phase=step*2*Math.PI
  const weight=reduced.matches?0:stride*stride*(3-2*stride)
  const camera={x:14*weight*Math.sin(phase-.28),y:5*weight*Math.cos(2*phase-.62)}
  terrain(distance,time,x,hover,step,camera)
  art(ctx,distance,time,stride,typeOpacity,step,camera)
  world.style.setProperty('--seam',(x+camera.x)/16.72+'%')
  const next=Math.round(distance)
  if(next!==active||!document.body.dataset.ready){
    active=next
    const ch=chapters[active]
    document.body.dataset.ready='true'
    stops.forEach((stop,i)=>stop.setAttribute('aria-current',i===active?'step':'false'))
    document.title=ch.name+' · 林一 / Owan Lin'
    canvas.setAttribute('aria-label',document.title)
    $('#announce').textContent=ch.name
    gate.setAttribute('aria-label','进入 '+ch.name+' · '+ch.label)
    gate.classList.toggle('light',active===2||active===5)
    gate.style.setProperty('--light',accents[active])
    world.style.setProperty('--control',controls[active])
    world.style.setProperty('--contrast',[1,3,4].includes(active)?'#000':'#fff')
    advance.textContent=active===last?'RETURN ↑':'SCROLL ↓'
    advance.setAttribute('aria-label',active===last?'回到起点':'向前走')
  }
  gate.hidden=distance<1||!!flight
}
function wake(){
  if(!request&&!document.hidden)request=requestAnimationFrame(tick)
}
function tick(now){
  request=0
  const dt=Math.min(.055,Math.max(.001,(now-previous)*.001))
  previous=now
  const target=pointing&&!inside.open&&!gate.hidden?1:0
  const reading=inside.open&&!closing
  typeOpacity=reduced.matches?(reading?0:1):Math.max(0,Math.min(1,typeOpacity+dt*(reading?-4:1.9)))
  hover+=(target-hover)*(1-Math.exp(-dt*13))
  if(reduced.matches){
    flight=null;distance=goal;velocity=stride=0;hover=target
  }else{
    if(flight){
      // All full transitions use the opening's travel curve in normalized units.
      // Partial wheel movements keep their original distance and momentum.
      const scale=flight.scale
      const error=(goal-distance)/scale
      const desired=Math.tanh(error*7.4)*.6
      velocity+=(desired-velocity)*(1-Math.exp(-dt*12))
      const drive=Math.min(1,Math.hypot(velocity,.45*desired)*2.22)
      stride+=(drive-stride)*(1-Math.exp(-dt*18))
      const next=clamp(distance+velocity*scale*dt)
      distance=error===0||error*(goal-next)<0?goal:next
      if(flight.intro)distance=Math.min(1,distance)
      if(Math.abs(error)<.00065&&Math.abs(velocity)<.006){distance=goal;velocity=stride=0;flight=null}
    }
    time+=dt
  }
  render()
  if(!reduced.matches)wake()
}
function seek(n){
  const dest=clamp(n)
  if(flight&&goal===dest)return
  goal=dest
  const span=Math.abs(goal-distance), start=performance.now()
  const skip=Math.sign(goal-distance)*Math.max(0,Math.floor(span)-1)
  const intro=distance<=1&&goal<=1
  flight=span?{intro,from:distance,skip,scale:Math.max(1,span)}:null
  if(!span)velocity=stride=0
  if(!request)previous=start
  wake()
}
function move(dir){
  if(flight?.intro||(!flight&&distance>0&&distance<1)){
    seek(dir>0?1:0)
    return
  }
  if(flight){
    if((goal-distance)*dir>0)return
    seek(dir>0?Math.ceil(distance):Math.floor(distance))
  }else seek(goal+dir)
}
function seattle(){
  const el=$('#clock')
  if(el)el.textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'America/Los_Angeles',hour12:false})
}
function populate(){
  const c=chapters[active]
  inside.dataset.key=c.key
  for(const key of ['ink','paper','accent'])inside.style.setProperty('--'+key,c[key])
  $('#section').textContent=c.label
  $('#number').textContent='0'+active+' / 05'
  $('#copy').replaceChildren($('#'+c.key).content.cloneNode(true))
  $('#next span').textContent=active===last?'BACK TO LIFE':'NEXT　'+chapters[active+1].name.toUpperCase()
  clearInterval(clockId)
  if(active===last){
    seattle();clockId=setInterval(seattle,1000)
    $('#home').onclick=()=>closePage(0)
  }
}

const curve='cubic-bezier(.63,.02,.16,1)'
function animatePanel(reverse){
  const start=world.style.getPropertyValue('--seam')
  const narrow='inset(0 calc(100% - '+start+') 0 '+start+')'
  const wide='inset(0 0% 0 0%)'
  const clipPath=reverse?[wide,narrow]:[narrow,wide]
  return inside.animate({clipPath},{duration:reduced.matches?0:reverse?580:810,easing:curve,fill:'both'})
}
function openPage(push=true){
  if(distance<1||flight||inside.open||closing)return
  if(push){
    history.pushState({chapter:active},'','#'+chapters[active].key)
    owned=true
  }
  pointing=false
  seek(active)
  populate()
  inside.showModal()
  inside.scrollTop=0
  world.classList.add('reading')
  wake()
  animatePanel(false)
  if(reduced.matches)return
  Array.from($('#copy').children).forEach((el,i)=>{
    el.animate([{opacity:0,transform:'translateY(25px)',clipPath:'inset(0 0 100% 0)'},
      {opacity:1,transform:'none',clipPath:'inset(0 0 0% 0)'}],
      {duration:640,delay:302+i*62,easing:'cubic-bezier(.16,.9,.2,1)',fill:'backwards'})
  })
}
function closePage(dest=null){
  if(closing||!inside.open)return
  afterClose=dest
  if(owned){history.back();return}
  if(location.hash)history.replaceState(null,'',location.pathname+location.search)
  hide()
}
async function hide(){
  if(closing||!inside.open)return
  closing=true;clearInterval(clockId)
  world.classList.remove('reading')
  wake()
  await animatePanel(true).finished
  inside.close()
  closing=false;owned=false
  if(afterClose!==null)seek(afterClose)
  afterClose=null
}
async function route(){
  const id=chapterOf()
  if(id<=0){await hide();return}
  if(inside.open)await hide()
  flight=null;distance=goal=id;velocity=stride=0;render()
  owned=!!history.state?.chapter
  openPage(false)
}
gate.onpointermove=e=>{
  pointing=true
  gate.style.setProperty('--level',Math.max(7,Math.min(93,e.clientY/gate.clientHeight*100))+'%')
}
gate.onpointerleave=()=>pointing=false
gate.onclick=()=>openPage()
advance.onclick=()=>{if(!flight)active===last?seek(0):move(1)}
$('#back').onclick=$('#artwork').onclick=()=>closePage()
$('#next').onclick=()=>closePage(active===last?null:active+1)
inside.oncancel=e=>{e.preventDefault();closePage()}
addEventListener('popstate',route)
addEventListener('resize',size)
addEventListener('keydown',e=>{
  if(inside.open||e.ctrlKey||e.metaKey||e.altKey)return
  if((e.key==='Enter'||e.key===' ')&&e.target instanceof HTMLButtonElement)return
  if(e.repeat&&['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','PageDown','PageUp','Enter',' '].includes(e.key)){e.preventDefault();return}
  if(e.key==='Enter')distance>=1?openPage():move(1)
  else if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key))move(1)
  else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key))move(-1)
  else if(e.key==='Home')seek(0)
  else if(e.key==='End')seek(last)
  else return
  e.preventDefault()
})
// A wheel burst owns one destination. Discard momentum even after landing.
let wheelAt=-Infinity,wheelDir=0,total=0,consumed=false
world.addEventListener('wheel',e=>{
  if(e.ctrlKey||inside.open||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
  e.preventDefault()
  const now=performance.now(),dir=Math.sign(e.deltaY)
  if(now-wheelAt>180||dir!==wheelDir){total=0;consumed=false}
  wheelDir=dir;wheelAt=now
  if(consumed)return
  if(!reduced.matches&&distance<=1&&goal<=1&&(distance<1||dir<0||flight?.intro)){
    const delta=e.deltaY*(e.deltaMode===1?22:e.deltaMode===2?580:1)
    const base=(goal-distance)*delta<0?distance:goal
    const pixels=base*600+delta
    const dest=pixels>=600-1e-8?1:pixels<=1e-8?0:pixels/600
    consumed=dest===0||dest===1
    seek(dest)
    return
  }
  total+=Math.abs(e.deltaY)*(e.deltaMode===1?24:e.deltaMode===2?innerHeight:1)
  if(total>=22){consumed=true;move(dir)}
},{passive:false})
let touch
world.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
world.addEventListener('touchend',e=>{
  if(!touch)return
  const end=e.changedTouches[0],dy=touch.clientY-end.clientY
  if(Math.abs(dy)>42&&Math.abs(dy)>Math.abs(touch.clientX-end.clientX))move(Math.sign(dy))
  touch=null
})
document.addEventListener('visibilitychange',()=>{previous=performance.now();wake()})
reduced.addEventListener('change',wake)
canvas.addEventListener('webglcontextrestored',()=>{terrain=landscape(canvas);size();wake()})
canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
size()
if(chapterOf()>0)route()
if(!reduced.matches)wake()
