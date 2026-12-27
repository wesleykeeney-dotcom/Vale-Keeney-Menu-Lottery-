'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path'), crypto=require('node:crypto');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const clone=x=>JSON.parse(JSON.stringify(x));
function app({schedule=[50,67,84,86,87,-1,-1],storage={}}={}){
 const node=(tag,cls,text)=>({tag,cls,textContent:text??'',value:'',children:[],append(...args){this.children.push(...args)},replaceChildren(...args){this.children=[...args]},setAttribute(k,v){this[k]=v},focus(){}});
 const dom={recipeTitle:node('h3'),recipeContent:node('div'),groceryContent:node('div'),groceryAdd:node('button'),groceryExtra:node('input'),groceryClear:node('button'),pantryContent:node('div'),pantrySuggestions:node('div')};
 const state={schedule:[...schedule]};
 const ctx=vm.createContext({node,state,document:{getElementById:id=>dom[id]||null},localStorage:{getItem:k=>storage[k]??null,setItem:(k,v)=>storage[k]=v},validId:i=>Number.isInteger(i)&&i>=0&&i<100,allIds:()=>[],name:i=>'Lottery #'+(i+1),foodWarsMeta:()=>null,switchTab:()=>{}});
 for(const file of ['meals.js','recipe-links.js','recipe-publications.js','pantry.js','grocery.js','pantry-priority.js','recipe-viewer.js'])vm.runInContext(read(file),ctx,{filename:file});
 const run=s=>vm.runInContext(s,ctx),text=n=>[n.textContent||'',...n.children.flatMap(text)].join('\n');
 return {run,dom,state,storage,recipe:i=>{run('recipeViewRender('+i+')');return text(dom.recipeContent)},groceries:()=>{run('groceryRender()');return text(dom.groceryContent)}};
}
test('39 unaffected default grocery mappings remain byte-for-byte equivalent to baseline',()=>{
 const a=app(), ids=[0,1,2,3,5,6,7,8,10,14,15,16,19,30,31,37,40,44,52,58,68,79,80,81,82,83,85,88,89,90,91,92,93,94,95,96,97,98,99];
 const rows=clone(a.run('completeShoppingTemplates()'));
 const entries=ids.map(i=>[String(i),rows[i]]);
 assert.equal(crypto.createHash('sha256').update(JSON.stringify(entries)).digest('hex'),'2f9d6fb306124f5123720210d39cfc0b2450d97d0d37cb82b0684fd426373aad');
 assert.equal(Object.keys(rows).length,44);
 assert.equal(a.run('MEALS.length'),100);
 assert.equal(a.run('Object.keys(RECIPE_LINKS).length - RECIPE_OPT_IN_IDS.length'),34);
 assert.equal(a.run('Object.keys(RECIPE_LINKS).filter(id=>!RECIPE_OPT_IN_IDS.includes(+id)&&approvedRecipeForLottery(+id).methodStatus==="complete").length'),27);
});
test('two selected household defaults have exact ingredients, preserved splits, and optional items excluded',()=>{
 const a=app(),r50=clone(a.run('publishedShoppingRowsForLottery(50)')),r67=clone(a.run('publishedShoppingRowsForLottery(67)'));
 assert.deepEqual(r50.map(r=>r.slice(1)),[['Large flour tortillas','8'],['Shredded mozzarella','2 cups'],['Pepperoni','1 package (size unspecified)'],['Pizza sauce','1 jar (size unspecified)'],['Butter or cooking spray','1 Tbsp butter or a little spray']]);
 assert.deepEqual(r67.map(r=>r.slice(1)),[['Bone-in skin-on chicken thighs','6–8'],['Olive oil','1 Tbsp'],['Kosher salt','1 1/2 tsp'],['Black pepper','1 tsp'],['Garlic powder','2 tsp'],['Onion powder','1 tsp'],['Smoked paprika','1 tsp'],['Italian seasoning','1 1/2 tsp'],['Unsalted butter','6 Tbsp'],['Garlic','5–6 cloves'],['Grated Parmesan','3/4 cup'],['Fresh parsley','1 Tbsp']]);
 assert.match(a.recipe(50),/Documented cooking instructions/);
 assert.match(a.recipe(67),/425°F/);assert.match(a.recipe(67),/remaining 1 tsp Italian seasoning and 1\/2 tsp garlic powder/);
 assert.match(a.recipe(67),/Red pepper flakes.*optional/);
 assert.match(a.groceries(),/Bone-in skin-on chicken thighs — 6–8/);
 assert.doesNotMatch(a.groceries(),/Red pepper flakes|Chicken Better Than Bouillon/);
 for(const id of [50,67])assert.deepEqual(clone(a.run('completeShoppingTemplates()['+id+']')),clone(a.run('publishedShoppingRowsForLottery('+id+')')));
});
test('source cards are explicit about missing methods and original default shopping data stays unchanged',()=>{
 const a=app();
 for(const id of [6,8,86]){const view=a.recipe(id);assert.match(view,/Not cooking-ready/);assert.doesNotMatch(view,/Documented cooking instructions/);}
 assert.match(a.recipe(6),/cheddar/i);assert.match(a.recipe(8),/no cooking instructions/);assert.match(a.recipe(86),/no air-fryer temperature/);
});
test('new photo choices are opt-in only, use exact quantities and restore weekly state on reversion',()=>{
 const storage={'vk-grocery-v03':JSON.stringify({checked:['chicken'],extras:[{name:'fruit'}],pantry:[]}), 'vk-recipe-version-v01':JSON.stringify({'40':'VK-HH-CROCKPOT-BEEF-TIPS-NOODLES-SCREENSHOT-2026-11-17'})};
 const orig=storage['vk-grocery-v03'],a=app({schedule:[18,54,-1,-1,-1,-1,-1],storage});
 const weekly=[...a.state.schedule];
 for(const [id,count] of [[18,12],[54,10]]){
  assert.equal(a.run('recipeLinkFor('+id+')'),null);
  assert.equal(a.run('recipeSetVersionForLottery('+id+',"unknown")'),false);
  assert.equal(a.run('recipeSetVersionForLottery('+id+',RECIPE_LINKS['+id+'].recipeVersionId)'),true);
  assert.equal(a.run('publishedShoppingRowsForLottery('+id+').length'),count);
  assert.ok(a.run('groceryShowRecipe('+id+')'));
  assert.equal(a.run('groceryPreviewRecipeId'),id);
  assert.equal(a.run('recipeSetVersionForLottery('+id+',null)'),true);
  a.groceries();assert.equal(a.run('groceryPreviewRecipeId'),null);
 }
 assert.deepEqual(a.state.schedule,weekly); assert.equal(storage['vk-grocery-v03'],orig);
 assert.equal(JSON.parse(storage['vk-recipe-version-v01'])['40'],'VK-HH-CROCKPOT-BEEF-TIPS-NOODLES-SCREENSHOT-2026-11-17');
});
test('three corrections preserve quantities, distinguish canned from generic chicken, exclude conditional bouillon',()=>{
 const a=app(),r85=clone(a.run('publishedShoppingRowsForLottery(84)')),r87=clone(a.run('publishedShoppingRowsForLottery(86)')),r88=clone(a.run('publishedShoppingRowsForLottery(87)'));
 for(const [name,amount] of [['onion','1'],['green pepper','1'],['steak seasoning','1 tsp'],['garlic powder','1 tsp'],['onion powder','1 tsp'],['paprika','1 tsp'],['oregano','1/2 tsp']])assert.ok(r85.some(x=>x[1]===name&&x[2]===amount),name);
 assert.match(a.recipe(84),/10–15 minutes/);assert.match(a.recipe(84),/half the mozzarella/);
 assert.ok(r87.some(x=>x[0]==='Canned & Jarred'&&x[1]==='canned chicken'&&x[2]==='1 can'));
 assert.ok(r87.some(x=>x[0]==='Seasonings'&&x[1]==='salt, pepper and garlic powder'));
 assert.ok(!r88.some(x=>/bouillon/i.test(x[1])));assert.match(a.recipe(87),/Chicken Better Than Bouillon.*optional/);
});
test('previous labels and checked items survive reload without pretending generic chicken is canned',()=>{
 const storage={'vk-grocery-v03':JSON.stringify({checked:['chicken'],extras:[{name:'fruit'}],pantry:[]}), 'vk-pantry-v04':JSON.stringify({items:['chicken']})};
 const before={...storage};const a=app({schedule:[86,-1,-1,-1,-1,-1,-1],storage});
 assert.match(a.groceries(),/canned chicken — 1 can/);
 assert.equal(a.storage['vk-grocery-v03'],before['vk-grocery-v03']);
 assert.equal(a.storage['vk-pantry-v04'],before['vk-pantry-v04']);
 assert.equal(a.run('pantryHas("chicken")'),true);
 assert.equal(a.run('pantryHas("canned chicken")'),false);
 const item=a.dom.groceryContent.children.find(x=>x.cls==='grocery-item'&&x.children[1].textContent.startsWith('canned chicken'));
 assert.ok(item);assert.equal(item.children[0].checked,false);
 const b=app({schedule:[86,-1,-1,-1,-1,-1,-1],storage});assert.match(b.groceries(),/canned chicken/);
});
