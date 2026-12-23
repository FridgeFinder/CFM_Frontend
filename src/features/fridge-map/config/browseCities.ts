export interface BrowseCity {
  name: string;
  state: string;
  center: [number, number];
}

export const browseCities = {
  buffalo: {
    name: 'Buffalo',
    state: 'New York',
    center: [42.92771778130319, -78.85146118573536],
  },
  brooklyn: {
    name: 'Brooklyn',
    state: 'New York',
    center: [40.67172058, -73.96054334],
  },
  'greater-boston': {
    name: 'Greater Boston',
    state: 'Massachusetts',
    center: [42.3754, -71.1446],
  },
  detroit: {
    name: 'Detroit',
    state: 'Michigan',
    center: [42.371783, -83.108435],
  },
  kingston: {
    name: 'Kingston',
    state: 'New York',
    center: [41.922835, -74.007931],
  },
  omaha: {
    name: 'Omaha',
    state: 'Nebraska',
    center: [41.273211, -95.954488],
  },
  pittsburgh: {
    name: 'Pittsburgh',
    state: 'Pennsylvania',
    center: [40.455346, -79.956382],
  },
  toronto: {
    name: 'Toronto',
    state: 'Ontario',
    center: [43.6606, -79.3857],
  },
} satisfies Record<string, BrowseCity>;

export function getBrowseCity(city: string): BrowseCity | undefined {
  if (Object.hasOwn(browseCities, city)) {
    return browseCities[city as keyof typeof browseCities];
  }
  return undefined;
}
