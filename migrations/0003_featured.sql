-- Cars the client picks for the slider at the top of the home page ("Istaknuto").
-- NULL = not picked; otherwise when it was picked, so the slider keeps that order.
-- With nothing picked the slider shows the newest cars instead.

ALTER TABLE cars ADD COLUMN featured_at TEXT;
