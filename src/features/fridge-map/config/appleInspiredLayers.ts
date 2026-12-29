import type { Flavor, layers } from '@protomaps/basemaps';
import type { ExpressionSpecification } from 'maplibre-gl';

type Layer = ReturnType<typeof layers>[number];
type LineLayer = Extract<Layer, { type: 'line' }>;
type LinePaint = NonNullable<LineLayer['paint']>;
type LineWidth = LinePaint['line-width'];
type LineColor = LinePaint['line-color'];

/**
 * Protomaps tiles only carry land cover through zoom 7. Reading it from a
 * second source capped at that zoom lets it stay visible on regional views.
 */
export const landcoverSourceId = 'protomaps-landcover';
export const landcoverMaxZoom = 7;

type ColorStop = readonly [zoom: number, color: string];
/** Either one color, or colors that blend between zoom levels. */
export type ZoomColor = string | readonly ColorStop[];

/** Every color in the style. Widths, fonts, and zoom ranges are shared. */
export interface AppleLayerPalette {
  spriteId: string;
  labelHalo: string;
  waterLabelHalo: string;
  highway: ZoomColor;
  highwayCasing: ZoomColor;
  /** Secondary and tertiary roads use the third value, reading as streets. */
  arterial: readonly (readonly [
    zoom: number,
    color: string,
    street?: string,
  ])[];
  arterialCasing: AppleLayerPalette['arterial'];
  street: ZoomColor;
  streetCasing: ZoomColor;
  service: ZoomColor;
  serviceCasing: ZoomColor;
  rail: ZoomColor;
  ferry: string;
  countryBorder: ZoomColor;
  regionBorder: ZoomColor;
  regionBorderBand: string;
  school: ZoomColor;
  commercial: ZoomColor;
  pitch: string;
  cityLabel: string;
  cityLabelMinor: string;
  cityLabelClose: string;
  islandLabel: string;
  shieldLabel: string;
  poiLabels: {
    park: string;
    stadium: string;
    transit: string;
    culture: string;
    attraction: string;
    food: string;
    shop: string;
    education: string;
  };
  /** Replaces a base layer's single color, keyed by layer id. */
  baseColors?: Readonly<Record<string, ZoomColor>>;
  /** Land cover colors by zoom; the base style only supports one set. */
  landcover?: readonly (readonly [
    zoom: number,
    colors: NonNullable<Flavor['landcover']>,
  ])[];
}

export const applePalette: AppleLayerPalette = {
  spriteId: 'apple',
  labelHalo: 'rgba(250, 250, 248, 0.95)',
  waterLabelHalo: 'rgba(190, 229, 247, 0.9)',
  // Roads are lavender on regional views and settle to neutral gray in the city.
  highway: [
    [5, '#a3b8de'],
    [7, '#aab6d0'],
    [10.5, '#b1b8c9'],
    [12, '#b5b5b9'],
  ],
  highwayCasing: [
    [7, '#8f9cc0'],
    [10.5, '#8d99ad'],
    [12, '#8e8f94'],
  ],
  arterial: [
    [7, '#b7bdd6'],
    [10.5, '#d1d5dd', '#dcdee2'],
    [12.3, '#d5d5da', '#dfe0df'],
    [13.2, '#d5d5da', '#ffffff'],
    [15, '#e2e2e7', '#ffffff'],
  ],
  arterialCasing: [
    [7, '#b7bdd6'],
    [10.5, '#b9bfcc'],
    [12.5, '#b5b5b9', '#dadad8'],
    [15, '#b5b5b9', '#dadad8'],
  ],
  street: [
    [12, '#e7e6e1'],
    [13.5, '#ffffff'],
  ],
  streetCasing: '#dadad8',
  service: '#ffffff',
  serviceCasing: '#dadad8',
  rail: '#c9c7c3',
  ferry: '#7fb9dc',
  countryBorder: [
    [6, '#b08ea9'],
    [8, '#9279bd'],
  ],
  regionBorder: [
    [6, '#b08ea9'],
    [8, '#9279bd'],
  ],
  regionBorderBand: '#a58fcb',
  school: '#f4ecdf',
  commercial: '#fdf2de',
  pitch: '#bfe6a0',
  cityLabel: '#1f2022',
  cityLabelMinor: '#55585a',
  cityLabelClose: '#555a5b',
  islandLabel: '#4f5355',
  shieldLabel: '#2c2d2f',
  poiLabels: {
    park: '#357a3d',
    stadium: '#357a3d',
    transit: '#3560bd',
    culture: '#b03a7e',
    attraction: '#4d62b5',
    food: '#ae450e',
    shop: '#856300',
    education: '#7a5747',
  },
};

function zoomColor(color: ZoomColor): string | ExpressionSpecification {
  if (typeof color === 'string') return color;
  return [
    'interpolate',
    ['linear'],
    ['zoom'],
    ...color.flat(),
  ] as unknown as ExpressionSpecification;
}

const isStreetClass = [
  'match',
  ['get', 'kind_detail'],
  ['secondary', 'secondary_link', 'tertiary', 'tertiary_link'],
  true,
  false,
] as unknown as ExpressionSpecification;

const highwayWidth: LineWidth = [
  'interpolate',
  ['exponential', 1.5],
  ['zoom'],
  4,
  0.6,
  7,
  1.5,
  10.5,
  2.6,
  12,
  3.7,
  14.5,
  6,
  16,
  12,
  18,
  30,
];
const linkWidth: LineWidth = [
  'interpolate',
  ['exponential', 1.5],
  ['zoom'],
  11,
  0.8,
  13,
  2,
  14.5,
  3.4,
  16,
  7,
  18,
  18,
];
const byRoadClass = (
  trunk: number,
  primary: number,
  secondary: number,
  tertiary: number
): ExpressionSpecification => [
  'match',
  ['get', 'kind_detail'],
  ['trunk', 'trunk_link'],
  trunk,
  ['primary', 'primary_link'],
  primary,
  ['secondary', 'secondary_link'],
  secondary,
  tertiary,
];
// Below zoom 13 only trunk and primary roads stand out from the street grid.
const majorWidth: LineWidth = [
  'interpolate',
  ['exponential', 1.5],
  ['zoom'],
  6,
  byRoadClass(0.6, 0.3, 0, 0),
  8,
  byRoadClass(0.8, 0.4, 0.2, 0.2),
  10.5,
  byRoadClass(1.5, 0.9, 0.4, 0.3),
  12,
  byRoadClass(2.6, 2, 0.8, 0.6),
  13,
  byRoadClass(3.2, 2.7, 2, 1.7),
  14.5,
  byRoadClass(5.4, 5, 4.2, 4),
  16,
  byRoadClass(12.5, 12, 9, 9),
  18,
  byRoadClass(32, 30, 24, 24),
];
const streetWidth: LineWidth = [
  'interpolate',
  ['exponential', 1.5],
  ['zoom'],
  11,
  0.3,
  12.5,
  0.9,
  14.5,
  3.5,
  16,
  7.5,
  18,
  19,
];
const serviceWidth: LineWidth = [
  'interpolate',
  ['exponential', 1.5],
  ['zoom'],
  13.5,
  0,
  15,
  1.4,
  16,
  2.6,
  18,
  8,
];

/** Secondary and tertiary roads ship as "major" but read as local streets. */
function arterialColor(stops: AppleLayerPalette['arterial']): LineColor {
  return [
    'interpolate',
    ['linear'],
    ['zoom'],
    ...stops.flatMap(([zoom, color, street]) => [
      zoom,
      street ? ['case', isStreetClass, street, color] : color,
    ]),
  ] as unknown as LineColor;
}

function roadPaint(id: string, palette: AppleLayerPalette): LinePaint | null {
  const isCasing = id.includes('casing');
  const outline = (
    gap: LineWidth,
    color: LineColor,
    startZoom: number
  ): LinePaint => ({
    'line-color': color,
    'line-gap-width': gap,
    'line-width': [
      'interpolate',
      ['linear'],
      ['zoom'],
      startZoom,
      0,
      startZoom + 1,
      0.6,
      16,
      0.9,
    ],
  });

  if (/^roads_(tunnels_|bridges_)?highway/.test(id)) {
    return isCasing
      ? outline(highwayWidth, zoomColor(palette.highwayCasing), 5)
      : {
          'line-color': zoomColor(palette.highway),
          'line-width': highwayWidth,
        };
  }
  if (/^roads_(tunnels_|bridges_)?major/.test(id)) {
    return isCasing
      ? {
          'line-color': arterialColor(palette.arterialCasing),
          'line-gap-width': majorWidth,
          'line-width': [
            'interpolate',
            ['linear'],
            ['zoom'],
            10.5,
            0,
            11.5,
            ['case', isStreetClass, 0, 0.6],
            12.5,
            ['case', isStreetClass, 0, 0.6],
            13.2,
            0.6,
            16,
            0.9,
          ],
        }
      : {
          'line-color': arterialColor(palette.arterial),
          'line-width': majorWidth,
        };
  }
  if (/^roads_(tunnels_|bridges_)?link/.test(id)) {
    return isCasing
      ? outline(linkWidth, zoomColor(palette.highwayCasing), 12)
      : { 'line-color': zoomColor(palette.highway), 'line-width': linkWidth };
  }
  if (/^roads_minor_service/.test(id)) {
    return isCasing
      ? outline(serviceWidth, zoomColor(palette.serviceCasing), 14)
      : {
          'line-color': zoomColor(palette.service),
          'line-width': serviceWidth,
        };
  }
  if (/^roads_(tunnels_|bridges_)?minor/.test(id)) {
    return isCasing
      ? outline(streetWidth, zoomColor(palette.streetCasing), 12.5)
      : { 'line-color': zoomColor(palette.street), 'line-width': streetWidth };
  }
  return null;
}

/** The tiles rank some small cities, like Bridgeport, CT, beside Boston. */
const settlementRank: ExpressionSpecification = [
  'case',
  [
    'all',
    ['>=', ['get', 'population_rank'], 10],
    ['<', ['coalesce', ['get', 'population'], 200000], 200000],
  ],
  9,
  ['get', 'population_rank'],
];

/**
 * Label sizes by population. Towns stay close to village size on wide views
 * and only pull ahead once the map is near city level.
 */
const bySettlementSize = (
  village: number,
  town: number, // about 20k people
  largeTown: number, // about 50k
  city: number, // about 100k
  majorCity: number, // about 200k
  metropolis: number
): ExpressionSpecification => [
  'step',
  settlementRank,
  village,
  7,
  town,
  8,
  largeTown,
  9,
  city,
  10,
  majorCity,
  12,
  metropolis,
];

type SymbolLayer = Extract<Layer, { type: 'symbol' }>;

/** Per-anchor offsets replace the base style's single radial offset. */
function withoutRadialAnchors(
  layout: SymbolLayer['layout']
): SymbolLayer['layout'] {
  const next = { ...layout };
  delete next['text-variable-anchor'];
  delete next['text-radial-offset'];
  return next;
}

function styleSymbol(layer: SymbolLayer, palette: AppleLayerPalette): Layer[] {
  const { spriteId, poiLabels } = palette;
  switch (layer.id) {
    case 'places_locality':
      return [
        {
          ...layer,
          maxzoom: 14,
          layout: {
            ...withoutRadialAnchors(layer.layout),
            'icon-image': [
              'step',
              ['zoom'],
              `${spriteId}:city-ring`,
              6,
              [
                'case',
                ['>=', ['get', 'population_rank'], 13],
                `${spriteId}:city-ring`,
                `${spriteId}:city-dot`,
              ],
              9,
              [
                'case',
                ['>=', ['get', 'population_rank'], 8],
                '',
                `${spriteId}:city-dot`,
              ],
              11,
              '',
            ],
            'icon-size': ['step', ['zoom'], 0.75, 6, 1],
            'text-font': [
              'case',
              ['>=', ['get', 'population_rank'], 9],
              ['literal', ['Roboto Bold']],
              ['literal', ['Roboto Medium']],
            ],
            'text-size': [
              'interpolate',
              ['linear'],
              ['zoom'],
              3,
              ['step', ['get', 'population_rank'], 10, 12, 13],
              7,
              bySettlementSize(11, 11.5, 12.5, 12.5, 13.5, 21),
              9,
              bySettlementSize(12, 12.5, 13.2, 15.5, 17.5, 26),
              10,
              bySettlementSize(12, 13, 14.5, 18, 20, 29.5),
              11,
              bySettlementSize(13.5, 14.5, 17, 21, 23.5, 32),
              12.5,
              bySettlementSize(15, 17, 21, 25, 27, 35),
            ],
            'text-letter-spacing': [
              'case',
              ['>=', ['get', 'population_rank'], 9],
              0,
              0.03,
            ],
            'text-variable-anchor-offset': [
              'step',
              ['zoom'],
              [
                'literal',
                ['left', [0.15, 0], 'right', [-0.15, 0], 'top', [0, 0.3]],
              ],
              11,
              ['literal', ['center', [0, 0]]],
            ],
            'text-max-width': 7,
          },
          paint: {
            ...layer.paint,
            'text-color': [
              'interpolate',
              ['linear'],
              ['zoom'],
              8,
              [
                'step',
                ['get', 'population_rank'],
                palette.cityLabelMinor,
                5,
                palette.cityLabel,
              ],
              11,
              palette.cityLabel,
              12.2,
              palette.cityLabelClose,
            ],
            'text-halo-color': palette.labelHalo,
            'text-halo-width': 1.4,
          },
        },
      ];
    case 'places_subplace':
      return [
        {
          ...layer,
          minzoom: 11,
          maxzoom: 15.5,
          layout: {
            ...layer.layout,
            'text-font': ['Roboto Condensed Bold'],
            'text-size': [
              'interpolate',
              ['linear'],
              ['zoom'],
              11,
              11.5,
              12,
              12,
              13,
              13.8,
              14,
              15.5,
              15.5,
              17,
            ],
            'text-letter-spacing': [
              'interpolate',
              ['linear'],
              ['zoom'],
              12,
              0.03,
              14,
              0.08,
            ],
            'text-line-height': 1.05,
            'text-max-width': 6,
            'text-transform': 'uppercase',
          },
          paint: {
            ...layer.paint,
            'text-halo-color': palette.labelHalo,
            'text-halo-width': 1,
          },
        },
      ];
    case 'places_region':
      return [
        {
          ...layer,
          layout: {
            ...layer.layout,
            'text-font': ['Roboto Bold'],
            'text-size': 12.5,
          },
          paint: { ...layer.paint, 'text-halo-color': palette.labelHalo },
        },
      ];
    case 'places_country':
      return [
        {
          ...layer,
          layout: { ...layer.layout, 'text-font': ['Roboto Medium'] },
          paint: { ...layer.paint, 'text-halo-color': palette.labelHalo },
        },
      ];
    case 'water_label_ocean':
    case 'water_label_lakes':
    case 'water_waterway_label':
      return [
        {
          ...layer,
          ...(layer.id === 'water_waterway_label' ? { minzoom: 11 } : {}),
          layout: {
            ...layer.layout,
            'text-font': ['Roboto Medium Italic'],
            'text-size': [
              'interpolate',
              ['linear'],
              ['zoom'],
              4,
              12,
              10,
              layer.id === 'water_label_ocean' ? 17 : 13,
              14,
              layer.id === 'water_label_ocean' ? 19 : 14,
            ],
            'text-letter-spacing': 0.04,
            'text-transform': 'none',
          },
          paint: {
            ...layer.paint,
            'text-halo-color': palette.waterLabelHalo,
            'text-halo-width': 1.2,
          },
        },
      ];
    case 'earth_label_islands':
      return [
        {
          ...layer,
          layout: {
            ...layer.layout,
            'text-font': ['Roboto Medium Italic'],
            'text-size': 13,
            'text-letter-spacing': 0.03,
          },
          paint: {
            ...layer.paint,
            'text-color': palette.islandLabel,
            'text-halo-color': palette.labelHalo,
          },
        },
      ];
    case 'roads_labels_major':
    case 'roads_labels_minor': {
      const isMajor = layer.id === 'roads_labels_major';
      return [
        {
          ...layer,
          ...(isMajor && {
            // Hairline streets stay unnamed until they widen at zoom 13.
            filter: [
              'all',
              ['in', ['get', 'kind'], ['literal', ['highway', 'major_road']]],
              ['any', ['>=', ['zoom'], 13], ['!', isStreetClass]],
            ] as unknown as SymbolLayer['filter'],
          }),
          layout: {
            ...layer.layout,
            'text-font': [isMajor ? 'Roboto Medium' : 'Roboto Regular'],
            'text-size': [
              'interpolate',
              ['linear'],
              ['zoom'],
              11,
              11,
              15,
              isMajor ? 13 : 11.5,
              18,
              isMajor ? 15 : 14,
            ],
            'text-letter-spacing': 0.05,
            'text-transform': 'uppercase',
          },
          paint: {
            ...layer.paint,
            'text-halo-color': palette.labelHalo,
            'text-halo-width': 1.4,
          },
        },
      ];
    }
    case 'roads_shields': {
      const length = ['to-string', ['length', ['get', 'shield_text']]] as [
        'to-string',
        ['length', ['get', string]],
      ];
      return [
        {
          ...layer,
          layout: {
            ...layer.layout,
            'icon-image': [
              'match',
              ['get', 'network'],
              'US:I',
              ['concat', `${spriteId}:shield-interstate-`, length],
              'US:US',
              ['concat', `${spriteId}:shield-us-`, length],
              ['concat', `${spriteId}:shield-road-`, length],
            ],
            'icon-size': ['interpolate', ['linear'], ['zoom'], 7, 0.85, 12, 1],
            'symbol-spacing': 320,
            'text-font': ['Roboto Condensed Bold'],
            'text-size': ['interpolate', ['linear'], ['zoom'], 7, 10, 12, 11.5],
            'text-offset': [
              'match',
              ['get', 'network'],
              'US:I',
              ['literal', [0, 0.25]],
              ['literal', [0, 0.12]],
            ],
          },
          paint: {
            ...layer.paint,
            'text-color': [
              'match',
              ['get', 'network'],
              'US:I',
              '#ffffff',
              palette.shieldLabel,
            ],
          },
        },
      ];
    }
    case 'pois': {
      const badge = (name: string) => `${spriteId}:badge-${name}`;
      return [
        {
          ...layer,
          filter: [
            'all',
            [
              'in',
              ['get', 'kind'],
              [
                'literal',
                [
                  'park',
                  'garden',
                  'zoo',
                  'forest',
                  'nature_reserve',
                  'stadium',
                  'aerodrome',
                  'station',
                  'ferry_terminal',
                  'bus_stop',
                  'museum',
                  'artwork',
                  'theatre',
                  'attraction',
                  'restaurant',
                  'fast_food',
                  'cafe',
                  'bar',
                  'supermarket',
                  'convenience',
                  'books',
                  'beauty',
                  'electronics',
                  'clothes',
                  'university',
                  'school',
                  'library',
                ],
              ],
            ],
            ['has', 'name'],
            // Parks and airports anchor the wider view, so show them sooner.
            [
              '>=',
              ['zoom'],
              [
                '-',
                ['get', 'min_zoom'],
                [
                  'match',
                  ['get', 'kind'],
                  ['aerodrome', 'park', 'nature_reserve'],
                  1,
                  0,
                ],
              ],
            ],
          ],
          layout: {
            ...withoutRadialAnchors(layer.layout),
            'icon-image': [
              'match',
              ['get', 'kind'],
              'stadium',
              badge('stadium'),
              'aerodrome',
              badge('airport'),
              'station',
              badge('station'),
              'ferry_terminal',
              badge('ferry'),
              'bus_stop',
              badge('bus'),
              ['museum', 'artwork'],
              badge('museum'),
              'theatre',
              badge('theatre'),
              'attraction',
              badge('attraction'),
              ['restaurant', 'fast_food'],
              badge('food'),
              'cafe',
              badge('cafe'),
              'bar',
              badge('bar'),
              [
                'supermarket',
                'convenience',
                'books',
                'beauty',
                'electronics',
                'clothes',
              ],
              badge('shop'),
              ['university', 'school'],
              badge('school'),
              'library',
              badge('library'),
              badge('park'),
            ],
            'icon-size': 0.92,
            'icon-padding': 8,
            'text-font': ['Roboto Medium'],
            'text-size': [
              'interpolate',
              ['linear'],
              ['zoom'],
              10,
              12.5,
              16,
              13.5,
              19,
              15,
            ],
            'text-letter-spacing': 0.01,
            'text-max-width': 9,
            'text-justify': 'auto',
            'text-variable-anchor-offset': [
              'left',
              [0.65, 0],
              'right',
              [-0.65, 0],
              'top',
              [0, 1],
            ],
          },
          paint: {
            ...layer.paint,
            'text-color': [
              'match',
              ['get', 'kind'],
              'stadium',
              poiLabels.stadium,
              ['aerodrome', 'station', 'ferry_terminal', 'bus_stop'],
              poiLabels.transit,
              ['museum', 'artwork', 'theatre'],
              poiLabels.culture,
              'attraction',
              poiLabels.attraction,
              ['restaurant', 'fast_food', 'cafe', 'bar'],
              poiLabels.food,
              [
                'supermarket',
                'convenience',
                'books',
                'beauty',
                'electronics',
                'clothes',
              ],
              poiLabels.shop,
              ['university', 'school', 'library'],
              poiLabels.education,
              poiLabels.park,
            ],
            'text-halo-color': palette.labelHalo,
            'text-halo-width': 1.4,
          },
        },
      ];
    }
    default:
      return [layer];
  }
}

function recolorBaseLayer(layer: Layer, color?: ZoomColor): Layer {
  if (!color) return layer;
  switch (layer.type) {
    case 'background':
      return {
        ...layer,
        paint: { ...layer.paint, 'background-color': zoomColor(color) },
      };
    case 'fill':
      return {
        ...layer,
        paint: { ...layer.paint, 'fill-color': zoomColor(color) },
      };
    case 'line':
      return {
        ...layer,
        paint: { ...layer.paint, 'line-color': zoomColor(color) },
      };
    default:
      return layer;
  }
}

function landcoverPaint(palette: AppleLayerPalette) {
  if (!palette.landcover) return {};
  return {
    'fill-color': [
      'interpolate',
      ['linear'],
      ['zoom'],
      ...palette.landcover.flatMap(([zoom, { forest, ...kinds }]) => [
        zoom,
        ['match', ['get', 'kind'], ...Object.entries(kinds).flat(), forest],
      ]),
    ] as unknown as ExpressionSpecification,
  };
}

export function getAppleInspiredLayers(
  baseLayers: Layer[],
  palette: AppleLayerPalette = applePalette
): Layer[] {
  return baseLayers.flatMap((baseLayer): Layer[] => {
    const layer = recolorBaseLayer(
      baseLayer,
      palette.baseColors?.[baseLayer.id]
    );
    if (layer.type === 'symbol') return styleSymbol(layer, palette);

    if (layer.type === 'fill') {
      switch (layer.id) {
        case 'landcover':
          return [
            {
              ...layer,
              source: landcoverSourceId,
              paint: {
                ...layer.paint,
                ...landcoverPaint(palette),
                'fill-opacity': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  8,
                  1,
                  10,
                  0,
                ],
              },
            },
          ];
        case 'landuse_park':
          return [
            {
              ...layer,
              paint: {
                ...layer.paint,
                'fill-opacity': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  7,
                  0,
                  9,
                  1,
                ],
              },
            },
          ];
        case 'landuse_school':
          return [
            {
              ...layer,
              minzoom: 13,
              paint: { 'fill-color': zoomColor(palette.school) },
            },
            {
              id: 'landuse_commercial',
              type: 'fill',
              source: 'protomaps',
              'source-layer': 'landuse',
              minzoom: 10,
              filter: ['in', 'kind', 'commercial', 'retail'],
              paint: { 'fill-color': zoomColor(palette.commercial) },
            },
            {
              id: 'landuse_pitch',
              type: 'fill',
              source: 'protomaps',
              'source-layer': 'landuse',
              minzoom: 13,
              filter: ['==', 'kind', 'pitch'],
              paint: { 'fill-color': palette.pitch },
            },
          ];
        case 'buildings':
          return [
            {
              ...layer,
              paint: {
                ...layer.paint,
                'fill-opacity': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  14.5,
                  0,
                  15.5,
                  1,
                ],
              },
            },
          ];
        default:
          return [layer];
      }
    }

    if (layer.type !== 'line') return [layer];

    if (layer.id === 'boundaries') {
      const regionLayer = {
        ...layer,
        filter: ['==', 'kind', 'region'] as ['==', string, string],
      };
      return [
        {
          id: 'ferry_routes',
          type: 'line',
          source: 'protomaps',
          'source-layer': 'roads',
          minzoom: 10,
          filter: ['==', 'kind', 'ferry'],
          paint: { 'line-color': palette.ferry, 'line-width': 0.6 },
        },
        {
          ...regionLayer,
          id: 'boundaries_region_band',
          paint: {
            'line-color': palette.regionBorderBand,
            'line-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0, 8, 0.4],
            'line-width': ['interpolate', ['linear'], ['zoom'], 5, 1.5, 12, 5],
          },
        },
        {
          ...regionLayer,
          paint: {
            'line-color': zoomColor(palette.regionBorder),
            'line-dasharray': [
              'step',
              ['zoom'],
              ['literal', [1, 0]],
              7,
              ['literal', [6, 2, 1, 2]],
            ],
            'line-width': 1,
          },
        },
      ];
    }
    if (layer.id === 'boundaries_country') {
      return [
        {
          ...layer,
          paint: {
            'line-color': zoomColor(palette.countryBorder),
            'line-width': 1.6,
          },
        },
      ];
    }
    if (layer.id === 'roads_rail') {
      return [
        {
          ...layer,
          minzoom: 13,
          paint: { ...layer.paint, 'line-color': zoomColor(palette.rail) },
        },
      ];
    }

    const paint = roadPaint(layer.id, palette);
    if (!paint) return [layer];
    const isMajorRoad = /^roads_(tunnels_|bridges_)?major/.test(layer.id);
    const isLink = /^roads_(tunnels_|bridges_)?link/.test(layer.id);
    return [
      {
        ...layer,
        // Narrow overpasses look like white ticks across highways when small.
        ...(/^roads_bridges_minor/.test(layer.id) && { minzoom: 13 }),
        // Other ramps are also in the major road layers, which style them by class.
        ...(isLink && {
          filter: [
            'all',
            layer.filter,
            ['==', 'kind', 'highway'],
          ] as LineLayer['filter'],
        }),
        layout: {
          ...layer.layout,
          // Keep white streets from cutting across the avenues they meet.
          ...(isMajorRoad && {
            'line-sort-key': byRoadClass(3, 2, 1, 0),
          }),
          'line-join': 'round',
          // Rounded ends on casings and short spans stack into dark blobs.
          'line-cap': /casing|tunnels|bridges/.test(layer.id)
            ? 'butt'
            : 'round',
        },
        paint: { ...layer.paint, ...paint },
      },
    ];
  });
}
