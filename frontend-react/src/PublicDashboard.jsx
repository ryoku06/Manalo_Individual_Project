import { useCallback, useEffect, useMemo, useState } from 'react'
import CropAI from './CropAI'
import FarmMap from './FarmMap'
import AdminContact from './AdminContact'
import ReservationTracker from './ReservationTracker'
import ThemeToggle from './ThemeToggle'
import API from './api'

const municipalities = [
  'Calapan City', 'Baco', 'Naujan', 'Victoria', 'Socorro', 'Pinamalayan', 'Pola',
  'Gloria', 'Bansud', 'Bongabong', 'Roxas', 'Mansalay', 'Bulalacao', 'Puerto Galera', 'San Teodoro',
]

function bulkUnitLabel(unit) {
  return ({ kilo: 'kilo', sako: 'sako', kaing: 'kaing', ganta: 'ganta' })[unit] || 'sako'
}

function distanceInKm(from, farm) {
  if (farm.latitude == null || farm.latitude === '' || farm.longitude == null || farm.longitude === '') return null
  const latitude = Number(farm.latitude)
  const longitude = Number(farm.longitude)
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
  const radians = value => value * Math.PI / 180
  const latitudeDelta = radians(latitude - from.latitude)
  const longitudeDelta = radians(longitude - from.longitude)
  const arc = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(from.latitude)) * Math.cos(radians(latitude)) * Math.sin(longitudeDelta / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc))
}

function stockFreshness(value) {
  if (!value) return { label: 'Stock update date unavailable', stale: true }
  const confirmedAt = new Date(value)
  if (Number.isNaN(confirmedAt.getTime())) return { label: 'Stock update date unavailable', stale: true }
  const days = Math.max(0, Math.floor((Date.now() - confirmedAt.getTime()) / 86400000))
  if (days >= 7) return { label: `Last confirmed ${days} days ago`, stale: true }
  if (days === 0) return { label: 'Stock confirmed today', stale: false }
  if (days === 1) return { label: 'Stock confirmed yesterday', stale: false }
  return { label: `Stock confirmed ${days} days ago`, stale: false }
}

function DashboardOverview({ farms, availableCrops, cropsLoading, onNavigate, loading, error }) {
  const municipalityCount = new Set(farms.map(farm => farm.municipality).filter(Boolean)).size
  const farmsWithStock = new Set(availableCrops.map(crop => String(crop.farm_id))).size
  const recentFarms = [...farms].sort((first, second) => Number(second.id) - Number(first.id)).slice(0, 4)
  const recentHarvests = availableCrops.slice(0, 4)

  return (
    <div className="user-page overview-page">
      <header className="overview-hero">
        <div>
          <span className="overview-eyebrow">FRUITCROP MANAGEMENT</span>
          <h1>Farm dashboard</h1>
          <p>A clear overview of farm locations and tools for planning your next harvest.</p>
          <div className="overview-how-it-works"><span><b>1</b> Find a nearby farm</span><span><b>2</b> Check fruit and stock</span><span><b>3</b> Request a wholesale pickup</span></div>
        </div>
        <div className="overview-hero-actions">
          <div className="overview-fruit-illustration" aria-hidden="true"><span>🥭</span><span>🍌</span><span>🍊</span><i>Fresh from Mindoro</i></div>
          <button type="button" className="overview-button primary" onClick={() => onNavigate('reserve')}>Find fruit farms</button>
          <button type="button" className="overview-button secondary" onClick={() => onNavigate('advisor')}>Open Fruiting Advisor</button>
        </div>
      </header>

      {error && <div className="overview-error" role="alert">{error}</div>}

      <section className="overview-stats" aria-label="Farm summary">
        <article className="overview-stat-card">
          <span className="overview-stat-icon">F</span>
          <div><span>Registered farms</span><strong>{loading ? '—' : farms.length}</strong><small>Farm locations on the map</small></div>
        </article>
        <article className="overview-stat-card">
          <span className="overview-stat-icon town">L</span>
          <div><span>Municipalities covered</span><strong>{loading ? '—' : municipalityCount}</strong><small>Across Oriental Mindoro</small></div>
        </article>
        <article className="overview-stat-card">
          <span className="overview-stat-icon contact">↗</span>
          <div><span>Farms with stock</span><strong>{cropsLoading ? '—' : farmsWithStock}</strong><small>Have wholesale fruit available</small></div>
        </article>
        <article className="overview-stat-card"><span className="overview-stat-icon harvest">H</span><div><span>Available harvests</span><strong>{cropsLoading ? '—' : availableCrops.length}</strong><small>Listings open for reservation</small></div></article>
      </section>

      <section className="overview-main-grid">
        <article className="overview-card overview-map-card">
          <div className="overview-card-heading">
            <div><span className="overview-eyebrow">LOCATION OVERVIEW</span><h2>Farm map</h2><p>Explore registered farm locations.</p></div>
            <button type="button" className="overview-link-button" onClick={() => onNavigate('map')}>View full map <span aria-hidden="true">→</span></button>
          </div>
          {farms.length ? <FarmMap farms={farms} marker={null} onMark={() => {}} selectedFarmId={null} allowMark={false} /> : (
            <div className="overview-map-empty"><span aria-hidden="true">⌖</span><strong>{loading ? 'Loading farm locations' : 'Your farm map is ready'}</strong><p>{loading ? 'Farm locations will appear here.' : 'Farm locations appear here after an admin adds them.'}</p>{!loading && <button type="button" className="overview-link-button" onClick={() => onNavigate('map')}>Browse farm map <span aria-hidden="true">→</span></button>}</div>
          )}
        </article>

        <aside className="overview-side-column">
          <article className="overview-card overview-actions-card">
            <div className="overview-card-heading"><div><span className="overview-eyebrow">QUICK ACCESS</span><h2>What would you like to do?</h2></div></div>
            <button type="button" className="overview-action" onClick={() => onNavigate('advisor')}><span className="overview-action-icon advisor">AI</span><span><strong>Plan a harvest</strong><small>Get fruiting and treatment guidance</small></span><b aria-hidden="true">→</b></button>
            <button type="button" className="overview-action" onClick={() => onNavigate('reserve')}><span className="overview-action-icon reserve">WH</span><span><strong>Reserve wholesale fruit</strong><small>Choose a farm and ready harvest on the map</small></span><b aria-hidden="true">→</b></button>
            <button type="button" className="overview-action" onClick={() => onNavigate('map')}><span className="overview-action-icon map">⌖</span><span><strong>Browse farm locations</strong><small>View farm pins and contact details</small></span><b aria-hidden="true">→</b></button>
            <button type="button" className="overview-action" onClick={() => onNavigate('contact')}><span className="overview-action-icon message">✉</span><span><strong>Contact the admin</strong><small>Send a question or request support</small></span><b aria-hidden="true">→</b></button>
          </article>

          <article className="overview-card overview-recent-card">
            <div className="overview-card-heading"><div><span className="overview-eyebrow">FARM DIRECTORY</span><h2>Recently added</h2></div><button type="button" className="overview-link-button" onClick={() => onNavigate('map')}>All farms <span aria-hidden="true">→</span></button></div>
            {recentFarms.length ? <div className="overview-recent-list">{recentFarms.map(farm => (
              <div className="overview-recent-item" key={farm.id}>
                <span className="overview-farm-dot" aria-hidden="true" />
                <div><strong>{farm.farm_name}</strong><small>{farm.municipality || farm.address || 'Oriental Mindoro'}</small></div>
                {farm.contact_number && <a href={`tel:${String(farm.contact_number).replace(/[^+\d]/g, '')}`} aria-label={`Call ${farm.farm_name}`}>Call</a>}
              </div>
            ))}</div> : <p className="overview-empty-copy">{loading ? 'Loading farms…' : 'No farms are listed yet. An admin can add farm locations to the directory.'}</p>}
          </article>

          <article className="overview-card overview-stock-card">
            <div className="overview-card-heading"><div><span className="overview-eyebrow">BUYER-FACING INVENTORY</span><h2>Harvest status</h2><p>Freshness of listed wholesale stock.</p></div></div>
            {cropsLoading ? <p className="overview-empty-copy">Checking current harvest listings…</p> : recentHarvests.length ? <div className="overview-stock-list">{recentHarvests.map(crop => {
              const freshness = stockFreshness(crop.stock_confirmed_at)
              return <div className="overview-stock-item" key={crop.id}><span className={'overview-stock-indicator ' + (freshness.stale ? 'stale' : '')} /><div><strong>{crop.crop_name}{crop.crop_variety ? ' · ' + crop.crop_variety : ''}</strong><small>{crop.farm?.farm_name || 'Farm'} · {crop.available_units} {bulkUnitLabel(crop.wholesale_unit)} available</small></div><span className={'overview-stock-status ' + (freshness.stale ? 'stale' : '')}>{freshness.stale ? 'Check stock' : 'Confirmed'}</span></div>
            })}</div> : <p className="overview-empty-copy">No wholesale harvests are currently listed.</p>}
            <button type="button" className="overview-link-button" onClick={() => onNavigate('reserve')}>Browse available harvests <span aria-hidden="true">→</span></button>
          </article>
        </aside>
      </section>

      <footer className="overview-footer"><span>FruitCrop</span><span>Farm tools for Oriental Mindoro</span></footer>
    </div>
  )
}

export function PublicDashboard() {
  const [activePage, setActivePage] = useState('dashboard')
  const [farms, setFarms] = useState([])
  const [availableCrops, setAvailableCrops] = useState([])
  const [farmsLoading, setFarmsLoading] = useState(true)
  const [farmsError, setFarmsError] = useState('')
  const [availableCropsLoading, setAvailableCropsLoading] = useState(true)
  const [availableCropsError, setAvailableCropsError] = useState('')
  const [selectedFarmId, setSelectedFarmId] = useState(null)
  const [mobileFarmView, setMobileFarmView] = useState('map')
  const [mobileMapView, setMobileMapView] = useState('map')
  const [selectedCropId, setSelectedCropId] = useState('')
  const [buyerLocation, setBuyerLocation] = useState(null)
  const [buyerLocationError, setBuyerLocationError] = useState('')
  const [locatingBuyer, setLocatingBuyer] = useState(false)
  const [selectedFruitFilter, setSelectedFruitFilter] = useState('')
  const [onlyFarmsWithStock, setOnlyFarmsWithStock] = useState(false)
  const [farmSearch, setFarmSearch] = useState('')
  const [municipalityFilter, setMunicipalityFilter] = useState('')
  const [reservationForm, setReservationForm] = useState({ buyer_name: '', contact_number: '', quantity: '', pickup_date: '', notes: '' })
  const [reservationSubmitting, setReservationSubmitting] = useState(false)
  const [reservationError, setReservationError] = useState('')
  const [reservationReceipt, setReservationReceipt] = useState(null)

  const loadFarms = useCallback(async () => {
    setFarmsLoading(true)
    setFarmsError('')
    try {
      const response = await API.get('/farms')
      setFarms(response.data.data || [])
    } catch {
      setFarmsError('Could not load farm locations. Check the connection and try again.')
    } finally {
      setFarmsLoading(false)
    }
  }, [])

  useEffect(() => { loadFarms() }, [loadFarms])

  const loadAvailableCrops = useCallback(async () => {
    setAvailableCropsLoading(true)
    setAvailableCropsError('')
    try {
      const response = await API.get('/public/available-crops')
      setAvailableCrops(response.data.data || [])
    } catch {
      setAvailableCropsError('Could not load the farm harvest list. Refresh the page and try again.')
    } finally {
      setAvailableCropsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (activePage === 'reserve' || activePage === 'dashboard') loadAvailableCrops()
  }, [activePage, loadAvailableCrops])

  const selectFarmOnMap = useCallback(id => {
    setSelectedFarmId(id)
    setSelectedCropId('')
    setReservationReceipt(null)
    setReservationError('')
  }, [])

  const farmHarvests = useMemo(() => availableCrops.reduce((byFarm, crop) => {
    const farmId = String(crop.farm_id)
    byFarm[farmId] ||= []
    byFarm[farmId].push(crop)
    return byFarm
  }, {}), [availableCrops])

  const farmHarvestCounts = useMemo(() => Object.fromEntries(
    Object.entries(farmHarvests).map(([farmId, harvests]) => [farmId, harvests.length]),
  ), [farmHarvests])

  const fruitFilterOptions = useMemo(() => [...new Map(availableCrops.map(crop => [
    String(crop.crop_name || '').trim().toLocaleLowerCase(), String(crop.crop_name || '').trim(),
  ]).filter(([key]) => key)).values()].sort((first, second) => first.localeCompare(second)), [availableCrops])

  const farmsForReservation = useMemo(() => farms
    .filter(farm => {
      const harvests = farmHarvests[String(farm.id)] || []
      if (onlyFarmsWithStock && !harvests.length) return false
      if (selectedFruitFilter && !harvests.some(crop => String(crop.crop_name || '').toLocaleLowerCase() === selectedFruitFilter)) return false
      if (municipalityFilter && String(farm.municipality || '').toLocaleLowerCase() !== municipalityFilter.toLocaleLowerCase()) return false
      const query = farmSearch.trim().toLocaleLowerCase()
      if (query && ![farm.farm_name, farm.municipality, farm.address].some(value => String(value || '').toLocaleLowerCase().includes(query))) return false
      return true
    })
    .map(farm => ({ ...farm, distance_km: buyerLocation ? distanceInKm(buyerLocation, farm) : null }))
    .sort((first, second) => {
      if (buyerLocation) {
        if (first.distance_km === null) return 1
        if (second.distance_km === null) return -1
        return first.distance_km - second.distance_km || first.farm_name.localeCompare(second.farm_name)
      }
      return (farmHarvestCounts[second.id] || 0) - (farmHarvestCounts[first.id] || 0) || first.farm_name.localeCompare(second.farm_name)
    }), [farms, farmHarvests, farmHarvestCounts, buyerLocation, selectedFruitFilter, onlyFarmsWithStock, farmSearch, municipalityFilter])

  const farmHarvestSummaries = useMemo(() => Object.fromEntries(Object.entries(farmHarvests).map(([farmId, harvests]) => [
    farmId,
    harvests.map(crop => `${crop.crop_name}: ${crop.available_units} ${bulkUnitLabel(crop.wholesale_unit)} available`),
  ])), [farmHarvests])

  const chooseReservationFarm = useCallback(id => {
    setSelectedFarmId(id)
    setSelectedCropId('')
    setReservationReceipt(null)
    setReservationError('')
  }, [])

  const selectFarmFromMap = useCallback(id => {
    setSelectedFarmId(id)
    setSelectedCropId('')
    setReservationReceipt(null)
    setReservationError('')
  }, [])

  const selectedFarm = farms.find(farm => Number(farm.id) === Number(selectedFarmId))
  const cropsAtSelectedFarm = availableCrops.filter(crop => Number(crop.farm_id) === Number(selectedFarmId)
    && (!selectedFruitFilter || String(crop.crop_name || '').toLocaleLowerCase() === selectedFruitFilter))
  const selectedBookingCrop = cropsAtSelectedFarm.find(crop => String(crop.id) === String(selectedCropId))

  useEffect(() => {
    if (activePage !== 'reserve' || selectedFarmId == null || farmsForReservation.some(farm => Number(farm.id) === Number(selectedFarmId))) return
    setSelectedFarmId(null)
    setSelectedCropId('')
  }, [activePage, farmsForReservation, selectedFarmId])

  useEffect(() => {
    if (activePage !== 'reserve' || availableCropsLoading) return
    const matchingCrops = availableCrops.filter(crop => !selectedFruitFilter
      || String(crop.crop_name || '').toLocaleLowerCase() === selectedFruitFilter)
    if (selectedCropId && matchingCrops.some(crop => String(crop.id) === String(selectedCropId))) return

    const nextCrop = selectedFarmId == null
      ? matchingCrops[0]
      : matchingCrops.find(crop => Number(crop.farm_id) === Number(selectedFarmId))

    if (!nextCrop) {
      if (selectedCropId) setSelectedCropId('')
      return
    }

    setSelectedFarmId(nextCrop.farm_id)
    setSelectedCropId(String(nextCrop.id))
    setReservationForm(current => ({ ...current, quantity: String(nextCrop.wholesale_minimum_quantity || 1) }))
  }, [activePage, availableCrops, availableCropsLoading, selectedCropId, selectedFarmId, selectedFruitFilter])

  function updateReservationForm(event) {
    setReservationForm(current => ({ ...current, [event.target.name]: event.target.value }))
    setReservationError('')
  }

  function locateBuyer() {
    setBuyerLocationError('')
    if (!navigator.geolocation) {
      setBuyerLocationError('Location is not available in this browser. You can still browse all farms.')
      return
    }
    setLocatingBuyer(true)
    navigator.geolocation.getCurrentPosition(position => {
      setBuyerLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude })
      setLocatingBuyer(false)
    }, error => {
      setBuyerLocationError(error.code === 1 ? 'Allow location access in your browser to sort farms by distance.' : 'Could not get your location. Try again or browse all farms.')
      setLocatingBuyer(false)
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 })
  }

  async function submitPublicReservation(event) {
    event.preventDefault()
    if (!selectedFarm || !selectedBookingCrop) {
      setReservationError('Choose a farm and an available harvest from the map first.')
      return
    }

    setReservationSubmitting(true)
    setReservationError('')
    setReservationReceipt(null)
    try {
      const response = await API.post('/public/reservations', {
        ...reservationForm,
        farm_id: selectedFarm.id,
        crop_id: Number(selectedBookingCrop.id),
        quantity: Number(reservationForm.quantity),
        order_unit: selectedBookingCrop.wholesale_unit,
      })
      setReservationReceipt(response.data)
      setReservationForm(current => ({ ...current, quantity: '', pickup_date: '', notes: '' }))
      await loadAvailableCrops()
    } catch (requestError) {
      const validation = requestError.response?.data?.errors
      setReservationError(validation ? Object.values(validation).flat().join(' ') : (requestError.response?.data?.message || 'Could not submit the reservation request. Please try again.'))
    } finally {
      setReservationSubmitting(false)
    }
  }

  function renderReservationPage() {
    const today = new Date()
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
    const priceField = { kilo: 'price_per_kilo', sako: 'price_per_sako', kaing: 'price_per_kaing', ganta: null }

    return (
      <div className="user-page reserve-page">
        <header className="page-heading reserve-heading">
          <div><span className="overview-eyebrow">MAP-BASED WHOLESALE</span><h1>Reserve a harvest</h1><p>Select a farm on the map to see what produce is ready for wholesale pickup there.</p></div>
          <span className="wholesale-only-badge">WHOLESALE ONLY</span>
        </header>

        <div className="reserve-map-layout">
          <section className={`reserve-map-card mobile-farm-view-${mobileFarmView}`}>
            <div className="reserve-section-heading"><div><h2>Choose a farm location</h2><p>Click a marker or select a farm below to view its available harvest.</p></div><div className="reserve-map-actions"><span>{farmsForReservation.length} farms</span><button type="button" onClick={loadAvailableCrops} disabled={availableCropsLoading}>{availableCropsLoading ? 'Refreshing…' : 'Refresh stock'}</button></div></div>
            <div className="reserve-farm-filters">
              <input className="reserve-farm-search" type="search" value={farmSearch} onChange={event => setFarmSearch(event.target.value)} placeholder="Search farm or municipality" aria-label="Search farms by name or municipality" />
              <div className="reserve-filter-group"><span>Fruit</span><div className="reserve-filter-chips"><button type="button" className={!selectedFruitFilter ? 'selected' : ''} onClick={() => setSelectedFruitFilter('')}>All fruits</button>{fruitFilterOptions.map(fruit => <button key={fruit.toLocaleLowerCase()} type="button" className={selectedFruitFilter === fruit.toLocaleLowerCase() ? 'selected' : ''} onClick={() => setSelectedFruitFilter(current => current === fruit.toLocaleLowerCase() ? '' : fruit.toLocaleLowerCase())}>{fruit}</button>)}</div></div>
              <div className="reserve-filter-group"><span>Municipality</span><div className="reserve-filter-chips"><button type="button" className={!municipalityFilter ? 'selected' : ''} onClick={() => setMunicipalityFilter('')}>All places</button>{municipalities.map(place => <button key={place} type="button" className={municipalityFilter === place ? 'selected' : ''} onClick={() => setMunicipalityFilter(current => current === place ? '' : place)}>{place}</button>)}</div></div>
              <div className="reserve-filter-actions"><button type="button" className={`reserve-filter-chip ${onlyFarmsWithStock ? 'selected' : ''}`} aria-pressed={onlyFarmsWithStock} onClick={() => setOnlyFarmsWithStock(value => !value)}>Only farms with stock</button><button type="button" className={`reserve-filter-chip ${buyerLocation ? 'selected' : ''}`} onClick={buyerLocation ? () => setBuyerLocation(null) : locateBuyer} disabled={locatingBuyer}>{locatingBuyer ? 'Finding location...' : buyerLocation ? 'Nearby first' : 'Sort by distance'}</button>{(farmSearch || selectedFruitFilter || municipalityFilter || onlyFarmsWithStock || buyerLocation) && <button type="button" className="reserve-clear-filters" onClick={() => { setFarmSearch(''); setSelectedFruitFilter(''); setMunicipalityFilter(''); setOnlyFarmsWithStock(false); setBuyerLocation(null); setBuyerLocationError('') }}>Clear filters</button>}</div>
              {buyerLocation && <span className="reserve-distance-note">Sorted by approximate straight-line distance</span>}{buyerLocationError && <span className="reserve-location-error" role="alert">{buyerLocationError}</span>}
            </div>
            <div className="reserve-view-toggle" role="group" aria-label="Choose map or farm list view">
              <button type="button" className={mobileFarmView === 'map' ? 'selected' : ''} aria-pressed={mobileFarmView === 'map'} onClick={() => setMobileFarmView('map')}>Map</button>
              <button type="button" className={mobileFarmView === 'list' ? 'selected' : ''} aria-pressed={mobileFarmView === 'list'} onClick={() => setMobileFarmView('list')}>Farm list <span>{farmsForReservation.length}</span></button>
            </div>
            {farmsLoading ? <div className="reserve-farm-skeleton-list" aria-label="Loading farms"><i /><i /><i /></div> : farmsError ? <div className="reserve-empty-map"><strong>Could not load farm locations</strong><p>{farmsError}</p><button type="button" className="overview-link-button" onClick={loadFarms}>Try again</button></div> : farms.length ? (
              <>
                <div className="reserve-map-browser">
                <div className="reserve-map-view"><FarmMap farms={farmsForReservation} marker={null} onMark={() => {}} onSelectFarm={selectFarmOnMap} selectedFarmId={selectedFarmId} farmHarvestCounts={farmHarvestCounts} farmHarvestSummaries={farmHarvestSummaries} allowMark={false} />
                  <div className="reserve-stock-legend"><span className="reserve-stock-dot available" /> Stock available <span className="reserve-stock-dot unavailable" /> No listed stock</div>
                </div>
                {farmsForReservation.length ? <div className="reserve-farm-list">{farmsForReservation.map(farm => {
                  const harvests = farmHarvests[String(farm.id)] || []
                  return <button type="button" key={farm.id} className={`reserve-farm-chip ${harvests.length ? 'has-stock' : ''} ${Number(farm.id) === Number(selectedFarmId) ? 'selected' : ''}`} onClick={() => chooseReservationFarm(farm.id)}>
                    <span className="reserve-pin-dot" /><span className="reserve-farm-chip-details"><strong>{farm.farm_name}</strong><small>{farm.municipality || farm.address || 'Oriental Mindoro'}{farm.distance_km !== null && farm.distance_km !== undefined ? ` · ${farm.distance_km.toFixed(1)} km away` : ''}</small>{farm.address && farm.municipality && <small>{farm.address}</small>}<small className="reserve-farm-fruits">{availableCropsLoading ? 'Checking stock…' : harvests.length ? harvests.map(crop => `${crop.crop_name} — ${crop.available_units} ${bulkUnitLabel(crop.wholesale_unit)}`).join(' · ') : 'No wholesale stock listed'}</small>{harvests.map(crop => { const field = { kilo: 'price_per_kilo', sako: 'price_per_sako', kaing: 'price_per_kaing' }[crop.wholesale_unit]; const price = field ? crop[field] : null; const freshness = stockFreshness(crop.stock_confirmed_at); return <small key={crop.id} className={`reserve-farm-stock-line ${freshness.stale ? 'stale' : ''}`}>{crop.crop_name}: {crop.available_units} {bulkUnitLabel(crop.wholesale_unit)}{price ? ` · PHP ${price}/${bulkUnitLabel(crop.wholesale_unit)}` : ''} · {freshness.label}</small> })}</span>
                    <b>View farm <span aria-hidden="true">?</span></b>
                  </button>
                })}</div> : <div className="reserve-empty-copy"><strong>No farms match these filters.</strong><span>Try another fruit or municipality, or clear your filters.</span><button type="button" className="reserve-clear-filters" onClick={() => { setFarmSearch(''); setSelectedFruitFilter(''); setMunicipalityFilter(''); setOnlyFarmsWithStock(false); setBuyerLocation(null) }}>Clear filters</button></div>}
                </div>
              </>
            ) : (
              <div className="reserve-empty-map"><strong>No mapped farms yet</strong><p>An admin needs to add farm locations before wholesale fruit can be listed for reservation.</p><button type="button" className="overview-link-button" onClick={() => setActivePage('map')}>Browse Farm Map</button></div>
            )}
          </section>

          <aside className="reserve-harvest-panel">
            {selectedFarm ? (
              <>
                <div className="selected-farm-heading"><span className="reserve-panel-kicker">SELECTED FARM</span><h2>{selectedFarm.farm_name}</h2><p>{selectedFarm.municipality || selectedFarm.address || 'Oriental Mindoro'}</p>{selectedFarm.contact_number && <a href={`tel:${String(selectedFarm.contact_number).replace(/[^+\d]/g, '')}`}>Call farm: {selectedFarm.contact_number}</a>}</div>
                {(selectedFarm.address || selectedFarm.description || (selectedFarm.latitude && selectedFarm.longitude)) && <div className="selected-farm-profile">{selectedFarm.address && <p>{selectedFarm.address}</p>}{selectedFarm.description && <p>{selectedFarm.description}</p>}{selectedFarm.latitude && selectedFarm.longitude && <a className="farm-directions-link" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${selectedFarm.latitude},${selectedFarm.longitude}`)}`} target="_blank" rel="noreferrer">Get directions <span aria-hidden="true">↗</span></a>}</div>}
                <div className="reserve-section-heading harvest-heading"><div><h3>Available for wholesale</h3><p>Only harvest linked to this farm is shown.</p></div></div>
                {availableCropsError && <p className="reservation-form-error" role="alert">{availableCropsError}</p>}
                {availableCropsLoading ? <div className="reserve-harvest-skeletons" aria-label="Loading available harvests"><i /><i /></div> : cropsAtSelectedFarm.length ? (
                  <div className="reserve-harvest-list">{cropsAtSelectedFarm.map(crop => {
                    const unit = bulkUnitLabel(crop.wholesale_unit)
                    const price = priceField[crop.wholesale_unit] ? crop[priceField[crop.wholesale_unit]] : null
                    return <article className={`reserve-harvest-card ${String(crop.id) === String(selectedCropId) ? 'selected' : ''}`} key={crop.id}>
                      <div className="reserve-harvest-card-top"><div><strong>{crop.crop_name}{crop.crop_variety ? ` · ${crop.crop_variety}` : ''}</strong><small>{crop.grade ? `Grade ${crop.grade} · ` : ''}{crop.available_units} {unit} available</small></div><span className={`reserve-ready-pill ${crop.available_units <= crop.wholesale_minimum_quantity * 2 ? 'low-stock' : ''}`}>{crop.available_units <= crop.wholesale_minimum_quantity * 2 ? 'Low stock' : 'Available'}</span></div>
                      <div className="reserve-harvest-meta"><span>Minimum order</span><strong>{crop.wholesale_minimum_quantity} {unit}</strong>{price && <span className="reserve-price">₱{price} / {unit}</span>}</div>
                      <div className={`stock-freshness ${stockFreshness(crop.stock_confirmed_at).stale ? 'stale' : ''}`}>{stockFreshness(crop.stock_confirmed_at).label}{stockFreshness(crop.stock_confirmed_at).stale && <span>Confirm availability with the farm before reserving.</span>}</div>
                      <button type="button" className="reserve-crop-button" onClick={() => { setSelectedCropId(String(crop.id)); setReservationForm(current => ({ ...current, quantity: String(crop.wholesale_minimum_quantity) })); setReservationReceipt(null); setReservationError('') }}>{String(crop.id) === String(selectedCropId) ? 'Selected for reservation' : 'Choose this harvest'}</button>
                    </article>
                  })}</div>
                ) : <div className="reserve-empty-copy">{availableCrops.length && !cropsAtSelectedFarm.length ? 'No harvest is currently marked available at this farm.' : 'No wholesale harvest is available yet.'}</div>}
              </>
            ) : <div className="reserve-select-farm"><span>01</span><h2>Select a farm</h2><p>Choose a map pin to see its location and wholesale harvest options.</p></div>}
          </aside>
        </div>

        <form className="advisor-form reserve-request-form" onSubmit={submitPublicReservation}>
          <div className="reserve-form-heading"><span className="reserve-panel-kicker">WHOLESALE REQUEST</span><h2>Reservation details</h2><p>This sends a request to the farm. The farm must confirm stock and pickup details.</p></div>
          {!selectedBookingCrop && <div className="reserve-form-prompt">{availableCropsLoading ? 'Checking farms for available wholesale harvests…' : !availableCrops.length ? 'No wholesale harvests are listed as available yet. The farm admin needs to add a listing in Harvest Inventory before buyers can reserve.' : selectedFarm ? 'This farm has no available wholesale harvest. Choose another farm with stock above.' : 'Choose a farm with available stock above to continue.'}</div>}
          <ol className="reserve-order-steps" aria-label="Reservation steps"><li className={selectedBookingCrop ? 'complete' : 'current'}><span>1</span><strong>Choose harvest</strong></li><li className={selectedBookingCrop ? 'current' : ''}><span>2</span><strong>Buyer details</strong></li><li className={selectedBookingCrop && reservationForm.pickup_date ? 'complete' : ''}><span>3</span><strong>Pickup &amp; submit</strong></li></ol>
          {selectedBookingCrop && <div className="reserve-order-summary"><div><span>Farm</span><strong>{selectedFarm?.farm_name}</strong></div><div><span>Harvest</span><strong>{selectedBookingCrop.crop_name}{selectedBookingCrop.crop_variety ? ` · ${selectedBookingCrop.crop_variety}` : ''}</strong></div><div><span>Minimum wholesale order</span><strong>{selectedBookingCrop.wholesale_minimum_quantity} {bulkUnitLabel(selectedBookingCrop.wholesale_unit)}</strong></div>{priceField[selectedBookingCrop.wholesale_unit] && selectedBookingCrop[priceField[selectedBookingCrop.wholesale_unit]] && reservationForm.quantity && <div><span>Estimated total</span><strong>PHP {(Number(selectedBookingCrop[priceField[selectedBookingCrop.wholesale_unit]]) * Number(reservationForm.quantity)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>}</div>}
          <section className="reserve-field-section"><h3>Harvest</h3><p>Choose an available fruit above, then enter a wholesale quantity.</p><div className="reserve-field-grid"><label>Wholesale quantity<input name="quantity" type="number" min={selectedBookingCrop?.wholesale_minimum_quantity || 1} max={selectedBookingCrop?.available_units || undefined} step="1" value={reservationForm.quantity} onChange={updateReservationForm} required disabled={!selectedBookingCrop} /><small>{selectedBookingCrop ? `Enter at least ${selectedBookingCrop.wholesale_minimum_quantity} ${bulkUnitLabel(selectedBookingCrop.wholesale_unit)}.` : 'Choose a harvest first.'}</small></label><label>Unit<input value={selectedBookingCrop ? bulkUnitLabel(selectedBookingCrop.wholesale_unit) : ''} readOnly placeholder="Set by farm wholesale terms" disabled={!selectedBookingCrop} /></label></div></section>
          <section className="reserve-field-section"><h3>Buyer details</h3><p>Provide a name and phone number so the farm can confirm your request.</p><div className="reserve-field-grid"><label>Buyer name<input name="buyer_name" value={reservationForm.buyer_name} onChange={updateReservationForm} required maxLength="255" autoComplete="name" /></label><label>Contact number<input name="contact_number" type="tel" value={reservationForm.contact_number} onChange={updateReservationForm} required maxLength="50" autoComplete="tel" /></label></div></section>
          <section className="reserve-field-section"><h3>Pickup</h3><p>Select a preferred date. The farm will confirm the final pickup details.</p><div className="reserve-field-grid"><label>Preferred pickup date<input name="pickup_date" type="date" min={localDate} value={reservationForm.pickup_date} onChange={updateReservationForm} required disabled={!selectedBookingCrop} /></label><label className="reserve-notes-field">Notes for the farm (optional)<textarea name="notes" value={reservationForm.notes} onChange={updateReservationForm} maxLength="2000" rows="3" placeholder="Pickup or packaging notes" disabled={!selectedBookingCrop} /></label></div></section>
          {reservationError && <p className="reservation-form-error" role="alert">{reservationError}</p>}
          {reservationReceipt && <div className="reserve-receipt" role="status"><strong>Request submitted</strong><span>{reservationReceipt.message}</span><b>Reference: {reservationReceipt.confirmation_code}</b><button type="button" onClick={() => setActivePage('track')}>Open reservation tracker</button></div>}
          <button className="add-button reserve-submit-button" type="submit" disabled={!selectedBookingCrop || reservationSubmitting || availableCropsLoading}>{reservationSubmitting ? 'Submitting request…' : 'Request wholesale reservation'}</button>
          <p className="reserve-terms">Any price shown is an estimate based on the farm listing. No retail or single-piece orders; the farm confirms availability and pickup.</p>
        </form>
      </div>
    )
  }

  return (
    <main className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">FC</div>
          <div>
            <h2>FruitCrop</h2>
            <span>Oriental Mindoro</span>
          </div>
        </div>
        <div className="menu-label">TOOLS</div>
        <nav className="navigation" aria-label="Main navigation">
          <button type="button" className={`nav-item ${activePage === 'dashboard' ? 'active' : ''}`} onClick={() => setActivePage('dashboard')}>
            <span>OV</span> Dashboard
          </button>
          <button type="button" className={`nav-item ${activePage === 'advisor' ? 'active' : ''}`} onClick={() => setActivePage('advisor')}>
            <span>AI</span> Fruiting Advisor
          </button>
          <button type="button" className={`nav-item ${activePage === 'map' ? 'active' : ''}`} onClick={() => setActivePage('map')}>
            <span>MAP</span> Farm Map
          </button>
          <button type="button" className={`nav-item ${activePage === 'reserve' ? 'active' : ''}`} onClick={() => setActivePage('reserve')}>
            <span>BUY</span> Reserve Harvest
          </button>
          <button type="button" className={`nav-item ${activePage === 'track' ? 'active' : ''}`} onClick={() => setActivePage('track')}>
            <span>TR</span> Track Reservation
          </button>
          <button type="button" className={`nav-item ${activePage === 'contact' ? 'active' : ''}`} onClick={() => setActivePage('contact')}>
            <span>MSG</span> Contact Admin
          </button>
        </nav>
        <ThemeToggle />
      </aside>

      <section className="main-content">
        {activePage === 'dashboard' ? <DashboardOverview farms={farms} availableCrops={availableCrops} cropsLoading={availableCropsLoading} loading={farmsLoading} error={farmsError} onNavigate={setActivePage} /> : activePage === 'advisor' ? <CropAI /> : activePage === 'contact' ? <AdminContact farms={farms} /> : activePage === 'reserve' ? renderReservationPage() : activePage === 'track' ? <ReservationTracker /> : (
          <div className="user-page">
            <div className="page-heading">
              <div>
                <h1>Farm Locations — Oriental Mindoro</h1>
                <p>Explore registered farm locations. Select a farm to view contact details and its available wholesale fruit.</p>
              </div>
              <button type="button" className="map-refresh-button" onClick={loadFarms} disabled={farmsLoading}>{farmsLoading ? 'Refreshing farms…' : 'Refresh farms'}</button>
            </div>

            {farmsError && <div className="farm-map-error" role="alert">{farmsError} <button type="button" onClick={loadFarms} disabled={farmsLoading}>Try again</button></div>}

            <div className="farm-map-view-toggle" role="group" aria-label="Choose map or farm list view">
              <button type="button" className={mobileMapView === 'map' ? 'selected' : ''} aria-pressed={mobileMapView === 'map'} onClick={() => setMobileMapView('map')}>Map</button>
              <button type="button" className={mobileMapView === 'list' ? 'selected' : ''} aria-pressed={mobileMapView === 'list'} onClick={() => setMobileMapView('list')}>Farm list <span>{farms.length}</span></button>
            </div>
            <div className={`farm-map-layout mobile-map-view-${mobileMapView}`}>
              <div className="farm-map-card farm-map-view">
                <FarmMap
                  farms={farms}
                  marker={null}
                  onMark={() => {}}
                  onSelectFarm={selectFarmFromMap}
                  selectedFarmId={selectedFarmId}
                  farmHarvestCounts={farmHarvestCounts}
                  farmHarvestSummaries={farmHarvestSummaries}
                  allowMark={false}
                />
                <div className="map-legend"><span className="legend-dot saved" /> Farm with wholesale stock <span className="legend-dot unavailable" /> No listed stock</div>
              </div>

              <section className="farm-map-list farm-list-view">
                <h2>Farms on the map ({farms.length})</h2>
                {farmsLoading ? <p>Loading farm markers…</p> : farms.length === 0 ? <p>{farmsError ? 'Farm markers could not be loaded. Use Refresh farms to try again.' : 'No farm markers have been added yet.'}</p> : (
                  <div className="farm-map-list-items">
                    {farms.map(farm => (
                        <article key={farm.id} className={`farm-map-list-item ${Number(farm.id) === Number(selectedFarmId) ? 'selected' : ''}`}>
                          <button type="button" onClick={() => setSelectedFarmId(farm.id)}>
                          <strong>{farm.farm_name}</strong><span>{farm.municipality || farm.address || 'Oriental Mindoro'}</span>
                        </button>
                        {farm.contact_number && (
                          <a className="farm-call-link" href={`tel:${String(farm.contact_number).replace(/[^+\d]/g, '')}`}>
                            Call: {farm.contact_number}
                          </a>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
              <aside className="farm-map-profile">
                <span className="overview-eyebrow">FARM PROFILE</span>
                {selectedFarm ? <>
                  <h2>{selectedFarm.farm_name}</h2>
                  <p>{selectedFarm.municipality || 'Oriental Mindoro'}</p>
                  {selectedFarm.address && <p>{selectedFarm.address}</p>}
                  {selectedFarm.description && <p>{selectedFarm.description}</p>}
                  {selectedFarm.contact_number && <a className="farm-call-link" href={`tel:${String(selectedFarm.contact_number).replace(/[^+\d]/g, '')}`}>Call farm: {selectedFarm.contact_number}</a>}
                  {selectedFarm.latitude && selectedFarm.longitude && <a className="farm-directions-link" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${selectedFarm.latitude},${selectedFarm.longitude}`)}`} target="_blank" rel="noreferrer">Get directions in Google Maps ↗</a>}
                  <div className="farm-profile-harvests"><strong>Available fruit</strong>{(farmHarvests[String(selectedFarm.id)] || []).length ? (farmHarvests[String(selectedFarm.id)] || []).map(crop => <span key={crop.id}>{crop.crop_name} · {crop.available_units} {bulkUnitLabel(crop.wholesale_unit)} <small>{stockFreshness(crop.stock_confirmed_at).label}</small></span>) : <p>There are no wholesale harvest listings for this farm yet.</p>}<button type="button" className="overview-link-button" onClick={() => setActivePage('reserve')}>View wholesale harvests <span aria-hidden="true">→</span></button></div>
                </> : <div className="farm-profile-empty"><span>F</span><h2>Select a farm</h2><p>Choose a map pin or farm card to view its contact, location, and available fruit.</p></div>}
              </aside>
            </div>

          </div>
        )}
      </section>
    </main>
  )
}
