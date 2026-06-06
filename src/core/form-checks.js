import { SEVERITIES } from "../shared/constants.js";
import { addFinding } from "./scoring.js";
import { getRegistrableDomain, isSameSite, normalizeHostname, parseUrl } from "./url-utils.js";

const PASSWORD_HINTS = ["password", "pass", "pwd"];
const LOGIN_CONTEXT_HINTS = ["login", "signin", "sign-in", "account", "auth", "credential"];
const BENIGN_FORM_HINTS = ["search", "newsletter", "subscribe", "contact", "comment"];

function getFormText(form) {
  return [
    form.action,
    form.method,
    ...(form.fields || []).flatMap((field) => [field.type, field.name, field.id, field.autocomplete])
  ]
    .join(" ")
    .toLowerCase();
}

function formHasPasswordSignal(form) {
  return (form.fields || []).some((field) => {
    const text = `${field.type} ${field.name} ${field.id} ${field.autocomplete}`.toLowerCase();
    return field.type === "password" || PASSWORD_HINTS.some((hint) => text.includes(hint));
  });
}

function formHasLoginContext(form) {
  const text = getFormText(form);
  return LOGIN_CONTEXT_HINTS.some((hint) => text.includes(hint));
}

function formLooksBenign(form) {
  const text = getFormText(form);
  return BENIGN_FORM_HINTS.some((hint) => text.includes(hint));
}

function formLooksCredentialRelated(form) {
  if (formHasPasswordSignal(form)) {
    return true;
  }

  return formHasLoginContext(form) && !formLooksBenign(form);
}

function isTrustedExternalFormAction(actionHost, rules) {
  const actionDomain = getRegistrableDomain(actionHost);
  return (rules.trustedFormActionDomains || []).some(
    (trustedDomain) => actionDomain === trustedDomain || actionHost.endsWith(`.${trustedDomain}`)
  );
}

export function analyzeForms(pageData, findings, rules) {
  for (const form of pageData.forms || []) {
    if (!formLooksCredentialRelated(form)) {
      continue;
    }

    const actionUrl = parseUrl(form.action || pageData.url, pageData.url);
    const actionHost = normalizeHostname(actionUrl?.hostname);

    if (
      actionHost &&
      !isSameSite(pageData.hostname, actionHost) &&
      !isTrustedExternalFormAction(actionHost, rules)
    ) {
      addFinding(
        findings,
        "credential-form-external-action",
        SEVERITIES.HIGH,
        rules.scoring.credentialFormExternalAction,
        `Login-nahes Formular sendet an fremde Domain: ${actionHost}`
      );
    }

    if (pageData.protocol === "https:" && actionUrl?.protocol === "http:") {
      addFinding(
        findings,
        "insecure-form-action",
        SEVERITIES.MEDIUM,
        rules.scoring.insecureFormAction,
        "Login-nahes Formular sendet von HTTPS zu unverschluesseltem HTTP."
      );
    }

    if (pageData.protocol === "http:") {
      addFinding(
        findings,
        "credential-form-on-http-page",
        SEVERITIES.MEDIUM,
        rules.scoring.credentialFormOnHttpPage,
        "Login-nahes Formular befindet sich auf einer unverschluesselten HTTP-Seite."
      );
    }

    if (formHasPasswordSignal(form) && (form.method || "get").toLowerCase() === "get") {
      addFinding(
        findings,
        "credential-form-uses-get",
        SEVERITIES.MEDIUM,
        rules.scoring.credentialFormUsesGet,
        "Login-nahes Formular nutzt GET. Zugangsdaten koennten in der URL landen."
      );
    }
  }
}
