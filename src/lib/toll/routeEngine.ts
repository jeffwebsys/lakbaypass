import {
  ALL_GATES,
  EXPRESSWAYS,
  EXPRESSWAY_MAP,
  GATE_MAP,
  INTERCHANGE_LINKS,
} from './expressways';
import { getExpresswayFare } from './tollMatrices';
import {
  CalculatedRoute,
  RfidSplit,
  RouteSegment,
  TollGate,
  TollMapPointer,
  VehicleClass,
} from './types';

interface GraphEdge {
  to: string;
  weightKm: number;
}

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function buildGraph(): Record<string, GraphEdge[]> {
  const graph: Record<string, GraphEdge[]> = {};
  for (const gate of ALL_GATES) {
    graph[gate.id] = [];
  }

  for (const exp of EXPRESSWAYS) {
    for (let i = 0; i < exp.gates.length - 1; i++) {
      const a = exp.gates[i];
      const b = exp.gates[i + 1];
      const dist = Math.max(0.5, haversineKm(a.lat, a.lng, b.lat, b.lng));
      graph[a.id].push({ to: b.id, weightKm: dist });
      graph[b.id].push({ to: a.id, weightKm: dist });
    }
  }

  for (const link of INTERCHANGE_LINKS) {
    if (graph[link.fromGateId] && graph[link.toGateId]) {
      graph[link.fromGateId].push({
        to: link.toGateId,
        weightKm: link.transferDistanceKm,
      });
      graph[link.toGateId].push({
        to: link.fromGateId,
        weightKm: link.transferDistanceKm,
      });
    }
  }

  return graph;
}

const ROUTE_GRAPH = buildGraph();

function findShortestGatePath(startId: string, endId: string): string[] | null {
  if (!GATE_MAP[startId] || !GATE_MAP[endId]) return null;
  if (startId === endId) return [startId];

  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const visited = new Set<string>();

  for (const gate of ALL_GATES) {
    dist[gate.id] = Infinity;
    prev[gate.id] = null;
  }
  dist[startId] = 0;

  while (true) {
    let current: string | null = null;
    let best = Infinity;

    for (const id of Object.keys(dist)) {
      if (!visited.has(id) && dist[id] < best) {
        best = dist[id];
        current = id;
      }
    }

    if (current === null || best === Infinity) break;
    if (current === endId) break;

    visited.add(current);
    for (const edge of ROUTE_GRAPH[current] ?? []) {
      if (visited.has(edge.to)) continue;
      const alt = dist[current] + edge.weightKm;
      if (alt < dist[edge.to]) {
        dist[edge.to] = alt;
        prev[edge.to] = current;
      }
    }
  }

  if (dist[endId] === Infinity) return null;

  const path: string[] = [];
  let curr: string | null = endId;
  while (curr) {
    path.unshift(curr);
    curr = prev[curr];
  }
  return path;
}

export function calculateTollRoute(
  entryGateId: string,
  exitGateId: string,
  vehicleClass: VehicleClass
): CalculatedRoute | null {
  const entryGate = GATE_MAP[entryGateId];
  const exitGate = GATE_MAP[exitGateId];
  if (!entryGate || !exitGate || entryGateId === exitGateId) {
    return null;
  }

  const nodeIds = findShortestGatePath(entryGateId, exitGateId);
  if (!nodeIds || nodeIds.length < 2) {
    return null;
  }

  const rawGroups: { expresswayId: string; gates: TollGate[] }[] = [];
  for (const id of nodeIds) {
    const gate = GATE_MAP[id];
    const lastGroup = rawGroups[rawGroups.length - 1];
    if (lastGroup && lastGroup.expresswayId === gate.expresswayId) {
      lastGroup.gates.push(gate);
    } else {
      rawGroups.push({ expresswayId: gate.expresswayId, gates: [gate] });
    }
  }

  const activeGroups = rawGroups.filter((g) => g.gates.length >= 2);
  if (activeGroups.length === 0) {
    return null;
  }

  const classIdx = vehicleClass - 1;
  const segments: RouteSegment[] = [];
  const rfidSplit: RfidSplit = { autosweep: 0, easytrip: 0, cclex: 0 };
  let totalToll = 0;
  let totalDistanceKm = 0;

  for (const group of activeGroups) {
    const exp = EXPRESSWAY_MAP[group.expresswayId];
    const segEntry = group.gates[0];
    const segExit = group.gates[group.gates.length - 1];
    const faresByClass = getExpresswayFare(exp.id, segEntry.id, segExit.id);
    const fare = faresByClass[classIdx];

    let segDistKm = 0;
    for (let i = 0; i < group.gates.length - 1; i++) {
      segDistKm += haversineKm(
        group.gates[i].lat,
        group.gates[i].lng,
        group.gates[i + 1].lat,
        group.gates[i + 1].lng
      );
    }
    segDistKm = Math.max(1, Math.round(segDistKm * 10) / 10);

    totalToll += fare;
    totalDistanceKm += segDistKm;
    rfidSplit[exp.rfid] += fare;

    segments.push({
      expresswayId: exp.id,
      expresswayCode: exp.code,
      expresswayName: exp.name,
      rfid: exp.rfid,
      color: exp.color,
      entryGate: segEntry,
      exitGate: segExit,
      fare,
      faresByClass,
      distanceKm: segDistKm,
      expenseSharePct: 0,
      cumulativeFare: totalToll,
      intermediateGates: group.gates,
    });
  }

  for (const seg of segments) {
    seg.expenseSharePct =
      totalToll > 0 ? Math.round((seg.fare / totalToll) * 100) : 0;
  }

  const pointers: TollMapPointer[] = [
    {
      id: `ptr_entry_${segments[0].entryGate.id}`,
      gate: segments[0].entryGate,
      role: 'entry',
      expresswayCode: segments[0].expresswayCode,
      rfid: segments[0].rfid,
      segmentFare: 0,
      cumulativeFare: 0,
      expenseSharePct: 0,
      label: `START • ${segments[0].entryGate.shortName}`,
    },
  ];

  segments.forEach((seg, idx) => {
    const isLast = idx === segments.length - 1;
    pointers.push({
      id: `ptr_${seg.expresswayId}_${seg.exitGate.id}`,
      gate: seg.exitGate,
      role: isLast ? 'exit' : 'interchange',
      expresswayCode: seg.expresswayCode,
      rfid: seg.rfid,
      segmentFare: seg.fare,
      cumulativeFare: seg.cumulativeFare,
      expenseSharePct: seg.expenseSharePct,
      label: isLast
        ? `EXIT • ${seg.exitGate.shortName}`
        : `${seg.expresswayCode} → ${seg.exitGate.shortName}`,
    });
  });

  const roundedDistance = Math.round(totalDistanceKm * 10) / 10;
  const estimatedMinutes = Math.max(5, Math.round((roundedDistance / 75) * 60));

  return {
    entryGate,
    exitGate,
    vehicleClass,
    segments,
    pointers,
    totalToll,
    rfidSplit,
    totalDistanceKm: roundedDistance,
    estimatedMinutes,
    isMultiExpressway: segments.length > 1,
  };
}
