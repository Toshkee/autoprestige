-- Cars on their way to Podgorica: listed with a "U dolasku" label.
-- A car is for sale, coming (coming = 1) or sold (sold = 1), never both.

ALTER TABLE cars ADD COLUMN coming INTEGER NOT NULL DEFAULT 0;

-- "U dolasku" used to be one of the photo labels: it is a status now
UPDATE cars SET coming = 1, badge = NULL WHERE badge = 'U dolasku';
