import { RouteSegment, SegmentGeometry } from './types';

const geometryCache = new Map<string, SegmentGeometry>();

function buildCacheKey(seg: RouteSegment): string {
  return `${seg.expresswayId}:${seg.intermediateGates.map((g) => g.id).join('>')}`;
}

/**
 * Fetches real driving road geometry from the public OSRM server per expressway segment.
 * Falls back cleanly to ordered gate coordinates if offline or rate-limited.
 */
export async function fetchRouteGeometry(
  segments: RouteSegment[]
): Promise<SegmentGeometry[]> {
  const results = await Promise.all(
    segments.map(async (seg): Promise<SegmentGeometry> => {
      const cacheKey = buildCacheKey(seg);
      const cached = geometryCache.get(cacheKey);
      if (cached) {
        return cached;
      }

      const fallbackCoords: [number, number][] = seg.intermediateGates.map((g) => [
        g.lat,
        g.lng,
      ]);

      const fallbackResult: SegmentGeometry = {
        expresswayId: seg.expresswayId,
        color: seg.color,
        rfid: seg.rfid,
        coordinates: fallbackCoords,
        distanceKm: seg.distanceKm,
        durationMin: Math.max(3, Math.round((seg.distanceKm / 75) * 60)),
        isFallback: true,
      };

      try {
        const coordString = seg.intermediateGates
          .map((g) => `${g.lng},${g.lat}`)
          .join(';');
        const url = `https://router.project-osrm.org/route/v1/driving/${coordString}?overview=full&geometries=geojson`;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!response.ok) {
          return fallbackResult;
        }

        const data = await response.json();
        const route = data?.routes?.[0];
        const coords: [number, number][] | undefined =
          route?.geometry?.coordinates?.map((pt: [number, number]) => [
            pt[1],
            pt[0],
          ]);

        if (!coords || coords.length < 2) {
          return fallbackResult;
        }

        const osrmResult: SegmentGeometry = {
          expresswayId: seg.expresswayId,
          color: seg.color,
          rfid: seg.rfid,
          coordinates: coords,
          distanceKm: Math.round((route.distance / 1000) * 10) / 10,
          durationMin: Math.max(3, Math.round(route.duration / 60)),
          isFallback: false,
        };

        geometryCache.set(cacheKey, osrmResult);
        return osrmResult;
      } catch {
        return fallbackResult;
      }
    })
  );

  return results;
}
