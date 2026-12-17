import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';

export async function replaceProjectedNumber({
  editor,
  projection,
  copyDesignId,
  originalDesignId,
  page,
  before,
  after,
  unit = '',
}) {
  const isCopy = (url) => {
    if (!url) return false;
    const { origin, pathname } = new URL(url);
    return origin === 'https://www.canva.com' && pathname.split('/')[2] === copyDesignId
      && pathname.startsWith('/design/');
  };
  const [editorUrl, projectionUrl] = await Promise.all([editor.url(), projection.url()]);
  if (!copyDesignId || !originalDesignId || copyDesignId === originalDesignId
    || editor.id === projection.id || !isCopy(editorUrl) || !isCopy(projectionUrl)) {
    throw new Error('Ouvrir la même copie Canva dans deux onglets distincts.');
  }

  const numeric = /^-?\d+(?:[,.]\d+)?$/;
  if (!Number.isInteger(page) || page < 1 || typeof before !== 'string' || typeof after !== 'string'
    || !numeric.test(before) || !numeric.test(after) || before === after) {
    throw new Error('Indiquer une page et deux nombres différents, sans unité.');
  }

  const expected = (value) => [value, unit].filter(Boolean).join(' ');
  const present = projection.playwright;
  const exitFullscreen = present.getByRole('button', { name: 'Quitter le plein écran', exact: true });
  const screen = present.getByRole('main').filter({ has: exitFullscreen });
  const counter = screen.getByRole('button', { name: new RegExp(`^Aller à la page ${page} / \\d+$`) });
  await counter.waitFor({ state: 'visible', timeoutMs: 5000 });

  const prior = screen.getByText(expected(before), { exact: true });
  const updated = screen.getByText(expected(after), { exact: true });
  if (await prior.count() !== 1 || !await prior.isVisible() || await updated.count() !== 0) {
    throw new Error('La page projetée doit afficher une occurrence unique de la valeur initiale.');
  }

  const view = editor.playwright;
  const search = view.getByRole('textbox', { name: 'Rechercher', exact: true });
  if (!await search.isVisible()) {
    await view.getByRole('menuitem', { name: 'Fichier', exact: true }).click();
    await view.getByRole('menuitem', { name: /Chercher et remplacer du texte/ }).click();
  }

  const unique = view.getByText('1/1', { exact: true });
  await search.fill('');
  await unique.waitFor({ state: 'hidden', timeoutMs: 5000 });
  await search.fill(before);
  await unique.waitFor({ state: 'visible', timeoutMs: 5000 }).catch(() => {
    throw new Error('Canva doit trouver une occurrence unique dans la copie.');
  });
  await view.getByRole('textbox', { name: 'replace', exact: true }).fill(after);

  const started = Date.now();
  await view.getByRole('button', { name: 'Remplacer', exact: true }).click();
  try {
    await updated.waitFor({ state: 'visible', timeoutMs: 15000 });
    if (await prior.count() !== 0 || !await counter.isVisible()) {
      throw new Error('La page ou la valeur projetée diffère du résultat attendu.');
    }
  } catch (error) {
    throw new Error('Remplacement envoyé à Canva, propagation non confirmée. Examiner la copie avant toute relance.', { cause: error });
  }

  return { page, before: expected(before), after: expected(after), observedAfterMs: Date.now() - started };
}

const options = Object.fromEntries(
  ['browser', 'editor-tab', 'projection-tab', 'copy-id', 'original-id', 'page', 'before', 'after', 'unit']
    .map((name) => [name, { type: 'string' }]),
);

const usage = `Usage: node prototype/canva-replace-number.mjs --browser ID --editor-tab ID
  --projection-tab ID --copy-id ID --original-id ID --page N
  --before NUMBER --after NUMBER [--unit UNIT]

Imprime la commande JavaScript à exécuter dans le navigateur connecté de Codex.`;

function main() {
  const { values } = parseArgs({ options: { ...options, help: { type: 'boolean' } } });
  if (values.help) {
    console.log(usage);
    return;
  }

  const missing = Object.keys(options).filter((name) => name !== 'unit' && !values[name]);
  if (missing.length) throw new Error(`Paramètres manquants : ${missing.join(', ')}`);

  const config = {
    browser: values.browser,
    editorTab: values['editor-tab'],
    projectionTab: values['projection-tab'],
    copyDesignId: values['copy-id'],
    originalDesignId: values['original-id'],
    page: Number(values.page),
    before: values.before,
    after: values.after,
    unit: values.unit ?? '',
  };

  console.log(`{
  const config = ${JSON.stringify(config, null, 2)};
  const browser = await agent.browsers.get(config.browser);
  await browser.nameSession('🧪 Correction Canva');
  const editor = await browser.tabs.get(config.editorTab);
  const projection = await browser.tabs.get(config.projectionTab);
  ${replaceProjectedNumber.toString()}
  nodeRepl.write(await replaceProjectedNumber({ ...config, editor, projection }));
}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
