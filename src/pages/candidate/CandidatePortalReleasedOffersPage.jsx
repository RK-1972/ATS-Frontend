import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  Stack,
  Typography
} from "@mui/material";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";

import AppHeader from "../../components/layout/AppHeader";
import OptalynxLoader from "../../components/OptalynxLoader";
import CandidateOfferSignatureDialog from "../../components/candidate/CandidateOfferSignatureDialog";
import { EmptyState, EnterpriseSurface } from "@/components/enterprise";
import candidatePortalClient from "../../api/clients/candidatePortalClient";
import { formatCurrency } from "../../utils/formatCurrency";

function formatPortalCtc(offer) {
  const amount = Number(offer?.offered_ctc);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  const currency = String(offer?.currency || "INR").trim().toUpperCase();

  if (currency === "INR") {
    return formatCurrency(amount);
  }

  return `${currency} ${amount.toLocaleString("en-IN")}`;
}

function formatPortalOfferDate(value) {
  if (!value) {
    return "—";
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function CandidatePortalReleasedOffersPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [offers, setOffers] = useState([]);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [acceptDialogOpen, setAcceptDialogOpen] = useState(false);
  const [acceptSubmitting, setAcceptSubmitting] = useState(false);
  const [declineDialogOpen, setDeclineDialogOpen] = useState(false);
  const [declineSubmitting, setDeclineSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const loadOffers = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await candidatePortalClient.listReleasedOffers();
      const rows = Array.isArray(response?.data) ? response.data : [];
      setOffers(rows);
    } catch (error) {
      setOffers([]);
      setErrorMessage(error.response?.data?.message || "Failed to load your offers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const response = await candidatePortalClient.listReleasedOffers();
        const rows = Array.isArray(response?.data) ? response.data : [];
        if (active) {
          setOffers(rows);
        }
      } catch (error) {
        if (active) {
          setOffers([]);
          setErrorMessage(error.response?.data?.message || "Failed to load your offers.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  const openAcceptDialog = (offer) => {
    setSelectedOffer(offer);
    setAcceptDialogOpen(true);
    setSuccessMessage("");
  };

  const handleAcceptSubmit = async (payload) => {
    if (!selectedOffer?.offer_id) {
      return;
    }

    setAcceptSubmitting(true);

    try {
      const response = await candidatePortalClient.acceptReleasedOffer(
        selectedOffer.offer_id,
        payload
      );
      setAcceptDialogOpen(false);
      setSelectedOffer(null);
      setSuccessMessage(response?.message || "Offer accepted successfully.");
      await loadOffers();
    } catch (error) {
      setAcceptSubmitting(false);
      throw error;
    }

    setAcceptSubmitting(false);
  };

  const openDeclineDialog = (offer) => {
    setSelectedOffer(offer);
    setDeclineDialogOpen(true);
    setSuccessMessage("");
  };

  const handleDeclineConfirm = async () => {
    if (!selectedOffer?.offer_id) {
      return;
    }

    setDeclineSubmitting(true);

    try {
      const response = await candidatePortalClient.declineReleasedOffer(selectedOffer.offer_id);
      setDeclineDialogOpen(false);
      setSelectedOffer(null);
      setSuccessMessage(response?.message || "Offer declined.");
      await loadOffers();
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Failed to decline offer.");
    } finally {
      setDeclineSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppHeader />

      <Container maxWidth="md" sx={{ py: { xs: 2, sm: 3 } }}>
        <Stack spacing={2.5}>
          <Button
            startIcon={<ArrowBackOutlinedIcon />}
            onClick={() => navigate("/candidate/workspace")}
            sx={{ alignSelf: "flex-start", textTransform: "none", fontWeight: 600 }}
          >
            Back to workspace
          </Button>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <LocalOfferOutlinedIcon color="primary" />
            <Typography variant="h5" fontWeight={700} color="primary.main">
              Your offers
            </Typography>
          </Stack>

          <Typography variant="body2" color="text.secondary">
            Review released offer summaries below. You can accept an offer with a signed
            acknowledgement or decline an offer you do not intend to join.
          </Typography>

          {successMessage ? <Alert severity="success">{successMessage}</Alert> : null}

          {loading ? (
            <OptalynxLoader message="Loading offers…" />
          ) : errorMessage ? (
            <Alert severity="error">{errorMessage}</Alert>
          ) : offers.length === 0 ? (
            <EmptyState
              title="No released offers"
              description="When an authorized recruiter releases an offer to your portal, it will appear here."
            />
          ) : (
            <Grid container spacing={2}>
              {offers.map((offer) => (
                <Grid key={offer.offer_id} size={{ xs: 12 }}>
                  <EnterpriseSurface>
                    <Stack spacing={1.25}>
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        <Typography variant="overline" color="text.secondary">
                          {offer.requisition_code || "Requisition"} · {offer.offer_id}
                        </Typography>
                        {offer.offer_status === "Accepted" ? (
                          <Chip label="Accepted" size="small" color="success" variant="outlined" />
                        ) : null}
                        {offer.offer_status === "Declined" ? (
                          <Chip label="Declined" size="small" color="error" variant="outlined" />
                        ) : null}
                      </Stack>
                      <Typography variant="subtitle1" fontWeight={700}>
                        {offer.position_title || "Offered position"}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Offered CTC:</strong> {formatPortalCtc(offer)}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Offer date:</strong> {formatPortalOfferDate(offer.offer_date)}
                      </Typography>
                      {offer.accepted_on ? (
                        <Typography variant="body2">
                          <strong>Accepted on:</strong> {formatPortalOfferDate(offer.accepted_on)}
                        </Typography>
                      ) : null}
                      {offer.declined_on ? (
                        <Typography variant="body2">
                          <strong>Declined on:</strong> {formatPortalOfferDate(offer.declined_on)}
                        </Typography>
                      ) : null}
                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ pt: 1 }}>
                        {offer.can_accept ? (
                          <Button
                            variant="contained"
                            size="small"
                            sx={{ textTransform: "none" }}
                            onClick={() => openAcceptDialog(offer)}
                          >
                            Accept
                          </Button>
                        ) : null}
                        {offer.can_decline ? (
                          <Button
                            variant="outlined"
                            size="small"
                            color="error"
                            sx={{ textTransform: "none" }}
                            onClick={() => openDeclineDialog(offer)}
                          >
                            Decline
                          </Button>
                        ) : null}
                      </Stack>
                    </Stack>
                  </EnterpriseSurface>
                </Grid>
              ))}
            </Grid>
          )}
        </Stack>
      </Container>

      <CandidateOfferSignatureDialog
        open={acceptDialogOpen}
        offer={selectedOffer}
        onClose={() => {
          if (acceptSubmitting) {
            return;
          }

          setAcceptDialogOpen(false);
          setSelectedOffer(null);
        }}
        onSubmit={handleAcceptSubmit}
        submitting={acceptSubmitting}
      />

      <Dialog
        open={declineDialogOpen}
        onClose={() => {
          if (declineSubmitting) {
            return;
          }

          setDeclineDialogOpen(false);
          setSelectedOffer(null);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Decline offer</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to decline this offer? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              if (declineSubmitting) {
                return;
              }

              setDeclineDialogOpen(false);
              setSelectedOffer(null);
            }}
            disabled={declineSubmitting}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => void handleDeclineConfirm()}
            disabled={declineSubmitting}
            sx={{ textTransform: "none" }}
          >
            Confirm Decline
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CandidatePortalReleasedOffersPage;