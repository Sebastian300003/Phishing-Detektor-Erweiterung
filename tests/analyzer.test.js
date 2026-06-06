import test from "node:test";
import assert from "node:assert/strict";
import { analyzePage } from "../src/core/analyzer.js";

function createPageData(overrides = {}) {
  return {
    url: "https://example.com/",
    hostname: "example.com",
    protocol: "https:",
    title: "Example",
    links: [],
    forms: [],
    metaRefresh: [],
    ...overrides
  };
}

test("keeps normal pages at low risk", () => {
  const result = analyzePage(createPageData());

  assert.equal(result.riskLevel, "low");
  assert.equal(result.score, 0);
  assert.deepEqual(result.findings, []);
});

test("detects a simple lookalike domain", () => {
  const result = analyzePage(
    createPageData({
      url: "https://paypa1.example/login",
      hostname: "paypa1.example"
    })
  );

  assert.equal(result.riskLevel, "medium");
  assert.equal(result.findings.some((finding) => finding.id === "lookalike-domain"), true);
});

test("does not flag known brand country domains as lookalikes", () => {
  const result = analyzePage(
    createPageData({
      url: "https://www.amazon.de/",
      hostname: "www.amazon.de"
    })
  );

  assert.equal(result.riskLevel, "low");
  assert.equal(result.findings.some((finding) => finding.id === "lookalike-domain"), false);
});

test("detects credential forms that submit to another domain", () => {
  const result = analyzePage(
    createPageData({
      forms: [
        {
          action: "https://attacker.example/collect",
          method: "post",
          fields: [{ type: "password", name: "password", id: "", autocomplete: "" }]
        }
      ]
    })
  );

  assert.equal(result.riskLevel, "medium");
  assert.equal(
    result.findings.some((finding) => finding.id === "credential-form-external-action"),
    true
  );
});

test("detects meta refresh redirects", () => {
  const result = analyzePage(
    createPageData({
      metaRefresh: ["0; url=https://example.net/login"]
    })
  );

  assert.equal(result.findings.some((finding) => finding.id === "meta-refresh"), true);
  assert.equal(result.findings.some((finding) => finding.id === "external-meta-refresh"), true);
});

test("detects pages with many external links", () => {
  const links = Array.from({ length: 10 }, (_, index) => ({
    href: `https://external-${index}.example/path`,
    text: "external",
    rel: ""
  }));

  const result = analyzePage(createPageData({ links }));

  assert.equal(result.findings.some((finding) => finding.id === "high-external-link-ratio"), true);
});

test("detects credential forms on http pages", () => {
  const result = analyzePage(
    createPageData({
      url: "http://example.com/login",
      protocol: "http:",
      forms: [
        {
          action: "/login",
          method: "post",
          fields: [{ type: "password", name: "password", id: "", autocomplete: "" }]
        }
      ]
    })
  );

  assert.equal(result.findings.some((finding) => finding.id === "credential-form-on-http-page"), true);
});

test("detects ip address hostnames", () => {
  const result = analyzePage(
    createPageData({
      url: "http://192.168.0.1/login",
      hostname: "192.168.0.1",
      protocol: "http:"
    })
  );

  assert.equal(result.findings.some((finding) => finding.id === "ip-address-hostname"), true);
});

test("detects links to lookalike domains", () => {
  const result = analyzePage(
    createPageData({
      links: [{ href: "https://paypa1.example/login", text: "PayPal login", rel: "" }]
    })
  );

  assert.equal(result.findings.some((finding) => finding.id === "link-to-lookalike-domain"), true);
});

test("does not treat benign get forms as credential forms", () => {
  const result = analyzePage(
    createPageData({
      url: "https://www.fortinet.com/de/resources/cyberglossary/url-phishing",
      hostname: "www.fortinet.com",
      forms: [
        {
          action: "/de/search",
          method: "get",
          fields: [{ type: "search", name: "q", id: "site-search", autocomplete: "" }]
        },
        {
          action: "/de/newsletter",
          method: "get",
          fields: [{ type: "email", name: "email", id: "newsletter-email", autocomplete: "email" }]
        }
      ]
    })
  );

  assert.equal(result.findings.some((finding) => finding.id === "credential-form-uses-get"), false);
});

test("allows trusted newsletter form providers without password fields", () => {
  const result = analyzePage(
    createPageData({
      url: "https://www.watchlist-internet.at/",
      hostname: "www.watchlist-internet.at",
      forms: [
        {
          action: "https://8602a4cd.sibforms.com/serve/MUIFAKE",
          method: "post",
          fields: [{ type: "email", name: "EMAIL", id: "email", autocomplete: "email" }]
        }
      ]
    })
  );

  assert.equal(
    result.findings.some((finding) => finding.id === "credential-form-external-action"),
    false
  );
});

test("does not warn on repeated security article keyword links alone", () => {
  const links = [
    "https://www.malwarebytes.com/de/phishing",
    "https://www.malwarebytes.com/de/blog/news/what-is-account-security",
    "https://www.malwarebytes.com/de/cybersecurity/learn/secure-browser",
    "https://www.malwarebytes.com/de/cybersecurity/learn/password-manager"
  ].map((href) => ({ href, text: "article", rel: "" }));

  const result = analyzePage(
    createPageData({
      url: "https://www.malwarebytes.com/de/phishing",
      hostname: "www.malwarebytes.com",
      links
    })
  );

  assert.equal(result.findings.some((finding) => finding.id === "suspicious-link-keyword"), false);
});

test("does not warn on same-site amazon account links", () => {
  const links = [
    "https://www.amazon.de/ap/signin",
    "https://www.amazon.de/gp/css/account/address/view.html",
    "https://www.amazon.de/gp/css/homepage.html?ref_=nav_account",
    "https://www.amazon.de/gp/help/customer/display.html"
  ].map((href) => ({ href, text: "amazon navigation", rel: "" }));

  const result = analyzePage(
    createPageData({
      url: "https://www.amazon.de/",
      hostname: "www.amazon.de",
      links
    })
  );

  assert.equal(result.findings.some((finding) => finding.id === "suspicious-link-keyword"), false);
});

test("does not warn on same-site account links for normal sites", () => {
  const links = [
    "https://shop.example/account",
    "https://shop.example/login",
    "https://shop.example/secure/profile",
    "https://shop.example/password/reset"
  ].map((href) => ({ href, text: "account navigation", rel: "" }));

  const result = analyzePage(
    createPageData({
      url: "https://shop.example/",
      hostname: "shop.example",
      links
    })
  );

  assert.equal(result.findings.some((finding) => finding.id === "suspicious-link-keyword"), false);
});
