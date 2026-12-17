This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Scheduled publishing

Scheduled publishing runs on the deployed application; your local computer does not need to stay on.

1. Deploy this Next.js app to Vercel.
2. Add `CRON_SECRET` to Vercel Environment Variables.
3. Add GitHub Actions configuration:
   - Add repository **Variable** `APP_URL`: the public Vercel URL, for example `https://your-app.vercel.app`.
   - Add repository **Secret** `CRON_SECRET`: the same value as Vercel's `CRON_SECRET`.
   - For compatibility, `APP_URL` may also be stored as a repository secret; the workflow reads the variable first and falls back to the secret.
4. Enable GitHub Actions. `.github/workflows/process-scheduled-posts.yml` runs every five minutes and also supports manual `Run workflow`.

The worker processes due jobs in `image_post_schedule`. It can process up to 10 due posts per workflow run, so several posts per day are supported. The schedule is based on the timestamp saved by the app (Vietnam time is converted to an ISO timestamp before storage).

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

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
