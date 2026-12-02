// The Admin site's Content-Security-Policy (firebase.json) lets an inline
// <script> run only by its sha256. Changing a word inside one changes the
// hash and the page stops working without a sound (seen 2 Dec 2026: the
// gift page after "Plus" became "Pro"). This check fails the deploy first.
//
//   node tools/test_csp.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const cfg = JSON.parse(readFileSync(join(root, 'firebase.json'), 'utf8'));
const hosts = Array.isArray(cfg.hosting) ? cfg.hosting : [cfg.hosting];
let bad = 0;
for (const h of hosts) {
  const csp = (h.headers || []).flatMap((x) => x.headers).find((y) => y.key === 'Content-Security-Policy');
  if (!csp) continue;
  const dir = join(root, h.public);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.html'))) {
    const html = readFileSync(join(dir, f), 'utf8');
    for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      const hash = `'sha256-${createHash('sha256').update(m[1], 'utf8').digest('base64')}'`;
      if (csp.value.includes(hash)) {
        console.log(`ok   ${f}: inline script allowed`);
      } else {
        bad++;
        console.log(`FAIL ${f}: inline script not in the CSP — put ${hash} in firebase.json script-src`);
      }
    }
  }
}
if (bad) process.exit(1);
console.log('CSP checks passed');
