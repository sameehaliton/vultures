// Campus maps with Leaflet + OpenStreetMap tiles (free, no API key).

import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { CAMPUS_CENTER, findBuilding } from '../lib/buildings'

const TILES = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

function pinIcon({ selected = false, label = '' } = {}) {
  return L.divIcon({
    className: '',
    html: `<div class="pin ${selected ? 'selected' : ''}"></div>${label ? `<div class="pin-label">${label}</div>` : ''}`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
  })
}

// Posts in the same building get a small offset so every pin can be tapped.
function spread(posts) {
  const seen = {}
  return posts
    .map((p) => {
      const b = findBuilding(p.building)
      if (!b) return null
      const n = (seen[p.building] = (seen[p.building] || 0) + 1) - 1
      return { post: p, lat: b.lat + n * 0.00012, lng: b.lng + n * 0.00012, short: b.short }
    })
    .filter(Boolean)
}

function useLeaflet(ref, options, setup) {
  const mapRef = useRef(null)
  useEffect(() => {
    const map = L.map(ref.current, options)
    L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map)
    mapRef.current = map
    setup?.(map)
    // The container may get its final size after mount.
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      map.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return mapRef
}

// Find Food map: one pin per live post. Tapping a pin selects it; tapping the map clears.
export function CampusMap({ posts, selectedId, focusId, onSelect }) {
  const el = useRef(null)
  const layer = useRef(null)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  const mapRef = useLeaflet(el, { center: CAMPUS_CENTER, zoom: 16, zoomControl: false }, (map) => {
    L.control.zoom({ position: 'topright' }).addTo(map)
    layer.current = L.layerGroup().addTo(map)
    map.on('click', () => onSelectRef.current(null))
  })

  // Fit all pins in view the first time posts arrive.
  const fitted = useRef(false)
  useEffect(() => {
    const pins = spread(posts)
    if (fitted.current || !pins.length || !mapRef.current || focusId) return
    fitted.current = true
    mapRef.current.fitBounds(
      pins.map((p) => [p.lat, p.lng]),
      { padding: [48, 48], maxZoom: 17 },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts])

  useEffect(() => {
    if (!layer.current) return
    layer.current.clearLayers()
    for (const { post, lat, lng, short } of spread(posts)) {
      const selected = post.id === selectedId
      L.marker([lat, lng], {
        icon: pinIcon({ selected, label: short }),
        zIndexOffset: selected ? 1000 : 0,
        keyboard: true,
        title: `${post.food}, ${post.building}`,
      })
        .on('click', (e) => {
          L.DomEvent.stopPropagation(e)
          onSelectRef.current(post.id)
        })
        .addTo(layer.current)
    }
  }, [posts, selectedId])

  // "Open in Map" from Post Details centers on that post. Tapping a pin does not move the map.
  useEffect(() => {
    const post = posts.find((p) => p.id === focusId)
    const b = post && findBuilding(post.building)
    if (b && mapRef.current) mapRef.current.setView([b.lat, b.lng], 17)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId, posts.length > 0])

  return <div ref={el} style={{ position: 'absolute', inset: 0 }} />
}

// Small, non-interactive map snippet for Post Details.
export function MiniMap({ building }) {
  const el = useRef(null)
  const b = findBuilding(building)
  useLeaflet(
    el,
    {
      center: b ? [b.lat, b.lng] : CAMPUS_CENTER,
      zoom: 17,
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      boxZoom: false,
      keyboard: false,
    },
    (map) => {
      if (b) L.marker([b.lat, b.lng], { icon: pinIcon({ label: b.short }), interactive: false }).addTo(map)
    },
  )
  return <div ref={el} style={{ position: 'absolute', inset: 0 }} aria-hidden />
}
