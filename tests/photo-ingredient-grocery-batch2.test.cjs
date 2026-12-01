'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
function setup(){
 const saved=new Map([
 ['vk-dinner-lottery-v1','{"selected":[18,31],"locked":[18],"schedule":[18,31]}'],
 ['vk-grocery-v03','{"checked":["salt"],"extras":[],"pantry":[]}'],
 ['vk-pantry-v04','{"stock":[{"name":"noodles"}]}']
 ]);
 const localStorage={getItem:k=>saved.has(k)?saved.get(k):null,setItem:(k,v)=>saved.set(k,String(v))};
 const ctx=vm.createContext({localStorage,document:{getElementById:()=>null}});
 for(const file of ['meals.js','recipe-links.js','recipe-publications.js','grocery.js']){
  vm.runInContext(read(file),ctx,{filename:file});
 }
 return {saved,run:s=>vm.runInContext(s,ctx)};
}
const rows=(run,src)=>Array.from(run(src),v=>Array.from(v));
test('100 original lottery entries and seven optional source versions are preserved',()=>{
 const {run}=setup();
 assert.equal(run('MEALS.length'),100);
 assert.equal(run('MEALS[18]'),'Cheeseburger Macaroni');
 assert.equal(run('MEALS[31]'),'Creamy Beef & Shells');
 assert.equal(run('Object.keys(RECIPE_LINKS).length'),40);
 assert.equal(run('Object.keys(RECIPE_PUBLICATIONS).length'),41);
 assert.equal(run('RECIPE_OPT_IN_IDS.length'),10);
 assert.equal(run('approvedRecipeForLottery(18)'),null);
 assert.equal(run('approvedRecipeForLottery(31)'),null);
 assert.equal(run('publishedShoppingRowsForLottery(18)'),null);
 assert.equal(run('publishedShoppingRowsForLottery(31)'),null);
 assert.equal(run('Array.from({length:100},(_,id)=>approvedRecipeForLottery(id)).filter(Boolean).length'),30);
 assert.equal(run('Object.keys(completeShoppingTemplates()).length'),36);
});
test('photographed Cheesy Sloppy Cheeseburger Pasta is opt-in with all photo-specified amounts',()=>{
 const {run}=setup();
 const version='VK-DIN-CHEESY-SLOPPY-CHEESEBURGER-PASTA-PHOTO-20241103';
 assert.equal(run('recipeSetVersionForLottery(18,'+JSON.stringify(version)+')'),true);
 const r=run('approvedRecipeForLottery(18)');
 assert.equal(r.recipeVersionId,version);
 assert.match(r.title,/Cheesy Sloppy Cheeseburger Pasta/);
 assert.equal(r.ingredients.length,13);
 assert.equal(r.methodStatus,'complete');
 assert.equal(r.steps.length,6);
 assert.equal(r.yieldText,'4–6 servings');
 assert.equal(r.ingredients[10].amount,'to taste');
 assert.equal(r.ingredients[12].optional,true);
 const expected=[
 ['Pasta','Rotini (or pasta of choice)','12 oz'],
 ['Meat','Ground beef','1 lb'],['Produce','Onion, diced','1 small'],
 ['Produce','Garlic, minced','1 clove'],['Canned & Jarred','Tomato sauce','1 can (15 oz)'],
 ['Condiments','Ketchup','1/4 cup'],['Condiments','Mustard','2 tbsp'],
 ['Condiments','Worcestershire sauce','2 tbsp'],['Seasonings','Garlic powder','1 tsp'],
 ['Seasonings','Onion powder','1 tsp'],['Seasonings','Salt and pepper','to taste'],
 ['Dairy','Shredded cheddar cheese','2 cups']
 ];
 assert.deepEqual(rows(run,'publishedShoppingRowsForLottery(18)'),expected);
 assert.deepEqual(rows(run,'completeShoppingTemplates()[18]'),expected);
 assert.ok(!rows(run,'publishedShoppingRowsForLottery(18)').some(x=>x[1]==='Olive oil'));
});
test('photographed Soup Lovers Creamy Beef Shells is a distinct opt-in version with exact groceries',()=>{
 const {run}=setup();
 const version='VK-DIN-SOUPLOVERS-CREAMYBEEFSHELLSCASSEROLE-001';
 assert.equal(run('recipeSetVersionForLottery(31,'+JSON.stringify(version)+')'),true);
 const r=run('approvedRecipeForLottery(31)');
 assert.equal(r.recipeVersionId,version);
 assert.match(r.title,/Rich and Comforting Creamy Beef Shells/);
 assert.equal(r.ingredients.length,13);
 assert.equal(r.steps.length,6);
 assert.equal(r.yieldText,'4 servings');
 assert.equal(r.ingredients[12].optional,true);
 assert.equal(r.ingredients[12].amount,'Not specified');
 const expected=[
 ['Meat','Ground beef','1 lb'],['Produce','Onion, diced','1 small'],
 ['Produce','Garlic, minced','2 cloves'],['Canned & Jarred','Beef broth','2 cups'],
 ['Dairy','Heavy cream','1 cup'],['Canned & Jarred','Diced tomatoes','1 can (14.5 oz)'],
 ['Pasta','Shell pasta','2 cups'],['Dairy','Shredded cheddar cheese','1 cup'],
 ['Pantry','Olive oil','1 tbsp'],['Seasonings','Dried basil','1 tsp'],
 ['Seasonings','Dried oregano','1 tsp'],['Seasonings','Salt and pepper','to taste']
 ];
 assert.deepEqual(rows(run,'publishedShoppingRowsForLottery(31)'),expected);
 assert.deepEqual(rows(run,'completeShoppingTemplates()[31]'),expected);
 assert.match(r.notes,/original parallel notations/);
 assert.match(r.notes,/Contains diced canned tomatoes/);
 assert.ok(!rows(run,'completeShoppingTemplates()[31]').some(x=>x[1]==='Fresh parsley'));
});
test('selecting and reverting two variants never changes saved lottery/grocery/pantry data',()=>{
 const {run,saved}=setup();
 const protectedKeys=['vk-dinner-lottery-v1','vk-grocery-v03','vk-pantry-v04'];
 const original=protectedKeys.map(k=>saved.get(k));
 const pasta='VK-DIN-CHEESY-SLOPPY-CHEESEBURGER-PASTA-PHOTO-20241103';
 const shells='VK-DIN-SOUPLOVERS-CREAMYBEEFSHELLSCASSEROLE-001';
 assert.equal(run('recipeSetVersionForLottery(18,'+JSON.stringify(pasta)+')'),true);
 assert.equal(run('recipeSetVersionForLottery(31,'+JSON.stringify(shells)+')'),true);
 assert.equal(run('Object.keys(completeShoppingTemplates()).length'),38);
 assert.equal(run('recipeSetVersionForLottery(18,"")'),true);
 assert.equal(run('recipeSetVersionForLottery(31,"")'),true);
 assert.equal(run('approvedRecipeForLottery(18)'),null);
 assert.equal(run('approvedRecipeForLottery(31)'),null);
 assert.equal(run('Object.keys(completeShoppingTemplates()).length'),36);
 assert.deepEqual(protectedKeys.map(k=>saved.get(k)),original);
 assert.match(read('sw.js'),/vk-lottery-v28/);
});
