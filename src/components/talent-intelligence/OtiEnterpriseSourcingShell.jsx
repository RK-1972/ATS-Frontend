import { Box } from "@mui/material";

function OtiEnterpriseSourcingShell({ children, headerSlot = null, compact = false }) {
  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        maxWidth: "100%",
        ...(compact ? { overflow: "hidden" } : {})
      }}
    >
      {headerSlot}
      <Box sx={{ mt: headerSlot ? 1.5 : 0, minWidth: 0, maxWidth: "100%" }}>{children}</Box>
    </Box>
  );
}

export default OtiEnterpriseSourcingShell;
