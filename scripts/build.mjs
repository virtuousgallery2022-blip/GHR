import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = packageRoot;
const siteRoot = path.resolve(process.env.SITE_ROOT || path.join(packageRoot, "dist"));
// Search Console is configured for the production domain. Keep the canonical
// host aligned with it unless a preview build explicitly supplies SITE_URL.
const siteUrl = (process.env.SITE_URL || "https://goldenhutresort.com").replace(/\/+$/, "");
const imageUrl = `${siteUrl}/assets/enhanced/hero-pool-enhanced.png`;

const pages = [
  ["index.html", "/", "Golden Hut Resort Puranpur | Pilibhit Tiger Reserve", "Stay at Golden Hut Resort near Puranpur and Pilibhit Tiger Reserve. Enjoy thatched cottages, a pool, two room choices and safari planning."],
  ["resort.html", "/resort/", "Golden Hut Resort Rooms near Pilibhit | Standard & Premium", "Compare Standard and Premium rooms at Golden Hut Resort near Pilibhit Tiger Reserve, with cottages, gardens and a private pool."],
  ["safari.html", "/safari/", "Pilibhit Tiger Reserve Safari Planning | Golden Hut", "Plan a Pilibhit Tiger Reserve safari from Golden Hut Resort near Puranpur with simple steps and official booking guidance."],
  ["reserve.html", "/reserve/", "Pilibhit Tiger Reserve near Puranpur | Chuka & Sharda", "Learn about Pilibhit Tiger Reserve, Chuka Beach, Sharda Sagar and the Terai landscape before your Golden Hut stay."],
  ["nearby.html", "/nearby/", "Places near Pilibhit Tiger Reserve | Chuka & More", "Find nearby places around Puranpur and Pilibhit, including Chuka Beach, Sharda Sagar, Bifurcation and Mahof."],
  ["gallery.html", "/gallery/", "Golden Hut Resort Photos | Rooms, Pool & Pilibhit", "See Golden Hut Resort photos of rooms, pool, gardens, cottages and nearby Pilibhit Tiger Reserve landscapes."],
  ["contact.html", "/contact/", "Contact Golden Hut Resort Puranpur | Rooms & Safari", "Contact Golden Hut Resort near Puranpur for Standard or Premium room availability and Pilibhit safari planning."],
];

const schema = (url, title, description, isHome) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": isHome ? "Resort" : "WebPage",
      "@id": `${url}#page`,
      name: title,
      description,
      url,
      image: imageUrl,
      ...(isHome ? {
        telephone: "+91 89547 97115",
        email: "Goldenhutresortghr@gmail.com",
        address: { "@type": "PostalAddress", addressLocality: "Puranpur", addressRegion: "Uttar Pradesh", addressCountry: "IN" }
      } : {})
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [{ "@type": "ListItem", position: 1, name: "Golden Hut Resort", item: `${siteUrl}/` }, ...(isHome ? [] : [{ "@type": "ListItem", position: 2, name: title, item: url }])]
    }
  ]
});

if (sourceRoot !== siteRoot) {
  await fs.rm(siteRoot, { recursive: true, force: true });
  await fs.mkdir(siteRoot, { recursive: true });
  for (const file of ["index.html", "styles.css", "script.js", "favicon.svg"]) {
    await fs.copyFile(path.join(sourceRoot, file), path.join(siteRoot, file));
  }
  await fs.cp(path.join(sourceRoot, "assets"), path.join(siteRoot, "assets"), { recursive: true, force: true });
  const routeNames = ["resort", "safari", "reserve", "nearby", "gallery", "contact"];
  for (const slug of routeNames) {
    let html = await fs.readFile(path.join(sourceRoot, `${slug}.html`), "utf8");
    html = html
      .replace(/(href|src)="(styles\.css|script\.js|favicon\.svg|assets\/)/g, '$1="../$2')
      .replace(/href="index\.html"/g, 'href="../"')
      .replace(/href="(resort|safari|reserve|nearby|gallery|contact)\.html"/g, 'href="../$1/"');
    const outputDir = path.join(siteRoot, slug);
    await fs.mkdir(outputDir, { recursive: true });
    await fs.writeFile(path.join(outputDir, "index.html"), html);
  }
  let home = await fs.readFile(path.join(siteRoot, "index.html"), "utf8");
  home = home.replace(/href="(resort|safari|reserve|nearby|gallery|contact)\.html"/g, 'href="$1/"');
  await fs.writeFile(path.join(siteRoot, "index.html"), home);
}

for (const [relativePath, route, title, description] of pages) {
  const file = path.join(siteRoot, relativePath === "index.html" ? relativePath : `${relativePath.replace(/\.html$/, "")}/index.html`);
  let html = await fs.readFile(file, "utf8");
  const canonical = `${siteUrl}${route}`;
  html = html
    .replace(/\s*<link rel="canonical"[^>]*>/gi, "")
    .replace(/\s*<meta property="og:[^"]+"[^>]*>/gi, "")
    .replace(/\s*<meta name="twitter:[^"]+"[^>]*>/gi, "")
    .replace(/\s*<script type="application\/ld\+json" data-seo-schema>[\s\S]*?<\/script>/gi, "");
  const seo = `\n<link rel="canonical" href="${canonical}">\n<meta property="og:type" content="website">\n<meta property="og:title" content="${title}">\n<meta property="og:description" content="${description}">\n<meta property="og:url" content="${canonical}">\n<meta property="og:image" content="${imageUrl}">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${title}">\n<meta name="twitter:description" content="${description}">\n<meta name="twitter:image" content="${imageUrl}">\n<script type="application/ld+json" data-seo-schema>${JSON.stringify(schema(canonical, title, description, route === "/"))}</script>`;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`).replace(/<meta name="description"[^>]*>/i, `<meta name="description" content="${description}">`).replace(/<img\b(?![^>]*\bdecoding=)[^>]*>/gi, (tag) => tag.replace(/\s*\/?>$/, ` decoding="async">`)).replace("</head>", `${seo}\n</head>`);
  html = html.replace(/(href="(?:\.\.\/)?(?:resort|safari|reserve|nearby|gallery|contact))\/index\.html"/g, "$1/\"");
  await fs.writeFile(file, html);
}

const robots = `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`;
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([, route]) => `  <url><loc>${siteUrl}${route}</loc></url>`).join("\n")}\n</urlset>\n`;
await fs.writeFile(path.join(siteRoot, "robots.txt"), robots);
await fs.writeFile(path.join(siteRoot, "sitemap.xml"), sitemap);
console.log(`SEO metadata generated for ${pages.length} pages at ${siteRoot}`);
