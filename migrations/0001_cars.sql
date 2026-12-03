-- Cars (for sale and sold), their photos, and failed admin logins.

CREATE TABLE cars (
  slug         TEXT PRIMARY KEY,           -- used in the URL: /vozila/<slug>
  make         TEXT NOT NULL,
  model        TEXT NOT NULL,
  year         INTEGER NOT NULL,
  km           INTEGER,                    -- NULL = not stated
  hp           INTEGER NOT NULL,
  engine       TEXT NOT NULL,
  fuel         TEXT NOT NULL,              -- Dizel | Benzin | Hibrid | Električni
  transmission TEXT,                       -- Automatik | Manuelni | NULL = not stated
  body         TEXT NOT NULL,              -- Hečbek | Limuzina | Karavan | Kupe | SUV | Kombi
  drive        TEXT,                       -- Prednji | Zadnji | 4x4 | NULL
  color        TEXT,
  price        INTEGER,                    -- EUR; NULL = "Cijena na upit"
  sold         INTEGER NOT NULL DEFAULT 0, -- 1 = shown in the "Prodato" archive
  badge        TEXT,                       -- Novo | Polovno | Performance | U dolasku | NULL
  description  TEXT,
  listed       TEXT NOT NULL,              -- when it was added: newest first on the site
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE photos (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  car_slug TEXT NOT NULL REFERENCES cars(slug) ON DELETE CASCADE ON UPDATE CASCADE,
  key      TEXT NOT NULL UNIQUE,  -- cars/<slug>/NN.webp (first 18 cars, in public/) or photos/<id>.webp (R2)
  position INTEGER NOT NULL,      -- 0 = cover
  w        INTEGER NOT NULL,
  h        INTEGER NOT NULL,
  blur     TEXT                   -- tiny preview shown while the photo loads
);

CREATE INDEX photos_by_car ON photos (car_slug, position);

-- Wrong passwords: a few tries per visitor (IP) per 5 minutes
CREATE TABLE login_attempts (
  ip TEXT NOT NULL,
  at INTEGER NOT NULL -- milliseconds since 1970
);

CREATE INDEX login_attempts_by_ip ON login_attempts (ip, at);
