const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const body=document.body
function menu(show){
 body.classList.toggle('opened',show)
 $('.menu').setAttribute('aria-expanded',String(show))
 $('.menu').setAttribute('aria-label',show?'收起导航':'打开导航')
 $('.menu').textContent=show?'收起':'菜单'
}
$('.menu').onclick=()=>menu(!body.classList.contains('opened'))
document.addEventListener('click',e=>{
 if(body.classList.contains('opened')&&!e.target.closest('.menu'))menu(false)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&body.classList.contains('opened')){
  menu(false)
  $('.menu').focus()
 }
})

const dialog=$('dialog')
if(dialog){
 let trigger
 function show(source,button){
  trigger=button
  const img=dialog.querySelector('img')
  img.width=Number(source.getAttribute('width'))
  img.height=Number(source.getAttribute('height'))
  img.src=source.getAttribute('src')
  img.alt=source.alt
  dialog.querySelector('p').textContent=source.alt
  dialog.showModal()
 }
 dialog.onclick=()=>dialog.close()
 dialog.onclose=()=>trigger?.focus({preventScroll:true})
 for(const button of $$('figure button')){
  button.onclick=()=>show(button.querySelector('img'),button)
 }
 if($('.gallery'))$('.gallery').onclick=()=>show($('.scene'),$('.gallery'))
}

if($('.sound')){
 const sound=$('.sound')
 let ctx
 function water(){
  const c=new AudioContext()
  const b=c.createBuffer(2,c.sampleRate*9,c.sampleRate)
  for(let i=0;i<2;i++){
   const a=b.getChannelData(i)
   for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
  }
  const noise=c.createBufferSource()
  noise.buffer=b
  noise.loop=true
  for(const [hz,depth,speed] of [[410,.07,.119],[980,.028,.21],[3200,.007,.38]]){
   const f=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),d=c.createGain()
   f.type='bandpass'
   f.frequency.value=hz
   f.Q.value=.72
   g.gain.value=depth*1.6
   lfo.frequency.value=speed
   d.gain.value=depth
   lfo.connect(d).connect(g.gain)
   lfo.start()
   noise.connect(f).connect(g).connect(c.destination)
  }
  noise.start()
  return c
 }
 if(!window.AudioContext)sound.hidden=true
 sound.onclick=async()=>{
  const on=sound.getAttribute('aria-pressed')==='true'
  if(!ctx)ctx=water()
  if(on)await ctx.suspend()
  else await ctx.resume()
  sound.setAttribute('aria-pressed',String(!on))
  sound.title=on?'播放水声':'暂停水声'
  sound.textContent=on?'听水':'静音'
 }
}

if($('.prose')){
 function setSize(big){
  body.classList.toggle('large',big)
  $('.size').setAttribute('aria-pressed',String(big))
  $('.size').setAttribute('aria-label',big?'还原字号':'放大正文')
  $('.size span').textContent=big?'小':'大'
 }
 try{setSize(localStorage.getItem('year-size')==='large')}catch{}
 $('.size').onclick=()=>{
  setSize(!body.classList.contains('large'))
  try{localStorage.setItem('year-size',body.classList.contains('large')?'large':'normal')}catch{}
 }
 function jump(){
  const link=document.getElementById(location.hash.slice(1))
  if(!link)return
  const section=link.closest('details')
  if(section)section.open=true
  if(section||link.classList.contains('cite'))link.scrollIntoView({block:'center',behavior:'instant'})
 }
 window.addEventListener('hashchange',jump)
 document.fonts.ready.then(jump)
}

if($('.library')){
 const rows=$$('.library li')
 const input=$('.filters input'),select=$('.filters select')
 function filter(){
  const q=input.value.toLowerCase().trim().split(/\s+/)
  let n=0
  for(const row of rows){
   const text=(row.textContent+' '+row.dataset.keywords).toLowerCase()
   row.hidden=!text.includes(select.value)||!q.every(w=>text.includes(w))
   if(!row.hidden)n++
  }
  $('#total').textContent='共 '+n+' 篇'
  $('#empty').hidden=!!n
 }
 input.oninput=select.onchange=filter
 $('#empty button').onclick=()=>{input.value=select.value='';filter();input.focus()}
 window.addEventListener('pageshow',filter)
}
