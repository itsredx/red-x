-- Schema for the red-x portfolio data, in the local PostgreSQL cluster on the
-- fws box (database `redx`, role `redx`). Applied once at setup; kept here as
-- the source of truth. One like per browser: the unique index on
-- (post_id, visitor_id) keeps the count honest without accounts.

CREATE TABLE posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL,
  body text NOT NULL
);

CREATE TABLE projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL,
  short text,
  discipline text,
  year text,
  description text,
  tech text[] DEFAULT '{}',
  link text,
  image_url text,
  featured boolean NOT NULL DEFAULT false
);

CREATE TABLE post_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  visitor_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id, visitor_id)
);

CREATE TABLE post_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  name text,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Readers: a visit counter and an optional name per browser. The id is the
-- same localStorage uuid the likes use; no IP, no user-agent, no cookies —
-- the only identity is what the reader volunteers.
CREATE TABLE IF NOT EXISTS visitors (
  id text PRIMARY KEY,
  name text,
  first_seen timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now(),
  visit_count integer NOT NULL DEFAULT 1
);

-- One row per pageview, so the admin can see which pages actually get read.
CREATE TABLE IF NOT EXISTS visits (
  id bigserial PRIMARY KEY,
  visitor_id text NOT NULL,
  path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS visits_visitor_idx ON visits (visitor_id);
CREATE INDEX IF NOT EXISTS visits_created_idx ON visits (created_at);
