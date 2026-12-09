import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function read(relativePath) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

const page = read("src/pages/recruiter-home/RecruiterHomePage.jsx");

describe("RecruiterHomePage workbench layout (Reference UI-03)", () => {
  it("restores the original left stack and right sidebar arrangement", () => {
    const tableIdx = page.indexOf("<CockpitRequisitionsTable");
    const sidebarIdx = page.indexOf("<CockpitRequisitionSidebar");
    const inspectorIdx = page.indexOf("<CockpitInspectorPanel");

    assert.ok(tableIdx > inspectorIdx, "table should follow the workbench grid in the left column");
    assert.ok(sidebarIdx > tableIdx, "sidebar should sit beside the left column stack");
    assert.equal(page.includes("aria-hidden"), false);
  });

  it("avoids viewport double-capping and workbench band clipping", () => {
    assert.equal(page.includes("calc(100vh - 82px)"), false);
    assert.equal(page.includes('overflowY: "auto"'), true);
    assert.equal(page.includes('overflowX: "hidden"'), true);
    assert.equal(page.includes('overflow: "hidden"'), false);
  });
});