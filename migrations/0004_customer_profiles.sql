CREATE TABLE IF NOT EXISTS customer_profiles (
  customer_email TEXT PRIMARY KEY COLLATE NOCASE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  billing_address TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_customer_profiles_name ON customer_profiles(customer_name);
