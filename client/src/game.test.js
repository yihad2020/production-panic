import test from 'node:test';
import assert from 'node:assert/strict';
import { initialGame, startGame, tick, resolve, level, spawnInterval } from './game.js';
test('starts with full health and zero score', () => {
  const s = startGame(); assert.equal(s.health,100); assert.equal(s.score,0); assert.equal(s.status,'running');
});
test('idle state does not advance', () => { const s = initialGame(); assert.equal(tick(s,1),s); });
test('resolving an incident awards points only once', () => {
  const s = tick(startGame(),1,()=>.1);
  const next = resolve(s,s.incidents[0].id);
  assert.equal(next.score,20); assert.equal(next.resolved,1); assert.equal(resolve(next,s.incidents[0].id),next);
});
test('expired incident damages health and resets streak', () => {
  const s = tick(startGame(),1,()=>.1);
  const next = tick({...s,streak:4},8,()=>.1);
  assert.equal(next.health,85); assert.equal(next.missed,1); assert.equal(next.streak,0);
});
test('zero health ends the run', () => {
  const s = tick(startGame(),1,()=>.1);
  const next = tick({...s,health:10},8,()=>.1);
  assert.equal(next.status,'over'); assert.equal(next.health,0); assert.equal(next.incidents.length,0);
});
test('difficulty increases with elapsed time and has a floor', () => {
  assert.equal(level(40),3); assert.ok(spawnInterval(40)<spawnInterval(0)); assert.equal(spawnInterval(10000),.65);
});
