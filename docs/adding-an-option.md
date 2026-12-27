# Adding an option

An option is a preference for this interface, such as dark mode. Settings of Transmission itself (its RPC API) are not options.

Every option can be changed in two ways:

- in `config.json`, which sets the default for everyone who uses this installation
- in the UI, which stores the choice in the browser and wins over `config.json`

Never add only one of the two.

## Steps

The example is a switch called `SHOW_DISK_USAGE`.

1. **Default**: add the name and its default value to `src/helpers/constants/defaultConfig.json`. The build turns this file into `config.json.defaults`.
2. **Check**: add one line to the default export of `src/helpers/configHelper.ts`. The checks are in `src/helpers/checkHelper.ts`. A wrong value in `config.json` gives a warning and falls back to the default.

   ```ts
   SHOW_DISK_USAGE: getOption('SHOW_DISK_USAGE', isBoolean),
   ```

3. **Store**: add `src/helpers/stores/<name>.svelte.ts` and export it from `src/helpers/stores/index.ts`. Components read the option from this store (`diskUsage.value`), never from `configHelper`, because that ignores the choice made in the UI.

   ```ts
   export const diskUsage = new LocalStorageStore(
     'diskUsage',
     config.SHOW_DISK_USAGE,
     ifValid(isBoolean)
   );
   ```

4. **Reset**: add the store to `src/helpers/optionHelper.ts`, so that "Reset to defaults" includes it. A test fails when you forget this.
5. **UI**: add a field to `src/components/Modal/Settings/pages/UserInterface.svelte`: a copy of the value in `$state`, the field with `bind:`, and a `set` in `save`. Its label and hint go in `src/locales/en.json`. If there's a more natural place, use that instead: sorting is changed by clicking a column header.
6. **README**: add the option to the table under "Customization" in `README.md`, with its values, default and a short description. A longer explanation goes below the table.

## Changing an existing option

People keep their `config.json` and stored choices when they update, so both must keep working:

- To replace an option, keep reading its old name in `config.json` and move the stored choice to the new key. `TIME_FORMAT` does this for `NOTATION_24H`, see `getTimeFormat` in `src/helpers/configHelper.ts` and `migrate` in `src/helpers/stores/timeFormat.svelte.ts`.
- When the format of a value changes, keep accepting the old one. `getConfigColumns` and `getStoredColumns` in `src/helpers/columnHelper.ts` show how.

## Checking it

- Without `config.json` the default is used.
- A value in `config.json` is used; a wrong value gives a warning in the console and the default is used.
- A choice in the UI applies after saving, survives a reload and wins over `config.json`.
