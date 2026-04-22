(function () {
  "use strict";

  const STORAGE_KEY = "markdown-cv-studio:v1";

  const resumeMarkdownUrl =
    (typeof window !== "undefined" && window.MARKDOWN_CV_RESUME_URL) || "resume copy.md";

  const defaultMarkdown = `# Your resume\n\nServe this app over HTTP and ensure **${resumeMarkdownUrl}** is in the same folder, or use **Import .md**.\n`;

  async function fetchResumeMarkdown() {
    try {
      const res = await fetch(encodeURI(resumeMarkdownUrl), { cache: "no-store" });
      if (!res.ok) return null;
      const text = await res.text();
      return text.trim() ? text : null;
    } catch (_) {
      return null;
    }
  }

  const els = {
    input: document.getElementById("markdown-input"),
    output: document.getElementById("resume-output"),
    page: document.getElementById("resume-page"),
    workspace: document.querySelector(".workspace"),
    designPanel: document.getElementById("design-panel"),
    importFile: document.getElementById("import-file"),
    btnDownloadMd: document.getElementById("btn-download-md"),
    btnPrint: document.getElementById("btn-print"),
    btnReset: document.getElementById("btn-reset-template"),
    pageSize: document.getElementById("page-size"),
    titleAlign: document.getElementById("title-align"),
    fontFamily: document.getElementById("font-family"),
    fontScale: document.getElementById("font-scale"),
    fontScaleVal: document.getElementById("font-scale-val"),
    lineHeight: document.getElementById("line-height"),
    lineHeightVal: document.getElementById("line-height-val"),
    sectionGap: document.getElementById("section-gap"),
    sectionGapVal: document.getElementById("section-gap-val"),
    accentColor: document.getElementById("accent-color"),
    accentHex: document.getElementById("accent-hex"),
    imageStyle: document.getElementById("image-style"),
    templateSelect: document.getElementById("template-select"),
    secondaryColor: document.getElementById("secondary-color"),
    secondaryHex: document.getElementById("secondary-hex"),
    secondaryField: document.getElementById("secondary-color-field"),
    titleAlignField: document.getElementById("title-align-field"),
    modeTabs: document.querySelectorAll(".mode-tab"),
  };

  function preProcessMarkdown(raw) {
    return raw.replace(/\[\[blank-line\]\]/gi, '<span class="blank-line"></span>');
  }

  function render() {
    const raw = els.input.value;
    const processed = preProcessMarkdown(raw);
    let html = marked.parse(processed, { gfm: true, breaks: false });
    if (typeof DOMPurify !== "undefined") {
      html = DOMPurify.sanitize(html, {
        ADD_ATTR: ["target", "rel"],
      });
    }
    els.output.innerHTML = html;
    els.output.querySelectorAll('a[href^="http"]').forEach((a) => {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
    });
    save();
  }

  function save() {
    try {
      const data = {
        markdown: els.input.value,
        design: collectDesignState(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      /* ignore quota */
    }
  }

  function collectDesignState() {
    return {
      pageSize: els.pageSize.value,
      titleAlign: els.titleAlign.value,
      fontFamily: els.fontFamily.value,
      fontScale: els.fontScale.value,
      lineHeight: els.lineHeight.value,
      sectionGap: els.sectionGap.value,
      accent: els.accentColor.value,
      imageStyle: els.imageStyle.value,
      template: els.templateSelect.value,
      secondaryColor: els.secondaryColor.value,
    };
  }

  function applyDesignState(d) {
    if (d == null) return;
    if (d.pageSize) els.pageSize.value = d.pageSize;
    if (d.titleAlign) els.titleAlign.value = d.titleAlign;
    if (d.fontFamily) els.fontFamily.value = d.fontFamily;
    if (d.fontScale) els.fontScale.value = d.fontScale;
    if (d.lineHeight) els.lineHeight.value = d.lineHeight;
    if (d.sectionGap) els.sectionGap.value = d.sectionGap;
    if (d.accent) {
      els.accentColor.value = d.accent;
      els.accentHex.value = d.accent;
    }
    if (d.imageStyle) els.imageStyle.value = d.imageStyle;
    els.templateSelect.value = d.template || "classic";
    els.secondaryColor.value = d.secondaryColor || "#2c3e50";
    els.secondaryHex.value = d.secondaryColor || "#2c3e50";
    syncDesignToDom();
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (data.markdown) els.input.value = data.markdown;
      applyDesignState(data.design || {});
      return true;
    } catch (_) {
      return false;
    }
  }

  function updateTemplateControls() {
    const tmpl = els.templateSelect.value;
    const showSecondary = (tmpl === 'orion' || tmpl === 'bellatrix');
    const showTitleAlign = (tmpl === 'classic');
    els.secondaryField.hidden = !showSecondary;
    els.titleAlignField.hidden = !showTitleAlign;
  }

  function syncDesignToDom() {
    const scale = Number(els.fontScale.value) / 100;
    const lh = Number(els.lineHeight.value) / 100;
    const gapMul = Number(els.sectionGap.value) / 100;
    const accent = els.accentColor.value;

    // Template class switching
    els.page.classList.forEach(cls => {
      if (cls.startsWith('template-')) els.page.classList.remove(cls);
    });
    els.page.classList.add('template-' + els.templateSelect.value);

    // Secondary color CSS variable
    els.page.style.setProperty('--resume-secondary-color', els.secondaryColor.value);

    // Update control visibility
    updateTemplateControls();

    els.page.style.setProperty("--resume-font-size", 11 * scale + "pt");
    els.page.style.setProperty("--resume-line-height", String(lh));
    els.page.style.setProperty("--resume-section-gap", 1 * gapMul + "rem");
    els.page.style.setProperty("--resume-accent", accent);
    els.page.style.setProperty("--resume-title-align", els.titleAlign.value);

    const pageSize = els.pageSize.value;
    els.page.style.setProperty("--resume-max-width", pageSize === "letter" ? "215.9mm" : "210mm");
    document.documentElement.style.setProperty(
      "--print-page-size",
      pageSize === "letter" ? "letter" : "a4"
    );

    els.page.classList.remove("font-dm", "font-mono");
    if (els.fontFamily.value === "dm") els.page.classList.add("font-dm");
    if (els.fontFamily.value === "mono") els.page.classList.add("font-mono");

    els.output.classList.remove("img-square", "img-squircle", "img-circle");
    const img = els.imageStyle.value;
    els.output.classList.add("img-" + (img === "squircle" ? "squircle" : img === "circle" ? "circle" : "square"));

    els.fontScaleVal.textContent = els.fontScale.value + "%";
    els.lineHeightVal.textContent = lh.toFixed(2);
    els.sectionGapVal.textContent = (gapMul).toFixed(2).replace(/\.?0+$/, "") || "0";
  }

  function setMode(mode) {
    const isDesign = mode === "design";
    els.designPanel.hidden = !isDesign;
    els.workspace.classList.toggle("has-design-panel", isDesign);
    els.modeTabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function downloadMarkdown() {
    const blob = new Blob([els.input.value], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "resume.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      els.input.value = String(reader.result || "");
      render();
    };
    reader.readAsText(file, "UTF-8");
  }

  function normalizeHex(v) {
    v = v.trim();
    if (!/^#?[0-9a-fA-F]{3,6}$/.test(v)) return null;
    if (v[0] !== "#") v = "#" + v;
    if (v.length === 4) {
      v = "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
    }
    return v.toLowerCase();
  }

  /* Init */
  if (typeof marked !== "undefined") {
    marked.setOptions({ gfm: true });
  }

  let renderTimer;
  els.input.addEventListener("input", () => {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(render, 120);
  });

  [
    els.pageSize,
    els.titleAlign,
    els.fontFamily,
    els.fontScale,
    els.lineHeight,
    els.sectionGap,
    els.accentColor,
    els.imageStyle,
    els.templateSelect,
    els.secondaryColor,
  ].forEach((el) => {
    el.addEventListener("input", () => {
      if (el === els.accentColor) els.accentHex.value = els.accentColor.value;
      if (el === els.secondaryColor) els.secondaryHex.value = els.secondaryColor.value;
      syncDesignToDom();
      save();
    });
    el.addEventListener("change", () => {
      if (el === els.accentColor) els.accentHex.value = els.accentColor.value;
      if (el === els.secondaryColor) els.secondaryHex.value = els.secondaryColor.value;
      syncDesignToDom();
      save();
    });
  });

  els.accentHex.addEventListener("change", () => {
    const hex = normalizeHex(els.accentHex.value);
    if (hex) {
      els.accentColor.value = hex;
      els.accentHex.value = hex;
      syncDesignToDom();
      save();
    }
  });

  els.secondaryHex.addEventListener("change", () => {
    const hex = normalizeHex(els.secondaryHex.value);
    if (hex) {
      els.secondaryColor.value = hex;
      els.secondaryHex.value = hex;
      syncDesignToDom();
      save();
    }
  });

  els.modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => setMode(tab.dataset.mode));
  });

  els.importFile.addEventListener("change", (e) => {
    importFile(e.target.files && e.target.files[0]);
    e.target.value = "";
  });

  els.btnDownloadMd.addEventListener("click", downloadMarkdown);

  els.btnPrint.addEventListener("click", () => {
    syncDesignToDom();
    window.print();
  });

  els.btnReset.addEventListener("click", async () => {
    if (!confirm("Reload markdown from " + resumeMarkdownUrl + "? (Unsaved editor changes will be replaced.)")) return;
    const fromFile = await fetchResumeMarkdown();
    els.input.value = fromFile || defaultMarkdown;
    render();
  });

  async function bootstrap() {
    const restored = load();
    if (!restored) {
      const fromFile = await fetchResumeMarkdown();
      els.input.value = fromFile || defaultMarkdown;
    }
    syncDesignToDom();
    render();
    setMode("content");
  }

  bootstrap();
})();
