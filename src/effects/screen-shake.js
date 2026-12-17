'use strict';
const vscode = require('vscode');


class ScreenShake {
    constructor(options) {
        this.options = options;
        const create = css => vscode.window.createTextEditorDecorationType({ textDecoration: `none; ${css}` });
        this.left = create('margin-left: 0px;');
        this.right = create(`margin-left: ${options.intensity}px;`);
        this.up = create('line-height:inherit');
        this.down = create(`line-height:${options.intensity / 2 + 1};`);
    }

    onType(editor) {
        if (!this.options.enabled) {
            return;
        }
        this.clear();
        this.editor = editor;

        const lines = [];
        for (const visible of editor.visibleRanges) {
            const last = Math.min(visible.end.line, editor.document.lineCount - 1);
            for (let i = visible.start.line; i <= last; i++) {
                const start = editor.document.lineAt(i).firstNonWhitespaceCharacterIndex;
                lines.push(new vscode.Range(i, start, i, start + 1));
            }
        }
        const everything = [new vscode.Range(0, 0, editor.document.lineCount, 0)];

        editor.setDecorations(Math.random() > 0.5 ? this.right : this.left, lines);
        editor.setDecorations(Math.random() > 0.5 ? this.down : this.up, everything);

        this.timer = setTimeout(() => this.clear(), 1000);
    }

    clear() {
        clearTimeout(this.timer);
        if (!this.editor) {
            return;
        }
        for (const decoration of [this.left, this.right, this.up, this.down]) {
            try {
                this.editor.setDecorations(decoration, []);
            } catch {
            }
        }
        this.editor = undefined;
    }

    dispose() {
        this.clear();
        [this.left, this.right, this.up, this.down].forEach(decoration => decoration.dispose());
    }
}

module.exports = { ScreenShake };
