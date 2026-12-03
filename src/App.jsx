import { lazy, Suspense } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import { Box, CircularProgress } from "@mui/material";

import Home from "./pages/Home";
import UITestPage from "./pages/UITestPage";
import LoginPage from "./pages/LoginPage";
import CandidatePortalPlaceholderPage from "./pages/candidate/CandidatePortalPlaceholderPage";
import CandidateRegisterPage from "./pages/candidate/CandidateRegisterPage";
import CandidateLoginPage from "./pages/candidate/CandidateLoginPage";
import CandidatePortalWorkspacePage from "./pages/candidate/CandidatePortalWorkspacePage";
import CandidatePortalReleasedOffersPage from "./pages/candidate/CandidatePortalReleasedOffersPage";
import CandidateCompleteProfilePage from "./pages/candidate/CandidateCompleteProfilePage";
import CandidateProfilePage from "./pages/candidate/CandidateProfilePage";
import CandidateProfileStatusPage from "./pages/candidate/CandidateProfileStatusPage";
import CandidateApplicationsPage from "./pages/candidate/CandidateApplicationsPage";
import CandidateJobsPage from "./pages/candidate/CandidateJobsPage";
import CandidateJobDetailPage from "./pages/candidate/CandidateJobDetailPage";
import CandidateProtectedRoute from "./components/CandidateProtectedRoute";
import RequisitionPage from "./pages/RequisitionPage";
import MyDraftsPage from "./pages/talent-demand/MyDraftsPage";
import RecruiterAssignmentWorkspacePage from "./pages/requisitions/RecruiterAssignmentWorkspacePage";
import MyApprovalsPage from "./pages/approvals/MyApprovalsPage";
import UserManagementPage from "./pages/UserManagementPage";
import ApplicationAuditWorkspaceRoute from "./pages/application-audit/ApplicationAuditWorkspaceRoute";
import ResponsibilityClearancePage from "./pages/ResponsibilityClearancePage";
import EmployeeWorkAssignmentPage from "./pages/EmployeeWorkAssignmentPage";
import ReleaseOfferPage from "./pages/ReleaseOfferPage";
import CandidateControlTowerWorkspaceRoute from "./pages/candidate-control-tower/CandidateControlTowerWorkspaceRoute";
import TalentIntelligenceWorkspaceRoute from "./pages/talent-intelligence/TalentIntelligenceWorkspaceRoute";
import WorkAssignmentMasterPage from "./pages/WorkAssignmentMasterPage";
import ProtectedRoute from "./components/ProtectedRoute";
import TALeadProtectedRoute from "./components/TALeadProtectedRoute";
import HmWorkspaceRoute from "./components/HmWorkspaceRoute";
import ScrollToTop from "./components/ScrollToTop";
import { CopilotProvider } from "./components/copilot/CopilotContext";
import MasterManagementPage from "./pages/MasterManagementPage";
import ReportsAnalyticsPage from "./pages/ReportsAnalyticsPage";
import InterviewPanelPage from "./pages/InterviewPanelPage";
import InterviewSchedulePage from "./pages/InterviewSchedulePage";
import InterviewerHome from "./pages/InterviewerHome";
import InterviewFeedbackPage from "./pages/InterviewFeedbackPage";
import ViewFeedback from "./pages/ViewFeedback";
import ResetPassword from "./pages/ResetPassword";
import InterviewInvitationConfirmPage from "./pages/public/InterviewInvitationConfirmPage";

const PlatformConfigLayout = lazy(
  () => import("./components/platform-config/PlatformConfigLayout")
);
const PlatformConfigurationOverview = lazy(
  () => import("./pages/platform-config/PlatformConfigurationOverview")
);
const ModulesConfigSection = lazy(
  () => import("./pages/platform-config/ModulesConfigSection")
);
const WorkflowsConfigSection = lazy(
  () => import("./pages/platform-config/WorkflowsConfigSection")
);
const BudgetConfigSection = lazy(
  () => import("./pages/platform-config/BudgetConfigSection")
);
const CompensationStructuresSection = lazy(
  () => import("./pages/platform-config/CompensationStructuresSection")
);
const DocumentTemplatesLayout = lazy(
  () => import("./components/platform-config/DocumentTemplatesLayout")
);
const DocumentTemplatesSection = lazy(
  () => import("./pages/platform-config/DocumentTemplatesSection")
);
const SupportedPlaceholdersSection = lazy(
  () => import("./pages/platform-config/SupportedPlaceholdersSection")
);
const NotificationsConfigSection = lazy(
  () => import("./pages/platform-config/NotificationsConfigSection")
);
const AiConfigSection = lazy(
  () => import("./pages/platform-config/AiConfigSection")
);
const RolesConfigSection = lazy(
  () => import("./pages/platform-config/RolesConfigSection")
);

const WorkforcePlanningLayout = lazy(
  () => import("./components/workforce-planning/WorkforcePlanningLayout")
);
const WorkforceDashboardPage = lazy(
  () => import("./pages/workforce-planning/WorkforceDashboardPage")
);
const BudgetRequestsPage = lazy(
  () => import("./pages/workforce-planning/BudgetRequestsPage")
);
const BudgetApprovalWorkspacePage = lazy(
  () => import("./pages/workforce-planning/BudgetApprovalWorkspacePage")
);
const ApprovedPositionCataloguePage = lazy(
  () => import("./pages/workforce-planning/ApprovedPositionCataloguePage")
);
const RequisitionsModuleLayout = lazy(
  () => import("./components/requisitions/RequisitionsModuleLayout")
);
const ApprovedRequisitionsPage = lazy(
  () => import("./pages/workforce-planning/ApprovedRequisitionsPage")
);
const ClarificationRequiredRequisitionsPage = lazy(
  () => import("./pages/workforce-planning/ClarificationRequiredRequisitionsPage")
);
const RejectedRequisitionsPage = lazy(
  () => import("./pages/workforce-planning/RejectedRequisitionsPage")
);
const BudgetExceptionMonitorPage = lazy(
  () => import("./pages/workforce-planning/BudgetExceptionMonitorPage")
);
const WorkforceAnalyticsPage = lazy(
  () => import("./pages/workforce-planning/WorkforceAnalyticsPage")
);

const BusinessRulesLayout = lazy(
  () => import("./components/business-rules/BusinessRulesLayout")
);
const RulesDashboardPage = lazy(
  () => import("./pages/business-rules/RulesDashboardPage")
);
const RuleLibraryPage = lazy(
  () => import("./pages/business-rules/RuleLibraryPage")
);
const RuleDesignerPage = lazy(
  () => import("./pages/business-rules/RuleDesignerPage")
);
const ApprovalMatrixPage = lazy(
  () => import("./pages/business-rules/ApprovalMatrixPage")
);
const ApprovalPoliciesPage = lazy(
  () => import("./pages/business-rules/ApprovalPoliciesPage")
);
const RuleSimulatorPage = lazy(
  () => import("./pages/business-rules/RuleSimulatorPage")
);
const RuleVersionHistoryPage = lazy(
  () => import("./pages/business-rules/RuleVersionHistoryPage")
);

const HiringControlTowerLayout = lazy(
  () => import("./components/hiring-control-tower/HiringControlTowerLayout")
);

const ReportsLayout = lazy(
  () => import("./components/reports/ReportsLayout")
);
const ReportBuilderPage = lazy(
  () => import("./pages/reports/ReportBuilderPage")
);
const ReportCenterPage = lazy(
  () => import("./pages/reports/ReportCenterPage")
);
const StandardReportPage = lazy(
  () => import("./pages/reports/StandardReportPage")
);

const MasterDataLayout = lazy(
  () => import("./components/master-data/MasterDataLayout")
);
const MasterDataPage = lazy(
  () => import("./pages/master-data/MasterDataPage")
);

const RecruiterWorkspaceLayout = lazy(
  () => import("./components/workspaces/RecruiterWorkspaceLayout")
);
const RecruiterHomePage = lazy(
  () => import("./pages/recruiter-home/RecruiterHomePage")
);
const RecruiterWorkspacePage = lazy(
  () => import("./pages/workspaces/recruiter/RecruiterWorkspacePage")
);
const OwnershipInboxPage = lazy(
  () => import("./pages/ownership-inbox/OwnershipInboxPage")
);
const MyAssignedRequisitionsPage = lazy(
  () => import("./pages/recruiter/MyAssignedRequisitionsPage")
);
const PendingApplicationsPage = lazy(
  () => import("./pages/recruiter/PendingApplicationsPage")
);
const RecruiterRequisitionDetailsPage = lazy(
  () => import("./pages/recruiter/RecruiterRequisitionDetailsPage")
);
const TALeadWorkspacePage = lazy(
  () => import("./pages/ta-lead/TALeadWorkspacePage")
);
const TaLeadRecruiterOversightPage = lazy(
  () => import("./pages/ta-lead/TaLeadRecruiterOversightPage")
);
const WorkspacePickerPage = lazy(
  () => import("./pages/workspaces/WorkspacePickerPage")
);
const HiringManagerWorkspaceLayout = lazy(
  () => import("./components/hiring-manager/HiringManagerWorkspaceLayout")
);
const HiringManagerWorkspacePage = lazy(
  () => import("./pages/hiring-manager/HiringManagerWorkspacePage")
);

const OfferWorkspaceLayout = lazy(
  () => import("./pages/offers/OfferWorkspaceLayout")
);
const OfferWorkspaceHomePage = lazy(
  () => import("./pages/offers/OfferWorkspaceHomePage")
);
const RaiseOfferRequestPage = lazy(
  () => import("./pages/offers/RaiseOfferRequestPage")
);
const MyOfferRequestsPage = lazy(
  () => import("./pages/offers/MyOfferRequestsPage")
);
const PendingOfferApprovalsPage = lazy(
  () => import("./pages/offers/PendingOfferApprovalsPage")
);
const ApprovedOffersPage = lazy(
  () => import("./pages/offers/ApprovedOffersPage")
);
const RejectedOffersPage = lazy(
  () => import("./pages/offers/RejectedOffersPage")
);
const WithdrawnOffersPage = lazy(
  () => import("./pages/offers/WithdrawnOffersPage")
);
const AwaitingLettersPage = lazy(
  () => import("./pages/offers/AwaitingLettersPage")
);
const GeneratedLettersPage = lazy(
  () => import("./pages/offers/GeneratedLettersPage")
);

const CandidateWorkspaceLayout = lazy(
  () => import("./components/candidate-workspace/CandidateWorkspaceLayout")
);
const CandidateWorkspaceListPage = lazy(
  () => import("./pages/candidate-workspace/CandidateWorkspaceListPage")
);
const CandidateWorkspacePage = lazy(
  () => import("./pages/candidate-workspace/CandidateWorkspacePage")
);

const CandidateIntakeLayout = lazy(
  () => import("./components/candidate-intake/CandidateIntakeLayout")
);
const CandidateIntakePage = lazy(
  () => import("./pages/recruitment/CandidateIntakePage")
);

function RouteLoader() {

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "40vh"
      }}
    >
      <CircularProgress size={32} />
    </Box>
  );

}

function LazyRoute({ children }) {

  return (
    <Suspense fallback={<RouteLoader />}>
      {children}
    </Suspense>
  );

}

function App() {

  return (

    <BrowserRouter>
      <CopilotProvider>
      <ScrollToTop />

      <Routes>


{/* =====================================
    Login Route
===================================== */}

<Route
  path="/login"
  element={<LoginPage />}
/>

<Route
  path="/candidate/login"
  element={<CandidateLoginPage />}
/>

<Route
  path="/candidate/register"
  element={<CandidateRegisterPage />}
/>

<Route
  path="/candidate/workspace"
  element={
    <CandidateProtectedRoute>
      <CandidatePortalWorkspacePage />
    </CandidateProtectedRoute>
  }
/>

<Route
  path="/candidate/offers"
  element={
    <CandidateProtectedRoute>
      <CandidatePortalReleasedOffersPage />
    </CandidateProtectedRoute>
  }
/>

<Route
  path="/candidate/profile/complete"
  element={
    <CandidateProtectedRoute>
      <CandidateCompleteProfilePage />
    </CandidateProtectedRoute>
  }
/>

<Route
  path="/candidate/profile"
  element={
    <CandidateProtectedRoute>
      <CandidateProfilePage />
    </CandidateProtectedRoute>
  }
/>

<Route
  path="/candidate/profile/status"
  element={
    <CandidateProtectedRoute>
      <CandidateProfileStatusPage />
    </CandidateProtectedRoute>
  }
/>

<Route
  path="/candidate/applications"
  element={
    <CandidateProtectedRoute>
      <CandidateApplicationsPage />
    </CandidateProtectedRoute>
  }
/>

<Route
  path="/candidate/jobs"
  element={
    <CandidateProtectedRoute>
      <CandidateJobsPage />
    </CandidateProtectedRoute>
  }
/>

<Route
  path="/candidate/jobs/:requisitionCode"
  element={
    <CandidateProtectedRoute>
      <CandidateJobDetailPage />
    </CandidateProtectedRoute>
  }
/>

<Route
  path="/candidate/activate"
  element={<CandidatePortalPlaceholderPage mode="activate" />}
/>

{/* =====================================
    Interviewer Route
===================================== */}

<Route
  path="/interviewer"
  element={
    <ProtectedRoute>
      <InterviewerHome />
    </ProtectedRoute>
  }
/>

{/* =====================================
    Protected ATS Routes
===================================== */}

        <Route

          path="/"

          element={

            <ProtectedRoute>

              <Home />

            </ProtectedRoute>

          }

        />


        <Route
          path="/candidates/classic"
          element={
            <ProtectedRoute>
              <Navigate to="/candidates" replace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/candidate-intake"
          element={
            <ProtectedRoute>
              <LazyRoute>
                <CandidateIntakeLayout />
              </LazyRoute>
            </ProtectedRoute>
          }
        >
          <Route
            index
            element={
              <LazyRoute>
                <CandidateIntakePage />
              </LazyRoute>
            }
          />
        </Route>

        <Route
          path="/candidates"
          element={
            <ProtectedRoute>
              <LazyRoute>
                <CandidateWorkspaceLayout />
              </LazyRoute>
            </ProtectedRoute>
          }
        >
          <Route
            index
            element={
              <LazyRoute>
                <CandidateWorkspaceListPage />
              </LazyRoute>
            }
          />
          <Route
            path=":candidateId"
            element={
              <LazyRoute>
                <CandidateWorkspacePage />
              </LazyRoute>
            }
          />
        </Route>


        {/* =====================================
            User Management Route
        ===================================== */}

        <Route
          path="/application-audit"
          element={
            <ProtectedRoute>
              <ApplicationAuditWorkspaceRoute />
            </ProtectedRoute>
          }
        />

        <Route

          path="/users"

          element={

            <ProtectedRoute>

              <UserManagementPage />

            </ProtectedRoute>

          }

        />
        <Route
          path="/responsibility-clearance"
          element={
            <ProtectedRoute>
              <ResponsibilityClearancePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee-work-assignments"
          element={
            <ProtectedRoute>
              <EmployeeWorkAssignmentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/release-offer"
          element={
            <ProtectedRoute>
              <ReleaseOfferPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate-control-tower"
          element={
            <ProtectedRoute>
              <CandidateControlTowerWorkspaceRoute />
            </ProtectedRoute>
          }
        />
        <Route
          path="/talent-intelligence"
          element={
            <ProtectedRoute>
              <TalentIntelligenceWorkspaceRoute />
            </ProtectedRoute>
          }
        />
        <Route
          path="/work-assignments"
          element={
            <ProtectedRoute>
              <WorkAssignmentMasterPage />
            </ProtectedRoute>
          }
        />
        <Route

        path="/masters"

        element={

        <ProtectedRoute>

        <MasterManagementPage />

            </ProtectedRoute>

          }

        />
        <Route

          path="/requisitions/my-drafts"

          element={

            <ProtectedRoute>

              <MyDraftsPage />

            </ProtectedRoute>

          }

        />

        <Route

          path="/requisitions/assign-recruiters"

          element={

            <ProtectedRoute>

              <RecruiterAssignmentWorkspacePage />

            </ProtectedRoute>

          }

        />

        <Route

          path="/my-approvals"

          element={

            <ProtectedRoute>

              <MyApprovalsPage />

            </ProtectedRoute>

          }

        />

        <Route
          path="/ta-lead"
          element={
            <ProtectedRoute>
              <TALeadProtectedRoute>
                <LazyRoute>
                  <TALeadWorkspacePage />
                </LazyRoute>
              </TALeadProtectedRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/ta-lead/recruiters/:recruiterCode"
          element={
            <ProtectedRoute>
              <TALeadProtectedRoute>
                <LazyRoute>
                  <TaLeadRecruiterOversightPage />
                </LazyRoute>
              </TALeadProtectedRoute>
            </ProtectedRoute>
          }
        />

{/* =====================================
    Offer Workspace (Enterprise foundation)
===================================== */}

        <Route
          path="/offers"
          element={
            <ProtectedRoute>
              <LazyRoute>
                <OfferWorkspaceLayout />
              </LazyRoute>
            </ProtectedRoute>
          }
        >
          <Route
            index
            element={
              <LazyRoute>
                <OfferWorkspaceHomePage />
              </LazyRoute>
            }
          />
          <Route
            path="raise"
            element={
              <LazyRoute>
                <RaiseOfferRequestPage />
              </LazyRoute>
            }
          />
          <Route
            path="my-requests"
            element={
              <LazyRoute>
                <MyOfferRequestsPage />
              </LazyRoute>
            }
          />
          <Route
            path="pending-approvals"
            element={
              <LazyRoute>
                <PendingOfferApprovalsPage />
              </LazyRoute>
            }
          />
          <Route
            path="approved"
            element={
              <LazyRoute>
                <ApprovedOffersPage />
              </LazyRoute>
            }
          />
          <Route
            path="awaiting-letters"
            element={
              <LazyRoute>
                <AwaitingLettersPage />
              </LazyRoute>
            }
          />
          <Route
            path="generated-letters"
            element={
              <LazyRoute>
                <GeneratedLettersPage />
              </LazyRoute>
            }
          />
          <Route
            path="rejected"
            element={
              <LazyRoute>
                <RejectedOffersPage />
              </LazyRoute>
            }
          />
          <Route
            path="withdrawn"
            element={
              <LazyRoute>
                <WithdrawnOffersPage />
              </LazyRoute>
            }
          />
        </Route>

        <Route

          path="/requisitions"

          element={

            <ProtectedRoute>

              <RequisitionPage />

           </ProtectedRoute>

           }

        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <LazyRoute>
                <ReportsLayout />
              </LazyRoute>
            </ProtectedRoute>
          }
        >
          <Route
            index
            element={
              <LazyRoute>
                <ReportCenterPage />
              </LazyRoute>
            }
          />
          <Route
            path="standard/:reportCode"
            element={
              <LazyRoute>
                <StandardReportPage />
              </LazyRoute>
            }
          />
          <Route
            path="builder"
            element={
              <LazyRoute>
                <ReportBuilderPage />
              </LazyRoute>
            }
          />
        </Route>

<Route
  path="/interview-panel"
  element={
    <ProtectedRoute>
      <InterviewPanelPage />
    </ProtectedRoute>
  }
/>
<Route
  path="/interview-schedule"
  element={
    <ProtectedRoute>
      <InterviewSchedulePage />
    </ProtectedRoute>
  }
/>

<Route
  path="/feedback/:scheduleId"
  element={
    <InterviewFeedbackPage />
  }
    />
    <Route

      path="/view-feedback/:scheduleId"

      element={
        <ViewFeedback />
      }

    />

      <Route
  path="/reset-password/:token"
  element={<ResetPassword />}
/>

      <Route
        path="/interview-invitation/:token"
        element={<InterviewInvitationConfirmPage />}
      />

<Route

    path="/ui-test"

    element={<UITestPage />}

/>

<Route
  path="/workspace"
  element={
    <ProtectedRoute>
      <LazyRoute>
        <WorkspacePickerPage />
      </LazyRoute>
    </ProtectedRoute>
  }
/>

{/* =====================================
    Hiring Manager Workspace (read-only)
===================================== */}

<Route
  path="/hiring-manager"
  element={
    <HmWorkspaceRoute>
      <LazyRoute>
        <HiringManagerWorkspaceLayout />
      </LazyRoute>
    </HmWorkspaceRoute>
  }
>
  <Route
    index
    element={
      <LazyRoute>
        <HiringManagerWorkspacePage />
      </LazyRoute>
    }
  />
</Route>

{/* =====================================
    Recruiter Workspace (Wave 1)
===================================== */}

<Route
  path="/recruiter"
  element={
    <ProtectedRoute>
      <LazyRoute>
        <RecruiterWorkspaceLayout />
      </LazyRoute>
    </ProtectedRoute>
  }
>
  <Route
    index
    element={
      <LazyRoute>
        <RecruiterHomePage />
      </LazyRoute>
    }
  />
  <Route
    path="workspace"
    element={
      <LazyRoute>
        <RecruiterWorkspacePage />
      </LazyRoute>
    }
  />
  <Route
    path="ownership-requests"
    element={
      <LazyRoute>
        <OwnershipInboxPage />
      </LazyRoute>
    }
  />
  <Route
    path="pending-applications"
    element={
      <LazyRoute>
        <PendingApplicationsPage />
      </LazyRoute>
    }
  />
  <Route
    path="my-requisitions"
    element={
      <LazyRoute>
        <MyAssignedRequisitionsPage />
      </LazyRoute>
    }
  />
  <Route
    path="my-requisitions/:reqCode"
    element={
      <LazyRoute>
        <RecruiterRequisitionDetailsPage />
      </LazyRoute>
    }
  />
</Route>

{/* =====================================
    Platform Configuration Center
===================================== */}

<Route

  path="/platform-configuration"

  element={

    <ProtectedRoute>

      <LazyRoute>
        <PlatformConfigLayout />
      </LazyRoute>

    </ProtectedRoute>

  }

>

  <Route
    index
    element={
      <LazyRoute>
        <PlatformConfigurationOverview />
      </LazyRoute>
    }
  />

  <Route
    path="modules"
    element={
      <LazyRoute>
        <ModulesConfigSection />
      </LazyRoute>
    }
  />

  <Route
    path="workflows"
    element={
      <LazyRoute>
        <WorkflowsConfigSection />
      </LazyRoute>
    }
  />

  <Route
    path="budget"
    element={
      <LazyRoute>
        <BudgetConfigSection />
      </LazyRoute>
    }
  />

  <Route
    path="compensation-structures"
    element={
      <LazyRoute>
        <CompensationStructuresSection />
      </LazyRoute>
    }
  />

  <Route
    path="document-templates"
    element={
      <LazyRoute>
        <DocumentTemplatesLayout />
      </LazyRoute>
    }
  >
    <Route
      index
      element={
        <LazyRoute>
          <DocumentTemplatesSection />
        </LazyRoute>
      }
    />
    <Route
      path="placeholders"
      element={
        <LazyRoute>
          <SupportedPlaceholdersSection />
        </LazyRoute>
      }
    />
  </Route>

  <Route
    path="notifications"
    element={
      <LazyRoute>
        <NotificationsConfigSection />
      </LazyRoute>
    }
  />

  <Route
    path="ai"
    element={
      <LazyRoute>
        <AiConfigSection />
      </LazyRoute>
    }
  />

  <Route
    path="roles"
    element={
      <LazyRoute>
        <RolesConfigSection />
      </LazyRoute>
    }
  />

</Route>

{/* =====================================
    Workforce Planning & Budget
===================================== */}

<Route

  path="/workforce-planning"

  element={

    <ProtectedRoute>

      <LazyRoute>
        <WorkforcePlanningLayout />
      </LazyRoute>

    </ProtectedRoute>

  }

>

  <Route
    index
    element={
      <LazyRoute>
        <WorkforceDashboardPage />
      </LazyRoute>
    }
  />

  <Route
    path="requests"
    element={
      <LazyRoute>
        <BudgetRequestsPage />
      </LazyRoute>
    }
  />

  <Route
    path="approvals"
    element={
      <LazyRoute>
        <BudgetApprovalWorkspacePage />
      </LazyRoute>
    }
  />

  <Route
    path="catalogue"
    element={
      <LazyRoute>
        <ApprovedPositionCataloguePage />
      </LazyRoute>
    }
  />

  <Route
    path="exceptions"
    element={
      <LazyRoute>
        <BudgetExceptionMonitorPage />
      </LazyRoute>
    }
  />

  <Route
    path="analytics"
    element={
      <LazyRoute>
        <WorkforceAnalyticsPage />
      </LazyRoute>
    }
  />

</Route>

{/* =====================================
    Requisition Queues (top-level module)
===================================== */}

<Route
  path="/requisition-queues"
  element={
    <ProtectedRoute>
      <LazyRoute>
        <RequisitionsModuleLayout />
      </LazyRoute>
    </ProtectedRoute>
  }
>
  <Route
    index
    element={<Navigate to="approved" replace />}
  />

  <Route
    path="approved"
    element={
      <LazyRoute>
        <ApprovedRequisitionsPage />
      </LazyRoute>
    }
  />

  <Route
    path="clarification"
    element={
      <LazyRoute>
        <ClarificationRequiredRequisitionsPage />
      </LazyRoute>
    }
  />

  <Route
    path="rejected"
    element={
      <LazyRoute>
        <RejectedRequisitionsPage />
      </LazyRoute>
    }
  />
</Route>

<Route
  path="/workforce-planning/requisitions/approved"
  element={<Navigate to="/requisition-queues/approved" replace />}
/>
<Route
  path="/workforce-planning/requisitions/clarification"
  element={<Navigate to="/requisition-queues/clarification" replace />}
/>
<Route
  path="/workforce-planning/requisitions/rejected"
  element={<Navigate to="/requisition-queues/rejected" replace />}
/>

{/* =====================================
    Business Rules & Approval Engine
===================================== */}

<Route

  path="/business-rules"

  element={

    <ProtectedRoute>

      <LazyRoute>
        <BusinessRulesLayout />
      </LazyRoute>

    </ProtectedRoute>

  }

>

  <Route
    index
    element={
      <LazyRoute>
        <RulesDashboardPage />
      </LazyRoute>
    }
  />

  <Route
    path="library"
    element={
      <LazyRoute>
        <RuleLibraryPage />
      </LazyRoute>
    }
  />

  <Route
    path="designer"
    element={
      <LazyRoute>
        <RuleDesignerPage />
      </LazyRoute>
    }
  />

  <Route
    path="approval-matrix"
    element={
      <LazyRoute>
        <ApprovalMatrixPage />
      </LazyRoute>
    }
  />

  <Route
    path="approval-policies"
    element={
      <LazyRoute>
        <ApprovalPoliciesPage />
      </LazyRoute>
    }
  />

  <Route
    path="simulator"
    element={
      <LazyRoute>
        <RuleSimulatorPage />
      </LazyRoute>
    }
  />

  <Route
    path="history"
    element={
      <LazyRoute>
        <RuleVersionHistoryPage />
      </LazyRoute>
    }
  />

</Route>

{/* =====================================
    Enterprise Master Data
===================================== */}

<Route

  path="/master-data"

  element={

    <ProtectedRoute>

      <LazyRoute>
        <MasterDataLayout />
      </LazyRoute>

    </ProtectedRoute>

  }

>

  <Route
    index
    element={
      <LazyRoute>
        <MasterDataPage />
      </LazyRoute>
    }
  />

</Route>

{/* =====================================
    Hiring Control Tower
===================================== */}

<Route

  path="/hiring-control-tower"

  element={

    <ProtectedRoute>

      <LazyRoute>
        <HiringControlTowerLayout />
      </LazyRoute>

    </ProtectedRoute>

  }

/>

        {/* =====================================
            Default Redirect
        ===================================== */}

        <Route

          path="*"

          element={<Navigate to="/" />}

        />


      </Routes>
      </CopilotProvider>
    </BrowserRouter>

  );

}

export default App;