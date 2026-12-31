/* Checks the texts in js/lang/. Run with:  node tests/translations.js
 * It needs nothing installed. Problems make it fail. Texts that a language
 * has not translated yet are only listed, because they appear in English.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const list = (folder) => fs.readdirSync(path.join(__dirname, '..', folder)).filter((f) => f.endsWith('.js'));

global.GTT = {};
require('../js/i18n.js');
list('js/lang').forEach((file) => require('../js/lang/' + file));
const english = GTT.languages.en;

const problems = [];
const page = read('index.html');
const scripts = list('js').map((file) => read('js/' + file)).join('\n');

// 1. Every key used in the page or the scripts exists in en.js.
const usedInPage = [...page.matchAll(/data-i18n(?:-[a-z-]+)?="([^"]+)"/g)].map((m) => m[1]);
const usedInScripts = [...scripts.matchAll(/\bt\('([^']+)'[,)]/g)].map((m) => m[1]);
new Set([...usedInPage, ...usedInScripts]).forEach((key) => {
  if (!(key in english)) problems.push('en.js has no text for "' + key + '"');
});

// 2. Every text in en.js is used somewhere. The keys listed here are put
//    together in the scripts, such as 'kind.' + kind.
const builtKeys = ['language.name', 'kind.', 'twt.imported.'];
Object.keys(english).forEach((key) => {
  const used = usedInPage.includes(key) || usedInScripts.includes(key) || builtKeys.some((start) => key.startsWith(start));
  if (!used) problems.push('nothing uses "' + key + '"');
});

// 3. The English written in index.html is the same as in en.js.
for (const m of page.matchAll(/data-i18n="([^"]+)"[^>]*>(.*?)<\/(?:button|label|span|option|p|h1|h2|legend|summary)>/g)) {
  if (m[2] !== english[m[1]]) problems.push('index.html and en.js differ for "' + m[1] + '"');
}
for (const m of page.matchAll(/<[^>]*data-i18n-(title|aria-label|placeholder|value)="([^"]+)"[^>]*>/g)) {
  if (!m[0].includes(' ' + m[1] + '="' + english[m[2]] + '"')) problems.push('index.html and en.js differ for "' + m[2] + '"');
}

// 4. Other languages have the same keys and the same {placeholders}.
const placeholders = (text) => {
  const all = typeof text === 'object' ? Object.values(text).join(' ') : text;
  return [...new Set(all.match(/\{\w+\}/g) || [])].sort().join(' ');
};
Object.keys(GTT.languages).forEach((code) => {
  const language = GTT.languages[code];
  if (!page.includes('js/lang/' + code + '.js')) problems.push('index.html does not load js/lang/' + code + '.js');
  Object.keys(language).forEach((key) => {
    if (!(key in english)) problems.push(code + '.js: "' + key + '" is not a key in en.js');
    else if (placeholders(language[key]) !== placeholders(english[key])) {
      problems.push(code + '.js: "' + key + '" needs these placeholders: ' + (placeholders(english[key]) || 'none'));
    }
  });
  const missing = Object.keys(english).filter((key) => !(key in language));
  if (missing.length) console.log(code + '.js: ' + missing.length + ' texts still in English:\n  ' + missing.join('\n  '));
});

problems.forEach((problem) => console.log('PROBLEM ' + problem));
console.log(Object.keys(GTT.languages).length + ' language(s), ' + Object.keys(english).length + ' texts, ' + problems.length + ' problem(s)');
process.exit(problems.length ? 1 : 0);
