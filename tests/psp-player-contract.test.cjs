const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync(process.argv[2] || require('node:path').join(__dirname, '../assets/psp-shared-player.js'),'utf8');
class E {
  constructor(tag='div', cls=''){this.tag=tag;this.className=cls;this.children=[];this.parent=null;this.listeners={};this.dataset={};this.style={};this.attrs={};this.textContent='';}
  matches(sel){return sel.split(',').some(s=>{if(s==='a.wdoc[data-kind="audio"]')return this.tag==='a'&&this.className.includes('wdoc')&&this.dataset.kind==='audio';return s===this.tag||s===('.'+this.className)||s===(this.tag+'.'+this.className);});}
  closest(sel){return this.matches(sel)?this:this.parent?.closest(sel)||null;}
  addEventListener(s,f,c=false){(this.listeners[s]||=[]).push({f,c});}
  setAttribute(k,v){this.attrs[k]=v;}
  append(...children){for(const c of children){this.children.push(c);c.parent=this;}}
  insertBefore(c,ref){let i=this.children.indexOf(ref);if(i<0)throw new Error('bad ref');this.children.splice(i,0,c);c.parent=this;}
  after(c){const p=this.parent;p.children.splice(p.children.indexOf(this)+1,0,c);c.parent=p;}
  remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null;}}
  querySelectorAll(sel){return this.children.flatMap(c=>[...(c.matches(sel)?[c]:[]),...c.querySelectorAll(sel)]);}
  querySelector(sel){return this.querySelectorAll(sel)[0]||null;}
  focus(){this.focused=true;}
  pause(){this.paused=true;}
  click(){dispatch(this,'click');}
}
const doc=new E('document');doc.head=new E('head');doc.append(doc.head);doc.createElement=t=>new E(t);
const win=new E('window');doc.parent=win;
function dispatch(target,type,key){const e={target,type,key,stopped:false,prevented:false,preventDefault(){this.prevented=true;},stopPropagation(){this.stopped=true;},stopImmediatePropagation(){this.stopped=true;}};const path=[];for(let t=target;t;t=t.parent)path.push(t);for(const t of [...path].reverse()){for(const l of t.listeners[type]||[])if(l.c){l.f(e);if(e.stopped)return e;}}for(const t of path){for(const l of t.listeners[type]||[])if(!l.c){l.f(e);if(e.stopped)return e;}}return e;}
const root=new E('main');doc.append(root);
let legacy=0;
const gal=new E('figure','gvid');gal.dataset.fid='1rrk0YFfWikI2E5zgF0Gi69Kqz-i8PPY8';const img=new E('span','gimg'),cap=new E('figcaption','gcap');cap.textContent='Mapped gallery';gal.append(img,cap);root.append(gal);gal.addEventListener('click',()=>legacy++);gal.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key))legacy++;});
const story=new E('a','wvid');story.dataset.vid='1q4-K_t-mPmWxk7b9TWDG15wT9ENoLPJw';story.textContent='Story';root.append(story);
const unmapped=new E('a','wvid');unmapped.dataset.vid='unknown';root.append(unmapped);unmapped.addEventListener('click',()=>legacy++);
const audio=new E('a','wdoc');audio.dataset.kind='audio';audio.dataset.fid='voice-note';root.append(audio);audio.addEventListener('click',()=>legacy++);
vm.runInNewContext(code,{document:doc,Element:E,addEventListener:win.addEventListener.bind(win),encodeURIComponent});
dispatch(gal,'click');let panel=gal.querySelector('.psp-media-panel');assert.ok(panel);assert.equal(img.style.display,'none');assert.equal(legacy,0);assert.ok(panel.querySelector('iframe').src.includes('wbLg6hNnILg'));
let close=panel.querySelector('button');dispatch(close,'keydown','Enter');assert.equal(legacy,0,'nested keyboard must not reopen legacy Drive');dispatch(close,'click');assert.equal(legacy,0,'close must not reopen legacy Drive');assert.equal(gal.querySelector('.psp-media-panel'),null);assert.equal(img.style.display,'');assert.equal(gal.focused,true);
dispatch(gal,'click');dispatch(story,'click');assert.equal(gal.querySelector('.psp-media-panel'),null);assert.equal(root.querySelectorAll('.psp-media-panel').length,1);assert.equal(story.style.display,'none');dispatch(story,'keydown','Escape');assert.equal(root.querySelectorAll('.psp-media-panel').length,0);assert.equal(story.style.display,'');
dispatch(story,'click');dispatch(unmapped,'click');assert.equal(root.querySelectorAll('.psp-media-panel').length,0);assert.equal(legacy,1,'legacy unmapped fallback retained');dispatch(audio,'click');assert.equal(legacy,2,'voice note fallback retained');
dispatch(story,'click');dispatch(win,'hashchange');assert.equal(root.querySelectorAll('.psp-media-panel').length,0);
console.log('PASS: gallery close and keyboard isolation, single active mapped player, Escape/focus, hash navigation, unmapped video and audio fallback (simulated DOM).');
