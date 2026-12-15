import { geoConicConformal } from 'd3-geo'
import type { Topology } from 'topojson-specification'
import type { DatasetConfig, Place, PlaceImage } from '../types'

// Ids are the states' ISO 3166-2:MX codes (JAL, OAX…); Mexico City is CMX.
//
// states.topo.json is made from Natural Earth's 1:10m states (public domain), with Lake Chapala cut out,
// islands under 50 km² and two remote island groups (Revillagigedo, Guadalupe) left out, then simplified
// with mapshaper (see the README's "Data sources").
const mexico: DatasetConfig = {
  id: 'mexico',
  title: 'Mexico',
  // Mexico's official term for its 32 parts: 31 states and Mexico City, which is not a state
  noun: { one: 'federal entity', many: 'federal entities' },
  groupLabel: 'Region',
  groups: ['Northwest', 'Northeast', 'West', 'Center', 'South and Southeast'],
  objectName: 'mexico',
  // INEGI's projection for maps of the whole country (Lambert conformal conic, standard parallels 17.5°N
  // and 29.5°N, central meridian 102°W), fitted to a 975×650 canvas.
  projection: geoConicConformal().parallels([17.5, 29.5]).rotate([102, 0]).scale(1973.838).translate([463.937, 1171.855]),
  viewBox: '0 0 975 650',
  callouts: {
    // Too small to click on the full map; ordered north to south
    ids: ['TLA', 'CMX', 'MOR'],
    x: 690,
    top: 400,
    gap: 26,
    width: 48,
    height: 20,
  },
  // Natural Earth's shapes reduce these two short borders to a single point; both states' Wikipedia
  // articles name each other as neighbors.
  extraBorders: [
    ['ZAC', 'NLE'],
    ['ZAC', 'GUA'],
  ],
  loadTopology: () => import('./states.topo.json').then((m) => m.default as unknown as Topology),
  // JSON arrays type as number[]; capitalLocation is always a [longitude, latitude] pair.
  loadPlaces: () => import('./places.json').then((m) => m.default as unknown as Place[]),
  // Coats of arms, landmarks, natural sites and dishes from Wikimedia Commons (see the README's "Photos").
  loadImages: () => import('./images.json').then((m) => m.default as Record<string, PlaceImage[]>),
}

export default mexico
