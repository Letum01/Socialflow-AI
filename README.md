This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Scheduled publishing

Scheduled publishing runs on the deployed application; your local computer does not need to stay on.

1. Deploy this Next.js app to Vercel on the **Hobby** plan. `vercel.json` intentionally has no Vercel Cron because Hobby only supports one cron execution per day.
2. Add `CRON_SECRET` to Vercel Production Environment Variables. Use a random value with at least 32 characters.
3. Create a free job at [cron-job.org](https://cron-job.org/):
   - URL: `https://<your-production-domain>/api/scheduler/process`
   - Method: `GET`
   - Schedule: every 5 minutes
   - Header: `Authorization: Bearer <the same CRON_SECRET>`
   - Enable execution history/notifications so failed calls are visible.
4. Test the job once from cron-job.org. A successful response is HTTP 200 with JSON containing `processed`.
5. GitHub Actions is kept for manual fallback only: use `Actions → Process scheduled posts → Run workflow`. Its automatic `schedule` trigger is disabled because GitHub may delay or skip scheduled runs.

The external five-minute cron is a polling interval; the exact start can be slightly late. The app accepts schedules at least five minutes in the future and stores the timestamp as ISO UTC (Vietnam time is converted before storage). The worker processes due jobs in `image_post_schedule`, up to 10 posts per run. A failed platform publish becomes `needs_action` and is not automatically retried, which prevents duplicate posts; use the calendar's retry action after fixing the account, token, media URL, or platform error.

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
