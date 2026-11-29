# Deploy

The site is static. Any host works; the intended host is Cloudflare Pages because
it is free, supports private repositories, and offers unlimited static requests.

The custom domain is **deferred**. Everything below works on the generated
`*.pages.dev` URL first, and the domain is a later, isolated step.

## 0. Note on GitHub Actions

GitHub Actions is currently blocked at the account level (billing / spending
limit), so the committed CI and deploy workflows will not start yet. This does
not block deployment: the Cloudflare Pages dashboard builds the site itself.

## 1. Build

```bash
npm run build
npm run verify
```

Output: `dist/`. No install step, no lockfile, no server runtime.

## 2. Cloudflare Pages (recommended)

Dashboard path:

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
2. Select `Zeusse-Neumbi/portfolio`.
3. Framework preset: **None**.
4. Build command: `npm run build`.
5. Build output directory: `dist`.
6. Save and deploy. Record the `https://<project>.pages.dev` URL.

CLI path:

```bash
npx wrangler pages deploy dist --project-name zeusse-neumbi
```

`npx` requires a network install; the dashboard path does not.

## 3. Enable indexing

1. Cloudflare → the zone → Caching → Configuration → **Crawler Hints: On**
   (this drives IndexNow).
2. Submit `https://<project>.pages.dev/sitemap.xml` to Google Search Console and
   Bing Webmaster Tools once the domain exists.
3. `robots.txt` already points at `https://zeusse-neumbi.me/sitemap.xml`. Update
   it if the canonical host changes before the domain is purchased.

## 4. Domain cutover (only when ready — H-16)

1. Buy `zeusse-neumbi.me` (Namecheap, roughly $11 first year). Enable WhoisGuard.
2. Add the zone to Cloudflare and replace the registrar nameservers.
3. Pages → project → Custom domains → add `zeusse-neumbi.me` and `www`.
   Cloudflare issues the certificate.
4. Email Routing: `hello@` and `contact@` → personal inbox. Publish MX/SPF/DKIM.
5. Bluesky: set the handle to `zeusse-neumbi.me` with an `_atproto` TXT record.
6. Update `src/data/identity.json` (email) and rebuild.
7. Submit the sitemap; request indexing for `/` and `/work/`.

## 5. Rollback

Cloudflare Pages keeps every deployment. Rollback is:

1. Workers & Pages → the project → Deployments.
2. Select the previous successful deployment → **Rollback**.

This takes under two minutes and does not require git.

## 6. Alternative hosts

| Host | Fit |
|---|---|
| GitHub Pages | Works if the repository is public. 1 GB site, 100 GB/month soft bandwidth |
| Netlify | Credit-based free tier; not recommended |
| Vercel | Fine for static, but adds nothing here |

`dist/` is host-agnostic. `public/_headers` is read by Cloudflare Pages and
Netlify; other hosts ignore it.
