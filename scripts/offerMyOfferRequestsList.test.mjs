import assert from "node:assert/strict";
import { describe, it } from "node:test";

/**
 * Minimal harness mirroring offerApprovalUtils RELEASE_OFFER list rules.
 */
function isOfferOwnedByUser(offer, user = {}) {
  const creator = String(user.full_name || user.email_id || "").trim();
  const employeeCode = String(user.employee_code || "").trim();
  const createdBy = String(offer.createdBy || offer.created_by || "").trim();
  const recruiterId = String(offer.recruiterId || offer.recruiter_id || "").trim();

  return (
    (creator && (createdBy === creator || recruiterId === creator))
    || (employeeCode && (recruiterId === employeeCode || createdBy === employeeCode))
  );
}

function isAdminRole(user = {}) {
  return String(user.role_name || user.roleName || "").trim() === "Admin";
}

function isCandidatePortalAcceptanceChannel(offer = {}) {
  const channel = String(
    offer.candidateAcceptanceChannel || offer.candidate_acceptance_channel || ""
  )
    .trim()
    .toLowerCase();

  return channel === "candidate portal";
}

function isReleaseHolderPortalAcceptanceOffer(bundle, offer, user) {
  if (!offer.candidateAcceptanceRecordAvailable) {
    return false;
  }

  if (isOfferOwnedByUser(offer, user)) {
    return true;
  }

  if (isAdminRole(user)) {
    return false;
  }

  if (bundle?.viewer?.includeReleaseOfferAcceptanceInMyRequests === true) {
    return true;
  }

  return isCandidatePortalAcceptanceChannel(offer);
}

function buildMyOfferRequestsListHarness(bundle, user) {
  return (bundle?.offers || []).filter(
    (offer) =>
      isOfferOwnedByUser(offer, user)
      || isReleaseHolderPortalAcceptanceOffer(bundle, offer, user)
  );
}

const LIVE_RENDER_OFFER = {
  offerId: "OFF-2026-10254",
  candidateName: "Raghu Karanik",
  candidateId: 1103,
  offerStatus: "Accepted",
  requisitionCode: "REQ-2026-1305",
  recruiterId: "lifeline127@gmail.com",
  candidateAcceptanceRecordAvailable: true,
  candidateAcceptanceChannel: "Candidate Portal",
  candidateAcceptanceStatus: "Accepted"
};

const SURESH_NAYAK = {
  employee_code: "SN-RELEASE-01",
  full_name: "Suresh Nayak",
  role_name: "Recruiter",
  email_id: "suresh.nayak@igs.com"
};

describe("My Offer Requests — OFF-2026-10254 live API shape", () => {
  it("shows Raghu Karanik Accepted offer when viewer flag is true", () => {
    const visible = buildMyOfferRequestsListHarness(
      {
        offers: [LIVE_RENDER_OFFER],
        viewer: { includeReleaseOfferAcceptanceInMyRequests: true }
      },
      SURESH_NAYAK
    );

    assert.equal(visible.length, 1);
    assert.equal(visible[0].offerId, "OFF-2026-10254");
    assert.equal(visible[0].candidateName, "Raghu Karanik");
    assert.equal(visible[0].offerStatus, "Accepted");
  });

  it("shows portal acknowledgement without viewer flag when channel is Candidate Portal", () => {
    const visible = buildMyOfferRequestsListHarness(
      { offers: [LIVE_RENDER_OFFER] },
      SURESH_NAYAK
    );

    assert.equal(visible.length, 1);
    assert.equal(visible[0].offerId, "OFF-2026-10254");
  });

  it("does not show non-owned staff-accepted offers without acknowledgement PDF", () => {
    const visible = buildMyOfferRequestsListHarness(
      {
        offers: [
          {
            offerId: "OFF-STAFF-ACCEPT-1",
            offerStatus: "Accepted",
            recruiterId: "other.recruiter@igs.com",
            candidateAcceptanceRecordAvailable: false
          }
        ]
      },
      SURESH_NAYAK
    );

    assert.equal(visible.length, 0);
  });
});