-- MOODS migration v5: delivery fee + admin-editable site settings
-- Run once in the Neon SQL Editor before deploying the updated back-end.
-- Safe to run more than once.

ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS site_settings (
    key VARCHAR(60) PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Default: free delivery until the admin sets a fee in the dashboard.
INSERT INTO site_settings (key, value)
VALUES ('delivery_fee', '0')
ON CONFLICT (key) DO NOTHING;
