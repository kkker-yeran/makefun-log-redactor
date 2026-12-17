# Fastest Log Secret Redactor: Mask PII and Keys

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/kkker-yeran/makefun-log-redactor/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/kkker-yeran/makefun-log-redactor/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Masks secrets and PII in raw logs before they leave the box: API keys
(`sk_` / `pk_` / `mfk_` tokens) become `[KEY]`, email addresses become
`[EMAIL]`, and 16-digit card numbers become `[CARD]`. Every other byte —
including non-UTF-8 bytes — passes through unchanged.

Replacements run in that fixed order (keys, emails, cards) as three
sequential regex passes: a single combined regex is not equivalent,
because an earlier pass can claim text a later pattern would otherwise
match. Three V8 passes are both exact and fast.

## Usage

```bash
node main.ts < app.log          # read from stdin
node main.ts app.log            # or pass a log file path
```

Requires Node 22+ (runs the `.ts` entry directly; no build step, no
dependencies).

Example:

```text
$ echo 'user=alice@example.com token=sk_1234567890abcd card=4532-1111-2222-3333 ok=200' | node main.ts
user=[EMAIL] token=[KEY] card=[CARD] ok=200
```
