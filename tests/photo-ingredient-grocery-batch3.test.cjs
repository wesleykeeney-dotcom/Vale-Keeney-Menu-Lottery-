'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function setup(){
 const data=new Map([
  ['vk-dinner-lottery-v1','{"selected":[6,79],"locked":[79],"schedule":[6,79]}'],
  ['vk-grocery-v03','{"checked":["tortillas"],"extras":[],"pantry":[]}'],
  ['vk-pantry-v04','{"stock":[{"name":"cheddar"}]}']
 ]);
 const localStorage={getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,String(v))};
 const ctx=vm.createContext({localStorage,document:{getElementById:()=>null}});
 for(const filename of ['meals.js','recipe-links.js','recipe-publications.js','grocery.js']){
  vm.runInContext(read(filename),ctx,{filename});
 }
 return {data,run:code=>vm.runInContext(code,ctx)};
}
const rows=(run,expr)=>Array.from(run(expr),item=>Array.from(item));
test('photographed Bacon Mac and Cheese Taquitos provides exact lottery #7 default',()=>{
 const {run}=setup();
 assert.equal(run('MEALS.length'),100);
 assert.equal(run('MEALS[6]'),'Bacon Mac & Cheese Taquitos');
 assert.equal(run('RECIPE_OPT_IN_IDS.includes(6)'),false);
 assert.equal(run('Object.keys(RECIPE_LINKS).length'),40);
 assert.equal(run('Object.keys(RECIPE_PUBLICATIONS).length'),41);
 assert.equal(run('RECIPE_OPT_IN_IDS.length'),10);
 assert.equal(run('Array.from({length:100},(_,id)=>approvedRecipeForLottery(id)).filter(Boolean).length'),30);
 const rec=run('approvedRecipeForLottery(6)');
 assert.equal(rec.recipeId,'VK-DIN-BACON-MAC-CHEESE-TAQUITOS-PHOTO-20241102');
 assert.equal(rec.ingredientStatus,'complete');
 assert.equal(rec.methodStatus,'complete');
 assert.equal(rec.yieldText,'6 servings');
 assert.equal(rec.steps.length,5);
 assert.equal(rec.ingredients.length,5);
 assert.equal(rec.ingredients[4].amount,'Not specified');
 assert.match(rec.steps[3],/15–20 minutes/);
 const expected=[
  ['Prepared Food','Macaroni and cheese','2 cups'],
  ['Meat','Bacon, cooked and crumbled','4 slices'],
  ['Bakery','Small flour tortillas','12 small'],
  ['Dairy','Shredded cheddar cheese','1 cup'],
  ['Pantry','Cooking spray','Not specified']
 ];
 assert.deepEqual(rows(run,'publishedShoppingRowsForLottery(6)'),expected);
 assert.deepEqual(rows(run,'completeShoppingTemplates()[6]'),expected);
 assert.equal(run('Object.keys(completeShoppingTemplates()).length'),36);
 assert.match(rec.notes,/dipping sauce/);
});
test('two stuffed-shell sources remain separate source-specific opt-in versions for #80',()=>{
 const {run}=setup();
 assert.equal(run('MEALS[79]'),'Beef & Cheese Stuffed Shells');
 assert.equal(run('RECIPE_OPT_IN_IDS.includes(79)'),true);
 assert.equal(run('approvedRecipeForLottery(79)'),null);
 assert.equal(run('publishedShoppingRowsForLottery(79)'),null);
 assert.equal(run('recipeAllLinksForLottery(79).length'),2);
 assert.equal(run('recipeVariantOptionsForLottery(79).length'),3);
 const ricotta='VK-DIN-CREAMY-RICOTTA-BEEF-STUFFED-SHELLS-PHOTO-20241016';
 const korean='VK-DIN-KOREAN-BBQ-BEEF-STUFFED-SHELLS-PHOTO-20241204';
 assert.equal(run('recipeSetVersionForLottery(79,'+JSON.stringify(ricotta)+')'),true);
 let record=run('approvedRecipeForLottery(79)');
 assert.equal(record.recipeVersionId,ricotta);
 assert.equal(record.ingredients.length,11);
 assert.equal(record.methodStatus,'incomplete','photo conflicts on cheese division');
 assert.equal(record.ingredients[3].amount,'1 cup');
 assert.match(record.ingredients[3].preparation,/unresolved/);
 assert.match(record.notes,/printed instructions/);
 assert.deepEqual(rows(run,'publishedShoppingRowsForLottery(79)'),
   rows(run,'completeShoppingTemplates()[79]'));
 assert.equal(rows(run,'publishedShoppingRowsForLottery(79)').filter(x=>x[1]==='Shredded mozzarella cheese')[0][2],'1 cup');
 assert.equal(run('recipeSetVersionForLottery(79,'+JSON.stringify(korean)+')'),true);
 record=run('approvedRecipeForLottery(79)');
 assert.equal(record.recipeVersionId,korean);
 assert.equal(record.ingredientStatus,'complete');
 assert.equal(record.methodStatus,'complete');
 assert.equal(record.ingredients.length,11);
 assert.equal(record.steps.length,7);
 assert.equal(record.yieldText,'4 servings');
 assert.equal(run('recipeSelectedVariantTitleForLottery(79)'),record.title);
 assert.ok(rows(run,'publishedShoppingRowsForLottery(79)').some(row=>row[1].includes('Gochujang')&&row[2]==='2 tablespoons'));
 assert.ok(!rows(run,'publishedShoppingRowsForLottery(79)').some(row=>/Ricotta|Tomato basil/.test(row[1])));
 assert.deepEqual(rows(run,'publishedShoppingRowsForLottery(79)'),
   rows(run,'completeShoppingTemplates()[79]'));
 assert.equal(run('Object.keys(completeShoppingTemplates()).length'),37);
});
test('saved menu and pantry survive recipe switching, and unrelated selections remain backwards compatible',()=>{
 const {run,data}=setup();
 const keys=['vk-dinner-lottery-v1','vk-grocery-v03','vk-pantry-v04'];
 const originals=keys.map(k=>data.get(k));
 assert.equal(run('recipeSetVersionForLottery(79,"invalid-version")'),false);
 assert.equal(run('recipeSetVersionForLottery(79,"VK-DIN-KOREAN-BBQ-BEEF-STUFFED-SHELLS-PHOTO-20241204")'),true);
 assert.equal(run('recipeSetVersionForLottery(79,"")'),true);
 assert.equal(run('approvedRecipeForLottery(79)'),null);
 assert.equal(run('Object.keys(completeShoppingTemplates()).length'),36);
 assert.deepEqual(keys.map(k=>data.get(k)),originals);
 assert.equal(run('recipeSetVersionForLottery(6,"")'),false);
 assert.equal(run('recipeSetVersionForLottery(40,"VK-HH-CROCKPOT-BEEF-TIPS-NOODLES-SCREENSHOT-2026-11-17")'),true);
 assert.equal(run('approvedRecipeForLottery(40).recipeVersionId'),'VK-HH-CROCKPOT-BEEF-TIPS-NOODLES-SCREENSHOT-2026-11-17');
 assert.match(read('sw.js'),/vk-lottery-v28/);
});
