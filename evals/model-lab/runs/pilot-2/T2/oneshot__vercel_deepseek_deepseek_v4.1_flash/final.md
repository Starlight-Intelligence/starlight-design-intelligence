**Title:** Add a 5-minute in-process cache to `getReport`

**Why:** Every `getReport` call goes straight to `fetchReport`, so repeat reads for the same month hit the reports service again. The diff adds a small TTL cache in front of it.

**What:** `src/report-cache.mjs` gets a module-level `Map` and `TTL_MS = 5 * 60 * 1000`. `getReport` builds a key, returns the stored entry when it is younger than the TTL, and otherwise calls `fetchReport(user.id, month)` and stores `{ value, at: Date.now() }`. A new exported `clearExpired()` deletes entries at or past the TTL.

**One thing to fix before merge:** the key is `` `report:${month}` ``, which leaves out `user.id` even though `fetchReport` is called with it. Two users asking for the same month share a cache entry, so the second one can receive the first one's report. Keying on `` `report:${user.id}:${month}` `` fixes it; the rest of the change works as is.

**Test plan** (not run for this diff):
- Call `getReport` twice with the same user and month, confirm `fetchReport` is called once.
- Call with two different users on the same month, confirm each gets their own report. As written the key makes this fail.
- With a fake clock, advance more than 5 minutes and confirm the next call refetches.
- Confirm `clearExpired()` deletes expired entries and keeps fresh ones.
- Confirm a cache hit returns the same object the fetch produced.