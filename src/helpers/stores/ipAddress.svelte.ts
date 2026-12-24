type IpAddress = {
  country_code: string;
  country_name: string;
};

type IpAddressMap = Record<string, IpAddress>;

type GeoJsCountry = {
  ip: string;
  country?: string;
  name?: string;
};

class IpAddressStore {
  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  #state = $state.raw<IpAddressMap>({});
  #requestedIpAddresses = new Set<string>();

  get list(): IpAddressMap {
    return this.#state;
  }

  // Looks up the countries of the IP addresses that weren't requested before
  async add(ipAddresses: string[]): Promise<void> {
    const newIpAddresses = [...new Set(ipAddresses)].filter(
      (ip) => !this.#requestedIpAddresses.has(ip)
    );
    if (!newIpAddresses.length) return;

    newIpAddresses.forEach((ip) => this.#requestedIpAddresses.add(ip));
    try {
      const response = await fetch(
        `https://get.geojs.io/v1/ip/country.json?ip=${newIpAddresses.join(',')}`
      );
      if (!response.ok) throw Error(response.statusText);

      const countries = (await response.json()) as GeoJsCountry[];
      const newState = { ...this.#state };
      countries.forEach(({ ip, country, name }) => {
        if (!country) return;
        newState[ip] = { country_code: country, country_name: name ?? country };
      });
      this.#state = newState;
    } catch (error) {
      console.error(error);
    }
  }

  // Lets the IP addresses without a country be requested again
  forgetUnknown(): void {
    this.#requestedIpAddresses = new Set(Object.keys(this.#state));
  }
}

export const ipAddress = new IpAddressStore();
