const STORAGE_KEY = 'nexusverse_catalog_override_v1';
const THEME_KEY = 'nexusverse_theme_v1';

let defaultCatalog = null;
let catalog = null;
let activeCategory = 'All';
let searchQuery = '';
let activePreviewAppId = null;
let activeDetailsAppId = null;

let activeSpotlightAppId = null;
let stageLayout = 'both';

// DOM Elements
const els = {
  brandMark: document.getElementById('brandMark'),
  brandName: document.getElementById('brandName'),
  heroHeadline: document.getElementById('heroHeadline'),
  heroSubheadline: document.getElementById('heroSubheadline'),
  heroMetrics: document.getElementById('heroMetrics'),
  heroLaunchBtn: document.getElementById('heroLaunchBtn'),
  heroConnectBtn: document.getElementById('heroConnectBtn'),
  spotlightCard: document.getElementById('spotlightCard'),
  stageAppTabs: document.getElementById('stageAppTabs'),
  stageCredBar: document.getElementById('stageCredBar'),
  stageFullscreenBtn: document.getElementById('stageFullscreenBtn'),
  devicesGrid: document.getElementById('devicesGrid'),
  desktopUrlBar: document.getElementById('desktopUrlBar'),
  desktopScreen: document.getElementById('desktopScreen'),
  mobileScreen: document.getElementById('mobileScreen'),
  businessOfferSection: document.getElementById('businessOfferSection'),
  ctaBannerActions: document.getElementById('ctaBannerActions'),
  openContactHeaderBtn: document.getElementById('openContactHeaderBtn'),
  ctaConnectBtn: document.getElementById('ctaConnectBtn'),
  contactModal: document.getElementById('contactModal'),
  closeContactBtn: document.getElementById('closeContactBtn'),
  contactQuickLinks: document.getElementById('contactQuickLinks'),
  contactForm: document.getElementById('contactForm'),
  copyReqBtn: document.getElementById('copyReqBtn'),
  categoryPills: document.getElementById('categoryPills'),
  searchInput: document.getElementById('searchInput'),
  appsGrid: document.getElementById('appsGrid'),
  warmupStatus: document.getElementById('warmupStatus'),
  themeToggle: document.getElementById('themeToggle'),

  // Preview Modal
  previewModal: document.getElementById('previewModal'),
  previewAppTabs: document.getElementById('previewAppTabs'),
  previewTitle: document.getElementById('previewTitle'),
  previewSubtitle: document.getElementById('previewSubtitle'),
  previewSidebarContent: document.getElementById('previewSidebarContent'),
  demoEmailText: document.getElementById('demoEmailText'),
  demoPassText: document.getElementById('demoPassText'),
  copyEmailBtn: document.getElementById('copyEmailBtn'),
  copyPassBtn: document.getElementById('copyPassBtn'),
  reloadFrameBtn: document.getElementById('reloadFrameBtn'),
  openExternalBtn: document.getElementById('openExternalBtn'),
  closePreviewBtn: document.getElementById('closePreviewBtn'),
  frameWrapper: document.getElementById('frameWrapper'),
  frameLoader: document.getElementById('frameLoader'),
  liveIframe: document.getElementById('liveIframe'),

  // Details Modal
  detailsModal: document.getElementById('detailsModal'),
  detailsCategory: document.getElementById('detailsCategory'),
  detailsTitle: document.getElementById('detailsTitle'),
  detailsSubtitle: document.getElementById('detailsSubtitle'),
  detailsBody: document.getElementById('detailsBody'),
  detailsLaunchBtn: document.getElementById('detailsLaunchBtn'),
  closeDetailsBtn: document.getElementById('closeDetailsBtn'),

  // Manage Modal
  manageCatalogBtn: document.getElementById('manageCatalogBtn'),
  manageModal: document.getElementById('manageModal'),
  closeManageBtn: document.getElementById('closeManageBtn'),
  jsonEditor: document.getElementById('jsonEditor'),
  jsonError: document.getElementById('jsonError'),
  resetCatalogBtn: document.getElementById('resetCatalogBtn'),
  downloadJsonBtn: document.getElementById('downloadJsonBtn'),
  applyJsonBtn: document.getElementById('applyJsonBtn'),

  toast: document.getElementById('toast')
};

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add('hidden'), 2400);
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  els.themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
  });
}

async function loadCatalog() {
  const res = await fetch('data/apps.json', { cache: 'no-store' });
  defaultCatalog = await res.json();

  const override = localStorage.getItem(STORAGE_KEY);
  if (override) {
    try {
      catalog = JSON.parse(override);
    } catch {
      catalog = structuredClone(defaultCatalog);
    }
  } else {
    catalog = structuredClone(defaultCatalog);
  }
  renderAll();
  warmUpDemos();
}

function renderAll() {
  const apps = catalog.applications || [];
  if (!activeSpotlightAppId && apps.length) {
    activeSpotlightAppId = apps[0].id;
  }
  renderBrandAndHero();
  renderSpotlight();
  renderDeviceStage();
  renderCategories();
  renderAppsGrid();
  renderBusinessOffer();
  renderCtaBanner();
}

function renderBrandAndHero() {
  const b = catalog.brand || {};
  const name = b.name || 'H';
  els.brandName.textContent = name;
  els.brandMark.textContent = name.charAt(0).toUpperCase();
  els.heroHeadline.textContent = b.headline || '';
  els.heroSubheadline.textContent = b.subheadline || '';

  const apps = catalog.applications || [];
  const totalPortals = apps.reduce((sum, a) => sum + (a.portals?.length || 0), 0);
  const totalGroups = apps.reduce((sum, a) => sum + (a.moduleGroups?.length || 0), 0);
  const totalModules = apps.reduce(
    (sum, a) => sum + (a.moduleGroups || []).reduce((s, g) => s + (g.modules?.length || 0), 0),
    0
  );

  const metrics = [
    { val: apps.length, label: 'Applications' },
    { val: totalPortals, label: 'Role Portals' },
    { val: totalGroups, label: 'Module Suites' },
    { val: `${totalModules}+`, label: 'Modules' }
  ];

  els.heroMetrics.innerHTML = metrics
    .map(
      (m) => `
      <div class="metric-box">
        <div class="metric-val">${m.val}</div>
        <div class="metric-label">${m.label}</div>
      </div>`
    )
    .join('');
}

function renderSpotlight() {
  const apps = catalog.applications || [];
  if (!apps.length || !els.spotlightCard) return;

  els.spotlightCard.innerHTML = apps
    .map((app, idx) => {
      const isFeatured = app.id === activeSpotlightAppId || (!activeSpotlightAppId && idx === 0);
      const modCount = (app.moduleGroups || []).reduce((s, g) => s + (g.modules?.length || 0), 0);
      return `
        <div class="deck-card ${isFeatured ? 'featured' : ''}" data-deck="${escapeHtml(app.id)}" role="button" tabindex="0">
          <div>
            <div class="deck-cat">${escapeHtml(app.category)}</div>
            <div class="deck-title">${escapeHtml(app.name)}</div>
            <div class="deck-sub">${escapeHtml(app.subtitle)}</div>
          </div>
          <div class="deck-meta">
            <span class="deck-arrow">↗</span>
            <div class="deck-count">${(app.portals || []).length} Portals · ${modCount}+ Mod</div>
          </div>
        </div>`;
    })
    .join('');

  els.spotlightCard.querySelectorAll('[data-deck]').forEach((card) => {
    card.addEventListener('click', () => {
      activeSpotlightAppId = card.dataset.deck;
      renderSpotlight();
      openPreview(activeSpotlightAppId);
    });
  });
}

function renderDeviceStage() {
  const apps = catalog.applications || [];
  const app = apps.find((a) => a.id === activeSpotlightAppId) || apps[0];
  if (!app || !els.stageAppTabs) return;

  els.stageAppTabs.innerHTML = apps
    .map(
      (a) => `
      <button type="button" class="stage-tab ${a.id === app.id ? 'active' : ''}" data-stage-app="${escapeHtml(a.id)}">
        ${escapeHtml(a.name)}
      </button>`
    )
    .join('');

  els.stageAppTabs.querySelectorAll('[data-stage-app]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSpotlightAppId = btn.dataset.stageApp;
      renderSpotlight();
      renderDeviceStage();
    });
  });

  const email = app.credentials?.email || 'admin@admin.com';
  const pass = app.credentials?.password || '123456';
  els.stageCredBar.innerHTML = `
    <div>
      Active Demo: <strong>${escapeHtml(app.name)}</strong> · Sign in with
      <code>${escapeHtml(email)}</code> / <code>${escapeHtml(pass)}</code>
    </div>
    <div style="display:flex; gap:8px; align-items:center;">
      <button type="button" class="copy-chip" id="stageCopyCredsBtn">Copy Credentials</button>
      <a class="copy-chip" href="${escapeHtml(app.url)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Open in New Tab ↗</a>
    </div>
  `;

  const copyBtn = document.getElementById('stageCopyCredsBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      await navigator.clipboard.writeText(`${email} / ${pass}`);
      showToast('Demo credentials copied!');
    });
  }

  els.desktopUrlBar.textContent = app.url;

  els.desktopScreen.innerHTML = `<div class="desktop-scale-wrap" id="desktopScaleWrap"><iframe src="${escapeHtml(app.url)}" title="${escapeHtml(app.name)} Desktop Live Preview" sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"></iframe></div>`;
  els.mobileScreen.innerHTML = `<iframe src="${escapeHtml(app.url)}" title="${escapeHtml(app.name)} Mobile Live Preview" sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"></iframe>`;
  updateDesktopScale();
}

function updateDesktopScale() {
  const wrap = document.getElementById('desktopScaleWrap');
  if (!wrap || !els.desktopScreen) return;
  const containerW = els.desktopScreen.clientWidth;
  if (!containerW) return;

  const targetW = 1280;
  const scale = Math.min(1, containerW / targetW);
  const targetH = containerW < 600 ? 800 : Math.round(600 / scale);

  wrap.style.transform = `scale(${scale})`;
  const iframe = wrap.querySelector('iframe');
  if (iframe) iframe.style.height = `${targetH}px`;
  els.desktopScreen.style.height = `${Math.round(targetH * scale)}px`;
}

function renderBusinessOffer() {
  const offer = catalog.businessOffer;
  const container = els.businessOfferSection?.querySelector('.container');
  if (!offer || !container) return;

  container.innerHTML = `
    <div class="offer-split">
      <div class="offer-left">
        <div class="eyebrow">03 — ${escapeHtml(offer.badge || '0 COST CUSTOM DEMO GUARANTEE')}</div>
        <h2>${escapeHtml(offer.title || '')}</h2>
        <p>${escapeHtml(offer.subtitle || '')}</p>
        <button type="button" class="btn btn-primary btn-lg" id="offerConnectBtn">
          ${escapeHtml(offer.contact?.ctaLabel || 'Connect for Business Requirements')} ↗
        </button>
      </div>
      <div class="offer-steps-list">
        ${(offer.steps || [])
          .map(
            (s) => `
            <div class="offer-step-row">
              <div class="step-num">${escapeHtml(s.step)}</div>
              <div>
                <h3>${escapeHtml(s.title)}</h3>
                <p>${escapeHtml(s.desc)}</p>
              </div>
            </div>`
          )
          .join('')}
      </div>
    </div>
  `;

  const offerBtn = document.getElementById('offerConnectBtn');
  if (offerBtn) offerBtn.addEventListener('click', openContactModal);
}

function openContactModal() {
  const c = catalog.businessOffer?.contact || {};
  if (els.contactQuickLinks) {
    const links = [];
    if (c.email) {
      links.push(`<a class="btn btn-ghost btn-sm" href="mailto:${escapeHtml(c.email)}">Email: ${escapeHtml(c.email)}</a>`);
    }
    if (c.phone) {
      links.push(`<a class="btn btn-ghost btn-sm" href="tel:${escapeHtml(c.phone)}">Call: ${escapeHtml(c.phone)}</a>`);
    }
    if (c.whatsapp) {
      links.push(`<a class="btn btn-ghost btn-sm" href="https://wa.me/${escapeHtml(c.whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp Chat</a>`);
    }
    els.contactQuickLinks.innerHTML = links.join('');
  }
  els.contactModal.classList.remove('hidden');
}

function buildRequirementText() {
  const name = document.getElementById('reqName')?.value.trim() || '';
  const company = document.getElementById('reqCompany')?.value.trim() || '';
  const type = document.getElementById('reqType')?.value.trim() || '';
  const details = document.getElementById('reqDetails')?.value.trim() || '';
  return `Name: ${name}\nCompany: ${company}\nApplication Type: ${type}\nRequirements:\n${details}`;
}

function renderCtaBanner() {
  if (!els.ctaBannerActions) return;
  els.ctaBannerActions.innerHTML = (catalog.applications || [])
    .map(
      (app) => `
      <button type="button" class="btn btn-primary btn-sm" data-cta-preview="${escapeHtml(app.id)}">
        Demo ${escapeHtml(app.name)}
      </button>`
    )
    .join('');

  els.ctaBannerActions.querySelectorAll('[data-cta-preview]').forEach((btn) => {
    btn.addEventListener('click', () => openPreview(btn.dataset.ctaPreview));
  });
}

function renderCategories() {
  const cats = ['All', ...new Set((catalog.applications || []).map((a) => a.category))];
  els.categoryPills.innerHTML = cats
    .map(
      (c) => `
      <button type="button" class="pill-btn ${c === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(c)}">
        ${escapeHtml(c)}
      </button>`
    )
    .join('');

  els.categoryPills.querySelectorAll('.pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderCategories();
      renderAppsGrid();
    });
  });
}

function matchesSearch(app, q) {
  if (!q) return true;
  const hay = [
    app.name,
    app.subtitle,
    app.category,
    app.description,
    ...(app.portals || []),
    ...(app.highlights || []),
    ...(app.moduleGroups || []).flatMap((g) => [g.name, ...(g.modules || [])])
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(q.toLowerCase());
}

function renderAppsGrid() {
  const apps = (catalog.applications || []).filter(
    (a) => (activeCategory === 'All' || a.category === activeCategory) && matchesSearch(a, searchQuery)
  );

  if (!apps.length) {
    els.appsGrid.innerHTML = `<div class="glass app-card" style="grid-column: 1 / -1; text-align:center;">No applications match your filter.</div>`;
    return;
  }

  els.appsGrid.innerHTML = apps
    .map((app) => {
      const topPortals = (app.portals || []).slice(0, 4);
      const extraPortals = Math.max(0, (app.portals || []).length - 4);
      const modCount = (app.moduleGroups || []).reduce((s, g) => s + (g.modules?.length || 0), 0);
      return `
        <article class="app-card glass" style="--card-accent:${app.accent || 'var(--accent)'}">
          <div class="app-card-top">
            <div>
              <span class="cat-badge">
                ${escapeHtml(app.category)}
              </span>
              <h2 class="app-title">${escapeHtml(app.name)}</h2>
              <div class="app-subtitle">${escapeHtml(app.subtitle)}</div>
            </div>
            <span class="portal-count-badge">${escapeHtml(app.badge || `${(app.portals || []).length} Portals`)}</span>
          </div>

          <p class="app-desc">${escapeHtml(app.description)}</p>

          <div class="app-stats-strip">
            <div class="app-stat"><strong>${(app.portals || []).length}</strong><span>Role Portals</span></div>
            <div class="app-stat"><strong>${(app.moduleGroups || []).length}</strong><span>Suites</span></div>
            <div class="app-stat"><strong>${modCount}+</strong><span>Modules</span></div>
          </div>

          <ul class="highlights-list">
            ${(app.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
          </ul>

          <div class="portals-preview">
            ${topPortals.map((p) => `<span class="portal-chip">${escapeHtml(p)}</span>`).join('')}
            ${extraPortals > 0 ? `<span class="portal-chip">+${extraPortals} more portals</span>` : ''}
          </div>

          <div class="app-card-actions">
            <button type="button" class="btn btn-ghost" data-details="${escapeHtml(app.id)}">Explore Modules</button>
            <button type="button" class="btn btn-primary" data-preview="${escapeHtml(app.id)}">Live Preview →</button>
          </div>
        </article>`;
    })
    .join('');

  els.appsGrid.querySelectorAll('[data-preview]').forEach((btn) => {
    btn.addEventListener('click', () => openPreview(btn.dataset.preview));
  });
  els.appsGrid.querySelectorAll('[data-details]').forEach((btn) => {
    btn.addEventListener('click', () => openDetails(btn.dataset.details));
  });
}

async function warmUpDemos() {
  const apps = catalog.applications || [];
  let ready = 0;
  const dot = els.warmupStatus.querySelector('.status-dot');
  const text = els.warmupStatus.querySelector('.warmup-text');

  dot.classList.add('warming');
  text.textContent = `Waking ${apps.length} live demos...`;

  await Promise.allSettled(
    apps.map(async (app) => {
      try {
        await fetch(app.url, { mode: 'no-cors', cache: 'no-store' });
        ready += 1;
      } catch {
        // Ignore network errors for individual endpoints
      }
    })
  );

  dot.classList.remove('warming');
  text.textContent = `${ready}/${apps.length} Demos Reachable`;
}

// Live Preview Studio
function openPreview(appId) {
  activePreviewAppId = appId;
  els.previewModal.classList.remove('hidden');
  renderPreviewTabs();
  loadPreviewApp(appId);
}

function closePreview() {
  els.previewModal.classList.add('hidden');
  els.liveIframe.src = 'about:blank';
}

function renderPreviewTabs() {
  els.previewAppTabs.innerHTML = (catalog.applications || [])
    .map(
      (a) => `
      <button type="button" class="app-tab ${a.id === activePreviewAppId ? 'active' : ''}" data-tab="${escapeHtml(a.id)}">
        ${escapeHtml(a.name)}
      </button>`
    )
    .join('');

  els.previewAppTabs.querySelectorAll('.app-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePreviewAppId = btn.dataset.tab;
      renderPreviewTabs();
      loadPreviewApp(activePreviewAppId);
    });
  });
}

function loadPreviewApp(appId) {
  const app = (catalog.applications || []).find((a) => a.id === appId);
  if (!app) return;

  els.previewTitle.textContent = app.name;
  els.previewSubtitle.textContent = app.subtitle;
  els.demoEmailText.textContent = app.credentials?.email || 'admin@admin.com';
  els.demoPassText.textContent = app.credentials?.password || '123456';
  els.openExternalBtn.href = app.url;

  els.previewSidebarContent.innerHTML = `
    <div>
      <div class="side-section-title">Role Portals (${(app.portals || []).length})</div>
      <div class="side-portal-list">
        ${(app.portals || []).map((p) => `<div class="side-portal-item">${escapeHtml(p)}</div>`).join('')}
      </div>
    </div>
    <div>
      <div class="side-section-title">Module Suites (${(app.moduleGroups || []).length})</div>
      ${(app.moduleGroups || [])
        .map(
          (g) => `
          <div class="mod-group">
            <div class="mod-group-title">${escapeHtml(g.name)}</div>
            <div class="mod-tags">
              ${(g.modules || []).map((m) => `<span class="mod-tag">${escapeHtml(m)}</span>`).join('')}
            </div>
          </div>`
        )
        .join('')}
    </div>
  `;

  els.frameLoader.classList.remove('hidden');
  els.liveIframe.src = app.url;
  clearTimeout(loadPreviewApp._fallback);
  loadPreviewApp._fallback = setTimeout(() => {
    els.frameLoader.classList.add('hidden');
  }, 8000);
}

// Details Modal
function openDetails(appId) {
  const app = (catalog.applications || []).find((a) => a.id === appId);
  if (!app) return;
  activeDetailsAppId = appId;

  els.detailsCategory.textContent = app.category;
  els.detailsTitle.textContent = app.name;
  els.detailsSubtitle.textContent = app.subtitle;

  els.detailsBody.innerHTML = `
    <p class="app-desc">${escapeHtml(app.description)}</p>
    <div>
      <div class="side-section-title">Available Role Workspaces (${(app.portals || []).length})</div>
      <div class="portals-preview">
        ${(app.portals || []).map((p) => `<span class="portal-chip">${escapeHtml(p)}</span>`).join('')}
      </div>
    </div>
    <div>
      <div class="side-section-title">Functional Module Suites</div>
      ${(app.moduleGroups || [])
        .map(
          (g) => `
          <div class="mod-group">
            <div class="mod-group-title">${escapeHtml(g.name)} (${(g.modules || []).length})</div>
            <div class="mod-tags">
              ${(g.modules || []).map((m) => `<span class="mod-tag">${escapeHtml(m)}</span>`).join('')}
            </div>
          </div>`
        )
        .join('')}
    </div>
  `;

  els.detailsModal.classList.remove('hidden');
}

// Manage Catalog Modal
function openManageModal() {
  els.jsonEditor.value = JSON.stringify(catalog, null, 2);
  els.jsonError.classList.add('hidden');
  els.manageModal.classList.remove('hidden');
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Event Listeners
if (els.heroLaunchBtn) {
  els.heroLaunchBtn.addEventListener('click', () => {
    const firstId = activeSpotlightAppId || catalog?.applications?.[0]?.id;
    if (firstId) openPreview(firstId);
  });
}

if (els.stageFullscreenBtn) {
  els.stageFullscreenBtn.addEventListener('click', () => {
    const firstId = activeSpotlightAppId || catalog?.applications?.[0]?.id;
    if (firstId) openPreview(firstId);
  });
}

document.querySelectorAll('[data-stage-layout]').forEach((btn) => {
  btn.addEventListener('click', () => {
    stageLayout = btn.dataset.stageLayout;
    document.querySelectorAll('[data-stage-layout]').forEach((b) => {
      b.classList.toggle('active', b.dataset.stageLayout === stageLayout);
    });
    els.devicesGrid.className = `devices-grid layout-${stageLayout}`;
    requestAnimationFrame(updateDesktopScale);
  });
});

window.addEventListener('resize', updateDesktopScale);
if (typeof ResizeObserver !== 'undefined' && els.desktopScreen) {
  new ResizeObserver(updateDesktopScale).observe(els.desktopScreen);
}

[els.openContactHeaderBtn, els.heroConnectBtn, els.ctaConnectBtn].forEach((btn) => {
  if (btn) btn.addEventListener('click', openContactModal);
});

if (els.closeContactBtn) {
  els.closeContactBtn.addEventListener('click', () => els.contactModal.classList.add('hidden'));
}

if (els.copyReqBtn) {
  els.copyReqBtn.addEventListener('click', async () => {
    await navigator.clipboard.writeText(buildRequirementText());
    showToast('Requirement details copied!');
  });
}

if (els.contactForm) {
  els.contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = catalog.businessOffer?.contact?.email || 'contact@yourcompany.com';
    const subject = encodeURIComponent('Custom Application Demo Request');
    const body = encodeURIComponent(buildRequirementText());
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    showToast('Opening email client...');
  });
}

els.searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.trim();
  renderAppsGrid();
});

els.liveIframe.addEventListener('load', () => {
  els.frameLoader.classList.add('hidden');
});

els.closePreviewBtn.addEventListener('click', closePreview);
els.reloadFrameBtn.addEventListener('click', () => {
  if (activePreviewAppId) loadPreviewApp(activePreviewAppId);
});

document.querySelectorAll('.vp-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.vp-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    els.frameWrapper.className = `frame-wrapper vp-${btn.dataset.vp}`;
  });
});

els.copyEmailBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(els.demoEmailText.textContent);
  showToast('Demo email copied!');
});

els.copyPassBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(els.demoPassText.textContent);
  showToast('Demo password copied!');
});

els.closeDetailsBtn.addEventListener('click', () => els.detailsModal.classList.add('hidden'));
els.detailsLaunchBtn.addEventListener('click', () => {
  els.detailsModal.classList.add('hidden');
  if (activeDetailsAppId) openPreview(activeDetailsAppId);
});

els.manageCatalogBtn.addEventListener('click', openManageModal);
els.closeManageBtn.addEventListener('click', () => els.manageModal.classList.add('hidden'));

els.applyJsonBtn.addEventListener('click', () => {
  try {
    const parsed = JSON.parse(els.jsonEditor.value);
    if (!Array.isArray(parsed.applications)) {
      throw new Error('"applications" must be an array.');
    }
    catalog = parsed;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(catalog));
    els.jsonError.classList.add('hidden');
    els.manageModal.classList.add('hidden');
    renderAll();
    showToast('Catalog updated live!');
  } catch (err) {
    els.jsonError.textContent = `Invalid JSON: ${err.message}`;
    els.jsonError.classList.remove('hidden');
  }
});

els.resetCatalogBtn.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  catalog = structuredClone(defaultCatalog);
  els.jsonEditor.value = JSON.stringify(catalog, null, 2);
  els.jsonError.classList.add('hidden');
  renderAll();
  showToast('Reset to default data/apps.json');
});

els.downloadJsonBtn.addEventListener('click', () => {
  const blob = new Blob([els.jsonEditor.value], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'apps.json';
  a.click();
  URL.revokeObjectURL(a.href);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closePreview();
    els.detailsModal.classList.add('hidden');
    els.manageModal.classList.add('hidden');
    if (els.contactModal) els.contactModal.classList.add('hidden');
  }
});

initTheme();
loadCatalog();
