// Checks for the rules of Admin → Switches (admin/public/switches.js, Admin 1.39):
//   node tools/test_switches.mjs
// Khalihan Pro is one switch; every other part follows a rule. These are the
// rules themselves — what one press writes, what follows what, what turns on
// by itself — with made-up switch values.
import { copyFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'switches-'));
// A folder of its own with "type": "module", so the two files load as they are.
writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
for (const f of ['switches.js', 'kendra.js']) copyFileSync(join(here, '..', 'admin', 'public', f), join(dir, f));
const sw = await import(pathToFileURL(join(dir, 'switches.js')).href);
const { FEATURE_INFO, ALWAYS, TRIAL, AI_KIDS, COSTLY, PRO_FOLLOW, SELL_FOLLOW, PLAY_LIVE,
  proState, proWrites, loginNeeded, loginFollows, autoWrites, trialState, applyAutoRules } = sw;

let bad = 0;
const check = (name, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `: ${JSON.stringify(got)} != ${JSON.stringify(want)}`}`);
  if (!ok) bad++;
};
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));

// ── every switch the app reads sits in exactly one place ──
const own = ['pro_sale', 'ai', 'sell_menu', 'kendra', 'sell', 'weather_google'];
const placed = [...own, ...AI_KIDS, ...PRO_FOLLOW, ...ALWAYS, ...TRIAL, ...SELL_FOLLOW, 'login', 'weather_om_backup'];
check('each switch is placed once', placed.length, new Set(placed).size);
check('no switch is left out', Object.keys(FEATURE_INFO).filter((k) => !placed.includes(k)), []);
check('no made-up switch', placed.filter((k) => !FEATURE_INFO[k]), []);
check('60 run by themselves', Object.keys(FEATURE_INFO).length - own.length, 60);
check('28 parts of Khalihan AI', AI_KIDS.length, 28);
check('the four paid parts are parts of Khalihan AI', COSTLY.every((k) => AI_KIDS.includes(k)), true);
// Never written by the Pro switch: Aadhaar on government sites, and keeping
// farmers' questions (off until the privacy page says so).
check('Pro never turns on Aadhaar filling or recording', ['ai_gov_aadhaar', 'ai_record', 'ai_unlock'].filter((k) => AI_KIDS.includes(k) || FEATURE_INFO[k]), []);

// ── Khalihan Pro: the state ──
check('off', proState({}, {}), 'off');
check('on', proState({ ai: true, pro_sale: true }, {}), 'on');
check('only AI is partly on', proState({ ai: true }, {}), 'part');
check('only the sale is partly on', proState({ pro_sale: true }, {}), 'part');
check('sale paused by the owner', proState({ ai: true, pro_sale: false }, { sale_paused: true }), 'paused');
check('a stale pause flag does not make it on', proState({ ai: false, pro_sale: false }, { sale_paused: true }), 'off');

// ── one press on ──
const on = proWrites(true, {}, {});
check('on writes the sale and Khalihan AI', [on.pro_sale, on.ai], [true, true]);
check('on writes smart alerts and login', [on.smart_alerts, on.login], [true, true]);
check('on writes every part that was off', AI_KIDS.filter((k) => !FEATURE_INFO[k].def).every((k) => on[k] === true), true);
check('on leaves alone what is already on', AI_KIDS.filter((k) => FEATURE_INFO[k].def).some((k) => k in on), false);
check('on writes nothing else', Object.keys(on).filter((k) => !['pro_sale', 'ai', 'login', ...PRO_FOLLOW, ...AI_KIDS].includes(k)), []);
const kept = proWrites(true, {}, { stopped: ['ai_deep', 'ai_gov', 'login'] });
check('a stopped part stays off', ['ai_deep' in kept, 'ai_gov' in kept, 'login' in kept], [false, false, false]);
check('…and the rest still turns on', [kept.ai_open, kept.ai_ask], [true, true]);
check('on twice writes nothing', proWrites(true, { ...on }, {}), {});

// ── one press off ──
const live = { ...on };
check('off writes the sale, AI and smart alerts', sorted(proWrites(false, live, {})), { ai: false, login: false, pro_sale: false, smart_alerts: false });
check('off keeps login while the Kendra needs it', sorted(proWrites(false, { ...live, kendra: true }, {})), { ai: false, pro_sale: false, smart_alerts: false });
check('off keeps login while Sell to Khalihan needs it', 'login' in proWrites(false, { ...live, sell: true }, {}), false);
check('off from a paused sale', sorted(proWrites(false, { ...live, pro_sale: false }, { sale_paused: true })), { ai: false, login: false, smart_alerts: false });
check('off leaves the parts as they are', AI_KIDS.some((k) => k in proWrites(false, live, {})), false);

// ── login follows Pro, the Kendra and Sell to Khalihan ──
check('nothing needs login', loginNeeded({}, {}), false);
check('Pro needs login', loginNeeded({ ai: true, pro_sale: true }, {}), true);
check('a paused sale still needs login', loginNeeded({ ai: true }, { sale_paused: true }), true);
check('Kendra on turns login on', loginFollows({}, {}, { kendra: true }), { login: true });
check('Kendra off turns login off', loginFollows({ kendra: true, login: true }, {}, { kendra: false }), { login: false });
check('Kendra off keeps login for Sell', loginFollows({ kendra: true, sell: true, login: true }, {}, { kendra: false }), {});
check('Kendra off keeps login for Pro', loginFollows({ kendra: true, ai: true, pro_sale: true, login: true }, {}, { kendra: false }), {});
check('a stopped login is not turned on', loginFollows({}, { stopped: ['login'] }, { sell: true }), {});
check('login already on: nothing to write', loginFollows({ login: true }, {}, { sell: true }), {});

// ── new features turn on by themselves ──
check('1.0.7 is live, 1.0.9 is not', [trialState('voice_search', '2026-12-02').kind, trialState('crop_photos', '2026-12-02').kind], ['over', 'wait']);
check('1.0.8: day 13 of 14 on 2 Dec', trialState('share_link', '2026-12-02'), { kind: 'trial', day: 13 });
// The first time this Admin runs: what is live stays exactly as it is.
const first = autoWrites({ voice_search: false }, {}, '2026-12-02');
check('first run changes nothing', first.map, {});
check('first run remembers what is live', [first.first, first.mark], [true, { voice_search: 'kept', share_link: 'kept' }]);
// Later, app 1.0.9 goes live on Play.
PLAY_LIVE['1.0.9'] = '2026-12-05';
const seen = { auto: { since: '2026-12-02', voice_search: 'kept', share_link: 'kept' } };
check('before the day: nothing', autoWrites({}, seen, '2026-12-04').map, {});
const day = autoWrites({}, seen, '2026-12-05');
check('on the day: photos and the price colour turn on', day.map, { crop_photos: true, price_border: true });
check('the short link waits for its tick', ['share_short' in day.map, 'share_short' in day.mark], [false, false]);
const ticked = autoWrites({ crop_photos: true, price_border: true }, { ...seen, auto: { ...seen.auto, ...day.mark }, checks: { shortlink: true } }, '2026-12-06');
check('ticked: the short link turns on', [ticked.map, ticked.mark], [{ share_short: true }, { share_short: '2026-12-06' }]);
check('a stopped feature is not turned on', autoWrites({}, { ...seen, stopped: ['crop_photos'] }, '2026-12-05').map, { price_border: true });
const again = { auto: { ...seen.auto, ...day.mark } };
check('handled once, never again (the owner may have turned it off)', autoWrites({ crop_photos: false }, again, '2026-12-09').map, {});
check('what was off before this Admin is not touched', 'voice_search' in autoWrites({ voice_search: false }, seen, '2026-12-05').map, false);

// ── the runner writes once and remembers ──
const calls = [];
const db = { setFeatures: async (map, action) => calls.push(['features', map, action]), saveSwitchPrefs: async (part) => calls.push(['prefs', part]) };
const did = await applyAutoRules(db, {}, seen, '2026-12-05');
check('runner turns them on as "auto"', calls[0], ['features', { crop_photos: true, price_border: true }, 'auto']);
check('runner remembers', calls[1][1].auto, { since: '2026-12-02', voice_search: 'kept', share_link: 'kept', crop_photos: '2026-12-05', price_border: '2026-12-05' });
check('runner says what it did', did.keys, ['crop_photos', 'price_border']);
calls.length = 0;
check('nothing to do: no write', [await applyAutoRules(db, {}, again, '2026-12-09'), calls.length], [null, 0]);
calls.length = 0;
await applyAutoRules(db, {}, {}, '2026-12-02');
check('first run: only remembers', [calls.length, calls[0][0], calls[0][1].auto.since], [1, 'prefs', '2026-12-02']);

console.log(bad ? `\n${bad} FAILED` : '\nAll good.');
process.exit(bad ? 1 : 0);
