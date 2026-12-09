-- Proposed migration only; no production application or queue changes are authorized.
CREATE TABLE IF NOT EXISTS coordination_suppression_outbox (
 email TEXT PRIMARY KEY, reason TEXT, revision INTEGER NOT NULL DEFAULT 1,
 acknowledged_revision INTEGER NOT NULL DEFAULT 0
);
CREATE TRIGGER IF NOT EXISTS coordination_suppress_insert AFTER INSERT ON suppress BEGIN
 INSERT INTO coordination_suppression_outbox(email,reason,revision,acknowledged_revision)
 VALUES(NEW.email,NEW.reason,1,0)
 ON CONFLICT(email) DO UPDATE SET reason=excluded.reason, revision=revision+1;
END;
CREATE TRIGGER IF NOT EXISTS coordination_suppress_update AFTER UPDATE ON suppress BEGIN
 INSERT INTO coordination_suppression_outbox(email,reason,revision,acknowledged_revision)
 VALUES(NEW.email,NEW.reason,1,0)
 ON CONFLICT(email) DO UPDATE SET reason=excluded.reason, revision=revision+1;
END;
INSERT OR IGNORE INTO coordination_suppression_outbox(email,reason) SELECT email,reason FROM suppress;
