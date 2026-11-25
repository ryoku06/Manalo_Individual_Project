import { useState, useEffect } from 'react'
import API from './api'

// PUBLIC DASHBOARD - No authentication required
export function PublicDashboard() {
  const [activePage, setActivePage] = useState('browse')
  const [crops, setCrops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  
  // AI Planting Advisor
  const [advisorCrop, setAdvisorCrop] = useState('Mangga')
  const [advisorTargetMonth, setAdvisorTargetMonth] = useState('')
  const [advisorResult, setAdvisorResult] = useState(null)
  const [advisorLoading, setAdvisorLoading] = useState(false)
  
  // Seasonal Calendar
  const [seasonalData, setSeasonalData] = useState(null)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const minoroCrops = ['Mangga', 'Saging', 'Calamansi', 'Niyog', 'Dalandan', 'Rambutan', 'Lanzones', 'Pinya', 'Papaya', 'Avocado']

  useEffect(() => {
    fetchAvailableCrops()
    fetchSeasonalCalendar()
  }, [])

  async function fetchAvailableCrops() {
    try {
      setLoading(true)
      const response = await API.get('/public/crops')
      setCrops(response.data.data || response.data)
      setError('')
    } catch (err) {
      setError('Hindi ma-load ang available fruits.')
    } finally {
      setLoading(false)
    }
  }

  async function fetchSeasonalCalendar() {
    try {
      const response = await API.get('/public/seasonal-calendar')
      setSeasonalData(response.data)
    } catch (err) {
      console.error('Error loading seasonal calendar:', err)
    }
  }

  async function getPlantingAdvice(event) {
    event.preventDefault()
    try {
      setAdvisorLoading(true)
      setError('')
      const response = await API.post('/public/crop-schedule', {
        crop_name: advisorCrop,
        target_month: Number(advisorTargetMonth),
      })
      setAdvisorResult(response.data)
    } catch (err) {
      setError('Hindi makuha ang AI recommendation. Subukan ulit.')
    } finally {
      setAdvisorLoading(false)
    }
  }

  const filteredCrops = crops.filter(crop =>
    crop.crop_name?.toLowerCase().includes(search.toLowerCase()) ||
    crop.crop_variety?.toLowerCase().includes(search.toLowerCase())
  )

  function renderBrowseFruits() {
    return (
      <div className="user-page">
        <div className="page-heading">
          <div>
            <h1>Available Fruits - Mindoro</h1>
            <p>Tingnan ang available fruits at presyo</p>
          </div>
        </div>

        <input
          className="search-input"
          placeholder="Search fruits..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {loading ? (
          <p>Loading available fruits...</p>
        ) : (
          <div className="fruit-grid">
            {filteredCrops.map(crop => (
              <div key={crop.id} className="fruit-card">
                <div className="fruit-header">
                  <h3>{crop.crop_name}</h3>
                  {crop.crop_variety && <span className="variety">{crop.crop_variety}</span>}
                </div>
                <div className="fruit-details">
                  {crop.price_per_kilo && <p><strong>₱{crop.price_per_kilo}</strong> per kilo</p>}
                  {crop.price_per_sako && <p><strong>₱{crop.price_per_sako}</strong> per sako</p>}
                  {crop.price_per_kaing && <p><strong>₱{crop.price_per_kaing}</strong> per kaing</p>}
                  {crop.available_quantity && <p>Available: {crop.available_quantity}</p>}
                  {crop.season && <p className="season-badge">{crop.season} season</p>}
                  <p className="status-badge">{crop.status}</p>
                </div>
              </div>
            ))}
            {filteredCrops.length === 0 && (
              <p className="empty-message">Walang available fruits.</p>
            )}
          </div>
        )}
      </div>
    )
  }

  function renderSeasonalCalendar() {
    return (
      <div className="user-page">
        <div className="page-heading">
          <div>
            <h1>Seasonal Calendar</h1>
            <p>Tingnan ang best season para sa bawat fruit</p>
          </div>
        </div>

        <div className="seasonal-grid">
          <div className="crop-section">
            <h2>Peak Seasons (Mindoro)</h2>
            <div className="season-list">
              <div className="season-item">
                <strong>Mangga</strong>
                <span>March - May (peak season)</span>
              </div>
              <div className="season-item">
                <strong>Saging</strong>
                <span>Year-round</span>
              </div>
              <div className="season-item">
                <strong>Calamansi</strong>
                <span>September - December</span>
              </div>
              <div className="season-item">
                <strong>Rambutan</strong>
                <span>August - October</span>
              </div>
              <div className="season-item">
                <strong>Lanzones</strong>
                <span>September - November</span>
              </div>
              <div className="season-item">
                <strong>Niyog</strong>
                <span>Year-round</span>
              </div>
            </div>
          </div>

          {seasonalData && (
            <div className="crop-section">
              <h2>Weather Alerts</h2>
              {seasonalData.typhoon_risk && (
                <div className="alert-box warning">
                  <strong>⚠️ Typhoon Season Alert</strong>
                  <p>{seasonalData.typhoon_months || 'June - November'}</p>
                </div>
              )}
              {seasonalData.dry_season_notes && (
                <div className="alert-box info">
                  <strong>☀️ Dry Season</strong>
                  <p>{seasonalData.dry_season_notes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  function renderAIPlantingAdvisor() {
    return (
      <div className="user-page">
        <div className="page-heading">
          <div>
            <h1>AI Planting Advisor</h1>
            <p>Kumuha ng recommendation kung kailan magtanim para sa target harvest month</p>
          </div>
        </div>

        <div className="advisor-container">
          <form onSubmit={getPlantingAdvice} className="advisor-form">
            <label>
              Fruit Crop
              <select
                value={advisorCrop}
                onChange={e => setAdvisorCrop(e.target.value)}
                required
              >
                {minoroCrops.map(crop => (
                  <option key={crop} value={crop}>{crop}</option>
                ))}
              </select>
            </label>

            <label>
              Target Harvest Month
              <select
                value={advisorTargetMonth}
                onChange={e => setAdvisorTargetMonth(e.target.value)}
                required
              >
                <option value="">Pumili ng buwan</option>
                {monthNames.map((month, idx) => (
                  <option key={month} value={idx + 1}>{month}</option>
                ))}
              </select>
            </label>

            <button type="submit" className="add-button" disabled={advisorLoading}>
              {advisorLoading ? 'Processing...' : 'Get AI Recommendation'}
            </button>
          </form>

          {advisorResult && (
            <div className="advisor-result-box">
              <h2>🤖 AI Recommendation</h2>
              <div className="result-content">
                <p><strong>Crop:</strong> {advisorResult.crop_name}</p>
                <p><strong>Target Month:</strong> {monthNames[advisorResult.target_month - 1]}</p>
                <p><strong>Recommended Planting:</strong> {advisorResult.recommended_planting_date}</p>
                <p><strong>Expected Harvest:</strong> {advisorResult.expected_harvest_date}</p>
                
                {advisorResult.off_season_premium && (
                  <div className="premium-box">
                    <strong>💰 Off-Season Premium</strong>
                    <p>Price increase: {advisorResult.off_season_premium}</p>
                    <p>{advisorResult.off_season_analysis}</p>
                  </div>
                )}

                <div className="techniques-box">
                  <strong>Planting Techniques:</strong>
                  <ul>
                    {advisorResult.planting_techniques?.map((tech, idx) => (
                      <li key={idx}>{tech}</li>
                    ))}
                  </ul>
                </div>

                {advisorResult.weather_considerations && (
                  <div className="weather-box">
                    <strong>⚠️ Weather Considerations:</strong>
                    <p>{advisorResult.weather_considerations}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  function renderMessages() {
    return (
      <div className="user-page">
        <div className="page-heading">
          <div>
            <h1>Messages</h1>
            <p>Makipag-usap sa admin</p>
          </div>
        </div>

        <div className="messages-container">
          <div className="crop-section">
            <h2>Your Messages</h2>
            {messages.length === 0 ? (
              <p className="empty-message">Walang messages pa.</p>
            ) : (
              <div className="message-list">
                {messages.map(msg => (
                  <div key={msg.id} className="message-item">
                    <strong>{msg.sender?.name || 'Admin'}</strong>
                    <p>{msg.body}</p>
                    <small>{new Date(msg.created_at).toLocaleString()}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  const userModules = [
    { id: 'browse', label: 'Browse Fruits', icon: '🍎' },
    { id: 'my-reservations', label: 'My Reservations', icon: '📋' },
    { id: 'seasonal', label: 'Seasonal Calendar', icon: '📅' },
    { id: 'ai-planting', label: 'AI Planting Advisor', icon: '🤖' },
    { id: 'messages', label: 'Messages', icon: '💬' },
  ]

  function renderPage() {
    switch (activePage) {
      case 'browse': return renderBrowseFruits()
      case 'my-reservations': return renderMyReservations()
      case 'seasonal': return renderSeasonalCalendar()
      case 'ai-planting': return renderAIPlantingAdvisor()
      case 'messages': return renderMessages()
      default: return renderBrowseFruits()
    }
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">FC</div>
          <div>
            <h2>FruitCrop</h2>
            <span>User Dashboard</span>
          </div>
        </div>

        <div className="menu-label">USER MENU</div>
        <nav className="navigation">
          {userModules.map(module => (
            <button
              key={module.id}
              type="button"
              className={`nav-item ${activePage === module.id ? 'active' : ''}`}
              onClick={() => setActivePage(module.id)}
            >
              <span>{module.icon}</span>
              {module.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="profile-avatar">{authUser.name.slice(0, 1).toUpperCase()}</div>
            <div>
              <strong>{authUser.name}</strong>
              <span>User</span>
            </div>
            <button className="logout-button" type="button" onClick={onLogout}>
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{userModules.find(m => m.id === activePage)?.label}</h2>
            <p>Fruit Crop Management - Mindoro</p>
          </div>
          <div className="topbar-right">
            <span className="admin-label">User</span>
            <div className="top-avatar">{authUser.name.slice(0, 1).toUpperCase()}</div>
          </div>
        </header>

        <section className="dashboard-content">
          {error && (
            <div className="error-message" role="alert">
              {error}
              <button onClick={() => setError('')}>Close</button>
            </div>
          )}
          {renderPage()}
        </section>
      </main>

      {showReservationForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-heading">
              <div>
                <h2>New Reservation</h2>
                <p>Mag-reserve ng fruit</p>
              </div>
              <button className="close-button" onClick={() => setShowReservationForm(false)}>×</button>
            </div>
            <form onSubmit={handleReservation}>
              <label>Fruit / Crop</label>
              <select
                required
                value={reservationForm.cropId}
                onChange={e => setReservationForm({ ...reservationForm, cropId: e.target.value })}
              >
                <option value="">Pumili ng fruit</option>
                {crops.map(crop => (
                  <option key={crop.id} value={crop.id}>
                    {crop.crop_name} {crop.crop_variety && `- ${crop.crop_variety}`}
                  </option>
                ))}
              </select>

              <label>Quantity</label>
              <input
                type="number"
                required
                min="1"
                value={reservationForm.quantity}
                onChange={e => setReservationForm({ ...reservationForm, quantity: e.target.value })}
              />

              <label>Pickup Date (optional)</label>
              <input
                type="date"
                value={reservationForm.pickupDate}
                onChange={e => setReservationForm({ ...reservationForm, pickupDate: e.target.value })}
              />

              <label>Notes (optional)</label>
              <textarea
                value={reservationForm.notes}
                onChange={e => setReservationForm({ ...reservationForm, notes: e.target.value })}
                placeholder="Special requests..."
              />

              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={() => setShowReservationForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="add-button" disabled={saving}>
                  {saving ? 'Saving...' : 'Submit Reservation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
