import { geoContains, geoDistance } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection } from 'topojson-specification'
import { describe, expect, it } from 'vitest'
import { loadDataset } from './dataset'
import { DATASETS } from './registry'

// Checks every map's data the same way: so a new map, or a change to one, can't ship with a missing
// shape, a capital in the wrong place, or a photo without its credit.
describe.each(DATASETS)('$title data', (config) => {
  it('has a shape, a unique code and a listed group for every place', async () => {
    const ds = await loadDataset(config)
    for (const p of ds.places) {
      expect(ds.shapeById[p.id], `${p.name}'s shape`).toBeDefined()
      expect(config.groups, `${p.name}'s group`).toContain(p.group)
    }
    expect(new Set(ds.places.map((p) => p.code)).size).toBe(ds.places.length)
  })

  it("puts every capital inside its place (or on its coast, within 10 km, where the map's coastline is simplified)", async () => {
    const [topology, places] = await Promise.all([config.loadTopology(), config.loadPlaces()])
    const shapes = feature(topology, topology.objects[config.objectName] as GeometryCollection).features
    for (const p of places.filter((p) => p.capitalLocation)) {
      const shape = shapes.find((f) => String(f.id) === p.id)!
      const rings = (shape.geometry.type === 'Polygon' ? [shape.geometry.coordinates] : shape.geometry.type === 'MultiPolygon' ? shape.geometry.coordinates : []) as [number, number][][][]
      if (!config.projection) {
        // A map drawn ahead of time (like us-atlas's): its shapes are already in map coordinates, so the
        // capital is placed the same way the app places it, then checked on the map.
        const point = config.pointProjection!(p.capitalLocation!)!
        expect(rings.some((polygon) => insideRings(point, polygon)), `${p.capital} inside ${p.name}`).toBe(true)
        continue
      }
      if (geoContains(shape, p.capitalLocation!)) continue
      const km = Math.min(...rings.flat(2).map((c) => geoDistance(p.capitalLocation!, c) * 6371))
      expect(km, `${p.capital} is ${km.toFixed(1)} km outside ${p.name}`).toBeLessThan(10)
    }
  })

  it('credits every photo, and links every fun fact to its source', async () => {
    const ds = await loadDataset(config)
    for (const p of ds.places) {
      for (const img of p.images ?? []) {
        expect(img.credit, `${p.name}: ${img.caption}`).toBeTruthy()
        expect(img.license, `${p.name}: ${img.caption}`).toBeTruthy()
        for (const url of [img.src, img.large, img.source]) expect(url).toMatch(/^https:\/\/(upload|commons)\.wikimedia\.org\/[^?]+$/)
      }
      for (const fact of p.funFacts ?? []) expect(fact.source).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//)
    }
  })
})

/** Whether a point is inside a polygon (its outer ring, minus any holes), on a flat map. */
function insideRings([x, y]: [number, number], [outer, ...holes]: [number, number][][]) {
  const inRing = (ring: [number, number][]) => {
    let inside = false
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i]
      const [xj, yj] = ring[j]
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
    }
    return inside
  }
  return inRing(outer) && !holes.some(inRing)
}
