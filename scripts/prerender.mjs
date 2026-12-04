import { createElement, StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const vite = await createServer({
  configFile: path.join(projectRoot, 'vite.config.ts'),
  root: projectRoot,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx');
  const markup = renderToString(createElement(StrictMode, null, createElement(App)));
  const indexPath = path.join(projectRoot, 'dist', 'index.html');
  const html = await readFile(indexPath, 'utf8');
  const emptyRoot = '<div id="root"></div>';

  if (!html.includes(emptyRoot)) {
    throw new Error('Could not find the empty React root in dist/index.html');
  }

  await writeFile(indexPath, html.replace(emptyRoot, `<div id="root">${markup}</div>`));
  console.log('Prerendered landing page into dist/index.html');
} finally {
  await vite.close();
}
