#!/usr/bin/env bash
# Run once interactively as deploy on Contabo; never as a GitHub Actions job.
set -euo pipefail
[[ "$(id -un)" == deploy ]] || { echo 'Run as deploy over your usual SSH connection'; exit 1; }
readonly ae=/opt/apps/AE-dashboard
readonly keys="$HOME/.ssh/authorized_keys"
[[ -f "$keys" ]] || { echo 'Existing CI key not found'; exit 1; }
sudo test -x /usr/local/sbin/deploy-accom-listing || { echo 'Existing listing deploy wrapper not installed'; exit 1; }
python3 - "$keys" <<'PY'
import sys
from pathlib import Path
lines=Path(sys.argv[1]).read_text().splitlines()
matches=[l for l in lines if l.startswith('restrict,command="sudo -n /usr/local/sbin/deploy-accom-listing" ') and l.endswith(' accom-github-actions')]
if len(matches)!=1:
    raise SystemExit('STOP: existing restricted deployment key not found uniquely; no edits made.')
PY
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
git -C "$ae" fetch origin main
git -C "$ae" show origin/main:ops/contabo/deploy-dashboard-code.sh > "$work/dashboard"
bash -n "$work/dashboard"
cat > "$work/dispatch" <<'SH'
#!/bin/sh
case "${SSH_ORIGINAL_COMMAND:-}" in
  deploy-accom) exec sudo -n /usr/local/sbin/deploy-accom-listing ;;
  deploy-accom-dashboard) exec sudo -n /usr/local/sbin/deploy-accom-dashboard ;;
  *) echo 'Unsupported deployment command' >&2; exit 2 ;;
esac
SH
sh -n "$work/dispatch"
printf '%s\n' 'deploy ALL=(root) NOPASSWD: /usr/local/sbin/deploy-accom-dashboard ""' > "$work/sudoers"
sudo visudo -cf "$work/sudoers"
sudo install -o root -g root -m 0755 "$work/dashboard" /usr/local/sbin/deploy-accom-dashboard
sudo install -o root -g root -m 0755 "$work/dispatch" /usr/local/bin/accom-ci-dispatch
sudo install -o root -g root -m 0440 "$work/sudoers" /etc/sudoers.d/accom-dashboard-deploy
sudo visudo -c
cp -p "$keys" "$keys.backup-$(date +%Y%m%d-%H%M%S)"
python3 - "$keys" <<'PY'
import os,sys,tempfile
from pathlib import Path
p=Path(sys.argv[1])
s=p.read_text()
old='restrict,command="sudo -n /usr/local/sbin/deploy-accom-listing" '
lines=s.splitlines(keepends=True)
matches=[i for i,l in enumerate(lines) if l.startswith(old) and l.rstrip().endswith(' accom-github-actions')]
if len(matches)!=1:raise SystemExit('STOP: CI key changed during setup')
i=matches[0]
lines[i]=lines[i].replace(old,'restrict,command="/usr/local/bin/accom-ci-dispatch" ',1)
fd,name=tempfile.mkstemp(dir=p.parent)
with os.fdopen(fd,'w') as f:f.writelines(lines)
os.chmod(name,0o600)
os.replace(name,p)
PY
echo 'SUCCESS: existing CI key now permits only the two named Accom deploy commands.'
echo 'Run the dashboard workflow from GitHub Actions after the dashboard PR is merged.'
