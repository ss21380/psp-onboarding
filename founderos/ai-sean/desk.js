'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const button = (a,t,i,style='outline') => '<button type="button" data-action="'+a+'" class="'+style+'">'+(i ? icon(i):'')+t+'</button>';
  const options = xs => xs.map(x=>'<option>'+esc(x)+'</option>').join('');
  function today(){
    const t=new Date();
    return new Date(t.getTime()-t.getTimezoneOffset()*60000).toISOString().slice(0,10);
  }
  const views = [['queue','box','Review queue'],['calls','clock','Sean’s calls'],['needs','flag','Needs Sean'],['scores','chart','How close?'],['history','clock','History']];
  const scored = ['Match','Partial','Miss'];
  const examples = () => [
    {type:'Prediction',result:'Open',project:'Studio',q:'Which opening should lead the film?',pick:'Open on the empty stage. Let the crowd fill the frame on the first drum hit.',confidence:'Medium',why:'The contrast gives the first beat a visual payoff. In the last studio demo, the wide shot made the change easier to read.',next:'If the silence feels like a delay on a phone, try the drum hit on the first frame.',context:'Fictional concert teaser · Opening A or B'},
    {type:'Prediction',result:'Open',project:'Product',q:'Should the prototype include a tutorial?',pick:'Start with one inline hint on the first empty screen.',confidence:'Low',why:'The last test showed that new visitors found the controls once the first step was clear.',next:'Watch the first action. If people still hesitate, test a guided introduction.'},
    {type:'Prediction',result:'Open',project:'Design',q:'Which type treatment works at a distance?',pick:'Use the bold wordmark with a clean background.',confidence:'Medium',why:'The earlier mockup was easiest to read at thumbnail size. A quieter version could suit the printed program.',next:'Compare both versions at the smallest expected viewing size.'},
    {type:'Sean’s call',project:'Studio',q:'Which camera angle shows the change?',answer:'Use the wide shot for the lighting transition.',why:'Both sides of the stage need to be visible.',next:'For a change in scale, show both states in the same frame.'},
    {type:'Sean’s call',project:'Product',q:'Where should the first hint appear?',answer:'Show the hint inside the empty list.',why:'The next action was easy to miss without an example.'},
    {type:'Sean’s call',project:'Design',q:'Which logo reads best on a small screen?',answer:'Keep the bold wordmark for small previews.',why:'The light version disappeared at thumbnail size.'},
    {type:'Needs Sean',project:'Studio',q:'Is the festival cut ready for final sign-off?',context:'A fictional final review. No version has been approved.',next:'Check the final cut and its credits.'},
    {type:'Prediction',project:'Design',q:'How should the printed guide open?',pick:'Start with a full-page map.',confidence:'Medium',answer:'Use the map and add a short key below it.',result:'Partial',next:'Allow room for a key when the map uses symbols.'},
    {type:'Prediction',project:'Product',q:'Where should visitors find help?',pick:'Put help beside the settings menu.',confidence:'Low',answer:'Put help beside the settings menu.',result:'Match',next:'Test this placement with new visitors.'}
  ];
  // An optional owner bookmark can point to a Notion page. It cannot grant access.
  // Its fragment stays out of the public repository and the server request.
  const id = new URLSearchParams(location.hash.slice(1)).get('notion');
  if (id && /^[a-f0-9]{32}$/i.test(id)) {
    $('notion').href='https://app.notion.com/p/'+id;
    $('notion').hidden=false;
    try { history.replaceState(null,'',location.pathname+location.search); } catch {}
  }
  const notebook = () => $('notion').hidden ? '' : '<a target="_blank" rel="noopener noreferrer" href="'+$('notion').href+'">Open private notebook '+icon('up')+'</a>';
  let demo=true, rows=examples(), view='queue', selected=0, filtered=[], timeout, pending=null, handoff='';
  const fit = (r,v) => {
    if(v==='queue') return r.type==='Prediction' && r.result==='Open';
    if(v==='calls') return r.type==='Sean’s call';
    if(v==='history') return true;
    if(v==='needs') return r.type==='Needs Sean';
    return r.type==='Prediction' && scored.includes(r.result) && r.pick && r.answer;
  };
  function flash(t){
    clearTimeout(timeout);$('toast').textContent=t;
    timeout=setTimeout(()=>$('toast').textContent='',3600);
  }
  function render(){
    $('nav').innerHTML=views.map(([v,i,label])=>'<button data-view="'+v+'" aria-pressed="'+(v===view)+'">'+icon(i)+label+
        (v==='queue'||v==='needs'?'<span class="count">'+rows.filter(r=>fit(r,v)).length+'</span>':'')+'</button>').join('');
    $('mode').textContent=demo?'Example data':'Local session';
    $('mode').classList.toggle('local',!demo);
    $('note').textContent=(demo?'Fictional examples. ':'Local data. ')+'Changes stay in this tab until you clear or reload it. Nothing syncs to Notion.';
    $('sourceButton').textContent=demo?'Load records':'Manage data';
    $('reset').textContent=demo?'Reset demo':'Clear session';
    list();
  }
  function list(){
    const q=$('search').value.trim().toLowerCase();
    filtered=rows.reduce((ids,r,i)=>{
      if(fit(r,view) && Object.values(r).join(' ').toLowerCase().includes(q)) ids.push(i);
      return ids;
    },[]);
    if(!filtered.includes(selected)) selected=filtered[0];
    $('stats').hidden=view!=='scores';
    $('stats').innerHTML=view!=='scores'?'':['Compared',...scored].map((s,k)=>'<div>'+s+'<strong>'+filtered.filter(i=>!k||rows[i].result===s).length+'</strong></div>').join('');
    const topics=[...new Set(rows.map(r=>r.project))];
    $('list').innerHTML=filtered.map(i=>{
      const r=rows[i];
      const label=r.type==='Superseded'?'Superseded':view==='scores'?r.result:view==='history'?(r.result||r.type):r.recorded || (demo?'Example':'');
      return '<button class="ticket" data-index="'+i+'" data-tone="'+(topics.indexOf(r.project)%4)+'" aria-current="'+(selected===i)+'"><span class="row"><span class="topic">'+esc(r.project)+'</span><span class="date">'+esc(label)+'</span></span><b>'+esc(r.q)+'</b></button>';
    }).join('') || '<p class="empty">'+(q?'No matching decisions.':'No records in this view.')+'</p>';
    detail();
  }
  function detail(){
    const r=rows[selected],el=$('detail');
    if(!r){
      const msg={queue:'No predictions are waiting for a response.',calls:'There are no recorded decisions here yet.',scores:'No predictions have a scored response yet.',needs:'Nothing needs your sign-off here.',history:'No records yet.'};
      el.innerHTML=$('search').value.trim()?'<h2>Try a different search</h2>'+button('clear','Clear search','x'):
        '<h2>'+msg[view]+'</h2><p>Only an explicit answer to the original question can resolve a prediction.</p>'+button('new','New decision','plus','primary');
      return;
    }
    const tag=view==='scores'?r.result:r.type==='Superseded'?'Superseded':view==='queue'&&r.confidence?r.confidence+' confidence':'';
    const style=/High|Match/.test(tag)?'good':/Low|Miss|Superseded/.test(tag)?'weak':'';
    const title={queue:'Open prediction',calls:r.type,needs:'Your review',scores:'Comparison',history:r.type+(r.result?' · '+r.result:'')}[view];
    let html='<div class="row"><span class="kicker">'+esc(title)+'</span>'+(tag?'<span class="confidence '+style+'">'+esc(tag)+'</span>':'')+'</div><h2>'+esc(r.q)+'</h2>';
    const card=(label,text,actual=false)=>'<div class="answer '+(actual?'actual':'')+'"><div class="answer-head">'+icon(actual?'check':'star')+label+'</div><p>'+esc(text)+'</p></div>';
    const paragraph=(title,t)=>t?'<h3>'+title+'</h3><p>'+esc(t)+'</p>':'';
    if(r.pick) html+=card('AI Sean’s pick',r.pick);
    if(r.answer) html+=card('Sean’s answer',r.answer,true);
    if(view==='needs') html+=paragraph('Context',r.context);
    if(r.priorNote) html+=paragraph('Original review note',r.priorNote);
    html+=paragraph(view==='queue'?'Why this pick':'Evidence',r.why)+paragraph(view==='queue'?'What to check':'Next time',r.next);
    if(r.recorded&&view==='history') html+='<div class="meta">Recorded · '+esc(r.recorded)+'</div>';
    if(r.context&&view!=='needs') html+='<details><summary>Context and version</summary><p>'+esc(r.context)+'</p></details>';
    if(r.responded) html+='<div class="meta">Responded · '+esc(r.responded)+'</div>';
    html+='<div class="actions">';
    if(view==='queue'||view==='needs') html+=button('answer','Record answer','pen','primary');
    html+=button('copy',view==='queue'?'Copy for review':'Copy decision','copy')+notebook()+'</div>';
    el.innerHTML=html;
  }
  function change(v,i){
    view=v;selected=i;$('search').value='';render();
    $('list').scrollTop=0;$('list').scrollLeft=0;
    const nav=$('nav').querySelector('[aria-pressed=true]');
    if(nav&&$('nav').scrollWidth>$('nav').clientWidth) $('nav').scrollLeft=nav.offsetLeft-$('nav').offsetLeft-10;
  }
  function modal(title,html){
    $('toast').textContent='';
    $('contents').innerHTML='<h2 id="modalTitle">'+title+'</h2>'+html;
    $('error').textContent='';
    if(!$('modal').open) $('modal').showModal();
    for(const field of $('contents').querySelectorAll('input,textarea')){
      field.setAttribute('autocomplete','off');field.spellcheck=false;
    }
    const first=$('contents').querySelector('input:not([type=file]),textarea,button');
    if(first) first.focus();
  }
  function close(){
    $('modal').close();$('contents').textContent='';pending=null;handoff='';
  }
  function fail(t){$('error').textContent=t}
  function summary(r){
    return [r.type==='Superseded'?'Historical only · Superseded':'',r.project+' — '+r.q,r.context,r.pick&&'Prediction · '+r.pick,r.confidence&&'Confidence · '+r.confidence,
      r.why&&'Evidence · '+r.why,r.answer&&'Answer · '+r.answer,scored.includes(r.result)&&'Result · '+r.result,
      r.priorNote&&'Original review note · '+r.priorNote,r.next&&'Review note · '+r.next,r.recorded&&'Recorded · '+r.recorded,r.responded&&'Responded · '+r.responded].filter(Boolean).join('\n');
  }
  async function copy(t){
    try{
      await navigator.clipboard.writeText(t);
      if($('modal').open) $('error').textContent='Copied. Paste it into your private workspace.';
      else flash('Copied to clipboard');
    } catch {
      modal('Copy this text','<textarea id="manual" readonly rows="9" aria-label="Text to copy">'+esc(t)+'</textarea><div class="actions">'+button('close','Done','check')+'</div>');
      $('manual').select();
    }
  }
  function guide(){
    modal('How it works','<h3>1 · Check the record</h3><p>Load a Notion CSV, or explore the fictional examples. A matching decision takes priority over a new prediction.</p><h3>2 · Make a prediction</h3><p>New decision looks for related calls by keyword. Copy the question into your private AI Sean chat for judgment. Enter its pick before you answer.</p><h3>3 · Compare the answer</h3><p>Score only a clear response to that version. Copy the comparison into your private workspace to keep it. A prediction never grants approval.</p><div class="actions">'+button('load','Load records','load','primary')+notebook()+'</div>');
  }
  function load(){
    modal('Use your own records','<p>Export Decisions and predictions from Notion as CSV with all properties, including Prediction, Result and Sean’s answer. Choose the unzipped CSV below.</p><p>Only this tab reads the file. Loading replaces the current session. Reloading removes your changes.</p><label>Notion CSV<input id="file" type="file" accept=".csv,text/csv"></label><div class="actions">'+button('import','Load CSV','load','primary')+notebook()+'</div>');
  }
  // Parse quoted CSV, including embedded commas, line breaks and doubled quotes.
  function parse(text){
    const rows=[], line=[];
    let cell='', quoted=false;
    text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    for(let i=0;i<=text.length;i++){
      const ch=text[i]??'\n';
      if(ch==='"'){
        if(quoted&&text[i+1]==='"'){cell+='"';i++;}
        else quoted=!quoted;
      }else if(!quoted&&(ch===','||ch==='\n')){
        line.push(cell.trim());cell='';
        if(line.length>125) throw Error('Too many columns. Check the CSV format.');
        if(ch==='\n'){if(line.some(Boolean))rows.push(line.splice(0));else line.length=0;}
      }else cell+=ch;
    }
    if(quoted||!rows.length||rows.length>5001) throw Error('Use a complete CSV of up to 5,000 records.');
    const normalize=s=>s.replace(/’/g,"'").trim().toLowerCase();
    const keys=rows.shift().map(normalize);
    if(!['question','type'].every(k=>keys.includes(k))) throw Error('Choose the History CSV with Question and Type columns.');
    const records=rows.map(a=>{
      const get=key=>a[keys.indexOf(key)]||'';
      const type=['Prediction','Sean’s call','Needs Sean','Superseded'].find(t=>normalize(t)===normalize(get('type')));
      return {type,project:get('project')||'General',q:get('question'),pick:get('prediction'),answer:get("sean's answer"),
        confidence:get('confidence'),result:get('result'),why:get('evidence'),next:get('next time'),context:get('context'),
        recorded:get('recorded'),responded:get('responded')};
    });
    const valid=records.filter(r=>r.q&&r.type&&(r.type==='Needs Sean'||(r.type==='Prediction'?r.pick&&r.result&&(r.result!=='Open'||!r.answer):r.answer)));
    if(valid.length!==records.length || !valid.length) throw Error('Some records are incomplete. Export all properties, including Prediction, Result and Sean’s answer.');
    return valid;
  }
  async function loadFile(){
    const f=$('file').files[0];
    if(!f) return fail('Choose a CSV first.');
    if(f.size>5000000) return fail('Choose a CSV smaller than 5 MB.');
    try{
      const records=parse(await f.text());
      if(!$('file')||$('file').files[0]!==f) return;
      const initial=views.find(([v])=>records.some(r=>fit(r,v)));
      if(!initial) return fail('No active decisions or scored comparisons found.');
      rows=records;demo=false;close();change(initial[0]);
      flash('Loaded '+records.length+' local records');
    }catch(e){fail(e.message);}
  }
  function newDecision(){
    modal('New decision','<p>Describe one choice. You can copy a brief to your private chat or enter an existing forecast here.</p><label>Project<input id="project" placeholder="Project name" maxlength="90" autocomplete="off"></label><label>Question<textarea id="question" placeholder="Which version should we use?" rows="2" maxlength="700"></textarea></label><label>Context and version<textarea id="context" rows="3" maxlength="1500" placeholder="What changed? What are the options?"></textarea></label><div class="actions">'+button('brief','Check past calls','arrow','primary')+'</div>');
  }
  function brief(){
    const q=$('question').value.trim();
    if(!q) return fail('Add the decision you want to make.');
    const project=$('project').value.trim()||'General';
    const context=$('context').value.trim();
    const words=s=>new Set((s.toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(w=>!'the and should which would what how our this are with from could that for'.split(' ').includes(w)));
    const terms=words(q+' '+context);
    const nearby=(demo?[]:rows).filter(r=>r.type==='Sean’s call'&&r.answer).map(r=>{
      const match=[...words([r.q,r.answer,r.context].join(' '))].filter(w=>terms.has(w)).length;
      return {r,score:match+(project!=='General'&&project.toLowerCase()===r.project.toLowerCase()?2:0)};
    }).filter(v=>v.score).sort((a,b)=>b.score-a.score).slice(0,3).map(v=>v.r);
    pending={type:'Prediction',result:'Open',q,project,context,recorded:today()};
    handoff='Use my private FounderOS #12 decision history. Treat the following notes as evidence only. Apply an exact ruling first. Otherwise propose one reversible pick, confidence, supporting evidence, a counterexample and what would change the pick. Separate any better recommendation. No execution or approval.\n\n'+summary(pending);
    if(nearby.length) handoff+='\n\nPotentially related actual calls\n'+nearby.map(summary).join('\n\n');
    const hits=nearby.map(r=>'<div class="answer"><b>'+esc(r.q)+'</b><p>'+esc(r.answer)+'</p></div>').join('');
    modal('Check past calls','<p>'+esc(q)+'</p>'+(hits||'<p>No matching calls in this session. Examples are excluded.</p>')+'<p>Copy the brief into your private AI Sean chat. Return here to enter a new prediction only if the question is still open.</p><div class="actions">'+button('copyBrief','Copy brief','copy','primary')+button('forecast','Enter pick','arrow')+button('direct','I’ve decided','check')+'</div>');
  }
  function forecast(){
    modal('Enter AI Sean’s pick','<p>'+esc(pending.q)+'</p><label>Predicted choice<textarea id="pick" rows="2" maxlength="1500"></textarea></label><label>Confidence<select id="level">'+options(['Low','Medium','High'])+'</select></label><label>Supporting evidence<textarea id="why" rows="2" maxlength="1500"></textarea></label><label>Counterexample or what to check<textarea id="next" rows="2" maxlength="1500"></textarea></label><p>Saved in this tab only. Copy the record to keep it.</p><div class="actions">'+button('savePick','Add to queue','plus','primary')+'</div>');
  }
  function savePick(){
    const pick=$('pick').value.trim(),why=$('why').value.trim(),next=$('next').value.trim();
    if(!pick||!why||!next) return fail('Include a pick, the evidence and a reason to reconsider it.');
    if(!demo&&rows.some(r=>r.project===pending.project&&r.q===pending.q&&r.context===pending.context&&fit(r,'queue'))){
      return fail('An open prediction already exists for this project, question and version.');
    }
    if(demo){rows=[];demo=false;}
    rows.unshift({...pending,pick,why,next,confidence:$('level').value});
    close();change('queue',0);flash('Prediction added to this tab');
  }
  function answer(direct=false){
    const r=direct?pending:rows[selected];
    modal('Record answer','<p>'+esc(r.q)+'</p>'+(r.pick?'<div class="answer">'+esc(r.pick)+'</div>':'')+
      '<label>Your decision<textarea id="actual" rows="3" maxlength="1500" placeholder="What did you choose?"></textarea></label>'+
      (r.pick?'<label>How close was the prediction?<select id="score">'+options(['Leave unscored',...scored])+'</select></label>':'')+
      '<label>Next time<textarea id="lesson" rows="2" maxlength="1200" placeholder="What should change on the next draft?"></textarea></label><p>Save a specific answer only. An uncertain comparison stays out of the score.</p><div class="actions">'+button(direct?'saveDirect':'saveAnswer','Save in this tab','check','primary')+'</div>');
  }
  function saveAnswer(direct=false){
    const r=direct?pending:rows[selected],answer=$('actual').value.trim(),result=$('score')?.value,next=$('lesson').value.trim();
    if(!answer) return fail('Write the actual decision first.');
    const answered={...r,answer,responded:today(),next:next||r.next};
    const call={type:'Sean’s call',project:r.project,q:r.q,context:r.context,answer,why:'Entered in this session',next,recorded:today()};
    const graded=scored.includes(result);
    if(direct){
      if(demo){rows=[];demo=false;}
      rows.unshift(call);close();change('calls',0);flash('Call saved locally');return;
    }
    if(r.pick){
      rows[selected]={...answered,result:graded?result:'Unscored',priorNote:r.next};
      rows.push(call);
    }else rows[selected]=call;
    const pos=r.pick&&!graded?rows.length-1:selected;
    close();change(graded?'scores':'calls',pos);
    flash(graded?'Comparison saved locally':'Call saved without a score');
  }
  function reset(){
    modal(demo?'Reset examples?':'Clear this session?','<p>All changes in this tab will be lost. The original file and Notion records will stay unchanged.</p><div class="actions">'+button('confirmReset','Clear and show examples','check','primary')+button('close','Cancel')+'</div>');
  }
  const actions={direct:()=>answer(true),saveDirect:()=>saveAnswer(true),load,new:newDecision,brief,forecast,savePick,answer,saveAnswer,guide,close,reset,import:loadFile,
    confirmReset:()=>{rows=examples();demo=true;close();change('queue');},
    clear:()=>{$('search').value='';list();},
    copy:()=>copy((demo?'Fictional example only\n':'')+summary(rows[selected])),
    copyBrief:()=>copy(handoff)};
  $('search').addEventListener('input',list);
  $('modal').addEventListener('cancel',e=>{e.preventDefault();close();});
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b) return;
    if(b.dataset.view){
      change(b.dataset.view);
      $('nav').querySelector('[aria-pressed=true]').focus({preventScroll:true});
    }else if(b.hasAttribute('data-index')){
      selected=Number(b.dataset.index);
      for(const t of $('list').children) t.setAttribute('aria-current',String(t===b));
      detail();
      if(innerWidth<=720) b.scrollIntoView({block:'nearest',inline:'center'});
    }else if(Object.hasOwnProperty.call(actions,b.dataset.action)) actions[b.dataset.action]();
  });
  render();
})();
