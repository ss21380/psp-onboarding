/* Scoped progressive enhancements for Sean, Moe, CJ and Kevin. No analytics or submissions. */
(function(){
'use strict';
const sections=Array.from(document.querySelectorAll('[data-bx-section]'));
const nav=document.querySelector('[data-bx-index]');
if(nav&&sections.length){
 const links=sections.map((section,i)=>{
  const a=document.createElement('a');a.href='#'+section.id;
  a.textContent=String(i+1).padStart(2,'0')+' · '+(section.dataset.bxSection||section.querySelector('h2')?.textContent||section.id);nav.append(a);return a;
 });
 sections.forEach((section,i)=>{
  const turn=document.createElement('div');turn.className='bx-turn';
  const prev=document.createElement(i?'a':'span');prev.textContent=i?'← Previous':'First stop';if(i)prev.href='#'+sections[i-1].id;
  const next=document.createElement('a');next.textContent=i===sections.length-1?'Back to index ↑':'Next →';next.href=i===sections.length-1?'#journey-index':'#'+sections[i+1].id;
  const counter=document.createElement('span');counter.textContent=(i+1)+' / '+sections.length;
  turn.append(prev,counter,next);section.append(turn);
 });
 const active=()=>{const visible=sections.reduce((winner,section,i)=>section.getBoundingClientRect().top<=180?i:winner,0);links.forEach((a,i)=>i===visible?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));};
 addEventListener('scroll',active,{passive:true});addEventListener('hashchange',active);active();
}
const gallery=[];
function addImage(img){
 if(img.closest('button')||img.dataset.bxIgnore!==undefined)return;
 const trigger=document.createElement('button');trigger.type='button';trigger.className='bx-zoom';
 trigger.setAttribute('aria-label','Enlarge '+(img.alt||'image'));img.parentNode.insertBefore(trigger,img);trigger.append(img);
 if(!img.loading)img.loading='lazy';
 const index=gallery.length;
 gallery.push({trigger,get src(){return img.dataset.bxFull||img.currentSrc||img.src;},get alt(){return img.alt||'Artwork';},get caption(){return img.closest('figure')?.querySelector('figcaption')?.textContent?.trim()||img.alt||'Artwork';}});
 trigger.addEventListener('click',()=>open(index,trigger));
}
const dialog=document.createElement('dialog');dialog.className='bx-gallery-dialog';dialog.setAttribute('aria-label','Expanded artwork viewer');
dialog.innerHTML='<div class="bx-viewer-top"><span class="bx-viewer-title"></span><button type="button" class="bx-btn bx-close" aria-label="Close expanded artwork">Close ×</button></div><img alt=""><a class="bx-fallback" hidden target="_blank" rel="noopener">Open original image if preview fails ↗</a><div class="bx-viewer-bottom"><button type="button" class="bx-btn bx-prev" aria-label="Previous image">← Back</button><span class="bx-count" aria-live="polite"></span><button type="button" class="bx-btn bx-next" aria-label="Next image">Next →</button></div>';
document.body.append(dialog);
const viewer=dialog.querySelector('img'),close=dialog.querySelector('.bx-close'),prev=dialog.querySelector('.bx-prev'),next=dialog.querySelector('.bx-next'),fallback=dialog.querySelector('.bx-fallback');
let active=0,returnFocus=null,swipe=null;
function render(){
 const item=gallery[active];if(!item)return;
 viewer.alt=item.alt;fallback.hidden=true;viewer.hidden=false;viewer.src=item.src;fallback.href=item.src;
 dialog.querySelector('.bx-viewer-title').textContent=item.caption;
 dialog.querySelector('.bx-count').textContent=(active+1)+' / '+gallery.length;
}
function open(index,trigger){active=index;returnFocus=trigger;render();if(typeof dialog.showModal==='function'){dialog.showModal();}else{dialog.setAttribute('open','');}document.body.classList.add('bx-dialog-open');close.focus();}
function hide(){if(typeof dialog.close==='function'&&dialog.open)dialog.close();else{dialog.removeAttribute('open');restore();}}
function restore(){document.body.classList.remove('bx-dialog-open');viewer.removeAttribute('src');returnFocus?.focus({preventScroll:true});returnFocus=null;}
function step(direction){if(!gallery.length)return;active=(active+direction+gallery.length)%gallery.length;render();}
viewer.addEventListener('error',()=>{if(dialog.open){viewer.hidden=true;fallback.hidden=false;}});
close.addEventListener('click',hide);prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
dialog.addEventListener('close',restore);dialog.addEventListener('cancel',event=>{event.preventDefault();hide();});
dialog.addEventListener('click',function(event){if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)hide();}});
dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();event.stopPropagation();step(event.key==='ArrowLeft'?-1:1);}else if(event.key==='Escape'){event.preventDefault();event.stopPropagation();hide();}});
viewer.addEventListener('touchstart',event=>{swipe=event.changedTouches[0].clientX;},{passive:true});
viewer.addEventListener('touchend',event=>{if(swipe!==null){const dx=event.changedTouches[0].clientX-swipe;if(Math.abs(dx)>45)step(dx<0?1:-1);swipe=null;}},{passive:true});
document.querySelectorAll('[data-bx-gallery] img, img[data-bx-gallery]').forEach(addImage);
document.querySelectorAll('[data-bx-checklist]').forEach(list=>{const boxes=Array.from(list.querySelectorAll('input[type=checkbox]'));const progress=list.parentElement.querySelector('[data-bx-progress]');const update=()=>{if(progress)progress.textContent=boxes.filter(x=>x.checked).length+' / '+boxes.length+' discussion points marked for this visit';};list.addEventListener('change',update);update();});
document.querySelectorAll('[data-bx-choice]').forEach(group=>{const output=group.parentElement.querySelector('[data-bx-output]');group.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{group.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===button)));if(output)output.textContent=button.dataset.message||'';}));});
})();
