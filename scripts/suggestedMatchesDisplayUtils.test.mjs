import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  SUGGESTED_MATCHES_MIN_MATCH_PCT,
  filterAndSortSuggestedMatches,
  getSuggestedMatchPct,
  isQualifyingSuggestedMatch
} from "../src/utils/suggestedMatchesDisplayUtils.js";

function row(matchPct, extra = {}) {
  return { candidate_id: `c-${matchPct}`, match_pct: matchPct, ...extra };
}

describe("suggestedMatchesDisplayUtils", () => {
  it("uses 75% as the inclusive minimum threshold", () => {
    assert.equal(SUGGESTED_MATCHES_MIN_MATCH_PCT, 75);
  });

  describe("isQualifyingSuggestedMatch", () => {
    it("includes match percentages from 75% through 100%", () => {
      assert.equal(isQualifyingSuggestedMatch(row(100)), true);
      assert.equal(isQualifyingSuggestedMatch(row(95)), true);
      assert.equal(isQualifyingSuggestedMatch(row(85)), true);
      assert.equal(isQualifyingSuggestedMatch(row(75)), true);
    });

    it("excludes below 75%, zero, and invalid percentages", () => {
      assert.equal(isQualifyingSuggestedMatch(row(74)), false);
      assert.equal(isQualifyingSuggestedMatch(row(50)), false);
      assert.equal(isQualifyingSuggestedMatch(row(0)), false);
      assert.equal(isQualifyingSuggestedMatch(row(null)), false);
      assert.equal(isQualifyingSuggestedMatch(row(undefined)), false);
      assert.equal(isQualifyingSuggestedMatch(row("")), false);
      assert.equal(isQualifyingSuggestedMatch(row("n/a")), false);
    });
  });

  describe("filterAndSortSuggestedMatches", () => {
    it("filters and sorts by numeric match_pct descending", () => {
      const input = [
        row(75),
        row(74),
        row(100),
        row(50),
        row(85),
        row(0),
        row(null),
        row(95)
      ];

      const ordered = filterAndSortSuggestedMatches(input);
      assert.deepEqual(
        ordered.map((candidate) => getSuggestedMatchPct(candidate)),
        [100, 95, 85, 75]
      );
    });

    it("returns an empty array for non-array input", () => {
      assert.deepEqual(filterAndSortSuggestedMatches(null), []);
    });
  });
});