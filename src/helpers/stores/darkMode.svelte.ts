import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';
import config, { isDarkMode } from '~helpers/configHelper';

const LOCAL_STORAGE_KEY = 'darkMode';
const darkModeMediaQueryList = window.matchMedia(
  '(prefers-color-scheme: dark)'
);

class DarkModeStore extends LocalStorageStore<typeof config.DARK_MODE> {
  #prefersDarkMode = $state(darkModeMediaQueryList.matches);

  constructor() {
    super(LOCAL_STORAGE_KEY, config.DARK_MODE, ifValid(isDarkMode));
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

  private handleBrowserPreferenceChange = (event: MediaQueryListEvent) => {
    this.#prefersDarkMode = event.matches;
  };
}

export const darkMode = new DarkModeStore();
