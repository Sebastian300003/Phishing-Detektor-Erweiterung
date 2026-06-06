import { RISK_LEVELS } from "../shared/constants.js";

export function addFinding(findings, id, severity, score, message) {
  findings.push({ id, severity, score, message });
}

export function calculateScore(findings) {
  return findings.reduce((total, finding) => total + finding.score, 0);
}

export function getRiskLevel(score, thresholds) {
  if (score >= thresholds.high) return RISK_LEVELS.HIGH;
  if (score >= thresholds.medium) return RISK_LEVELS.MEDIUM;
  return RISK_LEVELS.LOW;
}

export function getSummary(riskLevel) {
  if (riskLevel === RISK_LEVELS.HIGH) {
    return "Hohe Gefahr: Seite genau pruefen und keine Zugangsdaten eingeben.";
  }

  if (riskLevel === RISK_LEVELS.MEDIUM) {
    return "Auffaellige Signale gefunden: Links und Formulare vor Nutzung pruefen.";
  }

  return "Keine starken Phishing-Signale gefunden. Trotzdem wachsam bleiben.";
}
