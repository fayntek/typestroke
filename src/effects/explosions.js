'use strict';
const vscode = require('vscode');

const toCss = settings => Object.entries(settings)
    .filter(([, value]) => typeof value === 'string' || typeof value === 'number')
    .map(([key, value]) => `${key}: ${value};`)
    .join(' ');

class Explosions {
    constructor(options) {
        this.options = options;
        this.active = new Map();
        this.keystrokes = -1;
        this.index = -1;
    }

    onType(editor, isDelete) {
        const { enabled, frequency, maxExplosions, duration } = this.options;
        if (!enabled) {
            return;
        }

        clearTimeout(this.counterTimer);
        this.counterTimer = setTimeout(() => { this.keystrokes = -1; }, 1000);
        if (++this.keystrokes % Math.max(1, frequency) !== 0) {
            return;
        }

        const image = this.pick();
        if (!image) {
            return;
        }

        while (this.active.size > 0 && this.active.size >= maxExplosions) {
            this.remove(this.active.keys().next().value);
        }

        const cursor = editor.selection.active;
        const end = Math.max(0, cursor.character + (isDelete ? -2 : 1));
        const range = new vscode.Range(cursor, cursor.with(cursor.line, end));
        const decoration = this.createDecoration(image);
        const timer = duration > 0 ? setTimeout(() => this.remove(decoration), duration) : undefined;
        this.active.set(decoration, timer);
        editor.setDecorations(decoration, [range]);
    }

    pick() {
        const { images, order } = this.options;
        if (!images || images.length === 0) {
            return undefined;
        }
        if (typeof order === 'number') {
            this.index = Math.min(images.length - 1, Math.floor(Math.abs(order)));
        } else if (order === 'sequential') {
            this.index = (this.index + 1) % images.length;
        } else {
            this.index = Math.floor(Math.random() * images.length);
        }
        return images[this.index];
    }

    createDecoration(image) {
        const { size, offset, backgroundMode, gifMode, customCss } = this.options;

        let url = image;
        if (gifMode === 'restart') {
            url = image.startsWith('https')
                ? `${image}?timestamp=${Date.now()}`
                : image.replace('base64,', `timestamp=${Date.now()};base64,`);
        }

        const background = backgroundMode === 'mask'
            ? {
                'background-color': 'currentColor',
                '-webkit-mask-repeat': 'no-repeat',
                '-webkit-mask-size': 'contain',
                '-webkit-mask-image': `url("${url}")`,
                filter: 'saturate(150%)',
            }
            : {
                'background-repeat': 'no-repeat',
                'background-size': 'contain',
                'background-image': `url("${url}")`,
            };

        const base = {
            position: 'absolute',
            'margin-left': `-${Math.max(0, Math.floor((size - 1) / 2))}ch`,
            top: `-${size * offset}rem`,
            width: `${size}ch`,
            height: `${size}rem`,
            display: 'inline-block',
            'z-index': 1,
            'pointer-events': 'none',
        };

        return vscode.window.createTextEditorDecorationType({
            before: {
                contentText: '',
                textDecoration: `none; ${toCss(base)} ${toCss(background)} ${toCss(customCss || {})}`,
            },
            textDecoration: 'none; position: relative;',
            rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed,
        });
    }

    remove(decoration) {
        clearTimeout(this.active.get(decoration));
        this.active.delete(decoration);
        decoration.dispose();
    }

    clear() {
        [...this.active.keys()].forEach(decoration => this.remove(decoration));
    }

    dispose() {
        clearTimeout(this.counterTimer);
        this.clear();
    }
}

module.exports = { Explosions };
