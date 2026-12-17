# Fastest Log Secret Redactor: Mask PII & Keys

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/muskabc/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/muskabc/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Reads the single log file in `/input`, masks API keys, email addresses and
card numbers, and writes the sanitized log to `/output` with the same base
name and a `.out` extension. Every other byte is left exactly as it was.

## Approach

The three passes run in the brief's order, each on the output of the
previous one, so a replacement written by an earlier pass is visible to
the later passes (a key inside an email is masked first and breaks the
email; a card glued to an email becomes visible once the email is
`[EMAIL]`):

1. `/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g` → `[KEY]`
2. `/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g` → `[EMAIL]`
3. `/\b(?:\d{4}[- ]?){3}\d{4}\b/g` → `[CARD]`

For speed the file is handled as a latin1 string (one char per byte)
instead of decoded UTF-8. That is safe here: every character the patterns
name is ASCII, and every byte of a multi-byte UTF-8 character is ≥ 0x80 —
never part of a match and never a JavaScript word character — so matches
(and `\b` behaviour next to non-ASCII text) are identical, non-ASCII
bytes pass through untouched, and the UTF-8 decode/encode round trip is
skipped entirely. A `package.json` with `"type": "module"` also saves
Node's module-type detection/reparse at startup.

Verified byte-exact against all four public examples (brief, edges,
blank lines, and the ~1.8 MB practice log), plus edge cases from the
brief's readings and randomized fuzzing against the UTF-8 reference
formula.

## Run

Requires Node.js 22 (standard library only, no network):

```sh
node main.ts
```

Input/output directories default to `/input` and `/output` and can be
overridden with `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR`.

## License

MIT — see [LICENSE](LICENSE).
