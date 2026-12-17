'use strict';
const vscode = require('vscode');
const { getConfigValue } = require('./config');
const { loadPreset, NAMES } = require('./presets');
const { Explosions } = require('./effects/explosions');
const { ScreenShake } = require('./effects/screen-shake');
const { ComboPlugin } = require('./combo/combo-plugin');
const { importOldSettings } = require('./import-settings');

let extensionPath;
let session; 
let combo = 0;
let isTypestrokeActive = false;
let comboTimer;

function endCombo() {
    clearTimeout(comboTimer);
    if (session) {
        session.explosions.clear();
        session.shake.clear();
        session.meter.onTypestrokeStop(combo);
        session.meter.onComboStop(combo);
    }
    combo = 0;
    isTypestrokeActive = false;
}

function stop() {
    endCombo();
    session?.listener.dispose();
    session?.explosions.dispose();
    session?.shake.dispose();
    session?.meter.dispose();
    session = undefined;
}

function reload() {
    stop();
    const config = vscode.workspace.getConfiguration('typestroke');
    if (!config.get('enabled')) {
        return;
    }

    const preset = loadPreset(extensionPath, config.get('presets'));
    const get = key => getConfigValue(key, config, preset);
    const meter = new ComboPlugin();
    meter.onDidChangeConfiguration(config);

    session = {
        threshold: get('combo.threshold'),
        timeout: get('combo.timeout'),
        meter,
        explosions: new Explosions({
            enabled: get('explosions.enabled'),
            images: get('explosions.customExplosions'),
            maxExplosions: get('explosions.maxExplosions'),
            size: preset['explosions.size'] * Math.max(0.1, config.get('explosions.sizeMultiplier')),
            frequency: get('explosions.frequency'),
            offset: get('explosions.offset'),
            order: get('explosions.explosionOrder'),
            duration: get('explosions.duration'),
            backgroundMode: get('explosions.backgroundMode'),
            gifMode: get('explosions.gifMode'),
            customCss: get('explosions.customCss'),
        }),
        shake: new ScreenShake({ enabled: get('shake.enabled'), intensity: get('shake.intensity') }),
        listener: vscode.workspace.onDidChangeTextDocument(onType),
    };
}

function onType(event) {
    const editor = vscode.window.activeTextEditor;
    if (!editor || event.document !== editor.document || event.contentChanges.length === 0) {
        return;
    }
    combo++;
    clearTimeout(comboTimer);
    if (session.timeout > 0) {
        comboTimer = setTimeout(endCombo, session.timeout * 1000);
    }

    const active = combo >= session.threshold;
    if (active !== isTypestrokeActive) {
        isTypestrokeActive = active;
        if (active) {
            session.meter.onTypestrokeStart(combo);
        } else {
            session.meter.onTypestrokeStop(combo);
        }
    }

    session.meter.onDidChangeTextDocument({
        isTypestrokeActive,
        comboTimeout: session.timeout,
        currentCombo: combo,
        activeEditor: editor,
    }, event);

    if (isTypestrokeActive) {
        session.explosions.onType(editor, event.contentChanges[0].text.length === 0);
        session.shake.onType(editor);
    }
}

function setEnabled(value) {
    const config = vscode.workspace.getConfiguration('typestroke');
    const target = config.inspect('enabled')?.workspaceValue !== undefined
        ? vscode.ConfigurationTarget.Workspace
        : vscode.ConfigurationTarget.Global;
    return config.update('enabled', value, target);
}

async function activate(context) {
    extensionPath = context.extensionPath;
    const properties = context.extension.packageJSON.contributes.configuration
        .flatMap(section => Object.keys(section.properties))
        .map(key => key.replace('typestroke.', ''));
    try {
        await importOldSettings(context, properties, NAMES);
    } catch (error) {
        console.error('Typestroke: importing old settings failed', error);
    }
    context.subscriptions.push(
        vscode.commands.registerCommand('typestroke.enable', () => setEnabled(true)),
        vscode.commands.registerCommand('typestroke.disable', () => setEnabled(false)),
        vscode.workspace.onDidChangeConfiguration(event => {
            if (event.affectsConfiguration('typestroke')) {
                reload();
            }
        }),
        { dispose: stop },
    );
    reload();
}

module.exports = { activate, deactivate: stop };
