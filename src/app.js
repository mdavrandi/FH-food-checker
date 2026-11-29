/* ---------- Storage (this phone only) ---------- */
const store={get(k,d){try{const v=localStorage.getItem('ofc.'+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('ofc.'+k,JSON.stringify(v))}catch{}}};
let products=store.get('products',[]),pendingCode=null,current=null,reader=null;

/* ---------- Rendering ---------- */
function showResult(p,status){
  current=p;const r=evaluate(p),n=p.per100||{};
  const tile=(k,lab)=>`<div class="tile ${r.L[k]?'t-'+r.L[k]:''}"><small>${lab}</small><b>${n[k]==null?'–':esc(n[k])+'g'}</b><em>${r.L[k]?{low:'Low',med:'Med',high:'High'}[r.L[k]]:'?'}</em></div>`;
  const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join('');
  stage.innerHTML=`<div class="card"><div class="band v-${r.verdict}"><div class="verdict"><i></i>${VT[r.verdict]}</div><p>${esc(p.name||'This product')}: ${VS[r.verdict]}</p></div>
  <div class="tiles">${tile('fat','Fat')}${tile('sat','Saturates')}${tile('sugar','Sugars')}${tile('salt','Salt')}</div>
  <div class="body">${r.why.length?`<p class="kicker">Why</p><ul>${li(r.why)}</ul>`:''}${r.good.length?`<p class="kicker">Good points</p><ul>${li(r.good)}</ul>`:''}${r.fh.length?`<p class="kicker">FH note</p><ul>${li(r.fh)}</ul>`:''}
  <div id="swaps"></div>
  <p class="note">Per 100${r.u}${p.basis==='calculated_from_serving'?' (worked out from the per-serving figures)':''}${p.source==='off'?' · from Open Food Facts, so check it matches the pack':''}${p.code?' · barcode '+esc(p.code):''}. ${esc(status||'')}</p>
  <div class="row"><button class="btn ghost" id="rFix" type="button">Fix values</button>${p.source==='off'?'<button class="btn ghost" id="rSnap" type="button">Snap label instead</button>':''}<button class="btn" id="rAgain" type="button">Check another</button></div></div></div>`;
  $('rFix').onclick=()=>showForm(current);
  if($('rSnap'))$('rSnap').onclick=()=>{pendingCode=current.code;$('fLabel').click()};
  $('rAgain').onclick=()=>{stage.innerHTML='';window.scrollTo({top:0,behavior:'smooth'})};
  stage.scrollIntoView({behavior:'smooth',block:'start'});
  loadSwaps(p);
}
function busy(msg){stage.innerHTML=`<div class="card busy"><div class="spin"></div><div>${esc(msg)}</div></div>`}
function message(title,text,buttons){
  stage.innerHTML=`<div class="card"><div class="body" style="padding-top:18px"><h3>${esc(title)}</h3><p>${esc(text)}</p><div class="row" id="mRow"></div></div></div>`;
  for(const [label,fn,ghost] of buttons||[]){const b=document.createElement('button');b.type='button';b.className='btn'+(ghost?' ghost':'');b.textContent=label;b.onclick=fn;$('mRow').append(b)}
  stage.scrollIntoView({behavior:'smooth',block:'start'});
}
function showForm(p={},opt={}){
  const n=p.per100||{},f=k=>n[k]==null?'':esc(n[k]);
  stage.innerHTML=`<div class="card">${opt.banner?`<p class="banner">${opt.banner}</p>`:''}<form class="grid" id="vf">
  <label class="full">Product name<input name="name" value="${esc(p.name||'')}" placeholder="e.g. Oat crunchy granola"></label>
  <div class="full seg"><label><input type="radio" name="kind" value="food" ${p.kind!=='drink'?'checked':''}>Food (per 100g)</label><label><input type="radio" name="kind" value="drink" ${p.kind==='drink'?'checked':''}>Drink (per 100ml)</label></div>
  <label class="full">What kind of product<select name="category">${[['general','Most foods and drinks'],['nuts_seeds','Nuts, seeds, nut butter'],['oil_spread','Oil or spread'],['juice','Fruit juice or smoothie']].map(([v,t])=>`<option value="${v}" ${p.category===v?'selected':''}>${t}</option>`).join('')}</select></label>
  <label>Fat (g)<input name="fat" inputmode="decimal" value="${f('fat')}"></label>
  <label>of which saturates (g)<input name="sat" inputmode="decimal" value="${f('sat')}"></label>
  <label>Sugars (g)<input name="sugar" inputmode="decimal" value="${f('sugar')}"></label>
  <label>Salt (g)<input name="salt" inputmode="decimal" value="${f('salt')}"></label>
  <label class="full">Ingredients (optional, helps spot palm oil, butter, etc.)<textarea name="ingredients" rows="3">${esc(p.ingredients||'')}</textarea></label>
  <label class="full">Barcode (optional)<input name="code" inputmode="numeric" value="${esc(p.code||pendingCode||'')}"></label>
  <div class="full row"><button class="btn" type="submit">Check it</button>${opt.files&&store.get('key','')?'<button class="btn ghost" type="button" id="fGem">Read with Gemini</button>':''}<button class="btn ghost" type="button" id="fCancel">Cancel</button></div></form></div>`;
  if($('fGem'))$('fGem').onclick=()=>readLabelGemini(opt.files);
  $('fCancel').onclick=()=>{stage.innerHTML=''};
  $('vf').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);
    finish({...p,name:d.get('name').trim(),kind:d.get('kind'),category:d.get('category'),ingredients:d.get('ingredients').trim(),code:(d.get('code')||'').replace(/\D/g,'')||null,source:'manual',
      per100:{fat:num(d.get('fat')),sat:num(d.get('sat')),sugar:num(d.get('sugar')),salt:num(d.get('salt'))},basis:p.basis==='calculated_from_serving'?p.basis:'label_per_100'})};
  stage.scrollIntoView({behavior:'smooth',block:'start'});
}

/* ---------- History ---------- */
function finish(p,status){
  p.checkedAt=Date.now();
  if(p.name||p.code){
    products=products.filter(x=>!(p.code&&x.code===p.code)&&x.id!==p.id);
    p.id=p.id||'p'+p.checkedAt.toString(36);
    products.unshift({...p,ingredients:(p.ingredients||'').slice(0,4000)});
    products=products.slice(0,500);store.set('products',products);renderList();
  }
  pendingCode=null;showResult(p,status||'');
}
function renderList(){
  const q=($('lq').value||'').toLowerCase();
  const list=products.filter(p=>!q||(p.name||'').toLowerCase().includes(q));
  $('listNote').textContent=products.length?(list.length?'':'No match.'):'Nothing yet. Every food you check is saved here on this phone.';
  $('list').innerHTML=list.map(p=>{const v=evaluate(p).verdict;const d=new Date(p.checkedAt||0);
    return `<li><button class="item" type="button" data-id="${esc(p.id)}"><span class="dot d-${v}"></span><span>${esc(p.name||'Barcode '+(p.code||''))}</span><span class="when">${esc(d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}))}</span></button><button class="x" type="button" data-del="${esc(p.id)}" aria-label="Remove">×</button></li>`}).join('');
}
$('lq').oninput=renderList;
$('list').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.id){const p=products.find(x=>x.id===b.dataset.id);if(p)showResult(p,'Checked '+new Date(p.checkedAt).toLocaleDateString('en-GB'))}
  else if(b.dataset.del){if(b.dataset.sure){products=products.filter(x=>x.id!==b.dataset.del);store.set('products',products);renderList()}else{b.dataset.sure=1;b.textContent='Remove?';b.style.width='auto';b.style.fontSize='14px'}}
};

/* ---------- Gemini (free tier) ---------- */
const GAPI='https://generativelanguage.googleapis.com/v1beta/';
async function gfetch(path,body){
  const r=await fetch(GAPI+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-goog-api-key':store.get('key','')},body:body?JSON.stringify(body):undefined});
  const j=await r.json().catch(()=>({}));
  if(!r.ok){const e=new Error(j.error&&j.error.message||('HTTP '+r.status));e.status=r.status;throw e}
  return j;
}
async function modelCandidates(){
  const j=await gfetch('models?pageSize=1000');
  const names=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace(/^models\//,''));
  const bad=/image|tts|audio|live|embed|robotics|computer|omni|veo|imagen|thinking|exp|learnlm|nano/;
  const ver=n=>{const m=n.match(/gemini-(\d+(?:\.\d+)?)/);return m?parseFloat(m[1]):0};
  const rank=n=>(n==='gemini-flash-latest'?1000:n==='gemini-flash-lite-latest'?900:0)+ver(n)*10-(/lite/.test(n)?5:0)-(/preview/.test(n)?3:0)-(/\d{3}$|-\d{2}-\d{2}/.test(n)?1:0);
  return names.filter(n=>/^gemini-/.test(n)&&/flash/.test(n)&&!bad.test(n)).sort((a,b)=>rank(b)-rank(a));
}
async function gemini(parts){
  if(!store.get('key',''))throw Object.assign(new Error('nokey'),{nokey:true});
  const fixed=store.get('modelOverride','');
  let list=fixed?[fixed]:[store.get('model','')].filter(Boolean);
  let tried=new Set(),lastErr=null;
  for(let round=0;round<2;round++){
    for(const m of list){
      if(tried.has(m))continue;tried.add(m);
      try{
        const call=()=>gfetch('models/'+m+':generateContent',{contents:[{role:'user',parts}],generationConfig:{temperature:0,responseMimeType:'application/json'}});
        let j;
        try{j=await call()}catch(e1){if(e1.status===503||/high demand|overloaded/i.test(e1.message)){await new Promise(r=>setTimeout(r,1500));j=await call()}else throw e1}
        const t=(j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts||[]).map(p=>p.text||'').join('');
        if(!fixed&&store.get('model','')!==m){store.set('model',m);showModel()}
        return t;
      }catch(e){
        lastErr=e;
        if(e.status===400&&/api key/i.test(e.message)||e.status===401||e.status===403&&/key/i.test(e.message))throw Object.assign(e,{badkey:true});
        const busyErr=e.status===503||e.status===500||/high demand|overloaded|unavailable/i.test(e.message);
        if(busyErr)e.status=503;
        const tryNext=busyErr||e.status===404||e.status===429||/limit: ?0\b|not (?:available|supported)/i.test(e.message);
        if(!tryNext)throw e;
      }
    }
    if(fixed||round)break;
    list=(await modelCandidates()).slice(0,6);
  }
  throw lastErr||new Error('No free model available');
}
const b64=blob=>new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result).split(',')[1]);fr.onerror=rej;fr.readAsDataURL(blob)});
function aiError(e,again){
  if(e&&e.nokey)return message('Add your free Google key first','Label photos are read by Google Gemini. It takes a minute to set up, and then it works on this phone.',[['Set up',showSettings],['Type values in',()=>showForm({}),1]]);
  if(e&&e.badkey)return message('Your Google key isn’t working','Check it in Settings. It may have been typed wrong or deleted.',[['Settings',showSettings]]);
  if(e&&e.status===429)return message('Google’s free limit is reached for now','Wait a minute and try again. If it keeps happening, the daily free allowance is used up until tomorrow. You can still scan barcodes or type values in.',[['Try again',again],['Type values in',()=>showForm({}),1]]);
  if(e&&e.status===503)return message('Google is busy right now','The free tier is overloaded. Try again in a moment.',[['Try again',again],['Type values in',()=>showForm({}),1]]);
  message('Something went wrong',String(e&&e.message||e).slice(0,200),[['Try again',again],['Type values in',()=>showForm({}),1]]);
}

/* ---------- Label photos ---------- */
async function shrink(file){
  try{const bmp=await createImageBitmap(file);const s=Math.min(1,1600/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(b=>r(b||file),'image/jpeg',.85))}catch{return file}
}
const parseJSON=t=>{const m=String(t||'').match(/\{[\s\S]*\}/);return m?JSON.parse(m[0]):null};
const READ_PROMPT=`You read UK food packaging photos for a parent checking foods against a cholesterol diet. Reply with ONLY this JSON:
{"readable":true,"name":"product name or null","barcode":"digits printed under the barcode or null","kind":"food or drink","category":"general | nuts_seeds | oil_spread | juice","per100":{"fat":number|null,"sat":number|null,"sugar":number|null,"salt":number|null},"basis":"label_per_100 | calculated_from_serving | none","ingredients":"ingredients text as printed, or null","problem":"short note if something could not be read, or null"}
Rules: use the per 100g / per 100ml column. "of which saturates" is sat, "of which sugars" is sugar. If only per-serving values and the serving size in g or ml are shown, calculate per 100 and set basis to calculated_from_serving. If only sodium is shown, salt = sodium x 2.5. Use null for any value you cannot read clearly. Never guess a number. kind is drink for anything sold to drink. If the photos show no food label at all, set readable to false.`;
async function readLabelGemini(files){
  busy('Reading the label with Gemini…');
  try{
    const parts=[{text:READ_PROMPT}];
    for(const f of [...files].slice(0,4))parts.push({inline_data:{mime_type:'image/jpeg',data:await b64(await shrink(f))}});
    const d=parseJSON(await gemini(parts));
    if(!d||d.readable===false)return message('Couldn’t find a label','Try a closer, well-lit photo of the nutrition table (and the ingredients if you can).',[['Try again',()=>$('fLabel').click()],['Type values in',()=>showForm({}),1]]);
    const pd=d.per100||{};const code=(pendingCode||String(d.barcode||'').replace(/\D/g,''))||null;
    finish({name:String(d.name||'').slice(0,120),code:code&&code.length>=8?code:null,kind:d.kind==='drink'?'drink':'food',source:'label',
      category:['general','nuts_seeds','oil_spread','juice'].includes(d.category)?d.category:'general',
      per100:{fat:num(pd.fat),sat:num(pd.sat),sugar:num(pd.sugar),salt:num(pd.salt)},basis:d.basis||'',ingredients:String(d.ingredients||'')},
      d.problem?'Note: '+String(d.problem).slice(0,200):'');
  }catch(e){aiError(e,()=>readLabelGemini(files))}
}

/* ---------- Barcodes: live camera + Open Food Facts ---------- */
function stopScan(){if(reader){try{reader.reset()}catch{}reader=null}}
async function startScan(){
  stopScan();
  stage.innerHTML=`<div class="card"><div class="cam"><video id="vid" playsinline muted autoplay></video><div class="aim"></div></div>
  <div class="body" style="padding-top:12px"><p class="note" style="margin:0 0 8px">Hold the barcode inside the box.</p>
  <form id="cf" class="row" style="margin:0"><input id="cIn" inputmode="numeric" placeholder="Or type the barcode number" style="flex:1"><button class="btn" type="submit">Look up</button></form>
  <div class="row"><button class="btn ghost" type="button" id="cStop">Cancel</button></div></div></div>`;
  $('cStop').onclick=()=>{stopScan();stage.innerHTML=''};
  $('cf').onsubmit=e=>{e.preventDefault();const c=$('cIn').value.replace(/\D/g,'');if(c.length>=8){stopScan();lookupCode(c)}};
  stage.scrollIntoView({behavior:'smooth',block:'start'});
  if(!window.ZXing)return message('Scanner didn’t load','Reload the page and try again, or type the barcode number.',[['Type values in',()=>showForm({})]]);
  const Z=window.ZXing,hints=new Map();
  hints.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E]);
  reader=new Z.BrowserMultiFormatReader(hints,250);
  try{
    await reader.decodeFromConstraints({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}},$('vid'),res=>{
      if(!res||!reader)return;const c=res.getText();stopScan();try{navigator.vibrate&&navigator.vibrate(60)}catch{}lookupCode(c)});
  }catch(e){stopScan();const cam=stage.querySelector('.cam');if(cam)cam.remove();const n=stage.querySelector('.note');if(n)n.textContent='Camera not available. Allow camera access for this site in your browser settings and try again, or type the number under the barcode.'}
}
function catFromTags(tags){
  const has=s=>tags.some(t=>t.includes(s));
  if(has('en:fruit-juices')||has('en:smoothies')||has('en:juices'))return 'juice';
  if(has('en:vegetable-oils')||has('en:margarines')||has('en:spreadable-fats')||has('en:fats'))return 'oil_spread';
  if(has('en:nuts')||has('nut-butters')||has('en:seeds')||has('en:peanut-butters'))return 'nuts_seeds';
  return 'general';
}
async function lookupCode(code){
  pendingCode=code;
  const saved=products.find(x=>x.code===code);
  if(saved){pendingCode=null;return showResult(saved,'You checked this before.')}
  busy('Looking up barcode '+code+'…');
  let p=null;
  try{
    const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json?fields='+OFF_FIELDS);
    const j=await r.json();
    if(j&&j.status===1&&j.product)p=fromOff(j.product,code);
  }catch{return message('Couldn’t reach the food database','Check your internet connection, or snap the label instead.',[['Snap the label',()=>$('fLabel').click()],['Try again',()=>lookupCode(code),1]])}
  if(p&&p.per100.sat!=null)return finish(p);
  message(p?'Found it, but the nutrition info is incomplete':'Not in the database yet',(p&&p.name?p.name+'. ':'')+'Snap the nutrition label and the result will be saved under barcode '+code+'.',[['Snap the label',()=>$('fLabel').click()],['Type values in',()=>showForm(p||{code}),1]]);
}

/* ---------- Foods without a label ---------- */
const ALIAS={};
[['unsalted nuts','cashew almond walnut pistachio hazelnut pecan brazil macadamia peanut nut mixed-nut'],
 ['all seeds','seed sunflower pumpkin chia flax linseed sesame'],
 ['fruit and vegetables','fruit vegetable veg apple banana orange satsuma clementine grape berry strawberry blueberry raspberry blackberry pear mango melon watermelon kiwi pineapple peach nectarine plum cherry apricot fig raisin sultana date prune carrot broccoli tomato cucumber pepper spinach lettuce salad onion mushroom sweetcorn corn cauliflower cabbage courgette aubergine celery avocado beetroot kale leek parsnip swede turnip'],
 ['chicken and turkey','chicken turkey'],['lean pork','beef steak pork lamb mince ham'],['sausages','sausage hotdog hot-dog salami pepperoni chorizo'],
 ['bacon','bacon'],['burgers','burger'],['oily fish','salmon mackerel sardine trout herring pilchard kipper'],
 ['fish and shellfish','fish cod haddock tuna pollock plaice basa seabass prawn shrimp crab mussel squid'],['fish fingers','fishfinger'],
 ['eggs','egg'],['milk','milk'],['yogurt','yoghurt yogurt'],['cheese','cheese halloumi'],['butter','butter'],['cream','cream'],
 ['ice cream','icecream ice-cream gelato'],['bread','bread toast roll baguette sourdough'],['rice','rice'],['pasta','pasta spaghetti penne macaroni lasagne'],
 ['breakfast cereals','cereal cornflake granola'],['oats','porridge oat oatmeal muesli'],['chips','chip fries'],['crisps','crisp'],['popcorn','popcorn'],
 ['cakes','cake brownie cupcake'],['biscuits','biscuit cookie'],['chocolate','chocolate'],['boiled sweets','sweet candy lolly'],['pizza','pizza'],
 ['baked beans','bean'],['lentils','lentil dal dhal'],['chick peas','chickpea'],['hummus','hummus houmous'],['tofu','tofu'],['soya','soya soy edamame'],
 ['fruit juice','juice smoothie'],['fizzy drinks','fizzy cola lemonade pop squash'],['olive','olive'],['coconut','coconut'],['potatoes','potato'],
 ['pies','pie pasty pastry'],['doughnuts','doughnut donut'],['croissants','croissant'],['jam','jam honey marmalade'],['ketchup','ketchup sauce']
].forEach(([target,words])=>words.split(' ').forEach(w=>{(ALIAS[w]=ALIAS[w]||[]).push(target)}));
const stem=w=>w.replace(/ies$/,'y').replace(/(oes|ches|shes|sses)$/,m=>m.slice(0,-2)).replace(/([^s])s$/,'$1');
function sheetMatches(q){
  const words=q.toLowerCase().split(/[\s,]+/).filter(x=>x.length>2).map(stem);if(!words.length)return [];
  const targets=words.map(w=>[w,...(ALIAS[w]||[])]);
  const rx=t=>new RegExp('\\b'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es)?\\b','i');
  const hit=(i,ts)=>ts.some(t=>rx(t).test(i.t));
  let r=SHEET_ITEMS.filter(i=>targets.every(ts=>hit(i,ts)));
  if(!r.length)r=SHEET_ITEMS.filter(i=>targets.some(ts=>hit(i,ts)));
  return r.slice(0,8);
}
const median=a=>{const s=a.filter(v=>v!=null).sort((x,y)=>x-y);if(!s.length)return null;const m=s.length>>1;return Math.round((s.length%2?s[m]:(s[m-1]+s[m])/2)*100)/100};
async function typicalFood(q){
  const words=q.toLowerCase().split(/[\s,]+/).filter(x=>x.length>2).map(stem);
  const u='https://world.openfoodfacts.org/cgi/search.pl?action=process&json=1&search_simple=1&page_size=60&sort_by=unique_scans_n&tagtype_0=countries&tag_contains_0=contains&tag_0=united-kingdom&fields='+OFF_FIELDS+'&search_terms='+encodeURIComponent(q);
  const j=await(await fetch(u)).json();
  const GENERIC=/^(nut|fresh|plain|raw|food|whole|natural|organic|uk|british|the|and|with)$/;
  let key=words.filter(w=>!GENERIC.test(w));if(!key.length)key=words.slice(0,1);
  const ps=(j.products||[]).map(x=>fromOff(x)).filter(p=>p.per100.sat!=null&&key.every(w=>p.name.toLowerCase().includes(w.slice(0,Math.max(4,w.length-1)))));
  if(ps.length<3)return null;
  const cats={};ps.forEach(p=>cats[p.category]=(cats[p.category]||0)+1);
  const category=Object.entries(cats).sort((a,b)=>b[1]-a[1])[0][0];
  const drinks=ps.filter(p=>p.kind==='drink').length;
  const sats=ps.map(p=>p.per100.sat).sort((a,b)=>a-b);
  return {name:q.charAt(0).toUpperCase()+q.slice(1)+' (typical)',source:'typical',count:ps.length,satRange:[sats[0],sats[sats.length-1]],
    kind:drinks>ps.length/2?'drink':'food',category,cats:ps[0].cats,
    per100:{fat:median(ps.map(p=>p.per100.fat)),sat:median(sats),sugar:median(ps.map(p=>p.per100.sugar)),salt:median(ps.map(p=>p.per100.salt))},
    ingredients:ps.filter(p=>p.ingredients).slice(0,1).map(p=>p.ingredients).join('')};
}
function showAsk(){
  stage.innerHTML=`<div class="card"><div class="body" style="padding-top:18px"><h3>Check a food</h3><p class="note" style="margin-top:4px">A dish, an ingredient, a menu item. Or browse a cuisine below.</p>
  <form id="af" class="row"><input id="aq" placeholder="e.g. pad thai, coconut milk, halloumi" autocomplete="off" style="flex:1"><button class="btn" type="submit">Check</button></form>
  <div class="chips">${Object.entries(CUISINES).map(([k,v])=>`<button type="button" class="chip" data-c="${k}">${v}</button>`).join('')}</div>
  <div id="aGuide"></div><div id="aSheet"></div><div id="aOut"></div></div></div>`;
  const q=$('aq');q.focus();
  const renderSheet=()=>{const g=guideMatches(q.value),m=sheetMatches(q.value);
    $('aGuide').innerHTML=g.length?'<p class="kicker">Dishes and ingredients</p>'+g.map((f,i)=>guideCard(f,i===0)).join(''):'';
    $('aSheet').innerHTML=m.length?'<p class="kicker">On her sheet</p><ul class="list">'+m.map(i=>`<li><span class="dot d-${i.v}"></span><span>${esc(i.t)}</span><span class="when">${VT[i.v]}</span></li>`).join('')+'</ul>':''};
  q.oninput=()=>{renderSheet();$('aOut').innerHTML=''};
  stage.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{const c=b.dataset.c;q.value='';$('aSheet').innerHTML='';$('aOut').innerHTML='';
    const part=(t,label)=>{const l=FOOD_GUIDE.filter(f=>f.c===c&&f.type===t).sort((a,b)=>RANK[a.v]-RANK[b.v]||a.name.localeCompare(b.name));return l.length?`<p class="kicker">${label}</p>`+l.map(f=>guideCard(f,false)).join(''):''};
    $('aGuide').innerHTML=`<h3 style="margin-top:14px">${CUISINES[c]}</h3>`+part('dish','Dishes')+part('ingredient','Ingredients')});
  $('af').onsubmit=async e=>{e.preventDefault();const food=q.value.trim();if(!food)return;renderSheet();
    if(guideMatches(food).length&&!e.force){$('aOut').innerHTML='<div class="row"><button class="btn ghost" type="button" id="aTyp">Also look up typical values</button></div>';
      $('aTyp').onclick=()=>$('af').onsubmit({preventDefault(){},force:true});return}
    $('aOut').innerHTML='<div class="busy" style="padding:14px 0"><div class="spin"></div><div>Looking up typical values…</div></div>';
    let t=null;try{t=await typicalFood(food)}catch{}
    if(q.value.trim()!==food)return;
    const gem=store.get('key','')?'<button class="btn ghost" type="button" id="aGem">Ask Gemini</button>':'';
    if(t){showTypical(t);return}
    $('aOut').innerHTML=`<p class="note">${navigator.onLine?'Not enough products in the food database to give typical values.':'You’re offline, so only her sheet can be checked.'}${$('aSheet').innerHTML?' Use the sheet matches above.':' Try a simpler name, e.g. “cashew” rather than “roasted cashew snack”.'}</p><div class="row">${gem}</div>`;
    if($('aGem'))$('aGem').onclick=()=>askGemini(food);
  };
}
function showTypical(t){
  const r=evaluate(t),n=t.per100;
  const tile=(k,lab)=>`<div class="tile ${r.L[k]?'t-'+r.L[k]:''}"><small>${lab}</small><b>${n[k]==null?'–':esc(n[k])+'g'}</b><em>${r.L[k]?{low:'Low',med:'Med',high:'High'}[r.L[k]]:'?'}</em></div>`;
  const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join('');
  $('aOut').innerHTML=`<div class="card" style="margin-top:12px;background:var(--bg);border:1.5px solid var(--line)"><div class="band v-${r.verdict}"><div class="verdict"><i></i>${VT[r.verdict]}</div><p>${esc(t.name)}</p></div>
  <div class="tiles">${tile('fat','Fat')}${tile('sat','Saturates')}${tile('sugar','Sugars')}${tile('salt','Salt')}</div>
  <div class="body">${r.why.filter(w=>!/^Not read/.test(w)).length?`<p class="kicker">Why</p><ul>${li(r.why.filter(w=>!/^Not read/.test(w)))}</ul>`:''}${r.good.length?`<p class="kicker">Good points</p><ul>${li(r.good)}</ul>`:''}
  <p class="note">Typical per 100${r.u}: the middle value of ${t.count} UK products in Open Food Facts. Saturated fat ranged ${esc(t.satRange[0])}–${esc(t.satRange[1])}g, so salted, roasted or coated versions can differ. Check the label when there is one.</p>
  ${store.get('key','')?'<div class="row"><button class="btn ghost" type="button" id="aGem">Ask Gemini too</button></div>':''}</div></div>`;
  if($('aGem'))$('aGem').onclick=()=>askGemini(t.name.replace(/ \(typical\)$/,''));
}
async function askGemini(food){
  $('aOut').innerHTML='<div class="busy" style="padding:14px 0"><div class="spin"></div><div>Asking Gemini…</div></div>';
  const list=Object.entries(SHEET).map(([v,s])=>({green:'BEST CHOICE',amber:'OCCASIONALLY',red:'BEST AVOIDED'}[v]+': '+s.replace(/\|/g,'; '))).join('\n');
  try{const d=parseJSON(await gemini([{text:`A child with familial hypercholesterolaemia (FH) follows this Heart UK diet sheet:\n${list}\nThe sheet's main aim is low saturated fat; also less sugar and salt. Where does this food fit: "${food.replace(/"/g,"'").slice(0,120)}"? Judge a typical UK version. Reply with ONLY JSON: {"verdict":"green|amber|red|unsure","reason":"one short sentence pointing to the sheet","swap":"a better swap from the sheet, or null"}`}]))||{};
    const v=['green','amber','red'].includes(d.verdict)?d.verdict:'grey';
    $('aOut').innerHTML=`<div class="card" style="margin-top:12px;background:var(--bg);border:1.5px solid var(--line)"><div class="band v-${v}"><div class="verdict"><i></i>${VT[v]}</div><p>${esc(food)} (Gemini)</p></div><div class="body" style="padding-top:12px"><p>${esc(d.reason||'Not covered clearly by her sheet.')}</p>${d.swap?`<p class="note">Try instead: ${esc(d.swap)}</p>`:''}</div></div>`;
  }catch(err){$('aOut').innerHTML=`<p class="note">${err&&(err.status===429||err.status===503)?'Gemini is busy right now. Try again later.':'Couldn’t ask Gemini just now.'}</p>`}
}

/* ---------- Settings ---------- */
function showModel(){const m=store.get('modelOverride','')||store.get('model','');$('mInfo')&&($('mInfo').textContent=m?'Using '+m:'')}
function showSettings(){
  stage.innerHTML=`<div class="card"><div class="body" style="padding-top:18px"><h3>Google Gemini key</h3>
  <p>Label photos and “Check a food” use Google’s free Gemini tier. Barcode scanning doesn’t need it.</p>
  <ol class="steps"><li>Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> and sign in with a Google account.</li><li>Tap <b>Create API key</b> and copy it.</li><li>Paste it below. It stays on this phone only.</li></ol>
  <form id="kf"><input id="kIn" type="password" autocomplete="off" placeholder="Paste key here" value="${esc(store.get('key',''))}">
  <details style="margin-top:10px"><summary>Advanced: choose the model</summary><input id="mIn" style="margin-top:8px" placeholder="Leave blank to pick a free one automatically" value="${esc(store.get('modelOverride',''))}"></details>
  <div class="row"><button class="btn" type="submit">Save and test</button><button class="btn ghost" type="button" id="kDel">Remove key</button><button class="btn ghost" type="button" id="kClose">Close</button></div></form>
  <p class="note" id="kMsg"></p><p class="note" id="mInfo"></p></div></div>`;
  showModel();
  $('kClose').onclick=()=>{stage.innerHTML=''};
  $('kDel').onclick=()=>{store.set('key','');store.set('model','');$('kIn').value='';$('kMsg').textContent='Key removed from this phone.';showModel()};
  $('kf').onsubmit=async e=>{e.preventDefault();
    store.set('key',$('kIn').value.trim());store.set('modelOverride',$('mIn').value.trim());store.set('model','');
    $('kMsg').textContent='Testing…';
    try{await gemini([{text:'Reply with only this JSON: {"ok":true}'}]);$('kMsg').textContent='All set. Label photos will work now.'}
    catch(err){$('kMsg').textContent=err.badkey?'That key didn’t work. Check you copied all of it.':err.status===429||err.status===503?'Key saved. Google’s free models are busy right now, so try a label again in a few minutes.':'Problem: '+String(err.message).slice(0,160)}};
  stage.scrollIntoView({behavior:'smooth',block:'start'});
}

/* ---------- Wiring ---------- */
$('bLabel').onclick=()=>$('fLabel').click();
$('bGallery').onclick=()=>$('fGallery').click();
$('bCode').onclick=startScan;
$('bType').onclick=()=>showForm({});
$('bAsk').onclick=showAsk;
$('bSet').onclick=showSettings;
$('fLabel').onchange=e=>{if(e.target.files.length)readLabel(e.target.files);e.target.value=''};
$('fGallery').onchange=e=>{if(e.target.files.length)readLabel(e.target.files);e.target.value=''};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&reader){stopScan();stage.innerHTML=''}});
renderList();
