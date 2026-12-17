'use strict';
const vscode = require('vscode');

const OLD_SECTIONS = ['powermodeReborn', 'powermode'];
const OLD_EXTENSIONS = ['BhavyaJustChilll.power-mode-reborn', 'bhavyajustchill.vscode-power-mode-reborn', 'hoovercj.vscode-power-mode'];
const DONE = 'oldSettingsImported';

const RENAMED = {
    comboThreshold: 'combo.threshold',
    comboTimeout: 'combo.timeout',
    enableShake: 'shake.enabled',
    shakeIntensity: 'shake.intensity',
    explosionFrequency: 'explosions.frequency',
    explosionOffset: 'explosions.offset',
    customExplosions: 'explosions.customExplosions',
    backgroundMode: 'explosions.backgroundMode',
    gifMode: 'explosions.gifMode',
    explosionOrder: 'explosions.explosionOrder',
    explosionDuration: 'explosions.duration',
    customCss: 'explosions.customCss',
};
const STATUS_BAR = {
    enableStatusBarComboCounter: 'combo.counterEnabled',
    enableStatusBarComboTimer: 'combo.timerEnabled',
};

const isSet = value => value !== undefined && value !== null;

async function importScope(keys, presets, resource, valueKey, target) {
    const config = vscode.workspace.getConfiguration('typestroke', resource);
    const found = new Map();
    const add = (key, value) => {
        if (!found.has(key)) {
            found.set(key, value);
        }
    };
    for (const section of OLD_SECTIONS) {
        const old = vscode.workspace.getConfiguration(section, resource);
        const valueOf = key => old.inspect(key)?.[valueKey];
        keys.forEach(key => isSet(valueOf(key)) && add(key, valueOf(key)));
        Object.entries(RENAMED).forEach(([from, to]) => isSet(valueOf(from)) && add(to, valueOf(from)));
        Object.entries(STATUS_BAR).forEach(([from, to]) => {
            if (isSet(valueOf(from))) {
                add('combo.location', 'statusbar');
                add(to, valueOf(from) ? 'show' : 'hide');
            }
        });
    }

    let count = 0;
    for (const [key, value] of found) {
        const removedPreset = key === 'presets' && !presets.includes(value);
        if (removedPreset || isSet(config.inspect(key)?.[valueKey])) {
            continue;
        }
        try {
            await config.update(key, value, target);
            count++;
        } catch (error) {
            console.error(`Typestroke: could not import "${key}"`, error);
        }
    }
    return count;
}

async function importOldSettings(context, keys, presets) {
    let count = 0;
    if (!context.globalState.get(DONE)) {
        count += await importScope(keys, presets, undefined, 'globalValue', vscode.ConfigurationTarget.Global);
        await context.globalState.update(DONE, true);
    }
    const folders = vscode.workspace.workspaceFolders || [];
    if (folders.length > 0 && !context.workspaceState.get(DONE)) {
        count += await importScope(keys, presets, undefined, 'workspaceValue', vscode.ConfigurationTarget.Workspace);
        if (vscode.workspace.workspaceFile) {
            for (const folder of folders) {
                count += await importScope(keys, presets, folder.uri, 'workspaceFolderValue', vscode.ConfigurationTarget.WorkspaceFolder);
            }
        }
        await context.workspaceState.update(DONE, true);
    }
    const oldInstalled = OLD_EXTENSIONS.some(id => vscode.extensions.getExtension(id));
    if (count > 0) {
        const hint = oldInstalled ? ' Uninstall the old Power Mode extensions to avoid double effects.' : '';
        vscode.window.showInformationMessage(`Typestroke imported ${count} setting(s).${hint}`);
    }
}

module.exports = { importOldSettings };
