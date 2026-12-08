// Khalihan Admin — the data layer's one-minute memory (Admin 1.49).
// ── speed (Admin 1.49, 8 Dec 2026 — owner: "एडमिन पैनल बहुत स्लो हो चुका है") ──
// Every page used to ask the server again for everything, so each tab click
// waited 1–3 s. Reads are now remembered for a minute: going back to a page
// you saw draws it at once. Anything the panel writes, and every live change
// (a new farmer message, request, Kendra order or alert), forgets them all,
// so nothing shown is older than what the team just did.
const READS = new Set([
  'sellRequests', 'allDealMoney', 'allOfferMoney', 'offers', 'appConfig', 'aiForms', 'waitingCounts', 'switchPrefs',
  'liveStatus', 'serverStatus', 'liveDistricts', 'feedback', 'feedbackCounts', 'aiTalks', 'aiFlags', 'userOf',
  'usersCount', 'users', 'userByPhone', 'freeWeeks', 'planUse', 'requestsOf', 'deletions', 'ownerStats', 'plusGifts',
  'plusMembers', 'staff', 'kendraInfo', 'kendraCard', 'kendraProducts', 'kendraCosts', 'kendraOrders',
  'kendraComplaints', 'processors', 'procQuotes', 'procPayments', 'compliance', 'planState', 'budget', 'aiTests',
  'aiTest', 'farmerReplies', 'myDevices', 'alertPrefs', 'schemeDates', 'audit',
]);
const FORGET_ON = new Set(['watchRequests', 'watchKendraOrders', 'watchFeedback']);
// Not reads, not writes: sign-in, push support, and the paged suggestion list
// (its cursor is a live object).
const PASS = new Set(['onUser', 'login', 'pushSupported', 'feedbackPage']);
export const REMEMBER_MS = 60000;

/** A copy one level deep, so a page that sorts or tags rows can't change
 *  what the next page is given. */
function copy(v) {
  if (Array.isArray(v)) return v.map((x) => (x && typeof x === 'object' && !(x instanceof Date) && !Array.isArray(x) ? { ...x } : x));
  if (v && typeof v === 'object' && !(v instanceof Date)) return { ...v };
  return v;
}

/** Wraps the data layer: reads remembered for [REMEMBER_MS], forgotten on
 *  any write or live change. Tested by tools/test_admin_speed.mjs. */
export function remember(api, now = () => Date.now()) {
  const kept = new Map(); // key → { at, value } or { at, wait: promise }
  let gen = 0;
  const forget = () => { gen += 1; kept.clear(); };
  const out = { forget };
  for (const [name, fn] of Object.entries(api)) {
    if (typeof fn !== 'function' || PASS.has(name)) { out[name] = fn; continue; }
    if (READS.has(name)) {
      out[name] = (...args) => {
        let key;
        try { key = name + JSON.stringify(args); } catch (e) { return fn.apply(api, args); }
        const hit = kept.get(key);
        if (hit && now() - hit.at < REMEMBER_MS) return hit.wait ? hit.wait.then(copy) : Promise.resolve(copy(hit.value));
        const mine = gen;
        const wait = Promise.resolve(fn.apply(api, args));
        kept.set(key, { at: now(), wait });
        return wait.then((value) => {
          if (gen === mine) kept.set(key, { at: now(), value });
          return copy(value);
        }, (e) => {
          if (kept.get(key) && kept.get(key).wait === wait) kept.delete(key);
          throw e;
        });
      };
    } else if (name.startsWith('watch')) {
      // Live listeners: a new farmer message, request or Kendra order (their
      // first callback, which skips what was already there) forgets the
      // remembered reads. Status ticks and the bell's alerts don't.
      out[name] = FORGET_ON.has(name)
        ? (first, ...rest) => fn.apply(api, [typeof first === 'function' ? (...x) => { forget(); return first(...x); } : first, ...rest])
        : (...args) => fn.apply(api, args);
    } else {
      // Everything else writes (or signs out): forget before and after.
      out[name] = (...args) => {
        forget();
        const r = fn.apply(api, args);
        return r && typeof r.then === 'function' ? r.finally(forget) : r;
      };
    }
  }
  return out;
}
