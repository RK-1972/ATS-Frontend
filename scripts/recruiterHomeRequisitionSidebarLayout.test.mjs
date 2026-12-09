import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function read(relativePath) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

const sidebar = read("src/components/recruiter-home/CockpitRequisitionSidebar.jsx");

describe("CockpitRequisitionSidebar layout (Reference UI-03)", () => {
  it("aligns to the 300px workbench band beside the left column", () => {
    assert.equal(sidebar.includes("WORKBENCH_ROW_HEIGHT"), true);
    assert.equal(sidebar.includes('height: { xs: "auto", lg: WORKBENCH_ROW_HEIGHT }'), true);
    assert.equal(sidebar.includes('alignSelf: { xs: "stretch", lg: "flex-start" }'), true);
  });

  it("pins the action row with CSS grid and scrollable metadata", () => {
    assert.equal(sidebar.includes("View All Candidates"), true);
    assert.equal(sidebar.includes("minmax(0, 1fr) auto"), true);
    assert.equal(sidebar.includes("overflowY: \"auto\""), true);
    assert.equal(sidebar.includes("pb: 1.5"), true);
  });
});