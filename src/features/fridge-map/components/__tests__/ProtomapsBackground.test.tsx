import React from 'react';
import { render } from '@testing-library/react';

const mockMoveHandlers: Record<string, (...args: unknown[]) => void> = {};
let mockRenderHandler: (() => void) | undefined;
const mockProtocolTile = jest.fn();
const mockAddProtocol = jest.fn((..._args: unknown[]) => undefined);
const mockMapInstance = {
  jumpTo: jest.fn(),
  setStyle: jest.fn(),
  remove: jest.fn(),
  once: jest.fn((_event: string, handler: () => void) => {
    mockRenderHandler = handler;
  }),
  off: jest.fn(),
  triggerRepaint: jest.fn(),
};
const mockMapConstructor = jest.fn((..._args: unknown[]) => mockMapInstance);
const mockLeafletMap = {
  getCenter: jest.fn(() => ({ lat: 40.7, lng: -73.9 })),
  getZoom: jest.fn(() => 12),
  getZoomScale: jest.fn(
    (zoom: number, fromZoom: number) => 2 ** (zoom - fromZoom)
  ),
  getSize: jest.fn(() => ({ x: 800, y: 600 })),
  project: jest.fn(
    (center: [number, number] | { lat: number; lng: number }, zoom: number) => {
      const [lat, lng] = Array.isArray(center)
        ? center
        : [center.lat, center.lng];
      return {
        x: lng * 100 * 2 ** (zoom - 12),
        y: -lat * 100 * 2 ** (zoom - 12),
      };
    }
  ),
  on: jest.fn((event: string, handler: (...args: unknown[]) => void) => {
    mockMoveHandlers[event] = handler;
  }),
  off: jest.fn(),
  attributionControl: {
    addAttribution: jest.fn(),
    removeAttribution: jest.fn(),
  },
};

jest.mock('maplibre-gl', () => ({
  __esModule: true,
  default: {
    Map: function (...args: unknown[]) {
      return mockMapConstructor(...args);
    },
    addProtocol: (...args: unknown[]) => mockAddProtocol(...args),
  },
}));
const mockProtocolAdd = jest.fn();
const mockFetchedUrls: string[] = [];
jest.mock('pmtiles', () => ({
  Protocol: function () {
    return {
      add: (...args: unknown[]) => mockProtocolAdd(...args),
      tile: (...args: unknown[]) => mockProtocolTile(...args),
    };
  },
  PMTiles: function (source: unknown) {
    return { source };
  },
  FetchSource: function (url: string) {
    return {
      mustReload: false,
      getBytes: async () => {
        mockFetchedUrls.push(url);
        return { data: new ArrayBuffer(0) };
      },
    };
  },
}));
jest.mock('@protomaps/basemaps', () => ({
  layers: jest.fn(() => [{ id: 'protomaps-background' }]),
  namedFlavor: jest.fn(() => ({ background: '#fff' })),
}));
jest.mock('react-leaflet', () => ({
  useMap: () => mockLeafletMap,
}));

import { ProtomapsBackground } from '../ProtomapsBackground';

beforeEach(() => {
  jest.clearAllMocks();
  mockRenderHandler = undefined;
  mockLeafletMap.getCenter.mockReturnValue({ lat: 40.7, lng: -73.9 });
  mockLeafletMap.getZoom.mockReturnValue(12);
  Object.keys(mockMoveHandlers).forEach((event) => {
    delete mockMoveHandlers[event];
  });
});

it('registers PMTiles and renders the Cloudflare Protomaps style', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const { unmount, rerender } = render(
    <div data-testid="leaflet-pane">
      <ProtomapsBackground language="en" host={host} styleId="friendly" />
    </div>
  );

  expect(mockAddProtocol).toHaveBeenCalledWith('pmtiles', expect.any(Function));

  const { source } = mockProtocolAdd.mock.calls[0][0];
  const archive = 'https://tiles.fridgefinder.app/20261126.pmtiles';
  await source.getBytes(0, 16384);
  await source.getBytes(16384, 100);
  expect(source.getKey()).toBe(archive);
  expect(mockFetchedUrls).toEqual([
    `${archive}?range=0-16384`,
    `${archive}?range=16384-100`,
  ]);
  expect(mockMapConstructor).toHaveBeenCalledWith(
    expect.objectContaining({
      center: [-73.9, 40.7],
      zoom: 11,
      interactive: false,
      style: expect.objectContaining({
        glyphs:
          'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf',
        sprite: 'https://protomaps.github.io/basemaps-assets/sprites/v4/light',
        sources: {
          protomaps: expect.objectContaining({
            type: 'vector',
            url: 'pmtiles://https://tiles.fridgefinder.app/20261126.pmtiles',
          }),
        },
        layers: [{ id: 'protomaps-background' }],
      }),
    })
  );
  const mapHost = host.querySelector('[aria-hidden="true"]');
  expect(mapHost).not.toBeNull();
  expect(
    document.querySelector('[data-testid="leaflet-pane"] [aria-hidden="true"]')
  ).toBeNull();
  expect(mockMapConstructor).toHaveBeenCalledWith(
    expect.objectContaining({ container: mapHost })
  );

  rerender(
    <div data-testid="leaflet-pane">
      <ProtomapsBackground language="en" host={host} styleId="fridgeFinder2" />
    </div>
  );
  expect(mockMapInstance.setStyle).toHaveBeenCalledWith(
    expect.objectContaining({
      layers: [{ id: 'protomaps-background' }],
    })
  );

  mockLeafletMap.getCenter.mockReturnValue({ lat: 41, lng: -74 });
  mockLeafletMap.getZoom.mockReturnValue(13);
  mockMoveHandlers.move();
  mockMoveHandlers.move();
  expect(mockMapInstance.jumpTo).toHaveBeenCalledWith({
    center: [-74, 41],
    zoom: 12,
  });
  expect(mockMapInstance.jumpTo).toHaveBeenCalledTimes(1);

  unmount();
  expect(mockMapInstance.remove).toHaveBeenCalledTimes(1);
  expect(mockLeafletMap.off).toHaveBeenCalledWith(
    'move',
    mockMoveHandlers.move
  );
  host.remove();
});

it('animates the background with Leaflet and clears the transform after rendering', () => {
  const host = document.createElement('div');
  document.body.append(host);
  const { unmount } = render(
    <ProtomapsBackground language="en" host={host} styleId="friendly" />
  );
  const container = host.querySelector<HTMLElement>('[aria-hidden="true"]')!;

  mockMoveHandlers.zoomanim({ center: { lat: 40.7, lng: -73.9 }, zoom: 13 });
  expect(container.style.transform).toBe(
    'translate3d(-400px, -300px, 0) scale(2)'
  );
  expect(container.style.transition).toBe(
    'transform 0.25s cubic-bezier(0, 0, 0.25, 1)'
  );
  expect(mockMapInstance.jumpTo).not.toHaveBeenCalled();

  mockLeafletMap.getZoom.mockReturnValue(13);
  mockMoveHandlers.move();
  expect(mockMapInstance.jumpTo).toHaveBeenCalledWith({
    center: [-73.9, 40.7],
    zoom: 12,
  });
  expect(container.style.transform).not.toBe('');
  expect(mockMapInstance.triggerRepaint).toHaveBeenCalledTimes(1);
  mockRenderHandler?.();
  expect(container.style.transform).toBe('');
  expect(container.style.transition).toBe('');

  mockMoveHandlers.zoomanim({ center: { lat: 41, lng: -74 }, zoom: 12 });
  const translation = container.style.transform.match(
    /^translate3d\(([-.\d]+)px, ([-.\d]+)px, 0\) scale\(0.5\)$/
  );
  expect(translation).not.toBeNull();
  expect(Number(translation?.[1])).toBeCloseTo(210);
  expect(Number(translation?.[2])).toBeCloseTo(180);
  mockLeafletMap.getCenter.mockReturnValue({ lat: 41, lng: -74 });
  mockLeafletMap.getZoom.mockReturnValue(12);
  mockMoveHandlers.move();
  unmount();
  expect(mockLeafletMap.off).toHaveBeenCalledWith(
    'zoomanim',
    mockMoveHandlers.zoomanim
  );
  expect(mockMapInstance.off).toHaveBeenCalledWith('render', mockRenderHandler);
  host.remove();
});

it('clears an animated zoom even when the final view does not change', () => {
  const host = document.createElement('div');
  document.body.append(host);
  const { unmount } = render(
    <ProtomapsBackground language="en" host={host} styleId="friendly" />
  );
  const container = host.querySelector<HTMLElement>('[aria-hidden="true"]')!;
  mockMoveHandlers.zoomanim({ center: { lat: 40.7, lng: -73.9 }, zoom: 12 });
  mockMoveHandlers.move();
  expect(mockMapInstance.jumpTo).not.toHaveBeenCalled();
  expect(mockMapInstance.triggerRepaint).toHaveBeenCalledTimes(1);
  mockRenderHandler?.();
  expect(container.style.transform).toBe('');
  unmount();
  host.remove();
});

it('initializes when the host becomes available and follows host replacements', () => {
  const firstHost = document.createElement('div');
  const secondHost = document.createElement('div');
  document.body.append(firstHost, secondHost);
  const { rerender, unmount } = render(
    <ProtomapsBackground language="en" host={null} styleId="friendly" />
  );
  expect(mockMapConstructor).not.toHaveBeenCalled();

  rerender(
    <ProtomapsBackground
      language="en"
      host={firstHost}
      styleId="fridgeFinder2"
    />
  );
  expect(mockMapConstructor).toHaveBeenCalledTimes(1);
  expect(mockMapInstance.setStyle).not.toHaveBeenCalled();
  expect(mockMapConstructor).toHaveBeenLastCalledWith(
    expect.objectContaining({ container: firstHost.firstChild?.firstChild })
  );

  rerender(
    <ProtomapsBackground
      language="en"
      host={secondHost}
      styleId="fridgeFinder2"
    />
  );
  expect(mockMapInstance.remove).toHaveBeenCalledTimes(1);
  expect(mockMapConstructor).toHaveBeenCalledTimes(2);
  expect(mockMapConstructor).toHaveBeenLastCalledWith(
    expect.objectContaining({ container: secondHost.firstChild?.firstChild })
  );

  unmount();
  expect(mockMapInstance.remove).toHaveBeenCalledTimes(2);
  firstHost.remove();
  secondHost.remove();
});

it('only updates the camera when the Leaflet view changes', () => {
  const host = document.createElement('div');
  document.body.append(host);
  const { unmount } = render(
    <ProtomapsBackground language="en" host={host} styleId="friendly" />
  );

  mockMoveHandlers.move();
  expect(mockMapInstance.jumpTo).not.toHaveBeenCalled();

  mockLeafletMap.getZoom.mockReturnValue(13);
  mockMoveHandlers.move();
  expect(mockMapInstance.jumpTo).toHaveBeenLastCalledWith({
    center: [-73.9, 40.7],
    zoom: 12,
  });

  mockLeafletMap.getCenter.mockReturnValue({ lat: 41, lng: -73.9 });
  mockMoveHandlers.move();
  expect(mockMapInstance.jumpTo).toHaveBeenLastCalledWith({
    center: [-73.9, 41],
    zoom: 12,
  });
  expect(mockMapInstance.jumpTo).toHaveBeenCalledTimes(2);

  unmount();
  host.remove();
});

it.each([
  ['appleInspired', 'apple', 'apple-inspired'],
  ['fridgeFinder2', 'fridge-finder-2', 'fridge-finder-2'],
] as const)('adds the %s sprite and land cover source', (styleId, id, file) => {
  const host = document.createElement('div');
  document.body.append(host);
  const { unmount } = render(
    <ProtomapsBackground language="en" host={host} styleId={styleId} />
  );

  expect(mockMapConstructor).toHaveBeenCalledWith(
    expect.objectContaining({
      style: expect.objectContaining({
        sprite: expect.arrayContaining([
          {
            id,
            url: `${window.location.origin}/map-sprites/${file}`,
          },
        ]),
        sources: expect.objectContaining({
          'protomaps-landcover': expect.objectContaining({ maxzoom: 7 }),
        }),
      }),
    })
  );
  unmount();
  host.remove();
});

it('routes condensed glyphs without changing other map requests', () => {
  const host = document.createElement('div');
  document.body.append(host);
  const { unmount } = render(
    <ProtomapsBackground language="en" host={host} styleId="friendly" />
  );
  const options = mockMapConstructor.mock.calls[0][0];
  if (
    !options ||
    typeof options !== 'object' ||
    !('transformRequest' in options) ||
    typeof options.transformRequest !== 'function'
  ) {
    throw new Error('Missing map request transformer');
  }
  const transformRequest = options.transformRequest;
  const base = 'https://protomaps.github.io/basemaps-assets/fonts';
  const condensed = `${base}/Roboto Condensed Bold`;

  expect(transformRequest(`${condensed}/0-255.pbf`, 'Glyphs')).toEqual({
    url: 'https://raw.githubusercontent.com/korywka/fonts.pbf/2d1fd482a5afa0a856277148ee0af3cc6a9db0ff/Roboto%20Condensed%20Bold/0-255.pbf',
  });
  expect(transformRequest(`${condensed}/1536-1791.pbf`, 'Glyphs')).toEqual({
    url: `${base}/Noto%20Sans%20Medium/1536-1791.pbf`,
  });
  expect(
    transformRequest(`${base}/Roboto Medium Italic/0-255.pbf`, 'Glyphs')
  ).toEqual({
    url: 'https://raw.githubusercontent.com/korywka/fonts.pbf/2d1fd482a5afa0a856277148ee0af3cc6a9db0ff/Roboto%20Medium%20Italic/0-255.pbf',
  });
  expect(
    transformRequest(`${base}/Roboto Medium Italic/1536-1791.pbf`, 'Glyphs')
  ).toEqual({ url: `${base}/Noto%20Sans%20Italic/1536-1791.pbf` });
  const regular = `${base}/Roboto Condensed Regular`;
  expect(transformRequest(`${regular}/0-255.pbf`, 'Glyphs')).toEqual({
    url: 'https://raw.githubusercontent.com/korywka/fonts.pbf/2d1fd482a5afa0a856277148ee0af3cc6a9db0ff/Roboto%20Condensed%20Regular/0-255.pbf',
  });
  expect(transformRequest(`${regular}/1536-1791.pbf`, 'Glyphs')).toEqual({
    url: `${base}/Noto%20Sans%20Regular/1536-1791.pbf`,
  });
  expect(
    transformRequest(`${base}/Noto Sans Regular/0-255.pbf`, 'Glyphs')
  ).toEqual({
    url: `${base}/Noto Sans Regular/0-255.pbf`,
  });
  expect(transformRequest(`${condensed}/0-255.pbf`, 'Tile')).toEqual({
    url: `${condensed}/0-255.pbf`,
  });
  unmount();
  host.remove();
});
