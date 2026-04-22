import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as fc from 'fast-check';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const TEMPLATES = ['classic', 'altair', 'bellatrix', 'capella', 'cyrus', 'indus', 'lyra', 'orion', 'rigel', 'sirius', 'vega'];
const STORAGE_KEY = 'markdown-cv-studio:v1';

// Shared generators
const templateArb = fc.constantFrom(...TEMPLATES);
const secondaryTemplateArb = fc.constantFrom('orion', 'bellatrix');
const nonSecondaryTemplateArb = fc.constantFrom(...TEMPLATES.filter(t => t !== 'orion' && t !== 'bellatrix'));
const hexColorArb = fc.tuple(
  fc.integer({ min: 0, max: 255 }),
  fc.integer({ min: 0, max: 255 }),
  fc.integer({ min: 0, max: 255 })
).map(([r, g, b]) => '#' + [r, g, b].map(c => c.toString(16).padStart(2, '0')).join(''));
const markdownArb = fc.string({ minLength: 1, maxLength: 200 });
const designStateArb = fc.record({
  pageSize: fc.constantFrom('a4', 'letter'),
  titleAlign: fc.constantFrom('left', 'center'),
  fontFamily: fc.constantFrom('ibm', 'dm', 'mono'),
  fontScale: fc.integer({ min: 85, max: 130 }).map(String),
  lineHeight: fc.integer({ min: 125, max: 175 }).map(String),
  sectionGap: fc.integer({ min: 70, max: 160 }).map(String),
  accent: hexColorArb,
  imageStyle: fc.constantFrom('square', 'squircle', 'circle'),
  template: templateArb,
  secondaryColor: hexColorArb,
});
const templateSequenceArb = fc.array(templateArb, { minLength: 1, maxLength: 10 });

// Read app.js source once
const appJsSource = readFileSync(resolve(__dirname, '..', 'js', 'app.js'), 'utf-8');

function setupDOM() {
  localStorage.clear();

  document.body.innerHTML = `
    <div class="app">
      <header class="topbar">
        <nav class="mode-tabs" role="tablist">
          <button type="button" class="mode-tab is-active" data-mode="content" role="tab" aria-selected="true">Content</button>
          <button type="button" class="mode-tab" data-mode="design" role="tab" aria-selected="false">Design</button>
        </nav>
        <label class="btn file-btn">
          <input type="file" id="import-file" hidden />
        </label>
        <button type="button" id="btn-download-md"></button>
        <button type="button" id="btn-print"></button>
      </header>
      <div class="workspace">
        <aside class="panel panel-design" id="design-panel" hidden>
          <div class="field">
            <select id="template-select">
              ${TEMPLATES.map(t => `<option value="${t}"${t === 'classic' ? ' selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <select id="page-size"><option value="a4">A4</option><option value="letter">US Letter</option></select>
          </div>
          <div class="field" id="title-align-field">
            <select id="title-align"><option value="left">Left</option><option value="center">Center</option></select>
          </div>
          <div class="field">
            <select id="font-family"><option value="ibm">IBM</option><option value="dm">DM</option><option value="mono">Mono</option></select>
          </div>
          <div class="field">
            <input type="range" id="font-scale" min="85" max="130" value="100" />
            <span id="font-scale-val">100%</span>
          </div>
          <div class="field">
            <input type="range" id="line-height" min="125" max="175" value="145" />
            <span id="line-height-val">1.45</span>
          </div>
          <div class="field">
            <input type="range" id="section-gap" min="70" max="160" value="100" />
            <span id="section-gap-val">1</span>
          </div>
          <div class="field">
            <input type="color" id="accent-color" value="#1a5f4a" />
            <input type="text" id="accent-hex" class="hex-input" value="#1a5f4a" />
          </div>
          <div class="field" id="secondary-color-field" hidden>
            <input type="color" id="secondary-color" value="#2c3e50" />
            <input type="text" id="secondary-hex" class="hex-input" value="#2c3e50" />
          </div>
          <div class="field">
            <select id="image-style"><option value="square">Square</option><option value="squircle">Squircle</option><option value="circle">Circle</option></select>
          </div>
        </aside>
        <main class="editor-column">
          <div class="editor-toolbar">
            <button type="button" id="btn-reset-template"></button>
          </div>
          <textarea id="markdown-input" class="markdown-input"></textarea>
        </main>
        <section class="preview-column">
          <div class="preview-scroll">
            <div class="page" id="resume-page">
              <article class="resume markdown-body" id="resume-output"></article>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;

  window.marked = {
    parse: (text) => `<p>${text}</p>`,
    setOptions: () => {},
  };
  window.DOMPurify = {
    sanitize: (html) => html,
  };
  window.MARKDOWN_CV_RESUME_URL = 'resume.md';

  window.fetch = vi.fn().mockResolvedValue({
    ok: false,
    text: async () => '',
  });
}

function loadApp() {
  const fn = new Function(appJsSource);
  fn();
}

function setTemplateAndSync(templateName) {
  const select = document.getElementById('template-select');
  select.value = templateName;
  select.dispatchEvent(new Event('change'));
}

function setAccentColorAndSync(hex) {
  const colorInput = document.getElementById('accent-color');
  const hexInput = document.getElementById('accent-hex');
  colorInput.value = hex;
  hexInput.value = hex;
  colorInput.dispatchEvent(new Event('input'));
}

function setSecondaryColorAndSync(hex) {
  const colorInput = document.getElementById('secondary-color');
  const hexInput = document.getElementById('secondary-hex');
  colorInput.value = hex;
  hexInput.value = hex;
  colorInput.dispatchEvent(new Event('input'));
}

// ——— Infrastructure ———
describe('CV Template Property Tests - Infrastructure', () => {
  it('should have generators defined', () => {
    fc.assert(fc.property(templateArb, (tmpl) => TEMPLATES.includes(tmpl)));
    fc.assert(fc.property(hexColorArb, (color) => /^#[0-9a-f]{6}$/.test(color)));
    fc.assert(fc.property(designStateArb, (state) =>
      TEMPLATES.includes(state.template)
      && /^#[0-9a-f]{6}$/.test(state.accent)
      && /^#[0-9a-f]{6}$/.test(state.secondaryColor)
    ));
  });
});

// ——— Property 1: Template class application ———
// Feature: cv-template-formats, Property 1: Template class application
// **Validates: Requirements 1.2**
describe('Property 1: Template class application', () => {
  beforeEach(() => {
    setupDOM();
    loadApp();
  });

  it('for any template, .page has exactly one matching template-{name} class', () => {
    fc.assert(fc.property(templateArb, (tmpl) => {
      setTemplateAndSync(tmpl);
      const page = document.getElementById('resume-page');
      const templateClasses = [...page.classList].filter(c => c.startsWith('template-'));
      expect(templateClasses).toEqual([`template-${tmpl}`]);
    }), { numRuns: 100 });
  });
});

// ——— Property 2: Markdown preservation on template switch ———
// Feature: cv-template-formats, Property 2: Markdown preservation on template switch
// **Validates: Requirements 1.3, 16.2**
describe('Property 2: Markdown preservation on template switch', () => {
  beforeEach(() => {
    setupDOM();
    loadApp();
  });

  it('for any markdown and template sequence, editor content is preserved', () => {
    fc.assert(fc.property(markdownArb, templateSequenceArb, (md, templates) => {
      const textarea = document.getElementById('markdown-input');
      textarea.value = md;
      textarea.dispatchEvent(new Event('input'));

      for (const tmpl of templates) {
        setTemplateAndSync(tmpl);
        expect(textarea.value).toBe(md);
      }
    }), { numRuns: 100 });
  });
});

// ——— Property 3: Accent color CSS variable applied ———
// Feature: cv-template-formats, Property 3: Accent color CSS variable applied
// **Validates: Requirements 3.6, 4.6, 5.5, 6.6, 7.6, 8.5, 9.5, 10.5, 11.5, 12.5**
describe('Property 3: Accent color CSS variable applied', () => {
  beforeEach(() => {
    setupDOM();
    loadApp();
  });

  it('for any template and hex color, --resume-accent equals the selected color', () => {
    fc.assert(fc.property(templateArb, hexColorArb, (tmpl, color) => {
      setTemplateAndSync(tmpl);
      setAccentColorAndSync(color);
      const page = document.getElementById('resume-page');
      expect(page.style.getPropertyValue('--resume-accent')).toBe(color);
    }), { numRuns: 100 });
  });
});

// ——— Property 4: Secondary color CSS variable applied ———
// Feature: cv-template-formats, Property 4: Secondary color CSS variable applied
// **Validates: Requirements 3.7, 6.7**
describe('Property 4: Secondary color CSS variable applied', () => {
  beforeEach(() => {
    setupDOM();
    loadApp();
  });

  it('for Orion/Bellatrix and any hex color, --resume-secondary-color equals the selected color', () => {
    fc.assert(fc.property(secondaryTemplateArb, hexColorArb, (tmpl, color) => {
      setTemplateAndSync(tmpl);
      setSecondaryColorAndSync(color);
      const page = document.getElementById('resume-page');
      expect(page.style.getPropertyValue('--resume-secondary-color')).toBe(color);
    }), { numRuns: 100 });
  });
});

// ——— Property 5: Control visibility per template ———
// Feature: cv-template-formats, Property 5: Control visibility per template
// **Validates: Requirements 13.1, 13.2, 13.3, 13.4, 13.5**
describe('Property 5: Control visibility per template', () => {
  beforeEach(() => {
    setupDOM();
    loadApp();
  });

  it('for any template, secondary color visible iff Orion/Bellatrix, title align visible iff Classic', () => {
    fc.assert(fc.property(templateArb, (tmpl) => {
      setTemplateAndSync(tmpl);
      const secondaryField = document.getElementById('secondary-color-field');
      const titleAlignField = document.getElementById('title-align-field');

      const expectSecondary = (tmpl === 'orion' || tmpl === 'bellatrix');
      const expectTitleAlign = (tmpl === 'classic');

      expect(secondaryField.hidden).toBe(!expectSecondary);
      expect(titleAlignField.hidden).toBe(!expectTitleAlign);
    }), { numRuns: 100 });
  });
});

// ——— Property 6: Design state round-trip persistence ———
// Feature: cv-template-formats, Property 6: Design state round-trip persistence
// **Validates: Requirements 1.5, 14.1, 14.2**
describe('Property 6: Design state round-trip persistence', () => {
  it('for any valid design state, save then load produces identical state', () => {
    fc.assert(fc.property(designStateArb, (state) => {
      setupDOM();
      loadApp();

      // Set all design state values
      document.getElementById('template-select').value = state.template;
      document.getElementById('page-size').value = state.pageSize;
      document.getElementById('title-align').value = state.titleAlign;
      document.getElementById('font-family').value = state.fontFamily;
      document.getElementById('font-scale').value = state.fontScale;
      document.getElementById('line-height').value = state.lineHeight;
      document.getElementById('section-gap').value = state.sectionGap;
      document.getElementById('accent-color').value = state.accent;
      document.getElementById('accent-hex').value = state.accent;
      document.getElementById('image-style').value = state.imageStyle;
      document.getElementById('secondary-color').value = state.secondaryColor;
      document.getElementById('secondary-hex').value = state.secondaryColor;

      // Trigger save via a change event
      document.getElementById('template-select').dispatchEvent(new Event('change'));

      // Read back from localStorage
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      const design = saved.design;

      expect(design.template).toBe(state.template);
      expect(design.pageSize).toBe(state.pageSize);
      expect(design.titleAlign).toBe(state.titleAlign);
      expect(design.fontFamily).toBe(state.fontFamily);
      expect(design.fontScale).toBe(state.fontScale);
      expect(design.lineHeight).toBe(state.lineHeight);
      expect(design.sectionGap).toBe(state.sectionGap);
      expect(design.accent).toBe(state.accent);
      expect(design.imageStyle).toBe(state.imageStyle);
      expect(design.secondaryColor).toBe(state.secondaryColor);
    }), { numRuns: 100 });
  });
});

// ——— Property 7: Secondary color retention across template switches ———
// Feature: cv-template-formats, Property 7: Secondary color retention across template switches
// **Validates: Requirements 16.3**
describe('Property 7: Secondary color retention across template switches', () => {
  beforeEach(() => {
    setupDOM();
    loadApp();
  });

  it('secondary color is retained when switching away and back to Orion/Bellatrix', () => {
    fc.assert(fc.property(secondaryTemplateArb, nonSecondaryTemplateArb, hexColorArb, (secTmpl, otherTmpl, color) => {
      // Set secondary template and color
      setTemplateAndSync(secTmpl);
      setSecondaryColorAndSync(color);

      // Verify color is set
      const secondaryInput = document.getElementById('secondary-color');
      expect(secondaryInput.value).toBe(color);

      // Switch to non-secondary template
      setTemplateAndSync(otherTmpl);

      // Switch back to secondary template
      setTemplateAndSync(secTmpl);

      // Verify color is retained
      expect(secondaryInput.value).toBe(color);
    }), { numRuns: 100 });
  });
});
