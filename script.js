const $ = selector => document.querySelector(selector)
const header = $('header')
const burger = $('.burger')
const intro = $('.intro')
const media = window.matchMedia('(prefers-reduced-motion: reduce)')
const motion = $('.motion')
const scene = $('.scene')
const canvas = $('canvas')
const ctx = canvas.getContext('2d')
const links = [...document.querySelectorAll('.bar nav a, .contact-link')]
const stages = links.map(a => document.querySelector(a.hash))
let paused = media.matches
let visible = true
let origin=.68, vertical=.5
let width = 0, height = 0, frame = 0, last = 0, t = 0
let mx = 0, my = 0, tx = 0, ty = 0

function menu(open) {
  header.classList.toggle('open',open)
  burger.setAttribute('aria-expanded',String(open))
  burger.setAttribute('aria-label',open ? 'Закрыть меню' : 'Открыть меню')
}
burger.addEventListener('click',()=>menu(!header.classList.contains('open')))
document.addEventListener('click',e=>{
  if(!e.target.closest('.burger')) menu(false)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && header.classList.contains('open')) {
    menu(false)
    burger.focus()
  }
})
header.addEventListener('focusout',e=>{ if(e.relatedTarget && !header.contains(e.relatedTarget)) menu(false) })
function position(){
  header.classList.toggle('solid',scrollY>32)
  const index=stages.findLastIndex(section=>section.getBoundingClientRect().top<innerHeight*.42)
  links.forEach((a,i)=>{
    if(i===index)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
}
addEventListener('scroll',position,{passive:true})
position()
const dust=Array.from({length:125},()=>({
  x:Math.random(),y:Math.random(),v:.005+Math.random()*.017,r:.3+Math.random()*1.15,w:Math.random()*6.28
}))
function size(){
  ;[origin,vertical]=getComputedStyle(scene.firstElementChild).objectPosition.split(" ").map(v=>parseFloat(v)/100)
  width=scene.clientWidth
  height=scene.clientHeight
  const ratio=Math.min(1.5,devicePixelRatio,1500/width)
  canvas.width=Math.round(width*ratio)
  canvas.height=Math.round(height*ratio)
  ctx?.setTransform(ratio,0,0,ratio,0,0)
}
size()
addEventListener('resize',()=>{
  size()
  position()
  if(innerWidth>760) menu(false)
})
intro.addEventListener('pointermove',e=>{
  if(paused||e.pointerType==='touch')return
  tx=e.clientX/innerWidth-.5
  ty=e.clientY/innerHeight-.5
})
intro.addEventListener('pointerleave',()=>{tx=0;ty=0})
function draw(now){
  frame=requestAnimationFrame(draw)
  if(now-last<40)return
  t+=Math.min(now-last,100)/1000
  last=now
  mx+=(tx-mx)*.075
  my+=(ty-my)*.075
  ctx.clearRect(0,0,width,height)
  const cover=Math.max(width/1858,height/846)
  const x=1360*cover-(1858*cover-width)*origin
  const y=605*cover-(846*cover-height)*vertical
  const intensity=.1+.05*Math.sin(t*.85)
  const glow=ctx.createRadialGradient(x+mx*145,y-50*cover+my*76,0,x,y,370*cover)
  glow.addColorStop(0,'rgba(153,70,255,'+intensity+')')
  glow.addColorStop(1,'rgba(147,64,255,0)')
  ctx.fillStyle=glow
  ctx.fillRect(x-390*cover,y-390*cover,780*cover,780*cover)
  for(const p of dust){
    const k=(p.y+t*p.v)%1
    const dx=x+(p.x-.5)*1200*cover+Math.sin(p.w+t*.37)*12+mx*36*p.r
    const dy=y-k*540*cover+my*30
    if(dx<0||dx>width)continue
    ctx.globalAlpha=Math.sin(k*Math.PI)*(.38+.28*Math.cos(p.w+t*1.6))
    ctx.fillStyle='#f3dcff'
    ctx.beginPath()
    ctx.arc(dx,dy,p.r,0,Math.PI*2)
    ctx.fill()
  }
  for(let n=0;n<49;n++){
    const wave=(n*.618+t*.037)%1
    const dx=x+Math.sin(n*12.48)*241*cover+16*Math.sin(t+n)
    const dy=y+(22+wave*116)*cover
    ctx.globalAlpha=.24*Math.pow(Math.cos(n-t*.63),6)*Math.sin(wave*Math.PI)
    ctx.fillStyle='#ca94ff'
    ctx.fillRect(dx,dy,cover*(7+wave*36),.5+wave)
  }
  ctx.globalAlpha=1
}
function play(){
  cancelAnimationFrame(frame)
  if(!paused&&visible&&!document.hidden&&ctx){last=performance.now();frame=requestAnimationFrame(draw)}
}
const observer=new IntersectionObserver(entries=>{
  visible=entries[0].isIntersecting
  play()
})
observer.observe(intro)
document.addEventListener('visibilitychange',play)
function animate(el,keyframes,duration=900,delay=0) {
  if(!paused&&el.animate)el.animate(keyframes,{duration,delay,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})
}
function setMotion(stop){
  paused=stop
  document.documentElement.classList.toggle('still',paused)
  if(paused) {
    document.getAnimations().forEach(a=>a.cancel())
    ctx?.clearRect(0,0,width,height)
  }
  motion.setAttribute('aria-label',paused?'Включить анимацию':'Приостановить анимацию')
  motion.querySelector('use').setAttribute('href',paused?'#play':'#pause')
  play()
}
motion.hidden=false
motion.onclick=()=>setMotion(!paused)
media.addEventListener('change',()=>setMotion(media.matches))
setMotion(paused)
animate(scene,[{opacity:.3,clipPath:'inset(0 0 8% 0)'},{opacity:1,clipPath:'inset(0 0 0% 0)'}],1500)
;[...$('.lead').children].forEach((el,i)=>animate(el,[{transform:'translateY(28px)',opacity:.08},{transform:'none',opacity:1}],940,i*105))
const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue
    reveal.unobserve(entry.target)
    animate(entry.target,[{transform:'translateY(36px)',opacity:.22},{transform:'none',opacity:1}],950)
  }
},{threshold:.12})
document.querySelectorAll('.project-text,.gallery,.about>*,#contact>.wrap').forEach(el=>reveal.observe(el))

const slides=[...document.querySelectorAll('.switches button')]
const shot=$('.frame img')
const dialog=$('dialog')
function selectSlide(btn){
  if(btn.getAttribute('aria-pressed')==='true')return
  slides.forEach(el=>el.setAttribute('aria-pressed',String(el===btn)))
  shot.src='src/'+btn.dataset.image+'.png'
  shot.alt=btn.dataset.alt
  animate(shot,[{clipPath:'inset(0 0 0 45%)',opacity:.42},{clipPath:'inset(0 0 0 0)',opacity:1}],540)
}
slides.forEach((b,i)=>{
  b.onclick=()=>selectSlide(b)
  b.onkeydown=e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return
    e.preventDefault()
    const next=slides[(i+(e.key==='ArrowRight'?1:slides.length-1))%slides.length]
    next.focus()
    selectSlide(next)
  }
})
$('.frame').onclick=()=>{
  const big=dialog.querySelector('img')
  big.src=shot.src
  big.alt=shot.alt
  dialog.showModal()
}
dialog.querySelector('button').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
const copier=$('.copy')
const email=$('.mail a')
const label=$('.mail [role=status]')
let clearLabel
copier.hidden=false
copier.onclick=async()=>{
  try{
    await navigator.clipboard.writeText(email.textContent)
    label.textContent='Адрес скопирован'
  }catch{
    const range=document.createRange()
    range.selectNodeContents(email)
    const selection=getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    label.textContent='Скопируйте выделенный адрес'
  }
  clearTimeout(clearLabel)
  clearLabel=setTimeout(()=>{label.textContent=''},2500)
}
