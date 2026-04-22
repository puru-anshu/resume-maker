# Implementation Plan: CV Template Formats

## Overview

Add 11 CV templates (Classic + 10 new) to Markdown CV Studio via CSS-only template switching. Implementation proceeds incrementally: HTML controls first, then JS logic, then CSS templates (starting with simpler single-column, then two-column), print styles, and finally wiring everything together.

## Tasks

- [x] 1. Add template selector and secondary color controls to HTML
  - [x] 1.1 Add template selector dropdown to the Design panel
    - Add a `<select id="template-select">` with 11 options (classic, altair, bellatrix, capella, cyrus, indus, lyra, orion, rigel, sirius, vega) before the Page Size field in `index.html`
    - _Requirements: 1.1_
  - [x] 1.2 Add secondary color picker field to the Design panel
    - Add a `<div class="field" id="secondary-color-field">` with `<input type="color" id="secondary-color" value="#2c3e50">` and `<input type="text" id="secondary-hex" class="hex-input" value="#2c3e50">` after the accent colour field
    - Initially hidden via `hidden` attribute
    - _Requirements: 3.5, 6.5, 13.2_
  - [x] 1.3 Add wrapper ID to title alignment field for show/hide logic
    - Add `id="title-align-field"` to the existing `<div class="field">` wrapping the `#title-align` select
    - _Requirements: 13.4, 13.5_

- [x] 2. Extend JavaScript for template state management
  - [x] 2.1 Extend the `els` object with new element references
    - Add `templateSelect`, `secondaryColor`, `secondaryHex`, `secondaryField`, `titleAlignField` to `els` in `js/app.js`
    - _Requirements: 1.2, 13.2, 13.4_
  - [x] 2.2 Extend `collectDesignState()` to include template and secondaryColor
    - Add `template: els.templateSelect.value` and `secondaryColor: els.secondaryColor.value` to the returned object
    - _Requirements: 14.1_
  - [x] 2.3 Extend `applyDesignState(d)` to restore template and secondaryColor
    - Restore `d.template` (default `"classic"`) and `d.secondaryColor` (default `"#2c3e50"`) with fallback logic for backward compatibility
    - _Requirements: 1.5, 14.2, 14.3_
  - [x] 2.4 Implement `updateTemplateControls()` function
    - Show/hide `secondaryField` based on template being orion or bellatrix
    - Show/hide `titleAlignField` based on template being classic
    - _Requirements: 13.2, 13.3, 13.4, 13.5_
  - [x] 2.5 Extend `syncDesignToDom()` for template class and secondary color CSS variable
    - Remove all `template-*` classes from `els.page`, add `template-{selected}`
    - Set `--resume-secondary-color` CSS variable on `els.page`
    - Call `updateTemplateControls()`
    - _Requirements: 1.2, 3.7, 6.7_
  - [x] 2.6 Wire event listeners for template selector and secondary color controls
    - Add input/change listeners on `templateSelect`, `secondaryColor`, `secondaryHex` that call `syncDesignToDom()` and `save()`
    - Reuse `normalizeHex()` for secondary hex input validation
    - _Requirements: 1.2, 16.1, 16.2, 16.3_

- [x] 3. Checkpoint — Verify template switching logic
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implement single-column template CSS styles
  - [x] 4.1 Add Classic template CSS rules
    - Add `.page.template-classic` scoped rules in `css/styles.css` that preserve the existing styling (this ensures the existing look is explicitly tied to the classic class)
    - _Requirements: 2.1, 2.2, 2.3_
  - [x] 4.2 Add Altair template CSS rules
    - Implement `.page.template-altair` styles: lightweight large H1, thin accent lines below H2, generous whitespace, increased vertical spacing
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_
  - [x] 4.3 Add Cyrus template CSS rules
    - Implement `.page.template-cyrus` styles: serif fonts, centered H1 with double-line border, small caps H2 with thin bottom border, wider margins, formal spacing
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  - [x] 4.4 Add Lyra template CSS rules
    - Implement `.page.template-lyra` styles: thick left bar on H1, colored block dividers above H2, alternating subtle background tints on sections
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_
  - [x] 4.5 Add Rigel template CSS rules
    - Implement `.page.template-rigel` styles: condensed bold H1, colored background pill H2, tighter line height, reduced spacing and margins
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_
  - [x] 4.6 Add Sirius template CSS rules
    - Implement `.page.template-sirius` styles: extra-large refined serif H1, gray horizontal rule below, uppercase tracked gray H2, muted gray palette, accent for links only
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_
  - [x] 4.7 Add Vega template CSS rules
    - Implement `.page.template-vega` styles: monospace H1 with terminal/bracket motif, H2 with "//" comment marker, code-editor background tint, syntax-highlight accents
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

- [x] 5. Implement header-block template CSS styles
  - [x] 5.1 Add Bellatrix template CSS rules
    - Implement `.page.template-bellatrix` styles: full-width colored banner (using `--resume-secondary-color`) containing H1 and first paragraph with white text, bold sans-serif H2 with colored underline
    - Use CSS pseudo-elements and relative positioning for the header block
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_
  - [x] 5.2 Add Indus template CSS rules
    - Implement `.page.template-indus` styles: colored header block (using `--resume-accent`) with H1 and first paragraph, left-border accent H2 with bold uppercase, card-style section containers
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 6. Implement two-column template CSS styles
  - [x] 6.1 Add Orion template CSS rules
    - Implement `.page.template-orion` styles using CSS Grid: colored sidebar (using `--resume-secondary-color`) on left with H2 headings, main content area on right with H1 name, H3 subheadings, paragraphs, lists
    - Grid: `grid-template-columns: 200px 1fr` on `.resume`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_
  - [x] 6.2 Add Capella template CSS rules
    - Implement `.page.template-capella` styles using CSS Grid: narrow left column for H2 labels (small uppercase), wider right column for content, thin vertical divider line
    - H1 spans full width with elegant serif typography
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

- [x] 7. Checkpoint — Verify all template visual styles
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Add print styles for all templates
  - [x] 8.1 Extend print media query for template-specific rules
    - Ensure all 11 templates preserve their layout, typography, spacing, and decorative elements in print
    - Maintain two-column grid layouts for Orion and Capella in print
    - Maintain header blocks for Bellatrix and Indus in print
    - Preserve colored backgrounds with `-webkit-print-color-adjust: exact` and `print-color-adjust: exact`
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6_

- [x] 9. Final checkpoint — Full integration verification
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Property-based tests with fast-check
  - [x] 10.1 Set up test infrastructure
    - Create a test file (e.g., `tests/templates.property.test.js`) with fast-check imported via CDN or npm
    - Define shared generators: template name, hex color, markdown content, design state
  - [x] 10.2 Write property test for template class application
    - **Property 1: Template class application**
    - For any template name, verify `.page` has exactly one matching `template-{name}` class and no other `template-*` classes
    - **Validates: Requirements 1.2**
  - [x] 10.3 Write property test for markdown preservation on template switch
    - **Property 2: Markdown preservation on template switch**
    - For any markdown content and sequence of template switches, verify editor textarea value remains identical
    - **Validates: Requirements 1.3, 16.2**
  - [x] 10.4 Write property test for accent color CSS variable
    - **Property 3: Accent color CSS variable applied**
    - For any template and valid hex color, verify `--resume-accent` CSS property equals the selected color
    - **Validates: Requirements 3.6, 4.6, 5.5, 6.6, 7.6, 8.5, 9.5, 10.5, 11.5, 12.5**
  - [x] 10.5 Write property test for secondary color CSS variable
    - **Property 4: Secondary color CSS variable applied**
    - For Orion or Bellatrix with any valid hex color, verify `--resume-secondary-color` CSS property equals the selected color
    - **Validates: Requirements 3.7, 6.7**
  - [x] 10.6 Write property test for control visibility per template
    - **Property 5: Control visibility per template**
    - For any template, verify common controls visible, secondary color visible iff Orion/Bellatrix, title alignment visible iff Classic
    - **Validates: Requirements 13.1, 13.2, 13.3, 13.4, 13.5**
  - [x] 10.7 Write property test for design state round-trip persistence
    - **Property 6: Design state round-trip persistence**
    - For any valid design state, verify save then load produces identical state
    - **Validates: Requirements 1.5, 14.1, 14.2**
  - [x] 10.8 Write property test for secondary color retention across template switches
    - **Property 7: Secondary color retention across template switches**
    - For any secondary color set on Orion/Bellatrix, switch to another template and back, verify color is restored
    - **Validates: Requirements 16.3**

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- All CSS templates are scoped under `.page.template-{name}` to avoid style conflicts
- Two-column layouts (Orion, Capella) use CSS Grid — no DOM manipulation needed
- Header blocks (Bellatrix, Indus) use CSS pseudo-elements — no DOM manipulation needed
