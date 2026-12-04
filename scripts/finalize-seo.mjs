import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const distDirectory = path.join(projectRoot, 'dist');
const configuredUrl = process.env.VITE_SITE_URL || 'https://amil.onrender.com';
const siteUrl = new URL(configuredUrl);

if (
  siteUrl.protocol !== 'https:' ||
  siteUrl.pathname !== '/' ||
  siteUrl.search ||
  siteUrl.hash ||
  siteUrl.username ||
  siteUrl.password
) {
  throw new Error('VITE_SITE_URL must be an HTTPS origin without a path, query, or fragment.');
}

for (const fileName of ['index.html', 'robots.txt', 'sitemap.xml', 'llms.txt']) {
  const filePath = path.join(distDirectory, fileName);
  const content = await readFile(filePath, 'utf8');

  if (!content.includes('__SITE_URL__')) {
    throw new Error(`Missing __SITE_URL__ placeholder in dist/${fileName}`);
  }

  await writeFile(filePath, content.replaceAll('__SITE_URL__', siteUrl.origin));
}

console.log(`Generated SEO URLs for ${siteUrl.origin}`);
