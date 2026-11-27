const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('./index');
async function serve(app, callback) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try { await callback('http://127.0.0.1:' + server.address().port + '/api/leaderboard'); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
const post = (url, body) => fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
test('validates and ranks scores', async () => {
  await serve(createApp({file:null}),async url => {
    assert.equal((await post(url,{name:' ',score:1})).status,400);
    assert.equal((await post(url,{name:'A',score:-1})).status,400);
    assert.equal((await post(url,{name:'A',score:1.5})).status,400);
    assert.equal((await post(url,{name:' A ',score:20})).status,201);
    assert.equal((await post(url,{name:'B',score:40})).status,201);
    assert.deepEqual((await (await fetch(url)).json()).map(e=>[e.name,e.score]),[['B',40],['A',20]]);
  });
});
test('scores survive a new app instance using the same file', async () => {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'panic-'));
  const file=path.join(dir,'scores.json');
  try {
    await serve(createApp({file}),async url=>assert.equal((await post(url,{name:'A',score:10})).status,201));
    await serve(createApp({file}),async url=>assert.equal((await (await fetch(url)).json())[0].score,10));
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
