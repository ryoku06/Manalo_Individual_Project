import { useCallback, useEffect, useState } from 'react'
import api from './api'

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const goalGuidance = {
  align: 'Choose this to plan sales around the crop’s natural harvest season.',
  advance: 'Choose Advance if you want to plan the next fruiting cycle earlier. An earlier harvest is not guaranteed.',
  delay: 'Choose Delay if you want to plan the next fruiting cycle later. Ask an agriculturist before changing tree care or using a treatment.',
}

function CropAI() {
  const [crops, setCrops] = useState([])
  const [cropName, setCropName] = useState('')
  const [variety, setVariety] = useState('')
  const [targetMonth, setTargetMonth] = useState('')
  const [floweringMonth, setFloweringMonth] = useState('')
  const [goal, setGoal] = useState('align')
  const [result, setResult] = useState(null)
  const [cropsLoading, setCropsLoading] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadCrops = useCallback(async () => {
    setCropsLoading(true)
    setError('')
    try {
      const response = await api.get('/ai/crops')
      const availableCrops = response.data?.crops
      if (!Array.isArray(availableCrops) || availableCrops.length === 0) {
        throw new Error('No fruit trees are available in the list yet.')
      }
      setCrops(availableCrops)
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not load the fruit tree list. Please try again.')
    } finally {
      setCropsLoading(false)
    }
  }, [])

  useEffect(() => { loadCrops() }, [loadCrops])

  function updateSelection(update) {
    update()
    setResult(null)
    setError('')
  }

  function startOver() {
    setCropName('')
    setVariety('')
    setTargetMonth('')
    setFloweringMonth('')
    setGoal('align')
    setResult(null)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const response = await api.post('/ai/fruiting-advice', {
        crop_name: cropName,
        ...(variety ? { variety } : {}),
        target_harvest_month: Number(targetMonth),
        ...(floweringMonth ? { flowering_month: Number(floweringMonth) } : {}),
        goal,
      })
      setResult(response.data)
    } catch (requestError) {
      const validation = requestError.response?.data?.errors
      setError(validation ? Object.values(validation).flat().join(' ') : (requestError.response?.data?.message || 'Could not get a recommendation. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="user-page crop-advisor-page">
      <div className="advisor-page-header">
        <div>
          <span className="advisor-eyebrow">SEASONAL CROP PLANNING</span>
          <h1>AI Fruiting &amp; Harvest Advisor</h1>
          <p>Build a practical plan around your fruit tree and the month you hope to sell.</p>
        </div>
        <button type="button" className="advisor-reset-button" onClick={startOver} disabled={loading || (!cropName && !variety && !targetMonth && !floweringMonth && goal === 'align' && !result && !error)}>Start over</button>
      </div>

      <div className="advisor-intro-card">
        <div className="advisor-intro-icon" aria-hidden="true">✦</div>
        <div>
          <strong>Your next harvest, made easier to plan</strong>
          <p>Choose a fruit tree and sales month. We’ll show an estimated harvest window and practical steps to discuss with your local agriculturist.</p>
        </div>
      </div>

      <form className="advisor-form fruiting-advisor-form" onSubmit={handleSubmit}>
        <div className="advisor-form-section-heading"><div className="advisor-section-title"><span>01</span><div><strong>Your crop</strong><small>Start with the fruit tree you want to plan for.</small></div></div><aside className="advisor-section-tip"><span aria-hidden="true">✦</span><p><strong>Not sure about the variety?</strong><br />You can leave it blank and continue.</p></aside></div>
        <label className="advisor-field">
          <span>Fruit tree</span>
          <select required value={cropName} disabled={cropsLoading || !crops.length} onChange={event => updateSelection(() => { setCropName(event.target.value); setVariety('') })}>
            <option value="">{cropsLoading ? 'Loading fruit trees…' : 'Select a fruit tree'}</option>
            {crops.map(crop => <option key={crop.name} value={crop.name}>{crop.name}</option>)}
          </select>
        </label>

        {cropName && (
          <label className="advisor-field">
            <span>Variety <small>(if known)</small></span>
            <select value={variety} onChange={event => updateSelection(() => setVariety(event.target.value))}>
              <option value="">Not sure</option>
              {(crops.find(crop => crop.name === cropName)?.varieties || []).map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        )}

        <div className="advisor-form-section-heading"><div className="advisor-section-title"><span>02</span><div><strong>Choose your timing</strong><small>Set a target month and tell us when flowering began, if known.</small></div></div><aside className="advisor-section-tip timing"><span aria-hidden="true">◷</span><p><strong>Flowering month improves the estimate.</strong><br />Not flowering yet? Leave it as “Not yet / not sure.”</p></aside></div>
        <label className="advisor-field">
          <span>Target sales month</span>
          <select required value={targetMonth} onChange={event => updateSelection(() => setTargetMonth(event.target.value))}>
            <option value="">Select a month</option>
            {months.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
          </select>
        </label>

        <label className="advisor-field">
          <span>Planning goal</span>
          <select value={goal} onChange={event => updateSelection(() => setGoal(event.target.value))}>
            <option value="align">Align harvest with target month</option>
            <option value="advance">Advance the next fruiting cycle</option>
            <option value="delay">Delay the next fruiting cycle</option>
          </select>
          <small className="advisor-field-hint">{goalGuidance[goal]}</small>
        </label>

        <label className="advisor-field">
          <span>Month flowering began <small>(if already flowering)</small></span>
          <select value={floweringMonth} onChange={event => updateSelection(() => setFloweringMonth(event.target.value))}>
            <option value="">Not yet / not sure</option>
            {months.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
          </select>
        </label>

        <div className="advisor-submit-row">
          <div className="advisor-submit-copy">
            <span>Recommendations are estimates and should be checked against local farm conditions.</span>
            <small id="advisor-submit-hint" role="status">
              {cropsLoading ? 'Loading fruit tree options…' : !crops.length ? 'Fruit tree options are unavailable. Try loading them again below.' : !cropName || !targetMonth ? 'Choose a fruit tree and target month to continue.' : 'Your selections are ready.'}
            </small>
          </div>
          <button type="submit" className="add-button" disabled={loading || cropsLoading || !crops.length} aria-describedby="advisor-submit-hint">
            {loading ? 'Preparing recommendation…' : 'Get recommendation'}
          </button>
        </div>
      </form>

      {error && (
        <div className="status-banner error" role="alert">
          <span>{error}</span>
          {crops.length === 0 && <button type="button" className="retry-button" onClick={loadCrops} disabled={cropsLoading}>{cropsLoading ? 'Loading…' : 'Try again'}</button>}
        </div>
      )}

      {result && (
        <section className="advisor-result-box" aria-live="polite">
          <div className="advisor-result-heading">
            <span className="advisor-eyebrow">YOUR HARVEST PLAN</span>
            <h2>{result.crop}</h2>
            <p>{result.target_assessment}</p>
          </div>
          <div className="advisor-timeline" aria-label="Estimated crop plan timeline">
            <div className="advisor-timeline-step">
              <span className={`advisor-timeline-marker ${floweringMonth ? 'known' : ''}`}>01</span>
              <div><small>FLOWERING</small><strong>{floweringMonth ? months[Number(floweringMonth) - 1] : 'Not recorded'}</strong><p>{floweringMonth ? 'Based on the month you selected' : 'Add this later for a harvest estimate'}</p></div>
            </div>
            <div className="advisor-timeline-step">
              <span className={`advisor-timeline-marker ${result.estimated_harvest_window ? 'known' : ''}`}>02</span>
              <div><small>ESTIMATED HARVEST</small><strong>{result.estimated_harvest_window ? `${result.estimated_harvest_window.start_month} – ${result.estimated_harvest_window.end_month}` : 'Needs flowering date'}</strong><p>{result.estimated_harvest_window?.duration || 'The advisor cannot estimate timing without a flowering month.'}</p></div>
            </div>
            <div className="advisor-timeline-step target">
              <span className="advisor-timeline-marker">03</span>
              <div><small>YOUR SALES TARGET</small><strong>{result.target_month}</strong><p>Compare this target with the natural harvest window</p></div>
            </div>
          </div>
          <div className="advisor-summary-grid">
            {result.variety && <div><span>Variety</span><strong>{result.variety}</strong></div>}
            <div><span>Planning goal</span><strong>{goal === 'advance' ? 'Advance next cycle' : goal === 'delay' ? 'Delay next cycle' : 'Align with harvest season'}</strong></div>
          </div>
          <div className="advisor-safety-note advisor-safety-priority" role="note">
            <span className="advisor-safety-label">PLEASE READ BEFORE ACTING</span>
            <strong>Check with your municipal agriculturist before changing tree care or applying a treatment.</strong>
            <p>{result.treatment_recommendation}</p>
            {result.treatment_candidate && <div className="treatment-ingredient-highlight"><span>Possible ingredient to discuss with an agriculturist — not a prescription</span><strong>{result.treatment_candidate.active_ingredient}</strong></div>}
          </div>
          <div className="advisor-plan-callout"><strong>Recommended plan</strong><p>{result.advice}</p></div>

          <h3 className="advisor-section-title">Recommended next steps</h3>
          <ol className="advisor-action-list">
            {result.action_steps.map((step, index) => <li key={index}>{step}</li>)}
          </ol>

          {result.treatment_candidate && <div className="treatment-candidate">
            <h3>Product and best-use notes</h3>
            <p><strong>Product check:</strong> {result.treatment_candidate.product_note}</p>
            <p><strong>Timing context:</strong> {result.treatment_candidate.best_use}</p>
            <strong className="treatment-warning-heading">Warnings</strong>
            <ul>{result.treatment_candidate.warnings.map((warning, index) => <li key={index}>{warning}</li>)}</ul>
          </div>}
          <div className="advisor-chemical-note">
            <strong>Use agricultural products carefully</strong>
            <p>{result.chemical_guidance}</p>
            <p>Use only a product registered for the crop and purpose, follow its exact label, and observe the pre-harvest interval.</p>
          </div>

          <p className="advisor-disclaimer">This is an estimate, not a guaranteed harvest date. Timing depends on variety, tree age and health, and weather.</p>
          <details className="advisor-sources"><summary>Official references ({result.sources.length})</summary>{result.sources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title}</a>)}</details>
        </section>
      )}
    </div>
  )
}

export default CropAI
