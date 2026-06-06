export function parseUrl(value, baseUrl) {
  try {
    return new URL(value, baseUrl);
  } catch {
    return null;
  }
}

export function normalizeHostname(hostname) {
  return String(hostname || "")
    .trim()
    .toLowerCase()
    .replace(/\.$/, "")
    .replace(/^www\./, "");
}

export function getRegistrableDomain(hostname) {
  const parts = normalizeHostname(hostname).split(".").filter(Boolean);

  if (parts.length <= 2) {
    return parts.join(".");
  }

  return parts.slice(-2).join(".");
}

export function getSubdomainLabels(hostname) {
  const normalized = normalizeHostname(hostname);
  const registrableDomain = getRegistrableDomain(normalized);

  if (!normalized || normalized === registrableDomain) {
    return [];
  }

  return normalized.slice(0, -registrableDomain.length - 1).split(".").filter(Boolean);
}

export function getTld(hostname) {
  const parts = normalizeHostname(hostname).split(".").filter(Boolean);
  return parts.at(-1) || "";
}

export function isSameSite(leftHostname, rightHostname) {
  const left = getRegistrableDomain(leftHostname);
  const right = getRegistrableDomain(rightHostname);
  return Boolean(left && right && left === right);
}

export function isIpAddressHostname(hostname) {
  const normalized = normalizeHostname(hostname);
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(normalized);
}
