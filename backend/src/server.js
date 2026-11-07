import express from 'express';
import helmet from 'helmet';
import { appendFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import news from './data/news.js';
import { validateContact, validateAccessibility } from './validate.js';

const PORT = Number(process.env.PORT) || 3000;
const STATIC_DIR = path.resolve(process.env.STATIC_DIR || '../frontend/dist');
const DATA_DIR = path.resolve(process.env.DATA_DIR || './data');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
        styleSrc: ["'self'"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        // Off so the site works over plain http://localhost; enable behind HTTPS.
        upgradeInsecureRequests: null,
      },
    },
  })
);
app.use(express.json({ limit: '20kb' }));

// ---- Very small in-memory rate limiter for form submissions ----
const hits = new Map();
function rateLimit(req, res, next) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const recent = (hits.get(req.ip) || []).filter((t) => now - t < windowMs);
  if (recent.length >= 10) {
    return res.status(429).json({ message: 'Too many submissions. Please try again later.' });
  }
  recent.push(now);
  hits.set(req.ip, recent);
  next();
}

async function save(kind, record) {
  await mkdir(DATA_DIR, { recursive: true });
  const reference = `${kind === 'contact' ? 'CT' : 'AX'}-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString('hex').toUpperCase()}`;
  const line = JSON.stringify({ reference, receivedAt: new Date().toISOString(), ...record });
  await appendFile(path.join(DATA_DIR, `${kind}.jsonl`), `${line}\n`, 'utf8');
  return reference;
}

function formHandler(kind, validator) {
  return async (req, res) => {
    const body = req.body || {};
    // Honeypot: bots fill hidden fields. Pretend success, store nothing.
    if (body.website) return res.status(201).json({ ok: true, reference: '' });
    const { values, errors } = validator(body);
    if (Object.keys(errors).length) return res.status(400).json({ errors });
    try {
      const reference = await save(kind, values);
      console.log(`[${kind}] new submission ${reference}`);
      res.status(201).json({ ok: true, reference });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Could not save your submission.' });
    }
  };
}

// ---- API ----
const api = express.Router();
api.get('/health', (_req, res) => res.json({ status: 'ok' }));
api.get('/news', (_req, res) => {
  const sorted = [...news].sort((a, b) => b.date.localeCompare(a.date));
  res.json(sorted.map(({ body: _body, ...summary }) => summary));
});
api.get('/news/:slug', (req, res) => {
  const article = news.find((n) => n.slug === req.params.slug);
  if (!article) return res.status(404).json({ message: 'Not found' });
  res.json(article);
});
api.post('/contact', rateLimit, formHandler('contact', validateContact));
api.post('/accessibility-report', rateLimit, formHandler('accessibility', validateAccessibility));
api.use((_req, res) => res.status(404).json({ message: 'Not found' }));
app.use('/api', api);

// ---- Serve the React build ----
if (existsSync(STATIC_DIR)) {
  app.use(
    express.static(STATIC_DIR, {
      index: false,
      setHeaders(res, filePath) {
        // Vite fingerprints files in /assets, so they can be cached long-term.
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    })
  );
  // Client-side routing: any non-API GET returns index.html
  app.get('*', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(STATIC_DIR, 'index.html'));
  });
} else {
  console.warn(`Static directory ${STATIC_DIR} not found; serving API only.`);
}

app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Submission too large' });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

app.listen(PORT, () => {
  console.log(`Claybanks Township server listening on http://localhost:${PORT}`);
});
