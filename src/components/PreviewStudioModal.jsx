import { useEffect, useState } from 'react';

export default function PreviewStudioModal({ apps, appId, onSelectApp, onClose, onToast }) {
  const [viewport, setViewport] = useState('desktop');
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const app = apps.find((a) => a.id === appId) || apps[0];

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 8000);
    return () => clearTimeout(timer);
  }, [appId, reloadKey]);

  if (!appId || !app) return null;

  const email = app.credentials?.email || 'admin@admin.com';
  const pass = app.credentials?.password || '123456';

  const copyText = async (val, label) => {
    await navigator.clipboard.writeText(val);
    onToast(label);
  };

  return (
    <div className="modal-backdrop" id="previewModal" role="dialog" aria-modal="true" aria-labelledby="previewTitle">
      <div className="preview-studio">
        <div className="preview-header">
          <div className="preview-left">
            <div className="preview-app-tabs">
              {apps.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`app-tab ${a.id === app.id ? 'active' : ''}`}
                  onClick={() => onSelectApp(a.id)}
                >
                  {a.name}
                </button>
              ))}
            </div>
          </div>

          <div className="preview-center">
            <div className="viewport-switcher" role="group" aria-label="Viewport size">
              {['desktop', 'tablet', 'mobile'].map((vp) => (
                <button
                  key={vp}
                  type="button"
                  className={`vp-btn ${viewport === vp ? 'active' : ''}`}
                  onClick={() => setViewport(vp)}
                >
                  {vp.charAt(0).toUpperCase() + vp.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="preview-right">
            <div className="cred-pill">
              <span className="cred-label">Demo:</span>
              <button
                type="button"
                className="copy-chip"
                onClick={() => copyText(email, 'Demo email copied!')}
                title="Copy demo email"
              >
                <span>{email}</span>
              </button>
              <button
                type="button"
                className="copy-chip"
                onClick={() => copyText(pass, 'Demo password copied!')}
                title="Copy demo password"
              >
                <span>{pass}</span>
              </button>
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setReloadKey((k) => k + 1)}
              title="Reload Live Preview"
            >
              ↻
            </button>
            <a className="btn btn-primary btn-sm" href={app.url} target="_blank" rel="noopener noreferrer">
              Open in New Tab ↗
            </a>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close Live Preview">
              ✕
            </button>
          </div>
        </div>

        <div className="preview-body">
          <aside className="preview-sidebar">
            <div className="sidebar-head">
              <h3 id="previewTitle">{app.name}</h3>
              <p>{app.subtitle}</p>
            </div>
            <div className="sidebar-scroll">
              <div>
                <div className="side-section-title">Role Portals ({(app.portals || []).length})</div>
                <div className="side-portal-list">
                  {(app.portals || []).map((p) => (
                    <div key={p} className="side-portal-item">
                      {p}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="side-section-title">Module Suites ({(app.moduleGroups || []).length})</div>
                {(app.moduleGroups || []).map((g) => (
                  <div key={g.name} className="mod-group">
                    <div className="mod-group-title">{g.name}</div>
                    <div className="mod-tags">
                      {(g.modules || []).map((m) => (
                        <span key={m} className="mod-tag">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          <div className="preview-stage">
            <div className="embed-notice">
              <span>
                Tip: Render free-tier apps may take ~30s on first wake-up. If cross-origin framing or cookies block
                sign-in inside the embed, use <strong>Open in New Tab</strong>.
              </span>
            </div>
            <div className={`frame-wrapper vp-${viewport}`}>
              {loading && (
                <div className="frame-loader">
                  <div className="spinner" />
                  <p>Loading live application...</p>
                </div>
              )}
              <iframe
                key={`${app.id}-${reloadKey}`}
                src={app.url}
                title={`${app.name} Live Preview`}
                onLoad={() => setLoading(false)}
                sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
