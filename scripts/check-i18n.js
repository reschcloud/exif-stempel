// SPDX-FileCopyrightText: 2026 Michael Resch
// SPDX-License-Identifier: EUPL-1.2
//
// Both dictionaries in index.html must have the same keys and no empty values.
// Run from the repository root: node scripts/check-i18n.js
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');
const match = html.match(/const I18N = (\{[\s\S]*?\n\});/);
if (!match) {
  console.error('check-i18n: the I18N object was not found in index.html');
  process.exit(1);
}

const I18N = vm.runInNewContext('(' + match[1] + ')');
const languages = Object.keys(I18N).sort();
const expected = ['de', 'en'];
if (languages.join(',') !== expected.join(',')) {
  console.error(`check-i18n: expected the languages ${expected.join(', ')}, found ${languages.join(', ')}`);
  process.exit(1);
}

const keys = Object.fromEntries(languages.map(code => [code, Object.keys(I18N[code]).sort()]));
const missing = [];
for (const code of languages) {
  for (const other of languages) {
    for (const key of keys[other]) {
      if (!keys[code].includes(key)) missing.push(`${code}: ${key}`);
    }
  }
}
const empty = [];
for (const code of languages) {
  for (const [key, value] of Object.entries(I18N[code])) {
    if (typeof value !== 'string' || !value.trim()) empty.push(`${code}: ${key}`);
  }
}

if (missing.length || empty.length) {
  if (missing.length) console.error('check-i18n: missing keys:\n  ' + missing.join('\n  '));
  if (empty.length) console.error('check-i18n: empty values:\n  ' + empty.join('\n  '));
  process.exit(1);
}

console.log(`check-i18n: ok (${keys.de.length} keys in ${languages.join(' and ')})`);
