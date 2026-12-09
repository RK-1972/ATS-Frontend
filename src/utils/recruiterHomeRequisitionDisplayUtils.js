import { REQUISITION_STATUS } from "../constants/requisitionStatus.js";

/**
 * Maps req_status to recruiter-dashboard lifecycle labels (title case).
 */
export function mapRequisitionLifecycleLabel(reqStatus) {
  const raw = String(reqStatus || "").trim();
  const lower = raw.toLowerCase();

  if (!raw || raw === "—") return "—";
  if (lower.includes("draft")) return "Draft";
  if (lower.includes("hold") || lower.includes("pause")) return "On Hold";
  if (raw === REQUISITION_STATUS.CLOSED_FILLED) return "Closed";
  if (raw === REQUISITION_STATUS.CLOSED_CANCELLED) return "Cancelled";
  if (raw === REQUISITION_STATUS.REJECTED) return "Cancelled";
  if (
    raw === REQUISITION_STATUS.PENDING_LEVEL_1
    || raw === REQUISITION_STATUS.PENDING_LEVEL_2
    || raw === REQUISITION_STATUS.CLARIFICATION_REQUESTED
  ) {
    return "Pending Approval";
  }
  if (
    raw === REQUISITION_STATUS.APPROVED
    || raw === REQUISITION_STATUS.OPEN
    || lower.includes("approved")
    || lower === "open"
  ) {
    return "Active";
  }

  return raw;
}

/** Uppercase chip label for cockpit status column and sidebar. */
export function mapRequisitionLifecycleDisplayStatus(reqStatus) {
  const label = mapRequisitionLifecycleLabel(reqStatus);
  if (label === "—") return "—";
  if (label === "On Hold") return "ON HOLD";
  if (label === "Pending Approval") return "PENDING APPROVAL";
  return label.toUpperCase();
}

/** Source field: API priority_level, then legacy priority on the requisition row. */
export function resolveRequisitionPriorityRaw(req) {
  const level = req?.priority_level;
  const legacy = req?.priority;
  const value = level != null && String(level).trim() !== "" ? level : legacy;
  if (value == null || String(value).trim() === "") return null;
  return String(value).trim();
}

/**
 * Display label for requisition priority (Urgent / High / Normal / Low).
 * Does not derive priority from pipeline risk or SLA heuristics.
 */
export function mapRequisitionPriorityDisplayLabel(priorityRaw) {
  if (priorityRaw == null || String(priorityRaw).trim() === "") return "Normal";

  const lower = String(priorityRaw).trim().toLowerCase();
  if (lower === "urgent") return "Urgent";
  if (lower === "high") return "High";
  if (lower === "medium" || lower === "normal") return "Normal";
  if (lower === "low") return "Low";

  return String(priorityRaw).trim();
}