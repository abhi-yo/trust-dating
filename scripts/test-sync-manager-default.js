// Verify compiled default settings never activate sync.
const { DEFAULT_SYNC_SETTINGS } = require("../build/src/sync/types");

if (DEFAULT_SYNC_SETTINGS.enabled !== false) {
  throw new Error("Sync must default to off");
}
if (DEFAULT_SYNC_SETTINGS.backendUrl || DEFAULT_SYNC_SETTINGS.syncKey) {
  throw new Error("Default settings must not include a backend URL or sync key");
}

const active = Boolean(
  DEFAULT_SYNC_SETTINGS.enabled &&
    DEFAULT_SYNC_SETTINGS.backendUrl &&
    DEFAULT_SYNC_SETTINGS.syncKey
);
if (active) {
  throw new Error("Default settings activated sync");
}

console.log("compiled default sync settings are local-only");
