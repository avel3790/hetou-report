
const {arc,pie,line,area,scaleLinear,curveMonotoneX,gsap,ScrollTrigger,Lenis}=Kit
const scale=(max,w)=>scaleLinear().domain([0,max]).range([0,w])
const row=(a,b)=>'<div class="row">'+a+'<strong>'+b+'</strong></div>'
const bars=(d,max)=>d.map(([a,b,c])=>row(a,c||b+'%')+'<div class="track"><i style="width:'+scale(max,100)(b)+'%"></i></div>').join('')
function plot(d,max){
let y=scale(max,120)
if(d.length!==4)return '<div class="plots">'+d.map(([a,b,c])=>'<div><strong>'+(c||b)+'</strong><i style="height:'+y(b)+'px"></i><span>'+a+'</span></div>').join('')+'</div>'
const X=(_,i)=>45+i*110,Y=p=>151-y(p[1])
const path=line().x(X).y(Y).curve(curveMonotoneX)(d)
const fill=area().x(X).y0(151).y1(Y).curve(curveMonotoneX)(d)
return '<svg class="trend" viewBox="0 0 420 184"><defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="var(--g)" stop-opacity=".38"/><stop offset="1" stop-color="var(--g)" stop-opacity="0"/></linearGradient></defs>'+[31,71,111,151].map(v=>'<path d="M12 '+v+'h396" stroke="var(--line)"/>').join('')+'<path fill="url(#shade)" d="'+fill+'"/><path class="stroke" d="'+path+'" fill="none" stroke="var(--g)" stroke-width="3" pathLength="1"/>'+d.map((p,i)=>'<g class="dot" transform="translate('+X(p,i)+' 0)"><rect width="88" height="184" x="-44" fill="transparent"/><circle cy="'+Y(p)+'" r="6" fill="var(--g)"/><text y="'+(Y(p)-13)+'">'+p[1]+'</text><text y="176">'+p[0]+'</text></g>').join('')+'</svg>'
}
function donut(){
const a=arc().innerRadius(55).outerRadius(74).cornerRadius(3)
return donut()
}

function fig(n,t,body,note,w=''){return '<article class="'+w+'"><h3><small>0'+n+'</small>'+t+'</h3>'+body+'<aside>'+note+'</aside></article>'}
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]

const charts=[fig(1,'街区里的文化供给',bars([['非遗美食',30,'30 余种'],['非遗表演',20,'20 余项'],['官方文创店',8,'8 家'],['冀东文艺三枝花',3,'3 类']],30),notes[0]),
fig(2,'演出场次 · 场 / 日',plot([['2025 常态',600,'约 600'],['2026 暑期',2000,'2,000 余']],2000),notes[1]),
fig(3,'年度客流 · 万人次',plot([['2024',670],['2025',800,'超 800'],['2026 至11月上旬',1000,'超 1,000']],1000),notes[2]),
fig(4,'单日客流峰值 · 万人次',plot([['25 春节',10],['25 五一',12],['25 暑期',9],['26 春节',16.7]],16.7),notes[3]),
fig(5,'平台触达 · 对数刻度','<button aria-pressed="true">话题传播</button> <button aria-pressed="false">直播观看</button><div id="platform" aria-live="polite"></div>',notes[4]),
fig(6,'商户构成 · 447 家','<div class="ring"><div>83.9%</div></div>'+row('美食与老字号等','375 家 · 83.9%')+row('文创店','50 家 · 11.2%')+row('体验店','22 家 · 4.9%'),notes[5]),
fig(7,'客源与夜间指标',bars([['外地游客占比',90],['夜间客流占比',70],['夜间营收占比',65]],100),notes[6]),
fig(8,'经营指标同比增长',bars([['景区营收 · 2025',53],['春节抖音团购销售额',150],['唐山抖音住宿团购订单',150],['新客 · 2026',68]],150),notes[7])]
const ref=p=>'<div class="ref">原报告　·　第 '+p+' 页</div>'
function panel(t){return '<div class="panel">'+t+'</div>'}
chapters.forEach((c,i)=>{
let intro=panel('<h2>'+c.title+'</h2><p>'+c.summary+'</p><p class="question">'+c.question+'</p><aside>'+c.scope+'</aside>'+ref(c.page.split('–')[0]))
let graphs=charts.slice([0,2,5][i],[2,5,8][i]).map((str,k)=>str.replace('</article>',ref([['5','5'],['8','8','8–9'],['11','11–12','11–12']][i][k])+'</article>')).join('')
let findings=panel('<h3>洞察分析</h3><p>'+c.insight+'</p><h3>结论</h3><p>'+c.conclusion+'</p>'+ref(c.page))
let actions=panel('<h3>建议</h3>'+c.advice.map(x=>'<p class="advice">'+x+'</p>').join('')+ref(['6–7','10','13'][i]))
$('main').insertAdjacentHTML('beforeend','<section id="'+['a','b','c'][i]+'">'+intro+graphs+findings+actions+'</section>')
})
$('main').insertAdjacentHTML('beforeend','<section id="end">'+closing.map(t=>panel('<h2>结语</h2><p class="original">'+t+'</p>'+ref('14'))).join('')+'</section>')


let buttons=document.querySelectorAll('article button')
buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelector('#platform').innerHTML=bars(i?[['七夕直播观看',Math.log10(244),'244 万人次'],['海外直播观看',Math.log10(52.6),'52.6 万人次']]:[['抖音 · 河头老街话题播放',Math.log10(560000),'超 56 亿次'],['微博 · 玄奘相关话题阅读',4,'1 亿次']],6)})
buttons[0].click()
function connect(a,i){
let out=a.querySelector('.read')||document.createElement('output')
out.className='read';out.textContent='点选数据查看原文 ↗';a.append(out)
let pts=[...a.querySelectorAll('.row,.plots>div,.dot')]
pts.forEach((p,j)=>{
p.tabIndex=0;p.dataset.point=j;p.setAttribute('role','button')
p.onclick=()=>{pts.forEach(q=>q.classList.toggle('chosen',q===p));out.textContent=hints[i===4&&buttons[1].getAttribute('aria-pressed')==='true'?8:i][j]
if(i===5){$('.ring div').textContent=['83.9%','11.2%','4.9%'][j];all('.ring path').forEach((n,k)=>n.classList.toggle('dim',k!==j))}}
p.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();p.click()}}
})}
all('article').slice(0,8).forEach(connect)
buttons.forEach(b=>b.addEventListener('click',()=>connect(b.closest('article'),4)))
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function scrollUpdate(){let y=scrollY;$('#progress').style.width=100*y/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';all('nav div a').forEach(a=>{let r=$(a.hash).getBoundingClientRect();a.classList.toggle('active',r.top<=125&&r.bottom>125)})}
addEventListener('scroll',scrollUpdate,{passive:true});scrollUpdate()



let toggle=$('#theme')
function setTheme(day){document.body.classList.toggle('day',day);toggle.textContent=day?'☾ 夜间':'☀ 日间'}
try{setTheme(localStorage.getItem('hetou-theme')==='day')}catch{}
toggle.onclick=()=>{setTheme(!document.body.classList.contains('day'));try{localStorage.setItem('hetou-theme',document.body.classList.contains('day')?'day':'night')}catch{}}
let track=[]
all('main section,footer').forEach((sec,i)=>{
let blocks=[...sec.querySelectorAll('.panel,article,.team')]
blocks.forEach((el,j)=>{
let shot=document.createElement('div');shot.className='shot'
let hold=document.createElement('div');hold.className='hold'
let side=[1,-1,1,-1,0][i]
hold.classList.toggle('east',side<0)
let name=['传承','传播','商业化','结语','团队'][i]
let tag=document.createElement('div');tag.className='slate';tag.textContent=name+'　 /　'+String(j+1).padStart(2,'0')+'  —  '+String(blocks.length).padStart(2,'0')
el.prepend(tag);el.classList.remove('right')
hold.append(el);shot.append(hold);sec.append(shot);track.push({shot,el,i,j,side,count:blocks.length})
})
sec.querySelector('.grid')?.remove()
})
let adjusted=()=>{for(let a of track){a.shot.style.setProperty('--tall',Math.max(0,a.el.offsetHeight+120-innerHeight)+'px')}}
new ResizeObserver(adjusted).observe(document.querySelector('main'));addEventListener('resize',adjusted);adjusted()
window.route=track

gsap.registerPlugin(ScrollTrigger)
const lenis=reduce?null:new Lenis({lerp:.112,wheelMultiplier:1.05,smoothWheel:true,syncTouch:false,autoRaf:false})
if(lenis){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000))}
const steps=[$('header'),...track.map(a=>a.shot)]
const counter=$('#number')
let active=0
function step(n,hash){
const target=steps[Math.max(0,Math.min(steps.length-1,n))]
let y=target===steps[0]?0:target.getBoundingClientRect().top+scrollY-64
if(lenis)lenis.scrollTo(y,{duration:Math.min(1.85,.72+Math.abs(y-scrollY)/innerHeight*.085),easing:t=>t*t*(3-2*t)})
else window.scrollTo(0,y)
if(hash)history.replaceState(null,'',hash)
}
all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();step(Math.max(0,steps.indexOf($(a.hash).querySelector('.shot'))),a.hash)}))
$('#prev').onclick=()=>step(active-1)
$('#next').onclick=()=>step(active+1)
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(active+(e.key==='ArrowRight'?1:-1))}})
function highlight(){
let n=0
steps.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.49)n=i})
active=n;counter.textContent=String(n+1).padStart(2,'0')+' / '+steps.length
$('#prev').disabled=!n;$('#next').disabled=n===steps.length-1
}
highlight();addEventListener('scroll',highlight,{passive:true})
if(!reduce){
gsap.from('header h1, header p, .cta, .metrics',{y:24,opacity:0,duration:1,stagger:.13,ease:'power3.out',clearProps:'all'})
track.forEach(({shot,el})=>{
const targets=[...el.children].filter(n=>n.matches('h2,h3,p,.slate,.people,.question,.plots,.trend,.ring,.advice'))
const tl=gsap.timeline({scrollTrigger:{trigger:shot,start:'top 68%',end:'top 12%',scrub:.28}})
tl.fromTo(targets,{clipPath:'inset(0% 0% 100% 0%)',y:15},{clipPath:'inset(-10% -5% -10% -5%)',y:0,ease:'power2.out',duration:.65,stagger:.09})
})
}
$('.ring svg').querySelectorAll('path').forEach((path,i)=>{path.onclick=()=>all('.ring~.row')[i].click()})
document.fonts.ready.then(()=>{adjusted();ScrollTrigger.refresh();if(location.hash&&all('nav a').some(n=>n.hash===location.hash))step(steps.indexOf($(location.hash).querySelector('.shot')))})

