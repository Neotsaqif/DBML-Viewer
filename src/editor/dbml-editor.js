import * as monaco from 'monaco-editor';
// Configure Monaco Worker for 100% offline & Vite compatibility
self.MonacoEnvironment = {
    getWorker() {
        const code = `
      self.onmessage = function() {};
    `;
        return new Worker(URL.createObjectURL(new Blob([code], { type: 'application/javascript' })));
    }
};
// Register DBML Language definition for syntax highlighting
monaco.languages.register({ id: 'dbml' });
monaco.languages.setMonarchTokensProvider('dbml', {
    keywords: [
        'Table', 'table', 'Enum', 'enum', 'Ref', 'ref', 'Project', 'project',
        'TableGroup', 'tablegroup', 'as', 'indexes', 'Note', 'note'
    ],
    typeKeywords: [
        'int', 'integer', 'varchar', 'text', 'boolean', 'bool', 'timestamp',
        'datetime', 'date', 'bigint', 'smallint', 'decimal', 'float', 'double',
        'uuid', 'json', 'jsonb', 'blob'
    ],
    operators: ['>', '<', '-', '<>', ':'],
    tokenizer: {
        root: [
            [/\/\*/, 'comment', '@comment'],
            [/\/\/.*$/, 'comment'],
            [/'[^']*'/, 'string'],
            [/"[^"]*"/, 'string'],
            [/\[/, 'delimiter.bracket', '@attribute'],
            [/[a-zA-Z_]\w*/, {
                    cases: {
                        '@keywords': 'keyword',
                        '@typeKeywords': 'type',
                        '@default': 'identifier'
                    }
                }],
            [/[{}()]/, '@brackets'],
            [/\d+/, 'number'],
        ],
        comment: [
            [/[^\/*]+/, 'comment'],
            [/\*\//, 'comment', '@pop'],
            [/[\/*]/, 'comment']
        ],
        attribute: [
            [/\]/, 'delimiter.bracket', '@pop'],
            [/pk|primary key/i, 'keyword.pk'],
            [/unique/i, 'keyword.unique'],
            [/not null|null/i, 'keyword.null'],
            [/default:/i, 'keyword.default'],
            [/ref:/i, 'keyword.ref'],
            [/'[^']*'/, 'string'],
            [/"[^"]*"/, 'string'],
            [/[a-zA-Z_]\w*/, 'attribute.name'],
            [/[:,]/, 'delimiter']
        ]
    }
});
// Monaco Theme Definition
monaco.editor.defineTheme('dbml-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
        { token: 'keyword', foreground: 'C586C0', fontStyle: 'bold' },
        { token: 'keyword.pk', foreground: 'FFD700', fontStyle: 'bold' },
        { token: 'keyword.unique', foreground: '4EC9B0' },
        { token: 'type', foreground: '4EC9B0' },
        { token: 'string', foreground: 'CE9178' },
        { token: 'comment', foreground: '6A9955' },
        { token: 'number', foreground: 'B5CEA8' },
        { token: 'identifier', foreground: '9CDCFE' }
    ],
    colors: {
        'editor.background': '#12131C',
        'editor.lineHighlightBackground': '#1E1F2E',
        'editorLineNumber.foreground': '#565B78',
        'editorLineNumber.activeForeground': '#A9B1D6'
    }
});
monaco.editor.defineTheme('dbml-light', {
    base: 'vs',
    inherit: true,
    rules: [
        { token: 'keyword', foreground: 'AF00DB', fontStyle: 'bold' },
        { token: 'keyword.pk', foreground: 'D78B00', fontStyle: 'bold' },
        { token: 'type', foreground: '001080' },
        { token: 'string', foreground: 'A31515' },
        { token: 'comment', foreground: '008000' }
    ],
    colors: {
        'editor.background': '#FFFFFF',
        'editor.lineHighlightBackground': '#F5F5F7'
    }
});
export class DbmlEditor {
    editor;
    constructor(container, initialValue, onChange) {
        this.editor = monaco.editor.create(container, {
            value: initialValue,
            language: 'dbml',
            theme: 'dbml-dark',
            automaticLayout: true,
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            roundedSelection: true,
            renderLineHighlight: 'all',
            tabSize: 2,
            insertSpaces: true
        });
        this.editor.onDidChangeModelContent(() => {
            onChange(this.editor.getValue());
        });
    }
    getValue() {
        return this.editor.getValue();
    }
    setValue(val) {
        this.editor.setValue(val);
    }
    setTheme(isDark) {
        monaco.editor.setTheme(isDark ? 'dbml-dark' : 'dbml-light');
    }
    setErrorMarkers(error) {
        const model = this.editor.getModel();
        if (!model)
            return;
        if (!error || !error.location) {
            monaco.editor.setModelMarkers(model, 'dbml', []);
            return;
        }
        const { start, end } = error.location;
        monaco.editor.setModelMarkers(model, 'dbml', [
            {
                startLineNumber: start.line,
                startColumn: start.column,
                endLineNumber: end ? end.line : start.line,
                endColumn: end ? end.column : start.column + 10,
                message: error.message,
                severity: monaco.MarkerSeverity.Error
            }
        ]);
    }
    addSaveAction(onSave) {
        this.editor.addAction({
            id: 'save-dbml',
            label: 'Save DBML',
            keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS],
            run: () => onSave()
        });
    }
}
