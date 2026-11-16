# Muntu Connected

Cape Town community directory connecting informal solopreneurs and mainstream businesses with customers. Built with Next.js 16 (App Router, Cache Components), React 19 and Tailwind CSS v4.

## Run it

```bash
npm install
cp .env.example .env.local   # optional in dev
npm run dev                  # http://localhost:3000
```

In development the store seeds demo data and these accounts (password `muntu-demo-2026`):

| Email | Role |
|---|---|
| customer@demo.muntu | Customer |
| business@demo.muntu | Business (mainstream electrician, Trades & Hustle) |
| dj@demo.muntu | Business (informal DJ, Sound and Vibe) |
| admin@demo.muntu | Admin |

Delete `.data/db.json` to reset the data.

## Where things live

| Area | Files |
|---|---|
| Theme tokens (colours, fonts, radii, shadows, high-contrast, low-data CSS) | `src/app/globals.css` (Tailwind v4 `@theme`, so there is no `tailwind.config.js`) |
| Icon library (no emoji anywhere) | `src/components/icons/MuntuIcons.tsx` |
| Auth: signup/login/email verification | `src/app/auth/*`, `src/lib/{session,auth,crypto,mailer}.ts` |
| Role routing | `src/proxy.ts` (fast cookie check) + `requireRole()` in each portal (checks the database) |
| Portals | `src/app/dashboard/{customer,business,admin}` |
| Directory, filters, badges, cards | `src/app/directory`, `src/components/directory/*` |
| Industry workflows | `src/components/workflows/*` (gig stand-in, pre-orders, quote estimator, travel fee, route director) |
| AI bio generator | `src/app/api/bio/route.ts`, `src/components/business/ProfileEditor.tsx` |
| Community outreach | `src/app/outreach`, `src/components/outreach/*`, `src/lib/compliance.ts` |
| Data layer | `src/lib/db.ts` (JSON file store; swap for Postgres/Supabase here), `src/lib/types.ts`, `src/lib/seed.ts` |
| Offline / low data | `src/components/prefs/PrefsProvider.tsx`, `public/sw.js` |

## Production checklist

- Set `SESSION_SECRET` (32+ chars). The app refuses to start without it in production.
- Set `ADMIN_INVITE_CODE`, or nobody can register as Admin.
- Set `RESEND_API_KEY` and `MAIL_FROM`, or verification emails are not sent.
- Replace the JSON file store with a real database. Serverless hosts have ephemeral disks.
- Optionally set `ANTHROPIC_API_KEY` for AI-drafted bios. Without it, a template is used.
- Transit fares in `src/lib/transport.ts` are rough planning estimates, not live operator data.
