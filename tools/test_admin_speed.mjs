// Admin 1.49: the data layer's one-minute memory (admin/public/remember.js).
// Run: node tools/test_admin_speed.mjs
import { remember, REMEMBER_MS } from '../admin/public/remember.js';

let fails = 0;
const ok = (cond, name) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}`); if (!cond) fails += 1; };

let clock = 1000;
const now = () => clock;
let calls = 0;
let watched = null;
const api = {
  demo: false,
  async feedback() { calls += 1; return [{ id: 'a', n: calls }]; },
  async userOf(uid) { calls += 1; return { uid, n: calls }; },
  async ownerStats() { calls += 1; throw new Error('down'); },
  async feedbackDone() { return true; },
  watchFeedback(cb, onState) { watched = cb; if (onState) onState(true); return () => {}; },
  watchAlerts(cb) { cb([]); return () => {}; },
  onUser(cb) { cb('x'); },
};
const db = remember(api, now);

const a = await db.feedback();
const b = await db.feedback();
ok(calls === 1, 'a second read within a minute is not asked again');
ok(a[0].n === 1 && b[0].n === 1, 'both get the same rows');
b[0].n = 99;
const c = await db.feedback();
ok(c[0].n === 1, 'a page changing its rows does not change the next page\'s');

const [p1, p2] = await Promise.all([db.userOf('u1'), db.userOf('u1')]);
ok(calls === 2 && p1.n === p2.n, 'two pages asking at the same time share one read');
await db.userOf('u2');
ok(calls === 3, 'different arguments are different reads');

clock += REMEMBER_MS + 1;
await db.feedback();
ok(calls === 4, 'after a minute it asks again');

await db.feedbackDone('a', true);
await db.feedback();
ok(calls === 5, 'a write forgets what was remembered');

db.watchFeedback(() => {}, () => {});
db.watchAlerts(() => {});
await db.feedback();
ok(calls === 5, 'status ticks and the bell do not forget');
watched({ id: 'new' });
await db.feedback();
ok(calls === 6, 'a live change forgets what was remembered');

let threw = false;
try { await db.ownerStats(); } catch (e) { threw = true; }
const before = calls;
try { await db.ownerStats(); } catch (e) { /* again */ }
ok(threw && calls === before + 1, 'a failed read is not remembered');

let got = null;
db.onUser((x) => { got = x; });
ok(got === 'x' && db.demo === false, 'sign-in and plain values pass through');

// A read that started before a write must not keep its (older) answer.
let release;
const slow = remember({
  n: 0,
  async feedback() { this.n += 1; const mine = this.n; await new Promise((r) => { release = r; }); return mine; },
  async feedbackDone() { return true; },
}, now);
const first = slow.feedback();
await slow.feedbackDone();
release();
await first;
const second = slow.feedback();
release();
ok(await second === 2, 'an answer that started before a write is not kept');

if (fails) { console.log(`${fails} failed`); process.exit(1); }
console.log('all ok');
