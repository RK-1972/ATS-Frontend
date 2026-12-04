import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography
} from "@mui/material";

function getCanvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const clientX = event.touches?.[0]?.clientX ?? event.clientX;
  const clientY = event.touches?.[0]?.clientY ?? event.clientY;

  return {
    x: ((clientX - rect.left) / rect.width) * canvas.width,
    y: ((clientY - rect.top) / rect.height) * canvas.height
  };
}

function CandidateOfferSignatureDialog({
  open,
  offer,
  onClose,
  onSubmit,
  submitting = false
}) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const hasInkRef = useRef(false);
  const [errorMessage, setErrorMessage] = useState("");

  const resetCanvas = () => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#1f3b63";
    context.lineWidth = 2;
    context.lineCap = "round";
    context.lineJoin = "round";
    hasInkRef.current = false;
    setErrorMessage("");
  };

  useEffect(() => {
    if (!open) {
      return;
    }

    resetCanvas();
  }, [open, offer?.offer_id]);

  const startDrawing = (event) => {
    event.preventDefault();
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    const point = getCanvasPoint(canvas, event);

    drawingRef.current = true;
    context.beginPath();
    context.moveTo(point.x, point.y);
  };

  const draw = (event) => {
    if (!drawingRef.current) {
      return;
    }

    event.preventDefault();
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    const point = getCanvasPoint(canvas, event);

    context.lineTo(point.x, point.y);
    context.stroke();
    hasInkRef.current = true;
  };

  const stopDrawing = (event) => {
    if (event) {
      event.preventDefault();
    }

    drawingRef.current = false;
  };

  const handleSubmit = async () => {
    const canvas = canvasRef.current;

    if (!canvas || !hasInkRef.current) {
      setErrorMessage("Please sign in the signature area before submitting.");
      return;
    }

    const signatureImage = canvas.toDataURL("image/png");

    try {
      setErrorMessage("");
      await onSubmit?.({ signature_image: signatureImage });
    } catch (error) {
      setErrorMessage(
        error?.response?.data?.message || error.message || "Failed to submit acceptance."
      );
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Accept offer</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            {offer?.acceptance_statement_preview ||
              "Review the acceptance statement below and sign to confirm."}
          </Typography>

          {offer?.expected_joining_date ? (
            <Typography variant="caption" color="text.secondary">
              Expected joining date (from offer):{" "}
              {new Date(offer.expected_joining_date).toLocaleDateString("en-IN")}
            </Typography>
          ) : null}

          <Box>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
              Signature
            </Typography>
            <Box
              sx={{
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
                bgcolor: "#ffffff",
                touchAction: "none"
              }}
            >
              <canvas
                ref={canvasRef}
                width={640}
                height={200}
                style={{ width: "100%", height: 200, display: "block" }}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
            </Box>
          </Box>

          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={resetCanvas} disabled={submitting} sx={{ textTransform: "none" }}>
          Clear
        </Button>
        <Button onClick={onClose} disabled={submitting} sx={{ textTransform: "none" }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleSubmit()}
          disabled={submitting}
          sx={{ textTransform: "none" }}
        >
          {submitting ? "Submitting…" : "Submit acceptance"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default CandidateOfferSignatureDialog;