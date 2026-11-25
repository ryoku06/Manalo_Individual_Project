import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const center = [13.0, 121.35]
const bounds = [[12.15, 120.7], [13.75, 122.05]]

function pinIcon(isDraft = false, isSelected = false, hasStock = true) {
  const color = isDraft ? '#d97706' : hasStock ? '#087a4c' : '#7b8980'
  return L.divIcon({
    className: `farm-map-pin${isSelected ? ' farm-map-pin-selected' : ''}`,
    html: `<span style="--pin-color:${color}"></span>`,
    iconSize: [28, 36],
    iconAnchor: [14, 34],
  })
}

export default function FarmMap({ farms, marker, onMark, onSelectFarm, selectedFarmId, farmHarvestCounts, farmHarvestSummaries, allowMark = true }) {
  const elementRef = useRef(null)
  const mapRef = useRef(null)
  const farmMarkersRef = useRef([])
  const draftMarkerRef = useRef(null)
  const onMarkRef = useRef(onMark)

  useEffect(() => { onMarkRef.current = onMark }, [onMark])

  useEffect(() => {
    if (!elementRef.current || mapRef.current) return
    const map = L.map(elementRef.current, {
      maxBounds: bounds,
      maxBoundsViscosity: 1,
      minZoom: 8,
      maxZoom: 17,
      zoomControl: true,
    }).setView(center, 10)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      minZoom: 8,
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)

    if (allowMark) map.on('click', event => onMarkRef.current([event.latlng.lat, event.latlng.lng]))
    mapRef.current = map
    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => map.invalidateSize({ pan: false }))
      : null
    if (resizeObserver && elementRef.current) resizeObserver.observe(elementRef.current)
    requestAnimationFrame(() => map.invalidateSize())

    return () => {
      resizeObserver?.disconnect()
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    farmMarkersRef.current.forEach(marker => marker.remove())
    farmMarkersRef.current = farms
      .filter(farm => farm.latitude !== null && farm.latitude !== '' && farm.longitude !== null && farm.longitude !== '' && Number.isFinite(Number(farm.latitude)) && Number.isFinite(Number(farm.longitude)))
      .map(farm => {
        const hasStock = !farmHarvestCounts || (Number(farmHarvestCounts[farm.id]) || 0) > 0
        const popup = document.createElement('div')
        const name = document.createElement('strong')
        const municipality = document.createElement('span')
          name.textContent = farm.farm_name || 'Farm'
        municipality.textContent = farm.municipality || 'Oriental Mindoro'
        popup.append(name, document.createElement('br'), municipality)
        if (farm.description) {
          const description = document.createElement('p')
          description.textContent = farm.description
          description.style.maxWidth = '260px'
          description.style.margin = '6px 0'
          popup.append(description)
        }
        if (farm.google_maps_link || (farm.latitude && farm.longitude)) {
          const directions = document.createElement('a')
          directions.href = farm.google_maps_link || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${farm.latitude},${farm.longitude}`)}`
          directions.target = '_blank'
          directions.rel = 'noopener noreferrer'
          directions.textContent = 'Get directions in Google Maps'
          popup.append(directions)
        }
        if (farmHarvestCounts) {
          const harvestCount = Number(farmHarvestCounts[farm.id]) || 0
          const harvestInfo = document.createElement('span')
          const harvestNames = farmHarvestSummaries?.[farm.id] || []
          harvestInfo.textContent = harvestCount
            ? `${harvestCount} wholesale harvest${harvestCount === 1 ? '' : 's'}: ${harvestNames.join(', ')}`
            : 'No wholesale stock listed'
          popup.append(document.createElement('br'), harvestInfo)
        }
        if (farm.contact_number) {
          const phone = document.createElement('a')
          phone.href = `tel:${String(farm.contact_number).replace(/[^+\d]/g, '')}`
          phone.textContent = `Call: ${farm.contact_number}`
          popup.append(document.createElement('br'), phone)
        }
        const farmMarker = L.marker([Number(farm.latitude), Number(farm.longitude)], { icon: pinIcon(false, String(farm.id) === String(selectedFarmId), hasStock) })
          .addTo(map)
          .bindPopup(popup)
        farmMarker.farmId = farm.id
        farmMarker.on('click', () => onSelectFarm?.(farm.id))
        return farmMarker
      })
    if (farmMarkersRef.current.length > 0) {
      const markerBounds = L.featureGroup(farmMarkersRef.current).getBounds()
      if (markerBounds.isValid()) map.fitBounds(markerBounds, { padding: [36, 36], maxZoom: 10 })
    }
  }, [farms, onSelectFarm, farmHarvestCounts, farmHarvestSummaries])

  useEffect(() => {
    farmMarkersRef.current.forEach(marker => {
      const hasStock = !farmHarvestCounts || (Number(farmHarvestCounts[marker.farmId]) || 0) > 0
      marker.setIcon(pinIcon(false, String(marker.farmId) === String(selectedFarmId), hasStock))
    })
  }, [selectedFarmId, farms, farmHarvestCounts])

  useEffect(() => {
    const farm = farms.find(item => item.id === selectedFarmId)
    if (mapRef.current && farm && farm.latitude !== null && farm.longitude !== null && Number.isFinite(Number(farm.latitude)) && Number.isFinite(Number(farm.longitude))) {
      mapRef.current.flyTo([Number(farm.latitude), Number(farm.longitude)], 13, { duration: 0.5 })
      farmMarkersRef.current.find(marker => String(marker.farmId) === String(farm.id))?.openPopup()
    }
  }, [farms, selectedFarmId])

  useEffect(() => {
    const map = mapRef.current
    if (draftMarkerRef.current) {
      draftMarkerRef.current.remove()
      draftMarkerRef.current = null
    }
    if (!map || !marker) return

    const draft = L.marker(marker, { icon: pinIcon(true), draggable: true }).addTo(map)
    draft.bindPopup('New farm marker').openPopup()
    map.flyTo(marker, 14, { duration: 0.5 })
    draft.on('dragend', event => {
      const point = event.target.getLatLng()
      onMarkRef.current([point.lat, point.lng])
    })
    draftMarkerRef.current = draft
  }, [marker])

  return <div ref={elementRef} className="oriental-mindoro-map" aria-label={allowMark ? 'Map of Oriental Mindoro. Click to place a farm marker.' : 'Map of farm locations in Oriental Mindoro. Select a marker to view its available harvests.'} />
}
