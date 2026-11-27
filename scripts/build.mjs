import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const links = {
  sram: 'https://support.sram.com/hc/en-us/articles/6087997539099-Are-the-front-and-rear-derailleur-batteries-interchangeable',
  product: 'https://alltoo.cc/products/sram-axs-battery-replacement',
  contact: 'https://alltoo.cc/pages/contact',
};

const interfaces = {
  'removable-axs': 'Removable AXS battery',
  'coin-cell': 'CR2032 coin cell',
};
const fits = {
  unverified: 'Fit unverified',
  'different-interface': 'Different battery interface',
  'observed-fit': 'Fit observed on a listed setup',
  'observed-interference': 'Interference observed on a listed setup',
  'mixed-results': 'Results vary by setup',
};
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const present = value => typeof value === 'string' && value.trim().length > 0;
const day = value => present(value) && /^\d{4}-\d{2}-\d{2}$/.test(value);
const https = value => {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
};

export function validate(data) {
  if (data?.schemaVersion !== 1 || !day(data.revision) || !present(data.battery) ||
      !Array.isArray(data.records) || !data.records.length) {
    throw new Error('Invalid compatibility data header');
  }
  const ids = new Set();
  for (const row of data.records) {
    const { modelId, name, aliases, interface: kind, fit, note, source, tests } = row;
    if (!/^[A-Z0-9]+(?:-[A-Z0-9]+)+$/.test(modelId) || ids.has(modelId) ||
        !present(name) || !present(note) || !https(source) ||
        !Array.isArray(aliases) || !aliases.every(present) ||
        !Object.hasOwn(interfaces, kind) || !Object.hasOwn(fits, fit) ||
        !Array.isArray(tests)) {
      throw new Error('Invalid or duplicate entry: ' + modelId);
    }
    ids.add(modelId);
    const outcomes = new Set();
    for (const test of tests) {
      if (!present(test.setup) || !present(test.note) || !day(test.date) ||
          !https(test.evidence) || !['fits', 'interference'].includes(test.outcome)) {
        throw new Error('Incomplete fit evidence: ' + modelId);
      }
      outcomes.add(test.outcome);
    }
    const expected = kind === 'coin-cell' ? 'different-interface'
      : outcomes.size === 2 ? 'mixed-results'
      : outcomes.has('fits') ? 'observed-fit'
      : outcomes.has('interference') ? 'observed-interference'
      : 'unverified';
    if (fit !== expected || (kind === 'coin-cell' && tests.length)) {
      throw new Error('Fit status must match the evidence: ' + modelId);
    }
  }
  return data;
}

function renderRow(row) {
  const e = escape;
  const tests = row.tests.map(test =>
    '<li><strong>' + e(test.setup) + '</strong> · ' + e(test.date) + ' · ' +
    (test.outcome === 'fits' ? 'Fit observed' : 'Interference observed') + '. ' +
    e(test.note) + ' <a href="' + e(test.evidence) + '">Fit evidence</a></li>'
  ).join('');
  return '<tr data-fit-row="' + e([row.modelId, row.name, ...row.aliases].join('|')) + '">' +
    '<th scope="row">' + e(row.name) + '<br><code>' + e(row.modelId) + '</code></th>' +
    '<td>' + e(interfaces[row.interface]) + '</td>' +
    '<td><strong>' + e(fits[row.fit]) + '</strong><br>' + e(row.note) +
    ' <a href="' + e(row.source) + '">SRAM model reference</a>' +
    (tests ? '<ul>' + tests + '</ul>' : '') + '</td></tr>';
}

export function render(data, {script = '', css = '', repository = ''} = {}) {
  validate(data);
  if (repository && !/^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(repository)) {
    throw new Error('Use an HTTPS GitHub repository URL without a trailing slash');
  }
  const sourceLink = repository
    ? ' <a href="' + repository + '">Source code and data</a> · <a href="' + repository +
      '/issues/new/choose">Report a fit or correction on GitHub</a>.'
    : ' <a href="' + links.contact + '">Report a fit or correction to ALLTOO</a>.';
  const rows = data.records.map(renderRow).join('\n');
  return [
    '<section id="alltoo-axs-fit-checker" data-axs-fit-revision="' + escape(data.revision) + '" aria-labelledby="axs-fit-title">',
    '<h2 id="axs-fit-title">SRAM AXS Battery Fit Checker</h2>',
    '<p>Look up your component by model ID or name. Fit results refer to the ' + escape(data.battery) + '.</p>',
    '<div data-fit-controls hidden><label for="axs-fit-search">Component model or name</label>',
    '<div class="axs-fit-field"><input id="axs-fit-search" type="search" data-fit-input placeholder="e.g. RD-GX-E-B1" autocomplete="off"><button type="button" data-fit-reset>Clear</button></div>',
    '<p data-fit-count role="status"></p></div>',
    '<div class="axs-fit-scroll" role="region" aria-label="Battery fit by component" tabindex="0">',
    '<table><caption>Component battery interfaces and Gen 2 fit evidence</caption>',
    '<thead><tr><th scope="col">Component</th><th scope="col">Battery interface</th><th scope="col">Gen 2 fit and sources</th></tr></thead>',
    '<tbody>' + rows + '</tbody></table></div>',
    '<p><strong>For an unverified setup:</strong> compare the connector, latch and nearby clearance with your original battery. Stop if the housing interferes or the latch does not close freely.</p>',
    '<p>SRAM references identify the original battery interface. Gen 2 fit is based on evidence from the listed installation only. <a href="' + links.sram + '">SRAM battery guidance</a> · <a href="' + links.product + '">Gen 2 battery details</a>.</p>',
    '<p>Data reviewed <time datetime="' + escape(data.revision) + '">' + escape(data.revision) + '</time>.' + sourceLink + '</p>',
    '<p>Maintained by ALLTOO. SRAM is the component manufacturer.</p>',
    css ? '<style>' + css + '</style>' : '',
    script ? '<script>' + script + '</script>' : '',
    '</section>',
  ].join('\n');
}

async function build() {
  const [raw, script, css] = await Promise.all([
    readFile(new URL('data/compatibility.json', root), 'utf8'),
    readFile(new URL('src/checker.js', root), 'utf8'),
    readFile(new URL('src/checker.css', root), 'utf8'),
  ]);
  const snippet = render(JSON.parse(raw), {script, css, repository: process.env.AXS_REPO_URL ?? ''});
  await mkdir(new URL('dist/', root), {recursive: true});
  await Promise.all([
    writeFile(new URL('dist/shopify-snippet.html', root), snippet + '\n'),
    writeFile(new URL('dist/index.html', root), '<!doctype html><html lang="en"><head>' +
      '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>SRAM AXS Battery Fit Checker | ALLTOO</title>' +
      '<style>body{font:1rem/1.55 system-ui;max-width:58rem;margin:2rem auto;padding-inline:1rem}</style>' +
      '</head><body><main>' + snippet + '</main></body></html>\n'),
  ]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await build();
