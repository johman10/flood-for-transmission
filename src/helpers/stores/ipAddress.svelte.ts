type IpAddress = {
  country_code: string;
  country_name: string;
};

type IpAddressMap = Record<string, IpAddress>;

type GeoJsCountry = {
  ip: string;
  country: string;
  name: string;
};

class IpAddressStore {
  #state = $state<IpAddressMap>({});

  get list(): IpAddressMap {
    return this.#state;
  }

  add(ipAddresses: string[]): Promise<IpAddressMap> {
    const existingIpAddresses = Object.keys(this.#state);
    const newIpAddresses = ipAddresses.filter(
      (ip) => !existingIpAddresses.includes(ip)
    );

    if (!newIpAddresses.length) {
      return Promise.resolve(this.#state);
    }

    return fetch(
      `https://get.geojs.io/v1/ip/country.json?ip=${newIpAddresses.join(',')}`
    )
      .then((response) => response.json() as Promise<GeoJsCountry[]>)
      .then((output) => {
        this.#state = {
          ...this.#state,
          ...Object.fromEntries(
            output.map((item) => [
              item.ip,
              {
                country_code: item.country,
                country_name: item.name,
              },
            ])
          ),
        };
        return this.#state;
      });
  }
}

export const ipAddress = new IpAddressStore();
