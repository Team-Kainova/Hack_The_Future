document.addEventListener('DOMContentLoaded', () => {
 const engine = window.UnvagueEngine(window.DATA);
 const { classify, split, F, TERMS, HI, NEG, EXTRA } = engine;

 let S={msg:'',items:[],ans:{},locked:false,extra:'',llmScope:null,llmQuestions:[],offlineFallback:false};
 const $=id=>document.getElementById(id);
 const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const save=()=>{try{localStorage.setItem('unvague',JSON.stringify(S))}catch(e){}};

 function status(k){
  if((S.ans[k]||'').trim())return'Answered';
  const has=g=>S.items.some(i=>i.tag===g&&i.f.includes(k));
  return has('Unclear')?'Unclear':has('Confirmed')?'Confirmed':has('Excluded')?'Excluded':'Missing';
 }
 const settled=k=>!['Unclear','Missing'].includes(status(k));
 function score(){
  let a=0,b=0;for(const k in F){b+=F[k][1];if(settled(k))a+=F[k][1]}
  return Math.round(a/b*100);
 }
 function meter(){
  const p=score(),r=S.items.filter(i=>i.tag==='Review').length;
  $('fill').style.width=p+'%';
  $('pct').textContent=p===100&&!r?'Ready to start':p+'% ready'+(r?'. Sort the '+r+' purple line(s) first.':'');
  $('lock').disabled=p<100||r>0;
 }
 function brief(){
  const list=g=>S.items.filter(i=>i.tag===g).map(i=>'- '+i.t).join('\n')||'- none';
  const ans=Object.keys(S.ans).filter(k=>S.ans[k].trim()).map(k=>'- '+F[k][0]+': '+S.ans[k]).join('\n')||'- none';
  const open=Object.keys(F).filter(k=>!settled(k)).map(k=>'- '+F[k][0]+': To be confirmed. '+F[k][2]).join('\n')||'- none';

  let scopeText = '';
  if (S.llmScope) {
    scopeText = '\n\nSCOPE OF WORK (Draft — Pending Client Confirmation)\n';
    for (const b in S.llmScope) {
      scopeText += `\n${b.toUpperCase()}:\n`;
      const items = S.llmScope[b];
      if (items && items.length > 0) {
        scopeText += items.map(i => `- ${i.text} (Quote: "${i.quote}")`).join('\n') + '\n';
      } else {
        scopeText += '- Not stated\n';
      }
    }
  }

  return'PROJECT BRIEF\n\nConfirmed (client’s words)\n'+list('Confirmed')+'\n\nAnswers\n'+ans+'\n\nNot included\n'+list('Excluded')+'\n\nOpen questions\n'+open+scopeText;
 }

 function render(){
  const o=$('out');$('msg').value=S.msg;
  if(!S.items.length){o.innerHTML='';return}

  let fallbackBanner = S.offlineFallback ? '<div style="background:var(--ex);padding:8px 12px;border-radius:8px;border:2px solid var(--black);margin-bottom:16px;font-weight:750;">⚠️ Offline rules used</div>' : '';

  let h= fallbackBanner + '<h2>What the client said</h2><div class="legend"><span class="Confirmed">Confirmed</span><span class="Unclear">Unclear</span><span class="Excluded">Excluded</span><span class="Review">Needs review</span><span class="Ignore">Ignore</span></div><div class="box">'+S.items.map(i=>i.tag==='Ignore'?esc(i.t):'<mark class="'+i.tag+'">'+esc(i.t)+'</mark>').join(' ')+'</div>';

  if(S.llmScope){
    h+='<h2>SCOPE OF WORK (Draft — Pending Client Confirmation)</h2>';
    for(const b in S.llmScope){
      h+=`<div class="card-neo" style="background:var(--white);padding:16px;margin-bottom:12px;"><h4 style="text-transform:uppercase;margin-bottom:8px;">${b}</h4>`;
      const items=S.llmScope[b];
      if(items && items.length>0){
        h+='<ul>'+items.map(i=>`<li><b>${esc(i.text)}</b> <small style="color:var(--soft);">("${esc(i.quote)}")</small></li>`).join('')+'</ul>';
      } else {
        h+='<p style="color:var(--soft);">Not stated</p>';
      }
      h+='</div>';
    }
  }

  if(!S.locked){
   h+='<h2>Check each line</h2>'+S.items.map((i,n)=>i.tag==='Ignore'?'':'<div class="row"><mark class="'+i.tag+'">'+esc(i.t)+'</mark><select data-n="'+n+'" aria-label="Tag">'+['Confirmed','Unclear','Excluded','Review','Ignore'].map(g=>'<option value="'+g+'"'+(g===i.tag?' selected':'')+'>'+(g==='Review'?'Needs review':g)+'</option>').join('')+'</select></div>').join('');
   const q=Object.keys(F).filter(k=>S.ans[k]!==undefined||!settled(k)).sort((a,b)=>F[b][1]-F[a][1]);
   h+='<h2>Ask the client</h2>'+(q.map(k=>'<label>'+F[k][2]+'<small>'+F[k][0]+' · '+['low','medium','high'][F[k][1]-1]+' priority</small><input data-k="'+k+'" value="'+esc(S.ans[k]||'')+'" placeholder="Type the client’s answer"></label>').join('')||'<p>Nothing left to ask.</p>');

   if(S.llmQuestions && S.llmQuestions.length > 0){
     h+='<h2>Additional Open Questions from AI</h2>';
     h+=S.llmQuestions.map((qObj, idx)=>`<label>[${esc(qObj.category || 'General')}] ${esc(qObj.question)}<input data-llmq="${idx}" value="${esc(S.ans['llm_'+idx]||'')}" placeholder="Type answer"></label>`).join('');
   }

   h+='<div class="actions"><button id="copyQ" class="btn btn-alt">Copy questions</button></div><h2>Start meter</h2><div class="bar"><i id="fill"></i></div><p id="pct"></p><div class="actions"><button id="lock" class="btn btn-black">Lock scope</button></div>';
  }else{
   h+='<h2>Locked scope</h2><div class="box">'+esc(brief())+'</div><div class="actions"><button id="copyB" class="btn">Copy brief</button><button id="unlock" class="btn btn-alt">Unlock</button></div><h2>Scope guard</h2><p>Paste any new message from the client.</p><textarea id="extra" rows="3" aria-label="New client message" placeholder="payment bhi add kar do">'+esc(S.extra)+'</textarea><div class="actions"><button id="check" class="btn btn-black">Check for extra work</button></div><div id="res" aria-live="polite"></div>';
  }
  o.innerHTML=h;if(!S.locked)meter();
 }

 function guard(){
  const yes=[],no=[];
  S.items.forEach(i=>{if(i.tag==='Confirmed')yes.push(i.t);if(i.tag==='Excluded')no.push(i.t)});
  Object.values(S.ans).forEach(a=>split(a).forEach(c=>(NEG.test(c)?no:yes).push(c)));
  const has=(l,re)=>l.some(x=>re.test(x));
  $('res').innerHTML=split(S.extra).filter(c=>!HI.test(c)).map(c=>{
   const terms=Object.keys(TERMS).filter(k=>TERMS[k].test(c));
   const ex=terms.filter(k=>has(no,TERMS[k])),nw=terms.filter(k=>!has(yes,TERMS[k])&&!ex.includes(k));
   let cl='Review',m='Not sure. Check this yourself.';
   if(NEG.test(c)&&!EXTRA.test(c)){m='Asks to remove or avoid something. Confirm the change.'}
   else if(ex.length){cl='Excluded';m='Extra work: '+ex.join(', ')+' was excluded from the scope.'}
   else if(nw.length){cl='Excluded';m='Extra work: '+nw.join(', ')+' is not in the locked scope.'}
   else if(EXTRA.test(c)){cl='Unclear';m='Asks to add or change something. Agree on cost and time.'}
   else if(terms.length){cl='Confirmed';m='Already in the scope.'}
   return'<div class="res '+cl+'"><b>'+m+'</b><br>“'+esc(c.trim())+'”</div>';
  }).join('');
 }

 function runTests(){
  let pass=0,total=0,fails=[];
  const tests = DATA.tests || DATA.test_messages;
  tests.forEach(m=>{
   m.lines.forEach(ln=>{
    total++;
    const got=classify(ln.text).tag;
    if(got===ln.tag)pass++;
    else fails.push('#'+m.id+' ('+m.business+'): “'+ln.text+'” — expected '+ln.tag+', got '+got);
   });
  });
  const ok=pass===total;
  $('testOut').innerHTML='<div class="test-panel"><div><span class="'+(ok?'pass':'fail')+'">Test suite: '+pass+' / '+total+' lines passed</span> ('+tests.length+' invented messages) <button id="closeTests" class="btn btn-alt" style="float:right;min-height:32px;padding:4px 10px">Hide</button></div>'+(fails.length?fails.map(f=>'<div class="test-item fail">'+esc(f)+'</div>').join(''):'<p style="margin:8px 0 0">All test lines matched their expected tags.</p>')+'</div>';
  $('closeTests').onclick=()=>{$('testOut').innerHTML=''};
 }

 async function copy(text,btn){
  try{await navigator.clipboard.writeText(text);btn.textContent='Copied'}
  catch(e){const t=document.createElement('textarea');t.value=text;t.rows=8;btn.after(t);t.select()}
 }

 async function analyse(){
  const m=$('msg').value.trim();if(!m){$('msg').focus();return}
  const rawLines = split(m);
  const items = rawLines.map(classify);

  S={msg:m,items,ans:{},locked:false,extra:'',llmScope:null,llmQuestions:[],offlineFallback:false};
  save();render();

  // Try LLM call
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const resp = await fetch('/api/analyse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: m, lines: rawLines }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!resp.ok) {
      throw new Error('API error or rate limited');
    }

    const data = await resp.json();
    if (data.lines && Array.isArray(data.lines)) {
      data.lines.forEach(dl => {
        if (S.items[dl.n] && dl.tag) {
          S.items[dl.n].tag = dl.tag;
        }
      });
    }
    S.llmScope = data.scope || null;
    S.llmQuestions = data.questions || [];
    save();render();

  } catch (err) {
    S.offlineFallback = true;
    save();render();
  }
 }

 $('go').onclick=analyse;
 $('demo').onclick=()=>{$('msg').value='Hi bhai, mujhe apni bakery ke liye website jaldi chahiye. Design accha sa ho. Home, menu and contact page chahiye, aur WhatsApp button. Payment gateway nahi chahiye. Photos main bhej dunga.';analyse()};
 $('reset').onclick=()=>{S={msg:'',items:[],ans:{},locked:false,extra:'',llmScope:null,llmQuestions:[],offlineFallback:false};save();render()};
 $('runTests').onclick=runTests;

 $('out').addEventListener('input',e=>{
  const k=e.target.dataset.k;
  const llmq=e.target.dataset.llmq;
  if(k){S.ans[k]=e.target.value;meter();save()}
  if(llmq!==undefined){S.ans['llm_'+llmq]=e.target.value;save()}
  if(e.target.id==='extra'){S.extra=e.target.value;save()}
 });
 $('out').addEventListener('change',e=>{const n=e.target.dataset.n;if(n!==undefined){S.items[n].tag=e.target.value;save();render()}});
 $('out').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='lock'||b.id==='unlock'){S.locked=b.id==='lock';save();render()}
  if(b.id==='check')guard();
  if(b.id==='copyB')copy(brief(),b);
  if(b.id==='copyQ')copy(Object.keys(F).filter(k=>!settled(k)).map((k,n)=>(n+1)+'. '+F[k][2]).join('\n'),b);
 });

 try{const d=JSON.parse(localStorage.getItem('unvague'));if(d&&d.items)S=d}catch(e){}
 render();
});
