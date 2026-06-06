(function initPopup() {
  const MESSAGE_TYPE = "GET_CURRENT_TAB_RESULT";
  const pageUrl = document.querySelector("#page-url");
  const riskBadge = document.querySelector("#risk-badge");
  const summaryText = document.querySelector("#summary-text");
  const analysisMeta = document.querySelector("#analysis-meta");
  const findingsList = document.querySelector("#findings-list");

  function getRiskLabel(riskLevel) {
    if (riskLevel === "high") return "HIGH";
    if (riskLevel === "medium") return "WARN";
    if (riskLevel === "low") return "OK";
    return "INFO";
  }

  function renderFindings(findings) {
    findingsList.innerHTML = "";

    if (!findings.length) {
      const item = document.createElement("li");
      item.className = "findings__empty";
      item.textContent = "Keine auffaelligen Signale gefunden.";
      findingsList.append(item);
      return;
    }

    for (const finding of findings) {
      const item = document.createElement("li");
      const severity = document.createElement("strong");
      const message = document.createElement("span");

      item.className = "finding";
      severity.textContent = finding.severity;
      message.textContent = finding.message;
      item.append(severity, message);
      findingsList.append(item);
    }
  }

  function renderResult(result) {
    const riskLevel = result?.riskLevel || "neutral";
    const analyzedAt = result?.analyzedAt ? new Date(result.analyzedAt).toLocaleTimeString("de-DE") : "-";

    pageUrl.textContent = result?.pageUrl || "Noch keine Analyse fuer diese Seite vorhanden.";
    riskBadge.textContent = getRiskLabel(riskLevel);
    riskBadge.className = `risk-badge risk-badge--${riskLevel}`;
    summaryText.textContent = result?.summary || "Lade die Seite neu, damit das Content Script Daten sammeln kann.";
    analysisMeta.textContent = `Score: ${result?.score ?? "-"} | Analyse: ${analyzedAt}`;
    renderFindings(result?.findings || []);
  }

  async function loadResultForActiveTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.id) {
      renderResult(null);
      return;
    }

    chrome.runtime.sendMessage({ type: MESSAGE_TYPE, tabId: tab.id }, (response) => {
      renderResult(response?.result || null);
    });
  }

  loadResultForActiveTab();
})();
