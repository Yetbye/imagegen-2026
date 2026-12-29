const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const body=document.body
function menu(show){
 body.classList.toggle('opened',show)
 $('.menu').setAttribute('aria-expanded',show)
 $('.menu').setAttribute('aria-label',show?'收起导航':'打开导航')
}
$('.menu').onclick=()=>menu(!body.classList.contains('opened'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  menu(false)
  if(body.classList.contains('show-art'))$('.done').click()
 }
})
if($('.hero')){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function showArt(show){
  body.classList.toggle('show-art',show)
  $('.copy').inert=$('header').inert=show
  $('.done').hidden=!show
  if(show)window.scrollTo({top:0,behavior:'instant'})
  $(show?'.done':'.gallery').focus({preventScroll:true})
 }
 $('.gallery').onclick=()=>showArt(true)
 $('.done').onclick=()=>showArt(false)
 $('nav a').classList.add('current')
 for (const [x,y,t] of [[23,76,0],[23,76,1],[37,68,3.4],[37,68,4.2],[57,71,5.3]]){
  let r=document.createElement('i')
  r.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+t+'s'
  $('.ripples').append(r)
 }
 for(const [x,y,t] of [[61,34,4],[88,15,15],[76,19,9]]){
  const l=document.createElement('i')
  l.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+t+'s'
  $('.leaves').append(l)
 }
 const scene=$('.scene')
 function scroll(){
  if(!reduced.matches && scrollY<innerHeight)scene.style.transform='translateY('+Math.max(scrollY,0)*.2+'px)'
  if(scrollY>innerHeight*.6 && body.classList.contains('show-art'))showArt(false)
 }
 window.addEventListener('scroll',scroll,{passive:true})
 reduced.onchange=()=>{scene.style.transform='none'}
 let ctx
 function water(){
  const c=new AudioContext()
  const b=c.createBuffer(2,c.sampleRate*9,c.sampleRate)
  for(let i=0;i<2;i++){
   let a=b.getChannelData(i)
   for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
  }
  const noise=c.createBufferSource()
  noise.buffer=b;noise.loop=true
  for(const [hz,depth,speed] of [[410,.07,.119],[980,.028,.21],[3200,.007,.38]]){
   const f=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),d=c.createGain()
   f.type='bandpass';f.frequency.value=hz;f.Q.value=.72
   g.gain.value=depth*1.6;lfo.frequency.value=speed;d.gain.value=depth
   lfo.connect(d).connect(g.gain);lfo.start()
   noise.connect(f).connect(g).connect(c.destination)
  }
  noise.start()
  return c
 }
 const sound=$('.sound')
 if(!window.AudioContext)sound.hidden=true
 sound.onclick=async()=>{
  const on=sound.getAttribute('aria-pressed')==='true'
  if(!ctx)ctx=water()
  if(on)await ctx.suspend();else await ctx.resume()
  sound.setAttribute('aria-pressed',!on)
  sound.title=on?'播放水声':'暂停水声'
  sound.querySelector('span').textContent=on?'听水':'静音'
 }
}
if($('.prose')){
 const bar=$('.progress'),prose=$('.prose')
 const update=()=>{bar.style.width=Math.min(100,100*Math.max(0,scrollY)/Math.max(1,prose.offsetTop+prose.offsetHeight-innerHeight))+'%'}
 window.addEventListener('scroll',update,{passive:true})
 window.addEventListener('resize',update)
 function setSize(big){
  body.classList.toggle('large',big)
  $('.size').setAttribute('aria-pressed',big)
  $('.size').setAttribute('aria-label',big?'还原字号':'放大正文')
  $('.size span').textContent=big?'小':'大'
  update()
 }
 try{setSize(localStorage.getItem('year-size')==='large')}catch{}
 $('.size').onclick=()=>{
  setSize(!body.classList.contains('large'))
  try{localStorage.setItem('year-size',body.classList.contains('large')?'large':'normal')}catch{}
 }
 const dialog=$('dialog')
 $('figure button').onclick=()=>dialog.showModal()
 dialog.onclick=()=>dialog.close()
 function jump(){
  const link=document.getElementById(location.hash.slice(1))
  if(!link)return
  const section=link.closest('details')
  if(section)section.open=true
  if(section||link.classList.contains('cite'))requestAnimationFrame(()=>link.scrollIntoView({block:'center',behavior:'instant'}))
 }
 window.addEventListener('hashchange',jump)
 document.fonts.ready.then(jump)
 const dial=$('#winding')
 if(dial){
  const input=$('#winding input')
  const draw=()=>{
   const a=Number(input.value)
   dial.dataset.angle=a
   for(let j=0;j<2;j++){
    const angle=a*(j?3:1)
    $('#pin'+j).setAttribute('transform','rotate('+(-angle)+' '+(j?258:82)+' 67)')
    $('#orbit'+j).setAttribute('stroke-dasharray',Math.min(angle,360)+' 360')
   }
   const status=a&&a%120===0?'刚合拢第'+'一二三'[a/120-1]+'圈':'转过 '+(a*3)+'°'
   $('#winding output').textContent='左边转过 '+a+'°，右边'+status+'。'
   input.setAttribute('aria-valuetext',$('#winding output').textContent)
  }
  input.addEventListener('input',draw)
  draw()
 }
 for(const box of $$('.lesson')){
  const buttons=[...box.querySelectorAll('button')]
  buttons.forEach((button,i)=>button.onclick=()=>{
   buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
   box.dataset.mode=i
   box.querySelectorAll('output span').forEach((v,j)=>v.hidden=j!==i)
  })
 }
}
if($('.library')){
 const rows=$$('li')
 const input=$('input'),select=$('select')
 function filter(){
  const q=input.value.toLowerCase().trim().split(/\s+/)
  let n=0
  rows.forEach(row=>{
   const t=(row.textContent+' '+row.dataset.keywords).toLowerCase()
   row.hidden=!t.includes(select.value)||!q.every(w=>t.includes(w))
   if(!row.hidden)n++
  })
  $('#total').textContent='共 '+n+' 篇'
  $('#empty').hidden=!!n
 }
 input.oninput=select.onchange=filter
 $('#empty button').onclick=()=>{input.value=select.value='';filter();input.focus()}
 window.addEventListener('pageshow',filter)
}
