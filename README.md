# First Advantage Learning

The website and admin for First Advantage Learning, a child care center in Houston, TX.
Next.js runs on Vercel. Content, photos, tours and messages live in a Postgres database on Railway.

## Run it on your computer

Needs Node 22.18 or newer.

1. `npm install`
2. Copy `.env.example` to `.env.local`. Set `DATABASE_URL=postgresql://postgres:postgres@localhost:5433/fal`, a `SESSION_SECRET`, and the three `ADMIN_` values.
3. `npm run db:local` starts a local database. Leave it running.
4. In a second terminal: `npm run db:migrate`, then `npm run admin:create`, then `npm run dev`.

The site is at http://localhost:3000 and the admin is at http://localhost:3000/admin.

## Put it online

**1. Railway (database)**

1. Create a project and add PostgreSQL.
2. Open the Postgres service and turn on a public TCP proxy for port 5432, because Vercel connects from outside Railway. Copy the public connection string (`DATABASE_PUBLIC_URL`) and make sure it ends with `?sslmode=require`.
3. Turn on backups. Every edit, photo and tour request is in this database.

**2. Vercel (website)**

1. Import the GitHub repository. The default settings are right.
2. Add these environment variables, for Production only:
   - `DATABASE_URL`: the Railway string from above
   - `SESSION_SECRET`: 32 or more random characters (`.env.example` shows how to make one)
   - `NEXT_PUBLIC_SITE_URL`: the site's address, such as `https://firstadvantagelearning.com`
3. Deploy. Each build creates or updates the database tables by itself.
   Preview deployments have no database, so they show the built-in content and can't take bookings. Give them their own `DATABASE_URL` and `SESSION_SECRET` to change that.
   `vercel.json` runs the site in San Francisco, close to the database in Railway's US West region.

**3. First admin**

Put the Railway `DATABASE_URL` and the three `ADMIN_` values in `.env.local`, run `npm run admin:create`, then remove them.
Add everyone else under Staff access in the admin. Running the command again for the same email resets that password.

**4. Email alerts (optional)**

Create a [Resend](https://resend.com) account, verify your domain, and set `RESEND_API_KEY` and `EMAIL_FROM` in Vercel.
Staff then get an email for each tour request and message, and families get confirmations.
Without it, requests still appear in the admin.

## How it fits together

- `lib/content/schema.ts` lists every editable field. The admin forms are built from it.
- `lib/content/defaults.ts` holds the built-in text, used until a page is first saved in the admin.
- To add a field, add it to both files and use it in the page.
- `lib/tours/` holds the booking rules. All times are Houston time.
- `migrations/` holds database changes. Add a new numbered file, never edit an old one.

`npm test` checks the booking rules and content cleaning. `npm run typecheck` checks types.
