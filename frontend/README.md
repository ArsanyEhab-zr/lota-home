This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Meta Pixel and Conversions API

Set the public Pixel ID in the Next.js environment, then rebuild the frontend:

```text
NEXT_PUBLIC_META_PIXEL_ID=898492363229756
```

Set these variables in Laravel's environment:

```text
META_PIXEL_ID=898492363229756
META_CAPI_TOKEN=<Meta Conversions API access token>
META_GRAPH_VERSION=v24.0
META_TEST_EVENT_CODE=
```

On Windows, if PHP reports a missing local issuer certificate, set Laravel's optional `META_CA_BUNDLE` to the path of a trusted CA bundle. Keep TLS verification enabled.

The browser sends PageView, ViewContent, AddToCart, InitiateCheckout, and Purchase through the Pixel and posts the same event IDs directly to Laravel's `/api/meta/events` endpoint for Conversions API deduplication. Purchase is reported after a cash on delivery order is created or an online order is marked paid and its success page is visited.

To check server events in Meta Events Manager → Test Events, temporarily set `META_TEST_EVENT_CODE` in Laravel's environment to the code shown under **Test server events** and clear Laravel's config cache. Remove the variable after testing. For browser events, use **Test browser events** to open the storefront in a browser without an ad blocker.

Run `node --test tests/meta-tracking.test.cjs` for the browser event handoff and `php artisan test tests/Feature/MetaEventsApiTest.php` in `backend` for the Laravel payload.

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
