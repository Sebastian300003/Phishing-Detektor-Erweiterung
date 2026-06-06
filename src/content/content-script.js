(function runContentScript() {
  const MESSAGE_TYPE = "PAGE_DATA_COLLECTED";
  const SECOND_ANALYSIS_DELAY_MS = 1500;
  const OVERLAY_ID = "phishing-detektor-overlay";

  function removeWarningOverlay() {
    document.getElementById(OVERLAY_ID)?.remove();
  }

  function createTextElement(tagName, text, className) {
    const element = document.createElement(tagName);
    element.textContent = text;

    if (className) {
      element.className = className;
    }

    return element;
  }

  function showWarningOverlay(result) {
    removeWarningOverlay();

    const overlay = document.createElement("section");
    const title = createTextElement("strong", "Phishing Detektor: Hohes Risiko", "phishing-detektor-overlay__title");
    const summary = createTextElement("p", result.summary, "phishing-detektor-overlay__summary");
    const list = document.createElement("ul");
    const dismissButton = document.createElement("button");

    overlay.id = OVERLAY_ID;
    overlay.style.cssText = [
      "position:fixed",
      "z-index:2147483647",
      "top:16px",
      "right:16px",
      "max-width:360px",
      "box-sizing:border-box",
      "padding:14px",
      "border:1px solid #fecdca",
      "border-radius:8px",
      "background:#fff5f6",
      "color:#7a271a",
      "font-family:Arial,Helvetica,sans-serif",
      "font-size:14px",
      "line-height:1.35",
      "box-shadow:0 12px 30px rgba(16,24,40,.18)"
    ].join(";");

    title.style.cssText = "display:block;margin-bottom:6px;font-size:15px";
    summary.style.cssText = "margin:0 0 8px";
    list.style.cssText = "margin:0 0 10px 18px;padding:0";
    dismissButton.type = "button";
    dismissButton.textContent = "Schliessen";
    dismissButton.style.cssText = [
      "border:0",
      "border-radius:6px",
      "padding:6px 9px",
      "background:#b42318",
      "color:white",
      "font-weight:700",
      "cursor:pointer"
    ].join(";");

    for (const finding of result.findings.slice(0, 3)) {
      list.append(createTextElement("li", finding.message));
    }

    dismissButton.addEventListener("click", removeWarningOverlay);
    overlay.append(title, summary, list, dismissButton);
    document.documentElement.append(overlay);
  }

  function handleAnalysisResult(result) {
    if (result?.riskLevel === "high") {
      showWarningOverlay(result);
      return;
    }

    removeWarningOverlay();
  }

  function sendPageData() {
    if (typeof window.phishingDetectorCollectPage !== "function") {
      return;
    }

    const payload = window.phishingDetectorCollectPage();

    // Wichtig defensiv: Wir lesen nur Strukturinformationen aus, keine Werte aus Eingabefeldern.
    chrome.runtime.sendMessage({ type: MESSAGE_TYPE, payload }, (response) => {
      handleAnalysisResult(response?.result);
    });
  }

  sendPageData();

  // Viele Seiten bauen Formulare und Links nachtraeglich per JavaScript ein.
  // Der zweite Lauf ist eine einfache v1-Loesung, ohne dauerhaft die Seite zu beobachten.
  window.setTimeout(sendPageData, SECOND_ANALYSIS_DELAY_MS);
})();
