# Golden Hut Resort file structure

The project is intentionally separated into editable source, generated output, server code and database files.

```text
golden-hut-resort-netlify-git/
├── index.html ... contact.html  # Editable pages at the package root
├── styles.css, script.js        # Shared front end
├── assets/                       # All website images and logo
├── dist/                        # Generated deploy folder
├── netlify/functions/           # Server-only contact API
├── netlify/database/migrations/ # Netlify Database schema
├── scripts/                    # Build and SEO tooling
├── package.json
├── netlify.toml
└── .env.example
```

Run `npm run build` after changing the root pages or assets. This refreshes `dist/` for Netlify deployment.
