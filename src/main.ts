import './style.css';
import { DbmlEditor } from './editor/dbml-editor';
import { DbmlParser } from './parser/dbml-parser';
import { ErdRenderer } from './renderer/erd-renderer';
import { FileStorage } from './storage/file-storage';
import { Toolbar, ViewMode } from './ui/toolbar';
import { SAMPLE_ECOMMERCE, SAMPLE_SOCIAL, SAMPLE_SAAS } from './samples';

class App {
  private editor!: DbmlEditor;
  private renderer!: ErdRenderer;
  private toolbar!: Toolbar;
  private isDarkTheme: boolean = true;
  private currentView: ViewMode = window.innerWidth <= 768 ? 'erd' : 'split';

  constructor() {
    this.initLayout();
    this.initEditorAndRenderer();
    this.initToolbar();
    this.initFloatingControls();
    this.initResizeListener();
    this.updateDiagram(SAMPLE_ECOMMERCE);
    this.applyViewMode(this.currentView);
  }

  private initLayout(): void {
    const app = document.getElementById('app')!;
    app.innerHTML = `
      <div id="app-container">
        <header id="toolbar-container" class="app-toolbar"></header>
        <main id="main-split" class="main-split view-${this.currentView}">
          <div class="editor-pane" id="editor-pane">
            <div class="pane-header">
              <span class="pane-title">DBML Code</span>
              <div class="editor-status-container">
                <span id="editor-status" class="editor-status">Ready</span>
                <button id="mobile-switch-to-erd" class="mobile-jump-btn" title="View Diagram">
                  <span>View ERD</span>
                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
              </div>
            </div>
            <div id="monaco-editor" class="monaco-container"></div>
            <div id="error-bar" class="error-bar hidden">
              <svg class="error-icon" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span id="error-message">Syntax Error</span>
            </div>
          </div>
          <div class="erd-pane" id="erd-container">
            <div class="pane-header erd-header">
              <span class="pane-title">ERD Diagram</span>
              <div class="erd-status-container">
                <span class="erd-status-hint">Pinch & drag to navigate</span>
                <button id="mobile-switch-to-editor" class="mobile-jump-btn" title="Edit DBML">
                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                  <span>Edit DBML</span>
                </button>
              </div>
            </div>
            
            <!-- Floating Navigation Controls for Handphone & Desktop -->
            <div class="erd-floating-controls" aria-label="Diagram controls">
              <button id="float-zoom-in" class="float-btn" title="Zoom In" aria-label="Zoom In">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
              <button id="float-zoom-out" class="float-btn" title="Zoom Out" aria-label="Zoom Out">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none"><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
              <button id="float-fit" class="float-btn float-btn-fit" title="Fit to Viewport" aria-label="Fit to Viewport">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
              </button>
            </div>
          </div>
        </main>
      </div>
    `;
  }

  private initEditorAndRenderer(): void {
    const editorContainer = document.getElementById('monaco-editor')!;
    const erdContainer = document.getElementById('erd-container')!;

    this.renderer = new ErdRenderer(erdContainer);
    this.editor = new DbmlEditor(editorContainer, SAMPLE_ECOMMERCE, (code) => {
      this.updateDiagram(code);
    });

    this.editor.addSaveAction(() => this.handleSave());
  }

  private initToolbar(): void {
    const toolbarContainer = document.getElementById('toolbar-container')!;
    this.toolbar = new Toolbar(
      toolbarContainer,
      {
        onNew: () => {
          this.editor.setValue('// New DBML Diagram\nTable users {\n  id int [pk]\n  name varchar\n}');
        },
        onOpen: async () => {
          const file = await FileStorage.openFile();
          if (file) {
            this.editor.setValue(file.content);
          }
        },
        onSave: () => this.handleSave(),
        onExport: () => {
          FileStorage.exportSvgAsImage(this.renderer.getSvgElement(), 'erd-diagram.png');
        },
        onZoomIn: () => {
          this.renderer.setZoom(this.renderer.getZoom() * 1.2);
        },
        onZoomOut: () => {
          this.renderer.setZoom(this.renderer.getZoom() * 0.8);
        },
        onFit: () => {
          this.renderer.resetZoomAndPan();
        },
        onToggleTheme: () => {
          this.isDarkTheme = !this.isDarkTheme;
          document.body.classList.toggle('light-theme', !this.isDarkTheme);
          this.editor.setTheme(this.isDarkTheme);
        },
        onLoadSample: (sampleName: string) => {
          if (sampleName === 'ecommerce') this.editor.setValue(SAMPLE_ECOMMERCE);
          if (sampleName === 'social') this.editor.setValue(SAMPLE_SOCIAL);
          if (sampleName === 'saas') this.editor.setValue(SAMPLE_SAAS);
        },
        onViewChange: (mode: ViewMode) => {
          this.applyViewMode(mode);
        }
      },
      this.currentView
    );
  }

  private initFloatingControls(): void {
    document.getElementById('float-zoom-in')?.addEventListener('click', () => {
      this.renderer.setZoom(this.renderer.getZoom() * 1.2);
    });
    document.getElementById('float-zoom-out')?.addEventListener('click', () => {
      this.renderer.setZoom(this.renderer.getZoom() * 0.8);
    });
    document.getElementById('float-fit')?.addEventListener('click', () => {
      this.renderer.resetZoomAndPan();
    });

    // Mobile quick jump buttons
    document.getElementById('mobile-switch-to-erd')?.addEventListener('click', () => {
      this.applyViewMode('erd');
      this.toolbar.setViewMode('erd');
    });
    document.getElementById('mobile-switch-to-editor')?.addEventListener('click', () => {
      this.applyViewMode('editor');
      this.toolbar.setViewMode('editor');
    });
  }

  private initResizeListener(): void {
    let resizeTimer: number;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth <= 768 && this.currentView === 'split') {
          // On mobile, collapse split to ERD or Editor
          this.applyViewMode('erd');
          this.toolbar.setViewMode('erd');
        }
        this.editor.layout();
      }, 100);
    });
  }

  private applyViewMode(mode: ViewMode): void {
    this.currentView = mode;
    const splitContainer = document.getElementById('main-split');
    if (splitContainer) {
      splitContainer.className = `main-split view-${mode}`;
    }

    if (mode === 'editor' || mode === 'split') {
      setTimeout(() => {
        this.editor.layout();
      }, 50);
    }

    if (mode === 'erd' || mode === 'split') {
      setTimeout(() => {
        this.renderer.resetZoomAndPan();
      }, 50);
    }
  }

  private updateDiagram(dbmlCode: string): void {
    const errorBar = document.getElementById('error-bar')!;
    const errorMessage = document.getElementById('error-message')!;
    const editorStatus = document.getElementById('editor-status');

    const parseResult = DbmlParser.parse(dbmlCode);

    if (parseResult.success && parseResult.schema) {
      errorBar.classList.add('hidden');
      this.editor.setErrorMarkers(undefined);
      this.renderer.setSchema(parseResult.schema);
      if (editorStatus) editorStatus.textContent = `${parseResult.schema.tables.length} tables`;
    } else if (parseResult.error) {
      errorBar.classList.remove('hidden');
      errorMessage.textContent = parseResult.error.message;
      this.editor.setErrorMarkers(parseResult.error);
      if (editorStatus) editorStatus.textContent = 'Syntax error';
    }
  }

  private handleSave(): void {
    const code = this.editor.getValue();
    FileStorage.saveToFile(code, 'schema.dbml', 'text/plain');
  }
}

// Initialize on DOM load
window.addEventListener('DOMContentLoaded', () => {
  new App();
});
