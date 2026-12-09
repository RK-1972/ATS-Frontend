/** Requisition Details — Suggested Matches display policy (UI only). */

export const SUGGESTED_MATCHES_MIN_MATCH_PCT = 75;

export function getSuggestedMatchPct(row) {
  const matchPct = Number(row?.match_pct);
  if (!Number.isFinite(matchPct)) {
    return null;
  }
  return matchPct;
}

export function isQualifyingSuggestedMatch(row) {
  const matchPct = getSuggestedMatchPct(row);
  return matchPct !== null && matchPct >= SUGGESTED_MATCHES_MIN_MATCH_PCT;
}

export function filterAndSortSuggestedMatches(candidates) {
  if (!Array.isArray(candidates)) {
    return [];
  }

  return candidates
    .filter(isQualifyingSuggestedMatch)
    .sort((left, right) => getSuggestedMatchPct(right) - getSuggestedMatchPct(left));
}