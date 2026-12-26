# AGENTS.md file

This project is a custom UI for Transmission the P2P client. It depends on the RPC API. It's loaded by referring to the folder of the built app with environment variables used by Transmission.

## General structure

- `docs` - This folder contains relevant document, such as the RPC API, you can add more documentation to this folder if you find a need or if you need to remember something for later
- `public` - Files that end up in the app as they are, such as fonts and images
- `dist` - The output of `npm run build`, not in git
- `index.html` - The page of the app, and the entry point for Vite
- `screenshots` - This contains screenshots of the application for reference to potential users
- `src` - This is the general source
  - `components` - Contains all the Svelte components that make up the general UI
  - `helpers` - Any business logic is stored in these files
    - `attachments` - Any Svelte attachments
    - `constants` - A reference of strings that are hardcoded to help with maintaining
    - `stores` - All Svelte stores
  - `locales` - The translations, with a JSON file per language
  - `style` - Global styles, which end up in the same stylesheet as those of the components
  - `main.ts` - The entry point for the Svelte code
- `test` - The setup and fakes that tests share, imported with `~test/`. The tests themselves are in `src`

## Tests

`npm test` runs all tests, and `npx vitest` runs them again after every change. They run in Node with jsdom, and CI runs them on every pull request.

- Put a test next to the file it tests, for example `sizeHelper.test.ts`.
- New behaviour and bug fixes need tests. Cover the exceptional cases first: errors, invalid values and edge cases.
- `test/setup.ts` fakes requests and timers for every test. `test/transmission.ts` is the only fake Transmission: give it torrents and settings with `setTorrents()` and `setSession()`, and it remembers what the app changes. Use `test/requests.ts` for errors, answers that take a while and the requests that were sent. A request to an unknown address fails the test.
- Test a component with `renderComponent()` from `test/component.ts`. Find elements like a user does, by their label, text or role. Add an accessible name when there is none, instead of looking for a class.
- Stores and `configHelper` do their work on import. Import them inside a test, with `await import()`, to start fresh.
- jsdom has no layout, drag and drop, popovers, animations or clipboard. Don't fake positions, sizes or dragging, check those by hand.

## Text

All text of the interface is in `src/locales/en.json`, including labels for screen readers. Add new text there and show it with `t()` from `translationHelper`, or with the `Translation` component when a part of the sentence is a link or has its own style.

- Every sentence is one translation. Never build a sentence from translated parts, or change the case of a part.
- Only add new text to `en.json`. The other languages show it in English until it's translated on Weblate, see `docs/merging-translations.md`.
- Call `t()` when the text is shown, not once on import. Constants contain the key instead.
- Write keys in full, so that they can be found by searching. Remove a translation from every language file when it's no longer used.
- `timeHelper` formats durations and days in the right language, these don't need a translation. Numbers do the same with `numberHelper`: `t()` uses it for `count`, and `getSize()` and `getSpeed()` for their value.
- To support another language, follow `docs/adding-a-language.md`.
- Errors from Transmission, messages in the console, names in `config.json` and names such as "Flood for Transmission" stay out of the file.

## Adding or changing an option

Every option must be available in both `config.json` and the UI. Follow `docs/adding-an-option.md`.

## Pull requests and releases

The version and the release notes are made from the commits on `master`. Pull requests are squashed, so their title and description become that commit.

- Titles follow Conventional Commits, for example `fix: keep the list when a tracker URL is broken`. Use `chore(deps)` for dependencies. Write the title for the people who use the app.
- A breaking change, as defined in `GLOSSARY.md`, gets a `!` before the colon. If the title doesn't say what people have to do, add a paragraph to the description that starts with `BREAKING CHANGE: `, with an empty line above and below it.
- The type doesn't decide if a change is breaking: `build!:` and `chore!:` exist too. Before you choose a title, check if the change affects something under "What other projects depend on".
- Commits inside a branch don't need this format.
- The version only exists as a git tag. Don't add it to `package.json`.

See "Pull request titles" in `README.md` for the headings, and `docs/releasing.md` for making a release.

### What other projects depend on

Docker images download the archives of a release, and the NixOS package builds the app from its source code. Changing any of these is a breaking change:

- The names of the archives, the folder inside them, and the address `releases/latest/download/`
- `index.html`, `config.json` and `config.json.defaults` directly in that folder
- `npm run build`, and `dist` as the folder of the built app
- Tags such as `v2.0.0`
- The oldest version of Transmission that works

## Agent skills

### Issue tracker

Issues and specs live under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default triage labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, and `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

This is a single-context repo. See `docs/agents/domain.md`.
