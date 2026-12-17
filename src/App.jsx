import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DeviceStage from './components/DeviceStage.jsx';
import PreviewStudioModal from './components/PreviewStudioModal.jsx';
import DetailsModal from './components/DetailsModal.jsx';
import ManageModal from './components/ManageModal.jsx';
import ContactModal from './components/ContactModal.jsx';

const STORAGE_KEY = 'nexusverse_catalog_override_v1';
const THEME_KEY = 'nexusverse_theme_v1';

export default function App() {
  const [defaultCatalog, setDefaultCatalog] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSpotlightAppId, setActiveSpotlightAppId] = useState(null);
  const [previewAppId, setPreviewAppId] = useState(null);
  const [detailsAppId, setDetailsAppId] = useState(null);
  const [manageOpen, setManageOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [warmup, setWarmup] = useState({ warming: true, text: 'Checking demos...' });
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 2400);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch('/data/apps.json', { cache: 'no-store' });
      const data = await res.json();
      if (cancelled) return;
      setDefaultCatalog(data);

      let initial = data;
      const override = localStorage.getItem(STORAGE_KEY);
      if (override) {
        try {
          initial = JSON.parse(override);
        } catch {
          initial = data;
        }
      }
      setCatalog(initial);
      if (initial.applications?.length) {
        setActiveSpotlightAppId(initial.applications[0].id);
      }

      const apps = initial.applications || [];
      setWarmup({ warming: true, text: `Waking ${apps.length} live demos...` });
      let ready = 0;
      await Promise.allSettled(
        apps.map(async (app) => {
          try {
            await fetch(app.url, { mode: 'no-cors', cache: 'no-store' });
            ready += 1;
          } catch {
            // Ignore unreachable endpoint errors
          }
        })
      );
      if (!cancelled) {
        setWarmup({ warming: false, text: `${ready}/${apps.length} Demos Reachable` });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setPreviewAppId(null);
        setDetailsAppId(null);
        setManageOpen(false);
        setContactOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const apps = catalog?.applications || [];
  const brand = catalog?.brand || {};
  const offer = catalog?.businessOffer;
  const contactConfig = useMemo(() => {
    const base = offer?.contact || {};
    return {
      ...base,
      email: import.meta.env.VITE_CONTACT_EMAIL || base.email,
      phone: import.meta.env.VITE_CONTACT_PHONE || base.phone,
      whatsapp: import.meta.env.VITE_CONTACT_WHATSAPP || base.whatsapp
    };
  }, [offer]);

  const categories = useMemo(
    () => ['All', ...new Set(apps.map((a) => a.category))],
    [apps]
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return apps.filter((a) => {
      if (activeCategory !== 'All' && a.category !== activeCategory) return false;
      if (!q) return true;
      const hay = [
        a.name,
        a.subtitle,
        a.category,
        a.description,
        ...(a.portals || []),
        ...(a.highlights || []),
        ...(a.moduleGroups || []).flatMap((g) => [g.name, ...(g.modules || [])])
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [apps, activeCategory, searchQuery]);

  const metrics = useMemo(() => {
    const totalPortals = apps.reduce((sum, a) => sum + (a.portals?.length || 0), 0);
    const totalGroups = apps.reduce((sum, a) => sum + (a.moduleGroups?.length || 0), 0);
    const totalModules = apps.reduce(
      (sum, a) => sum + (a.moduleGroups || []).reduce((s, g) => s + (g.modules?.length || 0), 0),
      0
    );
    return [
      { val: apps.length, label: 'Applications' },
      { val: totalPortals, label: 'Role Portals' },
      { val: totalGroups, label: 'Module Suites' },
      { val: `${totalModules}+`, label: 'Modules' }
    ];
  }, [apps]);

  const brandName = brand.name || 'Nirvex';
  const brandTagline = brand.tagline || 'From Vision to Creation';
  const detailsApp = apps.find((a) => a.id === detailsAppId) || null;

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand-group">
            <div className="brand-stack">
              <img src="/logo.png" alt={brandName} className="brand-logo" />
              {brandTagline && <div className="brand-tagline">{brandTagline}</div>}
            </div>
          </div>

          <nav className="topbar-nav">
            <a href="#catalogSection" className="nav-link">
              Selected Work
            </a>
            <a href="#businessOfferSection" className="nav-link">
              How It Works
            </a>
          </nav>

          <div className="topbar-actions">
            <div
              className="warmup-pill"
              title="Pings demo servers in the background so they wake up before you open Live Preview"
            >
              <span className={`status-dot ${warmup.warming ? 'warming' : ''}`} />
              <span className="warmup-text">{warmup.text}</span>
            </div>

            <button
              className="btn btn-primary btn-sm"
              id="openContactHeaderBtn"
              type="button"
              onClick={() => setContactOpen(true)}
            >
              <span>Let&apos;s Connect ↗</span>
            </button>

            <button
              className="btn btn-ghost btn-sm"
              id="manageCatalogBtn"
              type="button"
              onClick={() => setManageOpen(true)}
            >
              <span>Manage Apps</span>
            </button>

            <button
              className="icon-btn"
              id="themeToggle"
              type="button"
              aria-label="Toggle dark mode"
              title="Toggle Light/Dark Mode"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            >
              <svg className="sun-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
              <svg className="moon-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero-band">
          <div className="container hero-grid">
            <div className="hero-left">
              <div className="eyebrow">01 — CUSTOM ENTERPRISE STUDIO</div>
              <h1 className="hero-title" id="heroHeadline">
                {brand.headline || 'Custom Enterprise Applications. Built Around Your Business.'}
              </h1>
              <p className="hero-subtitle" id="heroSubheadline">
                {brand.subheadline}
              </p>

              <div className="hero-cta-row">
                <a href="#catalogSection" className="btn btn-outline btn-lg">
                  Explore Demos
                </a>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  id="heroConnectBtn"
                  onClick={() => setContactOpen(true)}
                >
                  Connect for Custom Build ↗
                </button>
              </div>

              <div className="hero-metrics" id="heroMetrics">
                {metrics.map((m) => (
                  <div key={m.label} className="metric-box">
                    <div className="metric-val">{m.val}</div>
                    <div className="metric-label">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="hero-right">
              <div className="stacked-deck" id="spotlightCard">
                {apps.map((app, idx) => {
                  const isFeatured =
                    app.id === activeSpotlightAppId || (!activeSpotlightAppId && idx === 0);
                  const modCount = (app.moduleGroups || []).reduce(
                    (s, g) => s + (g.modules?.length || 0),
                    0
                  );
                  return (
                    <div
                      key={app.id}
                      className={`deck-card ${isFeatured ? 'featured' : ''}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setActiveSpotlightAppId(app.id);
                        setPreviewAppId(app.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          setActiveSpotlightAppId(app.id);
                          setPreviewAppId(app.id);
                        }
                      }}
                    >
                      <div>
                        <div className="deck-cat">{app.category}</div>
                        <div className="deck-title">{app.name}</div>
                        <div className="deck-sub">{app.subtitle}</div>
                      </div>
                      <div className="deck-meta">
                        <span className="deck-arrow">↗</span>
                        <div className="deck-count">
                          {(app.portals || []).length} Portals · {modCount}+ Mod
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <DeviceStage
          apps={apps}
          activeAppId={activeSpotlightAppId}
          onSelectApp={setActiveSpotlightAppId}
          onOpenFullscreen={(id) => setPreviewAppId(id)}
          onToast={showToast}
        />

        <section className="dark-band" id="catalogSection">
          <div className="container">
            <div className="section-header-row">
              <div>
                <div className="eyebrow eyebrow-light">03 — SELECTED WORK &amp; LIVE DEMOS</div>
                <h2 className="section-title-light">Interactive Reference Platforms</h2>
              </div>
              <p className="section-desc-light">
                Every portal below can be tested live right inside this page. Use them as a reference—we tailor any
                vertical, workflow, and role matrix to your exact requirements.
              </p>
            </div>

            <div className="controls-bar">
              <div className="category-pills" id="categoryPills">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`pill-btn ${c === activeCategory ? 'active' : ''}`}
                    onClick={() => setActiveCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="search-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  type="search"
                  id="searchInput"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search apps, portals, or modules (e.g. EMR, NAAC, PTW)..."
                />
              </div>
            </div>

            <div className="apps-grid" id="appsGrid">
              {!filteredApps.length ? (
                <div className="app-card" style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
                  No applications match your filter.
                </div>
              ) : (
                filteredApps.map((app) => {
                  const topPortals = (app.portals || []).slice(0, 4);
                  const extraPortals = Math.max(0, (app.portals || []).length - 4);
                  const modCount = (app.moduleGroups || []).reduce(
                    (s, g) => s + (g.modules?.length || 0),
                    0
                  );
                  return (
                    <article key={app.id} className="app-card">
                      <div className="app-card-top">
                        <div>
                          <span className="cat-badge">{app.category}</span>
                          <h2 className="app-title">{app.name}</h2>
                          <div className="app-subtitle">{app.subtitle}</div>
                        </div>
                        <span className="portal-count-badge">
                          {app.badge || `${(app.portals || []).length} Portals`}
                        </span>
                      </div>

                      <p className="app-desc">{app.description}</p>

                      <div className="app-stats-strip">
                        <div className="app-stat">
                          <strong>{(app.portals || []).length}</strong>
                          <span>Role Portals</span>
                        </div>
                        <div className="app-stat">
                          <strong>{(app.moduleGroups || []).length}</strong>
                          <span>Suites</span>
                        </div>
                        <div className="app-stat">
                          <strong>{modCount}+</strong>
                          <span>Modules</span>
                        </div>
                      </div>

                      <ul className="highlights-list">
                        {(app.highlights || []).map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>

                      <div className="portals-preview">
                        {topPortals.map((p) => (
                          <span key={p} className="portal-chip">
                            {p}
                          </span>
                        ))}
                        {extraPortals > 0 && (
                          <span className="portal-chip">+{extraPortals} more portals</span>
                        )}
                      </div>

                      <div className="app-card-actions">
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => setDetailsAppId(app.id)}
                        >
                          Explore Modules
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => setPreviewAppId(app.id)}
                        >
                          Live Preview →
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {offer && (
          <section className="light-band" id="businessOfferSection">
            <div className="container">
              <div className="offer-split">
                <div className="offer-left">
                  <div className="eyebrow">04 — {offer.badge || '0 COST CUSTOM DEMO GUARANTEE'}</div>
                  <h2>{offer.title}</h2>
                  <p>{offer.subtitle}</p>
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    onClick={() => setContactOpen(true)}
                  >
                    {offer.contact?.ctaLabel || 'Connect for Business Requirements'} ↗
                  </button>
                </div>
                <div className="offer-steps-list">
                  {(offer.steps || []).map((s) => (
                    <div key={s.step} className="offer-step-row">
                      <div className="step-num">{s.step}</div>
                      <div>
                        <h3>{s.title}</h3>
                        <p>{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="cta-band">
          <div className="container cta-band-inner">
            <div>
              <div className="eyebrow eyebrow-light">05 — START YOUR PROJECT</div>
              <h2>Have a Requirement? Get a Working Demo at $0 Cost First.</h2>
              <p>
                Tell us what you need—our team builds a custom demo for you to review. Close the deal only if you love it.
              </p>
            </div>
            <div className="cta-banner-actions">
              <button
                type="button"
                className="btn btn-light btn-lg"
                id="ctaConnectBtn"
                onClick={() => setContactOpen(true)}
              >
                Connect for Business Requirements ↗
              </button>
              <button
                type="button"
                className="btn btn-outline-light btn-lg"
                id="heroLaunchBtn"
                onClick={() => {
                  const id = activeSpotlightAppId || apps[0]?.id;
                  if (id) setPreviewAppId(id);
                }}
              >
                Launch Live Preview
              </button>
            </div>
          </div>
        </section>
      </main>

      <PreviewStudioModal
        apps={apps}
        appId={previewAppId}
        onSelectApp={setPreviewAppId}
        onClose={() => setPreviewAppId(null)}
        onToast={showToast}
      />

      <DetailsModal
        app={detailsApp}
        onClose={() => setDetailsAppId(null)}
        onLaunchPreview={(id) => {
          setDetailsAppId(null);
          setPreviewAppId(id);
        }}
      />

      <ManageModal
        open={manageOpen}
        catalog={catalog}
        onApply={(parsed) => {
          setCatalog(parsed);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          setManageOpen(false);
          showToast('Catalog updated live!');
        }}
        onReset={() => {
          localStorage.removeItem(STORAGE_KEY);
          if (defaultCatalog) setCatalog(defaultCatalog);
          showToast('Reset to default public/data/apps.json');
        }}
        onClose={() => setManageOpen(false)}
      />

      <ContactModal
        open={contactOpen}
        contact={contactConfig}
        onClose={() => setContactOpen(false)}
        onToast={showToast}
      />

      {toastMsg && <div className="toast">{toastMsg}</div>}
    </>
  );
}
