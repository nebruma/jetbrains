// Generates JetBrains plugin descriptor, UI themes (.theme.json), and editor colour schemes (.xml & .icls).
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { theme, flavorList, version, mix } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const resourcesDir = join(root, "src", "main", "resources");
const metaInfDir = join(resourcesDir, "META-INF");
const resThemesDir = join(resourcesDir, "themes");
const iclsDir = join(root, "themes");

/** Append an 8-bit alpha channel to #rrggbb. */
const alpha = (hex, a) => hex + Math.round(Math.min(1, Math.max(0, a)) * 255).toString(16).padStart(2, "0");

/** Strip leading # for IntelliJ scheme XML colour attributes. */
const bare = (hex) => hex.replace(/^#/, "");

const xmlEscape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function buildPluginXml() {
  const providers = flavorList
    .map(
      (f) =>
        `    <themeProvider id="${theme.id}-${f.id}" path="/themes/${theme.id}-${f.id}.theme.json"/>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<idea-plugin>
  <id>dev.${theme.id}.theme</id>
  <name>${xmlEscape(theme.name)} Theme</name>
  <version>${xmlEscape(version)}</version>
  <vendor url="https://${theme.id}.com">${xmlEscape(theme.name)}</vendor>
  <description><![CDATA[
    <p>${xmlEscape(theme.description)}</p>
    <p>Includes <strong>${xmlEscape(theme.name)} Dark</strong> and <strong>${xmlEscape(theme.name)} Light</strong> UI themes and editor colour schemes.</p>
  ]]></description>
  <depends>com.intellij.modules.platform</depends>
  <extensions defaultExtensionNs="com.intellij">
${providers}
  </extensions>
</idea-plugin>
`;
}

function buildUiTheme(f) {
  const c = f.colors;
  const u = f.ui;
  const s = f.state;
  const accent = u.accent;
  const tint = (hex, ratio) => mix(c.base, hex, ratio);

  return {
    name: `${theme.name} ${f.name}`,
    dark: f.dark,
    author: theme.author,
    editorScheme: `/themes/${theme.id}-${f.id}.xml`,
    colors: {
      crust: c.crust,
      mantle: c.mantle,
      base: c.base,
      surface0: c.surface0,
      surface1: c.surface1,
      surface2: c.surface2,
      overlay0: c.overlay0,
      overlay1: c.overlay1,
      comment: c.comment,
      subtext: c.subtext,
      text: c.text,
      bright: c.bright,
      sel: c.sel,
      accent,
      accentHover: mix(accent, c.bright, 0.14),
      accentTint: tint(accent, 0.18),
      error: s.error,
      errorTint: tint(s.error, 0.16),
      warn: s.warn,
      warnTint: tint(s.warn, 0.16),
      info: s.info,
      infoTint: tint(s.info, 0.16),
      ok: s.ok,
      added: s.added,
      changed: s.changed,
      removed: s.removed,
      link: f.syntax.link,
      search: u.search,
      searchTint: tint(u.search, 0.28),
    },
    ui: {
      "*": {
        background: "mantle",
        foreground: "text",
        infoForeground: "subtext",
        selectionBackground: "sel",
        selectionForeground: "bright",
        selectionInactiveBackground: "surface1",
        selectionInactiveForeground: "text",
        disabledBackground: "mantle",
        disabledForeground: "overlay1",
        disabledText: "overlay1",
        borderColor: "surface2",
        separatorColor: "surface1",
        focusColor: "accent",
        focusedBorderColor: "accent",
        hoverBackground: "surface0",
        lightSelectionBackground: "sel",
        lightSelectionForeground: "bright",
      },
      ActionButton: {
        hoverBackground: "surface1",
        hoverBorderColor: "surface1",
        pressedBackground: "surface2",
        pressedBorderColor: "surface2",
      },
      Borders: {
        color: "surface1",
        ContrastBorderColor: "surface1",
      },
      Button: {
        startBackground: "surface1",
        endBackground: "surface1",
        startBorderColor: "surface2",
        endBorderColor: "surface2",
        focusedBorderColor: "accent",
        foreground: "text",
        default: {
          startBackground: "accent",
          endBackground: "accent",
          startBorderColor: "accent",
          endBorderColor: "accent",
          focusColor: "accentHover",
          focusedBorderColor: "accentHover",
          foreground: "crust",
        },
      },
      ComboBox: {
        background: "surface0",
        nonEditableBackground: "surface0",
        ArrowButton: {
          background: "surface0",
          nonEditableBackground: "surface0",
          iconColor: "subtext",
        },
      },
      CompletionPopup: {
        background: "mantle",
        foreground: "text",
        matchForeground: "search",
        selectionBackground: "sel",
        selectionInactiveBackground: "surface1",
      },
      Counter: {
        background: "accent",
        foreground: "crust",
      },
      DefaultTabs: {
        background: "mantle",
        hoverBackground: "surface0",
        underlineColor: "accent",
        inactiveUnderlineColor: "overlay0",
        underlinedTabBackground: "base",
        underlinedTabForeground: "bright",
        underlineHeight: 2,
      },
      Editor: {
        background: "base",
        foreground: "text",
        shortcutForeground: "accent",
      },
      EditorPane: {
        background: "base",
        inactiveBackground: "mantle",
      },
      EditorTabs: {
        background: "mantle",
        underlinedTabBackground: "base",
        underlinedTabForeground: "bright",
        underlineColor: "accent",
        inactiveUnderlineColor: "overlay0",
        hoverBackground: "surface0",
        borderColor: "surface0",
      },
      FileColor: {
        Yellow: tint(c.nova, 0.12),
        Green: tint(c.mint, 0.12),
        Blue: tint(c.ion, 0.12),
        Violet: tint(c.nebula, 0.12),
        Orange: tint(c.flare, 0.12),
        Rose: tint(c.mars, 0.12),
      },
      Link: {
        activeForeground: "link",
        hoverForeground: "link",
        pressedForeground: "accent",
        visitedForeground: "accent",
      },
      List: {
        background: "mantle",
        foreground: "text",
        hoverBackground: "surface0",
        selectionBackground: "sel",
        selectionForeground: "bright",
        selectionInactiveBackground: "surface1",
      },
      MainToolbar: {
        background: "crust",
        inactiveBackground: "crust",
        Icon: {
          hoverBackground: "surface1",
          pressedBackground: "surface2",
        },
      },
      Menu: {
        background: "mantle",
        foreground: "text",
        selectionBackground: "sel",
        selectionForeground: "bright",
        borderColor: "surface2",
      },
      MenuBar: {
        background: "crust",
        foreground: "text",
        borderColor: "surface0",
      },
      Notification: {
        background: "surface0",
        foreground: "text",
        borderColor: "surface2",
        errorBackground: "errorTint",
        errorBorderColor: "error",
        errorForeground: "text",
        MoreButton: {
          background: "surface1",
          foreground: "text",
        },
      },
      Panel: {
        background: "mantle",
        foreground: "text",
      },
      ParameterInfo: {
        background: "surface0",
        foreground: "text",
        currentOverloadBackground: "sel",
        currentParameterForeground: "bright",
      },
      Popup: {
        background: "mantle",
        borderColor: "surface2",
        inactiveBorderColor: "surface1",
        Header: {
          activeBackground: "surface0",
          inactiveBackground: "mantle",
        },
        Toolbar: {
          background: "surface0",
          borderColor: "surface1",
        },
      },
      PopupMenu: {
        background: "mantle",
        foreground: "text",
        selectionBackground: "sel",
        selectionForeground: "bright",
      },
      ProgressBar: {
        progressColor: "accent",
        indeterminateStartColor: "accent",
        indeterminateEndColor: "info",
        trackColor: "surface1",
        failedColor: "error",
        failedEndColor: "error",
        passedColor: "ok",
        passedEndColor: "ok",
      },
      ScrollBar: {
        Mac: {
          thumbColor: alpha(c.overlay0, 0.4),
          thumbBorderColor: alpha(c.overlay0, 0.4),
          hoverThumbColor: alpha(c.overlay1, 0.65),
          hoverThumbBorderColor: alpha(c.overlay1, 0.65),
          Transparent: {
            thumbColor: alpha(c.overlay0, 0.35),
            thumbBorderColor: alpha(c.overlay0, 0.35),
            hoverThumbColor: alpha(c.overlay1, 0.6),
            hoverThumbBorderColor: alpha(c.overlay1, 0.6),
          },
        },
        thumbColor: alpha(c.overlay0, 0.4),
        thumbBorderColor: alpha(c.overlay0, 0.4),
        hoverThumbColor: alpha(c.overlay1, 0.65),
        hoverThumbBorderColor: alpha(c.overlay1, 0.65),
        trackColor: "mantle",
      },
      SearchEverywhere: {
        Header: {
          background: "crust",
        },
        SearchField: {
          background: "surface0",
          borderColor: "surface2",
        },
        Tab: {
          selectedBackground: "sel",
          selectedForeground: "bright",
        },
      },
      SearchMatch: {
        startBackground: "searchTint",
        endBackground: "searchTint",
      },
      SidePanel: {
        background: "mantle",
      },
      StatusBar: {
        background: "crust",
        foreground: "subtext",
        borderColor: "surface0",
        hoverBackground: "surface1",
      },
      TabbedPane: {
        background: "mantle",
        underlineColor: "accent",
        hoverColor: "surface0",
        contentAreaColor: "surface1",
      },
      Table: {
        background: "base",
        foreground: "text",
        gridColor: "surface1",
        hoverBackground: "surface0",
        selectionBackground: "sel",
        selectionForeground: "bright",
        stripeColor: "mantle",
      },
      TextArea: {
        background: "surface0",
        foreground: "text",
        caretForeground: "text",
        selectionBackground: "sel",
        selectionForeground: "bright",
      },
      TextField: {
        background: "surface0",
        foreground: "text",
        caretForeground: "text",
        selectionBackground: "sel",
        selectionForeground: "bright",
      },
      TitlePane: {
        background: "crust",
        inactiveBackground: "crust",
        infoForeground: "subtext",
        inactiveInfoForeground: "comment",
      },
      ToolTip: {
        background: "surface0",
        foreground: "text",
        borderColor: "surface2",
      },
      ToolWindow: {
        background: "mantle",
        Button: {
          hoverBackground: "surface1",
          selectedBackground: "sel",
          selectedForeground: "bright",
        },
        Header: {
          background: "crust",
          inactiveBackground: "mantle",
          borderColor: "surface1",
        },
        HeaderTab: {
          selectedBackground: "surface0",
          selectedInactiveBackground: "surface0",
          hoverBackground: "surface0",
          underlineColor: "accent",
          inactiveUnderlineColor: "overlay0",
        },
      },
      Tree: {
        background: "mantle",
        foreground: "text",
        hoverBackground: "surface0",
        selectionBackground: "sel",
        selectionForeground: "bright",
        selectionInactiveBackground: "surface1",
        modifiedItemForeground: "changed",
      },
      ValidationTooltip: {
        errorBackground: "errorTint",
        errorBorderColor: "error",
        warningBackground: "warnTint",
        warningBorderColor: "warn",
      },
      VersionControl: {
        FileHistory: {
          Commit: {
            selectedBranchBackground: "sel",
          },
        },
        GitLog: {
          headIconColor: "search",
          localBranchIconColor: "ok",
          remoteBranchIconColor: "accent",
          tagIconColor: "info",
        },
        Log: {
          Commit: {
            currentBranchBackground: "surface0",
            hoveredBackground: "surface0",
          },
        },
      },
      WelcomeScreen: {
        background: "base",
        SidePanel: {
          background: "crust",
        },
        Projects: {
          background: "mantle",
          selectionBackground: "sel",
          selectionInactiveBackground: "surface1",
        },
      },
      Window: {
        border: `1,1,1,1,${bare(c.surface2)}`,
      },
    },
    icons: {
      ColorPalette: {
        "Actions.Grey": c.subtext,
        "Actions.GreyInline": c.comment,
        "Actions.Red": s.error,
        "Actions.Yellow": s.warn,
        "Actions.Green": s.ok,
        "Actions.Blue": c.ion,
        "Objects.Grey": c.comment,
        "Objects.RedStatus": s.error,
        "Objects.Red": s.error,
        "Objects.Pink": c.pink,
        "Objects.Yellow": c.nova,
        "Objects.YellowDark": c.sun,
        "Objects.Green": s.ok,
        "Objects.Blue": c.sky,
        "Objects.Purple": c.nebula,
        "Objects.BlackText": c.crust,
        "Checkbox.Background.Default": c.surface0,
        "Checkbox.Border.Default": c.surface2,
        "Checkbox.Foreground.Selected": c.crust,
        "Checkbox.Background.Selected": accent,
        "Checkbox.Border.Selected": accent,
        "Checkbox.Focus.Wide": accent,
      },
    },
  };
}

/** Build an IntelliJ editor colour scheme XML string (used for both .xml and .icls). */
function buildEditorSchemeXml(f) {
  const c = f.colors;
  const x = f.syntax;
  const u = f.ui;
  const s = f.state;
  const a = f.ansi;
  const parentScheme = f.dark ? "Darcula" : "Default";
  const tint = (hex, ratio) => mix(c.base, hex, ratio);

  // IntelliJ FONT_TYPE: 0 = plain, 1 = bold, 2 = italic, 3 = bold italic
  const colors = [
    ["ADDED_LINES_COLOR", s.added],
    ["ANNOTATIONS_COLOR", c.subtext],
    ["CARET_COLOR", c.text],
    ["CARET_ROW_COLOR", u.cursorline],
    ["CONSOLE_BACKGROUND_KEY", c.base],
    ["DELETED_LINES_COLOR", s.removed],
    ["DIFF_SEPARATORS_BACKGROUND", c.surface0],
    ["DOCUMENTATION_COLOR", u.float],
    ["ERROR_HINT", tint(s.error, 0.22)],
    ["FILESTATUS_ADDED", s.added],
    ["FILESTATUS_COPIED", s.added],
    ["FILESTATUS_DELETED", s.removed],
    ["FILESTATUS_IDEA_FILESTATUS_IGNORED", s.ignored],
    ["FILESTATUS_MERGED", c.nebula],
    ["FILESTATUS_MODIFIED", s.changed],
    ["FILESTATUS_NOT_CHANGED_IMMEDIATE", s.changed],
    ["FILESTATUS_RENAMED", c.sky],
    ["FILESTATUS_UNKNOWN", s.untracked],
    ["FOLDED_TEXT_BORDER_COLOR", u.border],
    ["GUTTER_BACKGROUND", c.base],
    ["IGNORED_ADDED_LINES_BORDER_COLOR", s.added],
    ["IGNORED_DELETED_LINES_BORDER_COLOR", s.removed],
    ["IGNORED_MODIFIED_LINES_BORDER_COLOR", s.changed],
    ["INDENT_GUIDE", u.indent],
    ["INFORMATION_HINT", tint(s.info, 0.2)],
    ["LINE_NUMBERS_COLOR", u.line_nr],
    ["LINE_NUMBER_ON_CARET_ROW_COLOR", u.line_nr_active],
    ["LOOKUP_COLOR", u.float],
    ["METHOD_SEPARATORS_COLOR", c.surface1],
    ["MODIFIED_LINES_COLOR", s.changed],
    ["NOTIFICATION_BACKGROUND", c.surface0],
    ["QUESTION_HINT", tint(u.accent, 0.2)],
    ["READONLY_BACKGROUND", c.mantle],
    ["RIGHT_MARGIN_COLOR", c.surface1],
    ["SCROLLBAR_THUMB_COLOR", c.overlay0],
    ["SELECTED_INDENT_GUIDE", c.overlay0],
    ["SELECTED_TEARLINE_COLOR", u.accent],
    ["SELECTION_BACKGROUND", c.sel],
    ["SELECTION_FOREGROUND", c.bright],
    ["SEPARATOR_ABOVE_COLOR", c.surface1],
    ["SEPARATOR_BELOW_COLOR", c.surface1],
    ["SOFT_WRAP_SIGN_COLOR", c.overlay1],
    ["TEARLINE_COLOR", c.surface2],
    ["VCS_ANNOTATIONS_COLOR_1", tint(c.nebula, 0.16)],
    ["VCS_ANNOTATIONS_COLOR_2", tint(c.ion, 0.16)],
    ["VCS_ANNOTATIONS_COLOR_3", tint(c.comet, 0.16)],
    ["VCS_ANNOTATIONS_COLOR_4", tint(c.mint, 0.16)],
    ["VCS_ANNOTATIONS_COLOR_5", tint(c.nova, 0.16)],
    ["VISUAL_INDENT_GUIDE", u.indent],
    ["WHITESPACES", c.surface2],
    ["WHITESPACES_MODIFIED_LINES_COLOR", s.changed],
  ];

  // Attribute entries: [name, { fg?, bg?, fontType?, effectColor?, effectType? }]
  // EFFECT_TYPE: 1 = underscored, 2 = underwaved, 3 = strikeout, 4 = bold underscored, 5 = bold dotted
  const attrs = [
    ["TEXT", { fg: c.text, bg: c.base }],
    ["BAD_CHARACTER", { fg: s.error, effectColor: s.error, effectType: 2 }],
    ["BOOKMARKS_ATTRIBUTES", { effectColor: c.nova }],
    ["BREADCRUMBS_CURRENT", { fg: c.bright, bg: c.surface0 }],
    ["BREADCRUMBS_DEFAULT", { fg: c.subtext }],
    ["BREADCRUMBS_HOVERED", { fg: c.text, bg: c.surface0 }],
    ["BREADCRUMBS_INACTIVE", { fg: c.comment }],
    ["CODE_LENS_BORDER_COLOR", { effectColor: c.surface2 }],
    ["CTRL_CLICKABLE", { fg: x.link, effectColor: x.link, effectType: 1 }],
    ["CUSTOM_INVALID_STRING_ESCAPE_ATTRIBUTES", { fg: s.error, effectColor: s.error, effectType: 2 }],
    ["CUSTOM_KEYWORD1_ATTRIBUTES", { fg: x.keyword, fontType: 2 }],
    ["CUSTOM_KEYWORD2_ATTRIBUTES", { fg: x.control }],
    ["CUSTOM_KEYWORD3_ATTRIBUTES", { fg: x.flow }],
    ["CUSTOM_KEYWORD4_ATTRIBUTES", { fg: x.exception }],
    ["CUSTOM_LINE_COMMENT_ATTRIBUTES", { fg: x.comment, fontType: 2 }],
    ["CUSTOM_MULTI_LINE_COMMENT_ATTRIBUTES", { fg: x.comment, fontType: 2 }],
    ["CUSTOM_NUMBER_ATTRIBUTES", { fg: x.number }],
    ["CUSTOM_STRING_ATTRIBUTES", { fg: x.string }],
    ["CUSTOM_VALID_STRING_ESCAPE_ATTRIBUTES", { fg: x.escape }],

    // Core defaults matching Nebruma style defaults:
    // comments italic, declaration keywords italic, parameters italic, functions NOT bold.
    ["DEFAULT_ATTRIBUTE", { fg: x.attr, fontType: 2 }],
    ["DEFAULT_BLOCK_COMMENT", { fg: x.comment, fontType: 2 }],
    ["DEFAULT_BRACES", { fg: x.punct }],
    ["DEFAULT_BRACKETS", { fg: x.punct }],
    ["DEFAULT_CLASS_NAME", { fg: x.type }],
    ["DEFAULT_CLASS_REFERENCE", { fg: x.type }],
    ["DEFAULT_COMMA", { fg: x.punct }],
    ["DEFAULT_CONSTANT", { fg: x.constant }],
    ["DEFAULT_DOC_COMMENT", { fg: x.comment, fontType: 2 }],
    ["DEFAULT_DOC_COMMENT_TAG", { fg: x.meta, fontType: 2 }],
    ["DEFAULT_DOC_COMMENT_TAG_VALUE", { fg: x.param, fontType: 2 }],
    ["DEFAULT_DOC_MARKUP", { fg: x.meta, fontType: 2 }],
    ["DEFAULT_DOT", { fg: x.punct }],
    ["DEFAULT_ENTITY", { fg: x.constant }],
    ["DEFAULT_FUNCTION_CALL", { fg: x.function }],
    ["DEFAULT_FUNCTION_DECLARATION", { fg: x.function }],
    ["DEFAULT_GLOBAL_VARIABLE", { fg: x.variable }],
    ["DEFAULT_IDENTIFIER", { fg: x.variable }],
    ["DEFAULT_INSTANCE_FIELD", { fg: x.property }],
    ["DEFAULT_INSTANCE_METHOD", { fg: x.function }],
    ["DEFAULT_INTERFACE_NAME", { fg: x.type }],
    ["DEFAULT_INVALID_STRING_ESCAPE", { fg: s.error, effectColor: s.error, effectType: 2 }],
    ["DEFAULT_KEYWORD", { fg: x.keyword, fontType: 2 }],
    ["DEFAULT_LABEL", { fg: x.control }],
    ["DEFAULT_LINE_COMMENT", { fg: x.comment, fontType: 2 }],
    ["DEFAULT_LOCAL_VARIABLE", { fg: x.variable }],
    ["DEFAULT_METADATA", { fg: x.meta }],
    ["DEFAULT_NUMBER", { fg: x.number }],
    ["DEFAULT_OPERATION_SIGN", { fg: x.operator }],
    ["DEFAULT_PARAMETER", { fg: x.param, fontType: 2 }],
    ["DEFAULT_PARENTHS", { fg: x.punct }],
    ["DEFAULT_PREDEFINED_SYMBOL", { fg: x.builtin }],
    ["DEFAULT_REASSIGNED_LOCAL_VARIABLE", { fg: x.variable, effectColor: c.overlay0, effectType: 1 }],
    ["DEFAULT_REASSIGNED_PARAMETER", { fg: x.param, fontType: 2, effectColor: c.overlay0, effectType: 1 }],
    ["DEFAULT_SEMICOLON", { fg: x.punct }],
    ["DEFAULT_STATIC_FIELD", { fg: x.constant }],
    ["DEFAULT_STATIC_METHOD", { fg: x.function }],
    ["DEFAULT_STRING", { fg: x.string }],
    ["DEFAULT_TAG", { fg: x.tag }],
    ["DEFAULT_TEMPLATE_LANGUAGE_COLOR", { bg: c.surface0 }],
    ["DEFAULT_VALID_STRING_ESCAPE", { fg: x.escape }],

    // Language-specific overrides for parameters, types, web & markup
    ["PARAMETER_ATTRIBUTES", { fg: x.param, fontType: 2 }],
    ["JS.PARAMETER", { fg: x.param, fontType: 2 }],
    ["KOTLIN_PARAMETER", { fg: x.param, fontType: 2 }],
    ["PY.PARAMETER", { fg: x.param, fontType: 2 }],
    ["PY.SELF_PARAMETER", { fg: x.builtin, fontType: 2 }],
    ["PY.BUILTIN_NAME", { fg: x.builtin }],
    ["PY.DECORATOR", { fg: x.meta }],
    ["TS.TYPE_PARAMETER", { fg: x.type }],
    ["HTML_TAG", { fg: x.punct }],
    ["HTML_TAG_NAME", { fg: x.tag }],
    ["HTML_ATTRIBUTE_NAME", { fg: x.attr, fontType: 2 }],
    ["HTML_ATTRIBUTE_VALUE", { fg: x.string }],
    ["XML_TAG", { fg: x.punct }],
    ["XML_TAG_NAME", { fg: x.tag }],
    ["XML_ATTRIBUTE_NAME", { fg: x.attr, fontType: 2 }],
    ["CSS.PROPERTY_NAME", { fg: x.property }],
    ["CSS.PROPERTY_VALUE", { fg: x.number }],
    ["CSS.TAG_NAME", { fg: x.tag }],
    ["CSS.CLASS_NAME", { fg: x.attr }],
    ["CSS.IDENT", { fg: x.attr }],
    ["CSS.PSEUDO", { fg: x.meta }],
    ["JSON.PROPERTY_KEY", { fg: x.property }],
    ["YAML_SCALAR_KEY", { fg: x.property }],
    ["MARKDOWN_HEADER_LEVEL_1", { fg: c.nova, fontType: 1 }],
    ["MARKDOWN_HEADER_LEVEL_2", { fg: c.lavender, fontType: 1 }],
    ["MARKDOWN_HEADER_LEVEL_3", { fg: c.comet, fontType: 1 }],
    ["MARKDOWN_HEADER_LEVEL_4", { fg: c.sky, fontType: 1 }],
    ["MARKDOWN_HEADER_LEVEL_5", { fg: c.pink, fontType: 1 }],
    ["MARKDOWN_HEADER_LEVEL_6", { fg: c.subtext, fontType: 1 }],
    ["MARKDOWN_BOLD", { fg: c.bright, fontType: 1 }],
    ["MARKDOWN_ITALIC", { fg: c.text, fontType: 2 }],
    ["MARKDOWN_CODE_SPAN", { fg: c.flare }],
    ["MARKDOWN_CODE_BLOCK", { fg: c.text, bg: c.mantle }],
    ["MARKDOWN_LINK_TEXT", { fg: c.lavender }],
    ["MARKDOWN_LINK_DESTINATION", { fg: x.link, effectColor: x.link, effectType: 1 }],
    ["MARKDOWN_BLOCK_QUOTE", { fg: x.comment, fontType: 2 }],

    // Diagnostics, search, references, braces & inlays
    ["ERRORS_ATTRIBUTES", { effectColor: s.error, effectType: 2 }],
    ["WARNING_ATTRIBUTES", { effectColor: s.warn, effectType: 2 }],
    ["WEAK_WARNING_ATTRIBUTES", { effectColor: s.hint, effectType: 2 }],
    ["INFO_ATTRIBUTES", { effectColor: s.info, effectType: 2 }],
    ["DEPRECATED_ATTRIBUTES", { effectColor: c.comment, effectType: 3 }],
    ["NOT_USED_ELEMENT_ATTRIBUTES", { fg: c.overlay1 }],
    ["TODO_DEFAULT_ATTRIBUTES", { fg: c.crust, bg: c.nova, fontType: 1 }],
    ["FOLDED_TEXT_ATTRIBUTES", { fg: c.comment, bg: c.surface0 }],
    ["HYPERLINK_ATTRIBUTES", { fg: x.link, effectColor: x.link, effectType: 1 }],
    ["FOLLOWED_HYPERLINK_ATTRIBUTES", { fg: u.accent, effectColor: u.accent, effectType: 1 }],
    ["IDENTIFIER_UNDER_CARET_ATTRIBUTES", { bg: tint(c.lavender, 0.2) }],
    ["WRITE_IDENTIFIER_UNDER_CARET_ATTRIBUTES", { bg: tint(c.nebula, 0.24) }],
    ["INLAY_DEFAULT", { fg: c.comment, bg: c.surface0 }],
    ["INLINE_PARAMETER_HINT", { fg: c.comment, bg: c.surface0 }],
    ["INLINE_PARAMETER_HINT_HIGHLIGHTED", { fg: c.text, bg: c.sel }],
    ["MATCHED_BRACE_ATTRIBUTES", { fg: c.bright, bg: tint(c.comet, 0.2), effectColor: c.comet, effectType: 1 }],
    ["UNMATCHED_BRACE_ATTRIBUTES", { fg: s.error, bg: tint(s.error, 0.2) }],
    ["SEARCH_RESULT_ATTRIBUTES", { bg: tint(u.search, 0.24) }],
    ["WRITE_SEARCH_RESULT_ATTRIBUTES", { bg: tint(u.search, 0.34) }],
    ["TEXT_SEARCH_RESULT_ATTRIBUTES", { fg: c.crust, bg: u.search }],
    ["LIVE_TEMPLATE_ATTRIBUTES", { effectColor: u.accent }],

    // Diff
    ["DIFF_INSERTED", { bg: tint(s.added, 0.15) }],
    ["DIFF_DELETED", { bg: tint(s.removed, 0.16) }],
    ["DIFF_MODIFIED", { bg: tint(s.changed, 0.14) }],
    ["DIFF_CONFLICT", { bg: tint(c.flare, 0.18) }],

    // Embedded terminal / console ANSI 0-15
    ["CONSOLE_NORMAL_OUTPUT", { fg: c.text }],
    ["CONSOLE_SYSTEM_OUTPUT", { fg: c.subtext }],
    ["CONSOLE_ERROR_OUTPUT", { fg: s.error }],
    ["CONSOLE_USER_INPUT", { fg: s.ok, fontType: 2 }],
    ["CONSOLE_BLACK_OUTPUT", { fg: a[0] }],
    ["CONSOLE_RED_OUTPUT", { fg: a[1] }],
    ["CONSOLE_GREEN_OUTPUT", { fg: a[2] }],
    ["CONSOLE_YELLOW_OUTPUT", { fg: a[3] }],
    ["CONSOLE_BLUE_OUTPUT", { fg: a[4] }],
    ["CONSOLE_MAGENTA_OUTPUT", { fg: a[5] }],
    ["CONSOLE_CYAN_OUTPUT", { fg: a[6] }],
    ["CONSOLE_GRAY_OUTPUT", { fg: a[7] }],
    ["CONSOLE_DARKGRAY_OUTPUT", { fg: a[8] }],
    ["CONSOLE_RED_BRIGHT_OUTPUT", { fg: a[9] }],
    ["CONSOLE_GREEN_BRIGHT_OUTPUT", { fg: a[10] }],
    ["CONSOLE_YELLOW_BRIGHT_OUTPUT", { fg: a[11] }],
    ["CONSOLE_BLUE_BRIGHT_OUTPUT", { fg: a[12] }],
    ["CONSOLE_MAGENTA_BRIGHT_OUTPUT", { fg: a[13] }],
    ["CONSOLE_CYAN_BRIGHT_OUTPUT", { fg: a[14] }],
    ["CONSOLE_WHITE_OUTPUT", { fg: a[15] }],
  ];

  const colorLines = colors
    .map(([name, hex]) => `    <option name="${name}" value="${bare(hex)}"/>`)
    .join("\n");

  const attrLines = attrs
    .map(([name, spec]) => {
      const opts = [];
      if (spec.fg) opts.push(`        <option name="FOREGROUND" value="${bare(spec.fg)}"/>`);
      if (spec.bg) opts.push(`        <option name="BACKGROUND" value="${bare(spec.bg)}"/>`);
      if (spec.fontType !== undefined) opts.push(`        <option name="FONT_TYPE" value="${spec.fontType}"/>`);
      if (spec.effectColor) opts.push(`        <option name="EFFECT_COLOR" value="${bare(spec.effectColor)}"/>`);
      if (spec.effectType !== undefined) opts.push(`        <option name="EFFECT_TYPE" value="${spec.effectType}"/>`);
      return `    <option name="${name}">\n      <value>\n${opts.join("\n")}\n      </value>\n    </option>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<scheme name="${xmlEscape(`${theme.name} ${f.name}`)}" version="142" parent_scheme="${parentScheme}">
  <metaInfo>
    <property name="ide">idea</property>
    <property name="originalScheme">${xmlEscape(`${theme.name} ${f.name}`)}</property>
  </metaInfo>
  <colors>
${colorLines}
  </colors>
  <attributes>
${attrLines}
  </attributes>
</scheme>
`;
}

mkdirSync(metaInfDir, { recursive: true });
mkdirSync(resThemesDir, { recursive: true });
mkdirSync(iclsDir, { recursive: true });

writeFileSync(join(metaInfDir, "plugin.xml"), buildPluginXml());
console.log(`jetbrains: wrote src/main/resources/META-INF/plugin.xml (palette v${version})`);

for (const f of flavorList) {
  const uiTheme = buildUiTheme(f);
  const schemeXml = buildEditorSchemeXml(f);

  const jsonPath = join(resThemesDir, `${theme.id}-${f.id}.theme.json`);
  const xmlPath = join(resThemesDir, `${theme.id}-${f.id}.xml`);
  const iclsPath = join(iclsDir, `${theme.name} ${f.name}.icls`);

  writeFileSync(jsonPath, JSON.stringify(uiTheme, null, 2) + "\n");
  writeFileSync(xmlPath, schemeXml);
  writeFileSync(iclsPath, schemeXml);

  console.log(
    `jetbrains: wrote themes/${theme.name} ${f.name}.icls + src/main/resources/themes/${theme.id}-${f.id}.{theme.json,xml}`,
  );
}
