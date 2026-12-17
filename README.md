# Séquencr

Séquencr helps teachers design lesson sequences as a clear table: stages, tasks, objectives, teacher and student actions, remediations, and more. Edit by hand, import or export spreadsheets, play the sequence as a teleprompter, and optionally ask an AI assistant to review or update the plan.

The UI is available in English and French.

## Quick start

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For the AI assistant, set `AI_PROVIDER` and the matching variables in `.env` (see [AI setup](docs/ai-setup.md)). Restart the dev server after changing env vars.

## Documentation

| Guide | When you need it |
| --- | --- |
| [AI setup](docs/ai-setup.md) | OpenAI (cloud) or LM Studio (local) |
| [Docker & ngrok](docs/docker.md) | Run on a NAS / LAN, or share a public URL |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run dev:ngrok` | Dev server with an ngrok tunnel (needs `NGROK_AUTHTOKEN`) |
| `npm run build` / `npm start` | Production build and serve |
