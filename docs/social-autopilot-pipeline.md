# DFL Social Autopilot Pipeline

End-to-end guide: from article idea → published Next.js page → Instagram post.

The pipeline is designed in three phases. Start with Phase 1 — every step is
manual and you stay in full control. Graduate to Phase 2 when the workflow feels
comfortable. Move to Phase 3 only when you trust the output quality enough to
let it run unsupervised.

---

## Phase overview

```
Phase 1 — Local & Manual
  You write or paste the content, you run every command, you review before posting.
  Zero infrastructure beyond your laptop and the Instagram API.

Phase 2 — Claude-Assisted, Human-Approved
  Claude generates the article and caption from a one-line prompt or pasted notes.
  You still review the draft and manually trigger the post.
  Adds: /dfl-article slash command, AI image generation, instagram-queue/ folder.

Phase 3 — Deploy-Triggered, Fully Automated
  Push to main → site deploys → post fires automatically.
  Adds: deploy webhook, cron fallback, scraper scripts for content sourcing.
```

---

## Article structure (required by all phases)

DFL articles are JSX pages at `src/app/<slug>/page.js`. Every page must export
these named constants — the pipeline reads them at every phase:

```jsx
// src/app/<slug>/page.js
import Head from "next/head";
import styles from "../styles/Layout.module.css";
import headerStyles from "../styles/Header.module.css";

const TITLE    = "On the Love of Mezcal at Claro";
const SLUG     = "mezcal-at-claro";
const DATE     = "June 2026";
const CATEGORY = "drinks";   // drinks | food | life | art
const IMAGE_URL = "https://res.cloudinary.com/adamaslan/image/upload/v1/.../mezcal-at-claro.jpg";

const bodyParagraphs = [
  "Opening hook — the most gripping sentence first.",
  "Context: the place, the drink, the person, the history.",
  "Sensory detail: taste, smell, texture, atmosphere.",
  "CTA: where to find it, how to order, Instagram handle.",
];

export default function Page() {
  return (
    <>
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={bodyParagraphs[0].slice(0, 160)} />
        <meta property="og:image" content={IMAGE_URL} />
      </Head>
      <div className={styles.gridcontainer4}>
        <div className={headerStyles.description}>{TITLE}</div>
        <div className={styles.gridcontainer5}>
          <img className={styles.photo} alt={TITLE} src={IMAGE_URL} />
        </div>
        {bodyParagraphs.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </>
  );
}
```

### Inline linking requirements (MANDATORY — all phases, all articles)

Every article — hand-written, Claude-assisted, or fully auto-generated — must
contain **at least two inline links**, embedded directly inside paragraph
sentences (not in a "Sources" footer block):

1. **External subject link** (≥ 1): a link to the canonical website, GitHub
   repo, docs page, or paper for the primary tool/library/place/topic the
   article is about. Examples:
   - "Enter [SnapState](https://snapstate.dev), a lightweight library designed to solve…"
   - "Built on [DSPy](https://dspy.ai), this pipeline…"
   - "We poured the [Vago Elote](https://vagomezcal.com), an espadín…"
2. **Previous-article cross-link** (≥ 1): a link back to a related article
   already published on this site. Use the article's exact title as the visible
   link text. Examples:
   - "For teams already using [DSPy for RAG efficiency](/5-ways-to-enhance-rag-efficiency-with-dspy), SnapState can…"
   - "Building on our earlier [primer on what RAG is](/what-is-rag), this guide…"

Style rules:

- Both links should appear in the **introduction or an early section**, not
  buried in the conclusion.
- The visible link text must be **descriptive prose**, never the literal URL
  and never the word "here". A reader who skims should understand what they
  are clicking before they click.
- React Router internal links use `<Link to="/slug">…</Link>`. External links
  use `<a href="https://…" target="_blank" rel="noopener noreferrer">…</a>`.
- Never repeat the same URL twice in a single article.

The Phase 2 `/dfl-article` command and the Phase 3 auto-pipeline both enforce
these rules in their prompt scaffolding; Phase 1 (hand-written) articles must
follow them manually.

---

## Phase 1 — Local & Manual

**Goal:** get one article published and one Instagram post sent, entirely by hand.
No scripts, no automation, no backend running.

**You need:** Instagram Graph API access token + Business Account ID (one-time setup).

### Step 1 — Write the article

Write or copy `src/app/<slug>/page.js` using the template above.
Commit and push to main. The site deploys.

### Step 2 — Upload the image to Cloudinary

Go to cloudinary.com → Media Library → upload your photo or an image you found.
Copy the URL. Paste it into `IMAGE_URL` in the page file. Commit again.

If you don't have a photo, skip it for now and use the DFL logo URL as a
placeholder — get the real image later.

### Step 3 — Write the caption by hand

Open a text file. Write:

```
<First sentence of bodyParagraphs[0], trimmed to ~150 chars>

<2–3 sentences from the rest of the body>

Link in bio.

.
.
.
#drinksfoodlife #drinks #food #nyc #brooklyn #cocktails #foodie #localnyc
```

Rules: no markdown, ≤2200 chars total, 1–2 emojis max, `#drinksfoodlife` always first.

### Step 4 — Create the queue file

Create the directory `instagram-queue/` in the repo root if it doesn't exist.
Write `instagram-queue/<slug>.json`:

```json
{
  "channel": "instagram",
  "caption": "<your caption text>",
  "image_url": "<cloudinary url>",
  "title": "<TITLE>",
  "slug": "<slug>",
  "date": "<DATE>",
  "dry_run": true
}
```

`dry_run: true` means nothing posts yet. Review it. When it looks right, change
to `false`.

### Step 5 — Send the post

With the social-pr-autopilot backend running locally:

```bash
# start the backend (one-time)
cd <path-to-social-pr-autopilot>/backend
uvicorn app.main:app --reload

# dry run first — prints what would be posted, sends nothing
curl -X POST http://localhost:8000/publish \
  -H "Content-Type: application/json" \
  -d @instagram-queue/<slug>.json

# when ready: edit the file, set dry_run=false, run curl again
```

**Phase 1 complete.** You now have a repeatable, zero-magic workflow.
Do this for 3–5 articles until it feels mechanical.

---

## Phase 2 — Claude-Assisted, Human-Approved

**Goal:** cut article-writing time by 80% using Claude. You still review and
approve every caption before it posts.

**Adds:** `/dfl-article` slash command, AI image generation via DALL·E 3,
automatic `instagram-queue/` file creation.

### New input modes

#### Mode A — Paste your notes into chat

When you have a restaurant visit, a drink you tried, or bullet-point notes:

```
/dfl-article

TITLE: On the Love of Mezcal at Claro
SLUG: mezcal-at-claro
CATEGORY: drinks
DATE: June 2026

BODY:
<paste rough notes, full paragraphs, or bullet points — Claude will expand them>

IMAGE PROMPT:
A warm candlelit photograph of a glass of mezcal with a salt rim and orange slice
at a Brooklyn restaurant bar, golden hour ambient light, close-up,
editorial food photography style, film grain, no text.
```

Claude reads this and:
1. Expands your notes into DFL voice (conversational, sensory, NYC-rooted, 3–4 paragraphs)
2. Generates an image via DALL·E 3, uploads it to Cloudinary, returns the URL
3. Writes `src/app/<slug>/page.js` using the article template
4. Writes `instagram-queue/<slug>.json` with `dry_run: true`
5. Prints the curl command — you run it when ready

#### Mode B — One-line prompt (Claude sources the content)

```
/dfl-article --source cocktaildb
```

Claude fetches a random cocktail from The Cocktail DB, treats the data as source
material, and runs the same steps as Mode A. You review before posting.

#### Mode C — You already have the page, just need the caption

```
/dfl-article --caption-only mezcal-at-claro
```

Claude reads the existing `src/app/mezcal-at-claro/page.js`, generates a caption
from `bodyParagraphs`, and writes the queue file.

### Setting up the `/dfl-article` command

Create `.claude/commands/dfl-article.md`:

```markdown
# dfl-article

Generate a DFL article from notes or a source, create an AI image, and stage
an Instagram post payload.

## Step 1 — Parse input

Read TITLE, SLUG, CATEGORY, DATE, BODY, IMAGE PROMPT from the chat message.
If --source cocktaildb: fetch https://www.thecocktaildb.com/api/json/v1/1/random.php
and extract strDrink, strInstructions, strDrinkThumb, strIngredient1–5.
If --caption-only <slug>: skip to Step 4.

## Step 2 — Expand body into DFL voice

If BODY is rough notes or bullet points, rewrite as 3–4 paragraphs:
- Conversational, first-person-friendly tone
- Specific: name the place, drink, person
- Sensory: taste, smell, texture, atmosphere
- NYC-rooted when relevant
- No marketing language

## Step 3 — Generate and upload the image

Run: python scripts/gen_image.py --prompt "<IMAGE PROMPT>" --slug "<SLUG>"
This prints the Cloudinary URL. Use it as IMAGE_URL.
If gen_image.py doesn't exist yet, print the IMAGE_PROMPT and instruct the user
to upload an image manually and paste the Cloudinary URL back.

## Step 4 — Write the page

Write src/app/<SLUG>/page.js using the article template from
docs/social-autopilot-pipeline.md.

## Step 5 — Write the queue file

Write instagram-queue/<SLUG>.json with dry_run: true.

Caption rules:
- Hook: bodyParagraphs[0] trimmed to ~150 chars
- 2–3 expansion sentences from remaining paragraphs
- CTA: "Link in bio." or "Find them at <place>."
- Hashtags: #drinksfoodlife first, then 8–12 topic tags
- No markdown, 1–2 emojis max, ≤2200 chars total

## Step 6 — Print next steps

Print the curl command. Remind: review the queue file, then flip dry_run to false.
```

### AI image generation script

Create `scripts/gen_image.py`:

```python
#!/usr/bin/env python3
"""Generate an image via DALL-E 3, upload to Cloudinary, print the URL."""

import argparse, os, sys
import httpx
import openai
import cloudinary
import cloudinary.uploader

def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--prompt", required=True)
    parser.add_argument("--slug", required=True)
    args = parser.parse_args()

    cloudinary.config(
        cloud_name=os.environ["CLOUDINARY_CLOUD_NAME"],
        api_key=os.environ["CLOUDINARY_API_KEY"],
        api_secret=os.environ["CLOUDINARY_API_SECRET"],
    )

    client = openai.OpenAI()
    response = client.images.generate(
        model="dall-e-3",
        prompt=args.prompt,
        size="1024x1024",
        quality="standard",
        n=1,
    )
    temp_url = response.data[0].url
    img_bytes = httpx.get(temp_url).content

    result = cloudinary.uploader.upload(
        img_bytes,
        public_id=f"drinksfoodlife/{args.slug}",
        folder="drinksfoodlife",
    )
    print(result["secure_url"])

if __name__ == "__main__":
    main()
```

### Image prompt formula for DFL

```
A [moody / warm / vibrant] photograph of [subject] at [location or setting],
[lighting: golden hour / candlelit / natural daylight],
[composition: close-up / overhead / portrait],
editorial food photography style, film grain, no text.
```

### Content sources for Mode B

| Source | Endpoint | What you get | Auth |
|---|---|---|---|
| **The Cocktail DB** | `thecocktaildb.com/api/json/v1/1/random.php` | Cocktail name, ingredients, instructions, image | None |
| **Open Food Facts** | `world.openfoodfacts.org/cgi/search.pl?search_terms=wine&json=1` | Wine/beer/spirit product data | None |
| **NYC Open Data — Restaurants** | `data.cityofnewyork.us/resource/43nn-pn8j.json` | Latest NYC restaurant inspection grades | None |
| **Guardian Food** | `content.guardianapis.com/food?api-key=test` | Food journalism to riff on | `test` key |
| **Yelp Fusion** | `api.yelp.com/v3/businesses/search?location=Brooklyn&categories=cocktailbars` | Local bar ratings and reviews | Free key |

Best starting pair: **The Cocktail DB** (zero auth) + **NYC Open Data** (zero auth, hyper-local).

### Phase 2 environment variables

```bash
OPENAI_API_KEY=sk-...
CLOUDINARY_CLOUD_NAME=adamaslan
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

**Phase 2 complete.** You're now producing articles in minutes from rough notes.
Caption quality is consistent. You still manually run the curl before anything posts.
Run this for 4–6 weeks and build confidence in the output quality.

---

## Phase 3 — Deploy-Triggered, Fully Automated

**Goal:** push to main → site deploys → Instagram post fires automatically,
with no manual curl needed.

**Adds:** deploy webhook on Vercel/Netlify/GitHub Actions, cron fallback for
missed deploys, optional scraper to surface content ideas on a schedule.

**Prerequisites before enabling:**
- Phase 2 has been running for several weeks
- Caption quality is consistently good enough to post without review
- The social-pr-autopilot backend is deployed to a public host (not localhost)
- `INSTAGRAM_ACCESS_TOKEN` is long-lived (exchange for a 60-day token)

### Trigger: Vercel deploy hook (recommended if DFL is on Vercel)

1. Vercel dashboard → Project → Settings → Git → Deploy Hooks
2. Create hook `social-autopilot` on branch `main` — Vercel gives you a URL
3. In the social-pr-autopilot backend, add the endpoint:

```python
# backend/app/routers/deploy_hook.py
from fastapi import APIRouter, Header, HTTPException, Request
from app.services.instagram import publish
from app.services.queue import find_unposted_slugs, load_payload, mark_posted
import os

router = APIRouter()

@router.post("/vercel-deploy-hook")
async def vercel_deploy_hook(
    request: Request,
    x_webhook_secret: str = Header(None),
):
    if x_webhook_secret != os.environ["SOCIAL_WEBHOOK_SECRET"]:
        raise HTTPException(status_code=401)

    slugs = find_unposted_slugs()       # scans instagram-queue/*.json, dry_run=true
    for slug in slugs:
        payload = load_payload(slug)
        await publish(payload)
        mark_posted(slug)               # sets posted_at, dry_run=false
    return {"posted": slugs}
```

4. In Netlify/Vercel, add a custom header to the outgoing webhook:
   `x-webhook-secret: <value of SOCIAL_WEBHOOK_SECRET>`

### Trigger: GitHub Actions (if no Vercel/Netlify deploy hook available)

```yaml
# .github/workflows/post-on-deploy.yml
name: Post to Instagram on merge to main

on:
  push:
    branches: [main]

jobs:
  social-post:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Trigger social autopilot
        run: |
          curl -s -X POST ${{ secrets.SOCIAL_AUTOPILOT_URL }}/vercel-deploy-hook \
            -H "x-webhook-secret: ${{ secrets.SOCIAL_WEBHOOK_SECRET }}" \
            -H "Content-Type: application/json"
```

Set `SOCIAL_AUTOPILOT_URL` and `SOCIAL_WEBHOOK_SECRET` in GitHub → repo →
Settings → Secrets.

### Cron fallback (for missed deploys)

Vercel does not retry failed webhooks. Add a cron job on the backend host to
catch anything the webhook missed:

```python
# runs every hour via APScheduler or a cron job on the host
async def cron_post_unposted() -> None:
    slugs = find_unposted_slugs()
    for slug in slugs:
        # only post if the article's page.js was committed more than 30 min ago
        # (gives the CDN time to propagate the image)
        if article_is_live_long_enough(slug, min_minutes=30):
            payload = load_payload(slug)
            await publish(payload)
            mark_posted(slug)
```

### Queue state management

`instagram-queue/` is the source of truth. Commit it to the repo.

```python
# backend/app/services/queue.py
import json
from pathlib import Path
from datetime import datetime, timezone

QUEUE_DIR = Path("instagram-queue")

def find_unposted_slugs() -> list[str]:
    return [
        json.loads(f.read_text())["slug"]
        for f in QUEUE_DIR.glob("*.json")
        if _is_unposted(f)
    ]

def _is_unposted(f: Path) -> bool:
    data = json.loads(f.read_text())
    return data.get("dry_run") is True and "posted_at" not in data

def load_payload(slug: str) -> dict:
    return json.loads((QUEUE_DIR / f"{slug}.json").read_text())

def mark_posted(slug: str) -> None:
    f = QUEUE_DIR / f"{slug}.json"
    data = json.loads(f.read_text())
    data["posted_at"] = datetime.now(timezone.utc).isoformat()
    data["dry_run"] = False
    f.write_text(json.dumps(data, indent=2))
```

### Optional: automated content sourcing (Phase 3 extension)

Once Phase 3 is stable, add a scraper that surfaces content ideas on a schedule
without requiring you to prompt it:

```python
# scripts/daily_ideas.py — run via cron at 9am
# Fetches 3 cocktail ideas + 2 local restaurant events and writes them to
# content-ideas/<date>.json for you to review and pick from.

import httpx, json
from datetime import date

def fetch_cocktail_ideas(n: int = 3) -> list[dict]:
    ideas = []
    for _ in range(n):
        r = httpx.get("https://www.thecocktaildb.com/api/json/v1/1/random.php")
        d = r.json()["drinks"][0]
        ideas.append({
            "title": d["strDrink"],
            "ingredients": [d[f"strIngredient{i}"] for i in range(1, 6) if d.get(f"strIngredient{i}")],
            "instructions": d["strInstructions"],
            "image_url": d["strDrinkThumb"],
        })
    return ideas

if __name__ == "__main__":
    ideas = fetch_cocktail_ideas()
    out = Path("content-ideas") / f"{date.today()}.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(ideas, indent=2))
    print(f"Wrote {len(ideas)} ideas to {out}")
```

You review `content-ideas/<date>.json`, pick one, and run `/dfl-article --source
content-ideas/<date>.json --index 0` — still human-in-the-loop on the creative
choice, automated on the fetch.

### Phase 3 additional environment variables

```bash
# In social-pr-autopilot backend .env
INSTAGRAM_ACCESS_TOKEN=...
INSTAGRAM_BUSINESS_ACCOUNT_ID=...
INSTAGRAM_PUBLIC_BASE_URL=https://drinksfoodlife.com
SOCIAL_WEBHOOK_SECRET=<openssl rand -hex 32>
```

### Phase 3 failure modes

| Failure | Mitigation |
|---|---|
| Backend down when deploy fires | Cron fallback catches it within the hour |
| Double-post on re-deploy | `posted_at` in queue file blocks re-processing |
| Image not yet on CDN | 30-min `article_is_live_long_enough` guard in cron |
| Instagram token expired | Refresh 60-day token monthly; set a calendar reminder |
| Bad caption slips through | Add a `caption_approved: true` flag — cron only posts approved items |

---

## Cheatsheet by phase

### Phase 1 — fully manual

```
# write page, push, upload image to Cloudinary
# write instagram-queue/<slug>.json by hand with dry_run: true
# review it
# set dry_run: false
cd social-pr-autopilot/backend && uvicorn app.main:app --reload
curl -X POST http://localhost:8000/publish -d @instagram-queue/<slug>.json
```

### Phase 2 — Claude-assisted

```
# in Claude Code chat:
/dfl-article
TITLE: ...
SLUG: ...
BODY: <your rough notes>
IMAGE PROMPT: <visual description>

# Claude writes page.js and instagram-queue/<slug>.json
# review both files
# flip dry_run: false
curl -X POST http://localhost:8000/publish -d @instagram-queue/<slug>.json
```

### Phase 3 — automated

```
git push origin main
# deploy hook fires → backend finds dry_run=true queue files → posts → marks done
# cron runs hourly as fallback
```

---

## Environment variables by phase

| Variable | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|
| `INSTAGRAM_ACCESS_TOKEN` | ✓ | ✓ | ✓ |
| `INSTAGRAM_BUSINESS_ACCOUNT_ID` | ✓ | ✓ | ✓ |
| `INSTAGRAM_PUBLIC_BASE_URL` | ✓ | ✓ | ✓ |
| `OPENAI_API_KEY` | — | ✓ | ✓ |
| `CLOUDINARY_CLOUD_NAME` | manual upload | ✓ | ✓ |
| `CLOUDINARY_API_KEY` | manual upload | ✓ | ✓ |
| `CLOUDINARY_API_SECRET` | manual upload | ✓ | ✓ |
| `SOCIAL_WEBHOOK_SECRET` | — | — | ✓ |
| `SOCIAL_AUTOPILOT_URL` | — | — | ✓ |

---

## Related files

- [articles.csv](../articles.csv) — existing article archive
- [chatbot-comparison.md](chatbot-comparison.md) — prior AI tooling notes
- ttb8 [auto-social-on-deploy.md](../../ttb8/docs/agent-guides/auto-social-on-deploy.md) — Netlify variant of the deploy hook (same pattern)
