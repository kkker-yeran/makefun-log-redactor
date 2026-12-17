// Fastest Log Secret Redactor — mask PII and keys in raw logs.
//
// Reads stdin (or a file path given as the first argument) and writes the
// redacted log to stdout. Replacements run in a fixed order — keys, then
// emails, then cards — because a combined single-pass regex is NOT
// equivalent (e.g. "1234 5678 9012 3456@x.com": the email pass must claim
// "3456@x.com" before the card pattern can see four digit groups).
// Three sequential V8 regex passes are both exact and fast.
//
// Bytes outside the matches are preserved exactly: the input is decoded as
// latin1 (one byte <-> one code unit, patterns are ASCII-only) and encoded
// back the same way, so non-UTF-8 bytes survive untouched.
//
// Plain JavaScript syntax only, so Node 22+ runs this .ts file directly.

const KEY_RE = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD_RE = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;
const DIGIT_RE = /\d/; // no /g: .test() must not carry lastIndex state

function redact(text) {
  // Same three passes, same order. Each pass is skipped only when a
  // character it cannot match without is absent ("_" for keys, "@" for
  // emails), so results are identical while clean logs scan faster.
  // Minimum key length is 15 ("sk_" + 12); shorter text skips that pass.
  let out = text;
  if (out.length >= 15 && out.includes("_")) out = out.replace(KEY_RE, "[KEY]");
  if (out.includes("@")) out = out.replace(EMAIL_RE, "[EMAIL]");
  if (DIGIT_RE.test(out)) out = out.replace(CARD_RE, "[CARD]");
  return out;
}

async function main() {
  const fs = await import("node:fs");
  const arg = process.argv[2];
  const data = arg && arg !== "-" ? fs.readFileSync(arg) : fs.readFileSync(0);
  const out = redact(data.toString("latin1"));
  process.stdout.write(Buffer.from(out, "latin1"));
}

// Clean failure (missing file, closed pipe) instead of a stack trace:
// EPIPE just means the downstream consumer stopped reading.
main().catch((err) => {
  if (err && err.code === "EPIPE") return;
  console.error(`error: ${err && err.message ? err.message : err}`);
  process.exitCode = 1;
});
