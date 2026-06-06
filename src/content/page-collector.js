(function attachPageCollector() {
  const MAX_LINKS = 80;
  const MAX_FORMS = 20;

  function trimText(value, maxLength = 120) {
    return String(value || "").trim().slice(0, maxLength);
  }

  function collectLinks() {
    return Array.from(document.links)
      .slice(0, MAX_LINKS)
      .map((link) => ({
        href: link.href,
        text: trimText(link.textContent),
        rel: link.rel || ""
      }));
  }

  function collectFormFields(form) {
    return Array.from(form.querySelectorAll("input, textarea, select")).map((field) => ({
      tagName: field.tagName.toLowerCase(),
      type: field.getAttribute("type") || "",
      name: field.getAttribute("name") || "",
      id: field.id || "",
      autocomplete: field.getAttribute("autocomplete") || ""
    }));
  }

  function collectForms() {
    return Array.from(document.forms)
      .slice(0, MAX_FORMS)
      .map((form) => ({
        action: form.getAttribute("action") || "",
        method: (form.getAttribute("method") || "get").toLowerCase(),
        fields: collectFormFields(form)
      }));
  }

  function collectMetaRefreshValues() {
    return Array.from(document.querySelectorAll("meta[http-equiv]"))
      .filter((meta) => meta.getAttribute("http-equiv").toLowerCase() === "refresh")
      .map((meta) => trimText(meta.getAttribute("content"), 200));
  }

  window.phishingDetectorCollectPage = function collectPageData() {
    return {
      url: window.location.href,
      hostname: window.location.hostname,
      protocol: window.location.protocol,
      title: trimText(document.title),
      links: collectLinks(),
      forms: collectForms(),
      metaRefresh: collectMetaRefreshValues(),
      collectedAt: new Date().toISOString()
    };
  };
})();
