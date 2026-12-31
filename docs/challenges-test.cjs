const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const env = require('./vi-context.cjs')();
for (const file of ['challenges', 'recipes']) {
  vm.runInNewContext(fs.readFileSync('js/' + file + '.js', 'utf8'), env);
}
const CH = env.window.BaristaChallenges;
const D = env.window.BARISTA_DATA;

test('30 stages: failures, partial clears, waste, upgrades and rewards after reload', () => {
  let state = CH.clean();
  for (const st of CH.STAGES) {
    const run = (n,stars,waste=0) => CH.evaluateRun(st, Array.from({length:st.count},
      (_,i) => ({walkout:i>=n,stars:i<n?stars:0})),waste).stageStars;
    const minimum = Math.ceil(st.count * .6);
    assert.equal(run(minimum-1,3),0);
    assert.equal(run(st.count,1),0);
    assert.equal(run(st.count,2),1);
    assert.equal(run(st.count,3,1),st.zeroWaste?1:3);
    const mixed = Array.from({length:st.count},(_,i)=>({stars:i%2?2:3,walkout:false}));
    assert.equal(CH.evaluateRun(st,mixed).stageStars,2);
    assert.equal(CH.settleStage(state,st,0).coins,0);
    const first = CH.settleStage(state,st,1);
    assert.deepEqual([first.coins,first.xp,first.tickets],[st.rewardCoins,st.rewardXp,0]);
    state = CH.clean(JSON.parse(JSON.stringify(state)));
    for(const [score,expectedTickets] of [[2,0],[3,st.rewardTickets3Star],[3,0],[1,0],[0,0]]){
      const r=CH.settleStage(state,st,score);
      assert.equal(r.coins+r.xp,0);
      assert.equal(r.tickets,expectedTickets);
      state=CH.clean(JSON.parse(JSON.stringify(state)));
    }
    assert.equal(state.stars[st.id],3);
  }
  assert.equal(CH.totalStars(state),90);
  assert.equal(state.claimed3.length,30);
});

test('All 30 stages reference valid recipes and progress unlocks sequentially', () => {
  assert.equal(CH.STAGES.length, 30);
  const validIds = new Set(D.RECIPES.map(r => r.id));
  for (const st of CH.STAGES) {
    assert.equal(st.recipeIds.length, st.count);
    for (const rid of st.recipeIds) assert.ok(validIds.has(rid), `Stage ${st.id} bad recipe ${rid}`);
  }

  const state = CH.clean();
  assert.equal(CH.isUnlocked(state, 1), true);
  assert.equal(CH.isUnlocked(state, 2), false);

  // Clear stage 1 with 3 stars -> unlocks stage 2 & grants one-time rewards
  const st1 = CH.STAGES[0];
  const eval3 = CH.evaluateRun(st1, Array.from({ length: st1.count }, () => ({ stars: 3, walkout: false })), 0);
  assert.equal(eval3.stageStars, 3);
  const r1 = CH.settleStage(state, st1, eval3.stageStars);
  assert.equal(r1.coins, st1.rewardCoins);
  assert.equal(r1.xp, st1.rewardXp);
  assert.equal(r1.tickets, 1);
  assert.equal(CH.isUnlocked(state, 2), true);

  // Replay stage 1 -> zero duplicate reward!
  const rReplay = CH.settleStage(state, st1, 3);
  assert.equal(rReplay.coins, 0);
  assert.equal(rReplay.xp, 0);
  assert.equal(rReplay.tickets, 0);

  // Zero-waste stage caps at 1 star if player trashed a cup
  const stZW = CH.STAGES.find(s => s.zeroWaste);
  const evalZW = CH.evaluateRun(stZW, Array.from({ length: stZW.count }, () => ({ stars: 3, walkout: false })), 1);
  assert.equal(evalZW.stageStars, 1);
});

test('All 3 Rooftop Triple-Layer recipes sum to 1.0 liquid and have 3 layers', () => {
  assert.equal(D.TRIPLE_LAYER_RECIPES.length, 3);
  for (const r of D.TRIPLE_LAYER_RECIPES) {
    assert.equal(r.layers.length, 3, r.id);
    const total = r.layers.reduce((s, l) => s + l.amount, 0);
    assert.ok(Math.abs(total - 1) < 1e-6, r.id);
  }
});

test('Daily special: same stage all day, a different stage across dates, valid recipes', () => {
  const a = CH.dailyStage('2027-01-05');
  const b = CH.dailyStage('2027-01-05');
  assert.equal(JSON.stringify([a.type, a.recipeIds, a.custOffset]), JSON.stringify([b.type, b.recipeIds, b.custOffset]));
  assert.equal(a.id, 'daily');
  assert.equal(a.count, 4);
  assert.equal(a.recipeIds.length, 4);
  const ids = new Set(D.RECIPES.map(r => r.id));
  const keys = new Set();
  for (let d = 1; d <= 28; d++) {
    const st = CH.dailyStage(`2027-02-${String(d).padStart(2, '0')}`);
    st.recipeIds.forEach(id => assert.ok(ids.has(id), id));
    keys.add(st.type + ':' + st.recipeIds.join(','));
  }
  assert.ok(keys.size >= 20, 'dates give varied stages');
  assert.equal(CH.STAGES.some(s => s.id === 'daily'), false, 'not part of the 30-stage list');
});
