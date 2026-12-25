# AGENTS.md file

This project is a custom UI for Transmission the P2P client. It depends on the RPC API. It's loaded by referring to public/index.html with environment variables used by Transmission.

## General structure

- `docs` - This folder contains relevant document, such as the RPC API, you can add more documentation to this folder if you find a need or if you need to remember something for later
- `public` - This is the output folder from the build commands
- `screenshots` - This contains screenshots of the application for reference to potential users
- `src` - This is the general source
  - `components` - Contains all the Svelte components that make up the general UI
  - `helpers` - Any business logic is stored in these files
    - `attachments` - Any Svelte attachments
    - `constants` - A reference of strings that are hardcoded to help with maintaining
    - `stores` - All Svelte stores
  - `style` - Global styles, which end up in the same stylesheet as those of the components
  - `index.html` - The template for `public/index.html`, the build adds a version to the links
  - `main.ts` - The entry point for the Svelte code

## Adding or changing an option

Every option must be available in both `config.json` and the UI. Follow `docs/adding-an-option.md`.

## Agent skills

### Issue tracker

Issues and specs live under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default triage labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, and `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

This is a single-context repo. See `docs/agents/domain.md`.
