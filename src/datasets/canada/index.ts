import { geoConicConformal } from 'd3-geo'
import type { Topology } from 'topojson-specification'
import type { DatasetConfig, Place, PlaceImage } from '../types'

// Ids are the provinces' and territories' postal codes (ON, QC…), as in ISO 3166-2:CA.
//
// provinces.topo.json is made from Natural Earth's 1:10m provinces (public domain), with the largest lakes
// cut out (the Great Lakes, Great Bear, Great Slave, Winnipeg) and islands under 100 km² left out, then
// simplified with mapshaper (see the README's "Data sources").
const canada: DatasetConfig = {
  id: 'canada',
  title: 'Canada',
  noun: { one: 'province or territory', many: 'provinces and territories' },
  groupLabel: 'Region',
  groups: ['Atlantic', 'Central', 'Western', 'Northern'],
  objectName: 'canada',
  // Statistics Canada's projection for maps of the whole country (Lambert conformal conic, standard
  // parallels 49°N and 77°N), fitted to a 975×760 canvas.
  projection: geoConicConformal().parallels([49, 77]).rotate([91.87, 0]).scale(1038.271).translate([462.486, 1707.944]),
  viewBox: '0 0 975 760',
  labelOverrides: {
    NT: [311, 336], // On land east of Great Bear and Great Slave lakes (the center falls on a lake)
    NU: [431, 352], // On the mainland near Baker Lake (the center falls between islands)
  },
  callouts: {
    // Prince Edward Island is too small to click on the full map
    ids: ['PE'],
    x: 880,
    top: 578,
    gap: 26,
    width: 48,
    height: 20,
  },
  loadTopology: () => import('./provinces.topo.json').then((m) => m.default as unknown as Topology),
  // JSON arrays type as number[]; capitalLocation is always a [longitude, latitude] pair.
  loadPlaces: () => import('./places.json').then((m) => m.default as unknown as Place[]),
  // Flags, flowers, birds and landmarks from Wikimedia Commons (see the README's "Photos").
  loadImages: () => import('./images.json').then((m) => m.default as Record<string, PlaceImage[]>),
}

export default canada
