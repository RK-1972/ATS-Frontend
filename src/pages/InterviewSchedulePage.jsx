import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";

import API from "../api/axios";
import interviewClient from "../api/clients/interviewClient";
import { clearInterviewProgressPreviewCache } from "@/hooks/useInterviewProgressPreview";
import {
  REPEAT_GUARD_CODES,
  buildRepeatSchedulePayload,
  requiresRepeatDialog
} from "../utils/interviewRepeatStageUtils";
import EnterpriseConfirmationDialog from "../components/enterprise/EnterpriseConfirmationDialog";
import { filterInterviewSchedules } from "./interviewScheduleSearch";
import masterDataClient from "../api/clients/masterDataClient";
import { getPublishedRecords } from "../enterprise/masterDataHelpers";
import AppHeader from "../components/layout/AppHeader";
import RecruiterNavRail from "../components/layout/RecruiterNavRail";
import { ENTERPRISE_MOBILE_CONTAINED_ACTION_SX } from "../components/enterprise/enterpriseWorkspaceTokens";
import {
  EnterpriseDataGrid,
  EnterpriseSurface,
  SearchBar,
  StatusChip
} from "../components/enterprise";
import PermittedFeedbackHistoryPanel from "../components/interviews/PermittedFeedbackHistoryPanel";
import { useCopilotContext } from "../components/copilot/CopilotContext";
import { useNavigationFilters } from "@/copilot/core/useNavigationFilters";

const autocompleteTouchSx = {
  "& .MuiAutocomplete-popupIndicator": {
    width: { xs: 44, md: 28 },
    height: { xs: 44, md: 28 }
  }
};

const denseFieldSx = {
  "& .MuiInputBase-root": {
    fontSize: 13
  },
  "& .MuiInputLabel-root": {
    fontSize: 13
  }
};

function buildCalendarSyncSnack({ baseMessage, calendarSync }) {
  if (!calendarSync) {
    return {
      severity: "success",
      message: baseMessage
    };
  }

  const suffix = String(calendarSync.userMessage || "").trim();
  const message = suffix ? `${baseMessage} ${suffix}` : baseMessage;

  if (calendarSync.ok) {
    return { severity: "success", message };
  }

  if (calendarSync.skipped) {
    return { severity: "warning", message };
  }

  return { severity: "warning", message };
}

const CANCELLATION_REASONS = [
  "Candidate unavailable",
  "Interviewer unavailable",
  "Role closed / on hold",
  "Duplicate schedule",
  "Other"
];

function resolveInterviewLookupId(row) {
  if (row?.interview_id) {
    return String(row.interview_id);
  }

  if (row?.schedule_id != null && row.schedule_id !== "") {
    return String(row.schedule_id);
  }

  return null;
}

function parseScheduleDisplayDate(value) {
  if (!value || typeof value !== "string") {
    return "";
  }

  const dotted = value.match(/^(\d{2})-(\d{2})-(\d{4})$/);

  if (dotted) {
    return `${dotted[3]}-${dotted[2]}-${dotted[1]}`;
  }

  return value.slice(0, 10);
}

function formatTimeForInput(value) {
  if (value == null || value === "") {
    return "";
  }

  const str = String(value);
  return str.length >= 5 ? str.slice(0, 5) : str;
}

function formatCandidateResponseLabel(value) {
  const status = String(value || "").trim();

  if (!status || status === "—") {
    return "—";
  }

  if (status === "AWAITING_CANDIDATE_RESPONSE") {
    return "Awaiting response";
  }

  if (status === "CANDIDATE_ACCEPTED") {
    return "Accepted";
  }

  if (status === "RESCHEDULE_REQUESTED") {
    return "Reschedule requested";
  }

  return status.replaceAll("_", " ");
}

function isRowEligibleForScheduleActions(row) {
  return (
    row?.interview_status === "Scheduled"
    && !row?.feedback_submitted
    && Boolean(resolveInterviewLookupId(row))
  );
}

/**
 * Optional schedule-form initialization from location.state.
 * Entry-point agnostic — any caller may supply these keys.
 * Supported (all optional): interviewer_id, round_type, interview_date, interview_time.
 * Missing keys leave existing ATS defaults unchanged.
 */
function readOptionalScheduleFormInit(locationState) {
  if (!locationState || typeof locationState !== "object") {
    return null;
  }

  const patch = {};

  if (
    locationState.interviewer_id != null &&
    locationState.interviewer_id !== ""
  ) {
    const id = Number(locationState.interviewer_id);
    if (!Number.isNaN(id)) {
      patch.interviewer_id = id;
    }
  }

  if (
    typeof locationState.round_type === "string" &&
    locationState.round_type.trim() !== ""
  ) {
    patch.round_type = locationState.round_type.trim();
  }

  if (
    typeof locationState.interview_date === "string" &&
    locationState.interview_date.trim() !== ""
  ) {
    patch.interview_date = locationState.interview_date.trim();
  }

  if (
    typeof locationState.interview_time === "string" &&
    locationState.interview_time.trim() !== ""
  ) {
    patch.interview_time = locationState.interview_time.trim();
  }

  return Object.keys(patch).length > 0 ? patch : null;
}

/** Stable key for a workspace (req_id + map_id) init payload + navigation identity. */
function getWorkspaceInitKey(locationState, locationKey) {
  const reqId = locationState?.req_id;
  const mapId = locationState?.map_id;

  if (!reqId || !mapId) {
    return null;
  }

  return `${locationKey}::req:${reqId}::map:${mapId}`;
}

/** Stable key for optional form-field init + navigation identity. */
function getOptionalFormInitKey(patch, locationKey) {
  if (!patch) {
    return null;
  }

  return `${locationKey}::${JSON.stringify(patch)}`;
}

function InterviewSchedulePage() {
  const { setCurrentPage } = useCopilotContext();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setCurrentPage("Interview Schedule");
  }, [setCurrentPage]);

  const navigate = useNavigate();
  const location = useLocation();
  const lastWorkspaceInitKey = useRef(null);
  const detailsPrefillApplied = useRef(false);
  const detailsPrefillState = useRef(null);
  const lastOptionalFormInitKey = useRef(null);

  const loggedInUser = JSON.parse(localStorage.getItem("user") || "null");
  const userRole = loggedInUser?.role_name;
  const canManageScheduledInterviews =
    userRole === "Admin" || userRole === "Recruiter";

  const [rescheduleDialogOpen, setRescheduleDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [activeScheduleRow, setActiveScheduleRow] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    interview_date: "",
    interview_time: "",
    remarks: ""
  });
  const [cancelForm, setCancelForm] = useState({
    cancellation_reason: "",
    notes: ""
  });
  const [scheduleActionLoading, setScheduleActionLoading] = useState(false);
  const [scheduleSubmitLoading, setScheduleSubmitLoading] = useState(false);
  const [scheduledFeedbackHistory, setScheduledFeedbackHistory] = useState([]);
  const [repeatDialogOpen, setRepeatDialogOpen] = useState(false);
  const [repeatPrecheck, setRepeatPrecheck] = useState(null);
  const [repeatForm, setRepeatForm] = useState({
    repeatReason: "",
    repeatOverrideAcknowledged: false
  });
  const [feedbackSnack, setFeedbackSnack] = useState({
    open: false,
    severity: "success",
    message: ""
  });

  const [candidates, setCandidates] = useState([]);
  const [requisitions, setRequisitions] = useState([]);
  const [interviewers, setInterviewers] = useState([]);
  const [roundOptions, setRoundOptions] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [search, setSearch] = useState("");
  const [schedulePaginationModel, setSchedulePaginationModel] = useState({
    page: 0,
    pageSize: 10
  });

  const [formData, setFormData] = useState({
    req_id: "",
    map_id: "",
    interviewer_id: "",
    round_type: "",
    interview_date: "",
    interview_time: "",
    remarks: ""
  });

  // Generic navigation filters (any producer may set location.state.filters).
  useNavigationFilters((filters) => {
    if (filters.search != null && filters.search !== "") {
      setSearch(String(filters.search));
    }
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("work_assignments");
    localStorage.removeItem("work_assignment_status");
    localStorage.removeItem("workspace");
    navigate("/login");
  };

  const fetchRequisitions = async () => {
    try {
      const response = await API.get("/my-requisitions");
      setRequisitions(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchCandidates = async () => {
    try {
      const response = await API.get("/interview-candidates");
      setCandidates(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchInterviewers = async () => {
    try {
      const response = await API.get("/active-interviewers");
      setInterviewers(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchSchedules = async () => {
    try {
      const response = await API.get("/interview-schedules");
      setSchedules(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  // EMD interview_types via the token-only bundle endpoint (per-entity route is
  // admin-only). Backend validates round_type against this master (interviewService).
  const fetchRoundOptions = async () => {
    try {
      const bundle = await masterDataClient.getAll();
      setRoundOptions(
        getPublishedRecords(bundle, "interview_types").map((record) => record.name)
      );
    } catch (error) {
      console.log(error);
    }
  };

  const scheduleRows = Array.isArray(schedules) ? schedules : [];

  const filteredSchedules = useMemo(
    () => filterInterviewSchedules(scheduleRows, search),
    [scheduleRows, search]
  );

  const scheduleGridKey = useMemo(() => {
    if (filteredSchedules.length === scheduleRows.length) {
      return "schedule-grid-all";
    }

    return `schedule-grid-filtered-${filteredSchedules
      .map((row) => row.schedule_id)
      .join("-")}`;
  }, [filteredSchedules, scheduleRows.length]);

  useEffect(() => {
    setSchedulePaginationModel((prev) =>
      prev.page === 0 ? prev : { ...prev, page: 0 }
    );
  }, [filteredSchedules]);

  useEffect(() => {
    fetchRequisitions();
    fetchInterviewers();
    fetchRoundOptions();
    fetchSchedules();
  }, []);

  useEffect(() => {
    if (!canManageScheduledInterviews) {
      setScheduledFeedbackHistory([]);
      return;
    }

    (async () => {
      try {
        const response = await interviewClient.getRecruiterScheduledFeedbackHistory();
        const rows = response?.data;
        setScheduledFeedbackHistory(Array.isArray(rows) ? rows : []);
      } catch (error) {
        console.log(error);
        setScheduledFeedbackHistory([]);
      }
    })();
  }, [canManageScheduledInterviews]);

  // Capture Recruiter Requisition Details navigation state on first load only.
  useEffect(() => {
    const requisitionCode = location.state?.requisitionCode;
    const candidateId = location.state?.candidateId;
    const candidateName = location.state?.candidateName;

    if (
      requisitionCode == null ||
      requisitionCode === "" ||
      candidateId == null ||
      candidateId === "" ||
      !String(candidateName || "").trim()
    ) {
      return;
    }

    detailsPrefillState.current = {
      requisitionCode,
      candidateId,
      candidateName: String(candidateName).trim()
    };
  }, []);

  // Prefill from Enterprise Candidate Workspace deep-link (req_id + map_id).
  // Other entry points have no location.state — behaviour unchanged.
  // Re-applies only when a new navigation supplies a different init context
  // (same page instance stays mounted — e.g. second Copilot conversation).
  useEffect(() => {
    const reqId = location.state?.req_id;
    const mapId = location.state?.map_id;
    const initKey = getWorkspaceInitKey(location.state, location.key);

    if (!reqId || !mapId || !initKey) {
      return;
    }

    if (lastWorkspaceInitKey.current === initKey) {
      return;
    }

    lastWorkspaceInitKey.current = initKey;

    let cancelled = false;

    (async () => {
      setFormData((prev) => ({
        ...prev,
        req_id: Number(reqId),
        map_id: Number(mapId)
      }));

      try {
        const response = await API.get(`/interview-candidates/${reqId}`);
        if (!cancelled) {
          setCandidates(response.data.data || []);
        }
      } catch (error) {
        console.log(error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [location.state, location.key]);

  // Optional control initialization (interviewer / round / date / time).
  // Does not replace existing req_id + map_id or details-triple paths.
  // When no values are supplied, form controls keep ATS defaults.
  // Re-applies only when a new navigation supplies a different optional context.
  useEffect(() => {
    const patch = readOptionalScheduleFormInit(location.state);
    const initKey = getOptionalFormInitKey(patch, location.key);

    if (!patch || !initKey) {
      return;
    }

    if (lastOptionalFormInitKey.current === initKey) {
      return;
    }

    lastOptionalFormInitKey.current = initKey;

    setFormData((prev) => ({
      ...prev,
      ...patch
    }));
  }, [location.state, location.key]);

  // Prefill from Recruiter Requisition Details (requisitionCode + candidateId + candidateName).
  // Waits for requisitions, then loads candidates via existing page API before selecting.
  useEffect(() => {
    const prefill = detailsPrefillState.current;

    if (!prefill || detailsPrefillApplied.current) {
      return;
    }

    if (!Array.isArray(requisitions) || requisitions.length === 0) {
      return;
    }

    const matchedReq = requisitions.find(
      (r) =>
        String(r.req_code || "")
          .trim()
          .toUpperCase() ===
        String(prefill.requisitionCode || "")
          .trim()
          .toUpperCase()
    );

    if (!matchedReq?.req_id) {
      detailsPrefillApplied.current = true;
      return;
    }

    detailsPrefillApplied.current = true;

    let cancelled = false;

    (async () => {
      setFormData((prev) => ({
        ...prev,
        req_id: Number(matchedReq.req_id),
        map_id: ""
      }));

      try {
        const response = await API.get(
          `/interview-candidates/${matchedReq.req_id}`
        );
        if (cancelled) {
          return;
        }

        const list = response.data.data || [];
        setCandidates(list);

        const matchedCandidate = list.find(
          (c) =>
            c.candidate_id != null &&
            String(c.candidate_id) === String(prefill.candidateId)
        );

        if (matchedCandidate?.map_id != null) {
          setFormData((prev) => ({
            ...prev,
            req_id: Number(matchedReq.req_id),
            map_id: Number(matchedCandidate.map_id)
          }));
        }
      } catch (error) {
        console.log(error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [requisitions]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const loadCandidatesByRequisition = async (reqId) => {
    try {
      const response = await API.get(`/interview-candidates/${reqId}`);
      setCandidates(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const openRescheduleDialog = (row) => {
    setActiveScheduleRow(row);
    setRescheduleForm({
      interview_date: parseScheduleDisplayDate(row.interview_date),
      interview_time: formatTimeForInput(row.interview_time),
      remarks: row.remarks || ""
    });
    setRescheduleDialogOpen(true);
  };

  const openCancelDialog = (row) => {
    setActiveScheduleRow(row);
    setCancelForm({ cancellation_reason: "", notes: "" });
    setCancelDialogOpen(true);
  };

  const handleRescheduleSubmit = async () => {
    const lookupId = resolveInterviewLookupId(activeScheduleRow);

    if (!lookupId || scheduleActionLoading) {
      return;
    }

    setScheduleActionLoading(true);

    try {
      const result = await interviewClient.rescheduleInterview(lookupId, {
        interview_date: rescheduleForm.interview_date,
        interview_time: rescheduleForm.interview_time,
        remarks: rescheduleForm.remarks
      });

      const snack = buildCalendarSyncSnack({
        baseMessage: result?.toastMessage || "Interview rescheduled successfully.",
        calendarSync: result?.calendarSync
      });

      setFeedbackSnack({
        open: true,
        severity: snack.severity,
        message: snack.message
      });
      setRescheduleDialogOpen(false);
      setActiveScheduleRow(null);
      fetchSchedules();
    } catch (error) {
      setFeedbackSnack({
        open: true,
        severity: "error",
        message:
          error?.response?.data?.message || "Failed to reschedule interview."
      });
    } finally {
      setScheduleActionLoading(false);
    }
  };

  const handleCancelConfirm = async () => {
    const lookupId = resolveInterviewLookupId(activeScheduleRow);

    if (!lookupId || scheduleActionLoading) {
      return;
    }

    if (!String(cancelForm.cancellation_reason || "").trim()) {
      setFeedbackSnack({
        open: true,
        severity: "error",
        message: "Cancellation reason is required."
      });
      return;
    }

    setScheduleActionLoading(true);

    try {
      const result = await interviewClient.cancelInterview(lookupId, {
        cancellation_reason: cancelForm.cancellation_reason,
        notes: cancelForm.notes
      });

      const snack = buildCalendarSyncSnack({
        baseMessage: result?.toastMessage || "Interview cancelled successfully.",
        calendarSync: result?.calendarSync
      });

      setFeedbackSnack({
        open: true,
        severity: snack.severity,
        message: snack.message
      });
      setCancelDialogOpen(false);
      setActiveScheduleRow(null);
      fetchSchedules();
    } catch (error) {
      setFeedbackSnack({
        open: true,
        severity: "error",
        message:
          error?.response?.data?.message || "Failed to cancel interview."
      });
    } finally {
      setScheduleActionLoading(false);
    }
  };

  const buildSchedulePayload = (repeatOptions = null) => {
    const base = {
      req_id: Number(formData.req_id),
      map_id: Number(formData.map_id),
      interviewer_id: Number(formData.interviewer_id),
      round_type: formData.round_type,
      interview_date: formData.interview_date,
      interview_time: formData.interview_time,
      remarks: formData.remarks
    };

    if (!repeatOptions) {
      return base;
    }

    return buildRepeatSchedulePayload(base, {
      repeatConfirmation: true,
      repeatReason: repeatOptions.repeatReason,
      repeatOverrideAcknowledged: repeatOptions.repeatOverrideAcknowledged
    });
  };

  const submitScheduleInterview = async (repeatOptions = null) => {
    setScheduleSubmitLoading(true);

    try {
      await API.post("/schedule-interview", buildSchedulePayload(repeatOptions));

      clearInterviewProgressPreviewCache(formData.map_id);
      setRepeatDialogOpen(false);
      setRepeatPrecheck(null);
      setRepeatForm({ repeatReason: "", repeatOverrideAcknowledged: false });

      setFeedbackSnack({
        open: true,
        severity: "success",
        message: "Interview scheduled successfully."
      });

      fetchSchedules();

      setFormData({
        req_id: "",
        map_id: "",
        interviewer_id: "",
        round_type: "",
        interview_date: "",
        interview_time: "",
        remarks: ""
      });
    } catch (error) {
      const payload = error?.response?.data || {};
      const status = error?.response?.status;
      const message = payload.message || "Failed to schedule interview.";
      const isOfferHoldConflict =
        status === 409 && /offer hold/i.test(String(message));

      setFeedbackSnack({
        open: true,
        severity: isOfferHoldConflict ? "warning" : "error",
        message: isOfferHoldConflict
          ? `${message} Refresh the candidate workspace or contact the assigned recruiter to release the hold.`
          : message
      });

      if (requiresRepeatDialog(payload.guard || payload)) {
        setRepeatPrecheck(payload.guard || payload);
        setRepeatDialogOpen(true);
      }
    } finally {
      setScheduleSubmitLoading(false);
    }
  };

  const handleScheduleInterview = async () => {
    if (
      !formData.req_id
      || !formData.map_id
      || !formData.interviewer_id
      || !formData.round_type
      || !formData.interview_date
      || !formData.interview_time
    ) {
      setFeedbackSnack({
        open: true,
        severity: "warning",
        message: "Complete all required schedule fields before continuing."
      });
      return;
    }

    try {
      const precheckResponse = await interviewClient.getSchedulePrecheck(
        formData.map_id,
        formData.round_type
      );
      const precheck = precheckResponse?.data || precheckResponse;

      if (
        precheck.guardCode === REPEAT_GUARD_CODES.ACTIVE_SCHEDULED
        || precheck.guardCode === REPEAT_GUARD_CODES.PENDING_FEEDBACK
      ) {
        setFeedbackSnack({
          open: true,
          severity: "warning",
          message: precheck.message || "Cannot schedule another session at this stage."
        });
        return;
      }

      if (requiresRepeatDialog(precheck)) {
        setRepeatPrecheck(precheck);
        setRepeatForm({ repeatReason: "", repeatOverrideAcknowledged: false });
        setRepeatDialogOpen(true);
        return;
      }

      await submitScheduleInterview();
    } catch (error) {
      setFeedbackSnack({
        open: true,
        severity: "error",
        message:
          error?.response?.data?.message
          || "Unable to validate repeat interview rules."
      });
    }
  };

  const handleRepeatScheduleConfirm = async () => {
    if (!repeatForm.repeatReason.trim()) {
      setFeedbackSnack({
        open: true,
        severity: "warning",
        message: "A reason is required to schedule another interview at this stage."
      });
      return;
    }

    if (
      repeatPrecheck?.guardCode === REPEAT_GUARD_CODES.OVERRIDE_REJECTED
      && !repeatForm.repeatOverrideAcknowledged
    ) {
      setFeedbackSnack({
        open: true,
        severity: "warning",
        message:
          "Acknowledge the rejected-stage override requirement before continuing."
      });
      return;
    }

    await submitScheduleInterview({
      repeatReason: repeatForm.repeatReason,
      repeatOverrideAcknowledged: repeatForm.repeatOverrideAcknowledged
    });
  };

  const candidateOptions = candidates.map((c) => ({
    value: c.map_id,
    label: `${c.candidate_code} - ${c.candidate_name}`
  }));

  const requisitionOptions = requisitions.map((r) => ({
    value: r.req_id,
    label: `${r.req_code} - ${r.job_title}`
  }));

  console.log("Requisitions:", requisitions);
  console.log("Options:", requisitionOptions);

  const scheduleColumns = [
    {
      field: "req_code",
      headerName: "Req Code",
      minWidth: 110,
      flex: 0.7
    },
    {
      field: "job_title",
      headerName: "Position",
      minWidth: 140,
      flex: 1
    },
    {
      field: "candidate_code",
      headerName: "Candidate Code",
      minWidth: 120,
      flex: 0.7
    },
    {
      field: "candidate_name",
      headerName: "Candidate Name",
      minWidth: 140,
      flex: 1
    },
    {
      field: "round_type",
      headerName: "Round",
      minWidth: 120,
      flex: 0.8
    },
    {
      field: "interviewer_name",
      headerName: "Interviewer",
      minWidth: 130,
      flex: 0.9
    },
    {
      field: "interview_date",
      headerName: "Date",
      minWidth: 100,
      width: 110
    },
    {
      field: "interview_time",
      headerName: "Time",
      minWidth: 90,
      width: 100
    },
    {
      field: "interview_status",
      headerName: "Status",
      minWidth: 110,
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <StatusChip status={params.value || "Scheduled"} variant="soft" size="small" />
      )
    },
    {
      field: "candidate_response_status",
      headerName: "Candidate RSVP",
      minWidth: 150,
      flex: 0.9,
      sortable: false,
      valueGetter: (value) => value || "—",
      renderCell: (params) => (
        <Typography variant="body2" color="text.secondary">
          {formatCandidateResponseLabel(params.value)}
        </Typography>
      )
    },
    {
      field: "feedback_submitted",
      headerName: "Feedback",
      minWidth: 100,
      width: 110,
      sortable: false,
      renderCell: (params) =>
        params.value ? (
          <Button
            size="small"
            variant="contained"
            onClick={() => navigate(`/view-feedback/${params.row.schedule_id}`)}
            sx={{
              textTransform: "none",
              minWidth: 0,
              px: 1.25,
              ...ENTERPRISE_MOBILE_CONTAINED_ACTION_SX
            }}
          >
            View
          </Button>
        ) : (
          <Typography variant="body2" color="text.disabled">
            —
          </Typography>
        )
    },
    ...(canManageScheduledInterviews
      ? [
          {
            field: "schedule_actions",
            headerName: "Actions",
            minWidth: 180,
            width: 190,
            sortable: false,
            filterable: false,
            renderCell: (params) => {
              if (!isRowEligibleForScheduleActions(params.row)) {
                return (
                  <Typography variant="body2" color="text.disabled">
                    —
                  </Typography>
                );
              }

              return (
                <Stack direction="row" spacing={0.5}>
                  <Button
                    size="small"
                    variant="outlined"
                    disabled={scheduleActionLoading}
                    onClick={() => openRescheduleDialog(params.row)}
                    sx={{ textTransform: "none", minWidth: 0, px: 1 }}
                  >
                    Reschedule
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    variant="outlined"
                    disabled={scheduleActionLoading}
                    onClick={() => openCancelDialog(params.row)}
                    sx={{ textTransform: "none", minWidth: 0, px: 1 }}
                  >
                    Cancel
                  </Button>
                </Stack>
              );
            }
          }
        ]
      : [])
  ];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppHeader
        loggedInUser={loggedInUser}
        userRole={userRole}
        onLogout={handleLogout}
      />

      <Box sx={{ display: "flex" }}>
        <RecruiterNavRail loggedInUser={loggedInUser} />

        <Box component="main" sx={{ flex: 1, minWidth: 0, maxWidth: "100%", overflowX: "hidden" }}>
          <Container maxWidth="xl" sx={{ pt: 3, pb: 4 }}>
            <Stack spacing={2}>
              <Box>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 600, color: "text.primary", letterSpacing: "-0.01em" }}
                >
                  Interview Schedule
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Schedule interviews for mapped candidates and track feedback status.
                </Typography>
              </Box>

              <EnterpriseSurface>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, mb: 1.5, color: "text.primary" }}
                >
                  New Interview
                </Typography>

                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Autocomplete
                      size="small"
                      disableClearable
                      sx={autocompleteTouchSx}
                      options={requisitionOptions}
                      getOptionLabel={(option) => option.label || ""}
                      isOptionEqualToValue={(option, value) => option.value === value.value}
                      value={
                        requisitionOptions.find(
                          (option) => option.value === Number(formData.req_id)
                        ) || null
                      }
                      onChange={(_event, selected) => {
                        setFormData({
                          ...formData,
                          req_id: selected.value,
                          map_id: ""
                        });
                        loadCandidatesByRequisition(selected.value);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Requisition"
                          placeholder="Search requisition…"
                          variant="outlined"
                          sx={denseFieldSx}
                        />
                      )}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Autocomplete
                      size="small"
                      disableClearable
                      sx={autocompleteTouchSx}
                      options={candidateOptions}
                      getOptionLabel={(option) => option.label || ""}
                      isOptionEqualToValue={(option, value) => option.value === value.value}
                      value={
                        candidateOptions.find(
                          (option) => option.value === Number(formData.map_id)
                        ) || null
                      }
                      onChange={(_event, selected) => {
                        setFormData({
                          ...formData,
                          map_id: selected.value
                        });
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Candidate"
                          placeholder="Search candidate…"
                          variant="outlined"
                          sx={denseFieldSx}
                        />
                      )}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <FormControl fullWidth size="small" sx={denseFieldSx}>
                      <InputLabel id="interviewer-label">Interviewer</InputLabel>
                      <Select
                        labelId="interviewer-label"
                        name="interviewer_id"
                        label="Interviewer"
                        value={formData.interviewer_id}
                        onChange={handleChange}
                      >
                        <MenuItem value="">
                          <em>Select Interviewer</em>
                        </MenuItem>
                        {interviewers.map((i) => (
                          <MenuItem key={i.panel_id} value={i.panel_id}>
                            {i.interviewer_name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <FormControl fullWidth size="small" sx={denseFieldSx}>
                      <InputLabel id="round-label">Round</InputLabel>
                      <Select
                        labelId="round-label"
                        name="round_type"
                        label="Round"
                        value={formData.round_type}
                        onChange={handleChange}
                      >
                        <MenuItem value="">
                          <em>Select Round</em>
                        </MenuItem>
                        {roundOptions.map((round) => (
                          <MenuItem key={round} value={round}>
                            {round}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      name="interview_date"
                      label="Interview Date"
                      value={formData.interview_date}
                      onChange={handleChange}
                      variant="outlined"
                      slotProps={{ inputLabel: { shrink: true } }}
                      sx={denseFieldSx}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="time"
                      name="interview_time"
                      label="Interview Time"
                      value={formData.interview_time}
                      onChange={handleChange}
                      variant="outlined"
                      slotProps={{ inputLabel: { shrink: true } }}
                      sx={denseFieldSx}
                    />
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      size="small"
                      name="remarks"
                      label="Remarks"
                      placeholder="Optional remarks"
                      value={formData.remarks}
                      onChange={handleChange}
                      multiline
                      minRows={2}
                      variant="filled"
                      sx={denseFieldSx}
                    />
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                      <Button
                        variant="contained"
                        startIcon={<EventAvailableOutlinedIcon />}
                        onClick={handleScheduleInterview}
                        disabled={scheduleSubmitLoading}
                        sx={{
                          textTransform: "none",
                          fontWeight: 600,
                          px: 2.5,
                          ...ENTERPRISE_MOBILE_CONTAINED_ACTION_SX
                        }}
                      >
                        Schedule Interview
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </EnterpriseSurface>

              {canManageScheduledInterviews ? (
                <Box sx={{ mb: 2.5 }}>
                  <PermittedFeedbackHistoryPanel
                    title="Submitted feedback — sessions you scheduled"
                    description="Each row is a separate interview session with submitted feedback. HR feedback is not included."
                    items={scheduledFeedbackHistory}
                    emptyMessage="No submitted feedback yet for interviews you scheduled."
                  />
                </Box>
              ) : null}

              <Box>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.5}
                  alignItems={{ xs: "stretch", sm: "center" }}
                  justifyContent="space-between"
                  sx={{ mb: 1.5 }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Scheduled Interviews
                  </Typography>
                  <SearchBar
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    onInput={(event) => setSearch(event.target.value)}
                    autoComplete="off"
                    placeholder="Search requisition, position, candidate, status, schedule ID…"
                    width={360}
                  />
                </Stack>

                {scheduleRows.length > 0 && filteredSchedules.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                    No matching scheduled interviews. Try a different search term.
                  </Typography>
                ) : (
                  <EnterpriseDataGrid
                    key={scheduleGridKey}
                    rows={filteredSchedules}
                    columns={scheduleColumns}
                    paginationModel={schedulePaginationModel}
                    onPaginationModelChange={setSchedulePaginationModel}
                    getRowId={(row) =>
                      row.schedule_id ??
                      `${row.req_id ?? ""}-${row.candidate_code ?? ""}-${row.interview_date ?? ""}-${row.interview_time ?? ""}`
                    }
                    height={420}
                    sx={{
                      overflowX: "auto",
                      "& .MuiDataGrid-root": {
                        minWidth: "max-content"
                      }
                    }}
                  />
                )}
              </Box>
            </Stack>
          </Container>
        </Box>
      </Box>

      <Dialog
        open={repeatDialogOpen}
        onClose={scheduleSubmitLoading ? undefined : () => setRepeatDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 600 }}>
          Schedule another interview at this stage
        </DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ pt: 0.5 }}>
            {repeatPrecheck?.guardCode === REPEAT_GUARD_CODES.OVERRIDE_REJECTED ? (
              <Alert severity="error">
                The current decision for this stage is Rejected. Only an authorized
                operator (Admin, TA Lead, or requisition assigner) may schedule another
                session after override acknowledgement.
              </Alert>
            ) : (
              <Alert severity="warning">
                A previous session at this stage was completed. Confirm the repeat and
                provide a reason before scheduling.
              </Alert>
            )}

            <Typography variant="body2" color="text.secondary">
              Stage: {repeatPrecheck?.stageBucket || formData.round_type}
              {repeatPrecheck?.previousSessionCount != null
                ? ` · ${repeatPrecheck.previousSessionCount} prior session(s)`
                : ""}
            </Typography>

            {repeatPrecheck?.currentDecision?.outcome ? (
              <Typography variant="body2">
                Previous decision:{" "}
                <strong>{repeatPrecheck.currentDecision.outcome}</strong>
              </Typography>
            ) : null}

            <TextField
              fullWidth
              size="small"
              label="Reason for repeat interview"
              value={repeatForm.repeatReason}
              onChange={(event) =>
                setRepeatForm((prev) => ({
                  ...prev,
                  repeatReason: event.target.value
                }))
              }
              multiline
              minRows={2}
              required
            />

            {repeatPrecheck?.guardCode === REPEAT_GUARD_CODES.OVERRIDE_REJECTED ? (
              <Alert severity="warning" variant="outlined">
                Override acknowledgement is required. The backend will verify your
                authorization before creating the interview.
              </Alert>
            ) : null}

            {repeatPrecheck?.guardCode === REPEAT_GUARD_CODES.OVERRIDE_REJECTED ? (
              <Button
                variant="outlined"
                color="warning"
                onClick={() =>
                  setRepeatForm((prev) => ({
                    ...prev,
                    repeatOverrideAcknowledged: !prev.repeatOverrideAcknowledged
                  }))
                }
                sx={{ alignSelf: "flex-start", textTransform: "none" }}
              >
                {repeatForm.repeatOverrideAcknowledged
                  ? "Override acknowledged"
                  : "Acknowledge rejected-stage override"}
              </Button>
            ) : null}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setRepeatDialogOpen(false)}
            disabled={scheduleSubmitLoading}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleRepeatScheduleConfirm}
            disabled={scheduleSubmitLoading}
            sx={{ textTransform: "none" }}
          >
            Continue
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={rescheduleDialogOpen}
        onClose={scheduleActionLoading ? undefined : () => setRescheduleDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Reschedule interview</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ pt: 0.5 }}>
            {activeScheduleRow ? (
              <Typography variant="body2" color="text.secondary">
                {activeScheduleRow.candidate_name} — {activeScheduleRow.round_type} (
                {activeScheduleRow.interview_date} {activeScheduleRow.interview_time})
              </Typography>
            ) : null}
            <TextField
              fullWidth
              size="small"
              type="date"
              label="New interview date"
              value={rescheduleForm.interview_date}
              onChange={(event) =>
                setRescheduleForm((prev) => ({
                  ...prev,
                  interview_date: event.target.value
                }))
              }
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              fullWidth
              size="small"
              type="time"
              label="New interview time"
              value={rescheduleForm.interview_time}
              onChange={(event) =>
                setRescheduleForm((prev) => ({
                  ...prev,
                  interview_time: event.target.value
                }))
              }
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              fullWidth
              size="small"
              label="Remarks"
              placeholder="Optional remarks"
              value={rescheduleForm.remarks}
              onChange={(event) =>
                setRescheduleForm((prev) => ({ ...prev, remarks: event.target.value }))
              }
              multiline
              minRows={2}
            />
            <Typography variant="caption" color="text.secondary">
              Rescheduling updates this interview in OPTALYNX only. Microsoft Teams meeting
              invites are not updated automatically.
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setRescheduleDialogOpen(false)}
            disabled={scheduleActionLoading}
            sx={{ textTransform: "none" }}
          >
            Close
          </Button>
          <Button
            variant="contained"
            onClick={handleRescheduleSubmit}
            disabled={scheduleActionLoading}
            sx={{ textTransform: "none" }}
          >
            {scheduleActionLoading ? "Saving…" : "Reschedule"}
          </Button>
        </DialogActions>
      </Dialog>

      <EnterpriseConfirmationDialog
        open={cancelDialogOpen}
        title="Cancel interview"
        message={
          activeScheduleRow
            ? `Cancel the ${activeScheduleRow.round_type} interview for ${activeScheduleRow.candidate_name}? This cannot be undone.`
            : "Cancel this interview?"
        }
        confirmLabel="Cancel interview"
        confirmColor="error"
        loading={scheduleActionLoading}
        onClose={() => setCancelDialogOpen(false)}
        onConfirm={handleCancelConfirm}
      >
        <Stack spacing={1.5} sx={{ mt: 1 }}>
          <FormControl fullWidth size="small">
            <InputLabel id="cancel-reason-label">Cancellation reason</InputLabel>
            <Select
              labelId="cancel-reason-label"
              label="Cancellation reason"
              value={cancelForm.cancellation_reason}
              onChange={(event) =>
                setCancelForm((prev) => ({
                  ...prev,
                  cancellation_reason: event.target.value
                }))
              }
            >
              <MenuItem value="">
                <em>Select reason</em>
              </MenuItem>
              {CANCELLATION_REASONS.map((reason) => (
                <MenuItem key={reason} value={reason}>
                  {reason}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            fullWidth
            size="small"
            label="Notes"
            placeholder="Optional notes"
            value={cancelForm.notes}
            onChange={(event) =>
              setCancelForm((prev) => ({ ...prev, notes: event.target.value }))
            }
            multiline
            minRows={2}
          />
          <Typography variant="caption" color="text.secondary">
            Cancelling updates this interview in OPTALYNX only. Microsoft Teams meeting
            invites are not cancelled or updated automatically.
          </Typography>
        </Stack>
      </EnterpriseConfirmationDialog>

      <Snackbar
        open={feedbackSnack.open}
        autoHideDuration={6000}
        onClose={() => setFeedbackSnack((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={feedbackSnack.severity}
          onClose={() => setFeedbackSnack((prev) => ({ ...prev, open: false }))}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {feedbackSnack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default InterviewSchedulePage;
