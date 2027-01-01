// Run with node docs/audit.cjs. Only in-memory storage is used.
const fs = require('node:fs');
const vm = require('node:vm');
let seed = 42;
const env = {
  console, TextEncoder, TextDecoder, atob, btoa, Math: Object.create(Math),
  setTimeout, clearTimeout, performance, assert: require('node:assert/strict'),
  URLSearchParams, location: { search: '?lang=vi' },
  document: require('./game-document.cjs')()
};
env.window = env;
env.Math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for (const file of ['i18n','recipes','liquid-physics','journal','friendship','barista-xp','daily-meta','decor-studio','challenges','goals','journey','workshop','tales','save-manager','game']) {
  let src = fs.readFileSync('js/'+file+'.js','utf8');
  if (file === 'game') {
    const marker = "document.addEventListener('contextmenu'";
    env.assert.ok(src.includes(marker), 'game boot marker changed');
    src = src.split(marker)[0] + '(' + audit.toString() + ')();})();';
  }
  vm.runInNewContext(src, env);
}

function audit() {
  function validLayers(r) {
    return Math.abs(r.layers.reduce((n,l) => n + l.amount, 0) - 1) < 1e-6;
  }
  assert.ok([...RECIPES, ...SIGNATURE_RECIPES, ...CHARACTER_RECIPES, ...TRIPLE_LAYER_RECIPES].every(validLayers));
  let orders = 0;
  for (const day of [1,2,3,5,10,30]) {
    profile.day = day;
    profile.snackStock.mochi = day > 1 ? 3 : 0;
    let assigned = 0;
    for (let i=0; i<10000; i++) {
      const {queue} = buildDayQueue(day);
      const quests = buildDailyQuests(day,queue);
      assert.equal(new Set(quests.map(q=>q.id)).size,3);
      if (quests.some(q => q.id === 'serve_special')) {
        assigned++;
        assert.ok(queue.filter(o => o.isCustomMix || isCustomizedOrder(o)).length >= 2);
      }
      assert.ok(queue.filter(o=>o.snack).length <= 3);
      assert.ok(queue.every(o=>validLayers(o) && o.ice <= 5 && o.price > 0));
      assert.ok(queue.some(canMakeRecipe));
      orders += queue.length;
    }
    console.log({day, assigned});
  }
  console.log('PASS 60000 days, orders:',orders);
  profile.liquidBatches.coffee = [{amount:11,daysLeft:2}];
  assert.equal(addLiquidBatch('coffee',4),1);
  assert.equal(getLiquidStock('coffee'),12);
  assert.equal(restockOffer(LIQUIDS.coffee,1).price,4);
  assert.equal(restockOffer(TOPPINGS.cream,1).price,2);
  assert.equal(restockOffer(SNACKS.mochi,2).price,16);
  profile.liquidBatches.coffee = [{amount:.1,daysLeft:2}];
  order = {layers:[{liquid:'coffee',amount:1}],toppings:[]};
  cup = createEmptyCup();
  assert.equal(getMissingIngredientsForOrder()[0], LIQUIDS.coffee.short);

  profile.ownedLiquids = Object.keys(LIQUIDS);
  profile.unlockedSignatures = SIGNATURE_RECIPES.map(r=>r.id);
  profile.stars = 10000;
  profile.day = 100;
  for (const id of profile.ownedLiquids) profile.liquidBatches[id] = [{amount:4,daysLeft:2}];
  for (const id of SNACK_IDS) profile.snackStock[id] = 1;
  let cases = 0;
  for (const branch of BRANCHES) {
    profile.branch = branch.id;
    for (const weather of Object.keys(WEATHERS)) {
      for (const pack of MARKETING_PACKS) {
        for (let i=0; i<50; i++) {
          const {queue} = buildDayQueue(100,weather,pack.id,true);
          assert.ok(SNACK_IDS.every(id => queue.filter(o=>o.snack === id).length <= 1));
          const quests = buildDailyQuests(100,queue);
          const earn = quests.find(q=>q.id==='earn_coins');
          if (earn) assert.ok(earn.target <= queue.reduce((n,o)=>n+o.price+10,0));
          const data = {
            active:true, day:100, index:0, comboStreak:0, weather, quests, reviews:[],
            earnedSales:0, earnedTips:0, restockCost:0, servedCount:0, walkouts:0, starsSum:0,
            queue:queue.map(o=>({...o,customerId:o.customer.id,perfectLayersHit:[]}))
          };
          const result = restoreCareer(data);
          assert.ok(result);
          assert.ok(result.queue.every(o=>o.customer && o.perfectLayersHit instanceof Set));
          cases++;
        }
      }
    }
  }
  console.log('PASS unlocked branch/weather/marketing cases:',cases);
  for (const [score,bonus] of [[0,0],[4,15],[9,30],[14,0],[19,50],[29,50],[39,50]]) {
    for (const stars of [1,2,3]) {
      const result = raceReward(100,stars,score);
      assert.equal(result.coins, stars>1 ? 65+bonus : 0);
      assert.equal(result.stars, stars>1 ? 1 : 0);
      assert.equal(result.bonus, stars>1 ? bonus : 0);
    }
  }
  let plans = 0;
  for (const weather of Object.keys(WEATHERS)) {
    for (const pack of MARKETING_PACKS) {
      profile.nextWeather = weather;
      for (const stock of [0, .1, 2.5, 11.9, 12]) {
        for (const id of profile.ownedLiquids) profile.liquidBatches[id] = [{amount:stock,daysLeft:1}];
        for (const id of CUSTOM_TOPPING_IDS) profile.toppingStock[id] = Math.min(9, Math.floor(stock));
        const baseline = JSON.stringify(profile);
        const originalRandom = Math.random;
        Math.random = () => { throw Error('forecast consumed live order RNG'); };
        const f = forecastStock(100,pack.id);
        Math.random = originalRandom;
        assert.equal(f.rows.length,11);
        for (const budget of [0,1,5,6,13,14,20,24,50,99,200,500]) {
          const plan = planStock(f,budget);
          assert.ok(plan.spent <= budget && plan.spent >= 0);
          assert.equal(plan.rows.reduce((sum,r)=>sum+r.cost,0),plan.spent);
          for (const row of plan.rows) {
            assert.ok(row.low <= row.high && row.stock + row.buy <= row.capacity + 1e-8);
            if (row.buy) assert.ok(row.cost > 0);
          }
          if (f.needsCoffee && budget>=14) assert.ok(plan.rows.find(r=>r.id==='coffee').buy>0);
          plans++;
        }
        assert.equal(JSON.stringify(profile),baseline);
      }
    }
  }
  console.log('PASS forecast budgets:',plans,'and 21 race rewards');

  // Wave A: Invite & Pity guarantee audit (without mutating profile)
  profile.stars = 160;
  profile.coins = 500;
  profile.branch = 2;
  profile.ownedLiquids = Object.keys(LIQUIDS);
  profile.journal.cards = ['cat','fox','bunny','corgi','capybara','platypus']; // only bear missing!
  profile.pendingInviteCustId = 'bear';
  const beforeInv = JSON.stringify(profile);
  const invRes = buildDayQueue(10, 'sunny', 'none', false);
  assert.equal(JSON.stringify(profile), beforeInv, 'buildDayQueue must not mutate profile');
  assert.equal(invRes.usedInviteCustId, 'bear');
  assert.ok(invRes.queue.some(o => o.customer.id === 'bear' && !o.isMystery && journal.likes(o, null)), 'Invited Bear gets non-mystery favorite');

  // Pity test: after 3 dry days with no invite, Bear must still be guaranteed
  profile.pendingInviteCustId = null;
  profile.journal.cardDryStreak = 3;
  const pityRes = buildDayQueue(11, 'sunny', 'none', false);
  assert.ok(pityRes.queue.some(o => o.customer.id === 'bear' && !o.isMystery && journal.likes(o, null)), 'Pity guarantees missing Bear favorite');

  // Next Goal Director test
  const now = new Date();
  profile.dailyMeta.lastCheckinDate = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
  const ng = window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA);
  assert.equal(ng.id, 'card', 'Next goal points directly to missing postcard');
  console.log('PASS Wave A invite, pity & next-goal checks');
}
