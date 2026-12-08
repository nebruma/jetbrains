<p align="center">
  <img src="https://raw.githubusercontent.com/nebruma/.github/main/assets/logo.svg" width="96" alt="Nebruma logo" />
</p>

# Nebruma for JetBrains IDEs

A dark, vibrant space colour scheme for IntelliJ IDEA, WebStorm, PyCharm, GoLand, RustRover, Rider and Android Studio, generated from [`@nebruma/palette`](https://github.com/nebruma/palette). Includes full UI themes (`.theme.json`) and editor colour schemes (`.xml` / `.icls`).

| Flavour | Appearance | Editor scheme | UI theme |
| --- | --- | --- | --- |
| **Nebruma Dark** | dark | [`themes/Nebruma Dark.icls`](themes/Nebruma%20Dark.icls) | [`src/main/resources/themes/nebruma-dark.theme.json`](src/main/resources/themes/nebruma-dark.theme.json) |
| **Nebruma Light** | light | [`themes/Nebruma Light.icls`](themes/Nebruma%20Light.icls) | [`src/main/resources/themes/nebruma-light.theme.json`](src/main/resources/themes/nebruma-light.theme.json) |

## Install

### Editor colour scheme (quick import)

1. Open **Settings → Editor → Color Scheme**.
2. Click the gear icon and choose **Import Scheme → IntelliJ IDEA color scheme (.icls)**.
3. Select `themes/Nebruma Dark.icls` or `themes/Nebruma Light.icls` and click **OK**.

### Full UI theme plugin

Once published on JetBrains Marketplace, search for **Nebruma Theme** under **Settings → Plugins → Marketplace**, install it, and select **Nebruma Dark** or **Nebruma Light** in **Settings → Appearance & Behavior → Appearance → Theme**.

## Develop

```sh
npm install
npm run build   # regenerate plugin.xml, .theme.json, .xml and .icls from @nebruma/palette
npm test        # validate JSON, XML (xmllint) and style defaults
gradle buildPlugin   # package build/distributions/nebruma-jetbrains-*.zip for JetBrains Marketplace
```

## Licence

MIT
