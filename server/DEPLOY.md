# red-x data API — server notes

Host: the `fws` box (`farmwisely`, Oracle Cloud ARM / aarch64) — same machine
as farmwisely (Django) and VentureOS (Rust), same patterns.

Public URL: **https://red-x.farmwisely.com.ng** (once DNS + cert are set up)

## Layout| What | Where |
| --- | --- |
| API code | `/data/redx/app` (`index.mjs`, zero deps beyond `pg`) |
| Uploaded images | `/data/redx/app/media/`, served by nginx at `/media/` |
| Config / secrets | `/data/redx/app/.env` (mode 600, git-ignored) |
| systemd unit | `/etc/systemd/system/redx.service` |
| nginx site | `/etc/nginx/sites-available/redx` (symlinked in `sites-enabled`) |
| TLS cert | `/etc/letsencrypt/live/red-x.farmwisely.com.ng/` |
| Database | local PostgreSQL 18: role `redx`, database `redx` |

The API binds **127.0.0.1:8890** only; nginx terminates TLS and proxies to it.

## Deploy

From the repo root (the server code lives in `server/` of the red-x repo):

```sh
rsync -av --exclude .env --exclude node_modules server/ fws:/data/redx/app/
ssh fws 'cd /data/redx/app && npm install && sudo systemctl restart redx.service && sleep 1 && curl -fsS http://127.0.0.1:8890/readyz'
```

## The database

PostgreSQL 18, local role `redx`, database `redx` (owner `redx`). The schema
in `schema.sql` was applied once at setup. Connection string in `.env` as
`DATABASE_URL=postgresql://redx:<password>@127.0.0.1:5432/redx`.

Restore from scratch: `sudo -u postgres psql -d redx -f /data/redx/app/schema.sql`
(after dropping the database first, if needed).

## Auth

- `POST /api/login {password}` → `{token}`; token valid 7 days of sliding use.
- `ADMIN_PASSWORD` in `/data/redx/app/.env`. Rotate: change it there and
  `sudo systemctl restart redx.service` (restarts also clear all sessions).
- Public reads need no token. Writes (projects, posts, comment deletion) need
  the `Authorization: Bearer <token>` header.

## Endpoints

| Method | Path | Who |
| --- | --- | --- |
| GET | `/readyz` | health |
| POST | `/api/login` | admin |
| GET | `/api/me` | admin (token check) |
| GET | `/api/projects` · POST · DELETE `/:id` | read all · write admin |
| GET | `/api/posts` · GET `/:id` · POST · DELETE `/:id` | read all · write admin |
| GET | `/api/summary` | per-post like/comment counts |
| GET/POST | `/api/posts/:id/likes` | public (one per visitor id) |
| GET/POST | `/api/posts/:id/comments` | public |
| GET | `/api/comments` | admin (moderation feed) |
| DELETE | `/api/comments/:id` | admin |
| POST | `/api/media` | admin (raw image body; returns its `/media/` url) |

## DNS

`red-x.farmwisely.com.ng` needs an A record → `129.151.251.74` at Whogohost
(same place the other two subdomains live). Then:

```sh
ssh fws 'sudo certbot --nginx -d red-x.farmwisely.com.ng'
```
