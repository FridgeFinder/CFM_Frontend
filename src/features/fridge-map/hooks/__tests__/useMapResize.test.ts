import { renderHook } from '@testing-library/react';
import { useMapResize } from '../useMapResize';

const container = document.createElement('div');
let rect = { left: 0, width: 0 };
let mapSize = { x: 0, y: 0 };
let resize: () => void;
const disconnect = jest.fn();

const mockMap = {
  getContainer: () => container,
  getSize: () => mapSize,
  invalidateSize: jest.fn(),
  panBy: jest.fn(),
};
jest.mock('react-leaflet', () => ({ useMap: () => mockMap }));

const originalResizeObserver = global.ResizeObserver;

function layout(left: number, width: number) {
  rect = { left, width };
}

beforeEach(() => {
  jest.clearAllMocks();
  container.getBoundingClientRect = () => rect as DOMRect;
  Object.defineProperties(container, {
    clientWidth: { configurable: true, get: () => rect.width },
    clientHeight: { configurable: true, get: () => 600 },
  });
  global.ResizeObserver = class {
    constructor(callback: ResizeObserverCallback) {
      resize = () => callback([], this as unknown as ResizeObserver);
    }
    observe = jest.fn();
    unobserve = jest.fn();
    disconnect = disconnect;
  };
  layout(400, 800);
  mapSize = { x: 800, y: 600 };
});

afterEach(() => {
  global.ResizeObserver = originalResizeObserver;
});

it('keeps the map still on screen when its left edge moves', () => {
  renderHook(() => useMapResize());
  layout(0, 1200);
  resize();
  expect(mockMap.invalidateSize).toHaveBeenCalledWith({ pan: false });
  expect(mockMap.panBy).toHaveBeenLastCalledWith([-400, 0], { animate: false });

  mapSize = { x: 1200, y: 600 };
  layout(400, 800);
  resize();
  expect(mockMap.panBy).toHaveBeenLastCalledWith([400, 0], { animate: false });
});

it('leaves resizes Leaflet has already handled alone', () => {
  renderHook(() => useMapResize());
  layout(350, 700);
  mapSize = { x: 700, y: 600 };
  resize();
  expect(mockMap.invalidateSize).not.toHaveBeenCalled();
  expect(mockMap.panBy).not.toHaveBeenCalled();
});

it('ignores the map being hidden and stops observing on unmount', () => {
  const { unmount } = renderHook(() => useMapResize());
  layout(0, 0);
  resize();
  expect(mockMap.invalidateSize).not.toHaveBeenCalled();
  unmount();
  expect(disconnect).toHaveBeenCalled();
});
