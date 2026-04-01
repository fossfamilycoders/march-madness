# March Madness Explorer

A website for browsing NCAA March Madness tournament history from 1985 to 2025. Look up brackets from any year, explore how each seed performs, read about famous upsets, and answer questions like "how often do #1 seeds make the Final Four?"

**Live site:** [madness.fosscoders.org](https://madness.fosscoders.org)

## Features

- **Brackets by Year** — Browse any tournament from 1985–2025. See the Final Four teams, their seeds and regions, the champion, score, and historical notes.
- **Seed Stats** — Click any seed (#1–#16) to see progress bars for how often that seed advances through each round, plus championship counts.
- **Ask a Question** — 12 pre-built questions with detailed answers pulled from the data (e.g. "Has a #16 seed ever beaten a #1 seed?").
- **Famous Upsets** — Every 16-over-1 and 15-over-2 upset, plus other historic moments.
- **Fun Facts** — 12 interesting stats about tournament history.

## Project Structure

```
march-madness/
├── index.html   — Main page layout and structure
├── styles.css   — All styling (dark theme, responsive)
├── data.js      — Tournament data (1985–2025) as a JS object
├── app.js       — All interactive logic (navigation, rendering, Q&A)
└── README.md
```

## Running Locally

No build step needed. Just open `index.html` in a browser:

- Double-click the file in Finder, or
- Right-click in VS Code → "Reveal in Finder" → double-click, or
- From the terminal: `open index.html`

## Deploying to Cloudflare Pages

The site is hosted on Cloudflare Pages with a custom domain at `madness.fosscoders.org`.

### Deploy an update

From the `emersons_first_ipad_app` directory, run:

```
npx wrangler pages deploy march-madness --project-name march-madness --commit-dirty=true
```

The update goes live in seconds at both:
- https://march-madness.pages.dev
- https://madness.fosscoders.org

### First-time setup (already done)

For reference, the initial setup was:

1. `npx wrangler login` — Authenticate with Cloudflare
2. `npx wrangler pages project create march-madness --production-branch main` — Create the project
3. Add custom domain `madness.fosscoders.org` via the Cloudflare dashboard (Workers & Pages → march-madness → Custom domains)

## Updating the Data

Tournament data lives in `data.js`. To add a new year, add an entry to the `tournamentsByYear` array following the existing format:

```js
{
    "year": 2026,
    "finalFour": [
        { "team": "Team Name", "seed": 1, "region": "East" },
        // ... 3 more teams
    ],
    "champion": { "team": "Team Name", "seed": 1 },
    "runnerUp": { "team": "Team Name", "seed": 2 },
    "score": "75-70",
    "notes": "Interesting facts about this tournament."
}
```

Then redeploy with the command above.
