'use client';

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import maplibregl from 'maplibre-gl';
import { FetchSource, PMTiles, Protocol } from 'pmtiles';
import type { Source } from 'pmtiles';
import { useMap } from 'react-leaflet';
import type { ZoomAnimEvent } from 'leaflet';
import {
  applePalette,
  landcoverMaxZoom,
  landcoverSourceId,
} from '../config/appleInspiredLayers';
import { fridgeFinder2Palette } from '../config/fridgeFinder2Palette';
import { getMapLayers } from '../config/mapStyles';
import type { MapStyleId } from '../config/mapStyles';

const defaultArchiveUrl = 'https://tiles.fridgefinder.app/20261126.pmtiles';
const archiveUrl =
  process.env.NEXT_PUBLIC_PROTOMAPS_URL?.trim() || defaultArchiveUrl;
const spriteUrl =
  'https://protomaps.github.io/basemaps-assets/sprites/v4/light';
const glyphBaseUrl = 'https://protomaps.github.io/basemaps-assets/fonts';
const robotoGlyphBaseUrl =
  'https://raw.githubusercontent.com/korywka/fonts.pbf/2d1fd482a5afa0a856277148ee0af3cc6a9db0ff';
const customSprites: Partial<Record<MapStyleId, { id: string; file: string }>> =
  {
    appleInspired: { id: applePalette.spriteId, file: 'apple-inspired' },
    fridgeFinder2: {
      id: fridgeFinder2Palette.spriteId,
      file: 'fridge-finder-2',
    },
  };
const protocol = new Protocol();
let protocolRegistered = false;

// Chrome queues concurrent range requests that share a URL behind one cache
// lock, so each range gets its own URL to let tiles download in parallel.
function createParallelSource(url: string): Source {
  let mustReload = false;

  return {
    getKey: () => url,
    getBytes: async (offset, length, signal, etag) => {
      const rangeUrl = new URL(url, window.location.href);
      rangeUrl.searchParams.set('range', `${offset}-${length}`);
      const source = new FetchSource(rangeUrl.toString());
      source.mustReload = mustReload;
      try {
        return await source.getBytes(offset, length, signal, etag);
      } finally {
        mustReload ||= source.mustReload;
      }
    },
  };
}

function transformGlyphRequest(url: string, resourceType?: string) {
  if (resourceType !== 'Glyphs') return { url };
  const match = url.match(
    /^https:\/\/protomaps\.github\.io\/basemaps-assets\/fonts\/Roboto (Condensed Bold|Condensed Regular|Bold|Medium|Regular|Medium Italic)\/(\d+)-\d+\.pbf$/
  );
  if (!match) return { url };

  const face = match[1];
  const fallback = face.includes('Italic')
    ? 'Italic'
    : face.includes('Regular')
      ? 'Regular'
      : 'Medium';
  const range = url.slice(url.lastIndexOf('/') + 1);
  const start = Number(match[2]);
  const hasRobotoGlyphs =
    start < 512 || (start >= 768 && start < 1280) || start === 7680;
  const baseUrl = hasRobotoGlyphs
    ? `${robotoGlyphBaseUrl}/Roboto%20${encodeURIComponent(face)}`
    : `${glyphBaseUrl}/Noto%20Sans%20${fallback}`;

  return { url: `${baseUrl}/${range}` };
}

function registerPmtilesProtocol(): void {
  if (protocolRegistered) return;
  protocol.add(new PMTiles(createParallelSource(archiveUrl)));
  maplibregl.addProtocol('pmtiles', protocol.tile);
  protocolRegistered = true;
}

function toMapLibreZoom(leafletZoom: number): number {
  return leafletZoom - 1;
}

function createStyle(styleId: MapStyleId, language: string) {
  const customSprite = customSprites[styleId];
  const archive = { type: 'vector' as const, url: `pmtiles://${archiveUrl}` };

  return {
    version: 8 as const,
    glyphs: `${glyphBaseUrl}/{fontstack}/{range}.pbf`,
    sprite: customSprite
      ? [
          { id: 'default', url: spriteUrl },
          {
            id: customSprite.id,
            url: `${window.location.origin}/map-sprites/${customSprite.file}`,
          },
        ]
      : spriteUrl,
    sources: {
      protomaps: {
        ...archive,
        attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
      },
      ...(customSprite && {
        [landcoverSourceId]: { ...archive, maxzoom: landcoverMaxZoom },
      }),
    },
    layers: getMapLayers(styleId, language),
  };
}

export function ProtomapsBackground({
  language,
  host,
  styleId,
}: {
  language: string;
  host: HTMLElement | null;
  styleId: MapStyleId;
}): React.ReactPortal | null {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const appliedStyleRef = useRef(`${styleId}:${language}`);
  const currentStyleRef = useRef({ styleId, language });
  const leafletMap = useMap();

  useEffect(() => {
    currentStyleRef.current = { styleId, language };
  }, [language, styleId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    registerPmtilesProtocol();
    const center = leafletMap.getCenter();
    let lastLat = center.lat;
    let lastLng = center.lng;
    let lastZoom = leafletMap.getZoom();
    const map = new maplibregl.Map({
      container,
      center: [center.lng, center.lat],
      zoom: toMapLibreZoom(lastZoom),
      interactive: false,
      attributionControl: false,
      transformRequest: transformGlyphRequest,
      style: createStyle(
        currentStyleRef.current.styleId,
        currentStyleRef.current.language
      ),
    });
    mapRef.current = map;
    appliedStyleRef.current = `${currentStyleRef.current.styleId}:${currentStyleRef.current.language}`;
    let zoomAnimating = false;
    const clearZoomTransform = () => {
      container.style.transition = '';
      container.style.transform = '';
    };
    const animateZoom = (event: ZoomAnimEvent) => {
      map.off('render', clearZoomTransform);
      zoomAnimating = true;
      const scale = leafletMap.getZoomScale(event.zoom, lastZoom);
      const previousCenter = leafletMap.project([lastLat, lastLng], event.zoom);
      const nextCenter = leafletMap.project(event.center, event.zoom);
      const size = leafletMap.getSize();
      const x = previousCenter.x - nextCenter.x + (size.x * (1 - scale)) / 2;
      const y = previousCenter.y - nextCenter.y + (size.y * (1 - scale)) / 2;
      container.style.transition =
        'transform 0.25s cubic-bezier(0, 0, 0.25, 1)';
      container.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    };
    const syncView = () => {
      const nextCenter = leafletMap.getCenter();
      const nextZoom = leafletMap.getZoom();
      const viewChanged = !(
        nextCenter.lat === lastLat &&
        nextCenter.lng === lastLng &&
        nextZoom === lastZoom
      );
      if (viewChanged) {
        lastLat = nextCenter.lat;
        lastLng = nextCenter.lng;
        lastZoom = nextZoom;
        map.jumpTo({
          center: [nextCenter.lng, nextCenter.lat],
          zoom: toMapLibreZoom(nextZoom),
        });
      }
      if (zoomAnimating) {
        zoomAnimating = false;
        // Keep the scaled frame visible until MapLibre draws the new camera.
        map.once('render', clearZoomTransform);
        map.triggerRepaint();
      }
    };
    const attribution =
      '© <a href="https://openstreetmap.org">OpenStreetMap</a>';

    leafletMap.on('move', syncView);
    leafletMap.on('zoomanim', animateZoom);
    leafletMap.attributionControl?.addAttribution(attribution);

    return () => {
      leafletMap.off('move', syncView);
      leafletMap.off('zoomanim', animateZoom);
      map.off('render', clearZoomTransform);
      leafletMap.attributionControl?.removeAttribution(attribution);
      mapRef.current = null;
      map.remove();
    };
  }, [host, leafletMap]);

  React.useEffect(() => {
    const styleKey = `${styleId}:${language}`;
    if (!mapRef.current || appliedStyleRef.current === styleKey) return;
    mapRef.current.setStyle(createStyle(styleId, language));
    appliedStyleRef.current = styleKey;
  }, [language, styleId]);

  if (!host) return null;

  return createPortal(
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <div
        ref={containerRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: '0 0',
        }}
      />
    </div>,
    host
  );
}
