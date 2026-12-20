const theme=document.querySelector('#theme')
function apply(dark){
 document.documentElement.classList.toggle('dark',dark)
 theme.textContent=dark?'日间':'夜间'
 theme.setAttribute('aria-label',dark?'切换到日间':'切换到夜间')
}
try{apply(localStorage.getItem('reading-theme')==='dark')}catch{}
theme.onclick=()=>{let dark=!document.documentElement.classList.contains('dark');apply(dark);try{localStorage.setItem('reading-theme',dark?'dark':'light')}catch{}}
const links=[...document.querySelectorAll('nav div a')]
function section(){
 let visible=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.36).pop()
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)visible=links.at(-1)
 links.forEach(a=>{if(a===visible)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
addEventListener('scroll',section,{passive:true})
section()
