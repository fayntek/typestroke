'use strict';

//Reads a `typestroke.*` setting annd priority: what the user set explicitly,then the presets value, then the default from package.json.
function getConfigValue(key, config, preset) {
    const info = config.inspect(key);
    const userSet = info && [info.workspaceFolderValue, info.workspaceValue, info.globalValue]
        .some(value => value !== undefined && value !== null);
    if (!userSet && preset && preset[key] !== undefined) {
        return preset[key];
    }
    return config.get(key);
}

module.exports = { getConfigValue };
