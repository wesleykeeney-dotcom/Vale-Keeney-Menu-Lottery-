'use strict';
// Catalog linkage is deliberately opt-in. A title match does not establish a verified source recipe.
// Populate only after a Cooking Vault record has been reviewed and approved.
const RECIPE_LINKS=Object.freeze({
 // Lottery #1: owner-approved household breakfast taco text from the Oct 19–25 weekly packet.
 0:Object.freeze({
  publicationId:'vk-pub-breakfast-tacos-household-001',
  recipeVersionId:'VK-HH-BREAKFAST-TACOS-001'
 }),
 // Lottery #2: separate household weeknight adaptation of the archived pasta-bake ingredients.
 1:Object.freeze({
  publicationId:'vk-pub-chicken-bacon-ranch-weeknight-001',
  recipeVersionId:'VK-HH-CHICKEN-BACON-RANCH-PASTABAKE-001'
 }),
 // Lottery #17: owner-approved convenience formulation, not the unverified saved original.
 16:Object.freeze({
  publicationId:'vk-pub-slow-cooker-chicken-gravy-convenience-001',
  recipeVersionId:'VK-HH-SLOW-COOKER-CHICKEN-GRAVY-001'
 }),
 // Lottery #4: owner-approved household manuscript, original image not verified.
 3:Object.freeze({
  publicationId:'vk-pub-pepperoni-pizza-grilled-cheese-manuscript-001',
  recipeVersionId:'VK-HH-PIZZAGRILLEDCHEESE-MANUSCRIPT-001'
 }),
 // Lottery #6, distinct approved HOUSEHOLD MANUSCRIPT variant (not the unverified original).
 5:Object.freeze({
  publicationId:'vk-pub-taco-casserole-manuscript-001',
  recipeVersionId:'VK-HH-TACO-CASSEROLE-MANUSCRIPT-001'
 }),
 // Lottery #81: exact source-verified Vault original, owner-approved for grocery sync.
 80:Object.freeze({publicationId:'vk-pub-foodwars-gotcha-pork-vault-001',recipeVersionId:'VK-POP-FOODWARS-GOTCHAPORK-001'}),
 // Lottery #82: exact source-verified Vault original, owner-approved for grocery sync.
 81:Object.freeze({publicationId:'vk-pub-foodwars-furikake-vault-001',recipeVersionId:'VK-POP-FOODWARS-FURIKAKE-001'}),
 // Lottery #83: exact source-verified Vault original, owner-approved for grocery sync.
 82:Object.freeze({publicationId:'vk-pub-foodwars-rainbow-terrine-vault-001',recipeVersionId:'VK-POP-FOODWARS-RAINBOWTERRINE-001'}),
 // Lottery #84: exact source-verified Vault original, owner-approved for grocery sync.
 83:Object.freeze({publicationId:'vk-pub-foodwars-boeuf-bourguignon-vault-001',recipeVersionId:'VK-POP-FOODWARS-BOEUF-001'}),
 // Lottery #11: owner-approved cookbook formulation; unspecified quantities remain explicit.
 10:Object.freeze({publicationId:'vk-pub-breakfast-for-dinner-master-cookbook-001',recipeVersionId:'VK-HH-BREAKFAST-FOR-DINNER-MASTER-COOKBOOK-001'}),
 // Lottery #15: owner-approved cookbook formulation; grocery quantities remain incomplete where undocumented.
 14:Object.freeze({publicationId:'vk-pub-loaded-baked-potato-bar-master-cookbook-001',recipeVersionId:'VK-HH-LOADED-BAKED-POTATO-BAR-MASTER-COOKBOOK-001'}),
 // Lottery #85–100: owner-approved source/version publications.
 84:Object.freeze({publicationId:"vk-pub-lottery-100-vk-din-cheesesteakhelper-001",recipeVersionId:"VK-DIN-CHEESESTEAKHELPER-001"}),
 85:Object.freeze({publicationId:"vk-pub-lottery-100-vk-din-maplesoysalmon-001",recipeVersionId:"VK-DIN-MAPLESOYSALMON-001"}),
 86:Object.freeze({publicationId:"vk-pub-lottery-100-vk-fam-airfryer-nuggets-001",recipeVersionId:"VK-FAM-AIRFRYER-NUGGETS-001"}),
 87:Object.freeze({publicationId:"vk-pub-lottery-100-wesleys-booyah-docx-2026",recipeVersionId:"VK-HH-BOOYAH-REVISED-2026-11-15"}),
 88:Object.freeze({publicationId:"vk-pub-lottery-100-wesleys-kentucky-burgoo-docx-2026",recipeVersionId:"VK-HH-KENTUCKY-BURGOO-REVISED-2026-11-15"}),
 89:Object.freeze({publicationId:"vk-pub-lottery-100-vk-fam-gumbo-001",recipeVersionId:"VK-FAM-GUMBO-001"}),
 90:Object.freeze({publicationId:"vk-pub-lottery-100-vk-fam-porkrind-chickenparm-001",recipeVersionId:"VK-FAM-PORKRIND-CHICKENPARM-001"}),
 91:Object.freeze({publicationId:"vk-pub-lottery-100-vk-fam-tennessee-bourguignon-001",recipeVersionId:"VK-FAM-TENNESSEE-BOURGUIGNON-001"}),
 92:Object.freeze({publicationId:"vk-pub-lottery-100-black-butler-curry-buns-wesley-explains",recipeVersionId:"VK-HH-BLACK-BUTLER-CURRY-BUNS-EXPLAINER-001"}),
 93:Object.freeze({publicationId:"vk-pub-lottery-100-vk-din-countryfriedpork-001",recipeVersionId:"VK-DIN-COUNTRYFRIEDPORK-001"}),
 94:Object.freeze({publicationId:"vk-pub-lottery-100-vk-din-creamycheesechickentortillas-001",recipeVersionId:"VK-DIN-CREAMYCHEESECHICKENTORTILLAS-001"}),
 95:Object.freeze({publicationId:"vk-pub-lottery-100-vk-din-garlicparm-pastabake-001",recipeVersionId:"VK-DIN-GARLICPARM-PASTABAKE-001"}),
 96:Object.freeze({publicationId:"vk-pub-lottery-100-vk-din-garlicparm-eggyolksoup-001",recipeVersionId:"VK-DIN-GARLICPARM-EGGYOLKSOUP-001"}),
 97:Object.freeze({publicationId:"vk-pub-lottery-100-vk-din-hauntedbourbonsteak-001",recipeVersionId:"VK-DIN-HAUNTEDBOURBONSTEAK-001"}),
 98:Object.freeze({publicationId:"vk-pub-lottery-100-vk-din-honeypepperchickenmac-001",recipeVersionId:"VK-DIN-HONEYPEPPERCHICKENMAC-001"}),
 99:Object.freeze({publicationId:"vk-pub-lottery-100-vk-din-macmeatloaf-001",recipeVersionId:"VK-DIN-MACMEATLOAF-001"}),
 // Lottery #31: expressly owner-selected default — Slow Cooker Pepperoni Pizza Burgers.
 // Version is separate from the broad lottery label; original source evidence remains pending.
 30:Object.freeze({publicationId:'vk-pub-pizza-burgers-slow-cooker-default-001',recipeVersionId:'VK-DIN-SLOWCOOKER-PIZZABURGER-001'}),
 // Directly visually confirmed photographed ingredient version; no original method photographed.
 // Lottery #9 keeps its immutable name and number; distinct from historical #208.
 8:Object.freeze({publicationId:'vk-pub-garlic-butter-steak-bites-photo-20250531',recipeVersionId:'VK-DIN-GARLICBUTTER-STEAKBITES-PHOTO-20250531'}),
 // Lottery #38 remains the broad original by default; opt into the distinct photographed mac version.
 37:Object.freeze({publicationId:'vk-pub-creamy-baked-mac-photo-20260925',recipeVersionId:'VK-DIN-CREAMY-BAKED-MAC-CHEESE-PHOTO-20260925'}),
 // Two directly visually checked source-specific alternatives; historical defaults remain untouched.
 // Lottery #19 original Cheeseburger Macaroni is NOT silently replaced by sloppy cheeseburger pasta.
 18:Object.freeze({publicationId:'vk-pub-sloppy-cheeseburger-pasta-photo-20241103',recipeVersionId:'VK-DIN-CHEESY-SLOPPY-CHEESEBURGER-PASTA-PHOTO-20241103'}),
 // Lottery #32 historical Creamy Beef & Shells #205 stays separate from Soup Lovers skillet recipe.
 31:Object.freeze({publicationId:'vk-pub-souplovers-creamy-beef-shells-photo-20250104',recipeVersionId:'VK-DIN-SOUPLOVERS-CREAMYBEEFSHELLSCASSEROLE-001'}),
 // Lottery #7: directly photographed exact-title Bacon Mac 'n' Cheese Taquitos, default ingredient source.
 6:Object.freeze({publicationId:'vk-pub-bacon-mac-cheese-taquitos-photo-20241102',recipeVersionId:'VK-DIN-BACON-MAC-CHEESE-TAQUITOS-PHOTO-20241102'}),
 // Lottery #80: two distinct photographed beef-and-cheese stuffed shell versions; opt-in only.
 79:Object.freeze({publicationId:'vk-pub-creamy-ricotta-beef-stuffed-shells-photo-20241016',recipeVersionId:'VK-DIN-CREAMY-RICOTTA-BEEF-STUFFED-SHELLS-PHOTO-20241016'}),
 // #50 and #55: photo-supported ingredient-only source versions, never automatic defaults.
 49:Object.freeze({publicationId:'vk-pub-crockpot-hamburger-potato-photo-20261201',recipeVersionId:'VK-DIN-CROCKPOT-HAMBURGER-POTATO-PHOTO-20261201'}),
 54:Object.freeze({publicationId:'vk-pub-one-pot-taco-rice-photo-20261201',recipeVersionId:'VK-DIN-ONE-POT-TACO-RICE-PHOTO-20261201'}),
 // Screenshot records are published as selectable versions, NOT replacements for household lottery choices.
 22:Object.freeze({publicationId:'vk-pub-cajun-chicken-alfredo-screenshot-001',recipeVersionId:'VK-HH-SLOW-COOKER-CAJUN-CHICKEN-ALFREDO-SCREENSHOT-2026-11-17'}),
 40:Object.freeze({publicationId:'vk-pub-beef-tips-noodles-screenshot-001',recipeVersionId:'VK-HH-CROCKPOT-BEEF-TIPS-NOODLES-SCREENSHOT-2026-11-17'}),
 51:Object.freeze({publicationId:'vk-pub-bbq-bacon-cheeseburger-casserole-screenshot-001',recipeVersionId:'VK-HH-BBQ-BACON-CHEESEBURGER-CASSEROLE-SCREENSHOT-2026-11-17'}),
 76:Object.freeze({publicationId:'vk-pub-breakfast-sliders-screenshot-001',recipeVersionId:'VK-HH-SAUSAGE-EGG-CHEESE-BREAKFAST-SLIDERS-SCREENSHOT-2026-11-17'}),
});
// The four screenshots are retained in the public publication registry, but each
// differs from the household's existing lottery choice (ingredients or preparation).
// #41 also contains mushrooms, unlike its current household planning template.
// Nothing is substituted until the household deliberately selects that version.
const RECIPE_OPT_IN_IDS=Object.freeze([18,22,31,37,40,49,51,54,76,79]);
// Supplemental photographed variants for a single immutable lottery position.
// Main RECIPE_LINKS retains the original stable ID; no extra lottery slots are added.
const RECIPE_EXTRA_VERSION_LINKS=Object.freeze({
 79:Object.freeze([
  Object.freeze({publicationId:'vk-pub-korean-bbq-beef-stuffed-shells-photo-20241204',recipeVersionId:'VK-DIN-KOREAN-BBQ-BEEF-STUFFED-SHELLS-PHOTO-20241204'})
 ])
});
function recipeAllLinksForLottery(id){
 const primary=RECIPE_LINKS[id];
 return primary?[primary,...(RECIPE_EXTRA_VERSION_LINKS[id]||[])]:[];
}
const RECIPE_VERSION_KEY='vk-recipe-version-v01';
function recipeVersionPreferences(){
 try{
  if(typeof localStorage==='undefined')return {};
  const stored=JSON.parse(localStorage.getItem(RECIPE_VERSION_KEY));
  return stored&&typeof stored==='object'&&!Array.isArray(stored)?stored:{};
 }catch{return {}}
}
function recipeSelectedVersionForLottery(id){
 if(!RECIPE_OPT_IN_IDS.includes(id))return null;
 const selection=recipeVersionPreferences()[String(id)];
 const selected=recipeAllLinksForLottery(id).find(link=>link.recipeVersionId===selection);
 return selected?selected.recipeVersionId:null;
}
function recipeSetVersionForLottery(id,versionId){
 if(!RECIPE_OPT_IN_IDS.includes(id)||typeof localStorage==='undefined')return false;
 if(versionId!==''&&versionId!==null&&
    !recipeAllLinksForLottery(id).some(link=>link.recipeVersionId===versionId))return false;
 try{
  const preferences=recipeVersionPreferences();
  if(versionId)preferences[String(id)]=versionId;
  else delete preferences[String(id)];
  localStorage.setItem(RECIPE_VERSION_KEY,JSON.stringify(preferences));
  return true;
 }catch{return false}
}
function recipeVariantOptionsForLottery(id){
 if(!RECIPE_OPT_IN_IDS.includes(id)||typeof RECIPE_PUBLICATIONS==='undefined')return null;
 const options=[{value:'',label:MEALS[id]+' — existing lottery choice (no reviewed recipe linked)'}];
 for(const link of recipeAllLinksForLottery(id)){
  const record=RECIPE_PUBLICATIONS[link.publicationId];
  if(!record||record.publicationAuthorization!=='approved-for-public-web'||
     record.recipeVersionId!==link.recipeVersionId)continue;
  options.push({value:link.recipeVersionId,label:record.title+' — photographed alternative'+
    ([40,49].includes(id)?' (contains mushrooms)':'')+(id===54?' (contains canned tomatoes; method not shown)':'')+
    (record.methodStatus==='incomplete'?' (method incomplete)':'')});
 }
 return options.length>1?options:null;
}
function recipeSelectedVariantTitleForLottery(id){
 const versionId=recipeSelectedVersionForLottery(id);
 if(!versionId||typeof RECIPE_PUBLICATIONS==='undefined')return null;
 const link=recipeAllLinksForLottery(id).find(item=>item.recipeVersionId===versionId);
 const record=link&&RECIPE_PUBLICATIONS[link.publicationId];
 return record&&record.recipeVersionId===versionId?record.title:null;
}
function recipeLinkFor(id){
 if(!Object.prototype.hasOwnProperty.call(RECIPE_LINKS,id))return null;
 if(!RECIPE_OPT_IN_IDS.includes(id))return RECIPE_LINKS[id];
 const selected=recipeSelectedVersionForLottery(id);
 return selected?recipeAllLinksForLottery(id).find(link=>link.recipeVersionId===selected)||null:null;
}
