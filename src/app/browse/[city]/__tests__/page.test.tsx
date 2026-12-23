import { redirect } from 'next/navigation';
import CityBrowsePage, { generateMetadata } from '../page';
import BrowsePage from 'features/fridge-map/components/BrowsePage';
import { getBrowseCity } from 'features/fridge-map/config/browseCities';

jest.mock('next/navigation', () => ({
  redirect: jest.fn(() => {
    throw new Error('NEXT_REDIRECT');
  }),
}));

jest.mock('features/fridge-map/components/BrowsePage', () => ({
  __esModule: true,
  default: jest.fn(),
}));

it.each([
  'buffalo',
  'brooklyn',
  'detroit',
  'greater-boston',
  'kingston',
  'omaha',
  'pittsburgh',
  'toronto',
])(
  'renders the shared browse view with the %s coordinates',
  async (citySlug) => {
    const city = getBrowseCity(citySlug)!;
    const page = await CityBrowsePage({
      params: Promise.resolve({ city: citySlug }),
    });
    expect(page.type).toBe(BrowsePage);
    expect(page.props).toEqual({
      initialCenter: city.center,
      initialZoom:
        citySlug === 'detroit'
          ? 10
          : citySlug === 'brooklyn'
            ? 12
            : citySlug === 'kingston'
              ? 14
              : citySlug === 'pittsburgh'
                ? 11
                : citySlug === 'toronto'
                  ? 12.5
                  : undefined,
    });
  }
);

it('uses the supplied coordinates for Brooklyn', () => {
  expect(getBrowseCity('brooklyn')?.center).toEqual([
    40.67172058, -73.96054334,
  ]);
});

it('uses the supplied coordinates for Kingston', () => {
  expect(getBrowseCity('kingston')?.center).toEqual([41.922835, -74.007931]);
});

it('uses the supplied coordinates for Greater Boston', () => {
  expect(getBrowseCity('greater-boston')?.center).toEqual([42.3754, -71.1446]);
});

it('uses the supplied coordinates for Omaha', () => {
  expect(getBrowseCity('omaha')?.center).toEqual([41.273211, -95.954488]);
});

it('uses the supplied coordinates for Pittsburgh', () => {
  expect(getBrowseCity('pittsburgh')?.center).toEqual([40.455346, -79.956382]);
});

it('uses the supplied coordinates for Toronto', () => {
  expect(getBrowseCity('toronto')?.center).toEqual([43.6606, -79.3857]);
});

it.each([
  ['buffalo', 'Buffalo', 'New York'],
  ['brooklyn', 'Brooklyn', 'New York'],
  ['detroit', 'Detroit', 'Michigan'],
  ['greater-boston', 'Greater Boston', 'Massachusetts'],
  ['kingston', 'Kingston', 'New York'],
  ['omaha', 'Omaha', 'Nebraska'],
  ['pittsburgh', 'Pittsburgh', 'Pennsylvania'],
  ['toronto', 'Toronto', 'Ontario'],
])(
  'generates accurate canonical and social metadata for %s',
  async (citySlug, cityName, state) => {
    const title = `${cityName} Community Fridge Map | Fridge Finder`;
    const description = `Explore community fridge locations around ${cityName}, ${state} on Fridge Finder's interactive map.`;
    const url = `https://fridgefinder.app/browse/${citySlug}`;

    await expect(
      generateMetadata({ params: Promise.resolve({ city: citySlug }) })
    ).resolves.toEqual({
      title,
      description,
      alternates: { canonical: url },
      openGraph: { type: 'website', url, title, description },
      twitter: { card: 'summary', title, description },
    });
  }
);

it.each(['unknown-city', 'toString', '__proto__', 'constructor'])(
  'redirects an unrecognized city %s to plain browse',
  async (city) => {
    expect(getBrowseCity(city)).toBeUndefined();
    await expect(
      CityBrowsePage({ params: Promise.resolve({ city }) })
    ).rejects.toThrow('NEXT_REDIRECT');
    expect(redirect).toHaveBeenCalledWith('/browse');
  }
);

it('redirects unknown city metadata to plain browse', async () => {
  await expect(
    generateMetadata({ params: Promise.resolve({ city: 'unknown-city' }) })
  ).rejects.toThrow('NEXT_REDIRECT');
  expect(redirect).toHaveBeenCalledWith('/browse');
});
