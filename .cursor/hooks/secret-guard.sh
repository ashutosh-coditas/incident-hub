#!/bin/bash
# Secret guard: blocks `git add -f` and git commit/push when staged changes
# contain env/key files or obvious secrets. Silent (allow) for everything else.
input=$(cat)
cmd=$(echo "$input" | jq -r '.command // empty')

allow() { echo '{ "permission": "allow" }'; exit 0; }
deny() {
  jq -n --arg m "$1" '{permission: "deny", user_message: $m, agent_message: $m}'
  exit 0
}

# Only inspect git add / commit / push commands.
echo "$cmd" | grep -Eq '(^|[;&|( ])git +(add|commit|push)( |$)' || allow

# Force-adding bypasses .gitignore.
# `git` must start a command (line start or after ; & | or "("), so prose in a
# commit message is not matched. Only look inside the same simple command (stop
# at ; & |), and accept combined short flags such as -fA.
if echo "$cmd" | grep -Eq '(^|[;&|(]) *git +add( +[^;&|]*)? +(--force|-[A-Za-z]*f[A-Za-z]*)( |$|[;&|])'; then
  deny "Blocked: 'git add --force' bypasses .gitignore and could stage secrets."
fi

# Check what is currently staged (ignore errors if not a git repo yet).
staged_files=$(git diff --cached --name-only 2>/dev/null)
[ -z "$staged_files" ] && allow

if echo "$staged_files" | grep -Eq '(^|/)\.env($|\.(local|development|production|test)$)|\.pem$|\.p12$|(^|/)id_rsa'; then
  deny "Blocked: staged files include an env/key file. Unstage it (git restore --staged <file>) and keep it out of git."
fi

added_lines=$(git diff --cached -U0 2>/dev/null | grep -E '^\+[^+]')
if echo "$added_lines" | grep -Eq 'AKIA[0-9A-Z]{16}|(^|[^A-Za-z0-9])sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----'; then
  deny "Blocked: staged changes look like they contain a secret or API key. Remove it and use an environment variable."
fi

allow
