CREATE EXTENSION IF NOT EXISTS btree_gist;


CREATE TYPE user_role AS ENUM ('customer', 'admin');
CREATE TYPE booking_status AS ENUM ('confirmed', 'cancelled');


CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;



CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name     VARCHAR(100) NOT NULL,
  email         TEXT NOT NULL,
  phone_number  VARCHAR(13) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          user_role NOT NULL DEFAULT 'customer',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_phone_india CHECK (phone_number ~ '^\+91[6-9]\d{9}$')
);


CREATE UNIQUE INDEX users_email_lower_unique ON users (LOWER(email));

CREATE TRIGGER users_set_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();



CREATE TABLE services (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             VARCHAR(100) NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  duration_minutes INTEGER NOT NULL,
  price            DECIMAL(10,2) NOT NULL,    
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_duration CHECK (duration_minutes BETWEEN 5 AND 480),
  CONSTRAINT chk_price CHECK (price >= 0)
);

CREATE TRIGGER services_set_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();



CREATE TABLE working_hours (
  weekday    SMALLINT PRIMARY KEY,
  start_time TIME NOT NULL,
  end_time   TIME NOT NULL,

  CONSTRAINT chk_weekday CHECK (weekday BETWEEN 1 AND 7),
  CONSTRAINT chk_hours_order CHECK (end_time > start_time)
);



CREATE TABLE bookings (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id),
  service_id UUID NOT NULL REFERENCES services(id),
  starts_at  TIMESTAMPTZ NOT NULL,
  ends_at    TIMESTAMPTZ NOT NULL,
  status     booking_status NOT NULL DEFAULT 'confirmed',
  notes      TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_booking_order CHECK (ends_at > starts_at),

  
  CONSTRAINT no_overlapping_bookings
    EXCLUDE USING gist (tstzrange(starts_at, ends_at) WITH &&)
    WHERE (status = 'confirmed')
);


CREATE INDEX bookings_user_id_idx ON bookings (user_id);
CREATE INDEX bookings_starts_at_idx ON bookings (starts_at);

CREATE TRIGGER bookings_set_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();