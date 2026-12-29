import type { AppleLayerPalette } from './appleInspiredLayers';

/**
 * Colors sampled from the live fridgefinder.app basemap at each zoom level.
 * Stops use MapLibre zooms, which are one lower than the live Leaflet zooms.
 */
const water = [
  [3, '#6cd2e7'],
  [5, '#78d5e9'],
  [7, '#84d7eb'],
  [9, '#90daee'],
] as const;

const land = [
  [5, '#f5f0e4'],
  [7, '#f7f7f7'],
  [11, '#f7f7f7'],
  [12, '#f6f5f5'],
  [13, '#f5f3f3'],
  [14, '#f5f3f3'],
  [15, '#f6f5f5'],
  [16, '#f8f7f7'],
] as const;

export const fridgeFinder2Palette: AppleLayerPalette = {
  spriteId: 'fridge-finder-2',
  labelHalo: 'rgba(255, 255, 255, 0.95)',
  waterLabelHalo: 'rgba(233, 248, 252, 0.9)',
  highway: [
    [5, '#a0c4d1'],
    [7, '#abbcd6'],
    [11, '#abbcd6'],
    [12, '#9bb0cb'],
    [13, '#8ba5c1'],
  ],
  highwayCasing: [
    [7, '#9aaccb'],
    [10, '#899cc0'],
    [12, '#839bbd'],
    [13, '#7795b6'],
  ],
  arterial: [
    [5, '#b0d9ce'],
    [7, '#d6dee6'],
    [10.5, '#d6dee6'],
    [12, '#d8e0e7', '#dfe5eb'],
    [14, '#d8e0e7', '#d8e0e7'],
    [15, '#d8e0e7', '#ccd7e0'],
    [16, '#cbd9e6', '#cbd9e6'],
    [17, '#bac9d7', '#bac9d7'],
  ],
  arterialCasing: [
    [10.5, '#d6dee6'],
    [12, '#d0d8df', '#dfe5eb'],
    [14, '#c4ced6', '#cbd4dc'],
    [15, '#c1cbd3', '#c1cbd3'],
    [16, '#bdc9d6', '#bdc9d6'],
    [17, '#b2bfcd', '#b2bfcd'],
  ],
  street: [
    [11, '#e7ebef'],
    [13, '#dfe5eb'],
    [14, '#d8e0e7'],
    [15, '#ccd7e0'],
    [16, '#cbd9e6'],
    [17, '#bac9d7'],
  ],
  streetCasing: [
    [13, '#dfe5eb'],
    [14, '#cbd4dc'],
    [15, '#c1cbd3'],
    [16, '#bdc9d6'],
    [17, '#b2bfcd'],
  ],
  service: [
    [14, '#ebeef1'],
    [16, '#ffffff'],
  ],
  serviceCasing: [
    [14, '#e0e5ea'],
    [16, '#e9eaef'],
  ],
  rail: [
    [14, '#a9afb5'],
    [16, '#c9cfd6'],
  ],
  ferry: '#51c2e1',
  countryBorder: '#4e5256',
  regionBorder: '#7d8a8a',
  regionBorderBand: '#c3cfd8',
  school: [
    [14, '#efecec'],
    [16, '#f1f1f3'],
  ],
  commercial: [
    [15, '#f8f0de'],
    [16, '#faf5eb'],
  ],
  pitch: '#a9eac2',
  cityLabel: '#2f3034',
  cityLabelMinor: '#4e5256',
  cityLabelClose: '#3c4043',
  islandLabel: '#4e5256',
  shieldLabel: '#3c4043',
  poiLabels: {
    park: '#19865f',
    stadium: '#8242d3',
    transit: '#3b5162',
    culture: '#8242d3',
    attraction: '#8242d3',
    food: '#d65900',
    shop: '#1a73e8',
    education: '#546e7a',
  },
  baseColors: {
    // Shows while tiles load; loaded tiles draw their own water.
    background: land,
    water,
    water_stream: water,
    water_river: water,
    earth: land,
    landuse_pier: land,
    landuse_aerodrome: [
      [9, '#d5e0f6'],
      [11, '#dce5f6'],
      [12, '#e0e8f7'],
    ],
    buildings: [
      [15, '#f4f3f3'],
      [16, '#e9eaef'],
    ],
  },
  landcover: [
    [
      3,
      {
        grassland: '#e2efdf',
        barren: '#f5f0e4',
        urban_area: '#bbecd8',
        farmland: '#bbecd8',
        glacier: '#ffffff',
        scrub: '#f5f0e4',
        forest: '#a7e6cc',
      },
    ],
    [
      5,
      {
        grassland: '#eef0e2',
        barren: '#f5f0e4',
        urban_area: '#dcf3e8',
        farmland: '#c1efda',
        glacier: '#ffffff',
        scrub: '#f5f0e4',
        forest: '#afeacf',
      },
    ],
    [
      7,
      {
        grassland: '#eff1e4',
        barren: '#f5f0e5',
        urban_area: '#f7f7f7',
        farmland: '#d3f8e2',
        glacier: '#ffffff',
        scrub: '#f5f0e5',
        forest: '#c3f2d8',
      },
    ],
    [
      8,
      {
        grassland: '#f3f4ec',
        barren: '#f7f5f0',
        urban_area: '#f7f7f7',
        farmland: '#ecf8f1',
        glacier: '#ffffff',
        scrub: '#f6f4ef',
        forest: '#daf5e6',
      },
    ],
    [
      9,
      {
        grassland: '#f7f7f7',
        barren: '#f7f7f7',
        urban_area: '#f7f7f7',
        farmland: '#f7f7f7',
        glacier: '#ffffff',
        scrub: '#f7f7f7',
        forest: '#eff7f2',
      },
    ],
  ],
};
