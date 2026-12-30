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
  dialog.querySelector('p').textContent=button.closest('.opener')?.querySelector('figcaption')?.textContent||source.alt
  dialog.showModal()
 }
 dialog.onclick=()=>dialog.close()
 dialog.onclose=()=>trigger?.focus({preventScroll:true})
 for(const button of $$('figure button')){
  button.onclick=()=>show(button.querySelector('img'),button)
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

if($('.sections')){
 const links=$$('.sections a')
 const headings=links.map(a=>document.getElementById(a.hash.slice(1)))
 function markSection(){
  const current=headings.findLastIndex(h=>h.getBoundingClientRect().top<innerHeight*.32)
  links.forEach((a,i)=>a.classList.toggle('active',i===current))
 }
 document.addEventListener('scroll',markSection,{passive:true})
 markSection()
}
