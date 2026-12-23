import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';
import config from '~helpers/configHelper';
import { darkModeSchema } from '~helpers/configSchemas';

const LOCAL_STORAGE_KEY = 'darkMode';
const schema = darkModeSchema.default(config.DARK_MODE);
const darkModeMediaQueryList = window.matchMedia(
  '(prefers-color-scheme: dark)'
);

class DarkModeStore extends LocalStorageStore<typeof schema> {
  #prefersDarkMode = $state(darkModeMediaQueryList.matches);

  constructor() {
    super(LOCAL_STORAGE_KEY, schema);
    darkModeMediaQueryList?.addEventListener(
      'change',
      this.handleBrowserPreferenceChange
    );
  }

  get isEnabled(): boolean {
    if (this.value === 'enabled') {
      return true;
    }

    if (this.value === 'disabled') {
      return false;
    }

    return this.#prefersDarkMode;
  }

  set(value: unknown): void {
    super.set(value);
  }

  private handleBrowserPreferenceChange = (event: MediaQueryListEvent) => {
    this.#prefersDarkMode = event.matches;
  };
}

export const darkMode = new DarkModeStore();
