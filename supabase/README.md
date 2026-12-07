# Supabase Backend

This directory contains the Supabase implementation for:
1. **Sponsor Like Counter** (`sponsor-likes`) — global like widget
2. **Site Search** (`site-search`) — hybrid full-text + vector search across all pages

Live deployment:

```text
https://ohwiimchzlesczdvasbh.supabase.co/functions/v1/sponsor-likes
```

## Files

| File | Purpose |
|------|---------|
| `functions/sponsor-likes/index.ts` | Edge Function API for count reads and like/unlike actions |
| `functions/site-search/index.ts` | Edge Function API for hybrid search (full-text + vector) |
| `migrations/20260421_sponsor_likes.sql` | Postgres schema for sponsor likes |
| `migrations/20260423_hybrid_search.sql` | Postgres schema for documents, chunks, and hybrid search function |

## API

### Sponsor Likes

| Method | Path | Response |
|--------|------|----------|
| `GET` | `/count` | `{ "count": number }` |
| `POST` | `/like` | `{ "count": number }` |
| `POST` | `/unlike` | `{ "count": number }` or `{ "count": number, "rateLimited": true }` |

### Site Search

| Method | Path | Query | Response |
|--------|------|-------|----------|
| `GET` | `/site-search` | `?q={query}` | `{ "results": [{ "page_path", "page_title", "section_id", "heading", "excerpt", "url", "score" }] }` |

## Required Secrets

Set these on the Supabase project before deploying the functions:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `UPSTASH_REDIS_REST_URL` (required by `sponsor-likes`; optional for `site-search`)
- `UPSTASH_REDIS_REST_TOKEN` (required by `sponsor-likes`; optional for `site-search`)
- `GEMINI_API_KEY` (required by the indexer; search falls back to full-text when unavailable)

Notes:
- The hosted Edge Function runtime provides the Supabase project context automatically.
- Do not expose the service role key in the frontend.
- CORS is restricted to an explicit `ALLOWED_ORIGINS` whitelist. Update it if you change the production domain or need additional local dev ports.
- Sponsor likes requires Upstash Redis. Site search uses Redis for shared rate limiting when available and falls back to an instance-local limit if Redis is unavailable.

## Local Development

```bash
supabase start
supabase db push
supabase functions serve sponsor-likes --no-verify-jwt
supabase functions serve site-search --no-verify-jwt
```

## Deploy

```bash
supabase db push
supabase functions deploy sponsor-likes --no-verify-jwt
supabase functions deploy site-search --no-verify-jwt
```

After deployment, configure the pages to point at the endpoints:

**Sponsor likes:**
```text
https://ohwiimchzlesczdvasbh.supabase.co/functions/v1/sponsor-likes
```

```html
<script>
window.REDFOXES_LIKES_API_URL = 'https://ohwiimchzlesczdvasbh.supabase.co/functions/v1/sponsor-likes';
</script>
```

**Site search** (already has a default in `site_search.js`; override if needed):
```text
https://ohwiimchzlesczdvasbh.supabase.co/functions/v1/site-search
```

```html
<script>
window.REDFOXES_SEARCH_API_URL = 'https://ohwiimchzlesczdvasbh.supabase.co/functions/v1/site-search';
</script>
```

## Indexing Content

Run the indexer after deploying the schema and function:

```bash
npm install
node scripts/index-content.js
```

Requires environment variables:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`

The script parses all HTML pages, extracts section-level chunks, generates Gemini `gemini-embedding-2` embeddings (3072-dim, truncated to 1536), and upserts into Supabase.

### Automatic Re-indexing on Push

The GitHub Actions workflow at [.github/workflows/rebuild-search-index.yml](../.github/workflows/rebuild-search-index.yml) automatically reruns `scripts/index-content.js` whenever one of the indexed HTML pages or the indexer itself changes on `main`/`master`. It also supports manual `workflow_dispatch` runs from the Actions tab (useful after Supabase migrations or after upgrading the Gemini embedding model).

Required repository secrets (Settings → Secrets and variables → Actions):
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`

Concurrency is set to `rebuild-search-index` with `cancel-in-progress: false` so overlapping runs queue instead of interrupting each other, avoiding partial upserts.
