/* ---------- On-phone label reading (Tesseract, no internet after first load) ---------- */
let ocrWorker=null;
async function getOcr(){
  if(ocrWorker)return ocrWorker;
  if(!window.Tesseract)throw new Error('Label reader didn’t load. Reload the page.');
  ocrWorker=(async()=>{const w=await Tesseract.createWorker('eng',1,{workerPath:'tesseract/worker.min.js',corePath:'tesseract/',langPath:'tesseract/',gzip:true});
    await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});return w})();
  ocrWorker.catch(()=>{ocrWorker=null});
  return ocrWorker;
}
async function prepForOcr(file){
  const bmp=await createImageBitmap(file);const s=Math.min(2.5,2000/Math.max(bmp.width,bmp.height));
  const c=document.createElement('canvas');c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);
  const x=c.getContext('2d');x.filter='grayscale(1) contrast(1.5)';x.drawImage(bmp,0,0,c.width,c.height);
  return await new Promise(r=>c.toBlob(b=>r(b||file),'image/png'));
}
function parseLabelText(raw){
  const text=raw.replace(/(\d)[oO](?=\d|\s*g\b)/g,'$10').replace(/(\d)\s*[,·]\s*(\d)/g,'$1.$2');
  const lines=text.split(/\n+/).map(l=>l.trim()).filter(Boolean);
  // Which column is per 100g/ml? Count value columns before "100g" in the header line.
  let col=0;
  const head=lines.find(l=>/100\s*(g|m[l1i]|9)\b/i.test(l)&&/(per|typical|each|serving|portion|contains|biscuit|bar|pack|slice)/i.test(l));
  if(head){const before=head.slice(0,head.search(/100\s*(g|m[l1i]|9)\b/i));
    const cues=(before.match(/\bper\b|\beach\b|serving|portion|\(\s*\d+\s*(g|ml)\s*\)/gi)||[]).length;
    col=cues>1?cues-1:0; if(/serving|portion|each|biscuit|bar|slice/i.test(before)&&!/per\s*$/i.test(before.trim()))col=Math.max(col,1);}
  const nums=l=>{const out=[];const re=/(<\s*)?(\d+(?:\.\d+)?)\s*(mg|g)?\s*(%)?/g;let m;
    while((m=re.exec(l))){if(m[4])continue;let t=m[2];
      if(!m[3]&&t.includes('.')&&t.length>3&&t.endsWith('9'))t=t.slice(0,-1); // "g" misread as "9"
      let v=parseFloat(t);if(m[3]==='mg')v=v/1000;out.push(v)}return out};
  const pick=(test,skip)=>{for(const l of lines){const low=l.toLowerCase();if(!test.test(low)||skip&&skip.test(low))continue;
    if(/trace/.test(low)&&!nums(l).length)return 0;const n=nums(l.replace(/^[^0-9<]*/,''));if(n.length)return n[Math.min(col,n.length-1)]}return null};
  const r={fat:pick(/\bfat\b/,/saturat|unsaturat|fatty|low fat/),sat:pick(/saturat|\bsat\.?\s*fat/,/unsaturat|mono|poly/),
    sugar:pick(/sugar/,/free/),salt:pick(/\bsalt\b/,/free|low salt/)};
  if(r.salt==null){const na=pick(/sodium/);if(na!=null)r.salt=Math.round(na*250)/100}
  for(const k in r)if(r[k]!=null&&(r[k]>100||r[k]<0))r[k]=null;
  if(r.sat!=null&&r.fat!=null&&r.sat>r.fat)r.sat=null;
  const flat=raw.replace(/\s+/g,' ');const i=flat.search(/ingredients?\s*[:;.]?/i);
  let ingredients='';if(i>=0){ingredients=flat.slice(i).replace(/^ingredients?\s*[:;.]?\s*/i,'');const end=ingredients.search(/allergy|allergen advice|nutrition|storage|store in|best before|typical values/i);if(end>0)ingredients=ingredients.slice(0,end);ingredients=ingredients.slice(0,1500).trim()}
  const drink=/100\s*m[l1i]\b/i.test(text);
  return {per100:r,ingredients,kind:drink?'drink':'food',found:Object.values(r).filter(v=>v!=null).length,colGuess:col};
}
async function readLabel(files){
  files=[...files].slice(0,3);
  busy(ocrWorker?'Reading the label…':'Reading the label… The first time takes a little longer while the reader downloads.');
  try{
    const w=await getOcr();let text='';
    for(const f of files){const {data}=await w.recognize(await prepForOcr(f));text+='\n'+data.text}
    const r=parseLabelText(text);
    if(!r.found&&!r.ingredients)return message('Couldn’t read the numbers','Try a closer, straight-on photo of the nutrition table in good light.'+(store.get('key','')?' Or try reading it with Gemini.':''),
      [['Try again',()=>$('fLabel').click()],...(store.get('key','')?[['Read with Gemini',()=>readLabelGemini(files),1]]:[]),['Type values in',()=>showForm({}),1]]);
    showForm({code:pendingCode,kind:r.kind,per100:r.per100,ingredients:r.ingredients,source:'label',basis:'label_per_100'},{
      banner:`Read on your phone: ${r.found} of 4 values. Check they match the <b>per 100${r.kind==='drink'?'ml':'g'}</b> column, fix any that are wrong, then tap Check it.`,files});
  }catch(e){message('Label reader problem',String(e&&e.message||e).slice(0,200),[['Try again',()=>readLabel(files)],['Type values in',()=>showForm({}),1]])}
}

/* ---------- Better swaps from Open Food Facts ---------- */
const OFF_FIELDS='code,product_name,product_name_en,brands,nutriments,ingredients_text_en,ingredients_text,categories_tags';
function fromOff(x,code){
  const n=x.nutriments||{},tags=x.categories_tags||[];
  const salt=num(n.salt_100g)??(num(n.sodium_100g)!=null?Math.round(n.sodium_100g*250)/100:null);
  return {name:[String(x.brands||'').split(',')[0].trim(),String(x.product_name_en||x.product_name||'').trim()].filter(Boolean).join(' ').slice(0,120),
    code:String(code||x.code||''),source:'off',kind:tags.some(t=>t.includes('en:beverages'))?'drink':'food',category:catFromTags(tags),
    cats:tags.filter(t=>t.startsWith('en:')).slice(-4),
    per100:{fat:num(n.fat_100g),sat:num(n['saturated-fat_100g']),sugar:num(n.sugars_100g),salt},basis:'label_per_100',
    ingredients:String(x.ingredients_text_en||x.ingredients_text||'')};
}
const RANK={green:0,amber:1,red:2,grey:3};
async function loadSwaps(p){
  const box=$('swaps');if(!box)return;
  const mine=evaluate(p).verdict;if(mine!=='red'&&mine!=='amber')return;
  box.innerHTML='<p class="kicker">Better swaps</p><p class="note" style="margin:0">Looking for similar products…</p>';
  const urls=[];
  for(const t of (p.cats||[]).slice().reverse().slice(0,2))urls.push('https://world.openfoodfacts.org/api/v2/search?categories_tags='+encodeURIComponent(t)+'&countries_tags=en:united-kingdom&page_size=80&sort_by=popularity_key&fields='+OFF_FIELDS);
  if(p.name)urls.push('https://world.openfoodfacts.org/cgi/search.pl?action=process&json=1&search_simple=1&page_size=80&sort_by=unique_scans_n&tagtype_0=countries&tag_contains_0=contains&tag_0=united-kingdom&fields='+OFF_FIELDS+'&search_terms='+encodeURIComponent(p.name.split(' ').slice(-3).join(' ')));
  const seen=new Set([p.code]);let found=[];
  for(const u of urls){
    if(found.length>=5)break;
    try{const j=await(await fetch(u)).json();
      for(const x of j.products||[]){if(!x.code||seen.has(x.code))continue;seen.add(x.code);
        const q=fromOff(x);if(q.per100.sat==null||!q.name)continue;const v=evaluate(q).verdict;
        if(RANK[v]<RANK[mine])found.push({q,v})}}catch{}
  }
  if(current!==p)return;
  found.sort((a,b)=>RANK[a.v]-RANK[b.v]||a.q.per100.sat-b.q.per100.sat);found=found.slice(0,5);
  box.innerHTML='<p class="kicker">Better swaps</p>'+(found.length?'<ul class="list swaps">'+found.map((f,i)=>`<li><button class="item" type="button" data-s="${i}"><span class="dot d-${f.v}"></span><span>${esc(f.q.name)}</span><span class="when">${esc(f.q.per100.sat)}g sat</span></button></li>`).join('')+'</ul><p class="note">From Open Food Facts. Tap one to see its full check.</p>':'<p class="note" style="margin:0">No better match found in the database for this one.</p>');
  box.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const f=found[+b.dataset.s];showResult({...f.q},'A suggested swap. Not saved unless you check it again.')});
}
