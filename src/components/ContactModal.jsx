import { useState } from 'react';

export default function ContactModal({ open, contact, onClose, onToast }) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [type, setType] = useState('');
  const [details, setDetails] = useState('');

  if (!open) return null;

  const c = contact || {};
  const buildText = () =>
    `Name: ${name.trim()}\nCompany: ${company.trim()}\nApplication Type: ${type.trim()}\nRequirements:\n${details.trim()}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(buildText());
    onToast('Requirement details copied!');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const email = c.email || 'contact@yourcompany.com';
    const subject = encodeURIComponent('Custom Application Demo Request');
    const body = encodeURIComponent(buildText());
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    onToast('Opening email client...');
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

          <label className="form-field">
            <span>Application Type / Reference Demo</span>
            <input
              type="text"
              value={type}
              onChange={(e) => setType(e.target.value)}
              placeholder="e.g. Custom Hospital ERP (like MedVerse), Logistics, CRM..."
            />
          </label>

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

          <div className="details-footer" style={{ padding: '12px 0 0', borderTop: '1px solid var(--border-subtle)' }}>
            <button type="button" className="btn btn-ghost" onClick={handleCopy}>
              Copy Inquiry Text
            </button>
            <button type="submit" className="btn btn-primary">
              Send via Email
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
