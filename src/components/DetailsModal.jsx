export default function DetailsModal({ app, onClose, onLaunchPreview }) {
  if (!app) return null;

  return (
    <div className="modal-backdrop" id="detailsModal" role="dialog" aria-modal="true">
      <div className="details-dialog">
        <div className="details-header">
          <div>
            <span className="cat-badge">{app.category}</span>
            <h2>{app.name}</h2>
            <p>{app.subtitle}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close details">
            ✕
          </button>
        </div>

        <div className="details-body">
          <p className="app-desc" style={{ color: 'var(--text-secondary)' }}>
            {app.description}
          </p>
          <div>
            <div className="side-section-title">Available Role Workspaces ({(app.portals || []).length})</div>
            <div className="portals-preview">
              {(app.portals || []).map((p) => (
                <span key={p} className="portal-chip">
                  {p}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="side-section-title">Functional Module Suites</div>
            {(app.moduleGroups || []).map((g) => (
              <div key={g.name} className="mod-group">
                <div className="mod-group-title">
                  {g.name} ({(g.modules || []).length})
                </div>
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

        <div className="details-footer">
          <button type="button" className="btn btn-primary" onClick={() => onLaunchPreview(app.id)}>
            Launch Live Preview
          </button>
        </div>
      </div>
    </div>
  );
}
