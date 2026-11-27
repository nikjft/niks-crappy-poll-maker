# Quick Poll (`niks-crappy-poll-maker`)

Super quick, mobile-first polls inspired by iMessage's built-in Polls applet.

## Features

- **3 Poll Types**: Pick One, Pick Many, or 1–5 Stars.
- **Zero-Friction Creation**: Press `Enter` in any option field to add another option immediately.
- **Memorable Links**: Generates 3-word slugs like `/sunny-mango-otter`.
- **Name Memory & Overwrite**: Remembers your name via `localStorage` + cookie. Voting again with the same name overwrites your previous vote, and the button automatically changes from **Submit** to **Change Your Vote**.
- **Creator Editing**: Come back with the same browser or same name to see the **Edit** button and update the poll.
- **Instant Results & Sharing**: View results anytime via the results icon or immediately after voting. One-click copy link + native mobile share sheet + dynamically generated PNG Open Graph preview (`/og/:slug.png`) for iMessage / Android Messages.
- **Noindexed**: Every response sets `X-Robots-Tag: noindex, nofollow, noarchive`, every HTML page includes `<meta name="robots" content="noindex, nofollow, noarchive" />`, and `/robots.txt` disallows all crawlers.

## Local Development

Requires Node.js 18+ (zero external npm dependencies):

```bash
npm run dev
# Opens on http://localhost:8787
```

Run tests:

```bash
npm test
```

## Deploy to Cloudflare Workers + D1 (Free Tier)

Cloudflare Workers + D1 free tier includes 100k requests/day, 5M D1 reads/day, 100k D1 writes/day, and custom domains like `polls.nik.me`.

1. Authenticate Wrangler (uses pinned `wrangler@3` so Node 18+ works out of the box):
   ```bash
   npx wrangler login
   ```
2. Create the D1 database and apply the schema:
   ```bash
   npx wrangler d1 create niks-polls-db
   # Copy the database_id into wrangler.toml
   npx wrangler d1 execute niks-polls-db --remote --file=./schema.sql
   ```
3. Attach `polls.nik.me` in `wrangler.toml` (or in the Cloudflare Dashboard under Workers & Pages -> Custom Domains):
   ```toml
   routes = [
     { pattern = "polls.nik.me", custom_domain = true }
   ]
   ```
4. Deploy:
   ```bash
   npx wrangler deploy
   ```
