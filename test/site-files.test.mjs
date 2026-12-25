// The iPhone app reads /app-config.json for update notices (rc-pair Sources/AppConfig.swift). GitHub Pages
// answered 503 for it and for every unknown address while these files were missing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('app-config.json matches what the app accepts', () => {
  const config = JSON.parse(read('app-config.json'));
  assert.deepEqual(Object.keys(config), ['latest']);
  const { version, build, store_url: storeUrl } = config.latest;
  assert.match(version, /^[0-9]+(\.[0-9]+)*$/);
  assert.ok(Number.isInteger(build) && build >= 0);
  const url = new URL(storeUrl);
  assert.equal(url.protocol, 'https:');
  assert.equal(url.hostname, 'apps.apple.com');
});

test('unknown addresses get a real page and /download leads to the computer app', () => {
  const missing = read('404.html');
  assert.match(missing, /<title>Page not found \| RC Pair<\/title>/);
  assert.match(missing, /name="robots" content="noindex"/);
  // A 404 page is served at any depth, so its links cannot be relative.
  assert.doesNotMatch(missing, /(?:href|src)="(?!\/|https:\/\/|#)/);
  assert.match(read('download.html'), /http-equiv="refresh" content="0; url=\/computer\.html"/);
  assert.ok(fs.existsSync(path.join(root, 'computer.html')));
});

test('the privacy page discloses computer app account records', () => {
  const privacy = read('privacy.html');
  const account = privacy.match(/<details[^>]+id="account"[^>]*>([\s\S]*?)<\/details>/)?.[1];
  assert.ok(account, 'expected an account section');
  for (const term of ['Your RC Pair account', 'setup.rcpair.si', 'email address', 'our email provider',
    'Stripe', 'subscription', 'public key', 'label', 'app version', 'paired with a phone',
    'hashed identifier', 'first and last', 'phone limit', 'counts twice', 'extra phones', 'remove a phone', 'connection codes', 'session tokens',
    'setup emails we sent', 'network address', 'Tread Connection', 'sign-in cookie', 'until you ask us to delete them']) {
    assert.ok(account.toLowerCase().includes(term.toLowerCase()), `missing disclosure: ${term}`);
  }
  assert.doesNotMatch(privacy, /there is nothing to sign up for/i);
});

test('both pages explain when a character file is saved in the browser', () => {
  for (const name of ['index.html', 'privacy.html']) {
    assert.match(read(name), /characters page<\/a>[^<]*<b>Keep it in this browser<\/b>[^<]*character file[^<]*browser/i);
  }
});

test('the computer page has Windows steps and its Windows card links to them', () => {
  const page = read('computer.html');
  const card = page.match(/<article class="platform" data-os="windows"[\s\S]*?<\/article>/)?.[0];
  assert.ok(card, 'expected a Windows card');
  assert.match(card, /href="#windows"/);
  assert.equal(page.match(/id="windows"/g)?.length, 1);
  assert.match(read('index.html'), /href="computer\.html#windows"/);
});
