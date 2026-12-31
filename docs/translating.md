# Translating GTT Web

Every text people see is in one file per language, in `js/lang/`. English (`js/lang/en.js`) is the master list.

## Adding a language

German (`de`) is the example here.

1. Copy `js/lang/en.js` to `js/lang/de.js`.
2. In the new file, change `GTT.languages.en` to `GTT.languages.de`, and `'language.name'` to the language's own name, such as `'Deutsch'`.
3. Translate the text on the right of each line. Leave the keys on the left alone.
4. In `index.html`, add one line under the one for `en.js`:

   ```html
   <script src="js/lang/de.js"></script>
   ```

5. Open `index.html` in a browser. The language menu appears at the top once there is more than one language.

You can translate a little at a time. Anything missing from your file appears in English.

## Rules for the text

- **Keep words in `{curly brackets}`.** GTT Web fills them in. You can move them within the sentence.
- **Keep tags** such as `<code>`.
- **Keep F, B, S, Z and Tw.** They are GTT's own notation, and the band shows them too.
- **Singular and plural** look like `{ one: '({n} thread)', other: '({n} threads)' }`. Languages with more forms can add `few`, `many` and so on.
- **Apostrophes** end a text written in `'single quotes'`. Put such a text in `"double quotes"` instead.
- **File contents** are not translated. GTT needs its own words in `.gtt` files to open them.

## Checking your file

With [Node](https://nodejs.org) installed, run this from the project folder:

```
node tests/translations.js
```

It reports mistyped keys and missing `{placeholders}`, and lists any texts still in English. Nothing else needs installing.

## How it works

`js/i18n.js` holds all of the code. GTT Web starts in the browser's language if there is a file for it, and in English otherwise. A choice from the menu is remembered.

- A script asks for a text with `t('app.saved', { file: 'band.gtt' })`.
- `index.html` marks its text with `data-i18n="header.print"`, or `data-i18n-title="..."` for a title. It keeps the English text as well, so the page stays easy to read.

To add a new text, add it to `en.js` and use its key. `node tests/translations.js` reports keys that are missing or unused.
