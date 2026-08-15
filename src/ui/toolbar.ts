export type ViewMode = 'split' | 'editor' | 'erd';

export interface ToolbarEvents {
  onNew: () => void;
  onOpen: () => void;
  onSave: () => void;
  onExport: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  onToggleTheme: () => void;
  onLoadSample: (sampleName: string) => void;
  onViewChange: (mode: ViewMode) => void;
}

export class Toolbar {
  private activeView: ViewMode;
  private events: ToolbarEvents;
  private isMobileMenuOpen: boolean = false;

  constructor(container: HTMLElement, events: ToolbarEvents, initialView: ViewMode = 'split') {
    this.events = events;
    this.activeView = initialView;
    this.render(container);
  }

  public setViewMode(mode: ViewMode): void {
    this.activeView = mode;
    document.querySelectorAll('.view-btn').forEach((btn) => {
      const btnView = btn.getAttribute('data-view');
      btn.classList.toggle('active', btnView === mode);
    });
  }

  private render(container: HTMLElement): void {
    container.innerHTML = `
      <div class="toolbar-left">
        <div class="toolbar-brand">
          <svg class="brand-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>
            <rect x="2" y="3" width="20" height="18" rx="2"/>
          </svg>
          <span class="brand-title">DBML ERD</span>
          <span class="brand-badge">Viewer</span>
        </div>

        <!-- View Switcher (Segmented Control for Mobile & Desktop) -->
        <div class="view-switcher" role="tablist" aria-label="View selection">
          <button id="view-editor-btn" class="view-btn ${this.activeView === 'editor' ? 'active' : ''}" data-view="editor" role="tab" title="Code Editor">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="2" fill="none"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
            <span>Editor</span>
          </button>
          <button id="view-erd-btn" class="view-btn ${this.activeView === 'erd' ? 'active' : ''}" data-view="erd" role="tab" title="ERD Diagram">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="2" fill="none"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            <span>Diagram</span>
          </button>
          <button id="view-split-btn" class="view-btn view-btn-split ${this.activeView === 'split' ? 'active' : ''}" data-view="split" role="tab" title="Side-by-Side Split">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="2" fill="none"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/></svg>
            <span>Split</span>
          </button>
        </div>
      </div>

      <!-- Desktop Action Buttons -->
      <div class="toolbar-actions desktop-actions">
        <div class="btn-group">
          <button id="btn-new" class="btn" title="New Diagram">
            <svg class="btn-icon" viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="2" fill="none"><path d="M12 5v14M5 12h14"/></svg>
            <span>New</span>
          </button>
          <button id="btn-open" class="btn" title="Open .dbml File">
            <svg class="btn-icon" viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="2" fill="none"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            <span>Open</span>
          </button>
          <button id="btn-save" class="btn" title="Save DBML File (Ctrl+S)">
            <svg class="btn-icon" viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="2" fill="none"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            <span>Save</span>
          </button>
        </div>

        <div class="divider"></div>

        <div class="btn-group">
          <select id="select-sample" class="select-input" title="Load Sample Schema">
            <option value="" disabled selected>Samples...</option>
            <option value="ecommerce">E-Commerce Schema</option>
            <option value="social">Social Network Schema</option>
            <option value="saas">SaaS Subscription Schema</option>
          </select>
        </div>

        <div class="divider"></div>

        <div class="btn-group">
          <button id="btn-export" class="btn btn-primary" title="Export ERD as PNG Image">
            <svg class="btn-icon" viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="2" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Export PNG</span>
          </button>
        </div>

        <div class="divider"></div>

        <div class="btn-group">
          <button id="btn-zoom-in" class="btn btn-icon-only" title="Zoom In">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
          </button>
          <button id="btn-zoom-out" class="btn btn-icon-only" title="Zoom Out">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
          </button>
          <button id="btn-fit" class="btn" title="Fit Diagram to Viewport">
            <svg class="btn-icon" viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="2" fill="none"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
            <span>Fit</span>
          </button>
        </div>

        <div class="divider"></div>

        <button id="btn-theme" class="btn btn-icon-only" title="Toggle Light/Dark Theme">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        </button>
      </div>

      <!-- Mobile Quick Actions & Menu Toggle (Handphone View) -->
      <div class="toolbar-actions mobile-actions">
        <button id="mobile-btn-export" class="btn btn-primary btn-icon-only" title="Export Diagram">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </button>

        <button id="mobile-btn-menu" class="btn btn-icon-only" title="Menu & Actions" aria-label="Open menu">
          <svg id="menu-icon-bars" viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
      </div>

      <!-- Mobile Actions Drawer / Sheet -->
      <div id="mobile-drawer-backdrop" class="mobile-drawer-backdrop hidden"></div>
      <div id="mobile-drawer" class="mobile-drawer hidden">
        <div class="mobile-drawer-header">
          <div class="drawer-title">Actions & Tools</div>
          <button id="mobile-drawer-close" class="btn btn-icon-only drawer-close" aria-label="Close menu">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="mobile-drawer-content">
          <div class="drawer-section-title">File Operations</div>
          <div class="mobile-grid-actions">
            <button id="drawer-btn-new" class="drawer-action-btn">
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none"><path d="M12 5v14M5 12h14"/></svg>
              <span>New</span>
            </button>
            <button id="drawer-btn-open" class="drawer-action-btn">
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
              <span>Open .dbml</span>
            </button>
            <button id="drawer-btn-save" class="drawer-action-btn">
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              <span>Save .dbml</span>
            </button>
            <button id="drawer-btn-export" class="drawer-action-btn drawer-btn-accent">
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>Export PNG</span>
            </button>
          </div>

          <div class="drawer-section-title">Sample Templates</div>
          <div class="drawer-samples-list">
            <button class="drawer-sample-item" data-sample="ecommerce">
              <span class="sample-name">🛒 E-Commerce</span>
              <span class="sample-desc">Users, Orders, Items, Products</span>
            </button>
            <button class="drawer-sample-item" data-sample="social">
              <span class="sample-name">👥 Social Network</span>
              <span class="sample-desc">Users, Posts, Comments, Follows</span>
            </button>
            <button class="drawer-sample-item" data-sample="saas">
              <span class="sample-name">🏢 SaaS Platform</span>
              <span class="sample-desc">Orgs, Subscriptions, Members</span>
            </button>
          </div>

          <div class="drawer-section-title">Preferences & View</div>
          <div class="mobile-grid-actions">
            <button id="drawer-btn-theme" class="drawer-action-btn">
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              <span>Toggle Theme</span>
            </button>
            <button id="drawer-btn-fit" class="drawer-action-btn">
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
              <span>Fit Diagram</span>
            </button>
          </div>
        </div>
      </div>
    `;

    this.attachEvents();
  }

  private attachEvents(): void {
    // View Switcher clicks
    document.querySelectorAll('.view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-view') as ViewMode;
        if (mode) {
          this.setViewMode(mode);
          this.events.onViewChange(mode);
        }
      });
    });

    // Desktop Actions
    document.getElementById('btn-new')?.addEventListener('click', this.events.onNew);
    document.getElementById('btn-open')?.addEventListener('click', this.events.onOpen);
    document.getElementById('btn-save')?.addEventListener('click', this.events.onSave);
    document.getElementById('btn-export')?.addEventListener('click', this.events.onExport);
    document.getElementById('btn-zoom-in')?.addEventListener('click', this.events.onZoomIn);
    document.getElementById('btn-zoom-out')?.addEventListener('click', this.events.onZoomOut);
    document.getElementById('btn-fit')?.addEventListener('click', this.events.onFit);
    document.getElementById('btn-theme')?.addEventListener('click', this.events.onToggleTheme);

    const selectSample = document.getElementById('select-sample') as HTMLSelectElement;
    if (selectSample) {
      selectSample.addEventListener('change', (e: any) => {
        if (e.target.value) {
          this.events.onLoadSample(e.target.value);
          selectSample.selectedIndex = 0;
        }
      });
    }

    // Mobile Actions
    document.getElementById('mobile-btn-export')?.addEventListener('click', this.events.onExport);

    // Mobile Drawer Handlers
    const menuBtn = document.getElementById('mobile-btn-menu');
    const closeBtn = document.getElementById('mobile-drawer-close');
    const backdrop = document.getElementById('mobile-drawer-backdrop');

    menuBtn?.addEventListener('click', () => this.toggleMobileMenu(true));
    closeBtn?.addEventListener('click', () => this.toggleMobileMenu(false));
    backdrop?.addEventListener('click', () => this.toggleMobileMenu(false));

    document.getElementById('drawer-btn-new')?.addEventListener('click', () => {
      this.toggleMobileMenu(false);
      this.events.onNew();
    });
    document.getElementById('drawer-btn-open')?.addEventListener('click', () => {
      this.toggleMobileMenu(false);
      this.events.onOpen();
    });
    document.getElementById('drawer-btn-save')?.addEventListener('click', () => {
      this.toggleMobileMenu(false);
      this.events.onSave();
    });
    document.getElementById('drawer-btn-export')?.addEventListener('click', () => {
      this.toggleMobileMenu(false);
      this.events.onExport();
    });
    document.getElementById('drawer-btn-theme')?.addEventListener('click', () => {
      this.events.onToggleTheme();
    });
    document.getElementById('drawer-btn-fit')?.addEventListener('click', () => {
      this.toggleMobileMenu(false);
      this.events.onFit();
    });

    // Drawer Sample items
    document.querySelectorAll('.drawer-sample-item').forEach((item) => {
      item.addEventListener('click', () => {
        const sample = item.getAttribute('data-sample');
        if (sample) {
          this.toggleMobileMenu(false);
          this.events.onLoadSample(sample);
        }
      });
    });
  }

  private toggleMobileMenu(open: boolean): void {
    this.isMobileMenuOpen = open;
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-drawer-backdrop');

    if (open) {
      backdrop?.classList.remove('hidden');
      drawer?.classList.remove('hidden');
      requestAnimationFrame(() => {
        backdrop?.classList.add('open');
        drawer?.classList.add('open');
      });
    } else {
      backdrop?.classList.remove('open');
      drawer?.classList.remove('open');
      setTimeout(() => {
        backdrop?.classList.add('hidden');
        drawer?.classList.add('hidden');
      }, 250);
    }
  }
}
