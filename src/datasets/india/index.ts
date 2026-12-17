import { geoConicConformal } from 'd3-geo'
import type { Topology } from 'topojson-specification'
import type { DatasetConfig, Place, PlaceImage } from '../types'

// Ids are the current ISO 3166-2:IN codes (MH, TN…, with CG, OD, UK and DH as revised in 2020–2023).
//
// states.topo.json is made from DataMeet India's state boundaries (CC BY 2.5 India), as published by
// geoBoundaries: they follow India's official boundaries, including all of Jammu and Kashmir and Ladakh,
// and the 2014 border between Andhra Pradesh and Telangana. Islands under 1 km² are left out, and each
// piece of a place is simplified separately so small ones (Puducherry's enclaves, Lakshadweep's islands)
// aren't lost (see the README's "Data sources").
const india: DatasetConfig = {
  id: 'india',
  title: 'India',
  noun: { one: 'state or union territory', many: 'states and union territories' },
  groupLabel: 'Region',
  // India's zonal councils (Andaman and Nicobar and Lakshadweep, in none, are special invitees to the Southern one)
  groups: ['Northern', 'Central', 'Eastern', 'Western', 'Southern', 'Northeastern'],
  objectName: 'india',
  // The Lambert conformal conic projection used for India (standard parallels 12°28′N and 35°10′N,
  // central meridian 80°E), fitted to a 900×1000 canvas.
  projection: geoConicConformal().parallels([12.4729, 35.1728]).rotate([-80, 0]).scale(1905.467).translate([377.246, 1248.273]),
  viewBox: '0 0 900 1000',
  // Places too small to click on the full map, in three groups near where they are
  callouts: [
    { ids: ['CH', 'DL'], x: 110, top: 205, gap: 26, width: 48, height: 20 },
    { ids: ['DH', 'GA', 'LD'], x: 30, top: 550, gap: 150, width: 48, height: 20 },
    { ids: ['PY'], x: 440, top: 830, gap: 26, width: 48, height: 20 },
  ],
  credit: {
    text: 'DataMeet India',
    url: 'https://projects.datameet.org/maps/states/',
    license: 'CC BY 2.5 IN',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/in/',
  },
  loadTopology: () => import('./states.topo.json').then((m) => m.default as unknown as Topology),
  // JSON arrays type as number[]; capitalLocation is always a [longitude, latitude] pair.
  loadPlaces: () => import('./places.json').then((m) => m.default as unknown as Place[]),
  // Emblems, birds, flowers and landmarks from Wikimedia Commons (see the README's "Photos").
  loadImages: () => import('./images.json').then((m) => m.default as Record<string, PlaceImage[]>),
}

export default india
