# Search Console analysis and SEO changes

Source exports: the attached Google Search Console CSV files, filtered to Web search and “Last 3 months”. The chart export covers 4 November 2026 to 30 December 2026.

## What the data says

- The site received 33 clicks from 975 impressions in the daily chart export.
- India generated 31 clicks from 887 impressions. This is the main audience to serve first.
- Mobile generated 24 clicks from 803 impressions, about 82% of all impressions. Mobile readability and fast image loading are the first performance priorities.
- The homepage generated 29 clicks from 938 impressions, but its 3.09% CTR leaves room to improve the title, description and first-screen message.
- Branded searches are the strongest discovery pattern: “golden hut resort” (149 impressions, position 4.48), “golden hut pilibhit” (126 impressions, position 6.13), and “golden hut resort pilibhit” (67 impressions, position 5.07).
- “golden hut resort photos” produced 58 impressions at position 7.76 with no clicks. The gallery now uses “Golden Hut Resort Photos” in its title, heading and introductory copy.
- “golden hut resort puranpur” produced 31 impressions at position 7.26 with no clicks. Puranpur is now used more clearly in the homepage and nearby-places copy.
- Non-homepage data is still small. The reserve page has not yet built enough impressions to make a reliable content decision, so changes there remain conservative.
- Search appearance had no rows in the export. No special-search feature is claimed or added from that file.

## Changes made

1. Fixed the production canonical host in `scripts/build.mjs` from the temporary preview host to `https://goldenhutresort.com`. A `SITE_URL` environment variable can still override it for a preview.
2. Rewrote page titles and meta descriptions around the terms already appearing in Search Console: Golden Hut Resort, Pilibhit, Puranpur, Standard/Premium rooms, photos, Chuka and Sharda.
3. Added clearer visible wording on the homepage, gallery and nearby-places page so the search snippet and the page experience agree.
4. Kept the current visual design and room/resort functionality intact.
5. Kept mobile-friendly image behavior: the hero image is eager for the first screen and below-the-fold images remain lazy-loaded with descriptive alt text.

## Next steps after deployment

- Deploy this package to the production Netlify site connected to `goldenhutresort.com`.
- In Search Console, inspect the URL-prefix property for `https://goldenhutresort.com/` and submit the generated `/sitemap.xml`.
- Request indexing for the homepage and gallery after deployment.
- Recheck CTR and query data after at least 28 days. Do not judge the small page reports until they have enough impressions.
