import { useEffect, useMemo, useState } from "react";
import { useLocation, useOutletContext } from "react-router-dom";

import {
  Box,
  Button,
  Chip,
  Grid,
  Stack,
  Typography
} from "@mui/material";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";

import {
  EmptyState,
  WorkspaceHeader
} from "@/components/enterprise";
import OfferLetterQueueCard from "@/components/offer-letters/OfferLetterQueueCard";
import OfferLetterWorkspacePanel from "@/components/offer-letters/OfferLetterWorkspacePanel";
import ConfigSurface from "@/components/platform-config/ConfigSurface";
import WorkforcePlanningSectionSearch from "@/components/workforce-planning/WorkforcePlanningSectionSearch";
import { normalizeOfferApprovalSearchQuery } from "@/utils/offerApprovalUtils";
import {
  filterOfferLetterQueueBySearch,
  resolveOfferLetterQueueSelection
} from "@/utils/offerLetterUtils";
import {
  OFFER_DETAIL_SCROLL_SX,
  WORKFORCE_PLANNING_QUEUE_SCROLL_SX
} from "@/utils/workforcePlanningListFilter";

function GeneratedLettersPage() {
  const location = useLocation();
  const {
    generatedLetters,
    selectedOfferId,
    setSelectedOfferId
  } = useOutletContext();

  const [activeOfferId, setActiveOfferId] = useState(() =>
    resolveOfferLetterQueueSelection(selectedOfferId, generatedLetters)
  );
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLetters = useMemo(
    () => filterOfferLetterQueueBySearch(generatedLetters, searchQuery),
    [generatedLetters, searchQuery]
  );

  const normalizedSearchQuery = normalizeOfferApprovalSearchQuery(searchQuery);

  useEffect(() => {
    if (location.state?.offerId) {
      setActiveOfferId(location.state.offerId);
      setSelectedOfferId(location.state.offerId);
      return;
    }

    setActiveOfferId((prev) =>
      resolveOfferLetterQueueSelection(selectedOfferId, generatedLetters, prev)
    );
  }, [generatedLetters, location.state?.offerId, selectedOfferId, setSelectedOfferId]);

  const handleOpen = (offerId) => {
    setActiveOfferId(offerId);
    setSelectedOfferId(offerId);
  };

  return (
    <>
      <WorkspaceHeader
        title="Generated Letters"
        subtitle="Offers with generated offer letter DOCX files."
        statusChip={
          <Chip
            label={`${generatedLetters.length} generated`}
            color="success"
            variant="outlined"
            size="small"
            sx={{ fontWeight: 600, height: 24 }}
          />
        }
      />

      {generatedLetters.length === 0 ? (
        <EmptyState
          icon={MarkEmailReadOutlinedIcon}
          module="offers"
          title="No generated letters"
          description="Generated offer letter DOCX files will appear here after successful document merge."
        />
      ) : (
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, lg: 4 }}>
            <Typography variant="body2" fontWeight={700} mb={1} sx={{ fontSize: 14 }}>
              Generated letters queue
            </Typography>

            <WorkforcePlanningSectionSearch
              label="Search offer queue"
              placeholder="Offer ID, candidate, requisition, approval step…"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              onClear={() => setSearchQuery("")}
            />

            <Box sx={{ ...WORKFORCE_PLANNING_QUEUE_SCROLL_SX, mt: 1.5 }}>
              {filteredLetters.length === 0 ? (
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
                  {filteredLetters.map((item) => (
                    <OfferLetterQueueCard
                      key={item.offerId}
                      item={item}
                      selected={item.offerId === activeOfferId}
                      onOpen={handleOpen}
                    />
                  ))}
                </Stack>
              )}
            </Box>
          </Grid>

          <Grid size={{ xs: 12, lg: 8 }}>
            <Box sx={OFFER_DETAIL_SCROLL_SX}>
              <OfferLetterWorkspacePanel
                offerId={activeOfferId}
                readOnly
              />
            </Box>
          </Grid>
        </Grid>
      )}
    </>
  );
}

export default GeneratedLettersPage;
