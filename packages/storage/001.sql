PRAGMA foreign_keys = ON;
CREATE TABLE scopes (
  scope TEXT PRIMARY KEY, profile TEXT NOT NULL, project TEXT NOT NULL,
  UNIQUE(profile, project)
);
CREATE TABLE settings (
  owner TEXT PRIMARY KEY, config_json TEXT NOT NULL, rev INTEGER NOT NULL
);
CREATE TABLE predictions (
  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,
  id TEXT NOT NULL, session TEXT NOT NULL, source_turn TEXT NOT NULL,
  ts INTEGER NOT NULL, scenario_json TEXT NOT NULL, version TEXT NOT NULL,
  state TEXT NOT NULL, PRIMARY KEY(scope,id), UNIQUE(scope,session,source_turn)
);
CREATE TABLE candidates (
  scope TEXT NOT NULL, prediction TEXT NOT NULL, revision INTEGER NOT NULL,
  cid TEXT NOT NULL, slots_json TEXT NOT NULL, features_json TEXT NOT NULL,
  rank INTEGER NOT NULL, score REAL NOT NULL, shown_at INTEGER,
  PRIMARY KEY(scope,prediction,revision,cid),
  FOREIGN KEY(scope,prediction) REFERENCES predictions(scope,id) ON DELETE CASCADE
);
CREATE TABLE feedback (
  scope TEXT NOT NULL, event TEXT NOT NULL, prediction TEXT NOT NULL,
  revision INTEGER NOT NULL, ts INTEGER NOT NULL, kind TEXT NOT NULL,
  payload_json TEXT NOT NULL, PRIMARY KEY(scope,event),
  FOREIGN KEY(scope,prediction) REFERENCES predictions(scope,id) ON DELETE CASCADE
);
CREATE TABLE settlements (
  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,
  message TEXT NOT NULL, prediction TEXT, ts INTEGER NOT NULL,
  labels_json TEXT NOT NULL, PRIMARY KEY(scope,message), UNIQUE(scope,prediction),
  FOREIGN KEY(scope,prediction) REFERENCES predictions(scope,id) ON DELETE CASCADE
);
CREATE TABLE stats (
  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,
  bucket TEXT NOT NULL, slot TEXT NOT NULL, value_id TEXT NOT NULL,
  pos REAL NOT NULL, neg REAL NOT NULL, updated INTEGER NOT NULL,
  PRIMARY KEY(scope,bucket,slot,value_id)
);
CREATE TABLE weights (
  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,
  dimension TEXT NOT NULL, version TEXT NOT NULL, vector_json TEXT NOT NULL,
  updated INTEGER NOT NULL, PRIMARY KEY(scope,dimension,version)
);
CREATE INDEX prediction_history ON predictions(scope,session,ts);
CREATE INDEX training_history ON settlements(scope,ts);
PRAGMA user_version = 1;