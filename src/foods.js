/* ---------- Built-in guide: dishes and ingredients ----------
   verdict|cuisine|type|name|other names|why|swap|fh
   cuisine: ea = East Asian, sea = South-East Asian, me = Turkish & Middle Eastern
   Verdicts judge a typical UK restaurant, takeaway or shop version against the
   Heart UK sheet: saturated fat first, then salt and sugar. */
const FOOD_GUIDE=`
red|ea|ingredient|Soy sauce|shoyu tamari light soy dark soy|Very high in salt; her sheet lists soy sauce as best avoided.|Reduced-salt soy sauce, a few drops, plus ginger, garlic, rice vinegar or lime for flavour.|
amber|ea|ingredient|Reduced-salt soy sauce|low salt soy|Her sheet puts reduced-salt soy sauce in "occasionally". Still salty, so use a little.|Mix with rice vinegar or water to stretch it.|
amber|ea|ingredient|Oyster sauce|oyster|High in salt and some sugar; fine as a small splash in cooking.|Use half and add ginger, garlic and spring onion.|
amber|ea|ingredient|Hoisin sauce|hoisin plum sauce|High in sugar and salt.|Use a thin smear rather than a dip.|
amber|ea|ingredient|Teriyaki sauce|teriyaki|Sugary and salty.|Make your own with reduced-salt soy, a little honey, ginger and garlic.|
amber|ea|ingredient|Miso paste|miso|Low in fat but salty.|A teaspoon goes a long way; skip extra soy sauce.|
red|ea|ingredient|Instant noodles|pot noodle ramen packet instant ramen super noodles|Usually fried in palm oil, with very salty seasoning.|Plain wholewheat or soba noodles with your own stock and vegetables.|
green|ea|ingredient|Soba and wholewheat noodles|soba buckwheat wholewheat noodles|Wholegrain starchy food, low in fat.||
green|ea|ingredient|Rice noodles and plain noodles|rice noodles vermicelli udon egg noodles noodle|Low in fat. Wholegrain types are best.|Choose wholewheat or soba when you can.|
green|ea|ingredient|Brown rice|wholegrain rice brown rice|Wholegrain and low in fat.||
amber|ea|ingredient|White rice|white rice jasmine rice basmati sticky rice sushi rice|Low in fat but refined; her tips say choose brown rice more often.|Mix half brown rice in.|
green|ea|ingredient|Tofu|beancurd bean curd silken tofu firm tofu|Soya protein, low in saturated fat; a best choice that helps lower cholesterol.|
green|ea|ingredient|Edamame|edamame soya beans soybeans|Soya beans: a best choice on her sheet.||
green|ea|ingredient|Unsweetened soya drink|soy milk soya milk|A best choice if it has added calcium.|Pick unsweetened with added calcium.|
green|ea|ingredient|Sesame oil|toasted sesame oil|Mostly unsaturated fat. Use small amounts for flavour.||
green|ea|ingredient|Sesame seeds|sesame|Seeds are a best choice.||
green|ea|ingredient|Seaweed and nori|nori seaweed wakame kelp kombu|Very low in fat.|Seasoned seaweed snacks can be salty, so check the label.|
amber|ea|ingredient|Kimchi|kimchi|Fermented vegetables, low in fat but salty.|A small side portion.|
amber|ea|ingredient|Gochujang|gochujang chilli paste korean chilli|Sugary and salty.|Use a little, mixed with water or vinegar.|
amber|ea|ingredient|Mirin|mirin rice wine|Sugary.|Use a small splash.|
amber|ea|ingredient|Dashi and stock cubes|dashi stock cube bouillon chicken stock|Salty; her sheet suggests reduced-salt stock.|Reduced-salt stock or homemade.|
red|ea|ingredient|Pork belly|pork belly samgyeopsal belly pork|Fatty meat: her sheet lists belly pork as best avoided.|Lean pork loin or chicken breast.|
red|ea|ingredient|Duck|duck crispy duck aromatic duck peking duck|Fatty meat: her sheet lists duck as best avoided.|Skinless chicken or turkey.|
amber|ea|ingredient|Char siu pork|char siu chinese roast pork bbq pork|Often lean pork, but with a sugary, salty glaze.|Small amounts, with lots of vegetables.|
green|ea|ingredient|Prawns and shrimp|prawn shrimp king prawn|Very low in saturated fat.||Shellfish: her sheet says people with FH may be sensitive to it. Ask her dietitian how much.
green|ea|ingredient|Squid and octopus|squid calamari octopus|Low in fat when not fried.|Avoid battered calamari.|Seafood high in cholesterol: ask her dietitian how much.
red|ea|dish|Sweet and sour chicken|sweet sour battered chicken|Battered and deep fried, in a very sugary sauce.|Stir-fried chicken breast with vegetables and plain rice.|
amber|ea|dish|Chow mein|chow mein lo mein stir fried noodles|Fried noodles: oil and salty sauces add up.|Ask for less oil and sauce, with extra vegetables.|
red|ea|dish|Egg fried rice|fried rice special fried rice yangzhou|Her sheet lists fried rice as best avoided.|Boiled or steamed rice.|Contains egg: counts toward 3–4 eggs a week.
green|ea|dish|Steamed rice|boiled rice plain rice|Low in fat. Brown rice is best.||
amber|ea|dish|Kung pao chicken|kung po gong bao chicken|Chicken and peanuts are fine, but stir-fry oil and salty sauce add up.|Ask for less oil and sauce.|
amber|ea|dish|Beef in black bean sauce|black bean beef chicken black bean|Lean meat with a very salty sauce.|Pick chicken, with extra vegetables.|
red|ea|dish|Crispy chilli beef|crispy beef chilli beef|Battered, deep fried and sugary.|Beef and broccoli stir-fry.|
green|ea|dish|Steamed fish with ginger and spring onion|steamed fish ginger|Steamed fish with very little fat.|Go easy on the soy sauce.|
amber|ea|dish|Hot and sour soup|hot sour soup|Low in fat but salty.||Often contains egg.
amber|ea|dish|Wonton soup|wonton|Low in fat but salty broth.||Often contains prawns (shellfish).
green|ea|dish|Har gow (steamed prawn dumplings)|har gow prawn dumpling steamed dumpling|Steamed, with very little fat.||Prawns are shellfish: ask her dietitian how much.
amber|ea|dish|Siu mai and pork dumplings|siu mai shumai pork dumpling bao char siu bao|Pork filling adds saturated fat; steamed is better than fried.|Steamed vegetable or prawn dumplings.|
amber|ea|dish|Gyoza|gyoza potsticker jiaozi|Pan-fried with a pork filling.|Steamed, or with a vegetable or chicken filling.|
red|ea|dish|Spring rolls|spring roll egg roll|Deep fried pastry.|Fresh summer rolls in rice paper.|
red|ea|dish|Prawn toast and prawn crackers|prawn toast prawn cracker|Deep fried.|Edamame as a starter.|
green|ea|dish|Sushi|sushi maki nigiri california roll salmon roll cucumber roll|Low in fat; oily fish types are a best choice.|Avoid tempura and mayonnaise rolls, and use little soy sauce.|
green|ea|dish|Sashimi|sashimi|Raw fish, low in saturated fat; salmon and mackerel are oily fish.|Go easy on the soy sauce.|
red|ea|dish|Tempura|tempura|Battered and deep fried.|Grilled or steamed versions.|
red|ea|dish|Katsu curry|katsu chicken katsu|Breaded and deep fried, with a fatty curry sauce.|Grilled chicken with rice and vegetables.|
green|ea|dish|Teriyaki salmon|salmon teriyaki|Oily fish is a best choice. The sauce is sugary, so keep it small.||
amber|ea|dish|Chicken teriyaki|teriyaki chicken|Often uses skin-on thigh, with a sugary glaze.|Skinless chicken breast.|
red|ea|dish|Tonkotsu ramen|tonkotsu pork ramen|Pork-bone broth is rich in fat; also very salty.|Clear chicken or vegetable ramen, and leave some broth.|
amber|ea|dish|Ramen and noodle soups|ramen shoyu ramen miso ramen udon soup noodle soup|Broth is very salty; toppings vary.|Leave most of the broth; choose chicken, tofu or vegetables.|Often topped with a soft-boiled egg.
amber|ea|dish|Miso soup|miso soup|Low in fat but salty.|A small bowl.|
amber|ea|dish|Yakitori|yakitori chicken skewer|Grilled, but thigh, skin and glaze add fat and sugar.|Breast meat skewers.|
amber|ea|dish|Okonomiyaki|okonomiyaki japanese pancake|Mayonnaise, egg and often pork belly.|Skip the mayonnaise and pork belly.|Contains egg.
green|ea|dish|Onigiri|onigiri rice ball|Rice with a little filling; low in fat.|Tuna or salmon fillings; avoid mayo.|
green|ea|dish|Bibimbap|bibimbap|Rice, vegetables and a little meat. A good balance.|Go easy on the gochujang.|Usually topped with an egg: counts toward 3–4 a week.
amber|ea|dish|Bulgogi|bulgogi korean beef|Thin beef in a sugary, salty marinade.|Lean beef or chicken, with lots of vegetables.|
red|ea|dish|Korean fried chicken|korean fried chicken kfc yangnyeom|Double fried, often with a sugary glaze.|Grilled chicken.|
amber|ea|dish|Japchae|japchae glass noodles|Glass noodles stir-fried in oil and soy sauce.|Ask for less oil, with extra vegetables.|
amber|ea|dish|Tteokbokki|tteokbokki rice cakes|Sugary, salty sauce; fish cakes are processed.|A small portion.|
amber|ea|dish|Kimbap|kimbap gimbap|Mostly rice and vegetables, but often with ham and egg.|Tuna or vegetable fillings.|Usually contains egg.
red|sea|ingredient|Coconut milk|coconut milk full fat coconut milk santan|Very high in saturated fat; her sheet lists full-fat coconut milk as best avoided.|Reduced-fat coconut milk, or half coconut milk and half stock or low-fat yogurt.|
amber|sea|ingredient|Reduced-fat coconut milk|light coconut milk lite coconut milk reduced fat coconut milk|Her sheet puts this in "occasionally".|Use part, topped up with stock.|
red|sea|ingredient|Coconut cream and creamed coconut|coconut cream creamed coconut block|Very high in saturated fat; her sheet lists coconut cream as best avoided.|Reduced-fat coconut milk in small amounts.|
red|sea|ingredient|Coconut oil|coconut oil|Very high in saturated fat; her sheet lists it as best avoided.|Rapeseed, sunflower or groundnut oil.|
red|sea|ingredient|Desiccated coconut|desiccated coconut coconut flakes|Her sheet lists coconut as best avoided.|Toasted sesame seeds or chopped unsalted peanuts for crunch.|
red|sea|ingredient|Palm oil|palm oil red palm|High in saturated fat; best avoided.|Rapeseed or sunflower oil.|
red|sea|ingredient|Fish sauce|nam pla fish sauce nuoc mam|Very high in salt, like soy sauce.|A few drops in cooking, with lime and herbs for flavour.|
red|sea|ingredient|Shrimp paste|shrimp paste belacan terasi|Very salty.|Use a tiny amount.|
green|sea|ingredient|Thai herbs and spices|lemongrass galangal ginger kaffir lime leaf thai basil coriander chilli turmeric garlic|Herbs and spices are a best choice.||
green|sea|ingredient|Tamarind|tamarind|Very low in fat. Watch for added sugar in pastes.||
amber|sea|ingredient|Palm sugar|palm sugar jaggery|Sugar; keep it small.||
green|sea|ingredient|Unsalted peanuts|peanuts groundnuts|Nuts under 10% saturated fat are a best choice.|Avoid salted or honey-roasted.|
green|sea|ingredient|Tempeh|tempeh|Fermented soya: a best choice.||
green|sea|ingredient|Rice paper|rice paper wrappers|Very low in fat.||
amber|sea|ingredient|Sambal and chilli sauces|sambal sriracha sweet chilli sauce|Sugary or salty.|Fresh chilli and lime.|
red|sea|dish|Thai green and red curry|green curry red curry thai curry|Made with full-fat coconut milk.|Make it with light coconut milk and extra vegetables; choose chicken or prawn.|
red|sea|dish|Massaman and panang curry|massaman panang|Coconut milk, often with fatty beef.|Jungle curry, or a homemade curry with light coconut milk.|
amber|sea|dish|Jungle curry|jungle curry gaeng pa|No coconut milk, so much lower in saturated fat. Salty.||
amber|sea|dish|Tom yum soup|tom yum|Clear broth, low in fat but salty.|Leave some broth.|Often contains prawns (shellfish).
red|sea|dish|Tom kha|tom kha gai coconut soup|Coconut milk soup.|Tom yum instead.|
amber|sea|dish|Pad thai|pad thai|Fried noodles with oil, sugar, egg and peanuts.|Ask for less oil and sugar; choose chicken, tofu or prawn.|Contains egg.
amber|sea|dish|Pad kra pao|pad krapow holy basil stir fry basil chicken|Stir-fried mince, salty; often topped with a fried egg.|Chicken breast, no fried egg.|Fried egg: counts toward 3–4 a week.
green|sea|dish|Som tam (papaya salad)|som tam papaya salad|Fresh, low in fat. Fish sauce adds salt.||May contain dried shrimp.
green|sea|dish|Larb|larb laab larp|Lean minced meat with herbs and lime; low in fat.|Chicken or turkey mince.|
amber|sea|dish|Chicken satay|satay sate|Grilled chicken is fine, but the peanut sauce often has coconut milk and sugar.|Have a little sauce on the side.|
amber|sea|dish|Thai fish cakes|thai fish cake tod man pla|Fried.|Steamed or grilled fish.|
red|sea|dish|Mango sticky rice|mango sticky rice|Coconut cream and sugar.|Fresh mango on its own.|
red|sea|dish|Nasi lemak|nasi lemak coconut rice|Coconut rice, fried anchovies or chicken, sambal and egg.|Plain rice with grilled fish and vegetables.|Contains egg.
red|sea|dish|Laksa|laksa curry laksa|Coconut milk broth.|Clear noodle soup such as pho.|Often contains prawns.
red|sea|dish|Beef rendang|rendang|Coconut milk with fatty beef.|Lean beef or chicken cooked with light coconut milk.|
red|sea|dish|Nasi goreng|nasi goreng indonesian fried rice|Fried rice; her sheet lists it as best avoided.|Plain rice.|Usually topped with a fried egg.
amber|sea|dish|Mee goreng|mee goreng bami goreng fried noodles|Fried noodles with oil and salty sauces.|Ask for less oil.|Often contains egg.
red|sea|dish|Roti canai|roti canai roti prata paratha|Flaky bread made with ghee or margarine.|Plain chapati or rice.|
amber|sea|dish|Gado-gado|gado gado|Vegetables, tofu and egg are fine; the peanut sauce is rich and sugary.|Sauce on the side.|Contains egg.
green|sea|dish|Pho|pho vietnamese noodle soup|Clear broth with lean meat and herbs. Low in fat but salty.|Leave some broth.|
green|sea|dish|Summer rolls|summer roll fresh spring roll goi cuon rice paper roll|Fresh, not fried; low in fat.||Often contain prawns.
amber|sea|dish|Banh mi|banh mi|Often includes pâté and fatty pork.|Grilled chicken or tofu filling, no pâté.|Pâté is usually liver: FH says limit.
amber|sea|dish|Bun cha|bun cha|Grilled pork patties (often fatty) with noodles.|Lean pork or chicken.|
amber|sea|dish|Chicken adobo|adobo|Soy sauce and vinegar stew; salty, and often uses thigh.|Skinless chicken breast with reduced-salt soy.|
red|sea|dish|Lechon and crispy pata|lechon crispy pata pork crackling|Fatty pork with crackling.|Lean roast pork.|
red|sea|dish|Lumpia|lumpia|Deep fried rolls.|Fresh lumpia (not fried).|
green|sea|dish|Sinigang|sinigang|Sour broth with vegetables; low in fat if made with lean meat or fish.|Fish or prawns rather than pork belly.|
amber|sea|dish|Pancit|pancit bihon canton|Stir-fried noodles, oil and soy.|Extra vegetables, less oil.|
green|me|ingredient|Olive oil|olive oil zeytinyagi|Unsaturated: a best choice on her sheet. Use in moderate amounts.||
green|me|ingredient|Tahini|tahini tahin sesame paste|Seed butter, mostly unsaturated fat.|Plain tahini; tahini-and-sugar spreads are sweets.|
amber|me|ingredient|Hummus|hummus houmous humus|Her sheet puts hummus in "occasionally" and reduced-fat hummus as a best choice.|Reduced-fat hummus.|
green|me|ingredient|Chickpeas, lentils and beans|chickpeas nohut lentils mercimek beans fasulye broad beans fava|Pulses: a best choice that helps lower cholesterol.||
green|me|ingredient|Bulgur and freekeh|bulgur bulgar burghul freekeh|Wholegrain: a best choice.||
green|me|ingredient|Wholemeal pitta and flatbread|pitta pita lavash flatbread yufka|A best choice when wholemeal and made without fat.||
red|me|ingredient|Full-fat yogurt|turkish yogurt greek yogurt full fat yogurt suzme yogurt yoğurt|Her sheet lists full-fat, thick and creamy yogurt as best avoided.|Low-fat or 0% Greek-style yogurt.|
green|me|ingredient|Low-fat yogurt|low fat yogurt 0% yogurt fat free yogurt|A best choice.||
amber|me|ingredient|Ayran|ayran doogh yogurt drink|Usually made with full-fat yogurt and salt.|Make it with low-fat yogurt and less salt.|
red|me|ingredient|Labneh|labneh labne strained yogurt cheese|Rich, like a full-fat cheese spread.|Low-fat quark or 0% Greek yogurt with olive oil and za'atar.|
amber|me|ingredient|Feta and white cheese|feta beyaz peynir white cheese|Her sheet puts feta in "occasionally"; it is also salty.|Reduced-fat feta, in small amounts.|
red|me|ingredient|Halloumi|halloumi hellim|High in saturated fat and salt.|Reduced-fat halloumi, rarely; or grilled tofu.|
red|me|ingredient|Kaşar and hard cheese|kasar kashkaval hard cheese|Like cheddar: her sheet lists hard cheese as best avoided.|Reduced-fat cheese, in small amounts.|
red|me|ingredient|Sucuk|sucuk sujuk soudjouk|Fatty, salty sausage.|Lean chicken or turkey.|
amber|me|ingredient|Pastırma|pastirma basturma|Lean cured beef, but very salty.|A thin slice occasionally.|
red|me|ingredient|Lamb mince|lamb mince minced lamb|Usually fatty; her sheet lists fatty cuts of lamb as best avoided.|Extra-lean beef or turkey mince.|
red|me|ingredient|Butter and ghee|tereyagi sade yag clarified butter samna|Her sheet lists butter and ghee as best avoided.|Olive or rapeseed oil.|
green|me|ingredient|Olives|olives zeytin|Mostly unsaturated fat; salty, so keep portions small.|Rinse brined olives.|
amber|me|ingredient|Pomegranate molasses and pekmez|pomegranate molasses nar eksisi pekmez grape molasses date syrup|Mostly sugar.|Use a little.|
green|me|ingredient|Sumac, za'atar and pul biber|sumac zaatar za'atar pul biber isot paprika cumin|Herbs and spices are a best choice.||
green|me|dish|Lentil soup (mercimek)|mercimek corbasi lentil soup red lentil soup|Pulses, low in fat.|Skip the butter drizzle; use olive oil and lemon.|
green|me|dish|Dishes cooked in olive oil|zeytinyagli imam bayildi green beans in olive oil taze fasulye|Vegetables cooked in olive oil: a best choice.||
green|me|dish|Dolma and sarma|dolma sarma stuffed vine leaves yaprak sarma stuffed peppers|Rice, herbs and olive oil. Meat-filled versions are amber.|The olive oil and rice version.|
green|me|dish|Tabbouleh and kısır|tabbouleh tabouli kisir bulgur salad|Bulgur, herbs and olive oil.||
green|me|dish|Fattoush and shepherd's salad|fattoush coban salatasi shepherd salad|Vegetables and olive oil.|Baked rather than fried pitta.|
amber|me|dish|Falafel|falafel|Deep fried, though in vegetable oil (not much saturated fat).|Baked falafel.|
green|me|dish|Chicken shish kebab|chicken shish tavuk sis chicken kebab|Grilled lean chicken: a best choice.|Low-fat yogurt sauce, not garlic mayo.|
amber|me|dish|Lamb shish kebab|lamb shish kuzu sis|Grilled, but lamb is often fatty.|Chicken shish.|
red|me|dish|Doner kebab|doner donner gyro|Mostly fatty minced meat, plus sauces.|Chicken shish in pitta with salad.|
amber|me|dish|Chicken shawarma|shawarma chicken shawarma|Often thigh with skin and fat, plus garlic sauce.|Chicken breast, with yogurt and chilli sauce.|
red|me|dish|Köfte|kofte kofta meatballs izgara kofte|Usually lamb or fatty beef mince.|Make with extra-lean beef or turkey.|
amber|me|dish|Lahmacun|lahmacun turkish pizza|Thin bread with a little minced meat. Salty.|Add lots of salad and lemon.|
red|me|dish|Cheese or meat pide|pide kasarli pide kiymali pide|Lots of cheese or fatty mince; often butter-brushed.|Vegetable pide without butter.|
red|me|dish|Börek|borek burek su boregi sigara boregi|Pastry with butter and cheese or mince.|Baked filo with spinach and low-fat cheese, brushed with olive oil.|
amber|me|dish|Gözleme|gozleme|Depends on the filling: spinach is better than cheese or mince.|Spinach or potato filling, with no butter on top.|
amber|me|dish|Menemen|menemen|Eggs with tomatoes and peppers. Fine with olive oil, not butter.|Cook in olive oil.|Eggs: counts toward 3–4 a week.
amber|me|dish|Pilav|pilav pilaf rice pilaf bulgur pilavi|Often cooked with butter.|Cook in olive oil; use bulgur or brown rice.|
red|me|dish|Baklava|baklava|Butter-soaked pastry and syrup.|Fresh fruit, or a few unsalted pistachios.|
amber|me|dish|Turkish delight|lokum turkish delight|Almost fat-free but sugary; like boiled sweets on her sheet.|One piece, occasionally.|
red|me|dish|Halva|helva halva tahini halva|Very sugary.|Plain tahini on toast with a little honey.|
red|me|dish|Künefe|kunefe kanafeh knafeh|Cheese, butter and syrup.|Fruit.|
red|me|dish|Rice pudding (sütlaç)|sutlac rice pudding muhallebi|Usually made with whole milk and sugar.|Make it with skimmed or 1% milk and less sugar.|
amber|me|dish|Simit|simit|White bread with sesame seeds and molasses.|Wholemeal bread or pitta.|
`.trim().split('\n').map(l=>{const [v,c,type,name,al,why,swap,fh]=l.split('|');return {v,c,type,name,al:(al||'').toLowerCase(),why,swap,fh}});
const CUISINES={ea:'East Asian',sea:'South-East Asian',me:'Turkish & Middle Eastern'};
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
function guideMatches(q){
  const words=fold(q).split(/[\s,]+/).filter(x=>x.length>1).map(stem);if(!words.length)return [];
  const score=f=>{const hay=' '+fold(f.name+' '+f.al)+' ';let s=0;
    for(const w of words){if(new RegExp('\\b'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es)?\\b').test(hay))s+=2;else if(w.length>3&&hay.includes(w))s+=1;else return 0}
    if(fold(f.name).startsWith(words.join(' ')))s+=2;return s};
  return FOOD_GUIDE.map(f=>({f,s:score(f)})).filter(x=>x.s).sort((a,b)=>b.s-a.s).slice(0,6).map(x=>x.f);
}
function guideCard(f,open){
  return `<details class="gcard"${open?' open':''}><summary><span class="dot d-${f.v}"></span><span class="gname">${esc(f.name)}</span><span class="when">${VT[f.v]}</span></summary>
  <div class="gbody"><p>${esc(f.why)}</p>${f.swap?`<p><b>Swap:</b> ${esc(f.swap)}</p>`:''}${f.fh?`<p><b>FH note:</b> ${esc(f.fh)}</p>`:''}<p class="note" style="margin:4px 0 0">${CUISINES[f.c]} ${f.type}. Judged on a typical UK restaurant or shop version.</p></div></details>`;
}
