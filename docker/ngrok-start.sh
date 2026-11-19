#!/bin/sh
# Starts the ngrok agent against the compose service `app`.
# NGROK_AUTHTOKEN is read by the agent. NGROK_DOMAIN is optional and matches
# `npm run dev:ngrok`: a bare domain or a full https URL.
set -eu

if [ -z "${NGROK_AUTHTOKEN:-}" ]; then
  echo "NGROK_AUTHTOKEN is not set. Copy .env.example to .env and add a token from https://dashboard.ngrok.com/authtokens." >&2
  exit 1
fi

set -- http http://app:3000 --config /etc/ngrok.yml --log stdout

if [ -n "${NGROK_DOMAIN:-}" ]; then
  domain=$NGROK_DOMAIN
  case $domain in
    *://*) ;;
    *) domain="https://${domain}" ;;
  esac
  set -- "$@" --url "$domain"
fi

exec ngrok "$@"
