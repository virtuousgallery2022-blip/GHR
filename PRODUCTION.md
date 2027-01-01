# Golden Hut Resort production checklist

## What this project is

The website is a buildless static HTML/CSS/JavaScript site. It is not Next.js, React or Vite. Editable pages and assets live at the package root; the build script copies them into `dist/`, generates SEO files, and Netlify publishes `dist/`.

## Netlify deployment

1. Create a new Netlify site and connect this repository.
2. Set the build command to `npm run build` and publish directory to `dist`. `netlify.toml` already contains these settings.
3. In Netlify, open **Data & Storage → Database** and create a Netlify Database. Netlify automatically provides the database connection to Functions and applies migrations from `netlify/database/migrations/` during deploy.
4. Add `RATE_LIMIT_SALT` from `.env.example` in Netlify Site configuration. It is recommended for a stable, rotatable rate-limit salt; if omitted, the Function falls back to the server-only `NETLIFY_DB_URL`. Never commit `.env`, database URLs or passwords.
5. Set `SITE_URL` to `https://goldenhutresort.com` (or the final HTTPS domain you actually use) and redeploy. If an old `SITE_URL` value is already present in Netlify, update it; the build uses it for canonical URLs, Open Graph URLs, `robots.txt` and `sitemap.xml`.
6. Keep the Netlify Function deployed from `netlify/functions/contact.cjs`.

## Netlify Forms fallback

The contact form is declared with `data-netlify="true"` and is detected as the `contact` form. The browser tries the database Function first; if it returns a server error, the same enquiry is submitted to native Netlify Forms. View fallback submissions under the site's **Forms** tab. Do not disable form detection.

## Netlify Database contact form

1. Create the database from **Data & Storage → Database**, or run `netlify database init` after linking the site.
2. Deploy this repository. Netlify applies `netlify/database/migrations/202612020001_create_contact_inquiries.sql` automatically.
3. Add a long random `RATE_LIMIT_SALT` as a Netlify environment variable. Netlify Database access stays server-side inside the Function.
4. Test the form at `/contact/`. The form shows success and error messages; the database table can be reviewed from Netlify Database tools.

## Local checks

```bash
npm run build
```

For a local Netlify Function preview, install the Netlify CLI separately and run `netlify dev` after setting local values in an untracked `.env` file. Do not use production credentials for casual local testing.

## Google Analytics 4 and Search Console

GA4 and Search Console are intentionally not claimed as configured. After the owner creates the properties:

- GA4: add the Google-provided `gtag.js` snippet to the `<head>` of each page, or add it through a consent-aware tag manager. Do not add a guessed measurement ID.
- Search Console: verify the final domain using DNS or the HTML meta-tag method provided by Google. Then submit `/sitemap.xml` and inspect the canonical URLs.

## Final production checks

- Test the contact form with valid, invalid, honeypot and repeated submissions.
- Confirm a row is created in Netlify Database without exposing `ip_hash` or database credentials to the browser.
- Test the site on a narrow mobile viewport, run Lighthouse, check all navigation links, and confirm `robots.txt`, `sitemap.xml`, canonical tags and social previews use the final domain.
