# Guga Katsiashvili — repository portfolio

A dependency-free, responsive static website showing the public repositories of
[gugakatsi](https://github.com/gugakatsi). It includes a real project snapshot,
selected work, search, category/language filters, sorting, a light/dark theme
and optional visitor analytics. No framework or backend is required.

## Run locally

Open `index.html` directly, or run:

```sh
python3 -m http.server 8000
```

Visit http://localhost:8000. Local previews do not send analytics.

## Customize

- `config.js`: selected projects, display names, categories, optional editorial descriptions, and analytics token.
- `repo-data.js`: generated metadata snapshot. Do not edit by hand.
- `styles.css`: colors, typography and layout.
- `assets/avatar.png`: public GitHub avatar at the time the portfolio was generated.

The default display excludes forks and the profile/website repositories. The
Show forks control includes forks. Unconfigured future repositories use their
real GitHub name, description, language, and an Other category.

Refresh metadata at any time with Node.js 20+:

```sh
node scripts/sync-repos.mjs
```

No token is required for occasional public API requests; the optional
`GITHUB_TOKEN` environment variable is for build-time API authentication only.
Never commit it or add it to frontend files.

## Publish on GitHub Pages

Create a public repository named **gugakatsi.github.io** and push these files to
its `main` branch. With GitHub CLI:

```sh
git init -b main
git add .
git commit -m "Add repository portfolio"
gh auth login
gh repo create gugakatsi.github.io --public --source=. --push
```

Open the repository's **Settings → Pages**. Under Build and deployment,
choose **GitHub Actions** as the source. Run the included
**Deploy portfolio to GitHub Pages** workflow from the Actions tab if it has not
already run. The website URL will be:

https://gugakatsi.github.io/

The workflow fetches fresh public repository metadata on deployments and once
a day (subject to GitHub Actions scheduling). If the GitHub API is unavailable,
it publishes the bundled snapshot instead. It deploys only the static files.

Alternatively choose **Deploy from a branch → main → / (root)** for a simple
branch deployment without daily regeneration. In that mode refresh the
snapshot manually and commit/push it to update the site.

## Enable visitor analytics (Cloudflare Web Analytics)

Your Cloudflare public beacon token is configured in `config.js`. Tracking
starts once the site is deployed and a visitor loads the HTTPS page. To change
accounts or configure a fresh copy:

1. Sign in at https://dash.cloudflare.com/ and open **Web Analytics**.
2. Add the hostname `gugakatsi.github.io` as a site. No DNS transfer is needed.
3. Under the site's management settings, copy the JavaScript snippet. It
   contains a public site token in `data-cf-beacon`.
4. Open `config.js` and set `analyticsToken` to the token in that snippet.
   Do not use a Cloudflare API key or any private credential.
5. Commit/push and wait for the Pages deployment.

The site loads Cloudflare's analytics beacon only when a token is configured
and the page is hosted over HTTPS, excluding local previews. Do not add a
second copy of the snippet to the HTML. View page views and visits in the
Cloudflare Web Analytics dashboard. Some browser privacy settings and blockers
can prevent measurement; reports are not exact counts of unique individuals.

For official setup guidance:
https://developers.cloudflare.com/web-analytics/get-started/

## Data and privacy

The repository index uses bundled public GitHub metadata; visitors don't call
the GitHub API directly. The site stores only the selected color theme in
browser local storage. If configured, Cloudflare collects web traffic
analytics as a third-party service and the footer displays a disclosure.
Review your analytics configuration and applicable privacy requirements
before enabling it.
