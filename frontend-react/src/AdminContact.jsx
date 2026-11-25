import { useState } from 'react'
import API from './api'

export default function AdminContact({ farms = [] }) {
  const [form, setForm] = useState({ sender_name: '', reply_contact: '', farm_id: '', topic: 'general', priority: 'normal', message: '' })
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const selectedFarm = farms.find(farm => String(farm.id) === String(form.farm_id))

  function update(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
    setSuccess('')
  }

  async function submit(event) {
    event.preventDefault()
    const message = form.message.trim()
    if (!message) {
      setError('Write a message first, then send it to the admin.')
      return
    }
    setSending(true)
    setError('')
    setSuccess('')
    try {
      const response = await API.post('/contact-admin', {
        sender_name: form.sender_name.trim(),
        reply_contact: form.reply_contact.trim(),
        farm_id: form.farm_id || null,
        topic: form.topic,
        priority: form.priority,
        message,
      })
      setSuccess(`Message sent. Reference #${response.data.id}. The admin will contact you using the details you provided. Reply times may vary, so you can leave this page.`)
      setForm(current => ({ ...current, message: '' }))
    } catch (requestError) {
      const validation = requestError.response?.data?.errors
      setError(validation
        ? Object.values(validation).flat().join(' ')
        : (requestError.response?.data?.message || (requestError.request ? 'Could not reach the FruitCrop server. Check that the backend is running, then try again.' : 'Could not send your message. Please try again.')))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="user-page contact-page">
      <header className="contact-page-heading">
        <span className="contact-eyebrow">FRUITCROP SUPPORT</span>
        <h1>Let's talk</h1>
        <p>Send a message to the admin. You can leave the website while waiting for a reply.</p>
      </header>

      <div className="admin-contact-layout">
        <aside className="contact-info-card">
          <div className="contact-icon" aria-hidden="true">✉</div>
          <h2>How can we help?</h2>
          <p>Ask about farms, harvest planning, or using FruitCrop. The admin will follow up through your email or phone.</p>
          <div className="contact-next-steps">
            <span className="contact-steps-heading">WHAT HAPPENS NEXT</span>
            <div><span>1</span><p>Send your message with a way for the admin to reach you.</p></div>
            <div><span>2</span><p>Leave the website. The admin will reply using your contact details.</p></div>
          </div>
          <p className="contact-privacy-note">Reply times may vary. Do not include passwords or sensitive personal information.</p>
        </aside>

        <section className="advisor-form admin-contact-form">
          <div className="contact-form-heading">
            <h2>Send a message</h2>
            <p>Your message and contact details will be visible to the FruitCrop admin.</p>
          </div>

          <label htmlFor="contact-farm"><span className="contact-field-title">Farm contact directory <span>(optional)</span></span>
            <select id="contact-farm" name="farm_id" value={form.farm_id} onChange={update}>
              <option value="">Select a farm to view its phone number</option>
              {farms.map(farm => <option key={farm.id} value={farm.id}>{farm.farm_name}{farm.municipality ? ` — ${farm.municipality}` : ''} · {farm.contact_number || 'No phone listed'}</option>)}
            </select>
            <small>Farm selection only displays contact information. Your message goes to the admin.</small>
          </label>

          <div className="contact-topic-fields">
            <label htmlFor="contact-topic">Message topic<select id="contact-topic" name="topic" value={form.topic} onChange={update}><option value="general">General question</option><option value="farm">Farm inquiry</option><option value="reservation">Reservation</option><option value="availability">Fruit availability</option><option value="technical">Technical support</option><option value="other">Other</option></select></label>
            <label htmlFor="contact-priority">Priority<select id="contact-priority" name="priority" value={form.priority} onChange={update}><option value="normal">Normal</option><option value="urgent">Urgent</option></select><small>Choose urgent only if the issue needs prompt attention.</small></label>
          </div>

          <div className="contact-topic-fields">
            <label htmlFor="contact-name">Your name<input id="contact-name" name="sender_name" value={form.sender_name} onChange={update} maxLength="120" required autoComplete="name" /></label>
            <label htmlFor="contact-reply-contact">Email or phone number<input id="contact-reply-contact" name="reply_contact" value={form.reply_contact} onChange={update} maxLength="160" required autoComplete="email" placeholder="Where the admin can reach you" /><small>Provide an email address or a phone number that can receive calls or texts.</small></label>
          </div>

          {selectedFarm && <div className="contact-selected-farm" aria-live="polite">
            <div><span className="contact-steps-heading">SELECTED FARM</span><strong>{selectedFarm.farm_name}</strong><small>{selectedFarm.municipality || selectedFarm.address || 'Oriental Mindoro'}</small></div>
            {selectedFarm.contact_number ? <a href={`tel:${String(selectedFarm.contact_number).replace(/[^+\d]/g, '')}`}>Call {selectedFarm.contact_number}</a> : <span className="contact-no-phone">No phone number listed</span>}
          </div>}

          <form onSubmit={submit}>
            <label htmlFor="contact-message"><span className="contact-field-title">Message <b>*</b></span>
              <textarea id="contact-message" name="message" value={form.message} onChange={update} maxLength="4000" rows="7" required aria-describedby="contact-message-hint message-character-count" placeholder="Tell the admin how they can help…" />
              <small id="contact-message-hint">A message is required to contact the admin.</small>
              <small id="message-character-count" className="message-character-count">{form.message.length.toLocaleString()} / 4,000 characters</small>
            </label>
            {error && <div className="contact-feedback error" role="alert">{error}</div>}
            {success && <div className="contact-feedback success" role="status">{success}</div>}
            <button className="add-button contact-submit" type="submit" disabled={sending}>{sending ? 'Sending message…' : 'Send message'} {!sending && <span aria-hidden="true">→</span>}</button>
          </form>
        </section>
      </div>
    </div>
  )
}
