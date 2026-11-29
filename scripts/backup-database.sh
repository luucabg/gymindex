#!/usr/bin/env bash
set -euo pipefail
umask 077

if [[ $# != 3 || ! "$2" =~ ^[A-F0-9]{40}$ || "$3" != *.pgdump.gpg ]]; then
  echo "Usage: bash scripts/backup-database.sh <gpg-home> <recipient-fingerprint> <archive.pgdump.gpg>" >&2
  exit 2
fi

keyring="$1"
recipient="$2"
destination="$3"
: "${PGHOST:?Set the database host}"
: "${PGUSER:?Set the database user}"
: "${PGDATABASE:?Set the database name}"
if [[ "$PGHOST" != 127.0.0.1 && "${PGSSLMODE:-}" != verify-full ]]; then
  echo "Use TLS with hostname verification for a remote database." >&2
  exit 2
fi

if [[ -e "$destination" || -L "$destination" ]]; then
  echo "Choose a new destination filename." >&2
  exit 2
fi

# The database dump flows straight into GnuPG. Only ciphertext reaches the disk.
temporary="$(mktemp -- "$(dirname -- "$destination")/.gymindex-backup.XXXXXXXX")"
trap 'rm -f -- "$temporary"' EXIT
pg_dump --no-password --format=custom --lock-wait-timeout=20s \
  --schema=public --schema=private --schema=auth --schema=storage --schema=supabase_migrations \
  --exclude-table-data=auth.sessions --exclude-table-data=auth.refresh_tokens \
  --exclude-table-data=auth.one_time_tokens --exclude-table-data=auth.flow_state --exclude-table-data=auth.saml_relay_states \
  --exclude-table-data=auth.mfa_challenges --exclude-table-data=auth.mfa_amr_claims \
  --exclude-table-data=auth.oauth_authorizations \
  | gpg --homedir "$keyring" --batch --no-tty --trust-model always --cipher-algo AES256 \
      --recipient "$recipient" --encrypt >"$temporary"
test -s "$temporary"
# Linking is atomic, even if another backup chose the same destination.
ln -- "$temporary" "$destination"
