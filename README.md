This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

To publish the dev server through ngrok, set `NGROK_AUTHTOKEN` in `.env` and run `npm run dev:ngrok`.

## Run with Docker

Use this to run the app on a machine on your network, such as a NAS, and reach it through [ngrok](https://ngrok.com). The NAS can stay behind the router.

1. Copy `.env.example` to `.env`.
2. Set `OPENAI_API_KEY` and `NGROK_AUTHTOKEN`.
3. Set `NGROK_DOMAIN` to pin a reserved domain (for example `my-sequence.ngrok.app`). With `NGROK_DOMAIN` empty, ngrok uses the dev domain on the account.
4. From this directory:

```bash
docker compose up -d --build
```

Synology indexes the share into `@eaDir` folders. The build removes those first: Next.js would otherwise treat `app/@eaDir` as a parallel route and fail. Rebuild after copying the project onto the NAS.

The app listens on port 3000 of the host (`APP_PORT` changes that). The ngrok inspector on port 4040 (`NGROK_INSPECT_PORT`) shows the public URL and recent requests. The same URL is printed in `docker compose logs ngrok`.

Stop the stack with `docker compose down`.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
