import {
  defaultMapStyle,
  getMapFlavor,
  getMapLayers,
  mapStyleOptions,
} from '../mapStyles';
import { layers } from '@protomaps/basemaps';
import {
  createPropertyExpression,
  latest,
  validateStyleMin,
} from '@maplibre/maplibre-gl-style-spec';
import { landcoverSourceId } from '../appleInspiredLayers';
import appleSprite from '../../../../../public/map-sprites/apple-inspired.json';
import fridgeFinder2Sprite from '../../../../../public/map-sprites/fridge-finder-2.json';

it('defines all browse map styles', () => {
  expect(mapStyleOptions.map(({ id }) => id)).toEqual([
    'appleInspired',
    'fridgeFinder2',
    'friendly',
    'popGallery',
    'papelPicado',
  ]);
  expect(defaultMapStyle).toBe('fridgeFinder2');
});

function luminance(hex: string): number {
  const channels = hex.match(/[a-f\d]{2}/gi);
  if (!channels || channels.length !== 3)
    throw new Error(`Invalid color: ${hex}`);
  const [red, green, blue] = channels.map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: string, second: string): number {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

it.each([
  'appleInspired',
  'fridgeFinder2',
  'friendly',
  'popGallery',
  'papelPicado',
] as const)('keeps %s labels legible against their map colors', (style) => {
  const flavor = getMapFlavor(style);
  expect(
    contrast(flavor.roads_label_minor, flavor.minor_b)
  ).toBeGreaterThanOrEqual(4.5);
  expect(contrast(flavor.city_label, flavor.earth)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(flavor.ocean_label, flavor.water)).toBeGreaterThanOrEqual(
    4.5
  );
  const renderedLayers = JSON.stringify(
    layers('protomaps', flavor, { lang: 'en' })
  );
  expect(renderedLayers).toContain(flavor.earth);
  expect(renderedLayers).toContain(flavor.water);
});

it.each([
  'appleInspired',
  'fridgeFinder2',
  'friendly',
  'popGallery',
  'papelPicado',
] as const)('keeps %s road labels readable on the artistic colors', (style) => {
  const flavor = getMapFlavor(style);
  expect(
    contrast(flavor.roads_label_minor, flavor.minor_a)
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(flavor.roads_label_major, flavor.highway)
  ).toBeGreaterThanOrEqual(4.5);
});

describe('Apple Inspired', () => {
  const mapLayers = getMapLayers('appleInspired', 'en');
  const findLayer = (id: string) => mapLayers.find((layer) => layer.id === id);

  it('keeps land cover visible on regional views and out of city views', () => {
    expect(findLayer('landcover')).toMatchObject({
      source: landcoverSourceId,
      paint: {
        'fill-opacity': ['interpolate', ['linear'], ['zoom'], 8, 1, 10, 0],
      },
    });
    expect(
      getMapLayers('fridgeFinder2', 'en').find(({ id }) => id === 'landcover')
    ).toMatchObject({ source: landcoverSourceId });
  });

  it('only references icons that exist in its sprite', () => {
    const spriteNames = new Set(Object.keys(appleSprite));
    const badges = JSON.stringify(mapLayers).match(
      /apple:(?:badge|city)-[a-z]+/g
    );
    expect(badges?.length).toBeGreaterThan(0);
    for (const badge of badges ?? []) {
      expect(spriteNames).toContain(badge.replace('apple:', ''));
    }
    for (const shield of ['interstate', 'us', 'road']) {
      for (const length of [1, 2, 3, 4, 5]) {
        expect(spriteNames).toContain(`shield-${shield}-${length}`);
      }
    }
  });

  it('sets only main avenues apart from the street grid in city views', () => {
    const evaluate = (
      property: 'line-width' | 'line-color',
      zoom: number,
      kind_detail: string
    ) => {
      const layer = findLayer('roads_major');
      if (layer?.type !== 'line') throw new Error('Missing major roads');
      const parsed = createPropertyExpression(
        layer.paint?.[property],
        latest.paint_line[property] as never
      );
      if (parsed.result === 'error') throw new Error(`Invalid ${property}`);
      return parsed.value.evaluate({ zoom }, {
        type: 'LineString',
        properties: { kind_detail },
      } as never);
    };

    for (const street of ['secondary', 'tertiary']) {
      expect(evaluate('line-width', 12, street)).toBeLessThan(
        evaluate('line-width', 12, 'primary') / 2
      );
      expect(String(evaluate('line-color', 14, street))).toBe(
        'rgba(255,255,255,1)'
      );
    }
    expect(String(evaluate('line-color', 14, 'primary'))).not.toBe(
      'rgba(255,255,255,1)'
    );
  });

  it('keeps town labels well below city labels when zoomed out', () => {
    const layer = findLayer('places_locality');
    if (layer?.type !== 'symbol') throw new Error('Missing locality layer');
    const parsed = createPropertyExpression(
      layer.layout?.['text-size'],
      latest.layout_symbol['text-size'] as never
    );
    if (parsed.result === 'error') throw new Error('Invalid text size');
    const sizeAt = (zoom: number, rank: number, population: number) =>
      parsed.value.evaluate({ zoom }, {
        type: 'Point',
        properties: { population_rank: rank, population },
      } as never);

    const newark = sizeAt(10, 10, 311549);
    const eastOrange = sizeAt(10, 8, 67247);
    const bloomfield = sizeAt(10, 7, 45372);
    expect(eastOrange).toBeLessThan(newark * 0.75);
    expect(bloomfield).toBeLessThan(eastOrange);

    // Bridgeport shares Boston's rank despite being far smaller.
    expect(sizeAt(8, 12, 137912)).toBe(sizeAt(8, 9, 126179));
    expect(sizeAt(8, 12, 675647)).toBeGreaterThan(sizeAt(8, 10, 311549));
  });

  it('produces a style MapLibre accepts', () => {
    expect(
      validateStyleMin({
        version: 8,
        glyphs: 'https://example.com/{fontstack}/{range}.pbf',
        sources: {
          protomaps: { type: 'vector', url: 'https://example.com' },
          [landcoverSourceId]: { type: 'vector', url: 'https://example.com' },
        },
        layers: mapLayers,
      })
    ).toEqual([]);
  });
});

describe('FridgeFinder 2.0', () => {
  const mapLayers = getMapLayers('fridgeFinder2', 'en');

  it('differs from Apple Inspired only in color', () => {
    const withoutColors = (style: 'appleInspired' | 'fridgeFinder2') =>
      JSON.parse(
        JSON.stringify(getMapLayers(style, 'en'), (key, value) =>
          key.endsWith('-color') ? undefined : value
        ).replace(/(apple|fridge-finder-2):/g, 'sprite:')
      );
    expect(withoutColors('fridgeFinder2')).toEqual(
      withoutColors('appleInspired')
    );
    expect(fridgeFinder2Sprite).toEqual(appleSprite);
  });

  it('shifts water color by zoom like the live map', () => {
    expect(mapLayers.find(({ id }) => id === 'water')).toMatchObject({
      paint: {
        'fill-color': [
          'interpolate',
          ['linear'],
          ['zoom'],
          3,
          '#6cd2e7',
          5,
          '#78d5e9',
          7,
          '#84d7eb',
          9,
          '#90daee',
        ],
      },
    });
  });

  it('produces a style MapLibre accepts', () => {
    expect(
      validateStyleMin({
        version: 8,
        glyphs: 'https://example.com/{fontstack}/{range}.pbf',
        sources: {
          protomaps: { type: 'vector', url: 'https://example.com' },
          [landcoverSourceId]: { type: 'vector', url: 'https://example.com' },
        },
        layers: mapLayers,
      })
    ).toEqual([]);
  });
});

it('hides industrial shading in Friendly without changing other styles', () => {
  const friendly = getMapLayers('friendly', 'en');
  const original = layers('protomaps', getMapFlavor('friendly'), {
    lang: 'en',
  });
  expect(
    friendly.find((layer) => layer.id === 'landuse_industrial')
  ).toMatchObject({
    layout: { visibility: 'none' },
  });
  expect(friendly.filter((layer) => layer.id !== 'landuse_industrial')).toEqual(
    original.filter((layer) => layer.id !== 'landuse_industrial')
  );
});
