import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  filterItemsBySearch,
  normalizeWorkforceSearchQuery
} from "../src/utils/workforcePlanningListFilter.js";

const OFFER_PENDING_APPROVAL_SEARCH_FIELDS = [
  "offerId",
  "candidateName",
  "candidate_name",
  "requisitionCode",
  "requisition_code",
  "currentApprovalStep",
  "currentApproverRole",
  "positionTitle",
  "position_title",
  "businessUnit",
  "business_unit",
  "department"
];

const sampleQueue = [
  {
    offerId: "OFF-2026-014",
    candidateName: "Jane Candidate",
    requisitionCode: "REQ-2026-1303",
    currentApprovalStep: "L2 Finance"
  },
  {
    offerId: "OFF-2026-015",
    candidateName: "John Smith",
    requisitionCode: "REQ-2026-1400",
    currentApprovalStep: "HM Review"
  }
];

function filterPendingApprovalQueueBySearch(queue, searchQuery) {
  return filterItemsBySearch(
    queue,
    OFFER_PENDING_APPROVAL_SEARCH_FIELDS,
    searchQuery
  );
}

describe("filterPendingApprovalQueueBySearch", () => {
  it("returns full queue when search is empty", () => {
    assert.equal(filterPendingApprovalQueueBySearch(sampleQueue, "").length, 2);
  });

  it("filters by offer id, candidate name, and requisition", () => {
    assert.equal(
      filterPendingApprovalQueueBySearch(sampleQueue, "1303").length,
      1
    );
    assert.equal(
      filterPendingApprovalQueueBySearch(sampleQueue, "jane")[0].offerId,
      "OFF-2026-014"
    );
    assert.equal(
      filterPendingApprovalQueueBySearch(sampleQueue, "finance").length,
      1
    );
  });

  it("normalizes search query", () => {
    assert.equal(normalizeWorkforceSearchQuery("  OFF "), "off");
  });
});

const OFFER_STATUS_QUEUE_SEARCH_FIELDS = [
  "offerId",
  "candidateName",
  "candidate_name",
  "requisitionCode",
  "requisition_code",
  "positionTitle",
  "position_title"
];

function filterOfferStatusQueueBySearch(queue, searchQuery) {
  return filterItemsBySearch(
    queue,
    OFFER_STATUS_QUEUE_SEARCH_FIELDS,
    searchQuery
  );
}

const OFFER_LETTER_QUEUE_SEARCH_FIELDS = [
  "offerId",
  "offerNumber",
  "candidateName",
  "requisitionCode",
  "requisition_code",
  "position"
];

function filterOfferLetterQueueBySearch(items, searchQuery) {
  return filterItemsBySearch(
    items,
    OFFER_LETTER_QUEUE_SEARCH_FIELDS,
    searchQuery
  );
}

describe("filterOfferStatusQueueBySearch", () => {
  it("filters offer status queues by id, candidate, and requisition", () => {
    assert.equal(
      filterOfferStatusQueueBySearch(sampleQueue, "REQ-2026-1400").length,
      1
    );
    assert.equal(
      filterOfferStatusQueueBySearch(sampleQueue, "smith")[0].offerId,
      "OFF-2026-015"
    );
  });
});

describe("filterOfferLetterQueueBySearch", () => {
  const letterQueue = [
    {
      offerId: "OFF-2026-100",
      offerNumber: "OFF-2026-100",
      candidateName: "Alex Lee",
      requisitionCode: "REQ-2026-2001",
      position: "Engineer"
    }
  ];

  it("filters letter queue items", () => {
    assert.equal(
      filterOfferLetterQueueBySearch(letterQueue, "alex").length,
      1
    );
    assert.equal(
      filterOfferLetterQueueBySearch(letterQueue, "2001").length,
      1
    );
    assert.equal(
      filterOfferLetterQueueBySearch(letterQueue, "missing").length,
      0
    );
  });
});
