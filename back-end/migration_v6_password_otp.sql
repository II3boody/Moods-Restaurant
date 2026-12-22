-- MOODS migration v6: OTP code for changing the password
-- Run once in the Neon SQL Editor before deploying the updated back-end.
-- Safe to run more than once.

ALTER TABLE users ADD COLUMN IF NOT EXISTS password_otp_hash VARCHAR(64);
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_otp_expires_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_otp_sent_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_otp_attempts INTEGER NOT NULL DEFAULT 0;
