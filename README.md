This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

### Coupons

Admin coupon management, account coupons, checkout selection and receipts use the
backend coupon APIs through RTK Query. Deploy the backend coupon migration and
the admin-detail customer-label addition before using these screens. Admin detail
assignments preserve `customerId` and add `customer.user: { name, email, phone }`;
customer-facing responses never include assignment labels.

The admin form supports fixed/percentage discounts, minimum spend, percentage
caps, selected customers, active status and required expiry. Date inputs are
explicitly in Asia/Dhaka. Codes are immutable after creation. Editing sends only
changed fields with the original version; conflicts preserve the draft and offer
an explicit reload. Deactivate coupons instead of deleting them.

Verified customers choose one coupon from the paginated available-coupon picker.
Guests keep ordinary checkout and can sign in for coupons. Account coupon cards
show the same terms and expiry without bypassing cart selection. Manual admin
orders continue using manual discounts.

Checkout computes its display from selected cart selling prices, including offers
and combos. Percentage discounts round down, respect their cap and never exceed
subtotal. Delivery eligibility uses subtotal before discount. Order creation alone
verifies eligibility, expiry, prices and one-use rules; no preview or coupon
validation API is called. A rejected coupon remains editable; an uncertain order
locks changes and retries its exact stored payload and idempotency key.

Receipts and invoices show the applied code from the immutable order snapshot.
Customer coupon caches are account-scoped and refreshed after relevant mutations,
on mount and on window focus.

Run `bun run test:coupon` for pricing, forms, payload and API checks, or
`bun test ./tests/coupon.test.ts ./tests/coupon-api.test.ts` with Bun's runner.
Run `bun run test:coupon:browser` for mocked browser scenarios; set
`PLAYWRIGHT_CHANNEL=msedge` to use installed Edge instead of Playwright Chromium.
New coupon tests and the updated receipt fixture are explicitly included despite
the repository's general test ignore rule.

### COD orders

Checkout, customer receipts/account orders, and admin orders use the backend through
RTK Query. Connected forms use shared form controls with React Hook Form and Zod.
Dashboard analytics and the legacy customer directory
remain demo features.

Configure `NEXT_PUBLIC_API_URL` to the backend `/api/v1` URL and
`NEXT_PUBLIC_BACKEND_URL` to its origin. Deploy the backend order migration and
customer-search endpoint before enabling these screens against a live database.

Checkout purchases only the selected saved cart lines. Review totals before placing
a COD order. Uncertain submissions retain their original payload and idempotency key
in session storage; retry that order before starting another. Browser session storage
must be available for safe submission/recovery.

Guest order IDs and private access codes are remembered in local storage, with a
forget action on the receipt. Access codes travel in Authorization headers, never
URLs or printed receipts. If persistent storage is blocked, save the code shown on
the receipt before closing the tab. Account orders are scoped to the signed-in owner.

Admin manual orders support normal variants and explicit combo sizes, optional
customer linking and price-adjustment reasons. Summaries are computed from cart/catalog data and
`GET /orders/delivery-policy`; placement alone validates stock and expected totals.
New orders snapshot product images; deploy the order-images migration first. Older
orders without image snapshots retain placeholders. Only supported
status transitions are offered. Failed-delivery receipt inspection restores sellable
pieces only. Courier assignment, exchanges, bulk actions, and manual paid toggles
are not part of this backend flow.

Verification:

```bash
bun test tests/order.test.ts tests/order-api.test.ts
bun run test:order:browser
bun run build
```

Browser tests use a local mock backend and a separate `.next-playwright` output.
Install Playwright Chromium before running them, or set `PLAYWRIGHT_CHANNEL=msedge`
to use an existing Edge installation. Tests never place orders in the application database.
Production builds require network access for the existing Google Fonts.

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

## Coupon recipient finder

Customer-specific coupon forms use the paginated `/api/v1/admin/customers`
endpoint. Admins can search contacts, choose this month (default), previous
month, the last 30 calendar days including today, all time, or custom dates,
then filter delivered merchandise spend and order counts. Dates are Bangladesh
calendar dates; custom end dates include the whole day. Spending excludes
delivery fees and includes discounts. Sorting supports spend, order count, and
latest delivery. Apply filters explicitly; pressing Enter inside a filter
applies it without submitting the coupon.

Select individuals or the current page and remove recipients from the selected
list. Selections persist across pages/filters and remain capped at 1,000 without
partial page selection. Only recipient IDs are saved; filter rules are not
stored and assignments do not change automatically. The existing Customers
page is unaffected. Filters use their own React Hook Form state, shared
`form-field.tsx` controls, RTK Query, and hook-owned handlers.

Run `bun run test:customer` for date/range/selection/API checks and
`bun run test:coupon:browser` for the coupon/recipient browser suite. Install the
configured Playwright browser first or set `PLAYWRIGHT_CHANNEL` to an installed
browser. Deploy the backend customer endpoint and
`20261110010000_customer_activity_index` before this UI. Verify the index query
plan and mobile/keyboard behavior against the deployment environment.
