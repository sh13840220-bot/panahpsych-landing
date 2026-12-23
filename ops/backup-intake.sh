#!/usr/bin/env bash
set -euo pipefail
umask 077
: "${PGSERVICE:?Set a private libpq service with TLS verification}"
: "${AGE_RECIPIENT:?Set the owner's age public recipient}"
: "${BACKUP_DIR:?Set a private off-site mounted directory}"
[[ "$BACKUP_DIR" = /* && -d "$BACKUP_DIR" && "$AGE_RECIPIENT" == age1* ]]
export PGSSLMODE=verify-full
dest="$BACKUP_DIR/panah-$(date -u +%Y%m%dT%H%M%SZ).dump.age"
tmp=$(mktemp "$BACKUP_DIR/.intake.XXXXXXXX")
trap 'rm -f -- "$tmp"' EXIT
pg_dump --no-password --format=custom --no-owner --no-acl --schema=contract_private --schema=public --strict-names | age -r "$AGE_RECIPIENT" > "$tmp"
test -s "$tmp"
ln "$tmp" "$dest"
sha256sum "$dest" > "$dest.sha256"
