import { useState } from 'react'
import { usePortfolio } from '../context/PortfolioContext'
import { submitContactMessage } from '../services/api'
import ScrollReveal from './ScrollReveal'
import '../styles/Contact.css'

export default function Contact() {
  const { profile } = usePortfolio()
  const [copied, setCopied] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState(null) // { success: boolean, message: string, refId?: number }

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(profile.email)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setSubmitStatus({
        success: false,
        message: 'Please fill in all required fields (Name, Email, Message).',
      })
      return
    }

    setIsSubmitting(true)
    setSubmitStatus(null)

    const res = await submitContactMessage(formData)
    setIsSubmitting(false)

    if (res.success) {
      setSubmitStatus({
        success: true,
        message: res.data?.confirmationNote || 'Message received! Saved to Om\'s backend database.',
        refId: res.data?.id,
      })
      setFormData({ name: '', email: '', subject: '', message: '' })
    } else {
      setSubmitStatus({
        success: false,
        message: res.error || 'Failed to submit message. Please try again.',
      })
    }
  }

  return (
    <section id="contact" className="contact-section" aria-label="Contact Om Thakur">
      <div className="container">
        <div className="mobile-only-contact-top">
          <div className="section-label-badge">
            <span className="section-label-dot" />
            <span className="section-label-text">CONTACT</span>
          </div>
        </div>
        {/* Contact Layout */}
        <ScrollReveal className="contact-card-wrapper" delay={100}>
          <div className="contact-layout-split">
            <div className="contact-info-panel venus-contact-info">
              <div className="venus-contact-kicker"><span /> GET IN TOUCH</div>
              <h2>
                Let’s discuss your project<br className="venus-desktop-break" /> and take it to the{' '}
                <em className="venus-contact-highlight">
                  next level.
                  <svg className="venus-next-level-underline" viewBox="0 0 220 14" fill="none" aria-hidden="true">
                    <path d="M2 10C62 2.5 156 2 218 9" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
                  </svg>
                </em>
              </h2>
              <p className="venus-contact-intro">Have an idea, a project, or an opportunity? I’d love to hear from you. Let’s connect and turn it into reality.</p>
              <div className="venus-contact-basics">
                <div className="venus-contact-detail">
                  <span className="venus-contact-detail-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </span>
                  <span>Phone</span>
                  <a href={`tel:${profile.phone}`}>{profile.phone}</a>
                </div>
                <div className="venus-contact-detail">
                  <span className="venus-contact-detail-icon venus-mail-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  </span>
                  <span>Email</span>
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </div>
                <div className="venus-contact-detail venus-contact-location">
                  <span className="venus-contact-detail-icon venus-location-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                  </span>
                  <span>Location</span>
                  <p>{profile.location}</p>
                </div>
              </div>
              <div className="venus-tool-stack">
                <span>Tools I work with</span>
                <div>
                  <b>
                    <svg className="tool-svg tool-java" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                      <path d="M6 2v3M10 2v3M14 2v3" />
                    </svg>
                    Java
                  </b>
                  <b>
                    <svg className="tool-svg tool-spring" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm4.6 13.7c-1.8 1.8-4.7 2-6.8.7l-.5.4-.8-.8.5-.5a5.5 5.5 0 0 1 .9-6.6c1.9-1.9 5.5-2.1 7.8-1.8.3 2.3.1 6.7-1.1 8.6Z" />
                    </svg>
                    Spring Boot
                  </b>
                  <b>
                    <svg className="tool-svg tool-react" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                      <circle cx="12" cy="12" r="2" fill="currentColor" />
                      <ellipse cx="12" cy="12" rx="10" ry="4" />
                      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
                      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
                    </svg>
                    React
                  </b>
                  <b>
                    <svg className="tool-svg tool-mysql" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <ellipse cx="12" cy="5" rx="8" ry="3" />
                      <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
                      <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
                    </svg>
                    MySQL
                  </b>
                </div>
              </div>
              <div className="venus-contact-connect">
                <span className="venus-connect-label">Connect with me</span>
                <div className="venus-contact-links">
                  <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 12 .5Z" />
                    </svg>
                    GitHub <span>↗</span>
                  </a>
                  <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer">
                    <b>in</b>
                    LinkedIn <span>↗</span>
                  </a>
                </div>
              </div>
            </div>
            {/* Right Column: Dynamic REST API Form */}
            <div className="contact-form-card">
              <div className="contact-form-header">
                <span className="venus-form-title-icon desktop-only-form-el" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    <path d="M8 9h8M8 13h5" />
                  </svg>
                </span>
                <div className="desktop-only-form-el">
                  <h3 className="form-header-title">Start the Project</h3>
                  <p className="form-header-subtitle">
                    Tell me a little about what you’re looking for, and I’ll get back to you.
                  </p>
                </div>
                <div className="mobile-only-send-header">
                  <span className="mobile-send-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="22" y1="2" x2="11" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                  </span>
                  <h3 className="form-header-title">Send a Message</h3>
                </div>
              </div>

              {submitStatus && (
                <div
                  className={`form-alert ${
                    submitStatus.success ? 'form-alert-success' : 'form-alert-error'
                  }`}
                  role="alert"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flexShrink: 0, marginTop: '2px' }}
                  >
                    {submitStatus.success ? (
                      <>
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </>
                    ) : (
                      <>
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </>
                    )}
                  </svg>
                  <div>
                    <p style={{ fontWeight: 600 }}>{submitStatus.message}</p>
                    {submitStatus.refId && (
                      <p style={{ fontSize: '0.78rem', opacity: 0.85, marginTop: '2px' }}>
                        Reference Tracking ID: #{submitStatus.refId}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="contact-form" noValidate>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name" className="form-label">
                      Your Name *
                    </label>
                    <div className="venus-input-wrap">
                      <svg className="venus-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="8" r="4" />
                        <path d="M5 20a7 7 0 0 1 14 0" />
                      </svg>
                      <input
                        id="name"
                        type="text"
                        name="name"
                        className="form-input"
                        placeholder="e.g. Rahul Sharma"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="email" className="form-label">
                      Your Email *
                    </label>
                    <div className="venus-input-wrap">
                      <svg className="venus-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="m3 7 9 6 9-6" />
                      </svg>
                      <input
                        id="email"
                        type="email"
                        name="email"
                        className="form-input"
                        placeholder="name@company.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="subject" className="form-label">
                    Subject *
                  </label>
                  <div className="venus-input-wrap">
                    <svg className="venus-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.41 0l6.59-6.59a1 1 0 0 0 0-1.41Z" />
                      <circle cx="7" cy="7" r="1" fill="currentColor" />
                    </svg>
                    <input
                      id="subject"
                      type="text"
                      name="subject"
                      className="form-input"
                      placeholder="e.g. Java Developer Job Opportunity / Project Discussion"
                      value={formData.subject}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="message" className="form-label">
                    Message Content *
                  </label>
                  <div className="venus-input-wrap venus-textarea-wrap">
                    <svg className="venus-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      <path d="M8 9h8M8 13h5" />
                    </svg>
                    <textarea
                      id="message"
                      name="message"
                      className="form-textarea"
                      placeholder="Write your message here..."
                      value={formData.message}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`btn btn-primary ${isSubmitting ? 'btn-submit-loading' : ''}`}
                  style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        className="spinner"
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="12" y1="2" x2="12" y2="6" />
                        <line x1="12" y1="18" x2="12" y2="22" />
                        <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" />
                        <line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
                        <line x1="2" y1="12" x2="6" y2="12" />
                        <line x1="18" y1="12" x2="22" y2="12" />
                        <line x1="4.93" y1="19.07" x2="7.76" y2="16.24" />
                        <line x1="16.24" y1="7.76" x2="19.07" y2="4.93" />
                      </svg>
                      <span>Transmitting to REST API...</span>
                    </>
                  ) : (
                    <>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                      <span>Transmit Message</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
