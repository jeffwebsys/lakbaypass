'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CalculatedRoute,
  SegmentGeometry,
  TollGate,
  VehicleClass,
} from '@/lib/toll/types';

export interface MapFocusTarget {
  lat: number;
  lng: number;
  zoom?: number;
  nonce: number;
}

interface LeafletTollMapProps {
  gates: TollGate[];
  route: CalculatedRoute | null;
  geometries: SegmentGeometry[];
  vehicleClass: VehicleClass;
  activeSegmentIndex: number | null;
  selectedGateId: string | null;
  focusTarget: MapFocusTarget | null;
  recenterNonce: number;
  invalidateNonce?: number;
  mapStyle?: 'light' | 'terrain';
  onGateTapped: (gateId: string) => void;
  onPointerTapped: (segmentIndex: number) => void;
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getVehicleSvg(vehicleClass: VehicleClass): string {
  if (vehicleClass === 2) {
    return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg>';
  }
  if (vehicleClass === 3) {
    return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>';
  }
  return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>';
}

const PH_BOUNDS = L.latLngBounds([4.5, 116.5], [21.3, 127.0]);

export default function LeafletTollMap({
  gates,
  route,
  geometries,
  vehicleClass,
  activeSegmentIndex,
  selectedGateId,
  focusTarget,
  recenterNonce,
  invalidateNonce = 0,
  mapStyle = 'light',
  onGateTapped,
  onPointerTapped,
}: LeafletTollMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.LayerGroup | null>(null);
  const gatesLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const pointersLayerRef = useRef<L.LayerGroup | null>(null);
  const lastBoundsRef = useRef<L.LatLngBounds | null>(null);
  const lastRouteKeyRef = useRef<string>('');

  const onGateTappedRef = useRef(onGateTapped);
  const onPointerTappedRef = useRef(onPointerTapped);
  onGateTappedRef.current = onGateTapped;
  onPointerTappedRef.current = onPointerTapped;

  // Initialize Leaflet map once with StrictMode-safe cleanup
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      zoomControl: false,
      attributionControl: false,
      maxBounds: PH_BOUNDS,
      maxBoundsViscosity: 1.0,
      minZoom: 6,
      worldCopyJump: false,
    }).setView([14.75, 120.98], 9);

    L.control.attribution({ position: 'bottomright', prefix: false }).addTo(map);
    L.control.zoom({ position: 'topright' }).addTo(map);

    gatesLayerRef.current = L.layerGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);
    pointersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      gatesLayerRef.current = null;
      routeLayerRef.current = null;
      pointersLayerRef.current = null;
      lastBoundsRef.current = null;
      lastRouteKeyRef.current = '';
    };
  }, []);

  // Swap basemap tiles cleanly between Esri Light Gray Canvas (Clean) and Esri Street (Terrain)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    const group = L.layerGroup();

    if (mapStyle === 'terrain') {
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 18,
          bounds: PH_BOUNDS,
          noWrap: true,
          attribution: 'Tiles © Esri',
        }
      ).addTo(group);
    } else {
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 16,
          bounds: PH_BOUNDS,
          noWrap: true,
          attribution: 'Tiles © Esri',
        }
      ).addTo(group);
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 16,
          bounds: PH_BOUNDS,
          noWrap: true,
        }
      ).addTo(group);
    }

    group.addTo(map);
    tileLayerRef.current = group;
  }, [mapStyle]);

  // Re-sync map size when mobile view switches
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const t = window.setTimeout(() => {
      map.invalidateSize();
    }, 60);
    return () => window.clearTimeout(t);
  }, [invalidateNonce]);

  // Render gates, polylines, and expense pointers
  useEffect(() => {
    const map = mapRef.current;
    const gatesLayer = gatesLayerRef.current;
    const routeLayer = routeLayerRef.current;
    const pointersLayer = pointersLayerRef.current;
    if (!map || !gatesLayer || !routeLayer || !pointersLayer) return;

    const pointers = route?.pointers ?? [];
    const hasActiveRoute = pointers.length > 0;

    gatesLayer.clearLayers();
    for (const g of gates) {
      const isSelected = selectedGateId === g.id;
      const marker = L.circleMarker([g.lat, g.lng], {
        radius: isSelected ? 8.5 : hasActiveRoute ? 4.5 : 5.5,
        color: isSelected ? '#0A0A0A' : '#2E2E2E',
        weight: isSelected ? 3 : 1.5,
        fillColor: isSelected ? '#F2F2F2' : '#FFFFFF',
        fillOpacity: isSelected ? 1 : hasActiveRoute ? 0.8 : 0.94,
        opacity: isSelected ? 1 : hasActiveRoute ? 0.72 : 0.94,
      });

      marker.on('click', () => {
        onGateTappedRef.current(g.id);
      });

      marker.bindTooltip(`${g.shortName} (${g.expresswayId.toUpperCase()})`, {
        direction: 'top',
        offset: [0, -6],
      });

      marker.addTo(gatesLayer);
    }

    routeLayer.clearLayers();
    pointersLayer.clearLayers();
    lastBoundsRef.current = null;

    const allPoints: [number, number][] = [];
    const vehicleSvg = getVehicleSvg(vehicleClass);

    geometries.forEach((seg, segIdx) => {
      if (!seg.coordinates || seg.coordinates.length < 2) return;
      seg.coordinates.forEach((c) => allPoints.push(c));

      const isActiveSeg = activeSegmentIndex === segIdx;

      L.polyline(seg.coordinates, {
        color: '#FFFFFF',
        weight: isActiveSeg ? 10 : 8,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeLayer);

      L.polyline(seg.coordinates, {
        color: seg.color || '#1677B8',
        weight: isActiveSeg ? 6.5 : 4.5,
        opacity: activeSegmentIndex !== null && !isActiveSeg ? 0.5 : 0.95,
        lineCap: 'round',
        lineJoin: 'round',
        dashArray: seg.isFallback ? '7, 6' : undefined,
      }).addTo(routeLayer);
    });

    pointers.forEach((ptr, ptrIdx) => {
      const g = ptr.gate;
      allPoints.push([g.lat, g.lng]);

      const segIdx = ptr.role === 'entry' ? 0 : ptrIdx - 1;
      const isActive =
        activeSegmentIndex !== null &&
        ptr.role !== 'entry' &&
        segIdx === activeSegmentIndex;

      let pillClass: string = ptr.rfid || 'autosweep';
      let cardClass = '';
      let headText = ptr.expresswayCode;
      let mainText = `₱${ptr.segmentFare.toLocaleString()}`;
      let metaText = `${ptr.expenseSharePct}% • Cum ₱${ptr.cumulativeFare.toLocaleString()}`;

      if (ptr.role === 'entry') {
        pillClass = 'entry';
        headText = `Origin • ${ptr.expresswayCode}`;
        mainText = ptr.gate.shortName;
        metaText = `KM ${ptr.gate.kmMarker} • ₱0`;
      } else if (ptr.role === 'exit') {
        pillClass = 'exit';
        cardClass = 'exit-card';
        headText = `Exit • ${ptr.gate.shortName}`;
        mainText = `Total ₱${ptr.cumulativeFare.toLocaleString()}`;
        metaText = `${ptr.expresswayCode} +₱${ptr.segmentFare.toLocaleString()} (${ptr.expenseSharePct}%)`;
      } else {
        headText = `${ptr.expresswayCode} → ${ptr.gate.shortName}`;
      }

      const iconHtml = `
        <div class="lp-pin${isActive ? ' active-stub' : ''}">
          <div class="lp-card ${cardClass}">
            <div class="lp-pill ${pillClass}">${escapeHtml(headText)}</div>
            <div class="lp-fare">${escapeHtml(mainText)}</div>
            <div class="lp-meta">${escapeHtml(metaText)}</div>
          </div>
          <div class="lp-stem"></div>
          <div class="lp-vehicle-badge ${pillClass}">${vehicleSvg}</div>
        </div>
      `;

      const icon = L.divIcon({
        className: '',
        html: iconHtml,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const zIndex = isActive ? 1000 : ptr.role === 'exit' ? 900 : 600;
      const marker = L.marker([g.lat, g.lng], { icon, zIndexOffset: zIndex });
      marker.on('click', () => {
        map.panTo([g.lat, g.lng], { animate: true });
        onPointerTappedRef.current(segIdx);
      });
      marker.addTo(pointersLayer);
    });

    const routeKey = pointers.map((p) => p.gate.id).join('|');
    const shouldFit = routeKey !== '' && routeKey !== lastRouteKeyRef.current;
    lastRouteKeyRef.current = routeKey;

    if (allPoints.length >= 2) {
      const bounds = L.latLngBounds(allPoints);
      lastBoundsRef.current = bounds;
      if (shouldFit) {
        map.fitBounds(bounds, {
          paddingTopLeft: [48, 72],
          paddingBottomRight: [48, 72],
          maxZoom: 12,
        });
      }
    }
  }, [gates, route, geometries, vehicleClass, activeSegmentIndex, selectedGateId]);

  // Focus specific segment/gate camera
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusTarget) return;
    map.flyTo([focusTarget.lat, focusTarget.lng], focusTarget.zoom ?? 12, {
      duration: 0.65,
    });
  }, [focusTarget]);

  // Recenter to full route bounds
  useEffect(() => {
    const map = mapRef.current;
    const bounds = lastBoundsRef.current;
    if (!map || !bounds || recenterNonce === 0) return;
    map.fitBounds(bounds, {
      paddingTopLeft: [48, 72],
      paddingBottomRight: [48, 72],
      maxZoom: 12,
      animate: true,
    });
  }, [recenterNonce]);

  return (
    <div
      ref={containerRef}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    />
  );
}
