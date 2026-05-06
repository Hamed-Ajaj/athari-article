# Athari Article

Production-ready Arabic Islamic blog MVP built with Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Drizzle ORM, Better Auth, Docker, and Caddy.

The project is a private-author knowledge blog. Visitors can read, search, browse categories/authors, and consume RSS. Only trusted users created by an admin can log in and write.

## Features

- Arabic-only RTL UI with `lang="ar"` and `dir="rtl"`.
- Public pages: home, articles, article detail, categories, authors, about, contact.
- Dashboard pages for posts, review queue, users, categories, tags, and settings.
- Roles: `ADMIN`, `EDITOR`, `AUTHOR`.
- Post workflow: `DRAFT`, `IN_REVIEW`, `PUBLISHED`, `REJECTED`, `ARCHIVED`.
- Better Auth email/password login, HTTP-only cookies, no public signup.
- Drizzle schema and migrations for PostgreSQL.
- Markdown article storage with safe minimal rendering.
- Open Graph, Twitter cards, JSON-LD article data, `sitemap.xml`, and `/rss.xml`.
- Docker Compose stack with app, PostgreSQL, and Caddy reverse proxy.

## Local Setup

1. Install dependencies:

```bash
pnpm install
```

2. Copy environment variables:

```bash
cp .env.example .env
```

3. Set `DATABASE_URL`, `BETTER_AUTH_SECRET`, and initial admin values in `.env`.

4. Run PostgreSQL locally or use Docker Compose.

5. Apply migrations and seed:

```bash
pnpm db:migrate
pnpm db:seed
```

6. Start development:

```bash
pnpm dev
```

## Docker

```bash
cp .env.example .env
docker compose up --build
```

The app container runs migrations and seed before starting. Caddy reverse proxies to the Next.js app.

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection URL.
- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`: Docker PostgreSQL settings.
- `BETTER_AUTH_SECRET`: Better Auth secret, at least 32 random characters.
- `INITIAL_ADMIN_NAME`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`: first admin account.
- `NEXT_PUBLIC_SITE_URL`: public site URL used for metadata, RSS, sitemap, and Better Auth base URL.

## Roles

- `AUTHOR`: create drafts, edit own drafts/rejected posts, submit for review.
- `EDITOR`: review, approve/reject, publish/unpublish, edit any post, manage categories/tags.
- `ADMIN`: full access, user management, settings, deletion.

## Migrations

Generate migrations after schema changes:

```bash
pnpm db:generate
pnpm db:migrate
```

Open Drizzle Studio:

```bash
pnpm db:studio
```

## Deployment Notes

Use Docker Compose or a comparable container platform. Put Caddy in front of the app, set a strong `BETTER_AUTH_SECRET`, use a persistent PostgreSQL volume, and set `NEXT_PUBLIC_SITE_URL` to the canonical production URL.
