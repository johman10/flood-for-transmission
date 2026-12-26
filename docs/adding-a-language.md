# Adding a language

A language that people can choose is a supported language. The list of supported languages is in `src/helpers/constants/languages.ts`. A language file that isn't on that list has no effect, and isn't part of the built app.

People translate on [Weblate](https://hosted.weblate.org/engage/flood-for-transmission/), where everyone can start a new language. Weblate then adds the file of that language to a pull request, see [Merging translations](merging-translations.md). Follow the steps below once there are enough translations.

## When a language is supported

- At least 90% of the translations in `src/locales/en.json` are there. The rest is shown in English.
- A supported language stays, also when it falls below 90% later. Removing one is a breaking change, because people can have it in their `config.json`.

## Steps

1. **Translations**: the file comes from Weblate, and is `src/locales/<code>.json`, for example `de.json`, or `pt-BR.json` when the region matters. The code has to be one that browsers know, because it's also used to format numbers, days and durations. `npm test` checks the keys, placeholders and plurals of every file in the folder.
2. **List**: import the file with `?url` in `src/helpers/constants/languages.ts`, and add its code, own name and URL to `LANGUAGES`. The list is ordered by name, and is used for both the settings and the check of `config.json`.

   ```ts
   { code: 'de', name: 'Deutsch', url: de },
   ```

3. **README**: add the code to `LANGUAGE` under "Customization" in `README.md`.
4. **Pull request**: use a title such as `feat: add German`.

## Checking it

- Choose the language in the settings. The interface changes after saving, without a reload.
- Look for text that doesn't fit, mostly in the settings, the details of a torrent and the headers of the columns.

Languages that are written from right to left don't work well yet.
