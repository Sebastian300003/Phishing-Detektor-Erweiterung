export const DEFAULT_RULES = {
  protectedBrands: [
    { name: "PayPal", domains: ["paypal.com", "paypal.de"] },
    { name: "Google", domains: ["google.com", "accounts.google.com"] },
    { name: "Amazon", domains: ["amazon.com", "amazon.de"] },
    { name: "Microsoft", domains: ["microsoft.com", "login.microsoftonline.com"] },
    { name: "Apple", domains: ["apple.com", "icloud.com"] }
  ],
  suspiciousTlds: ["zip", "mov", "top", "xyz", "click", "work"],
  suspiciousKeywords: ["login", "signin", "verify", "account", "secure", "password"],
  trustedFormActionDomains: ["sibforms.com", "list-manage.com", "hubspot.com", "hsforms.com"],
  limits: {
    manySubdomains: 3
  },
  scoring: {
    lookalikeDomain: 55,
    suspiciousTld: 15,
    ipAddressHostname: 25,
    punycodeDomain: 25,
    manySubdomains: 10,
    credentialFormExternalAction: 45,
    insecureFormAction: 25,
    credentialFormOnHttpPage: 30,
    credentialFormUsesGet: 20,
    metaRefresh: 20,
    externalMetaRefresh: 25,
    highExternalLinkRatio: 15,
    suspiciousLinkKeyword: 10,
    linkToLookalikeDomain: 25
  },
  thresholds: {
    medium: 30,
    high: 65
  }
};
