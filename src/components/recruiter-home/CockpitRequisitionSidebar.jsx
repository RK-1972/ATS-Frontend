import {
  Box,
  Typography,
  Button,
  Chip,
  Stack,
  IconButton
} from "@mui/material";
import { MdWorkOutline, MdEdit, MdMailOutline } from "react-icons/md";
import { DESIGN, PANEL_SHELL, WORKBENCH_ROW_HEIGHT } from "./recruiterHomeTokens";
import { recruiterRequisitionPath } from "./recruiterHomeUiHelpers";

function CockpitRequisitionSidebar({ requisition, onNavigate }) {
  if (!requisition) return null;

  const priorityLabel = requisition.displayPriority || requisition.priority || "Normal";
  const showUrgentChip = priorityLabel === "Urgent";
  const showHighPriorityChip = priorityLabel === "High";
  const priorityStyle = showUrgentChip || showHighPriorityChip
    ? { bg: DESIGN.redBg, color: DESIGN.red }
    : { bg: "#F2F4F7", color: "#344054" };

  const requisitionPath = recruiterRequisitionPath(requisition.code);
  const hiringManagerEmail = requisition.hiringManagerEmail || null;

  const handleEmailHiringManager = () => {
    if (!hiringManagerEmail) return;
    window.location.href = `mailto:${hiringManagerEmail}`;
  };

  return (
    <Box
      sx={{
        ...PANEL_SHELL,
        width: { xs: "100%", lg: 300 },
        flexShrink: 0,
        alignSelf: { xs: "stretch", lg: "flex-start" },
        height: { xs: "auto", lg: WORKBENCH_ROW_HEIGHT },
        maxHeight: { xs: "none", lg: WORKBENCH_ROW_HEIGHT },
        minHeight: { xs: 0, lg: WORKBENCH_ROW_HEIGHT },
        display: { xs: "flex", md: "grid" },
        flexDirection: { xs: "column", md: undefined },
        gridTemplateRows: { md: "minmax(0, 1fr) auto" },
        minWidth: 0,
        overflow: "hidden",
        bgcolor: "#0B3D7A",
        color: "#fff"
      }}
    >
      <Box
        sx={{
          minHeight: 0,
          overflowY: "auto",
          px: 1.5,
          pt: 1.5,
          pb: 1
        }}
      >
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" mb={1}>
          <MdWorkOutline size={20} />
          <IconButton
            sx={{
              color: "#fff",
              p: 0.5,
              width: { xs: 44, md: 32 },
              height: { xs: 44, md: 32 }
            }}
            aria-label="Open requisition details"
            onClick={() => onNavigate?.(requisitionPath)}
          >
            <MdEdit size={16} />
          </IconButton>
        </Stack>

        <Typography sx={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>
          {requisition.title}
        </Typography>
        <Typography sx={{ fontSize: 12, opacity: 0.85, mt: 0.25 }}>
          {requisition.code} · {requisition.department || "—"}
        </Typography>
        <Stack direction="row" spacing={0.5} mt={1} flexWrap="wrap" useFlexGap>
          <Chip
            label={requisition.displayStatus}
            size="small"
            sx={{
              height: 22,
              fontSize: 10,
              fontWeight: 700,
              bgcolor: "rgba(255,255,255,0.15)",
              color: "#fff"
            }}
          />
          {showUrgentChip && (
            <Chip
              label="URGENT"
              size="small"
              sx={{
                height: 22,
                fontSize: 10,
                fontWeight: 700,
                bgcolor: priorityStyle.bg,
                color: priorityStyle.color
              }}
            />
          )}
          {showHighPriorityChip && (
            <Chip
              label="HIGH PRIORITY"
              size="small"
              sx={{
                height: 22,
                fontSize: 10,
                fontWeight: 700,
                bgcolor: priorityStyle.bg,
                color: priorityStyle.color
              }}
            />
          )}
        </Stack>
      </Box>

      <Box
        sx={{
          flexShrink: 0,
          px: 1.5,
          pt: 1,
          pb: 1.5,
          borderTop: `1px solid ${DESIGN.border}`,
          display: "flex",
          gap: 0.75,
          bgcolor: "background.paper"
        }}
      >
        <Button
          fullWidth
          variant="contained"
          onClick={() => onNavigate?.(requisitionPath)}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            fontSize: 12,
            py: 0.85,
            minHeight: { xs: 44, md: "auto" },
            bgcolor: "#0B3D7A",
            boxShadow: "none",
            "&:hover": { bgcolor: "#092F5E", boxShadow: "none" }
          }}
        >
          View All Candidates
        </Button>

        {hiringManagerEmail && (
          <IconButton
            sx={{
              border: `1px solid ${DESIGN.border}`,
              borderRadius: 1.5,
              flexShrink: 0,
              minWidth: { xs: 44, md: "auto" },
              minHeight: { xs: 44, md: "auto" }
            }}
            aria-label="Email hiring manager"
            onClick={handleEmailHiringManager}
          >
            <MdMailOutline size={20} />
          </IconButton>
        )}
      </Box>
    </Box>
  );
}

export default CockpitRequisitionSidebar;