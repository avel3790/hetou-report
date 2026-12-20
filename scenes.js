(()=>{
const T=window.Ink
if(!T)return
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:760px)')
let dark=document.documentElement.classList.contains('dark'),gpu
try{const c=document.createElement('canvas'),gl=c.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});if(gl)gpu=new T.WebGLRenderer({canvas:c,context:gl,antialias:true,alpha:true})}catch{}
const camera=new T.OrthographicCamera(-10,10,7,-7,.1,140)
const tmp=document.createElement('canvas'),cpu=tmp.getContext('2d')
const color=()=>dark?['#c7d7cc','#819d92','#3c5451','#ff9770']:['#173634','#4c6e66','#eedcb3','#b33b26']
const material=(k)=>new T.ShaderMaterial({
side:T.DoubleSide,uniforms:{dye:{value:new T.Color(color()[k])}},
vertexShader:'varying vec3 pos; void main(){vec4 v=modelViewMatrix*vec4(position,1.);pos=v.xyz;gl_Position=projectionMatrix*v;}',
fragmentShader:`varying vec3 pos;uniform vec3 dye;
void main(){
vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
float light=.78+.31*max(dot(n,normalize(vec3(-.4,.8,.46))),0.);
float grain=fract(sin(dot(floor(pos.xy*91.),vec2(13.27,71.36)))*12345.);
float wash=smoothstep(31.,45.,-pos.z);
gl_FragColor=vec4(dye*light*(.95+grain*.1)+.022*wash,1.);
#include <colorspace_fragment>
}`})
const mats=[0,1,2,3].map(material)
const matrix=new T.Matrix4(),vp=new T.Matrix4()
// Orthographic z-buffer for browsers without WebGL.
function raster(scene,w,h){
tmp.width=w;tmp.height=h
let image=cpu.createImageData(w,h),buf=new Uint32Array(image.data.buffer),depth=new Float32Array(w*h).fill(Infinity)
vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
scene.traverse(m=>{
if(!m.isMesh)return
let geo=m.geometry,p=geo.attributes.position.array,idx=geo.index.array
let e=matrix.multiplyMatrices(vp,m.matrixWorld).elements,q=new Float32Array(p.length)
for(let i=0;i<p.length;i+=3){
let x=p[i],y=p[i+1],z=p[i+2]
q[i]=(1+e[0]*x+e[4]*y+e[8]*z+e[12])*w*.5
q[i+1]=(1-e[1]*x-e[5]*y-e[9]*z-e[13])*h*.5
q[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]
}
let rgb=parseInt(color()[m.userData.k].slice(1),16)
for(let j=0;j<idx.length;j+=3){
let a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3
let x=q[a],y=q[a+1],z=q[a+2],X=q[b]-x,Y=q[b+1]-y,U=q[c]-x,V=q[c+1]-y,Z=q[b+2]-z,D=q[c+2]-z
let det=X*V-Y*U;if(Math.abs(det)<.001)continue
let l=Math.max(0,Math.ceil(Math.min(x,x+X,x+U))),r=Math.min(w-1,Math.floor(Math.max(x,x+X,x+U))),t=Math.max(0,Math.ceil(Math.min(y,y+Y,y+V))),bt=Math.min(h-1,Math.floor(Math.max(y,y+Y,y+V)))
let f=.89+.11*Math.min(1,Math.abs((X*D-Z*U)*w/det))
let ink=(255<<24)|(((rgb&255)*f)<<16)|((((rgb>>8)&255)*f)<<8)|((rgb>>16)*f|0)
for(let v=t;v<=bt;v++)for(let u=l;u<=r;u++){
let i=((u-x)*V-(v-y)*U)/det,k=((v-y)*X-(u-x)*Y)/det
if(i<-.0001||k<-.0001||i+k>1.0001)continue
let d=z+Z*i+D*k,at=v*w+u
if(depth[at]>d){buf[at]=ink;depth[at]=d}
}
}
})
cpu.putImageData(image,0,0);return tmp
}
const views=[...document.querySelectorAll('.vista')].map((node,id)=>({node,id,canvas:node.querySelector('canvas'),mx:0,my:0,x:0,y:0,progress:.5,last:0,dirty:true}))
let clock=0,raf=0
const wake=()=>{if(!raf&&!document.hidden)raf=requestAnimationFrame(run)}
function run(time){
raf=0;let dt=Math.min(64,time-clock);clock=time
let animate=false
for(let v of views){
if(!v.visible||!v.scene)continue
let moving=Math.abs(v.x-v.mx)+Math.abs(v.y-v.my)>.001
const idle=!reduce.matches&&(v.wheel.length||v.boats.length)&&!mobile.matches
if(moving||idle)animate=true
if(!v.dirty&&!moving&&!idle)continue
if(time-v.last<(gpu?(moving?16:42):(moving?42:90))) {animate=true;continue}
let a=reduce.matches?1:1-Math.exp(-Math.min(time-v.last,144)/185)
v.x+=(v.mx-v.x)*a;v.y+=(v.my-v.y)*a
v.last=time;v.dirty=false
render(v,reduce.matches||mobile.matches?0:time/1000)
}
if(animate)wake()
}
function render(v,t){
let {canvas,id,scene}=v,H=id===0?13.56:9.65,W=id===0?20:18
let width=v.node.clientWidth;if(!width)return
let w=Math.min(gpu?1500:1050,Math.round(width*Math.min(2,devicePixelRatio*(gpu?1.2:1.06)))),h=Math.round(w*H/W)
if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
let ctx=canvas.getContext('2d'),pitch=.108+v.y*.031,yaw=[-.18,.12,-.09,.17,-.23][id]+v.x*.051+(v.progress-.5)*.076,zoom=1+(v.progress-.5)*[.024,.067,.028,.03,-.078][id]
let cy=[3.65,2.87,2.8,2.72,2.48][id]
camera.left=-W/2/zoom;camera.right=-camera.left;camera.top=H/2/zoom;camera.bottom=-camera.top;camera.updateProjectionMatrix()
camera.position.set(36*Math.sin(yaw),cy+36*pitch,36*Math.cos(yaw));camera.lookAt(0,cy,0);camera.updateMatrixWorld()
for(let mesh of v.boats)mesh.position.x=Math.sin(t*.21)*.31+(v.progress-.5)*1.2
for(let mesh of v.wheel){mesh.position.set(0,3.64,-1);mesh.rotation.z=t*.027}
scene.updateMatrixWorld()
ctx.clearRect(0,0,w,h)
let water=Math.floor(h*(.5+cy*zoom/H)),palette=color(),sunX=w*([.65,.3,.72,.6,.7][id]+v.x*.009)
let src
if(gpu){if(gpu.domElement.width!==w||gpu.domElement.height!==h)gpu.setSize(w,h,false);gpu.render(scene,camera);src=gpu.domElement}else src=raster(scene,w,h)
ctx.drawImage(src,0,0)
for(let y=0;y<h-water;y+=2){
let move=Math.sin(y*.42+t)*w*.006+Math.sin(y*2.3+t*.64)*w*.004
ctx.globalAlpha=.21*(1-y/(h-water))**1.4
ctx.drawImage(src,0,water-y*2.45, w,5,move,water+y,w,2)}
ctx.fillStyle=palette[0]
for(let i=0;i<90;i++){
let a=Math.sin(i*177.63)*.43+.5,b=Math.sin(i*163.2+1)*.48+.5
ctx.globalAlpha=.16*(1-b);ctx.fillRect(a*w,water+b*(h-water),(.013+.05*(i%7)/7)*w,1)}
ctx.globalAlpha=1
v.node.classList.add('ready')
}
const loader=new T.GLTFLoader()
async function load(v){
if(v.loading)return
v.loading=true
try{
let model=await loader.loadAsync(v.node.dataset.file)
v.scene=new T.Scene();v.scene.add(model.scene);v.wheel=[];v.boats=[]
model.scene.traverse(o=>{if(!o.isMesh)return
let [p,k]=o.name.split('_');o.userData.k=Number(k);o.material=mats[+k];if(p==='wheel')v.wheel.push(o);if(p==='boat')o.visible=false})
wake()
}catch{v.node.classList.add('unavailable')}
}
const stage=document.createElement('div')
stage.className='river';stage.setAttribute('aria-hidden','true')
document.body.prepend(stage)
let hills=''
for(let k=0;k<4;k++){
let path='M0 900'
for(let x=0;x<=2304;x+=2){
let p=x/119+k*5.1,y=445+k*90+(93-k*15)*Math.sin(p)+43*Math.sin(p*2.7)+14*Math.cos(9*p)+5*Math.sin(p*34)+3*Math.sin(93*p)
path+='L'+x+' '+Math.round(y)
}
hills+='<path fill="url(#mist9)" opacity="'+(.23+k*.061)+'" d="'+path+'L2304 900Z"/>'
}
stage.innerHTML='<i></i><svg class="hills" viewBox="0 0 2304 1000" preserveAspectRatio="none"><defs><linearGradient id="mist9" x2="0" y2="1"><stop stop-color="currentColor"/><stop offset="1" stop-color="var(--paper)" stop-opacity=".08"/></linearGradient></defs>'+hills+'</svg><div class="water9"></div><svg class="skiff" viewBox="0 0 160 48"><g fill="currentColor"><path d="M14 27Q69 36 146 25L132 36H31ZM45 27V16Q49 4 86 8Q104 8 111 25Z"/><path fill="var(--paper)" d="M54 16H60V24H54ZM64 16H70V24H64ZM74 16H80V24H74ZM84 16H90V24H84Z"/><path d="M98 12l18 -4v2l-18 4Z"/><circle cx="113" cy="15" r="4" fill="var(--red)"/><path opacity=".3" d="M0 40L133 38L117 41ZM32 44L154 42L85 46Z"/></g></svg>'
let sun=stage.querySelector('i'),h=stage.querySelector('.hills'),boat=stage.querySelector('.skiff'),end=document.querySelector('footer')
for(let v of views){v.host=v.node.closest('section,header');stage.append(v.node)}
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
function measure(){
const H=innerHeight,W=document.documentElement.clientWidth,small=mobile.matches,still=reduce.matches
let rects=views.map(v=>v.host.getBoundingClientRect()),out=smooth((H*.85-end.getBoundingClientRect().top)/(.55*H))
let blend=rects.map((r,i)=>i?(still?+(r.top<H*.49):smooth((H*.94-r.top)/(.78*H))):1)
let hero=1-blend[1],phase=rects.reduce((a,r,i)=>a+(i?clamp((H*.5-r.top)/r.height):clamp(-r.top/r.height)),0)
if(still)phase=blend.reduce((a,b)=>a+b,0)-1
let line=small?H*.67:H*(.866-.17*hero)
let shift=0
stage.style.opacity=1-out
for(let v of views){
let i=v.id,r=rects[i],weight=blend[i]-(blend[i+1]||0)
if(r.top<H*1.65&&r.bottom> -H*.6)load(v)
v.visible=weight>0&&out<1
v.node.style.opacity=weight
if(!v.visible)continue
let pos=still?.5:clamp((H*.55-r.top)/r.height)
if(pos!==v.progress){v.progress=pos;v.dirty=true}
let width=small?Math.min(W*1.09,H*.61):i?Math.min(W*.49,H*.82):Math.min(W*.618,H*.91)
let x=small?(W-width)/2:i?W*.225-width*.5:W*.69-width*.5
let base=line
if(small){
let target=v.host.querySelector(i?'.lead':'.cover').getBoundingClientRect()
base=target.bottom-width*.114
let strength=smooth((base-H*.26)/(H*.32))
v.node.style.opacity=weight*(.075+.925*strength)
base=Math.min(H*.98,Math.max(H*.65,base))
}
let y=base-width*(i?(.5*9.65+[0,2.87,2.8,2.72,2.48][i])/18:.5215)
v.node.style.width=width+'px'
v.node.style.transform='translate3d('+(x+(still?0:(.5-pos)*width*.08))+'px,'+y+'px,0)'
shift+=weight*base
}
line=small&&shift?shift:line
stage.style.setProperty('--level',line+'px')
stage.style.setProperty('--focus',(22+hero*54)+'%')
h.style.transform='translate3d('+(-phase*5)+'%,0,0)'
sun.style.transform='translate(-50%,-50%) translate3d('+(W*(small?.7:.22+hero*.56)+Math.sin(phase*2)*W*.086)+'px,'+(line-Math.min(W*.235,H*.34))+'px,0)'
boat.style.transform='translate(-50%,0) translate3d('+(W*(small?.5+.33*Math.sin(phase*2):.21+hero*.4+.14*Math.sin(phase*2.45)))+'px,'+(line+H*.008)+'px,0)'
wake()
}



addEventListener("resize",measure)
function theme(){dark=document.documentElement.classList.contains('dark');mats.forEach((m,i)=>m.uniforms.dye.value.set(color()[i]));views.forEach(v=>v.dirty=true);measure()}
new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
new ResizeObserver(()=>{views.forEach(v=>v.dirty=true);measure()}).observe(document.body)
addEventListener('pointermove',e=>{if(reduce.matches||mobile.matches||e.pointerType==='touch')return
for(let v of views)if(v.visible){v.mx=e.clientX/innerWidth*2-1;v.my=e.clientY/innerHeight*2-1}wake()},{passive:true})
addEventListener('scroll',measure,{passive:true})
document.addEventListener('visibilitychange',measure)
reduce.addEventListener('change',()=>{views.forEach(v=>{v.mx=v.my=0;v.dirty=true});measure()})
measure()
})()
