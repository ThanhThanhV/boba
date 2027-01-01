// Comparable gross revenue, not telemetry. Same skill, equipment, rank and loyalty.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const simDate = process.env.SIM_DATE ?? '2027-01-01';
const noon = new Date(simDate + 'T12:00:00').getTime();
class SimDate extends Date {
  constructor(...args) { super(...(args.length ? args : [noon])); }
  static now() { return noon; }
}
let seed = 42;
const env = { console, Math: Object.create(Math), performance, Date: SimDate, simDate, assert,
  URLSearchParams, location: { search: '?lang=vi' },
  document: require('./game-document.cjs')() };
env.Math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
env.window = env;
for (const file of ['i18n','recipes','liquid-physics','journal','barista-xp','journey','workshop','tales','save-manager','game']) {
  let src = fs.readFileSync('js/'+file+'.js','utf8');
  if (file === 'game') {
    src = src.split("document.addEventListener('contextmenu'")[0] + '(' + compare.toString() + ')();})();';
  }
  vm.runInNewContext(src,env);
}
function compare() {
  assert.equal(todayIsoDate(), simDate, 'SIM_DATE must be a valid local date (YYYY-MM-DD)');
  profile.day = 7;
  for (const mode of ['career','endless']) {
    gameMode = mode;
    let gross = 0, paid = 0, count = 0;
    for (let run=0; run<1000; run++) {
      const menu = getUnlockedRecipes();
      const customers = getUnlockedCustomers();
      const queue = mode === 'career' ? buildDayQueue(7).queue : Array.from({length:20}, (_,i)=>{
        const vip = i%4===3;
        const mystery = !vip && i>=3 && Math.random()<.25;
        const recipe = !mystery && Math.random()<.35 ? generateCustomMixRecipe() : menu[Math.floor(Math.random()*menu.length)];
        return makeSingleOrder(recipe,customers[Math.floor(Math.random()*customers.length)],vip,mystery,7,i);
      });
      queue.forEach((o,i)=>{
        order = o;
        comboStreak = i+1;
        const tip = Math.round((10+(o.maxPatience-5>.4*o.maxPatience?5:0))*getTipMultiplier()*(o.isVip?2:1));
        const value = o.price+tip+(o.isMystery?15:0)+(o.isCritic?25:0);
        gross += value;
        paid += mode==='endless' && typeof raceReward==='function' ? raceReward(value,3,i).coins : value + (BaristaJournal.likes(o,o.snack) ? 4 : 0);
        count++;
      });
    }
    const rate = n=>Math.round(n/count*60/(5+(mode==='career'?2.345:2.125)));
    console.log(mode,{count, baselinePerMinute:rate(gross), currentPerMinute:rate(paid)});
  }
}
