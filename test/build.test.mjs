import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render, validate } from '../scripts/build.mjs';

const data = JSON.parse(await readFile(new URL('../data/compatibility.json', import.meta.url), 'utf8'));

test('all catalog entries are visible in the static Shopify markup', () => {
  const html = render(data);
  for (const row of data.records) assert.ok(html.includes('<code>' + row.modelId + '</code>'));
  assert.match(html, /Fit unverified/);
  assert.match(html, /Different battery interface/);
  assert.doesNotMatch(html, /Fit observed on a listed setup/);
});

test('confirmed fit requires evidence and stays scoped to the tested setup', () => {
  const copy = structuredClone(data);
  copy.records[0].fit = 'observed-fit';
  assert.throws(() => validate(copy), /must match the evidence/);
  copy.records[0].tests.push({
    setup: 'Example frame, model year and configuration',
    outcome: 'fits',
    date: '2026-11-26',
    note: 'Fixture for unit test.',
    evidence: 'https://example.com/photo.jpg',
  });
  const html = render(copy);
  assert.match(html, /Example frame, model year and configuration/);
  assert.match(html, /Fit observed on a listed setup/);
});

test('markup in a contribution is escaped and scripts are rejected as links', () => {
  const copy = structuredClone(data);
  copy.records[0].note = '<img onerror="alert(1)">';
  assert.match(render(copy), /&lt;img onerror=&quot;alert\(1\)&quot;&gt;/);
  copy.records[0].source = 'javascript:alert(1)';
  assert.throws(() => validate(copy), /Invalid or duplicate entry/);
});

test('duplicate model IDs cannot enter the catalog', () => {
  const copy = structuredClone(data);
  copy.records.push(copy.records[0]);
  assert.throws(() => validate(copy), /Invalid or duplicate entry/);
});
