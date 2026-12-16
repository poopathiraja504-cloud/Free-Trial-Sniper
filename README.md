# Free-Trial Sniper

Production-oriented MVP for tracking free trials before they become paid subscriptions.

## Folder structure

```text
app/
  api/
    cron/reminders/route.ts       # hourly reminder worker
    inbound-email/route.ts        # signed inbound email webhook
  dashboard/page.tsx              # dashboard, cards, trial list, manual-add modal
  login/page.tsx                  # email magic-link + Google authentication
  globals.css
  layout.tsx
  page.tsx                         # marketing landing page
lib/
  parser.ts                        # OpenAI structured extraction + fallback URL
  types.ts
  supabase/admin.ts
  supabase/browser.ts
supabase/migrations/001_initial.sql
.env.example
vercel.json
```

## Setup

1. Copy `.env.example` to `.env.local` and fill in Supabase, OpenAI, and Resend values.
2. Run `supabase/migrations/001_initial.sql` in the Supabase SQL editor.
3. Enable email or Google providers in Supabase Auth. The database trigger creates the forwarding address on signup.
4. Configure the inbound provider to POST JSON to `/api/inbound-email` with an `x-inbound-signature` HMAC-SHA256 header. The accepted payload fields are `to`, `subject`, `text` or `html`, and optional `received_at`.
5. Configure your email provider to deliver reminders from `RESEND_FROM_EMAIL`. Vercel uses `vercel.json` to invoke the reminder endpoint every hour with the `CRON_SECRET` authorization token.

## Security notes

- The inbound route rejects requests without a valid HMAC signature and only accepts known forwarding addresses.
- Supabase RLS limits profiles and trials to the authenticated owner. Service-role access is used only in server-side webhook/cron routes.
- The parser never invents missing prices or cancellation URLs. When no URL is found it stores a service-specific Google search fallback.
- For a production email provider, map its native signature scheme to `x-inbound-signature` in an edge gateway or update `validSignature` in the webhook route.

## Commands

```bash
npm install
npm run dev
npm run typecheck
npm run build
```
