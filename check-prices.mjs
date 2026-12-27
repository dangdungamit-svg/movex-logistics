// The website (extra.mjs) and the payment function must have the same prices.
import { readFileSync } from 'node:fs';
import { BANDS, FIXED, EXTRA, BRING, VAT, RATE } from './extra.mjs';
const src = readFileSync('supabase/functions/submit-clean-request/index.ts', 'utf8').split('/* prices:start */')[1].split('/* prices:end */')[0].replace(/: Record<[^=]*=/g, ' =');
const s = new Function(`${src}; return { BANDS, FIXED, EXTRA, BRING, VAT: VAT_PERMILLE / 1000, RATE };`)();
for (const [k, v] of Object.entries({ BANDS, FIXED, EXTRA, BRING, VAT, RATE })) if (JSON.stringify(v) !== JSON.stringify(s[k])) { console.error('Different prices:', k); process.exit(1); }
console.log('prices match');
