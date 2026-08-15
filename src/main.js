import './style.css';
import { DbmlEditor } from './editor/dbml-editor';
import { DbmlParser } from './parser/dbml-parser';
import { ErdRenderer } from './renderer/erd-renderer';
import { FileStorage } from './storage/file-storage';
import { Toolbar } from './ui/toolbar';
import { SAMPLE_ECOMMERCE, SAMPLE_SOCIAL, SAMPLE_SAAS } from './samples';
class App {
    editor;
    renderer;
    isDarkTheme = true;
    constructor() {
        this.initLayout();
        this.initEditorAndRenderer();
        this.initToolbar();
        this.updateDiagram(SAMPLE_ECOMMERCE);
    }
    initLayout() {
        const app = document.getElementById('app');
        app.innerHTML = `
      <div id="app-container">
        <header id="toolbar-container" class="app-toolbar"></header>
        <main class="main-split">
          <div class="editor-pane">
            <div class="pane-header">
              <span>DBML Editor</span>
              <span id="editor-status" style="font-weight: normal; text-transform: none;">Auto-parsing</span>
            </div>
            <div id="monaco-editor" class="monaco-container"></div>
            <div id="error-bar" class="error-bar hidden">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span id="error-message">Syntax Error</span>
            </div>
          </div>
          <div class="erd-pane" id="erd-container">
            <div class="pane-header" style="position: absolute; top: 0; left: 0; right: 0; z-index: 5; background: rgba(18, 19, 28, 0.7); backdrop-filter: blur(4px);">
              <span>Interactive ERD Viewer</span>
              <span style="font-weight: normal; text-transform: none; color: var(--color-text-muted);">Pan & Zoom enabled</span>
            </div>
          </div>
        </main>
      </div>
    `;
    }
    initEditorAndRenderer() {
        const editorContainer = document.getElementById('monaco-editor');
        const erdContainer = document.getElementById('erd-container');
        this.renderer = new ErdRenderer(erdContainer);
        this.editor = new DbmlEditor(editorContainer, SAMPLE_ECOMMERCE, (code) => {
            this.updateDiagram(code);
        });
        this.editor.addSaveAction(() => this.handleSave());
    }
    initToolbar() {
        const toolbarContainer = document.getElementById('toolbar-container');
        new Toolbar(toolbarContainer, {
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
            onLoadSample: (sampleName) => {
                if (sampleName === 'ecommerce')
                    this.editor.setValue(SAMPLE_ECOMMERCE);
                if (sampleName === 'social')
                    this.editor.setValue(SAMPLE_SOCIAL);
                if (sampleName === 'saas')
                    this.editor.setValue(SAMPLE_SAAS);
            }
        });
    }
    updateDiagram(dbmlCode) {
        const errorBar = document.getElementById('error-bar');
        const errorMessage = document.getElementById('error-message');
        const parseResult = DbmlParser.parse(dbmlCode);
        if (parseResult.success && parseResult.schema) {
            errorBar.classList.add('hidden');
            this.editor.setErrorMarkers(undefined);
            this.renderer.setSchema(parseResult.schema);
        }
        else if (parseResult.error) {
            errorBar.classList.remove('hidden');
            errorMessage.textContent = parseResult.error.message;
            this.editor.setErrorMarkers(parseResult.error);
        }
    }
    handleSave() {
        const code = this.editor.getValue();
        FileStorage.saveToFile(code, 'schema.dbml', 'text/plain');
    }
}
// Initialize on DOM load
window.addEventListener('DOMContentLoaded', () => {
    new App();
});
