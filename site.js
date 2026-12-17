const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const stage=$('.stage'),wide=$('#wide'),macro=$('#macro'),scrub=$('#scrub'),play=$('#play'),tabs=$$('[role=tab]'),section=$('#experience'),total=11.04;
let time=0,view=0,loop=null,playing=false,manual=false
const line=(p)=>p.map(([x,y],j)=>(j?'L':'M')+x+' '+y).join(' ')
function svgTrack(){
 const coords=D.points.cover
 const nodes=[80,94,105,116,126,131]
 $('#trackBowl').innerHTML='<defs><filter id="mv" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="5"/></filter><path id="trj" d="M0 0"/></defs><use href="#trj" stroke-width="8" stroke="#23dfcb" fill="none" opacity=".6" filter="url(#mv)"/><use href="#trj" stroke-width="2" stroke="#69f5df" fill="none"/><g id="pts"></g>'
}
svgTrack()
function movement(n){
 const show=n>=87&&n<218&&view===0&&$('#trace').getAttribute('aria-pressed')==='true'
 $('#trackBowl').style.opacity=show?'1':'0'
 if(!show)return
 const pts=D.points.main
 let end=Math.min(n,200)
 while(end>81&&Math.hypot(pts[end][0]-pts[n][0],pts[end][1]-pts[n][1])<70)end--
 $('#trj').setAttribute('d',line(pts.slice(80,end+1)))
 $('#pts').innerHTML=[80,94,106,118,130,142,154,166,178,190].filter(i=>i<=end).map(i=>'<circle cx="'+pts[i][0]+'" cy="'+pts[i][1]+'" r="4" fill="#defff8"/>').join('')
}
$('#trace').onclick=()=>{$('#trace').setAttribute('aria-pressed',String($('#trace').getAttribute('aria-pressed')!=='true'));refresh()}

const points=D.actions.map(([t,w])=>[(t/total*330).toFixed(3),(60-54*w/80).toFixed(3)])
const path=line(points)
$('#plot').innerHTML='<defs><linearGradient id="amber" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ffc070" stop-opacity=".21"/><stop offset="1" stop-color="#ffc070" stop-opacity="0"/></linearGradient></defs><path d="M0 6 H330 M0 33H330 M0 60H330" stroke="#ffffff1f" stroke-dasharray="2 4"/><rect x="121" width="20.7" height="65" fill="#fca44712"/><path fill="url(#amber)" d="'+path+' V65 H0Z"/><path fill="none" stroke="#ffbd66" stroke-width="1.7" d="'+path+'"/><path id="cursor" stroke="#ffc070" stroke-opacity=".67" d="M0 0 V65"/><circle id="current" fill="#ffbd66" r="3.7" stroke="#ffe6bf"/>'
const clamp=(a,min,max)=>Math.max(min,Math.min(max,a))
function refresh(){
 const t=time
 let n=D.actions.findIndex(a=>a[0]>t)
 if(n<0)n=220
 movement(n)
 const big=view===2&&n>=58&&n<=107
 stage.classList.toggle('closeup',big)
 stage.classList.toggle('locate',n>=10&&n<65)
 if(big){
    const mt=Math.max(0,t-2.9347)
    if(macro.readyState>=1&&Math.abs(macro.currentTime-mt)>(playing?.045:.001))macro.currentTime=mt
    if(playing&&macro.paused&&!macro.ended)macro.play().catch(()=>{})
 }else if(!macro.paused)macro.pause()
 const f=n<1?'Start':n<12?'Pre-motion':n<36?'Approach':n<67?'Descend':n<80?'Grasp':n===80?'Check grip':n<94?'Test lift':n===94?'Lift verified':n<149?'Transport':n<200?'Lower':n<212?'Release':n<220?'Retreat':'Task complete'
 $('#step').textContent='Step '+String(n).padStart(3,'0')
 $('#phase').textContent=f
 $('output').textContent=t.toFixed(2)
 scrub.value=Math.round(t*1000)
 $('#head').style.left=t/total*100+'%'
 const current=n<67?0:n<80?1:n<95?2:n<149?3:n<220?4:5
 $$('.phaseList button').forEach((b,i)=>b.className=i<current?'done':i===current?'now':'')
 let [op,obj,rel,target]=D.chunks.filter(c=>c[0]<=t).map(c=>c[1]).join('').split('|')
 const words=[op,obj,target]
 ;['#action','#object','#target'].forEach((s,i)=>{
  $(s).textContent=words[i]||'···'
  $(s).classList.toggle('waiting',!words[i])
 })
 $('#streamstate span').textContent=t>=D.done?'Plan complete · 580 ms':'Streaming · '+Math.round(t*1000)+' ms'
 const chosen=clamp(n-1,0,219)
 $('#mm').textContent=(n?D.actions[chosen][1].toFixed(2):'—')+' mm'
 const [x,y]=points[chosen]
 $('#cursor').setAttribute('transform','translate('+x+' 0)')
 $('#current').setAttribute('cx',x);$('#current').setAttribute('cy',y)
 $('.pin div').textContent=n>=94?'Lift verified':'Grip check'
 $('.pin').style.top=(n<=80?52:n>94?28:52-(n-80)*1.7)+'%'
}
function pause(){
 if(loop)cancelAnimationFrame(loop)
 wide.pause();macro.pause()
 playing=false;play.classList.remove('ing');play.title='Play trace';play.setAttribute('aria-label',play.title)
}
function run(){
 if(playing)return
 manual=true
 haltPair()
 if(time>=total-.002){time=0;wide.currentTime=0}
 wide.playbackRate=macro.playbackRate=1
 playing=true;play.classList.add('ing');play.title='Pause';play.setAttribute('aria-label','Pause')
 wide.play().catch(()=>{if(wide.paused)pause()})
 let prev=-1
 function tick(){
   if(!playing)return
   time=wide.currentTime
   if(time-prev>=.012||time<prev||wide.ended){refresh();prev=time}
   if(wide.ended)pause()
   else loop=requestAnimationFrame(tick)
 }
 loop=requestAnimationFrame(tick)
}
function jump(t){pause();time=t;wide.currentTime=Math.min(t,11.03965);refresh()}
function mode(i,seek=true,auto=true){
 view=i
 tabs.forEach((b,k)=>{b.setAttribute('aria-selected',String(i===k));b.tabIndex=i===k?0:-1})
 section.dataset.view=i
 $('#viewer').setAttribute('aria-labelledby',tabs[i].id)
 if(seek){jump([0,0,3.19][i]);if(auto)run()}
 else refresh()
}
tabs.forEach((tab,i)=>{
 tab.onclick=()=>mode(i)
 tab.onkeydown=e=>{
 if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
 e.preventDefault()
 const j=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3
 mode(j);tabs[j].focus()
 }}
})
$$('[data-go]').forEach(btn=>btn.onclick=()=>{
 mode(+btn.dataset.go)
 if(!btn.closest('#viewer'))section.scrollIntoView()
})
$$('[data-seek]').forEach(b=>b.onclick=()=>jump(+b.dataset.seek))
play.onclick=()=>playing?pause():run()
$('#reset').onclick=()=>{jump(0);run()}
scrub.oninput=()=>jump(+scrub.value/1000)
wide.onloadedmetadata=macro.onloadedmetadata=refresh
mode(0,false)
$('.enter').addEventListener('click',()=>{
 mode(0,true,false)
 manual=true
 onArrival(stage,()=>{if(time===0&&!playing)run()})
})
const record=$('#record'),box=$('#enlarged')
$$('.source').forEach(b=>b.onclick=()=>{pause();haltPair();record.showModal()})
$('.zoom').onclick=()=>{pause();box.prepend(stage);box.showModal();jump(time)}
box.onclose=()=>{$('.pictures').prepend(stage);jump(time)}
$$('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.addEventListener('click',e=>{if(e.target===d)d.close()})
})
const header=$('header'),open=$('.openmenu')
open.onclick=()=>{header.classList.toggle('menu');open.setAttribute('aria-expanded',header.classList.contains('menu'))}
$$('nav a').forEach(b=>b.onclick=()=>{header.classList.remove('menu');open.setAttribute('aria-expanded','false')})
function scroll(){
 header.classList.toggle('solid',window.scrollY>40)
 let pages=$$('nav a'),active=pages.filter(a=>$(a.hash).getBoundingClientRect().top<window.innerHeight*.35).pop()||pages[0]
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3){
  // On tall screens both links can land at the same scroll position.
  const resultsInView=$('#results').getBoundingClientRect().top>=header.offsetHeight-3
  active=resultsInView&&location.hash==='#results'?$('nav a[href="#results"]'):pages.at(-1)
 }
 pages.forEach(b=>b.classList.toggle('on',b===active))
}
window.addEventListener('scroll',scroll,{passive:true})
window.addEventListener('hashchange',scroll)
window.addEventListener('resize',scroll)
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();haltPair()}})
scroll()
function waves(){
 let out=''
 for(let i=0;i<34;i++){
   const y=70+i*7
   out+='<path d="M -40 '+y+' C 185 '+(20+i*14)+' 239 '+(500-i*7)+' 465 '+(290+i*1.6)+' S 820 170 1000 283 S 1280 '+(320-i*9)+' 1500 '+(200+i*9)+'" stroke="url(#fade)" fill="none" stroke-width="1" stroke-dasharray=".9 4.5" stroke-linecap="round"/>'
 }
 $('.wave').innerHTML='<svg viewBox="0 0 1440 540" preserveAspectRatio="none"><defs><linearGradient id="fade"><stop stop-color="#328ae0"/><stop offset=".28" stop-color="#37aaff" stop-opacity="0"/><stop offset=".73" stop-color="#37aaff" stop-opacity="0"/><stop offset="1" stop-color="#4db5ff"/></linearGradient></defs>'+out+'</svg>'
}
waves()

const R=D.records
const milestones=[
 [0,'Request sent','Qwen starts processing the instruction.'],
 [73,'First movement','The open gripper starts centering.'],
 [360,'Action received','The first complete field is PLACE.'],
 [522,'Object identified','Qwen specifies the bowl on the cabinet.'],
 [551,'Targeted motion','First command toward the named bowl.'],
 [573,'Last preview step','The gripper is 92.4 mm from the start.'],
 [580,'Plan complete','The controller can now approach and grasp.']
]
const eventLabels=[0,72,359,521,551,572,580]
const micro=$('#microscrub'),images=D.frames.map(url=>{const img=new Image();img.src=url;return img})
const momentButtons=milestones.map(([ms,title,txt],i)=>{
 const btn=document.createElement('button')
 btn.innerHTML='<span>'+eventLabels[i]+' ms</span><div><strong>'+title+'</strong><small>'+txt+'</small></div>'
 btn.onclick=()=>{stopMicro();instant(ms)}
 $('.instantList').append(btn)
 return btn
})
$('.localTimes').innerHTML=R.times.slice(1).map(t=>'<i style="left:'+(t/.58*100)+'%"></i>').join('')
function instant(ms){
 let t=ms/1000
 let n=R.times.filter(s=>s<=t).length-1
 let k=milestones.filter(m=>m[0]<=ms).length-1
 momentButtons.forEach((el,j)=>{el.classList.toggle('seen',j<=k);el.setAttribute('aria-pressed',String(j===k))})
 if($('#motionFrame').dataset.n!=String(n)){
  $('#motionFrame').src=images[n].src;$('#motionFrame').dataset.n=n
  let [x,y]=R.coord[n]
  $('#trail').innerHTML='<path d="'+line(R.coord.slice(0,n+1))+'" fill="none" stroke="#63edce" stroke-width="3"/>'+R.coord.slice(0,n).map(([a,b])=>'<circle fill="#aff5e8" cx="'+a+'" cy="'+b+'" r="3"/>').join('')+'<circle cx="'+x+'" cy="'+y+'" r="12" fill="#2afcca22" stroke="#61ffc9" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="white"/>'
 }
 $('#tokenState').textContent=ms>=580?'Plan complete':ms>=342?'Streaming':'Awaiting first token'
 $('#tokentext').textContent=D.chunks.filter(([time])=>time<=t).map(e=>e[1]).join('').replaceAll('|','  |  ') || '···'
 $('#mTime').textContent=ms+' ms · Step '+n
 $('#disp').textContent=R.motion[n].toFixed(1)+' mm'
 $('#needle').style.left=Math.min(100,ms/5.8)+'%'
 micro.value=ms
}
let microRAF=0
function stopMicro(){cancelAnimationFrame(microRAF);microRAF=0}
function startMicro(){
 pause();haltPair();stopMicro()
 const t0=performance.now()
 function frame(){
  const ms=Math.min(580,Math.round(performance.now()-t0))
  instant(ms)
  if(ms<580)microRAF=requestAnimationFrame(frame)
 }
 frame()
}
micro.oninput=()=>{stopMicro();instant(+micro.value)}
$('#streamPlay').onclick=startMicro
instant(580)
const cases=[
 {
   title:'The gripper stalled on the rim of the black bowl. The first 80 commands match. At step 81, v5 opens the gripper while v6 lifts to test its hold.',
   marks:[[4.041,'80','Grip stalls','Both runs reach a 7.80 mm gap.'],[4.738,'94','Lift test passes','The arm rises 103.1 mm with a 4.85 mm gap.'],[11.04,'220','Task ends','Only v6 places the bowl on the plate.']],
   split:4.039,until:4.737,lead:3.20,origin:'LIBERO-Pro · Spatial task 08',
   note:'v6 checks for a rise over 50 mm and a jaw gap of 2.5–16 mm. Both conditions passed. v5 opens, retries, and runs out of steps.',
   names:['Bowl remains off the plate','Bowl on the plate'],
   labels:[
    [[0,'Open gripper'],[12,'Approach cabinet'],[36,'Descend to the bowl'],[67,'Close on rim'],[80,'Grip stalls'],[81,'Reopen jaws'],[93,'Withdraw empty'],[99,'Look again'],[133,'Retry grasp'],[206,'Lift on retry'],[220,'Time limit · bowl off plate']],
    [[0,'Open gripper'],[12,'Approach cabinet'],[36,'Descend to the bowl'],[67,'Close on rim'],[80,'Grip stalls'],[81,'Hold closed and lift'],[94,'Lift verified'],[95,'Carry bowl'],[149,'Lower onto plate'],[200,'Release bowl'],[212,'Bowl on plate']]
   ]
 },
 {
   title:'The gripper met the salad dressing bottle higher than planned. The first 46 commands match. At step 47, v5 withdraws while v6 closes at an adjusted height.',
   marks:[[2.334,'46','Descent blocked','v6 raises its planned grasp height by 32.4 mm.'],[3.736,'74','Bottle lifted','The jaw gap stays near 37 mm through the lift.'],[7.856,'156','Bottle delivered','v6 finishes in 7.85 s. v5 retries without a pickup.']],
   split:2.3327,until:3.735,lead:1.69,origin:'LIBERO-Pro · Object language 08',
   note:'The controller checks the contact height and then the jaw opening. The environment scored v6 successful. Its separate visual check of delivery was inconclusive. The v6 frame holds after its own run ends.',
   names:['Bottle stays on the table','Bottle in basket'],
   labels:[
    [[0,'Open gripper'],[9,'Approach bottle'],[25,'Descend to bottle'],[46,'Descent blocked'],[47,'Reopen jaws'],[57,'Withdraw empty'],[69,'Look again'],[100,'Retry approach'],[126,'Descend again'],[149,'Reopen jaws'],[159,'Withdraw empty'],[173,'Retry exhausted']],
    [[0,'Open gripper'],[9,'Approach bottle'],[25,'Descend to bottle'],[46,'Descent blocked'],[47,'Close 32.4 mm higher'],[58,'Lift bottle'],[74,'Grip maintained'],[75,'Carry to basket'],[116,'Lower into basket'],[119,'Release bottle'],[131,'Inspect delivery'],[156,'Bottle in basket']]
   ]
 }
]
const pairMovies=[$('#bowlPair'),$('#bottlePair')],seekPair=$('#compareSeek'),btnPair=$('#pairPlay')
let which=0,vid=pairMovies[0],pairTotal=11.0397,pairActive=false,pairRAF=0,pairSeen=false
function updatePair(t){
 const C=cases[which]
 const sec=Math.min(pairTotal,t)
 const tracks=R.pairs[which]
 $('#pTime').textContent=sec.toFixed(2)
 seekPair.value=Math.round(sec*1000)
 $('.pairBar i').style.width=(100*sec/pairTotal)+'%'
 ;['left','right'].forEach((side,i)=>{
  const a=tracks[i],n=a.steps.filter(pts=>pts<=Math.round(t*10000)).length
  const ended=sec>=a.wall/1e4-.00015
  const title=ended?C.names[i]:C.labels[i].filter(([s])=>n>=s).at(-1)[1]
  $('#'+side+'Action').textContent=title
  $('#'+side+'Step').textContent='Step '+String(n).padStart(3,'0')+'  ·  '+(n?a.mm[n-1].toFixed(2)+' mm':'Start')
  const result=$('#'+side+'Outcome')
  result.className=ended?'isFinal':''
  result.textContent=ended?((a.ok?'Success':'Failed')+' · '+(a.wall/10000).toFixed(2)+' s'):sec<C.split?'Same commands':i===1?'Check triggered':'Recovery'
 })
 const ix=sec<C.until?0:sec<C.marks[2][0]-.002?1:2
 $$('#evidence button').forEach((el,i)=>el.classList.toggle('selected',ix===i))
}
function haltPair(){
 cancelAnimationFrame(pairRAF)
 pairMovies.forEach(v=>v.pause())
 pairActive=false
 btnPair.classList.remove('ing');btnPair.setAttribute('aria-label','Play both recordings')
}
function startPair(){
 pause();haltPair();stopMicro()
 pairSeen=true
 if(vid.currentTime>=pairTotal-.005)vid.currentTime=0
 vid.playbackRate=1
 const target=vid
 pairActive=true;btnPair.classList.add('ing');btnPair.setAttribute('aria-label','Pause recordings')
 target.play().catch(()=>{if(target===vid&&target.paused)haltPair()})
 function tick(){
  if(!pairActive||target!==vid)return
  updatePair(vid.currentTime)
  if(vid.ended){updatePair(pairTotal);haltPair()}
  else pairRAF=requestAnimationFrame(tick)
 }
 pairRAF=requestAnimationFrame(tick)
}
function cuePair(t,run=false){
 haltPair();vid.currentTime=clamp(t,0,pairTotal)
 updatePair(vid.currentTime)
 if(run)startPair()
}
function setCase(i,autoplay=true){
 haltPair()
 which=i
 const C=cases[i]
 pairMovies.forEach((v,k)=>v.hidden=k!==i)
 vid=pairMovies[i]
 pairTotal=Math.max(...R.pairs[i].map(p=>p.wall))/10000
 seekPair.max=Math.round(pairTotal*1000)
 $('#pTotal').textContent=' / '+pairTotal.toFixed(2)+' s'
 $('.pairBar b').style.left=(100*C.split/pairTotal)+'%'
 $('#caseIntro').textContent=C.title
 $('#pairNote').textContent=C.origin+' · '+C.note
 $('#otherCase').firstChild.textContent=i?'Compare the bowl lift ':'Compare the bottle grasp '
 $$('.caseTabs button').forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
 const e=$('#evidence')
 e.replaceChildren()
 for(const [sec,step,headline,body] of C.marks){
  const b=document.createElement('button')
  b.innerHTML='<span>STEP '+step+'</span><strong>'+headline+'</strong><small>'+body+'</small>'
  b.onclick=()=>{pairSeen=true;cuePair(sec)}
  e.appendChild(b)
 }
 cuePair(autoplay?0:C.marks[1][0],autoplay)
}
setCase(0,false)
$('#bCase').onclick=()=>setCase(0)
$('#dCase').onclick=()=>setCase(1)
$('#otherCase').onclick=()=>{setCase(1-which,false);pairSeen=true;$('#verification').scrollIntoView();onArrival($('.splitScreen'),()=>cuePair(0,true))}
btnPair.onclick=()=>{if(pairActive)haltPair();else{if(!pairSeen)cuePair(0);startPair()}}
$('#pairReset').onclick=()=>cuePair(0,true)
$('#fork').onclick=()=>cuePair(cases[which].lead,true)
seekPair.oninput=()=>{pairSeen=true;cuePair(+seekPair.value/1000)}
function onArrival(el,fn){
 const ob=new IntersectionObserver(rows=>{if(rows.some(r=>r.intersectionRatio>=.69)){ob.disconnect();fn()}},{threshold:[.69]})
 ob.observe(el)
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 onArrival($('.microimage'),()=>{if(!playing&&!pairActive)startMicro()})
 onArrival(stage,()=>{if(!manual&&!playing&&!record.open)run()})
 onArrival($('.splitScreen'),()=>{if(!pairSeen&&!record.open)cuePair(0,true)})
}
const offscreen=new IntersectionObserver(entries=>{
 for(const item of entries)if(item.intersectionRatio<.05){
  if(item.target.id==='split'&&pairActive)haltPair()
  if(item.target.id==='viewer'&&playing)pause()
 }
},{threshold:[.05]})
offscreen.observe($('#split'));offscreen.observe($('#viewer'))

// Spatial 08. The movie clock drives both the measured state and the schematic signal flow.
const systemView=(()=>{
 const machine=$('#machine'),map=$('#map'),hub=$('#hub'),movie=$('#flowMovie')
 const start=$('#flowPlay'),slider=$('#flowSeek'),status=$('#flowCaption')
 const blue='#72caff',teal='#56e6c7',gold='#ffbd66'
 const times=[0,...D.actions.map(a=>Math.round(a[0]*10000)/10000)]
 const cues=[Math.ceil(D.sent[10]*1000)/1000,times[80]+.0003,times[94]+.0003]
 const buttons=$$('#moments button')
 const duration=D.wall,staticMotion=matchMedia('(prefers-reduced-motion: reduce)')
 const fmt=n=>String(n).padStart(3,'0')
 let current=0,frame=-1,active=false,userSet=false,seen=false,timer=0,prior=-1
 const film=D.anim
 const cuts=film.pair.map(src=>({src}))
 const warmCuts=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){warmCuts.disconnect();for(const item of cuts){const im=new Image();im.fetchPriority='low';im.src=item.src;item.img=im}}},{rootMargin:'650px'})
 warmCuts.observe(document.getElementById('method'))
 $('#ticks4').textContent=D.rate.toFixed(1)+' Hz'
 const msX=t=>14+313*t/.58
 const motion=D.records.motion
 const tx=$('#syncScan')
 const xPos=D.records.times.map(t=>msX(t))
 $('#arrivals').innerHTML=D.chunks.map(([t],i)=>'<rect x="'+(msX(t)-2.8)+'" y="43" width="5.6" height="14" rx="1.6" fill="#a6e4ff"/>').join('')
 const ticks=$$('#arrivals rect')
 $('#steps4').innerHTML=xPos.slice(1).map(x=>'<circle cx="'+x+'" cy="122" r="4.2" fill="#75f1d2" stroke="#083540" stroke-width="1.6"/>').join('')
 const dots=$$('#steps4 circle')
 $$('#flowBar b').forEach((e,i)=>e.style.left=cues[i]/duration*100+'%')
 const chips=[$('#verbCell'),$('#objectCell'),$('#destCell')]
 const left=$('#planner'),right=$('#verifyNode'),cut=$('#cut4')
 const fieldTimes=[D.chunks[1][0],D.chunks[12][0],D.chunks.at(-1)[0]]
 const derive=(e,text)=>{if(e.textContent!==text)e.textContent=text}
 function streaming(t,n){
   // The diagram retains a snapshot of the incomplete text at the first targeted command.
   // The two tracks continue to the actual end of inference.
   const pinned=t>=.581,at=pinned?D.sent[10]:t,steps=Math.min(n,11)
   left.dataset.view=pinned?'snapshot':'live'
   const atMS=Math.round(at*1000)
   derive($('#planClock'),atMS+' ms')
   $('#atStamp').firstChild.textContent=pinned?'At ':''
   chips.forEach((b,i)=>{
     const waiting=at<fieldTimes[i]
     b.parentElement.classList.toggle('pending',waiting)
     derive(b,waiting?'···':['Place','Bowl','Plate'][i])
   })
   const text=D.chunks.filter(c=>c[0]<=at).map(a=>a[1]).join('').replaceAll('|',' ')
   const msg=at>=D.sent[10]&&at<fieldTimes[2]?'The arm targets the bowl before Qwen says “plate”.':text||'Waiting for the first word…'
   derive($('#phrase'),msg)
   $('#modelRail').setAttribute('stroke-dasharray',Math.min(580,t*1000)+' 581')
   ticks.forEach((b,i)=>b.style.opacity=t>=D.chunks[i][0]?1:.13)
   const dx=steps?Math.max(0,xPos[steps]-53):0
   $('#movingLine').setAttribute('stroke-dasharray',dx/270*500+' 510')
   dots.forEach((b,i)=>b.style.opacity=steps>i?1:.14)
   $('#ghost4').style.opacity=n===0?0:.28
   $('#sliding4').setAttribute('transform','translate('+(34+motion[steps]/motion[11]*267)+' 91)')
   $('#arrivalGate').style.opacity=n>=11?1:0
   $('#named4').style.opacity=t<fieldTimes[1]?0:1
   $('#armTag').style.opacity=n>0&&n<5?0:1
   derive($('#ahead'),steps+(steps===1?' step':' steps'))
   derive($('#beforePlan'),t>=D.done?'before Qwen finished':'while Qwen plans')
   tx.value=atMS
   tx.setAttribute('aria-valuetext',pinned?'551 milliseconds, first targeted command':tx.value+' milliseconds, '+steps+' completed steps')
 }
 function check(t,n){
   const stall=n>=80,ok=n>=94,test=stall&&!ok,h=stall?D.heights[Math.min(n,94)-1]-D.heights[79]:0
   const photo=film.at.findLastIndex(u=>u<=Math.round(t*10000))
   if(cut.dataset.frame!==String(photo)){
     cut.src=cuts[photo].src
     cut.dataset.frame=String(photo)
   }
   right.dataset.check=ok?'pass':test?'checking':'before'
   derive($('#checkStamp'),stall?'Step 80':'Step '+fmt(n))
   derive($('#gripMeasure'),stall?'7.80 mm':n?gaps[n-1].toFixed(2)+' mm':'Open')
   derive($('#forkText'),stall?'Grip stalled':n>=67?'Closing':'Approach')
   derive($('#lost4'),ok?'Empty grip':n>80?'Opening':'Same motion')
   derive($('#kept4'),ok?'Bowl held':n>80?'Holding':'Same motion')
   derive($('#liftReading'),stall?h.toFixed(1)+' mm':'Lift test')
   derive($('#liftDecision'),ok?'lift with a 4.85 mm gap':test?'testing the hold':'after contact')
   $('#return4').style.opacity=stall?'1':'.14'
   $('#return4').style.color=ok?teal:gold
 }
 function track(n,color){
   const points=film.xy
   const end=points[n],last=Math.max(0,n-35)
   $('#past').setAttribute('stroke',color)
   $('#past').setAttribute('d',line(points.slice(last,n+1)))
   $('#sparks4').innerHTML=points.slice(last,n+1).map(([x,y],j)=>j%5?'':'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+color+'" opacity="'+(.14+j/45)+'"/>').join('')
   const dot=$('#track4')
   dot.setAttribute('transform','translate('+end.join(' ')+')')
   dot.setAttribute('fill',color)
   dot.setAttribute('stroke',color)
 }
 function glow(t){
   for(const [id,rate,on] of [['#ingress',.37,t<D.done],['#outward',.54,t>0&&t<times[94]],['#return4',.53,t>=times[80]&&t<times[149]]]){
     const el=$(id+' i')
     el.style.left=on?((t/rate)%1*99)+'%':'91%'
     el.style.opacity=on?1:.37
   }
 }
 const gaps=D.actions.map(a=>a[1])
 const phases=[
  [0,'Planning','Qwen starts a single local request. The controller prepares to move.'],
  [D.sent[0],'Centering','<strong>Motion starts first.</strong> The arm centers with the gripper open while Qwen generates the plan.'],
  [D.sent[10],'Targeting','<strong>551 ms.</strong> The controller sends the first command toward the bowl. Qwen is still streaming.'],
  [D.done,'Approach','<strong>11 steps before the full plan.</strong> The first ten centered the open gripper. The eleventh moved toward the bowl.'],
  [D.sent[35],'Descend','<strong>Plan complete.</strong> RGB-D coordinates guide the open gripper down to the rim.'],
  [D.sent[66],'Closing','The jaws close around the rim. The controller measures the gap.'],
  [times[80],'Grip check','The jaws stop at <strong>7.80 mm.</strong> The controller keeps its grip and orders a test lift.'],
  [D.sent[80],'Test lift','The jaws stalled at <strong>7.80 mm.</strong> The gripper stays closed as the arm tests the hold.'],
  [times[94],'Verified','<strong>Lift verified.</strong> The bowl rose with the gripper. The controller can now carry it to the plate.'],
  [D.sent[94],'Transport','<strong>Lift verified.</strong> The gripper stayed closed during the test lift. The arm now carries the bowl to the plate.'],
  [D.sent[148],'Lower','The controller lowers the bowl over the plate while keeping the jaws closed.'],
  [D.sent[199],'Release','The gripper opens to release the bowl onto the plate.'],
  [D.sent[211],'Retreat','The arm withdraws with the gripper open.'],
  [times[220],'Complete','<strong>Task complete.</strong> One local plan, 220 control steps and a verified lift.']
 ]
 function paint(t,force=false){
   current=clamp(t,0,duration)
   let n=times.findIndex(v=>v>current)-1
   if(n<0)n=220
   const stage=phases.findLastIndex(v=>current>=v[0])
   const color=n<12?blue:n<66?teal:n<94?gold:teal
   if(force||n!==frame||stage!==prior||t<.65||t>=duration-.002){
      frame=n;prior=stage
      machine.style.setProperty('--ink',color)
      hub.style.color=color
      $('#stepNo').textContent='Step '+fmt(n)+' / 220'
      $('#act').textContent=phases[stage][1]
      status.innerHTML=phases[stage][2]
      derive($('#gapReading'),n?gaps[n-1].toFixed(2)+' mm':'—')
      if(force||t<.66||left.dataset.view!=='snapshot')streaming(current,n)
      check(current,n)
      track(n,color)
   }
   glow(current)
   $('#fcNow').textContent=current.toFixed(2)
   slider.value=Math.round(current*1000)
   slider.setAttribute('aria-valuetext',current.toFixed(2)+' seconds, '+phases[stage][1])
   $('#flowBar i').style.width=(current/duration*100)+'%'
   buttons.forEach((e,i)=>e.setAttribute('aria-pressed',String(!active&&Math.abs(current-cues[i])<.001)))
 }
 function suspend(){
    active=false;cancelAnimationFrame(timer);movie.pause()
    start.classList.remove('ing')
    start.setAttribute('aria-label',current>=duration-.002?'Replay diagram':'Play diagram')
 }
 function cue(t){
    suspend()
    const val=clamp(t,0,duration-.0001)
    if(movie.readyState>=1)movie.currentTime=val
    paint(val,true)
 }
 function playFromHere(restart=false,until=null){
    pause();stopMicro();haltPair()
    if(active)suspend()
    if(restart||current>=duration-.002)cue(0)
    movie.playbackRate=1
    active=true;start.classList.add('ing');start.setAttribute('aria-label','Pause diagram')
    movie.play().catch(()=>{if(movie.paused)suspend()})
    function tick(){
      if(!active)return
      if(until!==null&&movie.currentTime>=until){cue(until);return}
      paint(movie.currentTime)
      if(movie.ended){paint(duration,true);suspend()}
      else timer=requestAnimationFrame(tick)
    }
    timer=requestAnimationFrame(tick)
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
   userSet=true
   if(staticMotion.matches){cue(cues[i]);return}
   cue([0,times[63],times[80]][i])
   playFromHere(false,cues[i])
 })
 slider.oninput=()=>{userSet=true;cue(+slider.value/1000)}
 start.onclick=()=>{userSet=true;if(active)suspend();else playFromHere()}
 $('#flowReplay').onclick=()=>{userSet=true;playFromHere(true)}
 const initial=cues[2]
 paint(initial,true)
 if(movie.readyState>=1)cue(initial)
 else movie.addEventListener('loadedmetadata',()=>{if(!active)cue(current)},{once:true})
 tx.oninput=()=>{userSet=true;cue(+tx.value/1000)}
 const visible=new IntersectionObserver(entries=>{
   const ratio=entries[0].intersectionRatio
   if(ratio<.12){if(active)suspend();seen=false}
   if(ratio>=.68&&!seen&&!userSet&&!staticMotion.matches&&!record.open&&!box.open&&!document.hidden){
     seen=true;playFromHere(true)
   }
 },{threshold:[.12,.68]})
 visible.observe(map)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
 document.addEventListener('click',e=>{if(e.target.closest('.source,.enter,[data-go],#viewer,#streamPlay,#split,.caseTabs,#otherCase'))suspend()},true)
 return {cue,paint,playFromHere,suspend,get n(){return frame},get position(){return current}}
})()


;(()=>{
const {sets,publicRows,protocols,urls,timing}=D.report
const keys=['Base','Pro','Plus','Twin'],names=['LIBERO-Base','LIBERO-Pro','LIBERO-Plus','RoboTwin 2.0']
let bench=0
const stat=1
const percent=(v,n)=>(Math.round(v*1000/n)/10).toFixed(1)+'%'
const anchors=(src,caption)=>'<a class="rLink" href="'+urls[src][1]+'" target="_blank" rel="noreferrer noopener">'+(caption||urls[src][0])+' ↗</a>'
const safe=(s)=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const timeVal=n=>n>=1000?(n/1000).toFixed(2)+' s':n+' ms'
const timeBench=$('#clockBench')
const showLocal=i=>{bench=i;details5();$('#episodes').showModal()}
function timeCells(row,i){
 const local=!row,m=sets[i].metrics
 const published=local?[]:timing.filter(t=>t[1]===row.name&&t[2]===(i?names[i]:'LIBERO'))
 const unit={'Action chunk':'Action chunk','Next chunk':'Next chunk','Model turn':'Model turn','Completion':'Mean · separate run'}
 function item(full){
  const t=published.find(t=>full?t[3]==='Completion':t[3] in unit&&t[3]!=='Completion')
  const val=local?(full?m.completion[1].toFixed(2)+' s':Math.round(m.response[1])+' ms'):(t?timeVal(t[4]):'—')
  const sub=local?(full?'Success · P50':'Full reply · P50'):t?unit[t[3]]:''
  const caption=full?'Completion time':'Inference latency'
  const body='<strong>'+val+'</strong>'+(sub?'<small>'+sub+'</small>':'')
  const link=local?'<button data-clock="'+i+'" aria-label="'+names[i]+' '+caption+' '+val+'">'+body+'</button>':t?'<a href="'+urls[t[6]][1]+'" target="_blank" rel="noreferrer noopener" title="'+t[5]+' · '+urls[t[6]][0]+'">'+body+'</a>':'<span class="noVal">—</span>'
  return '<td class="clockCell" data-label="'+caption+'">'+link+'</td>'
 }
 return item(false)+item(true)
}
const head='<thead><tr><th scope="col">Method</th>'+names.map(n=>'<th scope="col" aria-label="'+n+' success rate">'+n.replace('LIBERO-','LIBERO<span class="hyphen5">-</span><br class="wrap5">').replace('RoboTwin ','RoboTwin<br class="wrap5"> ')+'</th>').join('')+'<th class="clockHead" scope="col">Inference latency</th><th class="clockHead" scope="col">Completion time</th></tr></thead>'
function compare(){
 const i=timeBench.selectedIndex
 const measured='<tr class="mine"><th scope="row"><div>EmboDive<small>Local LLM</small></div></th>'+sets.map((s,j)=>'<td><button data-local="'+j+'" aria-label="EmboDive, '+names[j]+', '+percent(s.hit,s.n)+', view episodes">'+percent(s.hit,s.n)+'</button></td>').join('')+timeCells(null,i)+'</tr>'
 const rows=publicRows.map((row,id)=>{
  const {family,name,cells}=row,label=name.replace(' · 27B','').replace(' 1.0','')
  return '<tr class="'+family+'"><th scope="row"><div>'+label+'<small>'+(family==='RUA'?'VLM · RUA':family)+'</small></div></th>'+cells.map((c,j)=>c?'<td><button data-source="'+id+'-'+j+'" aria-label="'+label+', '+names[j]+', '+c.score+' percent, see source">'+(Math.round(c.score*10)/10).toFixed(1)+'%</button></td>':'<td class="noVal">—</td>').join('')+timeCells(row,i)+'</tr>'
 }).join('')
 $('#published5').innerHTML='<table aria-label="Success rate across four benchmarks, inference latency and completion time on '+names[i]+'">'+head+'<tbody>'+measured+rows+'</tbody></table>'
 $('#published5 thead th:nth-child('+(i+2)+')').classList.add('timedName')
 $$('[data-local],[data-clock]').forEach(b=>b.onclick=()=>showLocal(+(b.dataset.local??b.dataset.clock)))
 $$('[data-source]').forEach(b=>b.onclick=()=>{
    const [id,i]=b.dataset.source.split('-').map(Number),row=publicRows[id],c=row.cells[i],p=protocols[c.protocol]
    const local=sets[i],localP=percent(local.hit,local.n)
    const speed=timing.filter(t=>t[1]===row.name&&t[2]===(i?names[i]:'LIBERO'))
    const timingDetails=speed.length?'<div class="refTimes"><strong>Reported timing</strong>'+speed.map(t=>'<div><span>'+(t[3]==='Completion'?'Completion · mean':t[3])+' · '+timeVal(t[4])+'</span>'+anchors(t[6],t[5])+'</div>').join('')+'</div>':''
    $('#sourceBody').innerHTML='<h2 id="referenceName">'+row.name+'</h2><div class="detailScore">'+c.score+'% <span>'+names[i]+'</span></div><p><strong>'+p[0]+'</strong> · '+p[1]+' '+c.extra+'</p>'+anchors(c.src)+timingDetails+'<div class="localCompare"><strong>EmboDive · '+localP+' ('+local.hit+'/'+local.n+')</strong><p>'+local.scope+' Success is checked at the end of the episode.</p><span>Inference '+Math.round(local.metrics.response[1])+' ms · Completion '+local.metrics.completion[1].toFixed(2)+' s · P50</span></div><p class="small">The protocols differ. These values do not establish a lead in task success or a speedup.</p>'
    $('#sourceDialog').showModal()
 })
}
timeBench.onchange=compare
function times(){
 const setsHere=sets,cols=['First motion','Inference latency','Completion','Control','Period P99']
 const w=Math.max(1000,...setsHere.flatMap(s=>[s.metrics.motion[stat],s.metrics.response[stat]]))

 const strip=(val,color)=>'<span class="timing5"><strong>'+Math.round(val)+' ms</strong><i style="--barcol:'+color+';--portion:'+100*val/w+'%"></i></span>'
 $('#timingRows').innerHTML='<div class="timeRow5 xHead"><span>EmboDive</span>'+cols.map(s=>'<span>'+s+'</span>').join('')+'</div>'+setsHere.map((s,i)=>{
   const m=s.metrics
   return '<div class="timeRow5"><div>'+names[i]+'</div>'+strip(m.motion[stat],'#56e0bf')+strip(m.response[stat],'#76beff')+'<span>'+m.completion[stat].toFixed(2)+' s</span><span>'+s.hz.toFixed(2)+' Hz</span><span>'+s.p99.toFixed(2)+' ms</span></div>'
 }).join('')

 $('#timeRefs').innerHTML='<div class="reported5 xHead"><span>Method</span><span>Benchmark</span><span>Measurement</span><span>Time</span><span>Setup & source</span></div>'+timing.map(([f,m,b,u,t,h,s])=>'<div class="reported5"><span><b class="'+f+'">'+f+'</b>'+m+'</span><span>'+b+'</span><span>'+u+'</span><strong>'+timeVal(t)+'</strong><span>'+anchors(s,h)+'</span></div>').join('')
}
function details5(){
 const s=sets[bench],q=s.episodes,grid=$('#grid')
 $('#matrixInfo').textContent=names[bench]+' · '+percent(s.hit,s.n)
 $('#localClock').innerHTML=[['First motion',Math.round(s.metrics.motion[1])+' ms'],['Inference latency',Math.round(s.metrics.response[1])+' ms'],['Completion time',s.metrics.completion[1].toFixed(2)+' s']].map(([l,v])=>'<div><span>'+l+'</span><strong>'+v+'</strong></div>').join('')
 $('#matrixNote').textContent=s.scope+' Medians on '+s.hardware+' across all trials for motion and inference, successes only for completion. '+s.overlap+' of '+s.n+' episodes moved before the reply ended.'
 grid.replaceChildren()
 const labels={S:'Success',F:'Failed'}
 $('.matrixKey').innerHTML=Object.entries(labels).map(([type,name])=>{
  const n=q.filter(e=>e[3]===type).length
  return n?'<span><i class="'+type+'"></i>'+name+' · '+n+'</span>':''
 }).join('')
 const groups=bench<2?['Spatial','Object','Goal','Long']:[...new Set(q.map(e=>e[0]))]
 let first
 for(const group of groups){
   const groupRows=q.filter(e=>e[0]===group)
   const row=document.createElement('div')
   row.className='matrixRow'
   row.innerHTML='<span>'+safe(group)+'</span><div class="cells"></div><b>'+groupRows.filter(e=>e[3].endsWith('S')).length+' / '+groupRows.length+'</b>'
   let cells=row.querySelector('.cells')
   cells.style.setProperty('--cols',groupRows.length)
   cells.style.setProperty('--mobile',Math.min(10,groupRows.length))
   for(const [type,id,task,status,t,note,suite] of groupRows){
      const b=document.createElement('button')
      b.className=status
      b.setAttribute('aria-label',task+' · '+labels[status])
      if(suite){b.textContent=suite;b.title=suite+' · '+task}
      b.onmouseenter=b.onfocus=b.onclick=()=>{
        const last=grid.querySelector('.chosen')
        if(last)last.classList.remove('chosen')
        b.classList.add('chosen')
        $('#runID').textContent=keys[bench]+' / '+(suite?suite+' · '+group+' / '+id:id.replace('libero_','').replaceAll('_',' '))
        $('#runTask').textContent=task[0].toUpperCase()+task.slice(1)
        $('#runScore').textContent=labels[status]+' · '+Number(t).toFixed(2)+' s'

        $('#runDetails').textContent=note||'No correction logged'
      }
      cells.appendChild(b)
      if(!first||bench===3&&id==='place_object_scale__seed000'||id==='libero_spatial_task-08'||bench===2&&id==='24')first=b
   }
   grid.appendChild(row)
 }
 first.click()
}
$$('[data-pane]').forEach(b=>b.onclick=()=>{
 const pane=b.dataset.pane
 $('#clockPicker').hidden=pane!=='accuracy'
 $$('[data-pane]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)))
 $$('.resultPane').forEach(x=>x.hidden=x.id!==pane)
})
$('#samples5').textContent=sets.map((s,i)=>names[i]+' '+s.hit+'/'+s.n+' ('+s.hardware+')').join(' · ')
$('#refs5').innerHTML=Object.keys(urls).map(s=>anchors(s)).join('')
$('#exportResults').onclick=()=>{
 const url=URL.createObjectURL(new Blob([D.report.csv],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='EmboDive-results.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),4000)
}
compare()
times()
})()

;(()=>{
 const tasks=D.gallery,player=$('#taskPlayer'),screen=$('#taskScreen'),seek=$('#taskSeek'),toggle=$('#taskToggle')
 const seconds=t=>t.toFixed(2)+' s', ms=t=>Math.round(t*1000)+' ms'
 const video=()=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.disablePictureInPicture=true;v.playbackRate=1;return v}
 const movie=video(),peek=video()
 movie.id='taskMovie'
 let ix=0,series=false,frame,hover,delay,previewFrame
 const extra=$('.moreDemos')
 const shortName={mugs:'Place two mugs',dial:'Turn on the stove',drawer:'Open and fill the drawer',juice:'Pick the orange juice',pack:'Pack two groceries',bowl:'Retrieve the bowl'}
 const skill={mugs:'Left and right',dial:'Knob rotation',drawer:'Pull and place',juice:'Object selection',pack:'Sequential picks',bowl:'Spatial reference'}
 const source={libero_10:'Long',libero_spatial:'Spatial',libero_object:'Object',libero_goal:'Goal'}
 const number=i=>String(i+1).padStart(2,'0')
 const stopPreview=()=>{
   clearTimeout(delay);cancelAnimationFrame(previewFrame)
   if(!hover)return
   peek.pause();peek.remove();peek.removeAttribute('src');peek.load()
   hover.style.removeProperty('--preview');hover=null
 }
 const preview=(card,d)=>{
   stopPreview()
   if(!matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches||player.open)return
   delay=setTimeout(()=>{
     hover=card;peek.src=d.movie;peek.poster=d.cover;card.querySelector('.taskStill').append(peek)
     const step=()=>{
       if(hover!==card)return
       card.style.setProperty('--preview',peek.currentTime/d.end)
       if(!peek.ended)previewFrame=requestAnimationFrame(step)
     }
     peek.play().then(step).catch(()=>{if(hover===card)stopPreview()})
   },230)
 }
 tasks.forEach((d,i)=>{
   const card=$('#taskTile').content.firstElementChild.cloneNode(true)
   const img=card.querySelector('img')
   img.src=d.cover
   if(i<3)extra.querySelector('span').append(img.cloneNode())
   card.querySelector('.clipLength').textContent=seconds(d.end)
   card.querySelector('small').textContent=d.id==='base'?'LIBERO-Base':d.id==='plus'?'LIBERO-Plus':'LIBERO-Pro · '+skill[d.id]
   card.querySelector('strong').textContent=d.shortTitle||shortName[d.id]
   card.setAttribute('aria-label','Play '+d.title+' · '+seconds(d.end))
   card.onpointerenter=e=>{if(e.pointerType==='mouse')preview(card,d)}
   card.onpointerleave=stopPreview
   card.onclick=()=>openTask(i,false)
   $('#taskCards').append(card)
 })
 $('#watchTasks span').textContent=Math.round(tasks.reduce((s,d)=>s+d.end,0))+' s'
 $('#watchTasks').onclick=()=>openTask(0,true)
 const update=()=>{
   const d=tasks[ix],t=movie.ended?d.end:Math.min(d.end,movie.currentTime)
   seek.value=t;seek.style.setProperty('--pos',100*t/d.end+'%')
   seek.setAttribute('aria-valuetext',seconds(t)+' of '+seconds(d.end))
   $('#taskNow').textContent=t.toFixed(2)
   const phase=d.phases.findLast(a=>a[0]<=t+.00001)?.[1]||'start'
   $('#taskPhase').textContent=movie.ended?'Task complete':phase.replaceAll('_',' ')
   const phrase=d.tokens.filter(a=>a[0]<=t).map(a=>a[1]).join('').replaceAll('|',' ').replaceAll(';','\n').replaceAll('_',' ')
   $('#taskTokens').textContent=phrase||'Waiting for first token…'
   $('#taskTokens').classList.toggle('streaming',t<d.reply)
   $('#taskFirst').classList.toggle('reached',t>=d.motion)
   $('#taskReply').classList.toggle('reached',t>=d.reply)
   $('#taskTotal').classList.toggle('reached',movie.ended)
   const k=d.events.findLastIndex(e=>e[0]<=t+.00001)
   $$('#taskCues button').forEach((b,i)=>{b.classList.toggle('passed',i<k);b.classList.toggle('active',k===i)})
   toggle.classList.toggle('playing',!movie.paused)
   toggle.classList.toggle('finished',movie.ended)
   toggle.setAttribute('aria-label',movie.ended?'Replay':movie.paused?'Play':'Pause')
 }
 const animate=()=>{update();if(!movie.paused)frame=requestAnimationFrame(animate)}
 const start=()=>movie.play().catch(()=>{if(player.open&&movie.paused)update()})
 function openTask(which,all){
   stopPreview();cancelAnimationFrame(frame)
   pause();haltPair();stopMicro();systemView.suspend()
   ix=(which+tasks.length)%tasks.length;series=all
   const d=tasks[ix]
   movie.pause();movie.poster=d.cover;movie.src=d.movie
   screen.prepend(movie)
   $('#taskNumber').textContent=(series?'Play all ':'Task ')+number(ix)+' / '+number(tasks.length-1)
   $('#taskSet').textContent=d.id==='base'?'LIBERO-Base':d.id==='plus'?'LIBERO-Plus · Sensor noise':'LIBERO-Pro · '+source[d.key.split(/_lan|_task/)[0]]
   $('#taskName').textContent=d.title
   $('#taskEnd').textContent=seconds(d.end)
   $('#taskFirst').textContent=ms(d.motion)
   $('#taskReply').textContent=ms(d.reply)
   $('#taskTotal').textContent=seconds(d.end)
   $('#taskCues').replaceChildren(...d.events.map(([t,label])=>{
     const b=document.createElement('button'),mark=document.createElement('span')
     b.textContent=label;mark.textContent=seconds(t);b.append(mark)
     b.onclick=()=>{movie.currentTime=t;update();start()}
     return b
   }))
   seek.max=d.end
   update()
   if(!player.open)player.showModal()
   start()
 }
 movie.onplay=()=>{cancelAnimationFrame(frame);animate()}
 movie.onpause=()=>{cancelAnimationFrame(frame);if(player.open)update()}
 movie.onseeked=()=>{if(player.open)update()}
 movie.onended=()=>{if(!player.open)return;if(series&&ix+1<tasks.length)openTask(ix+1,true);else update()}
 toggle.onclick=()=>{if(movie.paused)start();else movie.pause()}
 screen.onclick=toggle.onclick
 seek.oninput=()=>{movie.currentTime=Number(seek.value);update()}
 $('#taskPrev').onclick=()=>openTask(ix-1,series)
 $('#taskNext').onclick=()=>openTask(ix+1,series)
 player.addEventListener('keydown',e=>{
   if(e.target!==seek&&['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();openTask(ix+(e.key==='ArrowRight'?1:-1),series)
   }
 })
 player.onclose=()=>{
   cancelAnimationFrame(frame);movie.pause();movie.remove();movie.removeAttribute('src');movie.load()
 }
 const observe=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stopPreview()})
 observe.observe($('#library'))
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPreview();movie.pause()}})
})()

;(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const all=[]
function film({element,id,button,slider,total,paint,auto=false,secondary}){
 const video=$(id),seek=$(slider),playBtn=$(button),other=secondary?$(secondary):null,location=$(element)
 let raf=0,visible=false,seen=false,manuallyPaused=false
 const list=other?[video,other]:[video]
 seek.max=total
 const update=()=>{
   const t=video.currentTime
   seek.value=t
   seek.style.setProperty('--played',(t/total*100)+'%')
   seek.setAttribute('aria-valuetext',t.toFixed(2)+' seconds')
   const running=!video.paused
   playBtn.classList.toggle('running',running)
   playBtn.setAttribute('aria-label',(running?'Pause':'Play')+' '+video.getAttribute('aria-label'))
   if(other&&running&&!other.seeking&&!video.seeking&&t<other.duration-.03&&Math.abs(other.currentTime-t)>.08)other.currentTime=t
   paint(t,video.ended)
 }
 const frame=()=>{update();if(!video.paused)raf=requestAnimationFrame(frame)}
 const stop=()=>{cancelAnimationFrame(raf);list.forEach(v=>v.pause());update()}
 const cue=t=>{stop();list.forEach(v=>v.currentTime=Math.min(Number(t),v.duration||total));update()}
 const play=()=>{
   if(video.ended||video.currentTime>=total-.001)cue(0)
   manuallyPaused=false;seen=true
   for(const v of list)if(!(v===other&&video.currentTime>=v.duration))v.play().catch(()=>{})
 }
 video.onplay=()=>{cancelAnimationFrame(raf);frame()}
 video.onpause=()=>{if(!video.paused)return;cancelAnimationFrame(raf);if(other)other.pause();update()}
 video.onended=()=>{if(other&&other.readyState>0)other.currentTime=other.duration;update()}
 video.onseeked=update
 playBtn.onclick=()=>{if(video.paused)play();else{stop();manuallyPaused=true}}
 list.forEach(v=>{v.onclick=playBtn.onclick})
 seek.oninput=()=>{cue(seek.value);manuallyPaused=true;seen=true}
 const threshold=auto ? .25 : .58
 new IntersectionObserver(rows=>{
    visible=rows[0].intersectionRatio>=threshold
    if(!visible){if(!video.paused&&!manuallyPaused&&video.currentTime<.75){seen=false;cue(0)}else stop();return}
    if(!document.hidden&&!reduced&&!manuallyPaused&&!$('dialog[open]')&&(auto||!seen))play()
 },{threshold:[0,threshold]}).observe(location)
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)stop()
   else if(visible&&auto&&!manuallyPaused&&!reduced&&!$('dialog[open]'))play()
 })
 const ctl={stop,cue,play,update,get active(){return !video.paused}}
 all.push(ctl);update()
 return ctl
}
const feature=film({element:'.cinema',id:'#feature',button:'#frontPlay',slider:'#frontSeek',total:D.wall,auto:true,paint(t){
 const n=D.actions.findLastIndex(a=>a[0]<=t)+1
 $('.frontTime').textContent=t.toFixed(2).padStart(5,'0')
 $('.frontRail i').style.width=(100*t/D.wall)+'%'
 const j=t<3.386?0:t<4.786?1:2
 $$('.heroChapters button').forEach((b,k)=>b.classList.toggle('onCue',j===k))
 const h=t<.072?['Local inference','Request sent']:t<D.done?['Gripper moving',D.chunks.filter(e=>e[0]<=t).map(e=>e[1]).join('').replaceAll('|',' ').trim()||'Plan streaming']:t<3.386?['Plan ready · 580 ms',n<36?'Approaching bowl':'Lowering gripper']:t<4.041?['Grip check','Closing gripper']:t<4.738?['Grip check · 7.80 mm','Testing the lift']:n<95?['Lift confirmed','103.1 mm rise']:n<149?['Grip verified','Carrying bowl']:n<200?['Placement','Lowering bowl']:n<212?['Placement','Opening gripper']:['Bowl on plate',t>=11.039?'Task complete':'Retracting']
 $('#heroKicker').textContent=h[0];$('#heroText').textContent=h[1]
 const track=$('#featurePath')
 track.style.opacity=n>85?1:0
 if(n>85&&track.dataset.n!==String(n)){
   track.dataset.n=n
   const points=D.heroPath.slice(80,Math.max(82,Math.min(n-8,177)))
   const d=line(points)
   track.querySelectorAll('path').forEach(p=>p.setAttribute('d',d))
   track.querySelector('g').innerHTML=points.filter((_,i)=>i%14===0).map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4.3" fill="#c5fdff"/>').join('')
 }
}})
$$('[data-scene]').forEach(b=>b.onclick=()=>{feature.cue(+b.dataset.scene);feature.play()})
const stages=['serial','stream']
stages.forEach((k,i)=>{
 const a=D.pair[k]
 $$('.pairFacts')[i].innerHTML=[['First motion',Math.round(a.motion*1000)+' ms'],['Full reply',Math.round(a.reply*1000)+' ms'],['Completion',a.end.toFixed(2)+' s']].map(([l,v])=>'<div>'+l+'<strong>'+v+'</strong></div>').join('')
})
const compare=film({element:'#paceBox',id:'#serialMovie',secondary:'#streamMovie',button:'#pacePlay',slider:'#paceSeek',total:D.pair.serial.end,paint(t,end){
 $('#paceTime').textContent=t.toFixed(2)
 stages.forEach((k,i)=>{
  const d=D.pair[k],box=$$('.pane6')[i]
  const done=end||t>=d.end-.0001
  const [when,text]=done?[1,'Complete']:t<d.motion?[0,t<d.reply?'Waiting for plan':'Plan ready']:t<d.reply?[1,'Moving while planning']:[1,'Executing']
  const cap=box.querySelector('.pairHead6 span')
  cap.textContent=text;cap.classList.toggle('bright',!!when)
  const step=d.positions.findLast(r=>r[0]<=t+.00001)
  box.querySelector('.travel').textContent=done?'Bowl placed':(step?.[1]||0).toFixed(1)+' mm from start'
  box.querySelectorAll('.pairFacts strong').forEach((el,j)=>el.classList.toggle('met',t>=[d.motion,d.reply,d.end][j]-.0001))
 })
}})
$('#inspectPace').onclick=()=>compare.cue(.5)
$('#restartPace').onclick=()=>{compare.cue(0);compare.play()}
const A=D.arms
A.events.forEach(([t,name],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<span>'+name+'</span><small>'+t.toFixed(2)+' s</small>'
 b.onclick=()=>{arms.cue(t);arms.play()}
 $('#armsChapters').append(b)
})
const arms=film({element:'.twinFilm',id:'#twinMovie',button:'#armsPlay',slider:'#armsSeek',total:A.end,paint(t,end){
 const row=A.positions.findLast(q=>q[0]<=t+.00005)||A.positions[0]
 $('#armsTime').textContent=t.toFixed(2)
 const label={wait_source:'Reading target',stream_hover:'Hover',base_settle:'Checking base',settle:'Settling',pregrasp:'Approach',clear:'Clear stack'}
 $('#armStep').textContent=end?'Stack complete':((row[1]?row[1]+' arm · ':'')+(label[row[2]]||row[2]))
 $$('.armGauges div').forEach((v,i)=>{
   const width=row[i+3]
   v.querySelector('strong').textContent=width.toFixed(1)+' mm'
   v.style.setProperty('--gap',Math.min(100,Math.max(0,width/.90))+'%')
   v.classList.toggle('working',['left','right'][i]===row[1])
 })
 const active=A.events.findLastIndex(a=>a[0]<=t+.00001)
 $$('#armsChapters button').forEach((v,i)=>v.classList.toggle('isHere',i===active))
}})
$('#resetArms').onclick=()=>{arms.cue(0);arms.play()}
$$('[data-photograph]').forEach((btn,i)=>btn.onclick=()=>{
 const dlg=$('#camStill')
 dlg.querySelector('span').textContent=i?'Final frame':'Initial frame'
 dlg.querySelector('img').src=btn.querySelector('img').src
 dlg.showModal()
})
$('.twinLink').addEventListener('click',()=>{if(!reduced)onArrival($('.twinFilm'),()=>{arms.cue(0);arms.play()})})
const modals=new MutationObserver(()=>{if($('dialog[open]'))all.forEach(c=>c.stop())})
$$('dialog').forEach(d=>modals.observe(d,{attributes:true,attributeFilter:['open']}))
if(reduced){
 const setStill=(v,ctl,t)=>v.readyState?ctl.cue(t):v.addEventListener('loadedmetadata',()=>ctl.cue(t),{once:true})
 setStill($('#feature'),feature,6.88)
 setStill($('#twinMovie'),arms,9.96)
 setStill($('#serialMovie'),compare,.5)
}
window.replays={feature,arms,compare}
})()

;(()=>{
 const button=$('#copyBib'),label=button.querySelector('span'),status=$('#bibStatus')
 const bib=$('#bibtex').textContent+'\n'
 if(location.protocol==='file:'){
  $('#citation a[download]').href='data:application/x-bibtex;charset=utf-8,'+encodeURIComponent(bib)
 }
 let reset
 function restore(){
  button.classList.remove('copied')
  label.textContent='Copy BibTeX'
 }
 button.onclick=async()=>{
  clearTimeout(reset)
  try{
   await navigator.clipboard.writeText(bib)
   status.textContent=''
   button.classList.add('copied')
   label.textContent='Copied!'
   reset=setTimeout(restore,2200)
  }catch{
   restore()
   status.textContent='Copy unavailable. Download the .bib file instead.'
  }
 }
})()
