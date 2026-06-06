import { getRegistrableDomain } from "./url-utils.js";

const CONFUSABLES = {
  "0": "o",
  "1": "l",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  "$": "s"
};

export function createSkeleton(value) {
  return String(value || "")
    .toLowerCase()
    .split("")
    .map((character) => CONFUSABLES[character] || character)
    .join("");
}

export function levenshteinDistance(left, right) {
  const a = String(left || "");
  const b = String(right || "");
  const matrix = Array.from({ length: a.length + 1 }, () => []);

  for (let row = 0; row <= a.length; row += 1) matrix[row][0] = row;
  for (let column = 0; column <= b.length; column += 1) matrix[0][column] = column;

  for (let row = 1; row <= a.length; row += 1) {
    for (let column = 1; column <= b.length; column += 1) {
      const cost = a[row - 1] === b[column - 1] ? 0 : 1;
      matrix[row][column] = Math.min(
        matrix[row - 1][column] + 1,
        matrix[row][column - 1] + 1,
        matrix[row - 1][column - 1] + cost
      );
    }
  }

  return matrix[a.length][b.length];
}

export function findLookalikeBrand(pageHost, protectedBrands) {
  const pageDomain = getRegistrableDomain(pageHost);
  const pageLabel = pageDomain.split(".")[0] || "";

  for (const brand of protectedBrands) {
    const brandDomains = brand.domains.map((domain) => getRegistrableDomain(domain));

    if (brandDomains.includes(pageDomain)) {
      continue;
    }

    for (const expectedDomain of brand.domains) {
      const realDomain = getRegistrableDomain(expectedDomain);
      const realLabel = realDomain.split(".")[0] || "";

      if (pageLabel.length < 5) {
        continue;
      }

      const directDistance = levenshteinDistance(pageLabel, realLabel);
      const skeletonDistance = levenshteinDistance(createSkeleton(pageLabel), createSkeleton(realLabel));

      if (Math.min(directDistance, skeletonDistance) <= 1 || pageLabel.includes(realLabel)) {
        return {
          brandName: brand.name,
          observedDomain: pageDomain,
          expectedDomain: realDomain
        };
      }
    }
  }

  return null;
}
