'use client';

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import maplibregl from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import { useMap } from 'react-leaflet';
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
    const syncView = () => {
      const nextCenter = leafletMap.getCenter();
      const nextZoom = leafletMap.getZoom();
      if (
        nextCenter.lat === lastLat &&
        nextCenter.lng === lastLng &&
        nextZoom === lastZoom
      ) {
        return;
      }
      lastLat = nextCenter.lat;
      lastLng = nextCenter.lng;
      lastZoom = nextZoom;
      map.jumpTo({
        center: [nextCenter.lng, nextCenter.lat],
        zoom: toMapLibreZoom(nextZoom),
      });
    };
    const attribution =
      '© <a href="https://openstreetmap.org">OpenStreetMap</a>';

    leafletMap.on('move', syncView);
    leafletMap.attributionControl?.addAttribution(attribution);

    return () => {
      leafletMap.off('move', syncView);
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
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />,
    host
  );
}
