const stack=document.querySelector('#stack');
const cards=[...stack.querySelectorAll('.catalog-card')];
const dialog=document.querySelector('#detail');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active=cards.findIndex(c=>c.dataset.id===location.hash.slice(1));
if(active<0)active=0;
let origin=null,closing=false,opening=false,pendingActive=null,lastWheel=0,wheelDelta=0,down=null,suppressClick=false,riffleTimer=null;
document.documentElement.classList.add('enhanced');
const count=document.querySelector('#position');
const tabs=[...document.querySelectorAll('[data-index]')];
const rail=document.querySelector('#card-rail'),comparison=document.querySelector('#compare');
let railUpdating=false,railTimer=null;
const mobileImages={reporting:'reporting-thumb.svg',records:'records-mobile.svg',metric:'metric-mobile.svg',outcomes:'outcomes-mobile.svg',workflow:'workflow-mobile.svg',ladder:'ladder-public.svg'};
function updateImage(){const info=window.catalogData[active];dialog.querySelector('figure>img').src='assets/'+(innerWidth<=700?(info.mobileDetail||mobileImages[info.id]||info.detail):info.detail)}
window.addEventListener('resize',()=>{if(dialog.open)updateImage()});

function draw(announce=true){
 cards.forEach((c,i)=>{
  let d=(i-active+cards.length)%cards.length;
  if(d>cards.length/2)d-=cards.length;
  c.style.setProperty('--offset',Math.max(-3,Math.min(3,d)));
  c.dataset.depthHidden=String(Math.abs(d)>3);
  c.style.setProperty('--abs',Math.min(3,Math.abs(d)));
  c.style.zIndex=String(20-Math.abs(d));
  c.dataset.active=String(i===active);
  c.dataset.distance=String(d);
  c.dataset.passed=String(d<0);
  c.style.zIndex=String(d<0?22+Math.abs(d):20-Math.abs(d));
  c.querySelector('a').tabIndex=i===active?0:-1;
  c.setAttribute('aria-label',`${i+1} of ${cards.length}: ${c.querySelector('h2').textContent}`);
 });
 tabs.forEach((t,i)=>t.setAttribute('aria-current',i===active?'true':'false'));
 if(innerWidth<=700){const nav=document.querySelector('.card-index'),n=nav.getBoundingClientRect(),b=tabs[active].getBoundingClientRect();nav.scrollLeft+=b.left-n.left-(n.width-b.width)/2}
 if(innerWidth>700){const nav=document.querySelector('.card-index'),n=nav.getBoundingClientRect(),b=tabs[active].getBoundingClientRect();if(b.top<n.top)nav.scrollTop+=b.top-n.top;if(b.bottom>n.bottom)nav.scrollTop+=b.bottom-n.bottom}
 count.textContent=String(active+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
 document.querySelector('#phone-position').textContent=count.textContent;
 if(innerWidth<=700&&!railUpdating){rail.scrollTo({left:cards[active].offsetLeft-16,behavior:reduced.matches||!announce?'instant':'smooth'})}
 if(announce)document.querySelector('#announce').textContent=`Card ${active+1} of ${cards.length}. ${cards[active].querySelector('h2').textContent}`;
}
function cycle(delta){clearTimeout(riffleTimer);if(comparison.open)return;if(closing&&!dialog.open){pendingActive=((pendingActive??active)+delta+cards.length)%cards.length;return}if(dialog.open||opening||closing)return;active=(active+delta+cards.length)%cards.length;draw()}
function select(index){clearTimeout(riffleTimer);if(comparison.open)return;if(closing&&!dialog.open){pendingActive=index;return}if(dialog.open||opening||closing)return;active=index;draw()}
document.querySelector('#previous').onclick=()=>cycle(-1);
document.querySelector('#next').onclick=()=>cycle(1);
tabs.forEach(t=>t.onclick=()=>select(Number(t.dataset.index)));

async function openCard(index){
 if(dialog.open||closing||opening||comparison.open)return;
 clearTimeout(riffleTimer);
 opening=true;
 pendingActive=null;
 active=index;draw(false);origin=cards[index].querySelector('a');
 const source=cards[index];
 
 const info=window.catalogData[index];
 document.querySelector('#detail-title').textContent=info.cardTitle;
 for(const k of ['category','status','summary','compactRole','scope'])dialog.querySelector(`[data-field="${k}"]`).textContent=info[k];
 dialog.querySelector('[data-field="status"]').classList.toggle('draft',['DRAFT SPEC','DRAFT PLAN','PROPOSED','PROTOTYPE','BUILT','EVOLVED','IN PROGRESS','NEXT'].includes(info.stamp));
 updateImage();
 dialog.querySelector('figure>img').alt=info.figure;
 dialog.querySelector('.trace-evidence').hidden=info.id!=='ladder';
 dialog.querySelector('figure').classList.toggle('ladder-figure',info.id==='ladder');
 dialog.querySelector('figcaption').textContent=info.figure;
 const reviewQuery='';
 dialog.querySelector('.case-link').href=info.id+'.html'+reviewQuery;
 dialog.querySelector('.case-link').textContent=info.action+' ↗';
 dialog.querySelector('.evidence-link').href=info.id+'.html'+reviewQuery+'#evidence';
 window.renderManagerEye(info);
 let lift;
 if(!reduced.matches&&innerWidth>700){
  const base=getComputedStyle(source).transform;
  lift=source.animate([{transform:base},{transform:base+' translateY(-190px)'}],{duration:240,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'});
  await lift.finished;
 }
 const from=source.getBoundingClientRect();
 dialog.showModal();
 lift?.cancel();
 const to=dialog.getBoundingClientRect();
 if(!reduced.matches)dialog.animate([
  {transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(${from.width/to.width},${from.height/to.height}) rotate(-1deg)`,opacity:.7},
  {transform:'translate(0,0) scale(1)',opacity:1}
 ],{duration:innerWidth<=700?240:300,easing:'cubic-bezier(.18,.72,.15,1)'});
 opening=false;
 document.querySelector('#close-detail').focus({preventScroll:true});
}
async function closeCard(){
 if(!dialog.open||closing)return;closing=true;
 clearTimeout(riffleTimer);
 if(!reduced.matches){
  const to=cards[active].getBoundingClientRect(),from=dialog.getBoundingClientRect();
  await dialog.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${to.x-from.x}px,${to.y-from.y-(innerWidth>700?190:0)}px) scale(${to.width/from.width},${to.height/from.height})`,opacity:.6}],{duration:innerWidth<=700?240:300,easing:'ease-in'}).finished;
 }
 dialog.close();
 if(!reduced.matches&&innerWidth>700){const card=cards[active],base=getComputedStyle(card).transform;await card.animate([{transform:base+' translateY(-190px)'},{transform:base}],{duration:240,easing:'ease-out'}).finished}
 clearTimeout(riffleTimer);closing=false;
 if(pendingActive!==null){active=pendingActive;pendingActive=null;draw();cards[active].querySelector('a').focus({preventScroll:true})}
 else origin?.focus({preventScroll:true});
}
document.querySelector('#close-detail').onclick=closeCard;
dialog.addEventListener('cancel',e=>{e.preventDefault();closeCard()});
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)closeCard()}});
cards.forEach((c,i)=>c.querySelector('a').addEventListener('click',e=>{
 e.preventDefault();if(suppressClick){suppressClick=false;return}if(i!==active){select(i);return}openCard(i);
}));
document.querySelector('#open-active').onclick=()=>openCard(active);
document.querySelector('#drawer-pull').onclick=()=>openCard(active);
document.querySelectorAll('[data-tab]').forEach(t=>{
 t.onclick=()=>select(Number(t.dataset.tab));
 // Only actual pointer movement riffles: moving cards must not reselect under a still pointer.
 t.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||reduced.matches||dialog.open||opening||closing)return;clearTimeout(riffleTimer);riffleTimer=setTimeout(()=>select(Number(t.dataset.tab)),150)});
 t.addEventListener('pointerleave',()=>clearTimeout(riffleTimer));
});
stack.addEventListener('wheel',e=>{
 if(innerWidth<=700)return;
 if(dialog.open||Math.abs(e.deltaY)<8)return;
 e.preventDefault();const now=performance.now();
 if(now-lastWheel<220)return;
 wheelDelta+=e.deltaY;
 if(Math.abs(wheelDelta)>=80){lastWheel=now;cycle(Math.sign(wheelDelta));wheelDelta=0}
},{passive:false});
stack.addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType!=='mouse'||dialog.open)return;
 const b=stack.getBoundingClientRect();
 stack.style.setProperty('--lean-x',`${(e.clientX-b.x-b.width/2)/b.width*6}deg`);
 stack.style.setProperty('--lean-y','0deg');
});
stack.addEventListener('pointerleave',()=>{stack.style.setProperty('--lean-x','0deg');stack.style.setProperty('--lean-y','0deg')});
stack.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,type:e.pointerType};suppressClick=false});
stack.addEventListener('pointerup',e=>{
 if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,type=down.type;down=null;
 if(innerWidth<=700&&type==='touch')return;
 if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)){suppressClick=true;cycle(dx>0?-1:1)}
});
stack.addEventListener('pointercancel',()=>{down=null});
// Native link dragging cancels pointerup before the catalog can recognize a swipe.
stack.addEventListener('dragstart',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
 if(dialog.open||comparison.open||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();cycle(1)}
 if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();cycle(-1)}
 if(e.key==='Home'){e.preventDefault();select(0)}
 if(e.key==='End'){e.preventDefault();select(cards.length-1)}
});
function settleRail(){
 if(innerWidth>700||dialog.open||opening||closing)return;
 let best=0,distance=Infinity;
 cards.forEach((card,i)=>{const d=Math.abs(card.offsetLeft-16-rail.scrollLeft);if(d<distance){distance=d;best=i}});
 if(best!==active){railUpdating=true;active=best;draw();railUpdating=false}
}
if('onscrollend' in rail)rail.addEventListener('scrollend',settleRail);
else rail.addEventListener('scroll',()=>{clearTimeout(railTimer);railTimer=setTimeout(settleRail,120)},{passive:true});
window.addEventListener('resize',()=>draw(false));
document.querySelector('#compare-open').addEventListener('click',e=>{e.preventDefault();comparison.showModal();document.querySelector('#compare-close').focus()});
document.querySelector('#compare-close').onclick=()=>comparison.close();
document.querySelectorAll('[data-compare-tab]').forEach(button=>button.onclick=()=>{
 const selected=button.dataset.compareTab;
 document.querySelectorAll('[data-compare-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 document.querySelectorAll('#compare [data-compare-panel]').forEach(p=>p.hidden=p.dataset.comparePanel!==selected);
});
window.catalogState=()=>({active,id:cards[active].dataset.id,open:dialog.open,comparisonOpen:comparison.open,reducedMotion:reduced.matches,rail:innerWidth<=700?{left:rail.scrollLeft,snap:getComputedStyle(rail).scrollSnapType}:null});
draw(false);
