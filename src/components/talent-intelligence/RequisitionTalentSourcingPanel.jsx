import { Box } from "@mui/material";

import EnterpriseCard from "../enterprise/framework/EnterpriseCard";
import OtiEnterpriseSourcingExperience from "./OtiEnterpriseSourcingExperience";

function RequisitionTalentSourcingPanel({ requisitionCode }) {
  if (!requisitionCode) {
    return null;
  }

  return (
    <EnterpriseCard
      title="Talent Intelligence"
      subtitle="Requisition-scoped sourcing — same enterprise workflow as the dedicated workspace"
    >
      <Box sx={{ minWidth: 0, maxWidth: "100%" }}>
        <OtiEnterpriseSourcingExperience requisitionCode={requisitionCode} compact />
      </Box>
    </EnterpriseCard>
  );
}

export default RequisitionTalentSourcingPanel;
