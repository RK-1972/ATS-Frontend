import { useEffect, useMemo, useState } from "react";

import { Box, Button, Chip, Grid, Stack, Typography } from "@mui/material";

import {
  EmptyState,
  WorkspaceHeader
} from "@/components/enterprise";
import ConfigSurface from "@/components/platform-config/ConfigSurface";
import WorkforcePlanningSectionSearch from "@/components/workforce-planning/WorkforcePlanningSectionSearch";
import {
  filterOfferStatusQueueBySearch,
  normalizeOfferApprovalSearchQuery
} from "@/utils/offerApprovalUtils";
import {
  OFFER_DETAIL_SCROLL_SX,
  WORKFORCE_PLANNING_QUEUE_SCROLL_SX
} from "@/utils/workforcePlanningListFilter";
import OfferApprovalQueueCard from "./OfferApprovalQueueCard";
import OfferWorkspaceDetailPanel from "./OfferWorkspaceDetailPanel";

function OfferStatusWorkspacePage({
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  module = "offers",
  statusChipLabel,
  offers = [],
  queueSectionLabel,
  onRelease,
  onAccept,
  onNegotiate,
  onRevise,
  onWithdraw,
  onAdminReleaseToTalentPool,
  onCorrectPendingApproval,
  onAmendApproved,
  onSubmitClarification,
  loggedInUser = null,
  busy = false,
  initialOfferId = null
}) {
  const [selectedOfferId, setSelectedOfferId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredOffers = useMemo(
    () => filterOfferStatusQueueBySearch(offers, searchQuery),
    [offers, searchQuery]
  );

  const normalizedSearchQuery = normalizeOfferApprovalSearchQuery(searchQuery);
  const sectionLabel = queueSectionLabel ?? title;

  useEffect(() => {
    if (!initialOfferId) {
      return;
    }

    if (offers.some((item) => item.offerId === initialOfferId)) {
      setSelectedOfferId(initialOfferId);
    }
  }, [initialOfferId, offers]);

  const activeOfferId = useMemo(() => {
    if (selectedOfferId && offers.some((item) => item.offerId === selectedOfferId)) {
      return selectedOfferId;
    }
    return offers[0]?.offerId || null;
  }, [offers, selectedOfferId]);

  const selectedOffer = useMemo(
    () => offers.find((item) => item.offerId === activeOfferId) || null,
    [offers, activeOfferId]
  );

  const Icon = emptyIcon;

  return (
    <>
      <WorkspaceHeader
        title={title}
        subtitle={subtitle}
        statusChip={
          <Chip
            label={statusChipLabel(offers.length)}
            color="primary"
            variant="outlined"
            size="small"
            sx={{ fontWeight: 600, height: 24 }}
          />
        }
      />

      {offers.length === 0 ? (
        <EmptyState
          icon={Icon}
          module={module}
          title={emptyTitle}
          description={emptyDescription}
        />
      ) : (
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, lg: 4 }}>
            <Typography variant="body2" fontWeight={700} mb={1} sx={{ fontSize: 14 }}>
              {sectionLabel}
            </Typography>

            <WorkforcePlanningSectionSearch
              label="Search offer queue"
              placeholder="Offer ID, candidate, requisition, approval step…"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              onClear={() => setSearchQuery("")}
            />

            <Box sx={{ ...WORKFORCE_PLANNING_QUEUE_SCROLL_SX, mt: 1.5 }}>
              {filteredOffers.length === 0 ? (
                <ConfigSurface sx={{ p: 2, textAlign: "center" }}>
                  <Typography variant="body2" color="text.secondary">
                    {normalizedSearchQuery
                      ? "No offers match your search. Try different keywords or clear the search."
                      : "No offers to display."}
                  </Typography>
                  {normalizedSearchQuery ? (
                    <Button
                      size="small"
                      onClick={() => setSearchQuery("")}
                      sx={{ mt: 1.5, textTransform: "none", fontWeight: 600 }}
                    >
                      Clear search
                    </Button>
                  ) : null}
                </ConfigSurface>
              ) : (
                <Stack spacing={1}>
                  {filteredOffers.map((offer) => (
                    <OfferApprovalQueueCard
                      key={offer.offerId}
                      offer={offer}
                      selected={offer.offerId === activeOfferId}
                      onClick={() => setSelectedOfferId(offer.offerId)}
                    />
                  ))}
                </Stack>
              )}
            </Box>
          </Grid>

          <Grid size={{ xs: 12, lg: 8 }}>
            <Box sx={OFFER_DETAIL_SCROLL_SX}>
              <OfferWorkspaceDetailPanel
                offer={selectedOffer}
                onRelease={onRelease}
                onAccept={onAccept}
                onNegotiate={onNegotiate}
                onRevise={onRevise}
                onWithdraw={onWithdraw}
                onAdminReleaseToTalentPool={onAdminReleaseToTalentPool}
                onCorrectPendingApproval={onCorrectPendingApproval}
                onAmendApproved={onAmendApproved}
                onSubmitClarification={onSubmitClarification}
                loggedInUser={loggedInUser}
                busy={busy}
              />
            </Box>
          </Grid>
        </Grid>
      )}
    </>
  );
}

export default OfferStatusWorkspacePage;