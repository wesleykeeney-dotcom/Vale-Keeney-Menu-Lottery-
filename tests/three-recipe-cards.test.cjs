'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ctx = vm.createContext({});
for (const path of ['meals.js','recipe-links.js','recipe-publications.js','grocery.js']) {
  if (path === 'grocery.js') ctx.localStorage = {getItem:()=>null};
  if (path === 'grocery.js') ctx.document = {getElementById:()=>null};
  vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
}
const value = code => JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx));
for (const [id,count] of [[30,6],[31,13],[44,10]]) {
  test('lottery #'+(id+1)+' links a complete method and preserves every grocery row',()=>{
    const record=value('approvedRecipeForLottery('+id+')');
    assert.deepEqual(record.lotteryIds,[id]);
    assert.equal(record.methodStatus,'complete');
    assert.equal(record.steps.length,4);
    const rows=value('publishedShoppingRowsForLottery('+id+')');
    assert.equal(rows.length,count);
    assert.deepEqual(rows,value('SHOPPING_TEMPLATES['+id+']'));
  });
}
test('documented timing and unknowns are not replaced with estimates',()=>{
  const [pizza,shells,pork]=value('[30,31,44].map(approvedRecipeForLottery)');
  assert.match(pizza.steps[1],/LOW for 3 hours/);
  assert.match(pizza.steps[2],/another 30 minutes/);
  assert.ok(shells.ingredients.find(i=>i.name==='Parsley').optional);
  assert.match(pork.steps[2],/HIGH for 4–5 hours/);
  assert.equal(pork.yieldText,undefined);
  assert.equal(pork.ingredients.find(i=>i.name==='Buns').amount,'count unspecified');
});
