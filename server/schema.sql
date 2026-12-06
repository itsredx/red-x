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
