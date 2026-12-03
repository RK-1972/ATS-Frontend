import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Stack,
  Typography,
  CircularProgress
} from "@mui/material";
import BrandLogo from "../../components/layout/BrandLogo";
import publicInterviewInvitationClient from "../../api/clients/publicInterviewInvitationClient";

function formatDate(value) {
  if (!value) {
    return "—";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function formatTime(value) {
  if (!value) {
    return "—";
  }

  const parsed = new Date(`2000-01-01T${value}`);
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }

  return parsed.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}

function InterviewInvitationConfirmPage() {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadPreview() {
      setLoading(true);
      setError("");

      try {
        const response = await publicInterviewInvitationClient.previewInterviewInvitation(
          token
        );
        if (!cancelled) {
          setPreview(response.data);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError.response?.data?.message
              || "This invitation link is invalid or has expired."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (token) {
      loadPreview();
    }

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleConfirm = async () => {
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await publicInterviewInvitationClient.confirmInterviewInvitation(
        token
      );
      setSuccess(response.message || "Your response has been recorded.");
      setPreview((current) =>
        current
          ? { ...current, already_confirmed: true }
          : current
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to confirm this invitation."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container maxWidth="sm">
        <Stack spacing={3} alignItems="center">
          <BrandLogo />

          <Card sx={{ width: "100%", borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h5" fontWeight={700} gutterBottom>
                Interview invitation
              </Typography>

              {loading ? (
                <Stack alignItems="center" py={4}>
                  <CircularProgress />
                </Stack>
              ) : null}

              {!loading && error ? <Alert severity="error">{error}</Alert> : null}

              {!loading && preview ? (
                <Stack spacing={2} sx={{ mt: 1 }}>
                  <Typography variant="body1">
                    Hello {preview.candidate_name || "Candidate"},
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Please review your interview details below.
                  </Typography>

                  <Box>
                    <Typography variant="body2">
                      <strong>Round:</strong> {preview.round_type}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Date:</strong> {formatDate(preview.interview_date)}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Time:</strong> {formatTime(preview.interview_time)}
                    </Typography>
                  </Box>

                  {success ? <Alert severity="success">{success}</Alert> : null}

                  {!success && !preview.already_confirmed ? (
                    <Button
                      variant="contained"
                      onClick={handleConfirm}
                      disabled={submitting}
                      sx={{ textTransform: "none" }}
                    >
                      {submitting
                        ? "Submitting..."
                        : preview.confirm_label || "Confirm"}
                    </Button>
                  ) : null}

                  {preview.already_confirmed && !success ? (
                    <Alert severity="info">
                      This invitation response was already recorded.
                    </Alert>
                  ) : null}
                </Stack>
              ) : null}
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </Box>
  );
}

export default InterviewInvitationConfirmPage;