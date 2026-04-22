# Design Document: CV Template Formats

## Overview

This feature extends the Markdown CV Studio application with 10 new professionally-styled CV templates (Altair, Bellatrix, Capella, Cyrus, Indus, Lyra, Orion, Rigel, Sirius, Vega) while preserving the existing Classic template. All 11 templates render the same markdown HTML with different CSS styling applied via a template class on the resume page container.

The core approach is CSS-only template switching: a `template-{name}` class is added to the `.page` element, and each template's CSS rules restyle the rendered markdown HTML (h1, h2, h3, p, ul, hr, etc.) without modifying the DOM. Two-column templates (Orion, Capella) use CSS Grid to visually rearrange the flat HTML structure into sidebar/content layouts. Templates with colored header blocks (Bellatrix, Indus) use CSS pseudo-elements and sibling selectors to wrap the H1 and first paragraph in a colored banner.

The Design panel gains a template selector dropdown and a conditional Secondary Color picker (shown only for Orion and Bellatrix). The title alignment control is shown only for Classic. All state, including template selection and secondary color, persists in the existing localStorage key.

## Architecture

```mermaid
graph TD
    subgraph "HTML (index.html)"
        TS[Template Selector dropdown]
        SC[Secondary Color picker]
        TA[Title Alignment control]
        PP[".page#resume-page"]
        RO[".resume#resume-output"]
    end

    subgraph "JavaScript (js/app.js)"
        CD[collectDesignState]
        AD[applyDesignState]
        SD[syncDesignToDom]
        UT[updateTemplateControls]
    end

    subgraph "CSS (css/styles.css)"
        CT[.template-classic rules]
        OT[.template-orion rules]
        IT[.template-indus rules]
        AT[.template-altair rules]
        BT[.template-bellatrix rules]
        CPT[.template-capella rules]
        CYT[.template-cyrus rules]
        LT[.template-lyra rules]
        RT[.template-rigel rules]
        ST[.template-sirius rules]
        VT[.template-vega rules]
        PM[@media print rules]
    end

    TS -->|change event| SD
    TS -->|change event| UT
    SC -->|change event| SD
    SD -->|sets class on| PP
    SD -->|sets CSS vars on| PP
    PP --> RO
    CD -->|reads| TS
    CD -->|reads| SC
    AD -->|restores| TS
    AD -->|restores| SC
    UT -->|shows/hides| SC
    UT -->|shows/hides| TA
```

### Key Design Decisions

1. **CSS-only template switching** — Templates are implemented purely in CSS using the `.template-{name}` class on `.page`. No DOM manipulation or re-rendering is needed when switching templates. This keeps template switching instant and avoids re-parsing markdown.

2. **CSS Grid for two-column layouts** — Orion and Capella use CSS Grid on `.resume` to rearrange the flat markdown HTML into columns. H2 headings and their following content are placed into grid areas using `nth-child` and sibling selectors. This avoids JavaScript DOM restructuring.

3. **CSS pseudo-elements for header blocks** — Bellatrix and Indus use CSS to create colored header blocks around the H1 and first paragraph. The `.resume` container gets a `::before` pseudo-element for the background, and the H1/first-p get relative positioning to appear inside it.

4. **Single CSS file** — All template styles live in `css/styles.css` to keep the vanilla HTML/CSS/JS architecture simple. Templates are organized in clearly commented sections.

5. **Existing localStorage key** — The `design` object within the existing `markdown-cv-studio:v1` storage key is extended with `template` and `secondaryColor` fields. This preserves backward compatibility — old saved states without these fields default to Classic and `#2c3e50`.

## Components and Interfaces

### HTML Components (index.html)

#### Template Selector
- A `<select id="template-select">` added to the Design panel before the existing Page Size control
- Options: `classic`, `altair`, `bellatrix`, `capella`, `cyrus`, `indus`, `lyra`, `orion`, `rigel`, `sirius`, `vega`
- Default: `classic`

#### Secondary Color Picker
- A `<div class="field" id="secondary-color-field">` containing:
  - `<input type="color" id="secondary-color" value="#2c3e50">`
  - `<input type="text" id="secondary-hex" class="hex-input" value="#2c3e50">`
- Wrapped in a container div that is shown/hidden based on template selection
- Visible only when Orion or Bellatrix is selected

#### Title Alignment Control
- The existing `<div class="field">` wrapping the `#title-align` select
- Needs an `id` on the wrapper div (e.g., `id="title-align-field"`) for show/hide logic
- Visible only when Classic is selected

### JavaScript Interface (js/app.js)

#### Extended `els` object
```javascript
els.templateSelect    // #template-select
els.secondaryColor    // #secondary-color
els.secondaryHex      // #secondary-hex
els.secondaryField    // #secondary-color-field (wrapper div)
els.titleAlignField   // #title-align-field (wrapper div)
```

#### `collectDesignState()` — Extended return
```javascript
{
  pageSize, titleAlign, fontFamily, fontScale, lineHeight,
  sectionGap, accent, imageStyle,
  template: els.templateSelect.value,          // NEW
  secondaryColor: els.secondaryColor.value     // NEW
}
```

#### `applyDesignState(d)` — Extended restore
Restores `d.template` (default `"classic"`) and `d.secondaryColor` (default `"#2c3e50"`).

#### `syncDesignToDom()` — Extended
- Removes all `template-*` classes from `els.page`, adds `template-{selected}`
- Sets `--resume-secondary-color` CSS variable on `els.page`
- Calls `updateTemplateControls()`

#### `updateTemplateControls()` — New function
```javascript
function updateTemplateControls() {
  const tmpl = els.templateSelect.value;
  const showSecondary = (tmpl === 'orion' || tmpl === 'bellatrix');
  const showTitleAlign = (tmpl === 'classic');
  els.secondaryField.hidden = !showSecondary;
  els.titleAlignField.hidden = !showTitleAlign;
}
```

### CSS Interface (css/styles.css)

#### New CSS Custom Properties
```css
.page {
  --resume-secondary-color: #2c3e50;  /* sidebar/banner bg */
}
```

#### Template Class Convention
Each template applies styles scoped under `.template-{name}`:
```css
.page.template-orion .resume.markdown-body h1 { ... }
.page.template-orion .resume.markdown-body h2 { ... }
```

#### Two-Column Grid Pattern (Orion, Capella)
```css
.page.template-orion .resume.markdown-body {
  display: grid;
  grid-template-columns: 200px 1fr;
}
.page.template-orion .resume.markdown-body > h2 {
  grid-column: 1;
}
.page.template-orion .resume.markdown-body > :not(h1):not(h2) {
  grid-column: 2;
}
```

#### Header Block Pattern (Bellatrix, Indus)
Uses relative positioning on the resume container and absolute/relative positioning on H1 + first paragraph to create a colored header block effect, with the `--resume-secondary-color` (Bellatrix) or `--resume-accent` (Indus) as background.

## Data Models

### Design State (localStorage)

The design state is stored as a JSON object within the existing `markdown-cv-studio:v1` localStorage key:

```javascript
{
  "markdown": "# Resume content...",
  "design": {
    "pageSize": "a4",              // "a4" | "letter"
    "titleAlign": "left",          // "left" | "center" (Classic only)
    "fontFamily": "ibm",           // "ibm" | "dm" | "mono"
    "fontScale": "100",            // "85" - "130"
    "lineHeight": "145",           // "125" - "175"
    "sectionGap": "100",           // "70" - "160"
    "accent": "#1a5f4a",           // hex color
    "imageStyle": "square",        // "square" | "squircle" | "circle"
    "template": "classic",         // NEW — one of 11 template names
    "secondaryColor": "#2c3e50"    // NEW — hex color for sidebar/banner
  }
}
```

#### Default Values
| Field          | Default     |
|----------------|-------------|
| template       | `"classic"` |
| secondaryColor | `"#2c3e50"` |

#### Backward Compatibility
When loading saved state that lacks `template` or `secondaryColor` fields (from before this feature), the code treats missing values as their defaults. No migration is needed.

### Template Registry (conceptual)

Each template is defined by its CSS rules and metadata about which controls it needs:

| Template   | Layout        | Secondary Color | Title Align | Key CSS Features |
|------------|---------------|-----------------|-------------|------------------|
| Classic    | Single-column | No              | Yes         | Accent headings, hr separators |
| Altair     | Single-column | No              | No          | Thin accent lines, generous whitespace |
| Bellatrix  | Single-column | Yes (banner)    | No          | Full-width colored banner header |
| Capella    | Two-column    | No              | No          | Left dates column, right content, vertical divider |
| Cyrus      | Single-column | No              | No          | Serif, small caps, double-line border |
| Indus      | Single-column | No              | No          | Colored header block, card sections |
| Lyra       | Single-column | No              | No          | Thick left bar, colored block dividers |
| Orion      | Two-column    | Yes (sidebar)   | No          | Colored sidebar, main content area |
| Rigel      | Single-column | No              | No          | Compact spacing, background pill headings |
| Sirius     | Single-column | No              | No          | Large name, gray accents, refined serif |
| Vega       | Single-column | No              | No          | Monospace, code-style markers |


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Template class application

*For any* template name selected from the Template_Selector, the `.page` element should have exactly one `template-{name}` class matching the selected value, and no other `template-*` classes should be present.

**Validates: Requirements 1.2**

### Property 2: Markdown preservation on template switch

*For any* markdown content in the editor and any sequence of template switches, the editor textarea value should remain identical to the original content after each switch.

**Validates: Requirements 1.3, 16.2**

### Property 3: Accent color CSS variable applied

*For any* template and any valid hex color value set as the Accent_Color, the `--resume-accent` CSS custom property on the `.page` element should equal the user-selected hex color.

**Validates: Requirements 3.6, 4.6, 5.5, 6.6, 7.6, 8.5, 9.5, 10.5, 11.5, 12.5**

### Property 4: Secondary color CSS variable applied

*For any* template that supports a secondary color (Orion or Bellatrix) and any valid hex color value set as the Secondary_Color, the `--resume-secondary-color` CSS custom property on the `.page` element should equal the user-selected hex color.

**Validates: Requirements 3.7, 6.7**

### Property 5: Control visibility per template

*For any* template selected from the Template_Selector: (a) the common controls (page size, font family, font scale, line height, section spacing, accent colour, picture style) should be visible, (b) the Secondary_Color picker should be visible if and only if the template is Orion or Bellatrix, and (c) the title alignment control should be visible if and only if the template is Classic.

**Validates: Requirements 13.1, 13.2, 13.3, 13.4, 13.5**

### Property 6: Design state round-trip persistence

*For any* valid design state (including template selection, accent color, secondary color, and all other settings), saving the state to localStorage and then loading it should produce an identical design state.

**Validates: Requirements 1.5, 14.1, 14.2**

### Property 7: Secondary color retention across template switches

*For any* secondary color value set while Orion or Bellatrix is selected, switching to a template that does not use secondary color and then switching back to Orion or Bellatrix should restore the original secondary color value.

**Validates: Requirements 16.3**

## Error Handling

### localStorage Failures

- **Unavailable localStorage**: The `save()` function already wraps `localStorage.setItem` in a try/catch. No change needed — the app continues working without persistence.
- **Corrupted data**: The `load()` function wraps `JSON.parse` in a try/catch. If parsing fails, it returns `false` and the app bootstraps with defaults (Classic template, `#1a5f4a` accent, `#2c3e50` secondary).
- **Missing new fields**: When loading saved state from before this feature, `d.template` and `d.secondaryColor` will be `undefined`. The `applyDesignState` function treats missing values as defaults via fallback logic (`d.template || 'classic'`).

### Invalid Color Input

- The existing `normalizeHex()` function validates hex input. The same function is reused for the secondary color hex input. Invalid values are silently ignored (the color picker retains its current value).

### Unknown Template Value

- If a corrupted localStorage contains an unrecognized template value, `syncDesignToDom` will add a `template-{unknown}` class that matches no CSS rules, effectively rendering with no template-specific styling. The base `.resume` styles still apply, so the resume remains readable. The user can simply select a valid template from the dropdown.

## Testing Strategy

### Unit Tests

Unit tests verify specific examples and edge cases:

- **Template selector has 11 options**: Verify the select element contains exactly the 11 expected template names (Req 1.1)
- **Default template is Classic**: Clear localStorage, initialize app, verify template selector value is "classic" (Req 1.4)
- **Classic shows title alignment**: Select Classic, verify `#title-align-field` is not hidden (Req 2.2, 13.4)
- **Orion shows secondary color**: Select Orion, verify `#secondary-color-field` is not hidden (Req 3.5, 13.2)
- **Bellatrix shows secondary color**: Select Bellatrix, verify `#secondary-color-field` is not hidden (Req 6.5, 13.2)
- **Corrupted localStorage falls back to defaults**: Set corrupted JSON in localStorage, load app, verify Classic template and default colors (Req 14.3)

### Property-Based Tests

Property-based tests use [fast-check](https://github.com/dubzzz/fast-check) to verify universal properties across randomized inputs. Each test runs a minimum of 100 iterations.

Each property test must be tagged with a comment referencing the design property:
- **Feature: cv-template-formats, Property 1: Template class application**
- **Feature: cv-template-formats, Property 2: Markdown preservation on template switch**
- **Feature: cv-template-formats, Property 3: Accent color CSS variable applied**
- **Feature: cv-template-formats, Property 4: Secondary color CSS variable applied**
- **Feature: cv-template-formats, Property 5: Control visibility per template**
- **Feature: cv-template-formats, Property 6: Design state round-trip persistence**
- **Feature: cv-template-formats, Property 7: Secondary color retention across template switches**

#### Generators

- **Template name generator**: Produces one of the 11 valid template names (`fc.constantFrom('classic', 'altair', 'bellatrix', 'capella', 'cyrus', 'indus', 'lyra', 'orion', 'rigel', 'sirius', 'vega')`)
- **Hex color generator**: Produces valid 6-digit hex color strings (`fc.hexaString({minLength: 6, maxLength: 6}).map(s => '#' + s)`)
- **Markdown content generator**: Produces random non-empty strings with markdown-like content (`fc.string({minLength: 1})`)
- **Design state generator**: Produces a full design state object with random valid values for all fields

#### Test Configuration

- Library: fast-check
- Minimum iterations: 100 per property
- Each property-based test implements exactly one correctness property from this design document
- Tests run via a standard test runner (e.g., Vitest or plain Node.js with fast-check assertions)
