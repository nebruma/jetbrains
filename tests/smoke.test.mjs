import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { flavorList, theme } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const hexRe = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;

function assertValidXml(filePath) {
  execFileSync("xmllint", ["--noout", filePath], { stdio: "pipe" });
}

test("plugin.xml and pluginIcon.svg exist and are valid XML", () => {
  const pluginXml = join(root, "src", "main", "resources", "META-INF", "plugin.xml");
  const pluginIcon = join(root, "src", "main", "resources", "META-INF", "pluginIcon.svg");
  assert.ok(existsSync(pluginXml), "missing plugin.xml");
  assert.ok(existsSync(pluginIcon), "missing pluginIcon.svg");
  assertValidXml(pluginXml);
  assertValidXml(pluginIcon);

  const xml = readFileSync(pluginXml, "utf8");
  assert.doesNotMatch(xml, /\b(undefined|null|NaN)\b/);
  for (const f of flavorList) {
    assert.match(xml, new RegExp(`path="/themes/${theme.id}-${f.id}\\.theme\\.json"`));
  }

  const svg = readFileSync(pluginIcon, "utf8");
  assert.match(svg, /width="40"/);
  assert.match(svg, /height="40"/);
  assert.match(svg, /viewBox="-4 0 408 434"/);
});

for (const f of flavorList) {
  test(`Nebruma ${f.name} UI theme JSON and XML/ICLS editor schemes are valid`, () => {
    const jsonPath = join(root, "src", "main", "resources", "themes", `${theme.id}-${f.id}.theme.json`);
    const xmlPath = join(root, "src", "main", "resources", "themes", `${theme.id}-${f.id}.xml`);
    const iclsPath = join(root, "themes", `${theme.name} ${f.name}.icls`);

    const rawJson = readFileSync(jsonPath, "utf8");
    assert.doesNotMatch(rawJson, /\b(undefined|null|NaN)\b/);
    const uiTheme = JSON.parse(rawJson);
    assert.equal(uiTheme.name, `${theme.name} ${f.name}`);
    assert.equal(uiTheme.dark, f.dark);
    assert.equal(uiTheme.editorScheme, `/themes/${theme.id}-${f.id}.xml`);

    for (const [k, v] of Object.entries(uiTheme.colors)) {
      assert.match(v, hexRe, `colors.${k} invalid hex: ${v}`);
    }
    for (const [k, v] of Object.entries(uiTheme.icons.ColorPalette)) {
      assert.match(v, hexRe, `icons.ColorPalette.${k} invalid hex: ${v}`);
    }

    assertValidXml(xmlPath);
    assertValidXml(iclsPath);

    const xml = readFileSync(xmlPath, "utf8");
    const icls = readFileSync(iclsPath, "utf8");
    assert.equal(xml, icls, ".xml and .icls should match");
    assert.doesNotMatch(xml, /\b(undefined|null|NaN)\b/);

    // Verify Nebruma style defaults in scheme XML:
    // comments italic (FONT_TYPE=2), keywords italic (FONT_TYPE=2), parameters italic (FONT_TYPE=2),
    // functions not bold (no FONT_TYPE=1 or 3).
    const attrBlock = (name) => {
      const m = xml.match(new RegExp(`<option name="${name}">\\s*<value>([\\s\\S]*?)</value>\\s*</option>`));
      assert.ok(m, `missing attribute ${name}`);
      return m[1];
    };
    assert.match(attrBlock("DEFAULT_LINE_COMMENT"), /name="FONT_TYPE" value="2"/);
    assert.match(attrBlock("DEFAULT_KEYWORD"), /name="FONT_TYPE" value="2"/);
    assert.match(attrBlock("DEFAULT_PARAMETER"), /name="FONT_TYPE" value="2"/);
    assert.doesNotMatch(attrBlock("DEFAULT_FUNCTION_DECLARATION"), /name="FONT_TYPE" value="[13]"/);
    assert.doesNotMatch(attrBlock("DEFAULT_FUNCTION_CALL"), /name="FONT_TYPE" value="[13]"/);

    // Verify all colour values inside <colors> are valid 6-digit hex (no leading #).
    const colorsSection = xml.match(/<colors>([\s\S]*?)<\/colors>/)?.[1] ?? "";
    const colorMatches = [...colorsSection.matchAll(/value="([^"]+)"/g)];
    assert.ok(colorMatches.length > 30);
    for (const [, val] of colorMatches) {
      assert.match(val, /^[0-9a-f]{6}$/i, `invalid scheme colour hex: ${val}`);
    }
  });
}
