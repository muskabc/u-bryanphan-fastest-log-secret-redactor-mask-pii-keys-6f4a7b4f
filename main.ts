import { readFileSync, writeFileSync, readdirSync, mkdirSync, chmodSync } from 'node:fs';

// Fastest log secret redactor.
//
// The three patterns name only ASCII characters, and every byte of a
// multi-byte UTF-8 character is >= 0x80, i.e. never part of a match and
// never a JavaScript word character. So the whole file can be handled as
// a latin1 string (one char per byte): matches are identical to working
// on the decoded UTF-8 text, non-ASCII bytes pass through untouched, and
// we skip the UTF-8 decode/encode round trip entirely.
//
// The passes run in the brief's order, each on the output of the previous
// one, so replacements written by an earlier pass are visible to later
// passes exactly as specified.

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const name = readdirSync(inputDir)[0];
const text = readFileSync(inputDir + '/' + name, 'latin1');

const out = text
  .replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
  .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
const outPath = outputDir + '/' + outName;
try {
  writeFileSync(outPath, out, 'latin1');
} catch {
  // Output directory normally exists; only pay for mkdir when it does not.
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outPath, out, 'latin1');
}
try { chmodSync(outPath, 0o644); } catch { /* best effort */ }
