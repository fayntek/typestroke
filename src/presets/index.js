'use strict';
const fs = require('fs');
const path = require('path');

const NAMES = ['lightning', 'colorburst', 'ed', 'particles', 'fireworks', 'flames', 'magic', 'simple-rift', 'exploding-rift'];
const cache = new Map();

//well  we just gonna cheat and read the files and convert themm to base64 anyway please dont judge me it just worksaround and works and please dont contact me if it breaks @_@
function loadPreset(extensionPath, name) {
    const id = NAMES.includes(name) ? name : 'lightning';
    if (!cache.has(id)) {
        const { gifs, urls, ...settings } = require(`./${id}`);
        const images = urls || gifs.map(file => {
            const data = fs.readFileSync(path.join(extensionPath, 'assets', 'gifs', id, file));
            return `data:image/gif;base64,${data.toString('base64')}`;
        });
        cache.set(id, { ...settings, 'explosions.customExplosions': images });
    }
    return cache.get(id);
}

module.exports = { loadPreset, NAMES };
