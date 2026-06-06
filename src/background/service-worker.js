import { analyzePage } from "../core/analyzer.js";

const MESSAGE_TYPES = {
  PAGE_DATA_COLLECTED: "PAGE_DATA_COLLECTED",
  GET_CURRENT_TAB_RESULT: "GET_CURRENT_TAB_RESULT"
};

const resultsByTabId = new Map();

function getBadgeSettings(riskLevel) {
  if (riskLevel === "high") {
    return { text: "HIGH", color: "#b42318" };
  }

  if (riskLevel === "medium") {
    return { text: "WARN", color: "#b54708" };
  }

  return { text: "OK", color: "#027a48" };
}

async function updateBadge(tabId, riskLevel) {
  const badge = getBadgeSettings(riskLevel);

  await chrome.action.setBadgeText({ tabId, text: badge.text });
  await chrome.action.setBadgeBackgroundColor({ tabId, color: badge.color });
}

function analyzeAndStorePageData(tabId, pageData) {
  const result = analyzePage(pageData);

  resultsByTabId.set(tabId, result);
  updateBadge(tabId, result.riskLevel).catch((error) => {
    console.warn("Badge konnte nicht aktualisiert werden.", error);
  });

  return result;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === MESSAGE_TYPES.PAGE_DATA_COLLECTED && sender.tab?.id !== undefined) {
    const result = analyzeAndStorePageData(sender.tab.id, message.payload);
    sendResponse({ ok: true, result });
    return false;
  }

  if (message.type === MESSAGE_TYPES.GET_CURRENT_TAB_RESULT) {
    const result = resultsByTabId.get(message.tabId) || null;
    sendResponse({ ok: true, result });
    return false;
  }

  return false;
});

chrome.tabs.onRemoved.addListener((tabId) => {
  resultsByTabId.delete(tabId);
});
