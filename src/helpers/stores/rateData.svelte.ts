import { torrents } from '~helpers/stores/torrents.svelte';

const DATA_POINTS = 60;
const SAMPLE_INTERVAL = 1000;

type RateData = {
  upload: number[];
  download: number[];
  timestamps: number[];
};

function createInitialRateData(): RateData {
  const currentTimestamp = Date.now();

  return {
    upload: new Array<number>(DATA_POINTS).fill(0),
    download: new Array<number>(DATA_POINTS).fill(0),
    timestamps: new Array<number>(DATA_POINTS)
      .fill(currentTimestamp)
      .map((value, index) => value - (DATA_POINTS - index) * SAMPLE_INTERVAL),
  };
}

class RateDataStore {
  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  #state = $state.raw<RateData>(createInitialRateData());

  constructor() {
    setInterval(this.#addSample, SAMPLE_INTERVAL);
  }

  get value(): RateData {
    return this.#state;
  }

  #addSample = (): void => {
    const { upload, download } = torrents.totalRate;
    this.#state = {
      timestamps: [...this.#state.timestamps.slice(1), Date.now()],
      upload: [...this.#state.upload.slice(1), upload],
      download: [...this.#state.download.slice(1), download],
    };
  };
}

export const rateData = new RateDataStore();
