import { layers, namedFlavor } from '@protomaps/basemaps';
import type { Flavor } from '@protomaps/basemaps';
import { getAppleInspiredLayers } from './appleInspiredLayers';
import { fridgeFinder2Palette } from './fridgeFinder2Palette';

export const mapStyleOptions = [
  {
    id: 'appleInspired',
    label: 'Apple Inspired',
    description: 'Ivory land, fresh greens, and lavender-gray highways',
    swatch:
      'linear-gradient(135deg, #8cdaf6 0 40%, #c2e6aa 40% 68%, #b1b8c9 68%)',
  },
  {
    id: 'fridgeFinder2',
    label: 'FridgeFinder 2.0',
    description: 'Clear blue water, mint parks, and blue-gray streets',
    swatch:
      'linear-gradient(135deg, #90daee 0 40%, #c3f1d5 40% 68%, #8ba5c1 68%)',
  },
  {
    id: 'friendly',
    label: 'Friendly',
    description: 'Soft, welcoming colors and gentle contrast',
    swatch:
      'linear-gradient(135deg, #bce6e1 0 40%, #d8ebc7 40% 68%, #fff4df 68%)',
  },
  {
    id: 'popGallery',
    label: 'Pop Gallery',
    description: 'Playful lavender, blue, and golden color blocks',
    swatch:
      'linear-gradient(135deg, #65bcd9 0 40%, #f2bf6e 40% 68%, #d8d0f0 68%)',
  },
  {
    id: 'papelPicado',
    label: 'Papel Picado',
    description: 'Bright turquoise, pink, and festive gold',
    swatch:
      'linear-gradient(135deg, #4aa9ae 0 40%, #f3bb62 40% 68%, #eac9df 68%)',
  },
] as const;

export type MapStyleId = (typeof mapStyleOptions)[number]['id'];

export const defaultMapStyle: MapStyleId = 'fridgeFinder2';

export function getMapFlavor(styleId: MapStyleId): Flavor {
  const light = namedFlavor('light');

  switch (styleId) {
    case 'appleInspired':
      return {
        ...light,
        landcover: {
          grassland: '#d6edbe',
          barren: '#f3ecd6',
          urban_area: '#f1f0eb',
          farmland: '#e1f1c2',
          glacier: '#ffffff',
          scrub: '#d6edbe',
          forest: '#c3e5a9',
        },
        background: '#8cdaf6',
        earth: '#f6f3ea',
        water: '#8cdaf6',
        park_a: '#cdeab5',
        park_b: '#cdeab5',
        wood_a: '#c2e6aa',
        wood_b: '#c2e6aa',
        scrub_a: '#d6edbe',
        scrub_b: '#d6edbe',
        beach: '#f3ecd0',
        sand: '#f3ecd0',
        hospital: '#fbe8e5',
        aerodrome: '#e2e9f1',
        runway: '#cdd6e2',
        zoo: '#cdeab5',
        military: '#ece9e2',
        pier: '#f6f3ea',
        buildings: '#e9e9e2',
        pedestrian: '#f3eee5',
        other: '#dddbd6',
        minor_service_casing: '#dadad8',
        minor_casing: '#dadad8',
        minor_service: '#ffffff',
        minor_a: '#ffffff',
        minor_b: '#ffffff',
        link: '#b5b5b9',
        major: '#e2e2e7',
        highway: '#b5b5b9',
        roads_label_minor: '#4a4b4c',
        roads_label_major: '#3a3b3c',
        ocean_label: '#27588f',
        city_label: '#1f2022',
        subplace_label: '#606465',
        subplace_label_halo: '#ffffff',
        state_label: '#7a3d68',
        country_label: '#55585a',
      };
    case 'fridgeFinder2':
      return {
        ...light,
        background: '#90daee',
        earth: '#f5f3f3',
        water: '#90daee',
        park_a: '#c3f1d5',
        park_b: '#c3f1d5',
        wood_a: '#c9f3da',
        wood_b: '#c9f3da',
        scrub_a: '#d3f8e2',
        scrub_b: '#d3f8e2',
        beach: '#f7eccf',
        sand: '#f7eccf',
        glacier: '#ffffff',
        hospital: '#fce8e6',
        aerodrome: '#e0e8f7',
        runway: '#f3f6ff',
        zoo: '#c3f1d5',
        military: '#efecec',
        pier: '#f5f3f3',
        buildings: '#e9eaef',
        pedestrian: '#f1f3f4',
        other: '#dfe5eb',
        minor_service_casing: '#d8e0e7',
        minor_casing: '#d8e0e7',
        minor_service: '#ffffff',
        minor_a: '#d8e0e7',
        minor_b: '#d8e0e7',
        link: '#8ba5c1',
        major: '#d8e0e7',
        highway: '#8ba5c1',
        roads_label_minor: '#354557',
        roads_label_major: '#283848',
        ocean_label: '#075f6d',
        city_label: '#2f3034',
        subplace_label: '#3c4043',
        subplace_label_halo: '#ffffff',
        state_label: '#4e5256',
        country_label: '#2f3034',
      };
    case 'papelPicado':
      return {
        ...light,
        background: '#eac9df',
        earth: '#eac9df',
        water: '#4aa9ae',
        park_a: '#f6cc83',
        park_b: '#f3bb62',
        wood_a: '#efc176',
        wood_b: '#e7aa55',
        scrub_a: '#f5d9a1',
        scrub_b: '#efc884',
        beach: '#f7dfb3',
        buildings: '#dcb3d0',
        pedestrian: '#f2dce9',
        minor_casing: '#b594b5',
        minor_service_casing: '#b594b5',
        minor_service: '#fff0e7',
        minor_a: '#dcb6d2',
        minor_b: '#fff6ee',
        link: '#fff6ee',
        major: '#fff0d8',
        major_casing_early: '#c19eaa',
        major_casing_late: '#c19eaa',
        highway: '#eaa0ad',
        highway_casing_early: '#b96182',
        highway_casing_late: '#b96182',
        bridges_minor_casing: '#b594b5',
        bridges_minor: '#fff6ee',
        bridges_major_casing: '#c19eaa',
        bridges_major: '#fff0d8',
        bridges_highway_casing: '#b96182',
        bridges_highway: '#eaa0ad',
        roads_label_minor: '#392b43',
        roads_label_major: '#302839',
        ocean_label: '#0b3236',
        city_label: '#392b43',
        subplace_label: '#392b43',
        state_label: '#392b43',
        country_label: '#392b43',
      };
    case 'popGallery':
      return {
        ...light,
        background: '#d8d0f0',
        earth: '#d8d0f0',
        water: '#65bcd9',
        park_a: '#f7ce8c',
        park_b: '#f2bf6e',
        wood_a: '#efbd7c',
        wood_b: '#e8ab65',
        scrub_a: '#f4d7a3',
        scrub_b: '#efc38b',
        beach: '#f7d8af',
        buildings: '#c8bce5',
        pedestrian: '#e6ddf4',
        minor_casing: '#aa9cc8',
        minor_service_casing: '#aa9cc8',
        minor_service: '#f6efff',
        minor_a: '#c7b9df',
        minor_b: '#fbf4ff',
        link: '#fbf4ff',
        major: '#fff0cf',
        major_casing_early: '#c4a8ba',
        major_casing_late: '#c4a8ba',
        highway: '#ef9a9d',
        highway_casing_early: '#be687b',
        highway_casing_late: '#be687b',
        bridges_minor_casing: '#aa9cc8',
        bridges_minor: '#fbf4ff',
        bridges_major_casing: '#c4a8ba',
        bridges_major: '#fff0cf',
        bridges_highway_casing: '#be687b',
        bridges_highway: '#ef9a9d',
        roads_label_minor: '#302b4c',
        roads_label_major: '#302b4c',
        ocean_label: '#153c50',
        city_label: '#302b4c',
        subplace_label: '#302b4c',
        state_label: '#302b4c',
        country_label: '#302b4c',
      };
    case 'friendly':
      return {
        ...light,
        background: '#fffaf2',
        earth: '#f6eddf',
        park_a: '#d8ebc7',
        park_b: '#c5e2b2',
        wood_a: '#cfe7c2',
        wood_b: '#b9dba9',
        water: '#bce6e1',
        beach: '#f9e7c7',
        buildings: '#f0e1d8',
        pedestrian: '#f5eadc',
        minor_a: '#fffdf9',
        minor_b: '#ffffff',
        link: '#ffffff',
        major: '#fffdf9',
        highway: '#f5d6a0',
        roads_label_minor: '#77685f',
        roads_label_major: '#5e4f49',
        ocean_label: '#356060',
        city_label: '#554b48',
        state_label: '#554b48',
        country_label: '#554b48',
      };
    default:
      throw new Error(`Unsupported map style: ${styleId}`);
  }
}

export function getMapLayers(styleId: MapStyleId, language: string) {
  const flavor = getMapFlavor(styleId);
  const mapLayers = layers('protomaps', flavor, {
    lang: language,
  }).map((layer): typeof layer => {
    if (
      (styleId === 'appleInspired' ||
        styleId === 'fridgeFinder2' ||
        styleId === 'friendly') &&
      layer.id === 'landuse_industrial' &&
      layer.type === 'fill'
    ) {
      return { ...layer, layout: { ...layer.layout, visibility: 'none' } };
    }
    return layer;
  });
  if (styleId === 'appleInspired') {
    return getAppleInspiredLayers(mapLayers);
  }
  if (styleId === 'fridgeFinder2') {
    return getAppleInspiredLayers(mapLayers, fridgeFinder2Palette);
  }
  return mapLayers;
}
