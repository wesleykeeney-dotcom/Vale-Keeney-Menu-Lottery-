'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');

// Expected public shopping rows from merged PRs #26, #27 and #28.
// These preserve the published transcriptions, without asserting a new photo review.
const photoRows = {
  6: [
    ["Prepared Foods","Prepared macaroni and cheese","2 cups"],
    ["Meat","Cooked bacon","4 slices"],
    ["Bakery","Small flour tortillas","12"],
    ["Dairy","Shredded cheddar cheese","1 cup"],
    ["Oils","Cooking spray","amount unspecified"]
  ],
  8: [
    ["Meat","Sirloin steak","2 lb"],
    ["Oils","Olive oil","1 Tbsp"],
    ["Seasonings","Black pepper","1/2 tsp"],
    ["Seasonings","Salt","1/2 tsp"],
    ["Dairy","Unsalted butter","1/4 cup"],
    ["Produce","Garlic","5 cloves"],
    ["Seasonings","Italian seasoning","1/2 tsp"],
    ["Produce","Fresh parsley","1 Tbsp"]
  ],
  30: [
    ["Meat","Ground beef","2 lb"],
    ["Canned & Jarred","Pizza sauce","30 oz (two 15 oz jars)"],
    ["Meat","Sliced pepperoni","1/2 cup"],
    ["Dairy","Shredded mozzarella","1 cup"],
    ["Dairy","Sliced mozzarella","8 slices"],
    ["Bakery","Rolls","8"]
  ],
  31: [
    ["Meat","Ground beef","1 lb (450 g)"],
    ["Produce","Onion","1 small"],
    ["Produce","Garlic","2 cloves"],
    ["Canned & Jarred","Beef broth","2 cups (500 mL)"],
    ["Dairy","Heavy cream","1 cup (240 mL)"],
    ["Canned & Jarred","Diced tomatoes","1 can (14.5 oz)"],
    ["Pasta","Shell pasta","2 cups (200 g)"],
    ["Dairy","Shredded cheddar","1 cup (100 g)"],
    ["Oils","Olive oil","1 Tbsp"],
    ["Seasonings","Dried basil","1 tsp"],
    ["Seasonings","Dried oregano","1 tsp"],
    ["Seasonings","Salt","to taste"],
    ["Seasonings","Black pepper","to taste"]
  ],
  37: [
    ["Pasta","Elbow macaroni","12 oz"],
    ["Dairy","Shredded cheddar cheese","2 cups"],
    ["Dairy","Mozzarella cheese","1 cup"],
    ["Dairy","Milk","1 cup"],
    ["Dairy","Heavy cream","1/2 cup"],
    ["Dairy","Butter","3 Tbsp"],
    ["Baking","All-purpose flour","3 Tbsp"],
    ["Seasonings","Garlic powder","1 tsp"],
    ["Seasonings","Salt","1/2 tsp"],
    ["Seasonings","Black pepper","1/2 tsp"]
  ],
  44: [
    ["Meat","Pork roast","4 lb"],
    ["Seasonings","Garlic powder","1 tsp"],
    ["Produce","Onion","1"],
    ["Seasonings","Onion powder","1/2 tsp"],
    ["Beverages","Dr Pepper","1 can"],
    ["Seasonings","Salt","to taste"],
    ["Seasonings","Black pepper","to taste"],
    ["Canned & Jarred","BBQ sauce","3/4 cup"],
    ["Bakery","Buns","count unspecified"],
    ["Seasonings","Paprika","2 tsp"]
  ],
  58: [
    ["Bakery","Large flour tortillas","4"],
    ["Meat","Cooked chicken breasts","2"],
    ["Dairy","Shredded cheddar cheese","1 cup"],
    ["Canned & Jarred","Hot sauce","1/4 cup (adjust to taste)"],
    ["Canned & Jarred","Ranch dressing","2 Tbsp"],
    ["Oils","Cooking spray or olive oil","for greasing"]
  ],
  68: [
    ["Oils","Olive oil","1 Tbsp"],
    ["Produce","Onion","1"],
    ["Produce","Celery","2 ribs"],
    ["Produce","Bell peppers","2"],
    ["Seasonings","Salt","amount unspecified"],
    ["Seasonings","Black pepper","amount unspecified"],
    ["Produce","Garlic paste","1 Tbsp"],
    ["Meat","Chicken","1 lb"],
    ["Seasonings","Paprika","1/4 tsp"],
    ["Meat","Andouille sausage","1 lb"],
    ["Canned & Jarred","Tomato paste","2 Tbsp"],
    ["Canned & Jarred","Chicken broth","2 cups"],
    ["Canned & Jarred","Crushed tomatoes","15 oz"],
    ["Pantry","Rice","1 cup"],
    ["Seasonings","Cajun seasoning","1 tsp"]
  ],
  79: [
    ["Pasta","Large pasta shells","20"],
    ["Meat","Lean ground beef","1 lb"],
    ["Dairy","Ricotta","1 cup"],
    ["Dairy","Shredded mozzarella","1 cup (listed total)"],
    ["Dairy","Grated Pecorino Romano","1/2 cup"],
    ["Dairy","Eggs","1 large"],
    ["Canned & Jarred","Tomato basil sauce","2 cups"],
    ["Seasonings","Dried oregano","1 tsp"],
    ["Produce","Garlic","2 cloves"],
    ["Seasonings","Salt","to taste"],
    ["Seasonings","Black pepper","to taste"],
    ["Produce","Fresh parsley","for garnish; amount unspecified"]
  ],
};

const partialRows = {
  4: [
    ["Meat","Chicken tenders","1 lb (about 8–10 pieces)"],
    ["Meat","Cooked bacon","8 slices"],
    ["Baking","Brown sugar","1/2 cup"],
    ["Seasonings","Paprika","1 tsp"],
    ["Seasonings","Garlic powder","1/2 tsp"],
    ["Seasonings","Onion powder","1/2 tsp"],
    ["Seasonings","Salt","1/2 tsp"],
    ["Seasonings","Black pepper","1/4 tsp"],
    ["Oils","Cooking spray or oil","for greasing"]
  ],
  60: [
    ["Frozen","Frozen meatballs","1 lb"],
    ["Canned & Jarred","Grape jelly","1 cup"],
    ["Canned & Jarred","BBQ sauce","1 cup"],
    ["Canned & Jarred","Soy sauce","1 Tbsp"],
    ["Seasonings","Garlic powder","1 tsp"],
    ["Seasonings","Onion powder","1/2 tsp"]
  ],
};

function app() {
  const storage = {};
  const context = vm.createContext({
    document: {getElementById: () => null},
    localStorage: {
      getItem: key => storage[key] ?? null,
      setItem: (key, value) => { storage[key] = value; }
    }
  });
  for (const file of ['meals.js', 'recipe-links.js', 'recipe-publications.js', 'grocery.js', 'pantry-priority.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, {filename: file});
  }
  return source => vm.runInContext(source, context);
}

test('merged photo shopping rows retain every published ingredient, amount and order', () => {
  const run = app();
  const full = JSON.parse(run('JSON.stringify(SHOPPING_TEMPLATES)'));
  for (const [id, expected] of Object.entries(photoRows)) {
    assert.deepEqual(full[id], expected, 'lottery #' + (+id + 1));
  }
  const notes = JSON.parse(run('JSON.stringify(SHOPPING_RECIPE_NOTES)'));
  assert.match(notes[8], /Directions and yield are not shown/);
  assert.match(notes[37], /Optional breadcrumbs: 1\/2 cup/);
  assert.match(notes[68], /Optional shrimp has no stated quantity/);
  assert.match(notes[79], /no additional amount stated/);
  assert.equal(run('approvedRecipeForLottery(8).methodStatus'), 'incomplete');
  assert.deepEqual(JSON.parse(run('JSON.stringify(publishedShoppingRowsForLottery(8))')), photoRows[8]);
  assert.equal(run('approvedRecipeForLottery(6).methodStatus'), 'incomplete');
  assert.deepEqual(JSON.parse(run('JSON.stringify(publishedShoppingRowsForLottery(6))')), photoRows[6]);
  assert.equal(run('approvedRecipeForLottery(37)'), null);
});

test('chicken-only and meatball-only photo rows retain missing-side warnings and stay partial', () => {
  const run = app();
  const partial = JSON.parse(run('JSON.stringify(SHOPPING_PARTIAL_TEMPLATES)'));
  const notes = JSON.parse(run('JSON.stringify(SHOPPING_RECIPE_NOTES)'));
  for (const [id, expected] of Object.entries(partialRows)) {
    assert.deepEqual(partial[id], expected, 'lottery #' + (+id + 1));
  }
  assert.match(notes[4], /add your fries separately/);
  assert.match(notes[60], /add your slider buns separately/);
  const ranks = JSON.parse(run('JSON.stringify(pantryMealRankings(completeShoppingTemplates(), ["Chicken tenders", "Frozen meatballs", "Pizza dough", "Potatoes", "Corn"], MEALS.length))'));
  for (const id of [4,11,17,49,60]) {
    assert.equal(run('completeShoppingTemplates()[' + id + ']'), undefined);
    assert.ok(!ranks.some(row => row.id === id), 'partial lottery #' + (id + 1) + ' stays unscored');
  }
});

test('default grocery coverage and explicitly selected versions are counted without double counting', () => {
  const run = app();
  assert.equal(run('MEALS.length'), 100);
  assert.equal(run('Object.keys(RECIPE_PUBLICATIONS).length'), 40);
  assert.equal(run('Object.keys(RECIPE_LINKS).length - RECIPE_OPT_IN_IDS.length'), 34);
  assert.equal(run('Object.keys(completeShoppingTemplates()).length'), 44);
  const partialCount = run('Object.keys(SHOPPING_PARTIAL_TEMPLATES).length');
  assert.equal(partialCount, 5);
  assert.equal(100 - 44 - partialCount, 51);
  const originalBeefTips = run('JSON.stringify(completeShoppingTemplates()[40])');
  for (const id of [18,22,40,51,54,76]) {
    assert.equal(run('recipeLinkFor(' + id + ')'), null);
    assert.equal(run('recipeSetVersionForLottery(' + id + ', RECIPE_LINKS[' + id + '].recipeVersionId)'), true);
    assert.ok(run('approvedRecipeForLottery(' + id + ')'));
  }
  assert.equal(run('Object.keys(completeShoppingTemplates()).length'), 49, '#41 replaces a template while five other choices gain rows');
  assert.notEqual(run('JSON.stringify(completeShoppingTemplates()[40])'), originalBeefTips);
  for (const id of [18,22,40,51,54,76]) {
    assert.equal(run('recipeSetVersionForLottery(' + id + ', null)'), true);
  }
  assert.equal(run('Object.keys(completeShoppingTemplates()).length'), 44);
  assert.equal(run('JSON.stringify(completeShoppingTemplates()[40])'), originalBeefTips);
});
