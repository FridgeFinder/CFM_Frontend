import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

/**
 * Leaflet only re-measures itself on window resizes. This also handles layout
 * changes, panning by however far the map's left edge moved so that streets and
 * markers stay where they are on screen.
 */
export function useMapResize(): void {
  const map = useMap();

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;

    const container = map.getContainer();
    let previousLeft = container.getBoundingClientRect().left;

    const observer = new ResizeObserver(() => {
      const { left, width } = container.getBoundingClientRect();
      // The mobile list view hides the map with display: none.
      if (width === 0) return;

      const shift = left - previousLeft;
      previousLeft = left;

      const size = map.getSize();
      if (
        size.x === container.clientWidth &&
        size.y === container.clientHeight
      ) {
        return;
      }

      map.invalidateSize({ pan: false });
      if (shift !== 0) map.panBy([shift, 0], { animate: false });
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, [map]);
}
