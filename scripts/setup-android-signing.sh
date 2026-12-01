#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage: scripts/setup-android-signing.sh [--upload]

Generates an Android release keystore and the four GitHub Actions secret
values. By default, values are saved in a private directory under
~/.config/kana-input-trainer/android-signing.

Options:
  --upload  After generation, ask before setting the secrets on the current
            GitHub repository using the authenticated GitHub CLI (gh).
  --help    Show this help.

Set ANDROID_SIGNING_DIR to choose a different output directory.
EOF
}

upload_secrets=false
case "${1:-}" in
  "")
    ;;
  --upload)
    upload_secrets=true
    ;;
  --help)
    usage
    exit 0
    ;;
  *)
    usage >&2
    exit 2
    ;;
esac

for command_name in keytool openssl base64 tr; do
  if ! command -v "$command_name" >/dev/null 2>&1; then
    printf 'Error: %s is required but was not found in PATH.\n' "$command_name" >&2
    exit 1
  fi
done

if [[ -z "${HOME:-}" ]]; then
  printf 'Error: HOME is not set.\n' >&2
  exit 1
fi

signing_dir="${ANDROID_SIGNING_DIR:-${XDG_CONFIG_HOME:-$HOME/.config}/kana-input-trainer/android-signing}"
if [[ -e "$signing_dir" ]]; then
  printf 'Error: output directory already exists: %s\n' "$signing_dir" >&2
  printf 'Back it up or choose a new path with ANDROID_SIGNING_DIR.\n' >&2
  exit 1
fi

umask 077
mkdir -p "$signing_dir"
chmod 700 "$signing_dir"

keystore_path="$signing_dir/kana-input-trainer-upload.jks"
store_password_file="$signing_dir/ANDROID_KEYSTORE_PASSWORD"
key_password_file="$signing_dir/ANDROID_KEY_PASSWORD"
alias_file="$signing_dir/ANDROID_KEY_ALIAS"
base64_file="$signing_dir/ANDROID_KEYSTORE_BASE64"

openssl rand -hex 32 | tr -d '\n' > "$store_password_file"
openssl rand -hex 32 | tr -d '\n' > "$key_password_file"
printf '%s' 'kana-input-trainer' > "$alias_file"

keytool -genkeypair -noprompt \
  -keystore "$keystore_path" \
  -storetype JKS \
  -storepass:file "$store_password_file" \
  -keypass:file "$key_password_file" \
  -alias kana-input-trainer \
  -keyalg RSA \
  -keysize 3072 \
  -validity 10000 \
  -dname 'CN=Kana Input Trainer'

keytool -list \
  -keystore "$keystore_path" \
  -storetype JKS \
  -storepass:file "$store_password_file" >/dev/null

base64 < "$keystore_path" | tr -d '\r\n' > "$base64_file"
chmod 600 "$signing_dir"/*

if [[ "$upload_secrets" == true ]]; then
  if ! command -v gh >/dev/null 2>&1; then
    printf 'Error: GitHub CLI (gh) is required for --upload.\n' >&2
    exit 1
  fi
  gh auth status >/dev/null
  repository="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
  printf 'This will create or replace four Actions secrets on %s.\n' "$repository"
  read -r -p 'Continue? [y/N] ' confirmation
  if [[ ! "$confirmation" =~ ^[Yy]$ ]]; then
    printf 'Upload cancelled. Signing files remain in %s\n' "$signing_dir"
    exit 0
  fi

  gh secret set ANDROID_KEYSTORE_BASE64 --repo "$repository" < "$base64_file"
  gh secret set ANDROID_KEYSTORE_PASSWORD --repo "$repository" < "$store_password_file"
  gh secret set ANDROID_KEY_ALIAS --repo "$repository" < "$alias_file"
  gh secret set ANDROID_KEY_PASSWORD --repo "$repository" < "$key_password_file"

  printf 'All four Actions secrets were set on %s.\n' "$repository"
else
  printf 'Signing keystore and GitHub secret values generated in:\n  %s\n' "$signing_dir"
  printf 'Run this script with --upload to set the four secrets using GitHub CLI.\n'
fi

printf 'Keep this directory private and back it up securely. Do not commit it.\n'
