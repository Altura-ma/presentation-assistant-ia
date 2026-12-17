import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { canvaDesignUrl } from './src/canva-link.js';

export function canvaServer() {
  let context;
  let editor;
  let projection;
  let sourceId;
  let copyId;
  let busy = false;
  const designId = (url) => new URL(url).pathname.split('/')[2];

  async function connect(url) {
    const design = canvaDesignUrl(url);
    if (!design) throw new Error('Lien Canva invalide.');
    if (!context) {
      context = await chromium.launchPersistentContext(resolve('.canva-profile'), {
        channel: 'chrome', headless: false, viewport: null,
      });
    }
    sourceId = designId(design);
    editor = await context.newPage();
    await editor.goto(design);
    await editor.getByRole('menuitem', { name: 'Fichier', exact: true }).waitFor({ timeout: 180000 });
    await editor.getByRole('menuitem', { name: 'Fichier', exact: true }).click();
    const newTab = context.waitForEvent('page', { timeout: 30000 }).catch(() => null);
    await editor.getByText('Dupliquer', { exact: true }).click();
    const duplicate = await newTab;
    if (duplicate) editor = duplicate;
    await editor.waitForURL((candidate) => candidate.pathname.startsWith('/design/')
      && designId(candidate.href) !== sourceId, { timeout: 30000 });
    copyId = designId(editor.url());
    projection = await context.newPage();
    await projection.goto(editor.url());
    await projection.getByRole('menuitem', { name: 'Présenter', exact: true }).waitFor({ timeout: 60000 });
    await projection.getByRole('menuitem', { name: 'Présenter', exact: true }).click();
    await projection.getByRole('button', { name: 'Quitter le plein écran', exact: true }).waitFor({ timeout: 30000 });
    return { copyUrl: editor.url() };
  }

  async function replace(before, after) {
    if (!editor || !projection || !copyId || copyId === sourceId
      || designId(editor.url()) !== copyId || designId(projection.url()) !== copyId) {
      throw new Error('Connecte d’abord une copie Canva.');
    }
    if (!before?.trim() || !after?.trim() || before === after) throw new Error('Indique deux textes différents.');
    const file = editor.getByRole('menuitem', { name: 'Fichier', exact: true });
    const search = editor.getByRole('textbox', { name: 'Rechercher', exact: true });
    if (!await search.isVisible()) {
      await file.click();
      await editor.getByRole('menuitem', { name: /Chercher et remplacer du texte/ }).click();
    }
    await search.fill('');
    await search.fill(before);
    await editor.getByText('1/1', { exact: true }).waitFor({ timeout: 5000 });
    await editor.getByRole('textbox', { name: 'replace', exact: true }).fill(after);
    const screen = projection.getByRole('main').filter({
      has: projection.getByRole('button', { name: 'Quitter le plein écran', exact: true }),
    });
    const started = Date.now();
    await editor.getByRole('button', { name: 'Remplacer', exact: true }).click();
    await screen.getByText(after, { exact: true }).waitFor({ timeout: 15000 });
    return { observedMs: Date.now() - started, copyUrl: editor.url() };
  }

  return {
    name: 'local-canva',
    configureServer(server) {
      server.middlewares.use('/api/canva', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        if (req.method !== 'POST' || (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`)) {
          res.statusCode = 403;
          res.end(JSON.stringify({ error: 'Requête refusée.' }));
          return;
        }
        if (busy) {
          res.statusCode = 409;
          res.end(JSON.stringify({ error: 'Opération Canva en cours.' }));
          return;
        }
        busy = true;
        try {
          let body = '';
          for await (const chunk of req) {
            body += chunk;
            if (body.length > 8192) throw new Error('Requête trop grande.');
          }
          const input = JSON.parse(body);
          const result = input.action === 'connect' ? await connect(input.url)
            : input.action === 'replace' ? await replace(input.before, input.after)
              : (() => { throw new Error('Action inconnue.'); })();
          res.end(JSON.stringify(result));
        } catch (error) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: error.message }));
        } finally { busy = false; }
      });
    },
  };
}
