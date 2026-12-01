'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
function setup(){
 const saved=new Map([
  ['vk-dinner-lottery-v1','{"selected":[49,54],"locked":[49],"schedule":[49,54]}'],
  ['vk-grocery-v03','{"checked":["onion"],"extras":[],"pantry":["rice"]}'],
  ['vk-pantry-v04','{"stock":[{"name":"cheddar"}]}']
 ]);
 const localStorage={
  getItem:k=>saved.has(k)?saved.get(k):null,
  setItem:(k,value)=>saved.set(k,String(value))
 };
 const ctx=vm.createContext({localStorage,document:{getElementById:()=>null}});
 for(const file of ['meals.js','recipe-links.js','recipe-publications.js','grocery.js']){
  vm.runInContext(read(file),ctx,{filename:file});
 }
 return {saved,run:code=>vm.runInContext(code,ctx)};
}
const rows=(run,expression)=>Array.from(run(expression),value=>Array.from(value));
const potato='VK-DIN-CROCKPOT-HAMBURGER-POTATO-PHOTO-20261201';
const taco='VK-DIN-ONE-POT-TACO-RICE-PHOTO-20261201';
test('all 100 meal choices remain and the new photo candidates require explicit selection',()=>{
 const {run}=setup();
 assert.equal(run('MEALS.length'),100);
 assert.equal(run('MEALS[49]'),'Hamburger Potato Casserole');
 assert.equal(run('MEALS[54]'),'Taco Rice Bowls');
 assert.equal(run('Object.keys(RECIPE_LINKS).length'),40);
 assert.equal(run('Object.keys(RECIPE_PUBLICATIONS).length'),41);
 assert.equal(run('RECIPE_OPT_IN_IDS.length'),10);
 assert.equal(run('approvedRecipeForLottery(49)'),null);
 assert.equal(run('approvedRecipeForLottery(54)'),null);
 assert.equal(run('publishedShoppingRowsForLottery(49)'),null);
 assert.equal(run('publishedShoppingRowsForLottery(54)'),null);
 assert.equal(run('recipeVariantOptionsForLottery(49).length'),2);
 assert.equal(run('recipeVariantOptionsForLottery(54).length'),2);
 assert.match(run('recipeVariantOptionsForLottery(49)[1].label'),/contains mushrooms/);
 assert.match(run('recipeVariantOptionsForLottery(54)[1].label'),/canned tomatoes/);
 assert.equal(run('Object.keys(completeShoppingTemplates()).length'),36);
});
test('explicit Crockpot Potato Casserole source preserves mushroom soup and unmeasured seasoning',()=>{
 const {run}=setup();
 assert.equal(run('recipeSetVersionForLottery(49,'+JSON.stringify(potato)+')'),true);
 const record=run('approvedRecipeForLottery(49)');
 assert.equal(record.recipeVersionId,potato);
 assert.equal(record.title,'Crockpot Hamburger and Potato Casserole — Photo Version');
 assert.equal(record.ingredients.length,8);
 assert.equal(record.methodStatus,'incomplete');
 assert.equal(record.steps.length,0);
 assert.equal(record.yieldText,'6 servings');
 const actual=rows(run,'publishedShoppingRowsForLottery(49)');
 const expected=[
  ['Meat','Ground beef','1 lb'],
  ['Produce','Potatoes, thinly sliced','4 medium'],
  ['Produce','Onion, chopped','1'],
  ['Canned & Jarred','Cream of mushroom soup','1 (10.5 oz) can'],
  ['Dairy','Shredded cheddar cheese','1 cup'],
  ['Dairy','Milk','1/2 cup'],
  ['Seasonings','Garlic powder','1 tsp'],
  ['Seasonings','Salt and black pepper','to taste']
 ];
 assert.deepEqual(actual,expected);
 assert.deepEqual(rows(run,'completeShoppingTemplates()[49]'),expected);
 assert.equal(run('Object.keys(completeShoppingTemplates()).length'),37);
 assert.match(record.notes,/No cooking steps/);
 assert.match(record.shoppingNote,/mushroom soup/);
});
test('explicit One-Pot Taco Rice source uses the exact photographed canned tomato formulation',()=>{
 const {run}=setup();
 assert.equal(run('recipeSetVersionForLottery(54,'+JSON.stringify(taco)+')'),true);
 const record=run('approvedRecipeForLottery(54)');
 assert.equal(record.recipeVersionId,taco);
 assert.equal(record.ingredients.length,10);
 assert.equal(record.methodStatus,'incomplete');
 assert.equal(record.steps.length,0);
 assert.equal(record.yieldText,'6 servings');
 const expected=[
  ['Meat','Ground beef','1 lb'],
  ['Produce','Onion, chopped','1 small'],
  ['Produce','Garlic, minced','3 cloves'],
  ['Seasonings','Taco seasoning','1 packet (1 oz)'],
  ['Rice & Grains','Long grain rice','1 cup'],
  ['Canned & Jarred','Diced tomatoes with green chiles','1 (14.5 oz) can'],
  ['Canned & Jarred','Beef broth','2 cups'],
  ['Produce','Corn kernels','1 cup'],
  ['Dairy','Shredded cheddar cheese','1 cup'],
  ['Seasonings','Salt and black pepper','to taste']
 ];
 assert.deepEqual(rows(run,'publishedShoppingRowsForLottery(54)'),expected);
 assert.deepEqual(rows(run,'completeShoppingTemplates()[54]'),expected);
 assert.match(record.notes,/does not establish cooking conditions or household allergy suitability/);
});
test('choosing both photo variants updates grocery/pantry sources without changing saved data',()=>{
 const {run,saved}=setup(),keys=['vk-dinner-lottery-v1','vk-grocery-v03','vk-pantry-v04'];
 const before=keys.map(key=>saved.get(key));
 assert.equal(run('recipeSetVersionForLottery(49,'+JSON.stringify(potato)+')'),true);
 assert.equal(run('recipeSetVersionForLottery(54,'+JSON.stringify(taco)+')'),true);
 assert.equal(run('Object.keys(completeShoppingTemplates()).length'),38);
 assert.equal(run('recipeSetVersionForLottery(49,"")'),true);
 assert.equal(run('recipeSetVersionForLottery(54,"")'),true);
 assert.equal(run('approvedRecipeForLottery(49)'),null);
 assert.equal(run('approvedRecipeForLottery(54)'),null);
 assert.equal(run('Object.keys(completeShoppingTemplates()).length'),36);
 assert.deepEqual(keys.map(key=>saved.get(key)),before);
 assert.equal(run('recipeSetVersionForLottery(54,"unknown-version")'),false);
 assert.match(read('sw.js'),/vk-lottery-v28/);
});
