export const TYPES = [
  { title: 'API timeout', code: 'API', severity: 'medium', points: 20, damage: 15, lifetime: 7 },
  { title: 'Database overload', code: 'DB', severity: 'critical', points: 40, damage: 25, lifetime: 6 },
  { title: 'Authentication failure', code: 'AUTH', severity: 'high', points: 30, damage: 20, lifetime: 6 },
  { title: 'UI regression', code: 'UI', severity: 'low', points: 10, damage: 8, lifetime: 9 },
  { title: 'Payment failure', code: 'PAY', severity: 'critical', points: 45, damage: 30, lifetime: 5 },
];

export function initialGame() {
  return { status: 'idle', elapsed: 0, health: 100, score: 0, resolved: 0,
    missed: 0, streak: 0, bestStreak: 0, incidents: [], log: [], nextSpawn: 1, nextId: 1 };
}
export const level = elapsed => 1 + Math.floor(elapsed / 20);
export const spawnInterval = elapsed => Math.max(.65, 2 - (level(elapsed) - 1) * .18);
function event(state, message, kind = 'info') {
  return [{ time: Math.floor(state.elapsed), message, kind }, ...state.log].slice(0, 12);
}
export function startGame() {
  const state = { ...initialGame(), status: 'running' };
  return { ...state, log: event(state, 'Monitoring started') };
}
function spawn(state, random) {
  const type = TYPES[Math.floor(random() * TYPES.length)];
  const angle = random() * Math.PI * 2;
  const speed = 7 + ['low','medium','high','critical'].indexOf(type.severity) * 3 + Math.min(12, level(state.elapsed) - 1);
  const lifetime = Math.max(3, type.lifetime - (level(state.elapsed) - 1) * .2);
  const incident = { ...type, id: state.nextId, lifetime, timeLeft: lifetime,
    x: 15 + random() * 70, y: 15 + random() * 70,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };
  return { ...state, nextId: state.nextId + 1, incidents: [...state.incidents, incident],
    log: event(state, type.title + ' detected', type.severity) };
}
function advance(incident, dt) {
  let { x, y, vx, vy } = incident;
  x += vx * dt; y += vy * dt;
  if (x < 12 || x > 88) { vx = -vx; x = Math.max(12, Math.min(88, x)); }
  if (y < 12 || y > 88) { vy = -vy; y = Math.max(12, Math.min(88, y)); }
  return { ...incident, x, y, vx, vy, timeLeft: incident.timeLeft - dt };
}
export function tick(state, dt, random = Math.random) {
  if (state.status !== 'running' || !Number.isFinite(dt) || dt <= 0) return state;
  const elapsed = state.elapsed + dt;
  const moved = state.incidents.map(i => advance(i, dt));
  let next = { ...state, elapsed, incidents: moved.filter(i => i.timeLeft > 0) };
  for (const i of moved.filter(i => i.timeLeft <= 0)) {
    next = { ...next, health: Math.max(0, next.health - i.damage), missed: next.missed + 1,
      streak: 0, log: event(next, i.title + ' expired (−' + i.damage + '%)', 'critical') };
  }
  if (next.health === 0) return { ...next, status: 'over', incidents: [], log: event(next, 'Production offline', 'critical') };
  if (elapsed >= next.nextSpawn) {
    next = spawn(next, random);
    next.nextSpawn = elapsed + spawnInterval(elapsed);
  }
  return next;
}
export function resolve(state, id) {
  if (state.status !== 'running') return state;
  const i = state.incidents.find(item => item.id === id);
  if (!i) return state;
  const streak = state.streak + 1;
  const bonus = Math.min(20, Math.floor(streak / 5) * 5);
  return { ...state, incidents: state.incidents.filter(item => item.id !== id),
    score: state.score + i.points + bonus, resolved: state.resolved + 1, streak,
    bestStreak: Math.max(state.bestStreak, streak), log: event(state, i.title + ' resolved (+' + (i.points + bonus) + ')', 'success') };
}
