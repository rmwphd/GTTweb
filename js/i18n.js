/* Translations.
 *
 * Every text people see lives in js/lang/, one file per language. English
 * (js/lang/en.js) is the master list; the others have the same keys.
 * How to add a language is explained in docs/translating.md.
 *
 * In a script:      t('app.saved', { file: 'band.gtt' })
 * In index.html:    <button data-i18n="header.print">Print</button>
 *                   <button data-i18n-title="header.undo.hint">
 */
(function (GTT) {
  'use strict';

  var STORE_KEY = 'gttweb.language.v1';
  var ATTRIBUTES = ['title', 'aria-label', 'placeholder', 'value'];
  var current = 'en';

  GTT.languages = {}; // each file in js/lang/ adds itself here

  // The text for a key, with {placeholders} filled in from values.
  // A text missing from the current language is shown in English.
  function t(key, values) {
    var text = GTT.languages[current][key];
    if (text === undefined) text = GTT.languages.en[key];
    if (text === undefined) return key;
    if (typeof text === 'object') {
      // Singular and plural, such as { one: ..., other: ... }, chosen by {n}.
      text = text[new Intl.PluralRules(current).select(values.n)] || text.other;
    }
    return text.replace(/\{(\w+)\}/g, function (placeholder, name) {
      return values && name in values ? values[name] : placeholder;
    });
  }

  // The language picked in the menu, else the first one the browser asks for
  // that GTT Web has, else English.
  function preferredLanguage() {
    var wanted = (navigator.languages || [navigator.language]).slice();
    try { wanted.unshift(localStorage.getItem(STORE_KEY)); } catch (e) { /* storage unavailable */ }
    for (var i = 0; i < wanted.length; i++) {
      var code = String(wanted[i]).slice(0, 2).toLowerCase(); // "de-AT" is "de"
      if (GTT.languages[code]) return code;
    }
    return 'en';
  }

  // Switch language and translate everything marked in index.html.
  function useLanguage(code) {
    current = code;
    document.documentElement.lang = code;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n'));
    });
    ATTRIBUTES.forEach(function (name) {
      document.querySelectorAll('[data-i18n-' + name + ']').forEach(function (el) {
        el.setAttribute(name, t(el.getAttribute('data-i18n-' + name)));
      });
    });
  }

  function rememberLanguage(code) {
    try { localStorage.setItem(STORE_KEY, code); } catch (e) { /* storage unavailable */ }
  }

  GTT.t = t;
  GTT.i18n = {
    preferredLanguage: preferredLanguage,
    useLanguage: useLanguage,
    rememberLanguage: rememberLanguage
  };
})(typeof window !== 'undefined' ? (window.GTT = window.GTT || {}) : global.GTT);
