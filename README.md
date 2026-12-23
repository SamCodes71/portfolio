# Samarth Dubey — Games & Good Pixels

A responsive retro-style portfolio with a playable browser mini-game. The projects section fetches Samarth's latest public, non-fork GitHub repositories at page load, so newly created public repos appear automatically without editing the site.

The browser reads repository names, descriptions, languages, topics, update dates, and links from GitHub's public API. No API key, build step, or backend is required. If GitHub is unavailable or rate-limits the request, the page shows a retry option and a direct link to the repositories.

## Local preview

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`. Internet access is needed for the live GitHub project list; the rest of the page works locally.

## GitHub Pages deployment

The included `.github/workflows/pages.yml` publishes the static site whenever changes are pushed to `main`.

1. In the repository, open **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.
3. Push to `main`, or run **Deploy portfolio to GitHub Pages** from the **Actions** tab.
4. Open the Pages URL shown in the workflow's deployment summary.

No separate Render service or environment variables are needed for this static site.
