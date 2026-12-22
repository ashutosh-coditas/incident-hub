/** Lightweight heuristics to warn before secrets are pasted into the (permanent) timeline. */
const PATTERNS: { label: string; regex: RegExp }[] = [
  { label: "a private key", regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { label: "an AWS access key", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { label: "a bearer token", regex: /\bbearer\s+[a-z0-9._~+/=-]{20,}/i },
  {
    label: "a password or secret value",
    regex: /\b(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*\S{6,}/i,
  },
  { label: "a connection string with credentials", regex: /\b[a-z]+:\/\/[^\s:/]+:[^\s@]+@/i },
];

/** Returns human labels of suspected secrets found in `text` (empty when none). */
export function detectSecrets(text: string): string[] {
  return PATTERNS.filter((pattern) => pattern.regex.test(text)).map((pattern) => pattern.label);
}
