import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { REQUISITION_STATUS } from "../src/constants/requisitionStatus.js";
import {
  mapRequisitionLifecycleDisplayStatus,
  mapRequisitionLifecycleLabel,
  mapRequisitionPriorityDisplayLabel,
  resolveRequisitionPriorityRaw
} from "../src/utils/recruiterHomeRequisitionDisplayUtils.js";

describe("recruiterHomeRequisitionDisplayUtils", () => {
  describe("mapRequisitionLifecycleLabel", () => {
    it("maps approved/open requisitions to Active", () => {
      assert.equal(mapRequisitionLifecycleLabel(REQUISITION_STATUS.APPROVED), "Active");
      assert.equal(mapRequisitionLifecycleLabel(REQUISITION_STATUS.OPEN), "Active");
    });

    it("maps pending workflow statuses to Pending Approval", () => {
      assert.equal(mapRequisitionLifecycleLabel(REQUISITION_STATUS.PENDING_LEVEL_1), "Pending Approval");
      assert.equal(mapRequisitionLifecycleLabel(REQUISITION_STATUS.CLARIFICATION_REQUESTED), "Pending Approval");
    });

    it("maps closed and hold statuses", () => {
      assert.equal(mapRequisitionLifecycleLabel(REQUISITION_STATUS.CLOSED_FILLED), "Closed");
      assert.equal(mapRequisitionLifecycleLabel(REQUISITION_STATUS.CLOSED_CANCELLED), "Cancelled");
      assert.equal(mapRequisitionLifecycleLabel("On Hold"), "On Hold");
    });
  });

  describe("mapRequisitionLifecycleDisplayStatus", () => {
    it("does not promote operational risk to URGENT in status", () => {
      assert.equal(mapRequisitionLifecycleDisplayStatus(REQUISITION_STATUS.APPROVED), "ACTIVE");
      assert.notEqual(mapRequisitionLifecycleDisplayStatus(REQUISITION_STATUS.APPROVED), "URGENT");
    });

    it("uppercases lifecycle labels for chips", () => {
      assert.equal(mapRequisitionLifecycleDisplayStatus("On Hold"), "ON HOLD");
    });
  });

  describe("priority", () => {
    it("reads priority_level before legacy priority", () => {
      assert.equal(resolveRequisitionPriorityRaw({ priority_level: "Low", priority: "High" }), "Low");
      assert.equal(resolveRequisitionPriorityRaw({ priority: "High" }), "High");
    });

    it("maps master data values to display labels", () => {
      assert.equal(mapRequisitionPriorityDisplayLabel("Urgent"), "Urgent");
      assert.equal(mapRequisitionPriorityDisplayLabel("High"), "High");
      assert.equal(mapRequisitionPriorityDisplayLabel("Medium"), "Normal");
      assert.equal(mapRequisitionPriorityDisplayLabel("Low"), "Low");
      assert.equal(mapRequisitionPriorityDisplayLabel(null), "Normal");
    });
  });
});