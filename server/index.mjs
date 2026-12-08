/**
 * red-x data API — serves the portfolio's projects and blog to the site on
 * Vercel, and backs /admin. Runs on the fws box (farmwisely), storing data in
 * the local PostgreSQL cluster (database `redx`, role `redx`).
 *
 * Zero dependencies beyond `pg`. The public can read; writing (and the
 * moderation feed) requires a bearer token from POST /api/login with the
 * ADMIN_PASSWORD from .env. CORS is open because the site is static and no
 * cookies are used — the token travels in the Authorization header.
 */
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createWriteStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const MEDIA_DIR = process.env.MEDIA_DIR || path.join(moduleDir, 'media');
const MAX_MEDIA_BYTES = 10 * 1024 * 1024;
/** What an uploaded file may claim to be; svg is excluded on purpose. */
const MEDIA_TYPES = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};
fs.mkdirSync(MEDIA_DIR, { recursive: true });

const PORT = Number(process.env.PORT || 8890);
const DATABASE_URL = process.env.DATABASE_URL || '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

if (!DATABASE_URL || !ADMIN_PASSWORD) {
  console.error('DATABASE_URL and ADMIN_PASSWORD must be set (see .env)');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: DATABASE_URL, max: 5 });

/**
 * Stateless admin tokens: payload.exp + HMAC, keyed to the admin password.
 * They survive restarts (no session store to wipe); changing ADMIN_PASSWORD
 * invalidates every token at once. Verified in constant time.
 */
const SESSION_MS = 30 * 86_400_000;
const TOKEN_SECRET = crypto.createHash('sha256').update(`redx-session-v1:${ADMIN_PASSWORD}`).digest();
const hmac = (payload) => crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');

const newToken = () => {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_MS })).toString('base64url');
  return `${payload}.${hmac(payload)}`;
};

const checkToken = (token) => {
  const [payload, sig] = token.split('.');
  if (!payload || !sig || sig.length !== hmac(payload).length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(hmac(payload)))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
};

const isAdmin = (req) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  return Boolean(token) && checkToken(token);
};

const json = (res, status, body) => {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(payload);
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 200_000) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('The request body is not valid JSON'));
      }
    });
    req.on('error', reject);
  });

const SERVER_ERROR = 'Something went wrong on the server. Try again in a moment.';
const wrap = (fn) => async (req, res, params) => {
  try {
    await fn(req, res, params);
  } catch (err) {
    console.error(err);
    json(res, err.public ? err.status || 400 : 500, { error: err.public ? err.message : SERVER_ERROR });
  }
};

const bad = (message, status = 400) => {
  const err = new Error(message);
  err.public = true;
  err.status = status;
  return err;
};

const needId = (params) => {
  if (!params.id || !UUID.test(params.id)) throw bad('Not found', 404);
};

/* ---------------------------------- routes --------------------------------- */

const routes = [];

const route = (method, pattern, handler, { admin = false } = {}) =>
  routes.push({ method, pattern, handler: wrap(handler), admin });

route('GET', /^\/readyz$/, async (req, res) => {
  await pool.query('SELECT 1');
  json(res, 200, { ok: true });
});

route('POST', /^\/api\/login$/, async (req, res) => {
  const { password } = await readBody(req);
  if (!password || password !== ADMIN_PASSWORD) {
    await new Promise((r) => setTimeout(r, 800)); // slow the guessers down
    throw bad('Wrong password.', 401);
  }
  const token = newToken();
  json(res, 200, { token });
});

route('GET', /^\/api\/me$/, async (req, res) => json(res, 200, { ok: true }), { admin: true });

/* ------------------------------- readers ----------------------------------- */

const VISITOR_ID_MAX = 64;
const SESSION_GAP_MINUTES = 30;

const readVisitorId = (raw) => {
  const id = typeof raw === 'string' ? raw.trim().slice(0, VISITOR_ID_MAX) : '';
  if (!id) throw bad('No visitor id on this browser.');
  return id;
};

/**
 * A pageview from a reader. One "visit" is a session: a reader coming back
 * after a 30-minute gap bumps the tally, refreshing within it does not.
 * Pageviews are recorded separately so the admin can see what gets read.
 */
route('POST', /^\/api\/visit$/, async (req, res) => {
  const b = await readBody(req);
  const id = readVisitorId(b.visitor_id);
  const path = typeof b.path === 'string' && b.path.startsWith('/') ? b.path.slice(0, 200) : '/';
  const { rows } = await pool.query(
    `INSERT INTO visitors (id) VALUES ($1)
     ON CONFLICT (id) DO UPDATE SET
       visit_count = visitors.visit_count +
         (CASE WHEN visitors.last_seen < now() - interval '30 minutes' THEN 1 ELSE 0 END),
       last_seen = now()
     RETURNING visit_count, name`,
    [id],
  );
  await pool.query('INSERT INTO visits (visitor_id, path) VALUES ($1, $2)', [id, path]);
  json(res, 201, { visits: rows[0].visit_count, name: rows[0].name });
});

/** The tally without recording anything — for paths already counted this session. */
route('GET', /^\/api\/visit$/, async (req, res) => {
  const id = readVisitorId(new URL(req.url, 'http://x').searchParams.get('visitor_id'));
  const { rows } = await pool.query('SELECT visit_count, name FROM visitors WHERE id = $1', [id]);
  json(res, 200, { visits: rows[0]?.visit_count ?? 0, name: rows[0]?.name ?? null });
});

/** The name a reader chose for themselves; empty clears it. */
route('POST', /^\/api\/visitor$/, async (req, res) => {
  const b = await readBody(req);
  const id = readVisitorId(b.visitor_id);
  const name = typeof b.name === 'string' ? b.name.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  const { rows } = await pool.query(
    'UPDATE visitors SET name = $2 WHERE id = $1 RETURNING name',
    [id, name || null],
  );
  json(res, 200, { name: rows[0]?.name ?? null });
});

/** Reader numbers for the admin panel. */
route('GET', /^\/api\/stats$/, async (req, res) => {
  const [readers, pageviews, top, named] = await Promise.all([
    pool.query('SELECT count(*)::int AS n FROM visitors'),
    pool.query('SELECT count(*)::int AS n FROM visits'),
    pool.query(
      'SELECT path, count(*)::int AS views FROM visits GROUP BY path ORDER BY views DESC, path LIMIT 8',
    ),
    pool.query(
      `SELECT name, visit_count AS visits, to_char(first_seen, 'YYYY-MM-DD') AS first_seen
       FROM visitors WHERE name IS NOT NULL ORDER BY last_seen DESC LIMIT 20`,
    ),
  ]);
  json(res, 200, {
    readers: readers.rows[0].n,
    pageviews: pageviews.rows[0].n,
    topPaths: top.rows,
    namedReaders: named.rows,
  });
}, { admin: true });

/* projects */

route('GET', /^\/api\/projects$/, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM projects ORDER BY created_at DESC');
  json(res, 200, rows);
});

route('POST', /^\/api\/projects$/, async (req, res) => {
  const b = await readBody(req);
  if (!String(b.title || '').trim()) throw bad('A title is required.');
  const { rows } = await pool.query(
    `INSERT INTO projects (title, short, discipline, year, description, tech, link, image_url, featured)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [
      b.title,
      b.short || null,
      b.discipline || null,
      b.year || null,
      b.description || null,
      Array.isArray(b.tech) ? b.tech.filter((t) => typeof t === 'string') : [],
      b.link || null,
      b.image_url || null,
      Boolean(b.featured),
    ],
  );
  json(res, 201, rows[0]);
}, { admin: true });

route('DELETE', /^\/api\/projects\/(?<id>[\w-]+)$/, async (req, res, params) => {
  needId(params);
  const { rowCount } = await pool.query('DELETE FROM projects WHERE id = $1', [params.id]);
  if (!rowCount) throw bad('Not found', 404);
  json(res, 200, { ok: true });
}, { admin: true });

/* posts */

route('GET', /^\/api\/posts$/, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM posts ORDER BY created_at DESC');
  json(res, 200, rows);
});

route('GET', /^\/api\/posts\/(?<id>[\w-]+)$/, async (req, res, params) => {
  needId(params);
  const { rows } = await pool.query('SELECT * FROM posts WHERE id = $1', [params.id]);
  json(res, rows.length ? 200 : 404, rows[0] ?? { error: 'Not found' });
});

route('POST', /^\/api\/posts$/, async (req, res) => {
  const b = await readBody(req);
  const title = String(b.title || '').trim();
  const body = String(b.body || '').trim();
  if (!title || !body) throw bad('Both a title and a body are required.');
  const { rows } = await pool.query(
    'INSERT INTO posts (title, body) VALUES ($1, $2) RETURNING *',
    [title, body],
  );
  json(res, 201, rows[0]);
}, { admin: true });

route('DELETE', /^\/api\/posts\/(?<id>[\w-]+)$/, async (req, res, params) => {
  needId(params);
  const { rowCount } = await pool.query('DELETE FROM posts WHERE id = $1', [params.id]);
  if (!rowCount) throw bad('Not found', 404);
  json(res, 200, { ok: true });
}, { admin: true });

route('PUT', /^\/api\/posts\/(?<id>[\w-]+)$/, async (req, res, params) => {
  needId(params);
  const b = await readBody(req);
  const title = String(b.title || '').trim();
  const body = String(b.body || '').trim();
  if (!title || !body) throw bad('Both a title and a body are required.');
  const { rows } = await pool.query(
    'UPDATE posts SET title = $2, body = $3 WHERE id = $1 RETURNING *',
    [params.id, title, body],
  );
  if (!rows.length) throw bad('Not found', 404);
  json(res, 200, rows[0]);
}, { admin: true });

/* likes and counts */

route('GET', /^\/api\/summary$/, async (req, res) => {
  const likes = await pool.query('SELECT post_id, count(*)::int AS n FROM post_likes GROUP BY post_id');
  const comments = await pool.query('SELECT post_id, count(*)::int AS n FROM post_comments GROUP BY post_id');
  const tally = ({ rows }) =>
    rows.reduce((map, r) => ((map[r.post_id] = r.n), map), {});
  json(res, 200, { likes: tally(likes), comments: tally(comments) });
});

const likeState = async (postId, visitorId) => {
  const { rows } = await pool.query(
    `SELECT count(*)::int AS count,
            bool_or(visitor_id = $2) AS liked
       FROM post_likes WHERE post_id = $1`,
    [postId, visitorId],
  );
  return { count: rows[0].count, liked: Boolean(rows[0].liked) };
};

route('GET', /^\/api\/posts\/(?<id>[\w-]+)\/likes$/, async (req, res, params) => {
  needId(params);
  const visitorId = String(new URL(req.url, 'http://x').searchParams.get('v') || '');
  json(res, 200, await likeState(params.id, visitorId));
});

route('POST', /^\/api\/posts\/(?<id>[\w-]+)\/likes$/, async (req, res, params) => {
  needId(params);
  const { visitorId } = await readBody(req);
  if (!visitorId || typeof visitorId !== 'string' || visitorId.length > 100)
    throw bad('A visitor id is required to like.');
  await pool.query(
    `INSERT INTO post_likes (post_id, visitor_id) VALUES ($1, $2)
     ON CONFLICT (post_id, visitor_id) DO NOTHING`,
    [params.id, visitorId],
  );
  json(res, 200, await likeState(params.id, visitorId));
});

/* media uploads: raw body in, a /media/ url out */

route('POST', /^\/api\/media$/, async (req, res) => {
  const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  const ext = MEDIA_TYPES[type];
  if (!ext) throw bad('Only png, jpeg, webp, gif or avif images are accepted.');
  const size = Number(req.headers['content-length'] || 0);
  if (!size || size > MAX_MEDIA_BYTES) throw bad('The image is missing, or larger than 10 MB.');

  const name = new Date().toISOString().slice(0, 10).replace(/-/g, '') +
    '-' + crypto.randomBytes(8).toString('hex') + ext;
  const staging = path.join(MEDIA_DIR, `${name}.part`);
  const final = path.join(MEDIA_DIR, name);

  let uploaded = 0;
  req.on('data', (chunk) => {
    uploaded += chunk.length;
    if (uploaded > MAX_MEDIA_BYTES) req.destroy(); // the error surfaces below
  });
  try {
    await pipeline(req, createWriteStream(staging));
    await fs.promises.rename(staging, final);
  } catch (err) {
    await fs.promises.unlink(staging).catch(() => {});
    throw bad('The upload did not go through. Try again.');
  }
  json(res, 201, { url: `/media/${name}` });
}, { admin: true });

/* comments */

route('GET', /^\/api\/posts\/(?<id>[\w-]+)\/comments$/, async (req, res, params) => {
  needId(params);
  const { rows } = await pool.query(
    'SELECT * FROM post_comments WHERE post_id = $1 ORDER BY created_at DESC',
    [params.id],
  );
  json(res, 200, rows);
});

route('POST', /^\/api\/posts\/(?<id>[\w-]+)\/comments$/, async (req, res, params) => {
  needId(params);
  const b = await readBody(req);
  const body = String(b.body || '').trim();
  if (!body) throw bad('Write something first.');
  const name = String(b.name || '').trim().slice(0, 60) || null;
  const { rows } = await pool.query(
    'INSERT INTO post_comments (post_id, name, body) VALUES ($1, $2, $3) RETURNING *',
    [params.id, name, body.slice(0, 2000)],
  );
  json(res, 201, rows[0]);
});

route('GET', /^\/api\/comments$/, async (req, res) => {
  const { rows } = await pool.query(
    `SELECT c.*, p.title AS post_title
       FROM post_comments c LEFT JOIN posts p ON p.id = c.post_id
      ORDER BY c.created_at DESC LIMIT 50`,
  );
  json(res, 200, rows);
}, { admin: true });

route('DELETE', /^\/api\/comments\/(?<id>[\w-]+)$/, async (req, res, params) => {
  needId(params);
  const { rowCount } = await pool.query('DELETE FROM post_comments WHERE id = $1', [params.id]);
  if (!rowCount) throw bad('Not found', 404);
  json(res, 200, { ok: true });
}, { admin: true });

/* ---------------------------------- server --------------------------------- */

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const path = new URL(req.url, 'http://x').pathname;
  for (const r of routes) {
    const match = path.match(r.pattern);
    if (!match || r.method !== req.method) continue;
    if (r.admin && !isAdmin(req)) return json(res, 401, { error: 'Sign in first.' });
    return r.handler(req, res, match.groups || {});
  }
  json(res, 404, { error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => console.log(`red-x API on 127.0.0.1:${PORT}`));

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close(() => pool.end().then(() => process.exit(0)));
    setTimeout(() => process.exit(0), 2000).unref();
  });
}
