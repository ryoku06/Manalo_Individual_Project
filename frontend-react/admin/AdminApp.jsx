import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import FarmMap from '../src/FarmMap'
import ThemeToggle from '../src/ThemeToggle'

const orientalMunicipalities = ['Calapan City', 'Baco', 'Naujan', 'Victoria', 'Socorro', 'Pinamalayan', 'Pola', 'Gloria', 'Bansud', 'Bongabong', 'Roxas', 'Mansalay', 'Bulalacao', 'Puerto Galera', 'San Teodoro']

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api',
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})
const TOKEN_KEY = 'fruitcrop_admin_token'

API.interceptors.request.use(config => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

function errorMessage(error, fallback) {
  const validation = error.response?.data?.errors
  if (validation) return Object.values(validation).flat().join(' ')
  if (error.response?.status === 403) return 'This account does not have administrator access.'
  return error.response?.data?.message || fallback
}

function dateLabel(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

function stockFreshness(value) {
  if (!value) return { label: 'Date unavailable', stale: true }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { label: 'Date unavailable', stale: true }
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000))
  return { label: days === 0 ? 'Today' : `${days} day${days === 1 ? '' : 's'} ago`, stale: days >= 7 }
}

function contactHref(value) {
  const contact = String(value || '').trim()
  if (!contact) return null
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return `mailto:${contact}`
  const phone = contact.replace(/[^+\d]/g, '')
  return phone ? `tel:${phone}` : null
}

function contactIsEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
}

function phoneHref(value, scheme = 'tel') {
  const phone = String(value || '').trim().replace(/[^+\d]/g, '')
  return phone ? `${scheme}:${phone}` : null
}

async function fetchWorkspace() {
  const [overview, farms, crops, messages, reservations] = await Promise.all([
    API.get('/admin/overview'),
    API.get('/admin/farms'),
    API.get('/admin/crops'),
    API.get('/admin/contact-messages'),
    API.get('/admin/reservations'),
  ])
  return {
    overview: overview.data,
    farms: farms.data.data || [],
    crops: crops.data.data || [],
    messages: messages.data.data || [],
    reservations: reservations.data.data || [],
  }
}

function LoginScreen({ onLogin, error, loading }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function submit(event) {
    event.preventDefault()
    onLogin({ email: email.trim(), password })
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-art">
        <span className="admin-login-orbit orbit-one" />
        <span className="admin-login-orbit orbit-two" />
        <div className="admin-login-brand"><span>FC</span><strong>FruitCrop</strong></div>
        <div className="admin-login-message">
          <span className="admin-kicker">ORIENTAL MINDORO</span>
          <h1>Farm operations,<br />all in one place.</h1>
          <p>Review farm locations and follow up on incoming community messages.</p>
        </div>
        <small className="admin-login-foot">Private administration workspace</small>
      </div>
      <section className="admin-login-panel">
        <form className="admin-login-form" onSubmit={submit}>
          <span className="admin-kicker">ADMINISTRATOR ACCESS</span>
          <h2>Welcome back</h2>
          <p>Sign in with an administrator account to continue.</p>
          {error && <div className="admin-alert error" role="alert">{error}</div>}
          <label>Email address<input type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required /></label>
          <button className="admin-primary-button" type="submit" disabled={loading}>{loading ? 'Checking access…' : 'Sign in securely'} <span aria-hidden="true">→</span></button>
          <small className="admin-login-note">This private site is not linked from the public FruitCrop pages.</small>
        </form>
      </section>
    </main>
  )
}

function MetricCard({ label, value, note, tone }) {
  const icon = ({ message: 'M', place: 'L', order: 'R' })[tone] || 'F'
  return <article className="admin-metric-card"><span className={`admin-metric-icon ${tone}`}>{icon}</span><div><span>{label}</span><strong>{value ?? 0}</strong><small>{note}</small></div></article>
}

function DashboardView({ overview, messages, reservations, setPage }) {
  const stats = overview?.stats || {}
  const recentMessages = overview?.recent_messages || []
  const recentFarms = overview?.recent_farms || []
  const recentReservations = overview?.recent_reservations || []

  return (
    <>
      <header className="admin-page-heading"><div><span className="admin-kicker">WORKSPACE OVERVIEW</span><h1>Good day, Admin</h1><p>Here is the latest activity across your farms and incoming messages.</p></div><button className="admin-outline-button" onClick={() => setPage('messages')} type="button">Review inbox <span className="admin-count-pill">{stats.pending_messages || 0}</span></button></header>
      <section className="admin-metrics">
        <MetricCard label="Registered farms" value={stats.farms} note="Farm locations in the system" tone="farm" />
        <MetricCard label="Municipalities covered" value={stats.municipalities} note="Oriental Mindoro" tone="place" />
        <MetricCard label="Pending messages" value={stats.pending_messages} note={`${stats.total_messages || 0} total inquiries`} tone="message" />
        <MetricCard label="Wholesale requests" value={stats.pending_reservations} note={`${stats.total_reservations || 0} total reservations`} tone="order" />
      </section>
      <section className="admin-dashboard-grid">
        <article className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Latest inquiries</h2><p>Messages submitted through the public contact form</p></div><button type="button" className="admin-text-button" onClick={() => setPage('messages')}>Open inbox →</button></div>
          {recentMessages.length ? <div className="admin-inquiry-list">{recentMessages.slice(0, 5).map(message => (
            <article className="admin-inquiry-row" key={message.id}><div className="admin-inquiry-avatar">{(message.sender_name || 'F').trim().charAt(0).toUpperCase()}</div><div className="admin-inquiry-content"><div className="admin-inquiry-title"><strong>{message.sender_name}</strong><span className={`admin-status ${message.status}`}>{message.status}</span></div><p>{message.message}</p><small>{contactHref(message.reply_contact) && message.reply_contact !== 'Not provided' ? <a href={contactHref(message.reply_contact)}>{message.reply_contact}</a> : 'No sender contact provided'}{message.farm && <> · For <strong>{message.farm.farm_name}</strong>{contactHref(message.farm.contact_number) && <> · <a href={contactHref(message.farm.contact_number)}>Call farm</a></>}</>}</small></div></article>
          ))}</div> : <div className="admin-empty-state"><span>M</span><strong>No inquiries yet</strong><p>New messages from the public contact form will appear here.</p></div>}
        </article>
        <article className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Recent farm locations</h2><p>Latest farm submissions</p></div><button type="button" className="admin-text-button" onClick={() => setPage('farms')}>View farms →</button></div>
          {recentFarms.length ? <div className="admin-farm-list">{recentFarms.map(farm => <div className="admin-farm-row" key={farm.id}><span className="admin-farm-pin">F</span><div><strong>{farm.farm_name}</strong><small>{farm.municipality || 'Oriental Mindoro'} · Added {dateLabel(farm.created_at)}</small></div>{contactHref(farm.contact_number) && <a href={contactHref(farm.contact_number)} aria-label={`Call ${farm.farm_name}`}>Call</a>}</div>)}</div> : <div className="admin-empty-state"><span>F</span><strong>No farms recorded</strong><p>Farm locations will appear here when submitted.</p></div>}
          <div className="admin-inbox-note"><strong>{messages.filter(message => message.status === 'pending').length} message{messages.filter(message => message.status === 'pending').length === 1 ? '' : 's'} need follow-up</strong><button type="button" onClick={() => setPage('messages')}>Go to inbox →</button></div>
        </article>
        <article className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Wholesale requests</h2><p>Latest reservations made from the farm map</p></div><button type="button" className="admin-text-button" onClick={() => setPage('reservations')}>View requests →</button></div>
          {recentReservations.length ? <div className="admin-farm-list">{recentReservations.map(item => <div className="admin-farm-row" key={item.id}><span className="admin-farm-pin">R</span><div><strong>{item.crop?.crop_name || 'Fruit'} · {item.farm?.farm_name || 'Farm'}</strong><small>{item.buyer_name} · {item.quantity} {item.order_unit || 'units'} · {item.status}</small></div>{contactHref(item.contact_number) ? <a href={contactHref(item.contact_number)}>Contact</a> : <span>No contact provided</span>}</div>)}</div> : <div className="admin-empty-state"><span>R</span><strong>No wholesale requests</strong><p>New map-based reservations will appear here.</p></div>}
        </article>
      </section>
    </>
  )
}

function FarmsView({ farms, onCreated }) {
  const [form, setForm] = useState({ farm_name: '', owner_name: '', contact_number: '', municipality: '', address: '', description: '' })
  const [marker, setMarker] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function submitFarm(event) {
    event.preventDefault()
    if (!marker) {
      setError('Click the map to place the farm pin before saving.')
      return
    }
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const response = await API.post('/admin/farms', { ...form, latitude: marker[0], longitude: marker[1] })
      onCreated(response.data.data)
      setForm({ farm_name: '', owner_name: '', contact_number: '', municipality: '', address: '', description: '' })
      setMarker(null)
      setNotice('Farm added to the directory and public map.')
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not add this farm. Check the details and try again.'))
    } finally { setSaving(false) }
  }

  return <div className="admin-farms-page">
    {error && <div className="admin-alert error" role="alert">{error}</div>}
    {notice && <div className="admin-alert success" role="status">{notice}</div>}
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><h2>Add a farm to the directory</h2><p>Place its exact location on the Oriental Mindoro map. Only admins can publish new farm listings.</p></div></div>
      <div className="admin-farm-editor-grid">
        <div className="admin-farm-editor-map"><FarmMap farms={farms} marker={marker} onMark={setMarker} onSelectFarm={() => {}} selectedFarmId={null} allowMark /><p>{marker ? `Pin location: ${marker[0].toFixed(6)}, ${marker[1].toFixed(6)}` : 'Click the map to place a pin; drag the orange marker to adjust it.'}</p></div>
        <form className="admin-farm-form" onSubmit={submitFarm}>
          <label>Farm name<input value={form.farm_name} onChange={event => setForm(current => ({ ...current, farm_name: event.target.value }))} required maxLength="255" /></label>
          <label>Owner or contact person<input value={form.owner_name} onChange={event => setForm(current => ({ ...current, owner_name: event.target.value }))} required maxLength="255" /></label>
          <label>Contact number (optional)<input type="tel" value={form.contact_number} onChange={event => setForm(current => ({ ...current, contact_number: event.target.value }))} maxLength="30" /></label>
          <label>Municipality<select value={form.municipality} onChange={event => setForm(current => ({ ...current, municipality: event.target.value }))} required><option value="">Select a municipality</option>{orientalMunicipalities.map(name => <option key={name} value={name}>{name}</option>)}</select></label>
          <label>Address or barangay<input value={form.address} onChange={event => setForm(current => ({ ...current, address: event.target.value }))} required maxLength="1000" /></label>
          <label>Description (optional)<textarea value={form.description} onChange={event => setForm(current => ({ ...current, description: event.target.value }))} rows="3" maxLength="2000" /></label>
          <button type="submit" className="admin-primary-button" disabled={saving || !marker}>{saving ? 'Adding farm…' : 'Add farm to map'} <span aria-hidden="true">→</span></button>
        </form>
      </div>
    </section>
    <section className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><h2>Farm directory</h2><p>{farms.length} farm location{farms.length === 1 ? '' : 's'} registered</p></div></div>{farms.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Farm</th><th>Municipality</th><th>Address</th><th>Contact</th><th>Coordinates</th></tr></thead><tbody>{farms.map(farm => <tr key={farm.id}><td><strong>{farm.farm_name}</strong><small>{farm.owner_name || 'Owner not listed'}</small></td><td>{farm.municipality || '—'}</td><td>{farm.address || '—'}</td><td>{contactHref(farm.contact_number) ? <a href={contactHref(farm.contact_number)}>{farm.contact_number}</a> : '—'}</td><td>{farm.latitude && farm.longitude ? <a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${encodeURIComponent(farm.latitude)}&mlon=${encodeURIComponent(farm.longitude)}#map=15/${encodeURIComponent(farm.latitude)}/${encodeURIComponent(farm.longitude)}`}>{Number(farm.latitude).toFixed(4)}, {Number(farm.longitude).toFixed(4)}</a> : '—'}</td></tr>)}</tbody></table></div> : <div className="admin-empty-state"><span>F</span><strong>No farm locations yet</strong><p>Add the first farm using the form above. Its pin will appear on the buyer map.</p></div>}</section>
  </div>
}
function HarvestView({ farms, crops, onCreated, onUpdated }) {
  const [form, setForm] = useState({ farm_id: '', crop_name: '', crop_variety: '', grade: '', wholesale_unit: 'sako', minimum_order_quantity: '1', available_quantity: '', price: '', next_harvest_date: '' })
  const [saving, setSaving] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [stockEdits, setStockEdits] = useState({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [inventorySearch, setInventorySearch] = useState('')
  const [inventoryFilter, setInventoryFilter] = useState('all')
  const units = { kilo: 'kilo', sako: 'sako', kaing: 'kaing' }
  const staleCount = crops.filter(crop => stockFreshness(crop.stock_confirmed_at).stale).length
  const visibleCrops = crops.filter(crop => {
    const query = inventorySearch.trim().toLocaleLowerCase()
    if (query && ![crop.crop_name, crop.crop_variety, crop.farm?.farm_name].some(value => String(value || '').toLocaleLowerCase().includes(query))) return false
    const available = Math.max(0, Number(crop.available_quantity ?? crop.quantity ?? 0) - Number(crop.reserved_quantity || 0))
    const minimum = Number(crop.minimum_order_quantity || 1)
    if (inventoryFilter === 'low' && !(available > 0 && available <= minimum * 2)) return false
    if (inventoryFilter === 'stale' && !stockFreshness(crop.stock_confirmed_at).stale) return false
    if (inventoryFilter === 'unavailable' && available > 0 && !String(crop.status).toLocaleLowerCase().includes('unavailable')) return false
    if (inventoryFilter === 'available' && !['available', 'ready', 'ready for harvest'].includes(String(crop.status).toLocaleLowerCase())) return false
    return true
  })

  async function addListing(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    const quantity = Number(form.available_quantity)
    const minimum = Number(form.minimum_order_quantity)
    const unit = form.wholesale_unit
    const payload = {
      farm_id: Number(form.farm_id),
      crop_name: form.crop_name.trim(),
      crop_variety: form.crop_variety.trim() || null,
      grade: form.grade.trim() || null,
      quantity,
      available_quantity: quantity,
      minimum_order_quantity: minimum,
      minimum_order: `${minimum} ${unit}`,
      status: 'Available',
      next_harvest_date: form.next_harvest_date || null,
      ...(form.price ? { [`price_per_${unit}`]: Number(form.price) } : {}),
    }
    try {
      const response = await API.post('/admin/crops', payload)
      onCreated(response.data.data)
      setNotice('Wholesale listing added and visible to buyers.')
      setForm(current => ({ ...current, crop_name: '', crop_variety: '', grade: '', available_quantity: '', price: '', next_harvest_date: '' }))
    } catch (requestError) { setError(errorMessage(requestError, 'Could not add this harvest listing.')) } finally { setSaving(false) }
  }

  async function updateListing(crop) {
    const edit = stockEdits[crop.id] || {}
    const reserved = Number(crop.reserved_quantity || 0)
    const availableToReserve = Math.max(0, Number(crop.available_quantity ?? crop.quantity ?? 0) - reserved)
    const newGrossStock = Number(edit.quantity ?? availableToReserve) + reserved
    setUpdatingId(crop.id)
    setError('')
    try {
      const response = await API.put(`/admin/crops/${crop.id}`, {
        quantity: newGrossStock,
        available_quantity: newGrossStock,
        status: edit.status ?? crop.status,
      })
      onUpdated(response.data.data)
      setNotice(`Stock confirmed for ${crop.crop_name}.`)
      setStockEdits(current => { const next = { ...current }; delete next[crop.id]; return next })
    } catch (requestError) { setError(errorMessage(requestError, 'Could not update this harvest listing.')) } finally { setUpdatingId(null) }
  }

  return <div className="admin-harvest-page">
    {error && <div className="admin-alert error" role="alert">{error}<button type="button" onClick={() => setError('')} aria-label="Dismiss">×</button></div>}
    {notice && <div className="admin-alert success" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><h2>Add a wholesale harvest</h2><p>Link the ready crop to its mapped farm. Only available listings appear in the reservation map.</p></div></div>
      {!farms.length ? <div className="admin-empty-state"><span>F</span><strong>Add a farm first</strong><p>Register a mapped farm before adding its harvest inventory.</p></div> : <form className="admin-harvest-form" onSubmit={addListing}>
        <label>Farm<select value={form.farm_id} onChange={event => setForm(current => ({ ...current, farm_id: event.target.value }))} required><option value="">Select mapped farm</option>{farms.map(farm => <option key={farm.id} value={farm.id}>{farm.farm_name} · {farm.municipality || 'Oriental Mindoro'}</option>)}</select></label>
        <label>Fruit or crop<input value={form.crop_name} onChange={event => setForm(current => ({ ...current, crop_name: event.target.value }))} required maxLength="255" placeholder="e.g. Mango" /></label>
        <label>Variety (optional)<input value={form.crop_variety} onChange={event => setForm(current => ({ ...current, crop_variety: event.target.value }))} maxLength="255" /></label>
        <label>Grade (optional)<input value={form.grade} onChange={event => setForm(current => ({ ...current, grade: event.target.value }))} maxLength="50" placeholder="e.g. A" /></label>
        <label>Bulk unit<select value={form.wholesale_unit} onChange={event => setForm(current => ({ ...current, wholesale_unit: event.target.value }))}>{Object.entries(units).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Minimum bulk order<input type="number" min="1" step="1" value={form.minimum_order_quantity} onChange={event => setForm(current => ({ ...current, minimum_order_quantity: event.target.value }))} required /></label>
        <label>Available quantity<input type="number" min={form.minimum_order_quantity || 1} step="1" value={form.available_quantity} onChange={event => setForm(current => ({ ...current, available_quantity: event.target.value }))} required /></label>
        <label>Price per {units[form.wholesale_unit]} (optional)<input type="number" min="0" step="0.01" value={form.price} onChange={event => setForm(current => ({ ...current, price: event.target.value }))} /></label>
        <label>Expected harvest date (optional)<input type="date" value={form.next_harvest_date} onChange={event => setForm(current => ({ ...current, next_harvest_date: event.target.value }))} /></label>
        <button className="admin-primary-button" type="submit" disabled={saving}>{saving ? 'Saving listing…' : 'Add wholesale listing'} <span aria-hidden="true">→</span></button>
      </form>}
    </section>

    <section className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><h2>Harvest inventory</h2><p>{crops.length} crop listings linked to farms</p></div></div><div className="admin-inventory-filters"><input type="search" aria-label="Search harvest inventory" placeholder="Search fruit or farm" value={inventorySearch} onChange={event => setInventorySearch(event.target.value)} /><select aria-label="Filter harvest stock" value={inventoryFilter} onChange={event => setInventoryFilter(event.target.value)}><option value="all">All stock</option><option value="available">Available</option><option value="low">Low stock</option><option value="stale">Needs confirmation</option><option value="unavailable">Unavailable</option></select><span>Showing {visibleCrops.length} of {crops.length}</span></div>{staleCount > 0 && <div className="admin-stock-freshness-alert" role="status">{staleCount} listing{staleCount === 1 ? '' : 's'} need a stock check. Review the quantity and click Confirm stock to refresh the buyer-facing confirmation date.</div>}{visibleCrops.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Harvest</th><th>Farm</th><th>Wholesale minimum</th><th>Available to reserve</th><th>Last confirmed</th><th>Listing status</th><th>Action</th></tr></thead><tbody>{visibleCrops.map(crop => {
      const unit = crop.minimum_order?.match(/(kilo|sako|kaing)/i)?.[1]?.toLowerCase() || 'sako'
      const edit = stockEdits[crop.id] || {}
      const availableToReserve = Math.max(0, Number(crop.available_quantity ?? crop.quantity ?? 0) - Number(crop.reserved_quantity || 0))
      const freshness = stockFreshness(crop.stock_confirmed_at)
      const isLowStock = availableToReserve > 0 && availableToReserve <= Number(crop.minimum_order_quantity || 1) * 2
      const hasChanges = Object.keys(edit).length > 0
      return <tr key={crop.id} className={freshness.stale ? 'stock-review-row' : ''}><td><strong>{crop.crop_name}{crop.crop_variety ? ` · ${crop.crop_variety}` : ''}</strong><small>{crop.grade ? `Grade ${crop.grade}` : 'No grade listed'}</small></td><td>{crop.farm?.farm_name || 'Not linked'}</td><td>{crop.minimum_order || `${crop.minimum_order_quantity || 1} ${unit}`}</td><td><input className="admin-stock-input" type="number" min="0" step="1" aria-label={`Available quantity for ${crop.crop_name}`} value={edit.quantity ?? availableToReserve} onChange={event => setStockEdits(current => ({ ...current, [crop.id]: { ...current[crop.id], quantity: event.target.value } }))} /><small>{crop.reserved_quantity || 0} reserved {isLowStock && <span className="admin-low-stock-badge">Low stock</span>}</small></td><td><span className={`admin-stock-age ${freshness.stale ? 'stale' : ''}`}>{freshness.label}{freshness.stale && <small>Needs review</small>}</span></td><td><select className="admin-stock-status" value={edit.status ?? crop.status} onChange={event => setStockEdits(current => ({ ...current, [crop.id]: { ...current[crop.id], status: event.target.value } }))}><option>Available</option><option>Ready for Harvest</option><option>Growing</option><option>Unavailable</option></select></td><td><button className="admin-stock-save" type="button" disabled={updatingId === crop.id} onClick={() => updateListing(crop)}>{updatingId === crop.id ? 'Saving…' : hasChanges ? 'Save' : 'Confirm stock'}</button></td></tr>
    })}</tbody></table></div> : crops.length ? <div className="admin-empty-state"><span>⌕</span><strong>No matching listings</strong><p>Try another search or clear the inventory filters.</p><button className="admin-outline-button" type="button" onClick={() => { setInventorySearch(''); setInventoryFilter('all') }}>Clear filters</button></div> : <div className="admin-empty-state"><span>H</span><strong>No harvest listings yet</strong><p>Add available fruit and link it to a farm to make it reservable from the map.</p></div>}</section>
  </div>
}

function MessagesView({ messages, onStatusChange, updatingId }) {
  return <section className="admin-panel admin-messages-panel">
    <div className="admin-panel-heading"><div><h2>Contact inbox</h2><p>Contact users directly by email, call, or text.</p></div><span className="admin-count-pill">{messages.filter(message => message.status === 'pending').length} pending</span></div>
    {messages.length ? <div className="admin-message-list">{messages.map(message => {
      const contact = String(message.reply_contact || '').trim()
      const isEmail = contactIsEmail(contact)
      const isPhone = !isEmail && !!phoneHref(contact)
      return <article className="admin-message-card" key={message.id}>
        <div className="admin-message-top"><div className="admin-message-sender"><span className="admin-inquiry-avatar">{(message.sender_name || 'F').trim().charAt(0).toUpperCase()}</span><div><strong>{message.sender_name || 'Website visitor'}</strong><small>{dateLabel(message.created_at)} · Ref #{message.id}</small></div></div><select aria-label={`Status for message ${message.id}`} value={message.status} disabled={updatingId === message.id} onChange={event => onStatusChange(message.id, event.target.value)}><option value="pending">Pending</option><option value="read">Contacted</option><option value="resolved">Resolved</option></select></div>
        <div className="admin-message-contact"><span>{message.topic || 'general'} · {message.priority || 'normal'} priority</span><strong>{contact || 'No reply contact provided'}</strong></div>
        {message.farm && <p className="admin-message-target">Regarding <strong>{message.farm.farm_name}</strong>{message.farm.municipality ? ` · ${message.farm.municipality}` : ''}</p>}
        <div className="admin-thread-messages"><article className="admin-thread-message user"><strong>{message.sender_name || 'User'}</strong><p>{message.message}</p><small>{dateLabel(message.created_at)}</small></article></div>
        <div className="contact-conversation-actions">
          {isEmail && <a className="admin-contact-link primary" href={`mailto:${contact}?subject=${encodeURIComponent(`FruitCrop inquiry #${message.id}`)}&body=${encodeURIComponent(`Hello ${message.sender_name || ''},\n\nRegarding your message: ${message.message}\n\n`)}`}>Email user</a>}
          {isPhone && <><a className="admin-contact-link primary" href={phoneHref(contact)}>Call user</a><a className="admin-contact-link" href={phoneHref(contact, 'sms')}>Text user</a></>}
        </div>
      </article>
    })}</div> : <div className="admin-empty-state"><span>M</span><strong>Your inbox is clear</strong><p>Submitted contact messages will appear here.</p></div>}
  </section>
}

function ReservationsView({ reservations, onStatusChange, updatingId }) {
  const pending = reservations.filter(item => item.status === 'Pending').length
  return <section className="admin-panel admin-messages-panel">
    <div className="admin-panel-heading"><div><h2>Wholesale reservations</h2><p>Review the requested farm, harvest, bulk quantity, and pickup date.</p></div><span className="admin-count-pill">{pending} pending</span></div>
    {reservations.length ? <div className="admin-message-list">{reservations.map(item => <article className="admin-message-card" key={item.id}>
      <div className="admin-message-top"><div className="admin-message-sender"><span className="admin-inquiry-avatar">{(item.buyer_name || 'B').trim().charAt(0).toUpperCase()}</span><div><strong>{item.buyer_name}</strong><small>Ref #{item.confirmation_code || item.id} · {dateLabel(item.created_at)}</small></div></div>
        <select aria-label={`Status for reservation ${item.id}`} value={item.status} disabled={updatingId === item.id} onChange={event => onStatusChange(item.id, event.target.value)}><option value="Pending">Pending</option><option value="Confirmed">Confirmed</option><option value="Ready for Pickup">Ready for Pickup</option><option value="Completed">Completed</option><option value="Cancelled">Cancelled</option><option value="Rejected">Rejected</option></select>
      </div>
      <div className="admin-reservation-summary"><div><span>Farm</span><strong>{item.farm?.farm_name || 'Farm unavailable'}</strong><small>{item.farm?.municipality || 'Oriental Mindoro'}</small></div><div><span>Requested harvest</span><strong>{item.crop?.crop_name || 'Crop unavailable'}{item.crop?.crop_variety ? ` · ${item.crop.crop_variety}` : ''}</strong><small>{item.quantity} {item.order_unit || 'bulk units'} · Pickup {dateLabel(item.pickup_date)}</small></div></div>
      <div className="admin-message-contact"><span>Buyer contact</span>{contactHref(item.contact_number) ? <a href={contactHref(item.contact_number)}>{item.contact_number}</a> : <span>No contact provided</span>}</div>
      {item.notes && <p className="admin-message-body">{item.notes}</p>}
    </article>)}</div> : <div className="admin-empty-state"><span>R</span><strong>No reservation requests</strong><p>Wholesale requests submitted from the farm map will appear here.</p></div>}
  </section>
}

export default function AdminApp() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [admin, setAdmin] = useState(null)
  const [page, setPage] = useState('overview')
  const [overview, setOverview] = useState(null)
  const [farms, setFarms] = useState([])
  const [crops, setCrops] = useState([])
  const [messages, setMessages] = useState([])
  const [reservations, setReservations] = useState([])
  const [reservationNotice, setReservationNotice] = useState(null)
  const reservationsRef = useRef(reservations)
  const [loading, setLoading] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(!token)

  useEffect(() => { reservationsRef.current = reservations }, [reservations])

  useEffect(() => {
    if (!token || !admin) return undefined
    let active = true
    const pollReservations = async () => {
      try {
        const [overviewResponse, reservationsResponse] = await Promise.all([
          API.get('/admin/overview'),
          API.get('/admin/reservations'),
        ])
        if (!active) return
        const freshReservations = reservationsResponse.data.data || []
        const previousById = new Map(reservationsRef.current.map(item => [item.id, item]))
        const newReservation = freshReservations.find(item => !previousById.has(item.id))
        const changedReservation = freshReservations.find(item => previousById.has(item.id) && previousById.get(item.id).status !== item.status)
        if (newReservation) {
          setReservationNotice({ message: `New reservation: ${newReservation.crop?.crop_name || 'fruit'} at ${newReservation.farm?.farm_name || 'a farm'} · Ref ${newReservation.confirmation_code || newReservation.id}` })
        } else if (changedReservation) {
          setReservationNotice({ message: `Reservation ${changedReservation.confirmation_code || changedReservation.id} changed to ${changedReservation.status}.` })
        }
        reservationsRef.current = freshReservations
        setReservations(freshReservations)
        setOverview(overviewResponse.data)
      } catch {
        // Keep the current workspace visible when a background refresh cannot reach the server.
      }
    }
    const interval = window.setInterval(pollReservations, 20000)
    return () => { active = false; window.clearInterval(interval) }
  }, [token, admin])

  async function loadData() {
    const data = await fetchWorkspace()
    setOverview(data.overview)
    setFarms(data.farms)
    setCrops(data.crops)
    setMessages(data.messages)
    setReservations(data.reservations)
    return data
  }

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchWorkspace().then(data => {
      if (cancelled) return
      setOverview(data.overview)
      setFarms(data.farms)
      setCrops(data.crops)
      setMessages(data.messages)
      setReservations(data.reservations)
      setAdmin({ name: 'Administrator' })
    }).catch(requestError => {
      localStorage.removeItem(TOKEN_KEY)
      if (!cancelled) {
        setToken('')
        setError(errorMessage(requestError, 'Could not load the admin workspace.'))
      }
    }).finally(() => { if (!cancelled) setReady(true) })
    return () => { cancelled = true }
  }, [])

  async function login(credentials) {
    setLoading(true)
    setError('')
    try {
      const response = await API.post('/login', credentials)
      const accessToken = response.data?.token
      if (!accessToken) throw new Error('The server did not return a sign-in token.')
      localStorage.setItem(TOKEN_KEY, accessToken)
      const data = await fetchWorkspace()
      setToken(accessToken)
      setAdmin(response.data.user || { name: 'Administrator' })
      setOverview(data.overview)
      setFarms(data.farms)
      setCrops(data.crops)
      setMessages(data.messages)
      setReservations(data.reservations)
      setError('')
    } catch (requestError) {
      localStorage.removeItem(TOKEN_KEY)
      setToken('')
      setError(errorMessage(requestError, requestError.message || 'Sign-in failed.'))
    } finally {
      setLoading(false)
      setReady(true)
    }
  }

  async function refresh() {
    setLoading(true)
    setError('')
    try { await loadData() } catch (requestError) { setError(errorMessage(requestError, 'Could not refresh the admin workspace.')) } finally { setLoading(false) }
  }

  async function updateStatus(id, status) {
    setUpdatingId(id)
    setError('')
    try {
      const response = await API.patch(`/admin/contact-messages/${id}`, { status })
      setMessages(current => current.map(message => message.id === id ? response.data.data : message))
      setOverview(current => current ? { ...current, stats: { ...current.stats, pending_messages: messages.filter(message => message.id !== id && message.status === 'pending').length + (status === 'pending' ? 1 : 0) }, recent_messages: current.recent_messages.map(message => message.id === id ? response.data.data : message) } : current)
    } catch (requestError) { setError(errorMessage(requestError, 'Could not update this message.')) } finally { setUpdatingId(null) }
  }

  async function updateReservationStatus(id, status) {
    const rejectionReason = status === 'Rejected' ? window.prompt('Enter a short reason for rejecting this request:')?.trim() : ''
    if (status === 'Rejected' && !rejectionReason) {
      setError('Reservation status was not changed. Enter a rejection reason to reject this request.')
      return
    }
    setUpdatingId(id)
    setError('')
    try {
      const response = await API.patch(`/admin/reservations/${id}`, { status, ...(rejectionReason ? { rejection_reason: rejectionReason } : {}) })
      setReservations(current => current.map(item => item.id === id ? response.data.data : item))
      setOverview(current => current ? { ...current, stats: { ...current.stats, pending_reservations: reservations.filter(item => item.id !== id && item.status === 'Pending').length + (status === 'Pending' ? 1 : 0) } } : current)
    } catch (requestError) { setError(errorMessage(requestError, 'Could not update this reservation.')) } finally { setUpdatingId(null) }
  }

  async function logout() {
    try { await API.post('/logout') } catch { /* Clear local credentials even if the session already expired. */ }
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setAdmin(null)
    setOverview(null)
    setFarms([])
    setCrops([])
    setMessages([])
    setReservations([])
    setPage('overview')
    setError('')
  }

  if (!ready) return <main className="admin-loading-screen"><span className="admin-spinner" />Loading secure workspace…</main>
  if (!token || !admin) return <LoginScreen onLogin={login} error={error} loading={loading} />

  return <div className="admin-app-shell">
    <aside className="admin-sidebar">
      <a className="admin-brand" href="./" aria-label="FruitCrop admin home"><span>FC</span><div><strong>FruitCrop</strong><small>Admin workspace</small></div></a>
      <div className="admin-nav-caption">WORKSPACE</div>
      <nav className="admin-navigation" aria-label="Admin navigation">
        <button className={page === 'overview' ? 'active' : ''} type="button" onClick={() => setPage('overview')}><span>OV</span> Overview</button>
        <button className={page === 'farms' ? 'active' : ''} type="button" onClick={() => setPage('farms')}><span>FM</span> Farm directory</button>
        <button className={page === 'harvest' ? 'active' : ''} type="button" onClick={() => setPage('harvest')}><span>HI</span> Harvest inventory</button>
        <button className={page === 'messages' ? 'active' : ''} type="button" onClick={() => setPage('messages')}><span>IN</span> Contact inbox <b>{overview?.stats?.pending_messages || 0}</b></button>
        <button className={page === 'reservations' ? 'active' : ''} type="button" onClick={() => setPage('reservations')}><span>RS</span> Reservations <b>{overview?.stats?.pending_reservations || 0}</b></button>
      </nav>
      <ThemeToggle />
      <a className="admin-public-link" href="../" target="_blank" rel="noreferrer">Open public FruitCrop <span aria-hidden="true">↗</span></a>
      <div className="admin-sidebar-bottom"><div className="admin-avatar">{(admin.name || 'A').charAt(0).toUpperCase()}</div><div className="admin-profile-copy"><strong>{admin.name}</strong><small>Administrator</small></div><button type="button" onClick={logout} aria-label="Sign out">↗</button></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-secure-dot" /> Private admin site <span className="admin-topbar-divider">/</span> Oriental Mindoro</div><button type="button" onClick={refresh} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh data'}</button></header>
      <div className="admin-content">
        {error && <div className="admin-alert error" role="alert">{error}<button type="button" onClick={() => setError('')} aria-label="Dismiss">×</button></div>}
        {reservationNotice && <div className="admin-reservation-notice" role="status"><span>{reservationNotice.message}</span><button type="button" onClick={() => { setPage('reservations'); setReservationNotice(null) }}>View reservations</button><button type="button" onClick={() => setReservationNotice(null)} aria-label="Dismiss notification">×</button></div>}
        {page === 'overview' && <DashboardView overview={overview} messages={messages} reservations={reservations} setPage={setPage} />}
        {page === 'farms' && <FarmsView farms={farms} onCreated={farm => { setFarms(current => [farm, ...current]); setOverview(current => current ? { ...current, stats: { ...current.stats, farms: Number(current.stats?.farms || 0) + 1 } } : current) }} />}
        {page === 'harvest' && <HarvestView farms={farms} crops={crops} onCreated={crop => setCrops(current => [crop, ...current])} onUpdated={crop => setCrops(current => current.map(item => item.id === crop.id ? { ...item, ...crop, farm: item.farm } : item))} />}
        {page === 'messages' && <MessagesView messages={messages} onStatusChange={updateStatus} updatingId={updatingId} />}
        {page === 'reservations' && <ReservationsView reservations={reservations} onStatusChange={updateReservationStatus} updatingId={updatingId} />}
      </div>
    </main>
  </div>
}
