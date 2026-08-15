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
}

export class Toolbar {
  constructor(container: HTMLElement, events: ToolbarEvents) {
    container.innerHTML = `
      <div class="toolbar-brand">
        <svg class="brand-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>
          <rect x="2" y="3" width="20" height="18" rx="2"/>
        </svg>
        <span class="brand-title">Offline DBML Editor & ERD</span>
      </div>

      <div class="toolbar-actions">
        <div class="btn-group">
          <button id="btn-new" class="btn" title="New Diagram">
            <svg class="btn-icon" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M12 5v14M5 12h14"/></svg>
            <span>New</span>
          </button>
          <button id="btn-open" class="btn" title="Open .dbml File">
            <svg class="btn-icon" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            <span>Open</span>
          </button>
          <button id="btn-save" class="btn" title="Save DBML File (Ctrl+S)">
            <svg class="btn-icon" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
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
            <svg class="btn-icon" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Export Image</span>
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
            <svg class="btn-icon" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
            <span>Fit Diagram</span>
          </button>
        </div>

        <div class="divider"></div>

        <button id="btn-theme" class="btn btn-icon-only" title="Toggle Light/Dark Theme">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        </button>
      </div>
    `;

    document.getElementById('btn-new')?.addEventListener('click', events.onNew);
    document.getElementById('btn-open')?.addEventListener('click', events.onOpen);
    document.getElementById('btn-save')?.addEventListener('click', events.onSave);
    document.getElementById('btn-export')?.addEventListener('click', events.onExport);
    document.getElementById('btn-zoom-in')?.addEventListener('click', events.onZoomIn);
    document.getElementById('btn-zoom-out')?.addEventListener('click', events.onZoomOut);
    document.getElementById('btn-fit')?.addEventListener('click', events.onFit);
    document.getElementById('btn-theme')?.addEventListener('click', events.onToggleTheme);

    const selectSample = document.getElementById('select-sample') as HTMLSelectElement;
    if (selectSample) {
      selectSample.addEventListener('change', (e: any) => {
        if (e.target.value) {
          events.onLoadSample(e.target.value);
          selectSample.selectedIndex = 0;
        }
      });
    }
  }
}
