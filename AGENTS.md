# AGENTS.md - Red Foxes Baseball Team Website

> This file provides essential context for AI coding agents working on this project.
> Last updated: 2026-10-06

---

## Project Overview

This is a **static website** for **烈光少棒赤狐队 (Red Foxes Youth Baseball Team)** featuring:

1. **Navigation Hub** (`index.html`) - Entry point with links to all content
2. **Match Review** (`match_review.html`) - Seven tactical video clips with analysis
3. **U10 Tournament Rules** (`u10_rules.html`) - Complete competition regulations
4. **PONY U10 Rules** (`pony_u10_rules.html`) - PONY U10 tournament rules
5. **CBA U10 Rules** (`cba_u10_rules.html`) - China Baseball Association national U10 tournament rules
6. **PONY U10 Analysis** (`pony_u10_tianjin.html`) - Tianjin PONY U10 tournament analysis with 4-AI review
7. **CBA U10 Player Analysis** (`cba_u10_player_analysis.html`) - national U10 schedule-results and player data analysis with GPT/Kimi/Gemini review
8. **Groupstage Analysis** (`tigercup_groupstage.html`) - Multi-AI performance analysis
9. **Finalstage Analysis** (`tigercup_finalstage.html`) - Multi-AI final match analysis
10. **Sponsor Page** (`sponsor_me.html`) - Sponsor support with global like counter (Supabase Edge Function)
11. **Open Tournament Player Analysis** (`open_tournament_player_analysis.html`) - all 12 players with opponent-weighted rankings, full reviews, role tiers, and team findings
12. **Site Search** (`site_search.js`) - Hybrid full-text + vector search across all pages (Supabase Edge Function + pgvector + pgroonga)

- **Live Site**: https://ben1009.github.io/redfoxes-baseball/
- **Language**: Chinese (Simplified)
- **Target Audience**: Youth baseball players, coaches, and parents
- **License**: CC BY-NC-SA 4.0

---

## Technology Stack

| Component | Technology |
|-----------|------------|
| Markup | HTML5 |
| Styling | CSS3 (embedded, no preprocessor) |
| Scripting | Vanilla JavaScript (ES6+) |
| Fonts | Google Fonts (Noto Serif SC, Segoe UI) |
| Video Hosting | Bilibili iframe embedding |
| Analytics | Google Analytics 4 (G-QJ6EXQH8SW) |
| Deployment | GitHub Pages |
| Testing | Jest + Playwright |
| Like Counter Backend | Supabase Edge Functions + Postgres + Upstash Redis |
| Search Backend | Supabase Edge Functions + Postgres (pgvector + pgroonga) + Gemini Embeddings |

---

## Project Structure

```
redfoxes-baseball/
├── index.html                 # Navigation hub - entry point
├── match_review.html          # Match review page (7 tactical clips, password protected)
├── u10_rules.html             # U10 tournament rules page
├── pony_u10_rules.html        # PONY U10 tournament rules page
├── cba_u10_rules.html         # China Baseball Association U10 tournament rules page
├── pony_u10_tianjin.html      # PONY U10 Tianjin tournament analysis
├── cba_u10_player_analysis.html # CBA U10 player data analysis
├── open_tournament_player_analysis.html # Open tournament opponent-weighted player analysis
├── tigercup_groupstage.html   # Groupstage performance analysis
├── tigercup_finalstage.html   # Finalstage performance analysis
├── sponsor_me.html            # Sponsor page (independent theme, global like widget)
├── site_analytics.js          # Shared Google Analytics bootstrap
├── site_search.js             # Shared hybrid search UI (modal, keyboard nav)
├── image_modal.js             # Shared lightbox behavior for zoomable images
├── baseball_theme.css         # Shared baseball field theme CSS
├── rules_style.css            # Shared rules page styling
├── u10_rules.js               # Legacy compatibility stub for older U10 modal script references
├── scripts/
│   └── index-content.js       # Indexing script: HTML → chunks → embeddings → Supabase
├── supabase/                  # Supabase backend for like counter and search
│   ├── functions/
│   │   ├── sponsor-likes/     # Edge Function API for likes
│   │   └── site-search/       # Edge Function API for hybrid search
│   ├── migrations/            # SQL schema + function setup
│   └── README.md              # Deployment and secret guide
├── workers/                   # Legacy Cloudflare Worker implementation
│   ├── sponsor_likes.js       # Legacy Worker script
│   ├── wrangler.toml          # Legacy deployment config
│   └── README.md              # Legacy setup guide
├── README.md                  # Project documentation
├── AGENTS.md                  # This file
├── llms.txt                   # Site overview for LLM agents
├── agent-manifest.json        # Machine-readable page graph with capabilities
├── agent-manifest.schema.json # JSON Schema for agent-manifest.json
├── sitemap.xml                # Standard XML sitemap for crawlers
├── robots.txt                 # Crawler directives and sitemap reference
├── test/
│   ├── browser.js             # Playwright browser launcher (shared config)
│   ├── pages.shared.js        # Shared test harness: static server, page harness
│   ├── pages.*.test.js        # Per-page Jest + Playwright test suites
│   ├── video_autopause.test.js # Video autopause tests
│   ├── search.test.js         # Search modal tests
│   ├── indexer.test.js        # Content indexer tests
│   ├── test_autopause.js      # Standalone autopause smoke test
│   ├── agent.llms_txt.test.js # llms.txt validation
│   ├── agent.manifest.test.js # agent-manifest.json validation
│   ├── agent.sitemap.test.js  # sitemap.xml validation
│   ├── agent.jsonld.test.js   # JSON-LD structured data validation
│   ├── agent.semantic.test.js # Semantic HTML tag validation
│   └── agent.data_action.test.js # data-action attribute validation
├── rfc/
│   ├── 001_like_counter.md    # Like feature architecture design (RFC)
│   ├── 002_supabase_like_counter.md # Active Supabase like counter design (RFC)
│   ├── 003_hybrid_search.md   # Hybrid search architecture design (RFC)
│   └── 004_agentic_website.md # Agentic website design (RFC)
├── LICENSE                    # CC BY-NC-SA 4.0 License
└── img/                       # Static image assets
    ├── baseball_field_bg.svg  # Aerial baseball field background
    ├── schedule.jpg                  # U10 tournament schedule (猛虎杯)
    ├── pony_u10_tianjin_schedule.png # U10 PONY Tianjin division schedule
    ├── cba_u10_schedule.png          # China Baseball Association U10 schedule
    ├── cba_u10_schedule_results.png  # China Baseball Association U10 schedule-results image
    ├── error_distribution.png        # Team error type distribution chart
    ├── venue_map.jpg                 # Venue map
    ├── groupstage_data.png           # Groupstage match statistics
    ├── finalstage_data.png           # Finalstage match statistics
    └── tigercup_final_ranking.jpg    # Final tournament ranking
```

### File Organization Notes

- **index.html**: Navigation hub with card-based layout (10 nav cards)
- **match_review.html**: Password protected; links shared `baseball_theme.css` plus inline page-specific styles
- **u10_rules.html** / **pony_u10_rules.html** / **cba_u10_rules.html**: Link `baseball_theme.css` + `rules_style.css`; include schedule images with lightbox support
- **pony_u10_tianjin.html**: Link `baseball_theme.css`; inline styles + image modal; features player stats table with `.table-responsive`, 56 defense notes, 4-AI analysis cards (Kimi/Gemini/ChatGPT/Claude), error distribution chart
- **cba_u10_player_analysis.html**: Link `baseball_theme.css`; inline styles; features clickable schedule-results image, 14-player core data table, and GPT/Kimi/Gemini analysis cards
- **open_tournament_player_analysis.html**: Link `baseball_theme.css`; inline styles; features a 12-player ranking table, a GPT 5.6 sol max analysis card with the CBA page's green header and `.player-note` layout, opponent weights (成都 ×4, 蓝袜 ×3, 九人 ×2, 广州/湖东 ×1), role tiers, and numbered references without links
- **tigercup_groupstage.html** / **tigercup_finalstage.html**: Link `baseball_theme.css` plus inline page-specific styles
- **sponsor_me.html**: Independent styling, does not use baseball field background or floating assets
- **supabase/**: Edge Function and SQL migration for the active global like counter backend
- **workers/**: Legacy Cloudflare implementation retained for reference and rollback
- **baseball_theme.css**: Shared theme variables, body background, resets, and common animations
- **site_analytics.js**: Centralized GA initialization used by all HTML pages
- **image_modal.js**: Shared lightbox behavior used by rules (U10, PONY, and CBA), report, and sponsor pages
- **site_search.js**: Shared search modal with hybrid search backend; loaded by all HTML pages via `<script>` tag
- No build process or bundling required
- No framework dependencies

---

## Code Organization

### HTML Structure (index.html) - Navigation Hub

```html
<!DOCTYPE html>
├── head
│   ├── Favicon (SVG data URI with fox emoji)
│   ├── Google Analytics 4 (gtag.js)
│   └── style (CSS embedded with CSS variables)
├── body
│   ├── header (Team logo, name, motto)
│   ├── nav class="nav-grid" (10 navigation cards)
│   └── footer (Copyright)
```

### HTML Structure (match_review.html)

Single-file architecture with embedded CSS and JavaScript.
- Password protection modal (#passwordOverlay)
- Main content with 7 video cards
- Video autopause functionality

### HTML Structure (tigercup_groupstage.html / tigercup_finalstage.html / pony_u10_tianjin.html / cba_u10_player_analysis.html)

- Data image section (groupstage/finalstage), schedule + stats table (pony_u10_tianjin), or clickable schedule-results image + player core data table (cba_u10_player_analysis)
- Summary section with key metrics
- Kimi analysis card (first)
- Gemini analysis card
- ChatGPT analysis card
- Claude analysis card (pony_u10_tianjin only, 4th data-structural viewpoint)
- Image modal for lightbox
- pony_u10_tianjin only: defense notes section with note-good/note-bad classification, parent letter

### CSS Architecture

Uses a shared `baseball_theme.css` with CSS custom properties (variables) for the baseball field theme:
- --grass-vibrant: #4caf50 (Field green)
- --dirt-orange: #e67e22 (Infield dirt)
- --dirt-dark-orange: #d35400 (Dirt shadow)
- --dirt-light-orange: #f39c12 (Scoreboard accent)
- --leather-cream: #fff9e6 (Base leather)
- --leather-tan: #f5e6c8 (Stitch border)
- --stitch-red: #c41e3a (Baseball stitch)
- --fox-red: #c0392b (Team red)
- --color-primary: #c0392b (Primary brand)
- --color-accent: #f39c12 (Accent)
- --color-kimi: #00a8e8 (Kimi blue)
- --color-gemini: #4285f4 (Gemini blue)
- --color-chatgpt: #10a37f (ChatGPT green)
- --color-claude: #cc785c (Claude terracotta)

All themed pages link `baseball_theme.css` for the shared background (`img/baseball_field_bg.svg`), resets, and common animations. Page-specific styles remain inline in each HTML file.

### Key CSS Classes

index.html:
- .header - Main header with team branding
- .nav-grid - Grid layout for navigation cards
- .nav-card - Individual navigation card

match_review.html:
- #passwordOverlay - Full-screen password modal
- .video-card - Container for each video clip
- .video-container - 16:9 responsive video wrapper

u10_rules.html / pony_u10_rules.html / cba_u10_rules.html:
- .page-nav - Sticky navigation bar
- .image-modal - Full-screen image lightbox
- .metric-card - Stats card
- #schedule - Tournament schedule section with image and caption

tigercup_groupstage.html / tigercup_finalstage.html / pony_u10_tianjin.html / cba_u10_player_analysis.html:
- .ai-card - Container for AI analysis
- .ai-card-header.kimi/gemini/chatgpt/claude - Brand colors
- .summary-section - Key metrics summary
- .page-nav - Sticky navigation with cross-page links
- .table-responsive - Overflow-x auto wrapper for wide data tables
- .chart-image-container - Horizontal-scroll image container for large charts
- .note-good / .note-bad - Defense note classification colors (pony_u10_tianjin only)

sponsor_me.html:
- .like-widget - Like button container
- .like-btn - The 👍 button (toggleable)
- .like-btn.liked - Active/liked state
- .like-count - Live counter display
- .like-label - Supporting text label

site_search.js (all pages):
- #site-search-trigger - Search button injected into header/page-nav
- #searchModal - Full-screen search modal
- .search-input - Query input with debounce
- .search-results - Result list container
- .search-result - Individual result link
- .search-result.active - Keyboard-selected item
- .search-result-excerpt mark - Highlighted query terms

### JavaScript Components

site_analytics.js:
- Shared Google Analytics bootstrap (`gtag` + config)

image_modal.js:
- Shared image lightbox/modal behavior
- Supports both report/rules modals and sponsor page zoom modal

u10_rules.js:
- Backward-compatibility stub; shared lightbox behavior now lives in `image_modal.js`

match_review.html:
- Password verification (SHA-256)
- Video autopause with IntersectionObserver

sponsor_me.html:
- Global like counter powered by Supabase Edge Function
- localStorage fallback when the API is unreachable or unconfigured
- IP-based rate limiting (5-second cooldown) via Upstash Redis
- See `rfc/002_supabase_like_counter.md` for the active architecture

site_search.js (all pages):
- Hybrid search modal powered by Supabase Edge Function `site-search`
- Keyboard shortcuts: `Ctrl/Cmd+K` to open, `Esc` to close, `↑↓Enter` to navigate
- Debounced input (200ms) with fetch abort on rapid typing
- Client-side excerpt highlighting with `<mark>` tags
- Rate limiting: 30 queries/minute via Upstash Redis; use an instance-local limit and FTS-only search if Redis is unavailable
- API failures or timeouts fall back to local search across public pages; password-protected match review content stays excluded
- See `rfc/003_hybrid_search.md` for the active architecture

**Password**: 4-digit year (SHA-256 hashed: "1972")
**Hint**: "张锦新 哪年开始接触从事棒球运动？"

---

## Build and Deployment

### Local Development

No build step required. Serve the file directly:
```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve .
```

### Running Tests

```bash
npm install
npm run playwright:install
npm test
```

Tests include:
- Page structure and navigation tests
- Video autopause functionality tests
- Cross-page link verification
- File existence checks
- Like widget DOM and interaction tests
- Image modal and lightbox coverage
- Search modal open/close, keyboard navigation, and trigger injection

### Testing Notes

- **Playwright** is used for browser automation (migrated from Puppeteer in 2026-04)
- The `--disable-crashpad-for-testing` Chromium flag must **not** be used — it silently breaks all network requests (`net::ERR_ABORTED`) in Playwright ≥1.59
- `page.addInitScript()` only fires on `page.goto()` navigations, not `page.setContent()` — the test harness uses `page.goto()` with a prepared-HTML server endpoint for this reason
- CI splits page tests into a matrix (one job per page) for faster feedback

### Agentic Conventions

This site is designed to be AI-agent-friendly. See RFC 004 for full design rationale.

- **`llms.txt`**: Plain-text site overview at root. Agents read one file to understand the entire site. Keep under 2KB.
- **`agent-manifest.json`**: Machine-readable page graph with URLs, types, auth requirements, and API endpoints. Update when adding/removing pages.
- **`sitemap.xml`**: Standard XML sitemap. Update `<lastmod>` when content changes.
- **JSON-LD**: Each HTML page has a `<script type="application/ld+json">` block in `<head>` with Schema.org structured data.
- **Semantic HTML**: Pages use `<header>`, `<nav>`, `<main>`, `<footer>`, `<article>`, `<section>`. Keep CSS classes on semantic tags when upgrading from `<div>`.
- **`data-action` attributes**: Interactive elements are annotated with machine-readable intent (e.g., `data-action="navigate"`, `data-action="like"`, `data-action="watch_video"`).
- **Tests**: Agent-specific tests in `test/agent.*.test.js` validate all of the above.

### Deployment

- Platform: GitHub Pages
- Branch: main
- Source: Root directory
- URL: https://ben1009.github.io/redfoxes-baseball/

### Supabase Like Counter Deployment

The active like counter backend lives under `supabase/`:
- SQL migration: `supabase/migrations/20260421_sponsor_likes.sql`
- Edge Function: `supabase/functions/sponsor-likes/index.ts`
- Setup guide: `supabase/README.md`

### Supabase Hybrid Search Deployment

The hybrid search backend lives under `supabase/`:
- SQL migration: `supabase/migrations/20260423_hybrid_search.sql`
- Edge Function: `supabase/functions/site-search/index.ts`
- Indexing script: `scripts/index-content.js`
- Setup guide: `supabase/README.md`

```bash
supabase db push
supabase functions deploy site-search --no-verify-jwt
GEMINI_API_KEY=... node scripts/index-content.js
```

### Legacy Cloudflare Worker Deployment

The old Worker remains in `workers/` for reference and rollback:
- Workflow: `.github/workflows/deploy-worker.yml`
- Requires repository secret: `CLOUDFLARE_API_TOKEN`
- Manual deploy: `cd workers && npx wrangler deploy`

---

## Security Considerations

### Password Protection
- Client-side only - SHA-256 hash verification
- Not cryptographically secure for sensitive content
- Intended for casual access control only
- Session persists via sessionStorage (cleared on tab close)

### Supabase Edge Function
- CORS is restricted to an explicit `ALLOWED_ORIGINS` whitelist (production GitHub Pages + common local dev ports)
- IP-based rate limiting prefers infrastructure-set headers (`cf-connecting-ip`, `x-real-ip`) over `X-Forwarded-For` to prevent spoofing
- Site search uses a 3-second Upstash timeout and falls back to an instance-local rate limit when Redis is unavailable; in that mode it skips Gemini embeddings and uses full-text search
- Internal errors are logged server-side; clients receive generic `"Internal server error"` messages
- Write-oriented SQL functions are revoked from `anon`/`public` and granted only to `service_role`

---

## Testing Checklist

### index.html (Navigation Hub)
- Header displays team logo and motto
- 10 navigation cards are present and clickable
- All links navigate to correct pages
- Responsive layout works on mobile

### match_review.html
- Password overlay displays correctly
- Password "1972" unlocks content
- All 7 video iframes load without errors
- Video autopause feature works when scrolling

### u10_rules.html / pony_u10_rules.html / cba_u10_rules.html
- Sticky navigation displays and sticks on scroll
- Images display correctly
- Schedule section displays tournament image and caption
- Image click opens lightbox/modal
- Modal closes properly

### cba_u10_rules.html
- Schedule image loads from `img/cba_u10_schedule.png`
- Eligibility, roster, equipment, game format, pitcher limits, timing, and appeal sections display correctly

### pony_u10_tianjin.html
- Schedule table with 6 matches displays correctly
- Player statistics table has 18 columns (including 残垒/SLG/OBP) with horizontal scroll on mobile
- 56 defense notes classified as note-good/note-bad
- Error distribution chart displays with click-to-zoom
- All 4 AI analysis cards are present (Kimi first, Claude last)
- Navigation links work (cross-page to index and pony_u10_rules)
- Parent letter section displays at bottom of notes

### cba_u10_player_analysis.html
- 14-player core data table displays correctly
- Schedule image and result tables display correctly
- GPT, Kimi, and Gemini analysis cards are present
- Navigation links work (cross-page to index and cba_u10_rules)

### tigercup_groupstage.html
- Data image displays correctly
- All 3 AI analysis cards are present
- Tables render correctly on mobile
- Navigation links work (including cross-page links to index, u10_rules, and finalstage)

### tigercup_finalstage.html
- Data image and final ranking image display correctly
- Match score records are present
- All 3 AI analysis cards are present
- Tables render correctly on mobile
- Navigation links work (including cross-page links to index, u10_rules, and groupstage)

### General
- Responsive layout works on mobile (320px+)
- No console errors
- Chinese characters display correctly
- Favicon displays in browser tab
- Search trigger visible on all pages
- `Cmd+K` opens search modal; `Esc` closes it
- All tests pass (`npm test` or `npm run test:ci` for the full CI matrix)

---

## License Compliance

This project uses CC BY-NC-SA 4.0:
- Share - Copy and redistribute
- Adapt - Remix and build upon
- Attribution - Give credit
- NonCommercial - No commercial use
- ShareAlike - Same license for derivatives

---

## Common Tasks

### Add New Page to Navigation
Update index.html navigation grid with a new nav-card element.

### Update Password
1. Generate new SHA-256 hash of 4-digit year
2. Update PASSWORD_HASH constant in match_review.html
3. Update hint text in password overlay

### Change Color Theme
Modify CSS variables in `baseball_theme.css`. If a page needs an override (e.g. a different border radius), keep the override in that page's inline `:root`.

### Update Google Analytics ID
Replace G-QJ6EXQH8SW in script src and gtag config.

---

## Contact & Attribution

- Author: Project maintainer (see GitHub repository)
- Teams: Red Foxes Youth Baseball Team, Feixue Baseball Team
- Motto: "友谊第一，比赛第二 · 烈光少棒加油" (Friendship First, Competition Second)
