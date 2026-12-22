-- MOODS v4: أماكن توصيل محفوظة + إحداثيات اللوكيشن في الطلب
-- شغّله على Neon (SQL Editor) مرة واحدة. آمن لو اتشغّل أكتر من مرة (IF NOT EXISTS).
-- لو شغال SQLite محليًا: python -m app.seed هيعمل الجدول الجديد لوحده،
-- بس أعمدة الإحداثيات في جدول orders موجود أصلًا محتاجة الـ ALTER اللي تحت
-- (SQLite بيدعم ADD COLUMN من غير IF NOT EXISTS، شيلها لو ظهر خطأ).

CREATE TABLE IF NOT EXISTS user_addresses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label VARCHAR(60),
    address TEXT NOT NULL,
    phone VARCHAR(30) NOT NULL,
    notes TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_user_addresses_user_id ON user_addresses(user_id);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_latitude DOUBLE PRECISION;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_longitude DOUBLE PRECISION;
