import { SEVERITIES } from "../shared/constants.js";
import { DEFAULT_RULES } from "../rules/default-rules.js";
import { analyzeForms } from "./form-checks.js";
import { analyzeLinks } from "./link-checks.js";
import { findLookalikeBrand } from "./lookalike.js";
import { addFinding, calculateScore, getRiskLevel, getSummary } from "./scoring.js";
import {
  getSubdomainLabels,
  getTld,
  isIpAddressHostname,
  normalizeHostname,
  parseUrl
} from "./url-utils.js";

function analyzeDomainStructure(pageHost, findings, rules) {
  const tld = getTld(pageHost);
  const subdomainLabels = getSubdomainLabels(pageHost);

  if (rules.suspiciousTlds.includes(tld)) {
    addFinding(
      findings,
      "suspicious-tld",
      SEVERITIES.LOW,
      rules.scoring.suspiciousTld,
      `Domain nutzt eine haeufig missbrauchte TLD: .${tld}`
    );
  }

  if (isIpAddressHostname(pageHost)) {
    addFinding(
      findings,
      "ip-address-hostname",
      SEVERITIES.MEDIUM,
      rules.scoring.ipAddressHostname,
      "Seite nutzt eine IP-Adresse statt eines normalen Domainnamens."
    );
  }

  if (pageHost.includes("xn--")) {
    addFinding(
      findings,
      "punycode-domain",
      SEVERITIES.MEDIUM,
      rules.scoring.punycodeDomain,
      "Domain enthaelt Punycode. Das kann bei internationalisierten Lookalikes vorkommen."
    );
  }

  if (subdomainLabels.length >= rules.limits.manySubdomains) {
    addFinding(
      findings,
      "many-subdomains",
      SEVERITIES.LOW,
      rules.scoring.manySubdomains,
      "Domain nutzt viele Subdomain-Ebenen. Das kann zur Verschleierung verwendet werden."
    );
  }
}

function analyzeLookalikeDomain(pageHost, findings, rules) {
  const lookalike = findLookalikeBrand(pageHost, rules.protectedBrands);

  if (!lookalike) {
    return;
  }

  addFinding(
    findings,
    "lookalike-domain",
    SEVERITIES.HIGH,
    rules.scoring.lookalikeDomain,
    `Moegliche Lookalike-Domain fuer ${lookalike.brandName}: ${lookalike.observedDomain} statt ${lookalike.expectedDomain}`
  );
}

function analyzeRedirects(pageData, findings, rules) {
  for (const refreshValue of pageData.metaRefresh || []) {
    addFinding(
      findings,
      "meta-refresh",
      SEVERITIES.MEDIUM,
      rules.scoring.metaRefresh,
      "Seite enthaelt eine Meta-Refresh-Weiterleitung."
    );

    const targetMatch = /url\s*=\s*([^;]+)/i.exec(refreshValue);
    const targetUrl = targetMatch ? parseUrl(targetMatch[1].trim(), pageData.url) : null;

    if (targetUrl && normalizeHostname(targetUrl.hostname) !== pageData.hostname) {
      addFinding(
        findings,
        "external-meta-refresh",
        SEVERITIES.MEDIUM,
        rules.scoring.externalMetaRefresh,
        `Meta-Refresh fuehrt auf eine andere Domain: ${targetUrl.hostname}`
      );
    }
  }
}

export function analyzePage(pageData, rules = DEFAULT_RULES) {
  const findings = [];
  const pageHost = normalizeHostname(pageData.hostname || parseUrl(pageData.url)?.hostname);
  const normalizedPageData = { ...pageData, hostname: pageHost };

  analyzeDomainStructure(pageHost, findings, rules);
  analyzeLookalikeDomain(pageHost, findings, rules);
  analyzeForms(normalizedPageData, findings, rules);
  analyzeRedirects(normalizedPageData, findings, rules);
  analyzeLinks(normalizedPageData, findings, rules);

  const score = calculateScore(findings);
  const riskLevel = getRiskLevel(score, rules.thresholds);

  return {
    pageUrl: pageData.url,
    riskLevel,
    score,
    summary: getSummary(riskLevel),
    findings,
    analyzedAt: new Date().toISOString()
  };
}
