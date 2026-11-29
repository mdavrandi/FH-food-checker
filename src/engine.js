/* ---------- Her sheet ---------- */
const T={food:{fat:[3,17.5],sat:[1.5,5],sugar:[5,22.5],salt:[0.3,1.5]},drink:{fat:[1.5,8.75],sat:[0.75,2.5],sugar:[2.5,11.25],salt:[0.3,0.75]}};
const SHEET={
green:"fresh, frozen, dried or canned fruit and vegetables (in juice or water)|vegetable soups without cream|wholegrain bread, pitta, chapatti without fat, flour tortillas, bagels|wholegrain pasta, rice, noodles|wholegrain breakfast cereals, porridge oats, muesli|couscous, pearl barley, bulgur wheat|potatoes, sweet potatoes, yam, plantain|breadsticks, rye crispbreads, water biscuits, plain rice cakes|fruit teacakes, crumpets, malt bread, English muffins|plain popcorn|baked beans, peas, kidney beans, chickpeas, lentils|reduced fat hummus|soya mince, tofu, edamame beans, soya nuts, Quorn|fish and shellfish (FH: shellfish limited)|oily fish: mackerel, sardines, pilchards, salmon, trout, herring|eggs boiled, scrambled or poached (FH: 3-4 a week)|unsalted nuts and nut butters under 10% saturated fat, all seeds|lean pork, ham, lamb, beef, extra lean mince|chicken and turkey without skin, veal, rabbit, game|skimmed or 1% milk, buttermilk, soya or oat drinks with calcium|low fat low sugar yogurt, fat free fromage frais|yogurts and mini drinks with plant sterols or stanols|cottage cheese, quark, ricotta, extra light cheese spread|olive, rapeseed, sunflower, soya, corn and nut oils|spreads from vegetable oils, spreads with plant sterols|sugar free jelly, sweeteners|herbs, spices, pepper, lemon juice, garlic|tomato based sauces, ketchup|water, tea, coffee with low fat milk, sugar free squash and diet fizzy drinks",
amber:"canned fruit in syrup (drain it)|fruit juice and smoothies (150ml a day max)|naan bread, paratha|roast potatoes, oven chips|crackers, semi-sweet biscuits (lowest saturated fat)|homemade cakes, carrot cake, muffins, fruit loaves|cereal bars|baked crisps, low fat crisps|hummus|vegetarian sausages and burgers|canned fish in oil (drained), fish fingers, fish cakes, battered fish (remove batter)|fried eggs, omelettes|nut and seed bars|reduced fat coconut milk|lean bacon, low fat sausages, low fat burgers, mutton|liver (FH: limit)|coated meat, meatballs|semi-skimmed milk, reduced fat evaporated milk|fromage frais|reduced fat cheddar, edam, brie, camembert, mozzarella, feta, paneer, soft goat's cheese|light cheese spread|dark chocolate|boiled sweets, gums|honey, jam, marmalade|sorbet, low fat or non-dairy ice cream|reduced salt soy sauce and stock|light mayonnaise, light salad cream|half fat creme fraiche, oat cream, soya cream",
red:"coleslaw|onion rings, battered vegetables, pakoras, samosas|garlic bread, croissants, waffles, puris|pilau, biryani, fried rice|sugar or chocolate coated breakfast cereals|deep fried chips|pizza with fatty meat or lots of cheese|cakes, pastries, pasties, pies, doughnuts|steamed and sponge puddings|filled or coated biscuits, shortbread|crisps, cheese snacks, cheese crackers, Bombay mix|seafood in creamy or cheesy sauce, Marie Rose sauce|quiche, scotch eggs, cheese omelettes|coconut, coconut cream, full fat coconut milk|salted nuts, nut butters over 10% saturated fat|fatty meat, belly pork, duck, goose|sausages, streaky bacon, sausage rolls, chicken Kiev|whole milk, sheep's or goat's milk, condensed milk|full fat creamy yogurts|cheddar, gouda, parmesan, stilton, cream cheese, mascarpone, full fat cheese spread, fried paneer|hydrogenated vegetable oil, palm oil, coconut oil|butter, lard, suet, dripping, ghee|milk or white chocolate, fudge, toffee, meringue|sugar, treacle, syrup, Indian sweets|cheesecake, trifle, full fat dairy ice cream|salt, garlic salt, soy sauce, oily pickles|cream: single, double, whipping, clotted, soured; creme fraiche|sauces made with butter, cream or full cream milk|squash, fizzy drinks, flavoured water and energy drinks with added sugar, hot chocolate"};
const SHEET_ITEMS=Object.entries(SHEET).flatMap(([v,s])=>s.split('|').map(t=>({v,t})));

const lvl=(v,t)=>v==null?null:v<=t[0]?'low':v>=t[1]?'high':'med';
function avoidFlags(txt){
  const t=txt.replace(/peanut butter|nut butter|cocoa butter|shea butter|butter ?beans?|ice cream|cream of tartar|salad cream|oat cream|soya cream|cream crackers?/g,' ');
  const f=[];
  if(/hydrogenated/.test(t))f.push(['hydrogenated vegetable oil',2]);
  if(/\bpalm\b(?!\s*(sugar|hearts?))/.test(t))f.push(['palm oil',1]);
  if(/coconut\s*(oil|fat|cream)|creamed coconut/.test(t))f.push(['coconut oil or cream',1]);
  if(/\bbutter\b|butteroil|butterfat/.test(t))f.push(['butter',1]);
  if(/\b(lard|suet|dripping|ghee|tallow|beef fat|pork fat)\b/.test(t))f.push(['animal fat (lard, suet, ghee)',1]);
  if(/\bcream\b/.test(t))f.push(['cream',1]);
  return f;
}
function evaluate(p){
  const kind=p.kind==='drink'?'drink':'food',th=T[kind],n=p.per100||{},cat=p.category||'general',u=kind==='drink'?'ml':'g';
  const L={fat:lvl(n.fat,th.fat),sat:lvl(n.sat,th.sat),sugar:lvl(n.sugar,th.sugar),salt:lvl(n.salt,th.salt)};
  const txt=((p.ingredients||'')+' '+(p.name||'')).toLowerCase();
  const why=[],good=[],fh=[];let v=0,unsure=false;
  const up=(x,r)=>{v=Math.max(v,x);why.push(r)};
  const flags=avoidFlags(txt);
  if(cat==='oil_spread'){
    if(flags.length)up(2,'Made with '+flags.map(f=>f[0]).join(', ')+', which is on her "best avoided" list.');
    else if(/olive|rapeseed|sunflower|soya|soybean|corn|groundnut|walnut|linseed|nut oil|vegetable oil/.test(txt))good.push('Made from unsaturated oils, a best choice on her sheet. Use in small amounts.');
    else unsure=true;
  }else if(cat==='nuts_seeds'&&n.sat!=null){
    if(n.sat<10)good.push('Nuts and seeds under 10% saturated fat are a best choice on her sheet.');
    else up(2,'Over 10% saturated fat ('+n.sat+'g per 100g). Her sheet says avoid these nuts or nut butters.');
  }else if(n.sat==null){unsure=true}
  else if(L.sat==='high')up(2,'Saturated fat is high ('+n.sat+'g per 100'+u+'). This is the main thing to keep low for FH.');
  else if(L.sat==='med')up(1,'Saturated fat is medium ('+n.sat+'g per 100'+u+'). Fine now and then.');
  else good.push('Low in saturated fat.');
  if(cat!=='oil_spread')for(const [name,sev] of flags)up(sev,'Contains '+name+(sev===2?'. Her sheet says always avoid this.':', which is on her "best avoided" list.'));
  if(cat==='juice')up(1,'Fruit juice and smoothies are "occasionally": 150ml a day at most.');
  else if(kind==='drink'&&n.sugar!=null&&n.sugar>2.5&&/\b(sugar|glucose|fructose|syrup|dextrose|sucrose|honey)\b/.test(txt))up(2,'This drink has added sugar. Her sheet says avoid sugary squash and fizzy drinks.');
  else if(L.sugar==='high')up(1,'High in sugar ('+n.sugar+'g per 100'+u+').');
  if(L.salt==='high')up(1,'High in salt ('+n.salt+'g per 100'+u+').');
  if(cat==='nuts_seeds'&&L.salt==='high')why.push('Choose unsalted versions.');
  if(L.fat==='high'&&L.sat!=='high'&&cat==='general'&&n.sat!=null)good.push('Fat is high but mostly the unsaturated (better) kind.');
  if(/plant\s*(sterol|stanol)|phytosterol|\bsterols?\b|\bstanols?\b/.test(txt))good.push('Has added plant sterols/stanols, which help lower cholesterol.');
  if(/\boat/.test(txt))good.push('Contains oats (soluble fibre helps lower cholesterol).');
  if(/wholegrain|whole grain|wholemeal|whole wheat/.test(txt))good.push('Wholegrain.');
  if(/\bsoya\b|\bsoy\b|tofu|edamame/.test(txt)&&!/soy sauce/.test(txt))good.push('Contains soya.');
  if(/\begg|yolk/.test(txt))fh.push('Contains egg. Her sheet says 3–4 eggs a week with FH.');
  if(/\bliver\b/.test(txt))fh.push('Contains liver. FH: limit this.');
  if(/\bkidney\b(?!\s*beans?)/.test(txt))fh.push('Contains kidney. FH: ask her dietitian how much.');
  if(/prawn|shrimp|crab|lobster|mussel|squid|scallop|oyster|shellfish|crayfish/.test(txt))fh.push('Contains shellfish. FH: ask her dietitian how much.');
  const miss=['fat','sat','sugar','salt'].filter(k=>n[k]==null).map(k=>({fat:'fat',sat:'saturates',sugar:'sugars',salt:'salt'}[k]));
  if(miss.length)why.push('Not read: '+miss.join(', ')+'. Tap "Fix values" to add them.');
  const verdict=unsure&&v<2?'grey':['green','amber','red'][v];
  return {verdict,L,why,good,fh,u};
}
const VT={green:'Good choice',amber:'Occasionally',red:'Best avoided',grey:'Not sure yet'};
const VS={green:'On her "best choice" side of the sheet',amber:'OK sometimes, in small amounts',red:'Her sheet says to avoid this',grey:'Couldn’t read enough to decide'};

