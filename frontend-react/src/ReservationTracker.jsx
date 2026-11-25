import { useCallback, useEffect, useRef, useState } from 'react'
import API from './api'

const mainStatuses = ['Pending', 'Confirmed', 'Ready for Pickup', 'Completed']

function dateLabel(value) {
  if (!value) return 'Not set'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Not set' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export default function ReservationTracker() {
  const [code, setCode] = useState('')
  const [reservation, setReservation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [statusNotice, setStatusNotice] = useState('')
  const previousStatus = useRef('')
  const currentCode = useRef('')

  const lookup = useCallback(async (requestedCode, silent = false) => {
    const normalizedCode = String(requestedCode || '').trim().toUpperCase()
    if (!normalizedCode) {
      setError('Enter the reference code from your reservation confirmation.')
      return
    }

    if (!silent) {
      setLoading(true)
      setError('')
      setStatusNotice('')
    }
    try {
      const response = await API.get(`/public/reservations/${encodeURIComponent(normalizedCode)}`)
      const nextReservation = response.data.data
      if (currentCode.current === normalizedCode && previousStatus.current && previousStatus.current !== nextReservation.status) {
        setStatusNotice(`Your reservation status changed to ${nextReservation.status}.`)
      }
      currentCode.current = normalizedCode
      previousStatus.current = nextReservation.status
      setCode(normalizedCode)
      setReservation(nextReservation)
      setError('')
    } catch (requestError) {
      if (!silent) {
        setReservation(null)
        previousStatus.current = ''
        currentCode.current = normalizedCode
        setError(requestError.response?.status === 404
          ? 'We could not find a reservation with that code. Check the code and try again.'
          : 'Could not check the reservation right now. Please try again.')
      }
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!reservation || !code) return undefined
    const interval = window.setInterval(() => lookup(code, true), 20000)
    return () => window.clearInterval(interval)
  }, [reservation, code, lookup])

  function submit(event) {
    event.preventDefault()
    previousStatus.current = ''
    currentCode.current = ''
    setReservation(null)
    lookup(code)
  }

  const isTerminal = reservation && ['Cancelled', 'Rejected'].includes(reservation.status)
  const currentStep = mainStatuses.indexOf(reservation?.status)

  return (
    <div className="user-page reservation-tracker-page">
      <header className="page-heading">
        <div><span className="overview-eyebrow">BUYER UPDATES</span><h1>Track a reservation</h1><p>Enter your confirmation reference to see the latest status and pickup details.</p></div>
      </header>

      <section className="reservation-tracker-card">
        <form className="reservation-track-form" onSubmit={submit}>
          <label htmlFor="reservation-reference">Reservation reference code<input id="reservation-reference" value={code} onChange={event => { setCode(event.target.value.toUpperCase()); setReservation(null); setError(''); setStatusNotice(''); previousStatus.current = ''; currentCode.current = '' }} placeholder="Enter your reference code" autoComplete="off" required /></label>
          <button className="add-button" type="submit" disabled={loading}>{loading ? 'Checking…' : 'Track reservation'}</button>
        </form>
        <p className="reservation-track-hint">Your reference code is shown after you submit a reservation. Status updates refresh automatically while this page is open.</p>

        {error && <p className="reservation-form-error" role="alert">{error}</p>}
        {statusNotice && <p className="reservation-status-notice" role="status">{statusNotice}</p>}

        {reservation && <div className="reservation-tracking-result" aria-live="polite">
          <div className="reservation-tracking-top"><div><span>REFERENCE</span><strong>{reservation.confirmation_code}</strong></div><span className={`reservation-tracking-status ${reservation.status.toLowerCase().replaceAll(' ', '-')}`}>{reservation.status}</span></div>

          {isTerminal ? <div className="reservation-terminal-status"><strong>Reservation {reservation.status.toLowerCase()}</strong>{reservation.rejection_reason && <p>{reservation.rejection_reason}</p>}</div> : <ol className="reservation-status-steps" aria-label="Reservation progress">
            {mainStatuses.map((status, index) => <li key={status} className={index < currentStep ? 'complete' : index === currentStep ? 'current' : ''}><span>{index < currentStep ? '✓' : index + 1}</span><strong>{status}</strong></li>)}
          </ol>}
          {!isTerminal && <p className="reservation-next-step">{reservation.status === 'Pending' ? 'Next: the farm will review your request and confirm availability.' : reservation.status === 'Confirmed' ? 'Next: follow the farm pickup instructions on your selected date.' : reservation.status === 'Ready for Pickup' ? 'Next: contact the farm if you need help coordinating pickup.' : 'Your reservation is complete.'}</p>}

          <div className="reservation-tracking-details"><div><span>Farm</span><strong>{reservation.farm?.farm_name || 'Farm unavailable'}</strong><small>{reservation.farm?.municipality || 'Oriental Mindoro'}</small></div><div><span>Harvest</span><strong>{reservation.crop?.crop_name || 'Fruit'}{reservation.crop?.crop_variety ? ` · ${reservation.crop.crop_variety}` : ''}</strong><small>{reservation.quantity} {reservation.order_unit || 'bulk units'}</small></div><div><span>Pickup date</span><strong>{dateLabel(reservation.pickup_date)}</strong><small>Confirmed by the farm</small></div><div><span>Last updated</span><strong>{dateLabel(reservation.updated_at)}</strong><small>Checks for status changes every 20 seconds</small></div></div>
        </div>}
      </section>
    </div>
  )
}
