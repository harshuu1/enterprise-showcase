import { useState } from 'react';

export default function ContactModal({ open, contact, onClose, onToast }) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [type, setType] = useState('');
  const [details, setDetails] = useState('');
  const [sending, setSending] = useState(false);

  if (!open) return null;

  const c = contact || {};
  const buildText = () =>
    `Name: ${name.trim()}\nCompany: ${company.trim()}\nEmail / Phone: ${contactInfo.trim()}\nApplication Type: ${type.trim()}\nRequirements:\n${details.trim()}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(buildText());
    onToast('Requirement details copied!');
  };

  const handleWhatsApp = () => {
    if (!c.whatsapp) return;
    const url = `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(buildText())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const openMailtoFallback = () => {
    const email = c.email || 'harshawardhanjadhav222@gmail.com';
    const subject = encodeURIComponent('Custom Application Demo Request');
    const body = encodeURIComponent(buildText());
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    onToast('Opening email client...');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, company, contactInfo, type, details })
      });
      if (res.ok) {
        onToast('Requirements sent! Our team will connect shortly.');
        setName('');
        setCompany('');
        setContactInfo('');
        setType('');
        setDetails('');
        onClose();
        return;
      }
      openMailtoFallback();
    } catch {
      openMailtoFallback();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="modal-backdrop" id="contactModal" role="dialog" aria-modal="true">
      <div className="details-dialog">
        <div className="details-header">
          <div>
            <span className="cat-badge">Zero-Cost Custom Demo</span>
            <h2>Connect for Business Requirements</h2>
            <p>
              Share your requirements. Our team will build a working demo for you—pay nothing if you don&apos;t proceed.
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close contact dialog">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="details-body">
          <div className="contact-quick-links">
            {c.email && (
              <a className="btn btn-ghost btn-sm" href={`mailto:${c.email}`}>
                Email: {c.email}
              </a>
            )}
            {c.phone && (
              <a className="btn btn-ghost btn-sm" href={`tel:${c.phone}`}>
                Call: {c.phone}
              </a>
            )}
            {c.whatsapp && (
              <a
                className="btn btn-ghost btn-sm"
                href={`https://wa.me/${c.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp Chat
              </a>
            )}
          </div>

          <div className="form-grid">
            <label className="form-field">
              <span>Your Name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
              />
            </label>
            <label className="form-field">
              <span>Company / Organization</span>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Apex Healthcare Group"
              />
            </label>
          </div>

          <div className="form-grid">
            <label className="form-field">
              <span>Your Email or Phone</span>
              <input
                type="text"
                required
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="e.g. rahul@company.com / +91 98..."
              />
            </label>
            <label className="form-field">
              <span>Application Type / Reference Demo</span>
              <input
                type="text"
                value={type}
                onChange={(e) => setType(e.target.value)}
                placeholder="e.g. Custom Hospital ERP (like MedVerse), CRM..."
              />
            </label>
          </div>

          <label className="form-field">
            <span>Business Requirements</span>
            <textarea
              rows="4"
              required
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe the roles, workflows, dashboards, or integrations you need..."
            />
          </label>

          <div
            className="details-footer"
            style={{ padding: '12px 0 0', borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap' }}
          >
            <button type="button" className="btn btn-ghost" onClick={handleCopy}>
              Copy Inquiry Text
            </button>
            {c.whatsapp && (
              <button type="button" className="btn btn-ghost" onClick={handleWhatsApp}>
                Send via WhatsApp
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? 'Sending...' : 'Send Requirements ↗'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
