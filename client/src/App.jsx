import { useEffect, useRef, useState } from 'react';
import { initialGame, startGame, tick, resolve, level } from './game.js';
import { getLeaderboard, submitScore } from './api';
import './App.css';

const time = seconds => [Math.floor(seconds / 60), Math.floor(seconds % 60)].map(n => String(n).padStart(2, '0')).join(':');
function Metric({ label, value, children }) {
  return <article className="metric"><span>{label}</span><strong>{value}</strong>{children}</article>;
}

export default function App() {
  const [game, setGame] = useState(initialGame);
  const current = useRef(game);
  const [board, setBoard] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [boardLoading, setBoardLoading] = useState(true);

  function replace(next) { current.current = next; setGame(next); }
  function start() {
    replace(startGame()); setName(''); setSaved(false); setError('');
  }
  useEffect(() => {
    let active = true;
    getLeaderboard().then(data => { if (active) setBoard(data); })
      .catch(() => { if (active) setError('Leaderboard unavailable. You can still play.'); })
      .finally(() => { if (active) setBoardLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (game.status !== 'running') return;
    let frame, previous;
    function update(now) {
      const dt = previous === undefined ? 0 : Math.min((now - previous) / 1000, .1);
      previous = now;
      if (dt) { const next = tick(current.current, dt); current.current = next; setGame(next); }
      if (current.current.status === 'running') frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [game.status]);

  async function refresh() {
    setBoardLoading(true); setError('');
    try { setBoard(await getLeaderboard()); }
    catch { setError('Leaderboard unavailable.'); }
    finally { setBoardLoading(false); }
  }
  async function save(e) {
    e.preventDefault();
    if (saving || saved || !name.trim() || current.current.status !== 'over') return;
    setSaving(true); setError('');
    try { await submitScore(name.trim(), current.current.score); setSaved(true); await refresh(); }
    catch { setError('Could not save your score. Try again.'); }
    finally { setSaving(false); }
  }
  const running = game.status === 'running';
  const over = game.status === 'over';
  const critical = game.incidents.filter(i => i.severity === 'critical').length;
  return <main className="app">
    <header className="topbar">
      <div className="brand"><span className="brand-mark" aria-hidden="true">▦</span><div><h1>Production Panic</h1><p>Incident response simulator</p></div></div>
      <div className="top-actions"><span className={'status ' + (over ? 'offline' : running ? 'online' : '')}><i/>{over ? 'Offline' : running ? 'Monitoring' : 'Standby'}</span><button className="primary" disabled={saving} onClick={start}>{running ? 'Restart' : over ? 'New run' : 'Start shift'}</button></div>
    </header>
    <section className="metrics" aria-label="Run statistics">
      <Metric label="System health" value={game.health + '%'}><div className="health"><div style={{width: game.health + '%', background: game.health < 35 ? 'var(--red)' : game.health < 65 ? 'var(--amber)' : 'var(--green)'}}/></div></Metric>
      <Metric label="Score" value={game.score.toLocaleString()}><small>{game.streak} current streak</small></Metric>
      <Metric label="Resolved" value={game.resolved}><small>{game.missed} missed</small></Metric>
      <Metric label="Shift time" value={time(game.elapsed)}><small>Level {level(game.elapsed)}</small></Metric>
    </section>
    <section className="workspace">
      <section className="panel map-panel">
        <div className="panel-heading"><div><h2>Live incidents</h2><p>Resolve alerts before their timers expire.</p></div><span className="count">{game.incidents.length} active / {critical} critical</span></div>
        <div className="map">
          <div className="map-grid" aria-hidden="true"/>
          {game.status === 'idle' && <div className="center"><h2>Ready for your shift?</h2><p>Click the moving alerts to keep production online. Alerts arrive faster as your shift progresses.</p><button className="primary" onClick={start}>Start shift</button></div>}
          {running && !game.incidents.length && <div className="quiet">No active incidents</div>}
          {game.incidents.map(i => <button key={i.id} className={'incident ' + i.severity}
            style={{left: i.x + '%', top: i.y + '%'}} onClick={() => replace(resolve(current.current, i.id))}
            aria-label={i.title + ', ' + i.severity + ', ' + Math.ceil(i.timeLeft) + ' seconds remaining'}>
            <span className="incident-code">{i.code}</span><span className="incident-label">{i.title}</span><span className="timer"><i style={{width: Math.max(0, i.timeLeft / i.lifetime * 100) + '%'}}/></span>
          </button>)}
          {over && <div className="center ended"><span className="failure">Production offline</span><h2>{game.score.toLocaleString()} points</h2><p>{game.resolved} resolved · {game.missed} missed · Best streak {game.bestStreak}</p><button className="primary" disabled={saving} onClick={start}>Try again</button></div>}
        </div>
        <div className="legend">{['critical','high','medium','low'].map(s => <span key={s} className={s}><i/>{s}</span>)}</div>
      </section>
      <aside className="side">
        <section className="panel"><div className="panel-heading"><h2>Leaderboard</h2><button className="secondary" onClick={refresh} disabled={boardLoading}>Refresh</button></div>
          {over && !saved && <form onSubmit={save}><label htmlFor="name">Save your score</label><div className="form-row"><input id="name" value={name} maxLength={24} required placeholder="Your name" onChange={e => setName(e.target.value)}/><button className="primary" disabled={saving}>{saving ? 'Saving' : 'Save'}</button></div></form>}
          {saved && <p className="notice">Score saved.</p>}
          {error && <p role="status" className="error">{error}</p>}
          <ol className="ranking">{board.map((entry, i) => <li key={entry.id}><span>{String(i + 1).padStart(2,'0')}</span><strong>{entry.name}</strong><b>{entry.score.toLocaleString()}</b></li>)}</ol>
          {!board.length && !boardLoading && <p className="notice">No scores yet.</p>}
          {boardLoading && <p className="notice">Loading scores…</p>}
        </section>
        <section className="panel"><div className="panel-heading"><h2>Activity</h2><span className="count">Latest 12</span></div>
          <ul className="events">{game.log.map((e, i) => <li key={e.time + '-' + i} className={e.kind}><time>{time(e.time)}</time><span>{e.message}</span></li>)}</ul>
          {!game.log.length && <p className="notice">Events appear during a shift.</p>}
        </section>
      </aside>
    </section>
  </main>;
}
