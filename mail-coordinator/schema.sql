-- Prototype, not yet deployed. No real contacts or mailboxes.
PRAGMA foreign_keys = ON;
CREATE TABLE coordination_control (
  id INTEGER PRIMARY KEY CHECK(id=1),
  enabled INTEGER NOT NULL DEFAULT 0 CHECK(enabled IN (0,1)),
  bootstrap_complete INTEGER NOT NULL DEFAULT 0 CHECK(bootstrap_complete IN (0,1))
);
INSERT INTO coordination_control(id,enabled,bootstrap_complete) VALUES (1,0,0);
CREATE TABLE participants (
  venture TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0,1)),
  coverage_valid_until TEXT NOT NULL
);
CREATE TABLE mailbox_limits (
  mailbox_hash TEXT PRIMARY KEY CHECK(length(mailbox_hash)=64),
  cold_daily INTEGER NOT NULL CHECK(cold_daily>=0),
  transactional_daily INTEGER NOT NULL CHECK(transactional_daily>=0),
  hourly INTEGER NOT NULL CHECK(hourly>=0),
  baseline_ready INTEGER NOT NULL DEFAULT 0 CHECK(baseline_ready IN (0,1)),
  verified_until TEXT NOT NULL
);
CREATE TABLE suppressions (
  target_hash TEXT PRIMARY KEY CHECK(length(target_hash)=64),
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE reservations (
  request_id TEXT PRIMARY KEY,
  venture TEXT NOT NULL REFERENCES participants(venture),
  mailbox_hash TEXT NOT NULL REFERENCES mailbox_limits(mailbox_hash),
  recipient_hash TEXT NOT NULL CHECK(length(recipient_hash)=64),
  domain_hash TEXT NOT NULL CHECK(length(domain_hash)=64),
  mail_class TEXT NOT NULL CHECK(mail_class IN ('cold','transactional')),
  state TEXT NOT NULL DEFAULT 'reserved' CHECK(state IN ('reserved','consumed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  consumed_at TEXT
);
CREATE INDEX reservation_mailbox_time ON reservations(mailbox_hash,created_at);
