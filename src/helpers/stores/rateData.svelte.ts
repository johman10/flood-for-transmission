// @ts-expect-error -- ./torrents has no declaration file yet
import { torrents } from '~helpers/stores/torrents';

const DATA_POINTS = 60;

type TotalRate = {
  upload: number;
  download: number;
};

type RateData = {
  upload: number[];
  download: number[];
  timestamps: number[];
};

function createInitialRateData(): RateData {
  const currentTimestamp = Date.now();

  return {
    upload: new Array(DATA_POINTS).fill(0),
    download: new Array(DATA_POINTS).fill(0),
    timestamps: new Array(DATA_POINTS)
      .fill(currentTimestamp)
      .map((value, index) => value - (DATA_POINTS - index) * 1000),
  };
}

class RateDataStore {
  #state = $state<RateData>(createInitialRateData());

  constructor() {
    torrents.totalRate.subscribe((rate: TotalRate) => {
      const timestamp = Date.now();
      this.#state = {
        timestamps: [...this.#state.timestamps.slice(1), timestamp],
        upload: [...this.#state.upload.slice(1), rate.upload],
        download: [...this.#state.download.slice(1), rate.download],
      };
    });
  }

  get value(): RateData {
    return this.#state;
  }
}

export const rateData = new RateDataStore();
