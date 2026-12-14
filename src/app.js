const express = require('express');
const os = require('node:os');

const VERSION = process.env.APP_VERSION || require('../package.json').version;

function createApp(store) {
  const app = express();
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());

  app.get('/', async (req, res) => {
    const { cat, dog } = await store.results();
    res.send(`<!doctype html><html><head><meta charset="utf-8"><title>Cats vs Dogs</title>
<style>body{font-family:Helvetica,Arial,sans-serif;text-align:center;background:#f8fafc;margin:0}
header{background:#16a34a;color:#fff;padding:24px}h1{margin:0}
form{display:inline-block;margin:36px 24px}button{font-size:80px;width:200px;height:180px;border:0;border-radius:16px;background:#fff;box-shadow:0 4px 12px #0002}
p{font-size:22px;font-weight:600}footer{color:#555}</style></head><body>
<header><h1>Cats vs Dogs</h1><div>Node.js + MongoDB</div></header>
<form method="post" action="/vote/cat"><button>🐱</button><p>Cats: ${cat}</p></form>
<form method="post" action="/vote/dog"><button>🐶</button><p>Dogs: ${dog}</p></form>
<footer>version ${VERSION} &middot; container ${os.hostname()}</footer></body></html>`);
  });

  app.post('/vote/:animal', async (req, res) => {
    const { animal } = req.params;
    if (!['cat', 'dog'].includes(animal)) return res.status(400).json({ error: 'vote for cat or dog' });
    await store.vote(animal);
    if (req.is('application/json')) return res.status(201).json(await store.results());
    return res.redirect('/');
  });

  app.get('/api/results', async (req, res) => res.json(await store.results()));

  app.get('/health', async (req, res) => {
    try {
      res.json({ status: 'ok', version: VERSION, database: await store.ping() });
    } catch (err) {
      res.status(503).json({ status: 'error', error: err.message });
    }
  });

  return app;
}

module.exports = { createApp, VERSION };
