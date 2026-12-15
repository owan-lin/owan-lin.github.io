// Analytic perspective renderer. The camera travels parallel to an elevated
// rectangular beam. Ray/plane intersections give material coordinates in metres.
function landscape(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false})
 if(!gl)throw Error('此页面需要开启浏览器的 WebGL 2 硬件加速。')
 const program=gl.createProgram()
 function shader(type,source){
   const s=gl.createShader(type)
   gl.shaderSource(s,'#version 300 es\n'+source);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(2.*p-1.,0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform sampler2D field;
 uniform vec2 res;
 uniform float beamLift;
 uniform vec4 view;
 uniform float path,clock,cut,hover,steps;
 out vec4 color;
 const vec3 white=vec3(1.);
 const vec3 ink=vec3(.035,.046,.06);
 float sat(float f){return clamp(f,0.,1.);}
 float N(vec2 uv){return textureLod(field,(uv+.5)/512.,0.).r;}
 float fb(vec2 p){
   mat2 m=mat2(1.76,1.04,-1.04,1.76);
   float f=0.;
   float amp=.54;
   for(int i=0;i<5;i++){f+=amp*N(p);p=m*p+17.4;amp*=.5;}
   return f;
 }
 float stroke(float x,float w){return 1.-smoothstep(w*.32,w,abs(x));}
 float cells(float x,float stepSize,float w){
   float u=abs(fract(x/stepSize+.5)-.5)*stepSize;
   return stroke(u,w);
 }
 float waste,fire,red,night,life,lit,inkWash;
 vec3 lamp;
 void palette(vec2 p){
   float g=smoothstep(1.10,1.93,path);
   float r=smoothstep(2.10,2.93,path);
   float n=smoothstep(3.10,3.93,path);
   float l=smoothstep(4.10,4.97,path);
   waste=1.-g;fire=g-r;red=r-n;night=n-l;life=l;
   float wet=fb(p*.018)*.073+N(p*.44)*.004;
   // A continuous wet edge advances through the physical surfaces.
   float arrival=(1.-p.x/1672.)*.61+(1.-p.y/941.)*.33+wet;
   lit=smoothstep(arrival-.016,arrival+.016,path);
   // Stagger the ink fronts within one wet/dry cycle. The paper is dry at
   // both ends, including the clock-zero frame for reduced motion.
   inkWash=0.;
   if(path<.24){
     float angle=clock*1.32;
     float phase=.5-.5*cos(angle);
     float drift=sin(angle);
     vec2 corner=vec2(1672.-p.x,p.y);
     float wall=phase*795.-60.-length(corner*vec2(.92,1.24));
     float shore=(phase-.19*drift)*613.-72.-length(vec2(p.x,941.-p.y)*vec2(.84,1.57));
     float tide=(phase-.24*drift)*522.-97.-length((p-vec2(1460.,990.))*vec2(.77,1.24));
     float sky=(phase+.22*drift)*383.-50.-length(p*vec2(.71,1.12));
     float spread=max(max(wall,shore),max(tide,sky));
     if(spread> -180.){
       float grain=N(p*.63)-.5;
       float fiber=fb(p*.057)-.5;
       float pool=fb(p*.009+vec2(.18*sin(clock*.47),.13*sin(clock*.66)))-.5;
       float front=spread-165.*pool-36.*fiber-6.*grain;
       float glaze=smoothstep(-51.,38.,front);
       float pigment=smoothstep(-19.,66.,front+57.*fiber-48.);
       float rim=stroke(front+8.*fiber,4.)+.52*stroke(front-39.+22.*fiber,6.);
       float titleMask=(1.-smoothstep(480.,685.,p.y))*(1.-smoothstep(705.,940.,p.x));
       float labelMask=smoothstep(1370.,1570.,p.x)*smoothstep(778.,905.,p.y);
       float opacity=(1.-smoothstep(.015,.24,path))*(1.-.48*titleMask-.78*labelMask);
       inkWash=sat(.28*glaze+.61*pigment+.18*rim+.08*grain*glaze)
                *opacity*smoothstep(0.,.11,phase);
       lit=max(lit,inkWash);
     }
   }
   lamp=vec3(1.,.27,.045)*waste+vec3(1.,.035,.57)*fire+vec3(1.,.008,.07)*red+
       vec3(1.,.08,.68)*night+vec3(.65,.9,.24)*life;
 }
 vec3 sky(vec2 p){
   float h=sat(p.y/754.);
   float v=fb(vec2(p.x*.0033+clock*.044,p.y*.0044));
   float clouds=(v-.5)*.39+(fb(p*.014)-.5)*.073;
   vec3 overcast=mix(vec3(.76,.775,.79),vec3(.57,.595,.612),h)+clouds;
   overcast+=.135*exp(-abs(p.y-710.)*.013);
   vec3 pop=mix(vec3(1.,.999,1.),vec3(.48,.922,1.),h*h);
   overcast+=.052*exp(-abs(p.y-737.)*.022)*(.38+v);
   vec3 dusk=mix(vec3(.054,.028,.02),vec3(.55,.235,.116),h*h*h)+.11*v;
   dusk*=1.-.37*sat(p.x/950.);
   dusk+=vec3(.069,.024,.012)*clouds+vec3(.16,.026,.0)*exp(-abs(p.y-745.)*.014);
   vec3 c=overcast*waste+pop*fire+dusk*red+vec3(.006,.007,.055)*night+
     (vec3(1.,.999,.993)+clouds*.05)*life;
   return mix(white,c,lit);
 }
 vec3 concrete(vec2 uv,float dx,float z,bool side,float light){
   vec2 q=uv*vec2(1.,.52);
   float broad=fb(q*.76);
   float streak=fb(q*vec2(9.,.42));
   float pits=N(uv*38.);
   float fine=N(uv*97.);
   float pore=fb(uv*6.);
   float f=.46+.49*(broad-.5)+.41*(pore-.5)+.13*(pits-.5)+.11*(fine-.5);
   f+=side?.29*(streak-.5):-.095;
   float joint=cells(uv.x,2.7,dx*1.32);
   float crossJoint=cells(uv.y,2.4,dx*1.1);
   float seams=max(joint,crossJoint);
   vec2 stud=abs(mod(uv+vec2(.18,.22),vec2(1.35,1.2))-vec2(.675,.6));
   float bolt=1.-smoothstep(.013,.017+dx,length(stud));
   float erode=max(0.,.4-N(uv*8.))*2.;
   float fracture=abs(fract((uv.x+.22*(streak-.5)+.38*(broad-.5)+.028*pore)/1.61+.5)-.5)*1.61;
   float crack=stroke(fracture,.015+.029*erode)*smoothstep(.30,.51,broad);
   float breaks=stroke(abs(fract((uv.y+.21*pore)/2.4+.46)-.5)*2.4,dx*1.65)*smoothstep(.49,.65,streak);
   float soot=smoothstep(.61,.8,streak)*(.43+.35*pits);
   float voids=smoothstep(.735,.88,pore)*(.6+.4*fine);
   float detail=1.-smoothstep(26.,130.,z);
   f-=(.16*crack+.19*seams+.28*bolt+.23*voids+.31*soot+.11*breaks)*detail;
   float runs=fb(uv*vec2(5.7,.26));
   vec3 real=vec3(.95,.952,.964)*f*(side?.94:.435)+vec3(.014,.019,.029);
   real-=smoothstep(.5,.76,runs)*.14;
   real+=vec3(.11,.065,.003)*smoothstep(.52,.76,runs)*smoothstep(.47,.8,pore);
   real+=vec3(.25,.20,.12)*max(0.,broad-.52);
   real+=vec3(1.,.29,.05)*light*(side?.12:.27)*(.32+pits);
   float graphite=max(.52*seams,max(.97*crack,.84*breaks));
   graphite=max(graphite,.68*stroke(fracture-.04,.018)*smoothstep(.39,.61,runs));
   graphite=max(graphite,.78*stroke(streak-.695,.016)*smoothstep(.32,.66,runs));
   graphite=max(graphite,max(.86*bolt,.75*smoothstep(.81,.88,streak)));
   graphite=max(graphite,.65*smoothstep(.794,.86,pore));
   // Rootlets follow damp joints and split into finer hanging runners.
   if(side){
     float row=mod(uv.y,2.4);
     float wetness=fb(uv*vec2(2.4,.36));
     float drape=smoothstep(.49,.73,wetness)*smoothstep(.21,1.,row);
     float vine=abs(fract(uv.x*2.13+.076*(streak-.5)+.013*pore+.025*sin(uv.y*7.)+.23*N(vec2(floor(uv.y/2.4),1.)))-.5);
     float stem=stroke(vine,.014+dx*1.5)*drape;
     // Secondary tendrils fork away from the damp seam. Narrow alternating
     // leaflets pick up light on one edge and leave paper between branches.
     float v=fract(uv.x*2.13+.076*(streak-.5)+.013*pore+.025*sin(uv.y*7.)+.23*N(vec2(floor(uv.y/2.4),1.)))-.5;
     float fork=fract(row*1.72+.17*wetness);
     float arm=abs(v)-.13*fork*(1.-.42*fork);
     float runners=stroke(arm,.012+dx*.44)*drape*smoothstep(.26,.52,pore);
     vec2 leaflet=vec2(arm-.044,fract(uv.y*6.2+.35*sign(v))-.5);
     float leafDist=length(vec2(leaflet.x*19.,(leaflet.y-3.6*leaflet.x)*3.9));
     float clusters=drape*smoothstep(.48,.63,pore);
     float rim=stroke(leafDist-1.,.32)*clusters;
     float leaves=(1.-smoothstep(.72,1.14,leafDist))*clusters;
     stem=max(stem,runners);
     real=mix(real,vec3(.15,.145,.079)+vec3(.26,.19,.087)*fine,leaves);
     real+=vec3(.36,.31,.16)*rim*smoothstep(.32,.81,pits);
     graphite=max(graphite,max(rim,.62*runners));
     float moss=smoothstep(.55,.77,pore+.17*streak)*drape;
     float rust=smoothstep(.47,.68,wetness)*smoothstep(.39,.69,pits);
     real=mix(real,vec3(.116,.115,.094)+vec3(.16,.13,.04)*rust,sat(.84*stem+.88*moss));
     real+=vec3(.23,.17,.046)*moss*smoothstep(.59,.79,fine);
     real-=.095*rust+.115*smoothstep(.8,.96,pits);
     graphite=max(graphite,max(.91*stem,.69*stroke(moss-.56,.105)*smoothstep(.53,.71,drape)));
     graphite=max(graphite,.63*stroke(pore-.72,.024)*rust);
   }
   vec3 outline=vec3(1.-graphite*detail);
   return mix(outline,real,lit);
 }
 vec3 beam(vec2 p,vec3 skyColor){
   float x=p.x-480., y=718.-p.y;
   const float top=1.53, edge=.472, bottom=.155;
   // Stop both planes at the same depth. The far rim is vertical on
   // the side and horizontal underneath, clear of the power lines.
   const float farInv=58.;
   float rim=min(x-farInv,y-edge*farInv);
   float outer=min(rim,min((top*x-y)*.548,y-bottom*x));
   if(outer< -2.)return skyColor;
   bool side=y>edge*x;
   // The underside and front share the same depth at their common edge.
   float inv=side?x:y/edge;
   float z=10240./max(inv,1.);
   // Anchor each material to the beam throughout its color transition.
   vec2 uv=vec2(z,side?16.*(y/inv-edge):16.*(x/inv-1.));
   float dx=clamp(z/640.,.012,.11);
   float dist=abs(p.x-cut), corner=abs(y-edge*x);
   float light=exp(-dist*.022);
   vec3 slab=vec3(1.);
   if(waste>.001)slab=concrete(uv,dx,z,side,light);
   if(waste>.001){
     float fog=smoothstep(19.,126.,z)*lit;
     slab=mix(slab,skyColor,fog*.99);
     float pen=max(stroke(outer,1.5),stroke(corner,1.16));
     slab=mix(slab,ink,pen*(1.-lit)*.94);
     slab=mix(slab,white,(1.-lit)*stroke(dist,8.));
     slab=mix(slab,ink,(1.-lit)*stroke(dist-7.,1.3));
   }
   vec3 pop=side?mix(vec3(.9,1.,1.),vec3(.62,.938,1.),sat(x/1170.)):
                 mix(vec3(.294,.265,.71),vec3(.34,.34,.77),sat(y/450.));
   pop=mix(pop,vec3(.008,.114,.56),stroke(outer,1.6));
   vec3 rust=side?vec3(.084,.033,.031):vec3(.119,.003,.014);
   rust+=vec3(.22,.008,.008)*exp(-abs(y-bottom*x)*.012);
   rust+=vec3(.065,.0,.0)*exp(-dist*.008);
   float gridX=cells(uv.x+4.*5.6,2.4,dx*1.08);
   float gridY=cells(uv.y,side?5.2:3.3,dx*1.05);
   float gridFade=smoothstep(64.,210.,inv);
   float lines=max(max(gridX,gridY)*.73*gridFade,stroke(min(corner,outer),1.25));
   vec3 wire=mix(vec3(.007,.008,.055),mix(vec3(.08,1.,.985),vec3(.87,.66,1.),gridX),lines);
   wire+=vec3(.07,.72,.82)*gridX*gridY*gridFade;
   wire+=vec3(.0,.16,.26)*exp(-corner*.09);
   if(night>.001){
     float scan=fract((p.x-490.)/1470.-clock*.24);
     float pulse=exp(-min(scan,1.-scan)*31.);
     wire+=vec3(.26,.63,.74)*pulse*(lines+.16*exp(-corner*.038));
   }
   vec2 rustUV=uv+vec2(3.*5.6,0.);
   rust+=vec3(.047,.017,.011)*(fb(rustUV*2.)-.38);
   rust-=vec3(.019)*cells(rustUV.x,2.7,dx);
   vec3 leaf=vec3(1.,.999,1.)-.004*fb((uv+vec2(5.*5.6,0.))*.9);
   float e=min(abs(outer),corner);
   leaf-=vec3(.006,.009,.0)*exp(-corner*.065);
   leaf-=vec3(.006,.004,.0)*exp(-e*.025);
   vec3 b=slab*waste+pop*fire+rust*red+wire*night+leaf*life;
   float distant=smoothstep(farInv,farInv+120.,inv);
   float contrast=mix(.43,1.,distant);
   return mix(skyColor,b,contrast*smoothstep(-1.3,.35,outer));
 }
 vec3 water(vec2 p){
   float d=p.y-746., h=max(1.,d);
   float z=1110./(h+2.);
   vec2 pos=vec2((p.x-840.)*z/1090.,z);
   float scale=smoothstep(.0,100.,d);
   float wave=N(pos*vec2(2.5,12.)+vec2(clock*.16,clock*.3));
   float q=N(vec2(p.x*.037,p.y*.62)+clock*.13);
   float wind=fb(vec2(p.x*.004,p.y*.09+clock*.046));
   float swell=sin(2.8*d+4.*wind+1.4*wave-clock*.82);
   float glint=smoothstep(.76,1.,swell)*smoothstep(.48,.73,wind);
   float jitter=(wave+q-1.)*(4.+scale*26.);
   float dist=abs(p.x+jitter-cut);
   float tidal=fb(pos*vec2(.52,1.7))+N(pos*vec2(6.,19.))*.065;
   if(waste>0.){
     jitter=mix(jitter,(wave+q-1.)*(4.+scale*17.),waste);
     dist=abs(p.x+jitter-cut);
     float bankField=fb(pos*vec2(.48,1.17))+.098*N(pos*vec2(8.,23.));
     bankField+=scale*(.094-p.x*.000096)-.11*exp(-abs(p.x-850.)*.009);
     tidal=mix(tidal,mix(.42,bankField,smoothstep(0.,31.,d)),waste);
   }
   float edge=stroke(tidal-.632,mix(.021,.031,waste));
   float exposed=smoothstep(.617,.654,tidal);
   float faint=smoothstep(0.,22.,d);
   float ripples=abs(wave-.5)*.16+q*.068;
   float rip=stroke(wave-.35,.041)*smoothstep(.52,.68,tidal);
   float rings=0.;
   for(int j=0;j<3;j++){
     float count=floor(steps*2.)-float(j);
     float age=(steps*2.-count)/3.;
     float foot=849.+(1.-2.*mod(count,2.))*4.;
     float ring=length(vec2((p.x-foot)*.115,d-76.-age*15.))-age*12.;
     ring=mix(ring,length(vec2((p.x-foot)*.109,d-79.-age*12.))+.38*(wind-.5)-age*12.,waste);
     rings+=stroke(ring,.64)*(1.-age);
   }
   float pool=length(vec2((p.x-849.)*.108,d-80.));
   float crease=sin(pool*2.47-clock*1.7+wind*2.8+q*.52+.43*sin(pool*.83));
   crease=pow(max(0.,crease),3.)-.21*max(0.,-crease);
   float wake=exp(-pool*.058)*smoothstep(1.,6.,pool)*(1.-exposed)*smoothstep(.23,.64,wind+.15*wave);
   float stones=fb(pos*vec2(9.,17.));
   float rubble=stroke(stones-.56,.041)*smoothstep(.626,.718,tidal);
   vec3 line=vec3(1.-(.79*edge+.43*rubble+.37*q*rip+.23*glint)*faint-.32*rings);
   line-=.67*stroke(abs(p.x+jitter*.24-cut)-6.,1.5);
   line-=.34*stroke(crease-.8,.17)*wake;
   float reflected=fb(vec2(p.x*.004,.84+.15*wave+.05*q));
   vec3 sea=vec3(.48,.49,.503)+.42*(reflected-.5)+.105*(wind-.5)+.033*swell-.213*scale;
   float first=smoothstep(.2,.47,path)*(1.-smoothstep(.55,.93,path));
   sea+=.106*glint+(.112+.184*first)*crease*wake;
   sea+=first*(.13*reflected+.21*pow(max(0.,sin(p.x*.023+wind)),6.));
   vec3 bank=vec3(.065,.058,.054)+.162*stones+.067*N(pos*33.)+.044*rubble;
   // Broken shorelines with a wet lip, sediment and short wind streaks.
   float facet=fb(pos*vec2(17.,27.));
   float chips=stroke(stones+.19*facet-.616,.034)*smoothstep(.62,.74,tidal);
   float shore=stroke(tidal+.022*facet-.613,.014)*smoothstep(.36,.7,q);
   float threads=stroke(swell-.62,.084)*smoothstep(.42,.69,wind)*(1.-exposed);
   line-=faint*(.31*chips+.46*shore+.26*threads);
   bank+=.073*chips+.071*(facet-.5);
   sea=mix(sea,bank,exposed)+edge*.074+faint*(.085*shore+.064*threads);
   sea=mix(vec3(.62,.63,.65),sea,smoothstep(.0,52.,d));
   sea+=lamp*(exp(-dist*.025)*.51+stroke(dist,3.+q*9.)*.92)*(1.-exposed*.79);
   vec3 pop=vec3(.74,.968,.999)-.095*scale;
   float shock=N(pos*vec2(.8,3.));
   pop=mix(pop,vec3(1.,.144,.594),smoothstep(.79,.82,shock)*faint);
   vec3 flood=vec3(.883,.001,.109)-vec3(.073,.0,.0)*scale+vec3(.065,.0,.0)*exp(-dist*.03);
   flood+=vec3(.10,.023,.023)*(q+wave-.95)*faint;
   flood+=vec3(.54,.16,.105)*exp(-dist*.049)*(.21+wave*q);
   flood-=vec3(.19,.0,.012)*smoothstep(.62,.81,tidal)*faint;
   vec3 digit=vec3(.008,.007,.059)+vec3(.55,.47,.9)*smoothstep(.88,.95,wave)*faint;
   digit+=vec3(1.,.0,.55)*stroke(abs(p.x-cut+jitter*.21),1.4);
   digit+=vec3(.41,.012,.36)*exp(-dist*.061)*wave;
   digit+=vec3(.02,.34,.48)*stroke(tidal-.66,.012)*faint;
   pop+=vec3(.19,.09,.02)*edge*faint;
   vec3 spring=vec3(1.,.996,.998)-vec3(.12,.19,.06)*edge*.073*faint;
   vec3 c=sea*waste+pop*fire+flood*red+digit*night+spring*life;

   c+=rings*(.36-.29*life-.22*waste);
   return mix(line,c,lit);
 }
 void main(){
   vec2 p=vec2(gl_FragCoord.x/res.x,1.-gl_FragCoord.y/res.y)*view.zw+view.xy;
   palette(p);
   vec3 c;
   if(p.y<746.){
     c=beam(p-vec2(0.,beamLift),sky(p));
     float x=abs(p.x-cut);
     float halo=(1.+hover)*(.24*waste+red*.55+night*.19);
     halo*=1.+(.27*waste+.32*red+.39*night)*sin(clock*2.1-p.y*.004);
     float gleam=abs(p.y-900.*fract(clock*.24)+70.);
     halo+=(.22*waste+.39*red+.29*night)*exp(-gleam*.013);
     float end=718.-.155*(cut-480.)+beamLift;
     float attenuation=1.-waste*.75*smoothstep(end,end+60.,p.y);
     c+=lamp*(exp(-x*.054)*halo+hover*exp(-x*.02)*.17)*lit;
     float w=1.85+fire*.82+hover*1.5;
     vec3 hot=mix(lamp+vec3(.5,.25,.12)*waste,vec3(.57,.43,.55),life);
     c=mix(c,hot,stroke(x,w)*lit*attenuation*(1.-life*.51));
     c+=vec3(.9,.2,.035)*waste*lit*exp(-abs(p.y-745.)*.14-x*.018);
     c-=stroke(x-6.,1.)*(1.-lit)*.77;
   }else c=water(p);
   c=mix(c,ink,stroke(p.y-746.,.94)*(1.-lit)*.85);
   c+=lit*lamp*stroke(p.y-746.,1.25)*(1.-waste-life)*.68;
   if(inkWash>0.)c=mix(c,vec3(dot(c,vec3(.299,.587,.114))),smoothstep(0.,.12,inkWash)*(1.-smoothstep(0.,.20,path)));
   color=vec4(c,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 // A seeded random lattice, not a sampled photograph or frame.
 const values=new Uint8Array(512*512)
 let seed=47813
 for(let i=0;i<values.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;values[i]=seed>>>24}
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,512,512,0,gl.RED,gl.UNSIGNED_BYTE,values)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 const loc=key=>gl.getUniformLocation(program,key)
 const u=['path','clock','cut','hover','steps'].map(loc),res=loc('res')
 const view=loc('view'),lift=loc('beamLift')
 return (d,t,x,h,steps=d,beamOffset=0,left=0,top=0,width=1672,height=941)=>{
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.uniform1f(lift,beamOffset)
   gl.uniform4f(view,left,top,width,height)
   gl.uniform2f(res,canvas.width,canvas.height)
   ;[d,t,x,h,steps].forEach((v,i)=>gl.uniform1f(u[i],v))
   gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
