import { useEffect, useRef, useState } from 'react';

export default function DeviceStage({
  apps,
  activeAppId,
  onSelectApp,
  onOpenFullscreen,
  onToast
}) {
  const [layout, setLayout] = useState('both');
  const desktopScreenRef = useRef(null);
  const [scaleState, setScaleState] = useState({ scale: 1, iframeHeight: 800, boxHeight: 600 });

  const app = apps.find((a) => a.id === activeAppId) || apps[0];

  const updateDesktopScale = () => {
    const el = desktopScreenRef.current;
    if (!el) return;
    const containerW = el.clientWidth;
    if (!containerW) return;
    const targetW = 1280;
    const scale = Math.min(1, containerW / targetW);
    const iframeHeight = containerW < 600 ? 800 : Math.round(600 / scale);
    const boxHeight = Math.round(iframeHeight * scale);
    setScaleState({ scale, iframeHeight, boxHeight });
  };

  useEffect(() => {
    const frame = requestAnimationFrame(updateDesktopScale);
    window.addEventListener('resize', updateDesktopScale);
    let observer;
    if (typeof ResizeObserver !== 'undefined' && desktopScreenRef.current) {
      observer = new ResizeObserver(updateDesktopScale);
      observer.observe(desktopScreenRef.current);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateDesktopScale);
      if (observer) observer.disconnect();
    };
  }, [layout, activeAppId]);

  if (!app) return null;

  const email = app.credentials?.email || 'admin@admin.com';
  const pass = app.credentials?.password || '123456';

  const copyCreds = async () => {
    await navigator.clipboard.writeText(`${email} / ${pass}`);
    onToast('Demo credentials copied!');
  };

  return (
    <section className="device-stage-band" id="deviceStageSection">
      <div className="container">
        <div className="section-header-row" style={{ marginBottom: 24 }}>
          <div>
            <div className="eyebrow">02 — DESKTOP &amp; MOBILE LIVE PREVIEW</div>
            <h2 className="stage-heading">Responsive Across Desktop &amp; Mobile. Live Inside This Page.</h2>
          </div>
          <p className="stage-sub">
            Switch between Desktop and Mobile viewports and interact with the live portals directly inside this page.
          </p>
        </div>

        <div className="stage-toolbar">
          <div className="stage-tabs" id="stageAppTabs">
            {apps.map((a) => (
              <button
                key={a.id}
                type="button"
                className={`stage-tab ${a.id === app.id ? 'active' : ''}`}
                onClick={() => onSelectApp(a.id)}
              >
                {a.name}
              </button>
            ))}
          </div>

          <div className="stage-mode-group" role="group" aria-label="Device Layout">
            {[
              { id: 'both', label: 'Desktop + Mobile' },
              { id: 'desktop', label: 'Desktop' },
              { id: 'mobile', label: 'Mobile' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`stage-layout-btn ${layout === item.id ? 'active' : ''}`}
                onClick={() => setLayout(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            id="stageFullscreenBtn"
            onClick={() => onOpenFullscreen(app.id)}
          >
            Fullscreen Studio ↗
          </button>
        </div>

        <div className="stage-cred-bar" id="stageCredBar">
          <div>
            Active Demo: <strong>{app.name}</strong> · Sign in with <code>{email}</code> / <code>{pass}</code>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button type="button" className="copy-chip" onClick={copyCreds}>
              Copy Credentials
            </button>
            <a
              className="copy-chip"
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none' }}
            >
              Open in New Tab ↗
            </a>
          </div>
        </div>

        <div className={`devices-grid layout-${layout}`} id="devicesGrid">
          <div className="device-desktop" id="desktopDevice">
            <div className="device-chrome">
              <div className="chrome-dots">
                <span />
                <span />
                <span />
              </div>
              <div className="chrome-url" id="desktopUrlBar">
                {app.url}
              </div>
              <div className="chrome-tag">DESKTOP UI</div>
            </div>
            <div
              className="device-screen"
              id="desktopScreen"
              ref={desktopScreenRef}
              style={{ height: `${scaleState.boxHeight}px` }}
            >
              <div
                className="desktop-scale-wrap"
                id="desktopScaleWrap"
                style={{ transform: `scale(${scaleState.scale})` }}
              >
                <iframe
                  key={`desktop-${app.id}`}
                  src={app.url}
                  title={`${app.name} Desktop Live Preview`}
                  style={{ height: `${scaleState.iframeHeight}px` }}
                  sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"
                />
              </div>
            </div>
          </div>

          <div className="device-mobile" id="mobileDevice">
            <div className="mobile-notch">
              <span>9:41</span>
              <span className="notch-pill" />
              <span>MOBILE UI</span>
            </div>
            <div className="device-screen mobile-screen" id="mobileScreen">
              <iframe
                key={`mobile-${app.id}`}
                src={app.url}
                title={`${app.name} Mobile Live Preview`}
                sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
