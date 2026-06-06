import { SEVERITIES } from "../shared/constants.js";
import { findLookalikeBrand } from "./lookalike.js";
import { addFinding } from "./scoring.js";
import { isSameSite, parseUrl } from "./url-utils.js";

function splitUrlTokens(url) {
  const pathTokens = url.pathname.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const queryKeyTokens = Array.from(url.searchParams.keys()).flatMap((key) =>
    key.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  );

  return new Set([...pathTokens, ...queryKeyTokens]);
}

function urlHasSuspiciousKeyword(url, rules) {
  const tokens = splitUrlTokens(url);
  return rules.suspiciousKeywords.some((keyword) => tokens.has(keyword));
}

export function analyzeLinks(pageData, findings, rules) {
  const links = (pageData.links || [])
    .map((link) => parseUrl(link.href, pageData.url))
    .filter((url) => url && ["http:", "https:"].includes(url.protocol));

  if (links.length === 0) {
    return;
  }

  const externalLinks = links.filter((url) => !isSameSite(pageData.hostname, url.hostname));
  const externalRatio = externalLinks.length / links.length;

  if (links.length >= 8 && externalRatio > 0.75) {
    addFinding(
      findings,
      "high-external-link-ratio",
      SEVERITIES.LOW,
      rules.scoring.highExternalLinkRatio,
      "Viele Links fuehren auf externe Domains."
    );
  }

  const suspiciousKeywordCount = externalLinks.filter((url) => {
    if (!urlHasSuspiciousKeyword(url, rules)) {
      return false;
    }

    return true;
  }).length;

  if (suspiciousKeywordCount >= 3) {
    addFinding(
      findings,
      "suspicious-link-keyword",
      SEVERITIES.LOW,
      rules.scoring.suspiciousLinkKeyword,
      "Mehrere Links enthalten typische Login- oder Verifizierungsbegriffe."
    );
  }

  const lookalikeLink = externalLinks.find((url) => findLookalikeBrand(url.hostname, rules.protectedBrands));

  if (lookalikeLink) {
    addFinding(
      findings,
      "link-to-lookalike-domain",
      SEVERITIES.MEDIUM,
      rules.scoring.linkToLookalikeDomain,
      `Seite verlinkt auf moegliche Lookalike-Domain: ${lookalikeLink.hostname}`
    );
  }
}
