# Typestroke

Typestroke adds explosions and screen shake to VS Code as you write, with an optional combo counter.

Typestroke is edited version of the classic [Power Mode](https://github.com/hoovercj/vscode-power-mode) extension, built on [Power Mode Reborn](https://github.com/bhavyajustchill/vscode-power-mode), which updated it for newer VS Code versions and of course for usability like adding new presets easily without need to convert them base64.

## Install
Extention available on VS Code extention browser.

if wanna install manually run the command below from terminal by passing the extension file:
```bash
code --install-extension typestroke-1.0.0.vsix
```

> If coming from Power Mode or Power Mode Reborn your settings are copied over on first start.

## Add your own GIF

Expanding this functionality was my main motive, if you wanna add gifs eassily follow the steps blow.

### Without editing code

you can add `https` links or base64 data URIs. This list replaces the presets GIFs but you need to tweak the extensions settings to match with the gif i suggest you to make a new preset as described on [Create a new preset](#create-a-new-preset) section (please just use that, save the headache)

```json
"typestroke.explosions.customExplosions": [
    "https://example.com/my.gif",
    "data:image/gif;base64,R0lGODlh..."
]
```

You cant pass a gifs file path for this option and gif needed to be converted a base64 format to convert a file to base64 use commands below, then put `data:image/gif;base64,`
in front of the result or just use other 2 methods (please use them instead @_@):

- macOS / Linux: `base64 < my.gif | tr -d '\n'`
- Windows (PowerShell): `[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\my.gif"))`

### Add to an existing preset
you can just expand existing presets like:

1. Copy the file to `assets/gifs/<preset>/`.
2. Add its file name to the `gifs` list in `src/presets/<preset>.js`.

### Create a new preset
(please use this step ^^)
1. Put the GIFs in `assets/gifs/<name>/`.
2. Copy `src/presets/lightning.js` to `src/presets/<name>.js` and edit it.
3. Add `'<name>'` to `NAMES` in `src/presets/index.js`.
4. Add `"<name>"` to the `enum` of `typestroke.presets` in `package.json`.

## Development

Im more plain javascript developer than a typescript so there is no build step.

1. Open the project folder in VS Code and press **F5**. A second window opens with Typestroke loaded to preview it and checkk.
2. After a change, press `Ctrl+R` (`Cmd+R` on macOS) in that window to force reload it so the plugin refereshes.

packaging step (neds Node.js), raise `version` in `package.json`, then:

```bash
npx @vscode/vsce package --allow-missing-repository
```
or just run buildextension.bat

To release with GitHub Actions you need to tag the commit with v* then the actions handle the rest and packages it as a release:

```bash
git tag v1.0.0
git push origin HEAD v1.0.0
```

The `.vsix` is attached to a new GitHub release. Nothing is published to the Marketplace.

## Credits

Based on [Power Mode Reborn](https://github.com/bhavyajustchill/vscode-power-mode) by Bhavya Popat,
a fork of [Power Mode](https://github.com/hoovercj/vscode-power-mode) by Cody Hoover.
