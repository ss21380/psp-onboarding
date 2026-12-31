/* PSP shared inline player: source-to-stream registry, staged migration.
   Unmapped cards keep their existing playback path until Muse verifies replacements. */
(() => {
  'use strict';
  const registry = {
  "1rrk0YFfWikI2E5zgF0Gi69Kqz-i8PPY8": {
    "type": "youtube",
    "id": "wbLg6hNnILg"
  },
  "1q4-K_t-mPmWxk7b9TWDG15wT9ENoLPJw": {
    "type": "youtube",
    "id": "r7lxBMBHf_I"
  },
  "1ntlHfTVaPQx5gjDOF1KqTMbJaGBc57y_": {
    "type": "youtube",
    "id": "kZR46cQwPeI"
  },
  "15hYGae41c70JFiOPUaYRm9XmBzGrx9RJ": {
    "type": "youtube",
    "id": "LarG3NcMfm8"
  },
  "1OCgzboTIlPETWsNdtW_WOLmCi374uyiT": {
    "type": "youtube",
    "id": "YmyW7GS-ItY"
  },
  "1b7yEL1VikUThfjqiJIW2eRDRzwR07e4Y": {
    "type": "youtube",
    "id": "n7hJsycMkAA"
  },
  "1F06n8tXQhs6UPaCLcWzKD_9D8LL7_hpK": {
    "type": "youtube",
    "id": "kK5GyIkotZs"
  },
  "1AliW-7CNSdP0pUcAjUhvWcg5W5c2-ctb": {
    "type": "youtube",
    "id": "tWI99Ecldmc"
  },
  "13r17FXEqJ7kFLd0nVCG7BKPLylTbnvnM": {
    "type": "youtube",
    "id": "7bdDQ1qzdZ8"
  }
};
  let active = null;
  const css = document.createElement('style');
  css.textContent = `
    .ivid{box-sizing:border-box;width:100%;min-width:0;margin:.6rem 0}
    .ivid-frame{position:relative;display:block;width:100%;aspect-ratio:16/9;background:#090909;border-radius:10px;overflow:hidden}
    .ivid-frame iframe,.ivid-frame video{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:contain}
    .ivid-frame.iaud-frame{aspect-ratio:auto;height:170px}
    .psp-media-panel{box-sizing:border-box;width:100%;min-width:0;margin:.6rem 0}
    .psp-media-frame{position:relative;width:100%;aspect-ratio:16/9;background:#090909;border-radius:10px;overflow:hidden}
    .psp-media-frame video,.psp-media-frame iframe{position:absolute;inset:0;display:block;width:100%;height:100%;border:0;object-fit:contain}
    .psp-media-panel audio{display:block;width:100%}
    .psp-media-bar{display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap;padding-top:.5rem}
    .psp-media-bar button{font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:8px;padding:.45rem .8rem;cursor:pointer}
    .psp-media-status{font-size:.85rem;opacity:.85}
  `;
  document.head.append(css);
  function close(restoreFocus=false) {
    if (!active) return;
    const { trigger, hidden, panel } = active;
    active = null;
    panel.querySelectorAll('audio,video').forEach(el => el.pause());
    panel.querySelectorAll('iframe').forEach(el => el.src = 'about:blank');
    panel.remove(); hidden.style.display = '';
    trigger.setAttribute('aria-expanded','false');
    if (restoreFocus) trigger.focus({preventScroll:true});
  }
  function closeLegacy() {
    document.querySelectorAll('.ivid .ivid-close').forEach(button => button.click());
  }
  function handle(event) {
    if (event.type === 'keydown' && !['Enter',' '].includes(event.key)) return;
    const target=event.target;
    if (!(target instanceof Element) || target.closest('.psp-media-panel,.ivid')) return;
    const trigger=target.closest('a.wvid,figure.gvid,a.wdoc[data-kind="audio"]');
    if (!trigger) return;
    const id=trigger.dataset.vid||trigger.dataset.fid;
    const audio=trigger.matches('a.wdoc[data-kind="audio"]');
    const item=registry[id];
    close();
    closeLegacy();
    if (!item) return; // Do not break unmapped original media.
    if ((audio && item.type!=='audio') || (!audio && !['youtube','video'].includes(item.type))) return;
    event.preventDefault();event.stopImmediatePropagation();
    const panel=document.createElement('div');panel.className='psp-media-panel';
    // Mapped gallery panels live inside figure.gvid. Keep nested controls from
    // bubbling into its legacy click/keydown listeners, including after close.
    panel.addEventListener('click',event=>event.stopPropagation());
    panel.addEventListener('keydown',event=>event.stopPropagation());
    const bar=document.createElement('div');bar.className='psp-media-bar';
    const status=document.createElement('span');status.className='psp-media-status';status.setAttribute('role','status');
    const btn=document.createElement('button');btn.type='button';btn.textContent='Close player';btn.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();close(true);});
    const label=trigger.querySelector('.gcap')?.textContent||trigger.textContent.trim();
    const hidden=trigger.matches('figure')?(trigger.querySelector('.gimg')||trigger):trigger;
    if (item.type==='youtube') {
      const frame=document.createElement('div');frame.className='psp-media-frame';
      const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(item.id)+'?rel=0&playsinline=1&autoplay=1';
      iframe.title=label;iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.allowFullscreen=true;
      // iframe load alone does not indicate media playback. Keep an honest,
      // persistent recovery hint instead of asserting that a stream is ready.
      status.textContent='If playback stalls, close and retry or use the original in Your Files.';
      iframe.addEventListener('error',()=>status.textContent='Player failed to load. Close and retry or use the original in Your Files.');
      frame.append(iframe);panel.append(frame);
    } else {
      const media=document.createElement(audio?'audio':'video');media.controls=true;media.preload='metadata';media.src=item.url;media.setAttribute('aria-label',label);
      if (audio) panel.append(media); else {media.playsInline=true;const frame=document.createElement('div');frame.className='psp-media-frame';frame.append(media);panel.append(frame);}
      media.addEventListener('error',()=>status.textContent='Playback not available. Use the original in Your Files.');
    }
    bar.append(status,btn);panel.append(bar);
    if (trigger.matches('figure')&&hidden!==trigger) trigger.insertBefore(panel,trigger.querySelector('.gcap'));else trigger.after(panel);
    hidden.style.display='none';trigger.setAttribute('aria-expanded','true');
    active={trigger,hidden,panel};btn.focus({preventScroll:true});
  }
  document.addEventListener('click',handle,true);
  document.addEventListener('keydown',handle,true);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&active){event.preventDefault();close(true);}},true);
  addEventListener('hashchange',()=>{close();closeLegacy();});
})();
