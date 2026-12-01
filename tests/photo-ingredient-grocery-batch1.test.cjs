'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const steakRows=[
 ['Meat','Sirloin steak','2 lb'],
 ['Pantry','Olive oil','1 tbsp'],
 ['Seasonings','Black pepper','1/2 tsp'],
 ['Seasonings','Salt','1/2 tsp'],
 ['Dairy','Unsalted butter','1/4 cup'],
 ['Produce','Garlic','5 cloves'],
 ['Seasonings','Italian seasoning','1/2 tsp'],
 ['Produce','Fresh parsley','1 tbsp']
];
const macRows=[
 ['Pasta','Elbow macaroni','12 oz'],
 ['Dairy','Shredded cheddar cheese','2 cups'],
 ['Dairy','Mozzarella cheese','1 cup'],
 ['Dairy','Milk','1 cup'],
 ['Dairy','Heavy cream','1/2 cup'],
 ['Dairy','Butter','3 tbsp'],
 ['Baking','All-purpose flour','3 tbsp'],
 ['Seasonings','Garlic powder','1 tsp'],
 ['Seasonings','Salt','1/2 tsp'],
 ['Seasonings','Black pepper','1/2 tsp']
];
function elt(tag,cls,content){
 return {tag,cls,textContent:content||'',children:[],
  append(...arr){this.children.push(...arr)},
  replaceChildren(...arr){this.children=[...arr]},
  setAttribute(k,v){this[k]=v},
  focus(){}};
}
function setup(){
 const saved=new Map([
  ['vk-dinner-lottery-v1','{"selected":[8],"locked":[8],"schedule":[8]}'],
  ['vk-grocery-v03','{"checked":["garlic"],"extras":[],"pantry":[]}'],
  ['vk-pantry-v04','{"stock":[{"name":"flour"}]}']
 ]);
 const localStorage={getItem:k=>saved.has(k)?saved.get(k):null,setItem:(k,v)=>saved.set(k,String(v))};
 const dom={recipeTitle:elt('h3'),recipeContent:elt('div'),recipeBack:elt('button')};
 const ctx=vm.createContext({localStorage,document:{getElementById:id=>dom[id]||null},node:elt,
  switchTab:()=>{},state:{schedule:[]},validId:id=>Number.isInteger(id)&&id>=0&&id<100,allIds:()=>[]});
 for(const file of ['meals.js','recipe-links.js','recipe-publications.js','grocery.js','recipe-viewer.js']){
  vm.runInContext(read(file),ctx,{filename:file});
 }
 return {ctx,saved,dom,run:s=>vm.runInContext(s,ctx)};
}
const plainRows=(run,code)=>Array.from(run(code),item=>Array.from(item));
test('photographed steak ingredient list is the exact default for immutable lottery #9',()=>{
 const {run}=setup();
 assert.equal(run('MEALS.length'),100);
 assert.equal(run('MEALS[8]'),'Garlic Butter Steak Bites');
 assert.equal(run('RECIPE_OPT_IN_IDS.includes(8)'),false);
 assert.equal(run('Object.keys(RECIPE_LINKS).length'),40);
 assert.equal(run('Object.keys(RECIPE_PUBLICATIONS).length'),41);
 assert.equal(run('approvedRecipeForLottery(8).recipeVersionId'),'VK-DIN-GARLICBUTTER-STEAKBITES-PHOTO-20250531');
 assert.equal(run('approvedRecipeForLottery(8).ingredients.length'),8);
 assert.equal(run('approvedRecipeForLottery(8).methodStatus'),'incomplete');
 assert.equal(run('approvedRecipeForLottery(8).steps.length'),0);
 assert.equal(run('approvedRecipeForLottery(8).yieldText'),null);
 assert.match(run('approvedRecipeForLottery(8).sourceStatus'),/visually checked/i);
 assert.deepEqual(plainRows(run,'publishedShoppingRowsForLottery(8)'),steakRows);
 assert.deepEqual(plainRows(run,'completeShoppingTemplates()[8]'),steakRows);
 assert.equal(run('Object.keys(completeShoppingTemplates()).length'),36);
 assert.equal(run('Array.from({length:100},(_,id)=>approvedRecipeForLottery(id)).filter(Boolean).length'),30);
});
test('photographed creamy baked mac is optional, ingredient-only, and excludes breadcrumbs from required groceries',()=>{
 const {run}=setup();
 assert.equal(run('MEALS[37]'),'Baked Mac & Cheese');
 assert.equal(run('approvedRecipeForLottery(37)'),null);
 assert.equal(run('publishedShoppingRowsForLottery(37)'),null);
 assert.equal(run('RECIPE_OPT_IN_IDS.includes(37)'),true);
 assert.equal(run('recipeVariantOptionsForLottery(37).length'),2);
 assert.match(run('recipeVariantOptionsForLottery(37)[1].label'),/method incomplete/i);
 assert.equal(run('recipeSetVersionForLottery(37,"VK-DIN-CREAMY-BAKED-MAC-CHEESE-PHOTO-20260925")'),true);
 const r=run('approvedRecipeForLottery(37)');
 assert.equal(r.ingredients.length,11);
 assert.equal(r.ingredients[10].name,'Breadcrumbs');
 assert.equal(r.ingredients[10].amount,'1/2 cup');
 assert.equal(r.ingredients[10].optional,true);
 assert.deepEqual(plainRows(run,'publishedShoppingRowsForLottery(37)'),macRows);
 assert.deepEqual(plainRows(run,'completeShoppingTemplates()[37]'),macRows);
 assert.equal(run('recipeSetVersionForLottery(37,"")'),true);
 assert.equal(run('approvedRecipeForLottery(37)'),null);
 assert.equal(run('publishedShoppingRowsForLottery(37)'),null);
});
test('recipe viewer exposes accurate ingredients, but does not generate missing cooking instructions',()=>{
 const {run,dom}=setup();
 run('recipeViewRender(8)');
 const tree=dom.recipeContent;
 const flat=n=>[n.textContent||'',...(n.children||[]).flatMap(flat)];
 const text=flat(tree).join('\n');
 assert.match(text,/Sirloin steak — 2 lb/);
 assert.match(text,/Garlic — 5 cloves/);
 assert.match(text,/Not cooking-ready/);
 assert.doesNotMatch(text,/Documented cooking instructions/);
 assert.doesNotMatch(text,/Cook over medium heat|Cook for 30 minutes/);
});
test('photo variants preserve existing lottery, grocery checkmarks, and pantry state',()=>{
 const {run,saved}=setup();
 const keys=['vk-dinner-lottery-v1','vk-grocery-v03','vk-pantry-v04'];
 const before=keys.map(k=>saved.get(k));
 run('recipeSetVersionForLottery(37,"VK-DIN-CREAMY-BAKED-MAC-CHEESE-PHOTO-20260925")');
 assert.deepEqual(keys.map(k=>saved.get(k)),before);
 assert.equal(run('recipeSetVersionForLottery(8,"")'),false);
 assert.equal(run('approvedRecipeForLottery(8).ingredients.length'),8);
 assert.match(read('sw.js'),/vk-lottery-v28/);
});
