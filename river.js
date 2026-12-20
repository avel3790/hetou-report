(()=>{
const {T}=Kit
const canvas=document.querySelector('#street'),scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.09,125)
const R=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
const box=new T.BoxGeometry(),orb=new T.SphereGeometry(.5,14,10),batches=new Map(),mats=new Map(),obj=new T.Object3D()
function mat(c){if(typeof c!='string')return c;if(!mats.has(c))mats.set(c,c[0]=='!'?new T.MeshBasicMaterial({color:new T.Color(c.slice(1)).multiplyScalar(1.48),fog:false}):new T.MeshStandardMaterial({color:c,roughness:.72,metalness:.08}));return mats.get(c)}
function put(x,y,z,w,h,d,c,rz=0,rx=0,geo=box,ry=0){
let m=mat(c),k=Math.floor(x/18)+"-"+geo.id+'-'+m.id
if(!batches.has(k))batches.set(k,{geo,m,arr:[]})
obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix();batches.get(k).arr.push(obj.matrix.clone())}
function paint(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');fn(g);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const wood='#802e1e',dark='#361f20',gold='!#ffc36b',tile='#253645',stone='#776f68'
let paving=paint(1024,1024,g=>{g.fillStyle='#303840';g.fillRect(0,0,1024,1024);for(let j=0;j<12;j++)for(let i=-1;i<6;i++){let l=40+Math.random()*12;g.fillStyle='hsl(210,9%,'+l+'%)';g.fillRect(i*171+(j%2)*85,j*85.33,168,83)}for(let i=0;i<45000;i++){g.fillStyle=Math.random()<.5?'#ffffff13':'#00000019';g.fillRect(Math.random()*1024,Math.random()*1024,4,2)}})
paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(2,22)
let road=new T.Mesh(new T.PlaneGeometry(14,154),new T.MeshLambertMaterial({map:paving}));road.rotation.x=-Math.PI/2;road.position.z=-65;
let lattice=new T.MeshBasicMaterial({map:paint(256,256,g=>{let a=g.createLinearGradient(0,0,0,256);a.addColorStop(0,'#773424');a.addColorStop(.6,'#ffb955');a.addColorStop(1,'#ffc778');g.fillStyle=a;g.fillRect(0,0,256,256);g.fillStyle='#4d251e';for(let j=0;j<256;j+=32){g.fillRect(j,0,5,256);g.fillRect(0,j,256,4)}g.lineWidth=10;g.strokeStyle='#331e1c';g.strokeRect(3,3,250,250);g.strokeRect(22,22,212,212)})})
const glow=paint(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#ff8d39a6');a.addColorStop(.35,'#ff712338');a.addColorStop(1,'#ff5c0000');g.fillStyle=a;g.fillRect(0,0,128,128)})
const light=new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
function lantern(x,y,z,k=1){
put(x,y,z+.18*k,2.3*k,2.3*k,.001,light);put(x,y+.55*k,z,.025,.75*k,.025,dark);put(x,y,z,.62*k,.78*k,.62*k,'!#fa5429',0,0,orb)
for(let h of [-.36,-.18,0,.18,.36]){let r=k*(Math.abs(h)>.3?.31:Math.abs(h)>.1?.565:.63);put(x,y+h*k,z,r,.045*k,r,gold,0,0,orb)}
put(x,y-.54*k,z,.06,.36*k,.06,'!#ffae43');}
function plaque(s,x,y,z,w,h,rot=0){
let m=new T.MeshBasicMaterial({map:paint(768,192,g=>{g.fillStyle='#122c32';g.fillRect(0,0,768,192);g.strokeStyle='#e9af58';g.lineWidth=6;g.strokeRect(6,6,756,180);g.strokeRect(18,18,732,156);g.fillStyle='#ffdd97';g.textAlign='center';g.textBaseline='middle';g.font='bold 116px KaiTi,serif';g.fillText(s.split('').join(' '),384,101,690)})})
put(x,y,z,w,h,.12,m,0,0,box,rot)}

function roof(x,y,z,w,d){
let pts=[],idx=[],uv=[]
for(let j=0;j<=36;j++)for(let i=0;i<=16;i++){
let a=j/18-1,b=i/8-1,r=Math.abs(b),h=y+1.65*(1-r)**2+.85*a**6*(.3+.7*r)
pts.push(x+w*.5*a*(.72+.28*r),h,z+b*d*.5);uv.push(j/36,i/16)
if(i*j){let k=j*17+i;idx.push(k,k-1,k-18,k,k-18,k-17)}
if(i===0||i===16){put(x+w*.5*a,h,z+b*d*.5,w/32,.09,.13,gold,Math.atan(10.2*a**5/w));put(x+w*.5*a,h-.15,z+b*d*.5,w/32,.13,.15,wood,Math.atan(10.2*a**5/w))}
if(i===8)put(x+w*.36*a,h,z,w/46,.14,.18,'!#de9450',Math.atan(4.25*a**5/w))
}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();scene.add(new T.Mesh(g,tiles))
}
let tex=paint(512,512,g=>{g.fillStyle='#16293b';g.fillRect(0,0,512,512);for(let i=0;i<512;i+=8){g.fillStyle='#425765';g.fillRect(i,0,2,512);g.fillStyle='#0a1926';g.fillRect(0,i,512,1)}})
let tiles=new T.MeshStandardMaterial({roughness:.66,metalness:.15,map:tex,side:T.DoubleSide})
function house(x,z,w,n,name,base=.8){
put(x,base/2,z,w+.8,base,6.4,stone)
for(let j=0;j<n;j++){
let a=w-j*1.25,Y=base+j*3.48
if(z>=-4){
for(let f of [-1,1]){
for(let k=0;k<3;k++)put(x+f*(a*.5+k*.12),Y+2.49+k*.19,z+2.71,.38+k*.22,.14,.58,wood)
put(x+f*(a*.5+.28),Y+2.93,z+2.88,.125,.12,.56,gold)
}
if(j>0){
put(x,Y+.79,z+2.86,a,.078,.09,wood)
for(let k=-a/2;k<=a/2;k+=.37)put(x+k,Y+.53,z+2.86,.058,.56,.06,wood)
}
}
put(x,Y+1.6,z,a,3.3,4.6,dark)
for(let f=-1;f<=1;f+=2)put(x+f*(a/2+.015),Y+1.6,z,.04,1.95,4,lattice)
let count=Math.max(3,Math.floor(a/1.6))
for(let i=0;i<count;i++){
let X=x-a/2+a/count*(i+.5)
put(X,Y+1.53,z+2.32,a/count-.16,1.94,.06,lattice)
put(X-a/count*.5,Y+1.56,z+2.57,.15,3.2,.22,wood)
}
put(x,Y+2.88,z+2.53,a+.65,.36,.36,wood)
put(x,Y+.26,z+2.57,a+.5,.14,.16,gold)
for(let f of [-1,1]){put(x+f*a*.5,Y+1.6,z+2.6,.24,3.2,.26,wood);lantern(x+f*(a*.5-.34),Y+2.2,z+3.14,.95)}
roof(x,Y+3.15,z,a+2.55,6.8)
if(j===0&&name)plaque(name,x,Y+2.51,z+2.96,Math.min(a*.68,4.35),1.02)
}}
for(let i=-4;i<30;i++)house(i*8.7,-14-Math.sin(i*3)*3,8,1+(i+6)%3,'')
for(let i=-1;i<6;i++)for(let s of [-1,1])house(i*40+s*13.3,-2,8.6,1+(i+1)%2,'')
house(0,0,13,3,'河头老街');house(160,-4,10,5,'');house(200,-4,12,3,'河头老街')
function bridge(x,z){
for(let i=-26;i<=26;i++){
let a=i/26,X=x+a*10,Y=2.9-2.45*a*a
put(X,Y,z,.43,.59,3.3,stone,-a*.44)
for(let f of [-1,1]){put(X,Y+.35,z+f*1.63,.43,.075,.12,gold,-a*.44);put(X,Y+1.16,z+f*1.6,.43,.12,.12,wood,-a*.44)
if(i%3===0)put(X,Y+.72,z+f*1.59,.14,1.15,.16,wood)
if(i%12===0){put(X,Y+1.69,z+f*1.6,.09,1.2,.09,dark);lantern(X,Y+2.29,z+f*1.6,.68)}}
}}
bridge(-10.5,7);bridge(157,6);bridge(204,8)
// Theatre
put(40,.52,0,17,1.04,9,stone)
roof(40,8,0,20,9);roof(40,9.47,0,14,7)
put(40,8.5,0,12,.97,6,dark)
put(40,4.48,-2,16,7.2,.5,wood)
let silk=new T.MeshBasicMaterial({map:paint(1024,512,g=>{
let grad=g.createRadialGradient(512,220,50,512,220,520);grad.addColorStop(0,'#fff5bf');grad.addColorStop(1,'#ce6532');g.fillStyle=grad;g.fillRect(0,0,1024,512)
g.fillStyle='#74261a';g.textAlign='center';g.font='bold 106px KaiTi,serif';g.fillText('冀 东 三 枝 花',512,276);g.font='44px KaiTi,serif';g.fillText('评剧   ·   皮影   ·   乐亭大鼓',512,369);g.strokeStyle='#93281f';g.lineWidth=7;g.strokeRect(22,22,980,468);g.strokeRect(40,40,944,432)})})
put(40,4,-1.6,10,5,.1,silk)
for(let f of [-1,1]){
for(let j=0;j<15;j++)put(40+f*(5.3+j*.18),4.36,1+Math.sin(j*2)*.18,.25,6.7,.3,j%2?'#9d201b':'#d43720')
for(let x of [5.4,7.9]){put(40+f*x,4.44,3,.42,7,.42,wood);lantern(40+f*x,5.5,3.65,1.46)}
}
put(40,7.44,3,17,1,.64,wood);plaque('大唐百戏节',40,7.4,3.45,4.9,1.27)
// Ferris wheel
function beam(x,y,X,Y,z,c,w=.07){put((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y),w,w,c,Math.atan2(Y-y,X-x))}
for(let i=0;i<48;i++){
let a=i*Math.PI/24,b=a+Math.PI/24
for(let r of [9,9.7,3])beam(80+r*Math.cos(a),11+r*Math.sin(a),80+r*Math.cos(b),11+r*Math.sin(b),-1,r===9?'!#6cd4de':gold,.105)
let X=80+9.7*Math.cos(a),Y=11+9.7*Math.sin(a)
if(i%2===0){beam(80,11,X,Y,-1,'!#88b9c0',.045);lantern(X,Y-.42,-.85,1.3)}
}
for(let f of [-1,1])beam(80,11,80+f*5,0,0,'#e69a5b',.42)
put(80,11,.35,2.7,2.7,.6,gold,0,0,orb)
house(80,3,8,1,'千灯节')
// Market
let shops=['皮影','唐小主','棋子烧饼']
for(let i=-1;i<=1;i++)house(120+i*7,Math.abs(i)*2,6.85,2,shops[i+1])
put(120,.4,4,23,.82,8,stone)
for(let j=0;j<3;j++)for(let i=-9;i<=9;i++){
let y=5.6+j*.72+i*i*.039,z=6+j*2.5
put(120+i,y,z,1.31,.037,.04,dark,Math.atan(i*.078))
if(i%2===j%2||i%2===-(j%2))lantern(120+i,y-.61,z,1.03)
}
for(let f of [-1,1])put(120+f*9,5.2,8,.16,10,.18,wood);for(let X of [116,120,124]){put(X,1.3,6,3.4,1,1.6,wood);for(let j=-3;j<4;j++)put(X+j*.4,1.98,6,.32,.38,.4,j%2?gold:'!#cb5532',0,0,orb)}

function barge(X,Z,s){

const profile=new T.Shape()
profile.moveTo(-3.5,1.02);profile.bezierCurveTo(-2.82,.53,-1.65,.5,0,.5);profile.bezierCurveTo(1.65,.5,2.82,.53,3.5,1.02)
profile.bezierCurveTo(3.2,.21,2.54,.035,1.88,0);profile.lineTo(-1.88,0);profile.bezierCurveTo(-2.54,.035,-3.2,.21,-3.5,1.02)
let hull=new T.ExtrudeGeometry(profile,{depth:1.48,bevelEnabled:true,bevelThickness:.035,bevelSize:.025,bevelSegments:2})
let boat=new T.Mesh(hull,mat(wood));boat.scale.setScalar(s);boat.position.set(X,0,Z-.74*s);scene.add(boat)
for(let i=-24;i<24;i++){
let f=a=>.53+.52*(a/24)**4
for(let side of [-1,1])beam(X+i*3.5*s/24,f(i)*s,X+(i+1)*3.5*s/24,f(i+1)*s,Z+side*.775*s,gold,.046*s)
}
for(let i=-2;i<=2;i++)put(X+i*.52*s,.26*s,Z+.782*s,.12*s,.12*s,.04*s,gold,Math.PI/4)

for(let f of [-1,1]){
for(let j=-2;j<=2;j++)put(X+j*.8*s,1.12*s,Z+f*.68*s,.075*s,1.32*s,.075*s,dark)
put(X,1*s,Z+f*.61*s,3.15*s,.85*s,.04*s,lattice)
lantern(X+2.13*s*f,1.29*s,Z+.64*s,.62*s)
}
for(let i=-9;i<=9;i++)put(X, (2.01-.38*(i/9)**2)*s,Z+i*.12*s,4.9*s,.115*s,.17*s,tile,0,i*.075)
}
barge(3.1,12,.88);barge(33,7,.67);barge(78,13,.86);barge(129,11,.89);barge(163,12,.78);barge(192,14,.78)
for(let j=0;j<3;j++){
let verts=[],idx=[]
for(let i=0;i<=620;i++){
let x=i-201,y=9+j*4+Math.sin(i*.14+j)*3+Math.cos(i*.043)*4+Math.sin(i*.38)*.72
verts.push(x,-.3,-24-9*j,x,y,-24-9*j)
if(i){let n=i*2;idx.push(n-2,n-1,n,n,n-1,n+1)}
}
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx)
scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:[0x122733,0x32455a,0x56677a][j],side:T.DoubleSide})))
}
for(let i=0;i<96;i++){
let a=i*Math.PI/48;put(80+9.37*Math.cos(a),11+9.37*Math.sin(a),-.94,.095,.095,.095,gold,0,0,orb)
}


for(let {geo,m,arr} of batches.values()){let mesh=new T.InstancedMesh(geo,m,arr.length);arr.forEach((a,i)=>mesh.setMatrixAt(i,a));mesh.computeBoundingSphere();scene.add(mesh)}
let sun=new T.DirectionalLight(0xffe4bd,1.6);sun.position.set(4,9,5);let hemi=new T.HemisphereLight(0xffece0,0xab725a,1.1);scene.add(sun,hemi)
scene.fog=new T.FogExp2(0x102237,.018)

const {Reflector,EffectComposer,RenderPass,OutputPass,UnrealBloomPass,GLTFLoader}=Kit
const compact=matchMedia('(max-width:800px)').matches
const sky=new T.Mesh(new T.SphereGeometry(105,44,26),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{day:{value:0}},vertexShader:`
varying vec3 ray;
void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec3 ray;uniform float day;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43854.37);}
float noise(vec2 p){vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),u.x),u.y);}
void main(){
vec3 d=normalize(ray);float h=max(d.y,0.);
vec2 p=d.xy*vec2(4.,31.); float cloud=noise(p)*.57+noise(p*2.3)*.26+noise(p*6.)*.17;
vec3 night=mix(vec3(.46,.135,.062),vec3(.032,.066,.126),smoothstep(-.06,.27,h));night=mix(night,vec3(.002,.009,.029),smoothstep(.18,.58,h));
vec3 dawn=mix(vec3(1.,.77,.52),vec3(.135,.44,.71),smoothstep(-.04,.52,h));
vec3 c=mix(night,dawn,day);
c+=mix(vec3(.23,.098,.072),vec3(.56,.5,.38),day)*smoothstep(.42,.79,cloud)*exp(-h*3.);
float m=distance(d,normalize(vec3(.02,.283,-1.)));
c+=vec3(1.,.54,.23)*(.42*exp(-m*10.)+1.7*(1.-smoothstep(.052,.055,m)));
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}))
sky.renderOrder=-100;scene.add(sky)
const water=new Reflector(new T.PlaneGeometry(400,140),{textureWidth:compact?512:960,textureHeight:compact?512:540,multisample:0,clipBias:.001})
water.position.x=96;water.rotation.x=-Math.PI/2
const wm=water.material
wm.uniforms.time={value:0};wm.uniforms.day={value:0}
wm.vertexShader='varying vec2 surface;\n'+wm.vertexShader.replace('vUv =','surface=position.xy;vUv =')
wm.fragmentShader=`
uniform sampler2D tDiffuse;uniform float time,day;varying vec2 surface;varying vec4 vUv;
void main(){
vec2 st=vUv.xy/vUv.w;vec2 p=surface;
float ripple=sin(p.y*38.+sin(p.x*3.+time)+time*1.4)*.48+sin(p.y*20.+p.x*.64+sin(p.x*4.+p.y*2.-time))*.4+sin(p.y*64.+sin(p.x*6.)-time)*.22;
st.y+=.012*ripple;st.x+=.002*sin(p.x*4.+p.y*28.+time);
vec3 ref=texture2D(tDiffuse,st).rgb;
vec3 deep=mix(vec3(.004,.021,.035),vec3(.055,.246,.26),day);
vec3 col=mix(deep,ref,.37+.12*ripple)+vec3(.04,.073,.083)*pow(abs(ripple),5.);
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`
scene.add(water)
let composer,bloom
if(R.capabilities.isWebGL2 && R.extensions.has('EXT_color_buffer_float')){
composer=new EffectComposer(R);composer.addPass(new RenderPass(scene,cam))
bloom=new UnrealBloomPass(new T.Vector2(512,256),.31,.55,.72)
composer.addPass(bloom);composer.addPass(new OutputPass())
}
const ornaments=[]
new GLTFLoader().load('lantern.glb',({scene:asset})=>{
let points=[[-4.5,6.8,12],[5.4,6.8,12],[34,5.35,4.5],[46,5.35,4.5],[76,2.18,6],[85,2.18,6],[115,5,10],[125,5,10],[153,4.65,6],[161,4.7,6],[194,4.5,8],[205,4,8]]
asset.traverse(o=>{if(!o.isMesh)return
let inst=new T.InstancedMesh(o.geometry,o.material,points.length)
points.forEach(([x,y,z],i)=>{let mx=new T.Matrix4().makeScale(1.17,1.17,1.17);mx.setPosition(x,y,z);inst.setMatrixAt(i,mx)})
scene.add(inst);ornaments.push(inst)})
for(let [x,y,z] of points){
let stand=y<5
let length=stand?y+.65:1.08
let cord=new T.Mesh(new T.CylinderGeometry(stand?.044:.013,stand?.066:.013,length,8),mat(dark));cord.position.set(x,stand?length/2:y+.94,z-.13);scene.add(cord)
if(!stand){
let end=x<20?(x<0?-9:10):x<60?(x<40?32:48):x<140?(x<120?110:130):200
let pole=new T.Mesh(new T.CylinderGeometry(.077,.085,y+1.5,8),mat(wood));pole.position.set(end,(y+1.5)/2,z-.13);scene.add(pole);let base=new T.Mesh(new T.CylinderGeometry(.34,.49,.54,12),mat(stone));base.position.set(end,.24,z-.13);scene.add(base)
let arm=new T.Mesh(new T.BoxGeometry(Math.abs(end-x)+.62,.11,.14),mat(wood));arm.position.set((end+x)/2,y+1.45,z-.13);scene.add(arm)
}
}
request()
})


let idle,slow=matchMedia('(prefers-reduced-motion: reduce)').matches,raf=0,pos=scrollY,prev=0
let frames=[[0,5,29,-10,5]]
for(let a of window.route){
let k=a.j/(a.count-1||1),X=40*(a.i+1),D=[22,34,23,32,30][a.i]+Math.sin(k*4)*2-k*3
frames.push([X+[-6,7,-5,8,0][a.i]*(1-k*2),[5,8,4,7,6][a.i]+Math.sin(k*5)*1.7,D,X-a.side*D*.37,[5,9.6,4.5,7,6][a.i]])
}
function frame(now){const started=performance.now();
raf=0;let day=document.body.classList.contains('day')
pos+=(scrollY-pos)*(slow?1:1-Math.exp(-Math.min(now-prev,50)/86));prev=now
let view=frames[0].slice(),H=innerHeight
window.route.forEach(({shot,el,i,j},ix)=>{
let top=shot.getBoundingClientRect().top, h=shot.offsetHeight;if(top>H+40||top+h< -40){if(top<0)view=frames[ix+1];return}
let phase=Math.min(1,Math.max(0,(H*.98-top+pos-scrollY)/(.97*H)))
let smooth=phase**3*(10+phase*(-15+6*phase))
let q=Math.min(1,Math.max(0,(H*.66-top)/(.58*H)),Math.max(0,(top+h-H*.43)/(.53*H)))
if(i===4&&top<0)q=1;
q=q*q*(3-2*q);if(q>.21)el.classList.add('on');else if(q<.01)el.classList.remove('on');
el.style.pointerEvents=q<.08?"none":"auto"
let shift=q>0&&el.offsetHeight<H-120? -Math.max(top-64,0)+Math.max(0,H-top-h):0;el.style.opacity=slow?1:q;el.style.transform=slow?'none':'translate3d(0,'+(shift+(1-q)*(top>0?32:-32))+'px,0) scale('+(1-(1-q)*.024)+')'
if(phase>0)view=view.map((v,l)=>v+(frames[ix+1][l]-v)*smooth)
})
let [x,y,z,tx,ty]=view
if(cam.aspect<1){tx=(tx+x*2)/3;z+=11;ty-=3.1}
cam.position.set(x,y,z);cam.lookAt(tx,ty,0);sky.position.copy(cam.position);sky.material.uniforms.day.value=day?1:0
scene.fog.density=day?.012:.018;scene.fog.color.set(day?0xe9d1aa:0x11243a);hemi.intensity=day?1.63:1.1;sun.intensity=day?1.8:.78;light.opacity=day?.1:.85;lattice.color.set(day?0xaca597:0xffffff)
water.material.uniforms.day.value=day?1:0;water.material.uniforms.time.value=pos*.002+now*.00038
for(const [name,m] of mats)if(name[0]==='!')m.color.set(name.slice(1)).multiplyScalar(day?.58:1.25)
for(const o of ornaments)if(o.material.emissiveIntensity>0&&o.material.emissive.r>.8)o.material.emissiveIntensity=day?.36:1.68
if(composer){bloom.strength=day?.045:.29;composer.render()}else R.render(scene,cam)
clearTimeout(idle)
if(Math.abs(scrollY-pos)>.12)request()
else if(!slow&&!document.hidden&&!compact&&performance.now()-started<26)idle=setTimeout(request,70)}
function request(){if(!raf)raf=requestAnimationFrame(frame)}
function resize(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?65:48;cam.updateProjectionMatrix();R.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(1750000/(innerWidth*innerHeight))));R.setSize(innerWidth,innerHeight,false);if(composer){composer.setPixelRatio(R.getPixelRatio());composer.setSize(innerWidth,innerHeight)}request()}
resize();addEventListener('resize',resize);addEventListener('scroll',request,{passive:true});new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['class']});new ResizeObserver(request).observe(document.body)


})()