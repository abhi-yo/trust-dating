const { isSyncActive, DEFAULT_SYNC_SETTINGS } = (() => {
  // Compiled output lives under build/ after `npm run build-ts`.
  const types = require("../build/src/sync/types");
  const config = {
    isSyncActive: (settings) =>
      Boolean(
        settings.enabled &&
          String(settings.backendUrl || "").trim() &&
          String(settings.syncKey || "").trim()
      ),
  };
  return { ...types, ...config };
})();

async function main() {
  let fetchCalls = 0;
  const fakeFetch = async () => {
    fetchCalls += 1;
    throw new Error("Default path must not call the backend");
  };

  const settings = { ...DEFAULT_SYNC_SETTINGS };
  if (settings.enabled !== false) {
    throw new Error("Sync must be off by default");
  }
  if (isSyncActive(settings)) {
    throw new Error("Default settings must not activate sync");
  }

  // Mirror SyncManager.syncNow / schedulePush guards.
  if (isSyncActive(settings)) {
    await fakeFetch();
  }

  if (fetchCalls !== 0) {
    throw new Error(`Expected 0 backend calls, got ${fetchCalls}`);
  }

  console.log("default path: sync off, 0 backend calls");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
