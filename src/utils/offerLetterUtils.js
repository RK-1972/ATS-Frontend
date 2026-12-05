import { filterItemsBySearch } from "./workforcePlanningListFilter";

export const OFFER_LETTER_QUEUE_SEARCH_FIELDS = [
  "offerId",
  "offerNumber",
  "candidateName",
  "requisitionCode",
  "requisition_code",
  "position"
];

export function filterOfferLetterQueueBySearch(items, searchQuery) {
  return filterItemsBySearch(
    items,
    OFFER_LETTER_QUEUE_SEARCH_FIELDS,
    searchQuery
  );
}

export function formatApprovedDate(value) {
  if (!value) {
    return "—";
  }

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

export function resolveOfferLetterQueueSelection(
  selectedOfferId,
  queueItems,
  previousOfferId = null
) {
  if (
    selectedOfferId &&
    queueItems.some((item) => item.offerId === selectedOfferId)
  ) {
    return selectedOfferId;
  }

  if (
    previousOfferId &&
    queueItems.some((item) => item.offerId === previousOfferId)
  ) {
    return previousOfferId;
  }

  return queueItems[0]?.offerId || null;
}
