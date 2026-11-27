const express = require('express');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

function createApp({ file = process.env.SCORE_FILE || (process.env.VERCEL ? null : path.join(__dirname, 'data', 'scores.json')) } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2kb' }));
  let memory = [];
  function read() {
    if (!file) return memory;
    try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
    catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  }
  function write(entries) {
    if (!file) { memory = entries; return; }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const temporary = file + '.tmp';
    fs.writeFileSync(temporary, JSON.stringify(entries));
    fs.renameSync(temporary, file);
  }
  const rank = entries => [...entries].sort((a,b) => b.score - a.score || a.date.localeCompare(b.date)).slice(0, 100);
  app.get('/', (_, res) => res.json({ status: 'ok' }));
  app.get('/api/leaderboard', (_, res) => res.json(rank(read()).slice(0, 10)));
  app.post('/api/leaderboard', (req, res) => {
    const { name, score } = req.body || {};
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 24 ||
      /[\u0000-\u001f\u007f]/.test(name) || !Number.isSafeInteger(score) || score < 0 || score > 1000000) {
      return res.status(400).json({ message: 'Enter a name of 1–24 characters and a valid score.' });
    }
    const entry = { id: randomUUID(), name: name.trim(), score, date: new Date().toISOString() };
    write(rank([...read(), entry]));
    res.status(201).json(entry);
  });
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.status === 400 || error.status === 413) return res.status(error.status).json({ message: 'Invalid request body.' });
    res.status(500).json({ message: 'Leaderboard unavailable.' });
  });
  return app;
}
const app = createApp();
if (require.main === module) app.listen(process.env.PORT || 3001, () => console.log('API listening'));
module.exports = app;
module.exports.createApp = createApp;
