import { useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  Snackbar,
  Stack,
  Typography
} from "@mui/material";
import MailOutlineOutlinedIcon from "@mui/icons-material/MailOutlineOutlined";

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

function AwaitingLettersPage() {
  const navigate = useNavigate();
  const {
    awaitingLetters,
    selectedOfferId,
    setSelectedOfferId,
    generateOfferDocument
  } = useOutletContext();

  const [activeOfferId, setActiveOfferId] = useState(() =>
    resolveOfferLetterQueueSelection(selectedOfferId, awaitingLetters)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const filteredLetters = useMemo(
    () => filterOfferLetterQueueBySearch(awaitingLetters, searchQuery),
    [awaitingLetters, searchQuery]
  );

  const normalizedSearchQuery = normalizeOfferApprovalSearchQuery(searchQuery);

  useEffect(() => {
    setActiveOfferId((prev) =>
      resolveOfferLetterQueueSelection(selectedOfferId, awaitingLetters, prev)
    );
  }, [awaitingLetters, selectedOfferId]);

  const handleOpen = (offerId) => {
    setActiveOfferId(offerId);
    setSelectedOfferId(offerId);
  };

  const handleGenerate = async (offerId) => {
    const result = await generateOfferDocument(offerId);
    setToast({
      open: true,
      message: result?.toastMessage || "Offer letter generated successfully.",
      severity: "success"
    });
    setActiveOfferId(null);
    setSelectedOfferId(null);
    navigate("/offers/generated-letters", {
      state: { offerId }
    });
    return result;
  };

  return (
    <>
      <WorkspaceHeader
        title="Awaiting Letters"
        subtitle="Approved offers ready for offer letter generation."
        statusChip={
          <Chip
            label={`${awaitingLetters.length} awaiting letter`}
            color="warning"
            variant="outlined"
            size="small"
            sx={{ fontWeight: 600, height: 24 }}
          />
        }
      />

      {awaitingLetters.length === 0 ? (
        <EmptyState
          icon={MailOutlineOutlinedIcon}
          module="offers"
          title="No offers awaiting letters"
          description="When offers complete approval, they will appear here for letter generation."
        />
      ) : (
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, lg: 4 }}>
            <Typography variant="body2" fontWeight={700} mb={1} sx={{ fontSize: 14 }}>
              Awaiting letters queue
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
                onGenerate={handleGenerate}
              />
            </Box>
          </Grid>
        </Grid>
      )}

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default AwaitingLettersPage;
