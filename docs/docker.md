# Docker & ngrok

Use this to run Séquencr on a machine on your network (for example a NAS) and optionally publish it with [ngrok](https://ngrok.com) without opening router ports.

## Setup

1. Copy `.env.example` to `.env`.
2. Configure AI ([AI setup](ai-setup.md)): OpenAI or LM Studio. For LM Studio on the Docker host, set `LM_STUDIO_BASE_URL=http://host.docker.internal:1234/v1`.
3. Set `NGROK_AUTHTOKEN` (from the [ngrok dashboard](https://dashboard.ngrok.com/authtokens)).
4. Optionally set `NGROK_DOMAIN` to a reserved domain (for example `my-sequence.ngrok.app`). If empty, ngrok uses the account’s default domain.
5. From the project directory:

```bash
docker compose up -d --build
```

Stop with `docker compose down`.

## URLs and ports

| What | Where |
| --- | --- |
| App on the LAN | `http://<host>:3000` (`APP_PORT` overrides the host port) |
| Public URL | ngrok domain; also printed in `docker compose logs ngrok` |
| ngrok inspector | `http://<host>:4040` (`NGROK_INSPECT_PORT` overrides it) |

## Synology / `@eaDir`

Synology indexes shares into `@eaDir` folders. The build removes those first — otherwise Next.js treats `app/@eaDir` as a parallel route and fails. Rebuild after copying the project onto the NAS.

## Local ngrok (without Docker)

With `NGROK_AUTHTOKEN` in `.env`:

```bash
npm run dev:ngrok
```
