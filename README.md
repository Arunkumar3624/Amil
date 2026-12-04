# Hotel Amil landing page

## Deploy on Render

Create a **Static Site** from this repository and the `main` branch:

- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Environment variable: `VITE_SITE_URL=https://<your-service-name>.onrender.com`

Set `VITE_SITE_URL` to the exact HTTPS URL Render assigns to the static site. The build uses it for the canonical URL, social previews, structured data, `robots.txt`, sitemap, and `llms.txt`. If it is not set, the build uses `https://amil.onrender.com`.

No custom domain is required. If Render assigns a different service URL, set that exact URL in the environment variable and redeploy.
