import { useEffect, useState } from 'react';

export default function ManageModal({ open, catalog, onApply, onReset, onClose }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && catalog) {
      setText(JSON.stringify(catalog, null, 2));
      setError('');
    }
  }, [open, catalog]);

  if (!open) return null;

  const handleApply = () => {
    try {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed.applications)) {
        throw new Error('"applications" must be an array.');
      }
      setError('');
      onApply(parsed);
    } catch (err) {
      setError(`Invalid JSON: ${err.message}`);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([text], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'apps.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="modal-backdrop" id="manageModal" role="dialog" aria-modal="true">
      <div className="details-dialog manage-dialog">
        <div className="details-header">
          <div>
            <span className="cat-badge">Dynamic Data Config</span>
            <h2>Manage Showcase Applications</h2>
            <p>
              Edit <code>public/data/apps.json</code> directly or test changes live in your browser, then download the
              updated JSON.
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close manager">
            ✕
          </button>
        </div>
        <div className="manage-body">
          <textarea id="jsonEditor" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} />
          {error && <div className="manage-error">{error}</div>}
        </div>
        <div className="details-footer manage-footer">
          <button type="button" className="btn btn-ghost" onClick={onReset}>
            Reset to Default
          </button>
          <div className="manage-actions-right">
            <button type="button" className="btn btn-ghost" onClick={handleDownload}>
              Download apps.json
            </button>
            <button type="button" className="btn btn-primary" onClick={handleApply}>
              Apply Changes Live
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
