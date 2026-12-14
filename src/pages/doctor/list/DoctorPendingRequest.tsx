import { useCallback, useEffect, useState } from "react";
import {
  Container,
  Typography,
  Paper,
  Button,
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
  CssBaseline,
  DialogContentText,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import DataTable from "../../../components/dataTable/DataTable";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EventRepeatIcon from "@mui/icons-material/EventRepeat";
import { generateClient } from "aws-amplify/api";
import dayjs from "dayjs";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";
import {
  acceptedByDoctor,
  clinicById,
  newRequestByRequestNo,
  finishedByDoctor,
  followupsByDoctor,
  cancelledByDoctor 
} from "../../../graphql/queries.js";
import { createFinishedRequest, createFollowup, createCancelledRequest, deleteAcceptedRequest,
  updateNewRequest } from "../../../graphql/mutations.js";
import Skeleton from "@mui/material/Skeleton";
import { getTTL } from "../../../utils/ttl.js";

const APPBAR = 50;

// Helper formatters (consistent with other components)
const formatSpecialties = (text?: string) => {
  if (!text) return "N/A";
  return text.toString().replace(/[{}"]/g, "").replace(/,/g, ", ");
};

// Generate a simple unique number (FIN, FOL, etc.)
const generateUniqueNumber = (prefix: string) => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `${prefix}${timestamp}${random}`;
};

interface PendingRequestItem {
  id: string;
  clinic_no?: string;
  request_no?: string;
  patient_name?: string;
  specialist_in?: string;
  procedure_plan?: string;
  request_date_time?: string;
  appointment_date_time?: string;
  additional_procedure?: string;
  equipment?: string;
  medical_history?: string;
  doctor_id?: string;
  doctor_name?: string;
  // from accepted:
  accepted_no?: string;
  accepted_date_time?: string;
  accepted_status?: boolean;
  doctor_no?: string;
  // enriched:
  clinic_name?: string;
  clinic_phone?: string;
  pending_date?: string;
  pending_status?: string;
  dr_name?: string;
}

export default function DoctorPendingRequest() {
  const client = generateClient();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const doctorId = typeof window !== "undefined" ? localStorage.getItem("authUserId") : null;

  const [requests, setRequests] = useState<PendingRequestItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<"table" | "list">(isMobile ? "list" : "list");
  const [processedRequests, setProcessedRequests] = useState<Set<string>>(new Set());
const [search, setSearch] = useState("");

  // Follow-up dialog state
  const [followUpDialogOpen, setFollowUpDialogOpen] = useState(false);
  const [currentRequest, setCurrentRequest] = useState<PendingRequestItem | null>(null);
  const [followUpDateTime, setFollowUpDateTime] = useState<string>("");
  const [followUpReview, setFollowUpReview] = useState<string>("");
  const [reviewDateTime, setReviewDateTime] = useState<string>("");
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
const [cancelRequest, setCancelRequest] = useState<PendingRequestItem | null>(null);
const ListSkeleton = () => (
  <Grid container spacing={2}>
    {Array.from({ length: 6 }).map((_, i) => (
      <Grid item xs={12} sm={6} md={4} key={i}>
        <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />
      </Grid>
    ))}
  </Grid>
);
const canCancelRequest = (appointmentDateTime?: string) => {
  if (!appointmentDateTime || appointmentDateTime === "N/A") return false;

  const appointment = dayjs(appointmentDateTime);
  const now = dayjs();

  return appointment.diff(now, "hour", true) >= 3;
};
const handleCancelOpen = (req: PendingRequestItem) => {

  if (!canCancelRequest(req.appointment_date_time)) {

    setSnackbar({
      open: true,
      message:
        "Cancellation is not allowed within 3 hours of the appointment. Please contact the clinic directly.",
      severity: "error",
    });

    return;
  }

  setCancelRequest(req);
  setCancelDialogOpen(true);
};
const handleCancelConfirm = async () => {
  if (!cancelRequest) return;

  try {

    // 🔒 Safety check (3 hour rule)
    if (!canCancelRequest(cancelRequest.appointment_date_time)) {
      setSnackbar({
        open: true,
        message:
          "Cancellation is not allowed within 3 hours of the appointment.",
        severity: "error",
      });
      return;
    }

    const cancelNo = generateUniqueNumber("CAN");

    // 1️⃣ Create cancel record
    await client.graphql({
      query: createCancelledRequest,
      variables: {
        input: {
          cancel_no: cancelNo,
          request_no: cancelRequest.request_no,
          accepted_no: cancelRequest.accepted_no,
          doctor_no: cancelRequest.doctor_no,
          clinic_no: cancelRequest.clinic_no,
          cancel_date_time: new Date().toISOString(),
          cancel_status: true,
          cancel_reason: "Doctor cancelled the accepted request",
          ttl: getTTL(90),
        },
      },
      authMode: "userPool",
    });

    // 2️⃣ Delete accepted row
    await client.graphql({
      query: deleteAcceptedRequest,
      variables: {
        input: {
          id: cancelRequest.id
        }
      },
      authMode: "userPool",
    });

    // 3️⃣ Reopen request for other doctors
    const reqRes: any = await client.graphql({
      query: newRequestByRequestNo,
      variables: { request_no: cancelRequest.request_no },
      authMode: "userPool",
    });

    const requestItem = reqRes?.data?.newRequestByRequestNo?.items?.[0];

    if (requestItem?.id) {
      await client.graphql({
        query: updateNewRequest,
        variables: {
          input: {
            id: requestItem.id,
            doctor_id: null,
            request_status: true,
            request_status_str: "true",
          },
        },
        authMode: "userPool",
      });
    }

    // Remove from UI immediately
    setProcessedRequests((prev) => new Set(prev).add(cancelRequest.id));

    setSnackbar({
      open: true,
      message: "Request cancelled successfully.",
      severity: "success",
    });

    setCancelDialogOpen(false);
    setCancelRequest(null);

    setTimeout(() => {
      fetchRequests();
    }, 500);

  } catch (error) {
    console.error("Cancel request failed:", error);

    setSnackbar({
      open: true,
      message: "Failed to cancel request.",
      severity: "error",
    });
  }
};
const TableSkeleton = () => (
  <Box sx={{ p: 2 }}>
    {Array.from({ length: 6 }).map((_, i) => (
      <Skeleton
        key={i}
        variant="rectangular"
        height={52}
        sx={{ mb: 1, borderRadius: 1 }}
      />
    ))}
  </Box>
);

  // Snackbar
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({ open: false, message: "", severity: "info" });

  useEffect(() => {
    if (isMobile) setViewMode("list");
    else setViewMode("list"); // keep default list to match style you asked for; change to "table" if you prefer
  }, [isMobile]);
const EmptyPendingState = () => (
  <Paper
    elevation={0}
    sx={{
      mt: 6,
      p: 6,
      borderRadius: 3,
      textAlign: "center",
      backgroundColor: "#fff",
      border: "1px dashed #d0d7e2",
    }}
  >
    <Box
      sx={{
        width: 72,
        height: 72,
        mx: "auto",
        mb: 2,
        borderRadius: "50%",
        backgroundColor: "#fff7ed",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <EventRepeatIcon sx={{ fontSize: 36, color: "#ff9800" }} />
    </Box>

    <Typography variant="h5" fontWeight={700}>
      No Ongoing Requests
    </Typography>

    <Typography variant="body2" color="text.secondary">
      Accepted cases will appear here until completed or followed up.
    </Typography>
  </Paper>
);

  // Fetch accepted requests for this doctor
 const fetchRequests = useCallback(async () => {
  if (!doctorId) {
    setError("Doctor ID not found.");
    setLoading(false);
    return;
  }
  try {
    setLoading(true);
    // 1️⃣ Fetch accepted requests for this doctor
    const acceptedRes: any = await client.graphql({
      query: acceptedByDoctor,
      variables: { doctor_no: doctorId },
      authMode: "userPool",
    });
    const acceptedItems: any[] = acceptedRes?.data?.acceptedByDoctor?.items || [];

    // 2️⃣ Fetch finished requests for this doctor
    const finishedRes: any = await client.graphql({
      query: finishedByDoctor,
      variables: { doctor_no: doctorId },
      authMode: "userPool",
    });
    const finishedItems: any[] = finishedRes?.data?.finishedByDoctor?.items || [];

    // 3️⃣ Fetch follow-ups for this doctor
    const followupRes: any = await client.graphql({
      query: followupsByDoctor,
      variables: { doctor_no: doctorId },
      authMode: "userPool",
    });
    const followupItems: any[] = followupRes?.data?.followupsByDoctor?.items || [];
    const cancelRes: any = await client.graphql({
  query: cancelledByDoctor,
  variables: { doctor_no: doctorId },
  authMode: "userPool",
});

const cancelItems = cancelRes?.data?.cancelledByDoctor?.items || [];  
    // 4️⃣ Filter accepted requests: remove those already finished or followed-up
    const pendingAccepted = acceptedItems.filter(
  (req: any) =>
    !finishedItems.some((f: any) => f.accepted_no === req.accepted_no) &&
    !followupItems.some((f: any) => f.accepted_no === req.accepted_no) &&
    !cancelItems.some((c: any) => c.accepted_no === req.accepted_no)
);

    // 5️⃣ Enrich pending requests
    const enriched = await Promise.all(
      pendingAccepted.map(async (acceptedRaw: any) => {
        try {
          const decryptedAccepted = await decryptPayload(acceptedRaw);

          // Fetch NewRequest details
          let fullRequest: any = {};
          try {
            const reqRes: any = await client.graphql({
              query: newRequestByRequestNo,
              variables: { request_no: decryptedAccepted.request_no },
              authMode: "userPool",
            });
            const list = reqRes?.data?.newRequestByRequestNo?.items || [];
            if (list[0]) fullRequest = await decryptPayload(list[0]);
          } catch (e) {
            console.error("Failed to fetch NewRequest:", e);
          }

          // Fetch clinic details
          let clinicName = decryptedAccepted.clinic_no || "Unknown Clinic";
          let clinicPhone = "";
          try {
            const clinicRes: any = await client.graphql({
              query: clinicById,
              variables: { clinic_id: decryptedAccepted.clinic_no },
              authMode: "userPool",
            });
            const clinicItems = clinicRes?.data?.clinicById?.items || [];
            if (clinicItems[0]) {
              const decClinic = await decryptPayload(clinicItems[0]);
              clinicName = decClinic.clinic_name || clinicName;
              clinicPhone = decClinic.phone_number || "";
            }
          } catch (e) {
            // ignore clinic fetch errors
          }

          // Format pending date
          const pendingDate = decryptedAccepted.accepted_date_time
            ? dayjs(decryptedAccepted.accepted_date_time).format("DD-MM-YYYY hh:mm A")
            : "";

          return {
            id: decryptedAccepted.id,
            accepted_no: decryptedAccepted.accepted_no,
            clinic_no: decryptedAccepted.clinic_no,
            accepted_date_time: decryptedAccepted.accepted_date_time,
            doctor_no: decryptedAccepted.doctor_no,
            pending_date: pendingDate,
            pending_status: decryptedAccepted.accepted_status ? "Pending" : "Closed",
            request_no: fullRequest?.request_no || decryptedAccepted.request_no,
            patient_name: fullRequest?.patient_name || "N/A",
            specialist_in: fullRequest?.specialist_in || "N/A",
            procedure_plan: fullRequest?.procedure_plan || "N/A",
            additional_procedure: fullRequest?.additional_procedure || "N/A",
            equipment: fullRequest?.equipment || "N/A",
            medical_history: fullRequest?.medical_history || "N/A",
            appointment_date_time: fullRequest?.appointment_date_time || "N/A",
            clinic_name: clinicName,
            clinic_phone: clinicPhone,
            doctor_id: fullRequest?.doctor_id || decryptedAccepted.doctor_no,
            dr_name: fullRequest?.doctor_name || "N/A",
          };
        } catch (e) {
          console.error("Error processing accepted item:", e);
          return null;
        }
      })
    )as (PendingRequestItem | null)[];

    // ✅ Type guard filter - TypeScript now knows this is PendingRequestItem[]
    setRequests(enriched.filter((item): item is PendingRequestItem => item !== null));
    setError(null);
  } catch (err) {
    console.error("Failed to fetch pending requests", err);
    setError("Failed to fetch pending requests. Please try again later.");
  } finally {
    setLoading(false);
  }
}, [doctorId]);



  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // Handle Finished
  const handleFinished = useCallback(
    async (req: PendingRequestItem) => {
      try {
        const finishedNo = generateUniqueNumber("FIN");
        const now = new Date().toISOString();

        const finishedInput = {
          request_no: req.request_no,
          finished_no: finishedNo,
          accepted_no: req.accepted_no,
          finished_date_time: now,
          finished_status: true,
          clinic_no: req.clinic_no,
          doctor_no: req.doctor_no,
          ttl: getTTL(90), // 90 days TTL
        };

        await client.graphql({
          query: createFinishedRequest,
          variables: { input: finishedInput },
          authMode: "userPool",
        } as any);

        // Mark processed
        setProcessedRequests((prev) => new Set(prev).add(req.id));

        setSnackbar({
          open: true,
          message: "Request marked as finished successfully!",
          severity: "success",
        });

        // Refresh shortly
        setTimeout(() => {
          fetchRequests();
        }, 500);
      } catch (error) {
        console.error("Failed to finish request:", error);
        setSnackbar({
          open: true,
          message: "Failed to mark request as finished.",
          severity: "error",
        });
      }
    },
    [fetchRequests]
  );

  // Open Follow-up dialog
  const handleFollowUpOpen = useCallback((req: PendingRequestItem) => {
    setCurrentRequest(req);
    setFollowUpDialogOpen(true);

    const nextWeek = dayjs().add(7, "day").format("YYYY-MM-DDTHH:mm");
    setFollowUpDateTime(nextWeek);

    const now = dayjs().format("YYYY-MM-DDTHH:mm");
    setReviewDateTime(now);
    setFollowUpReview("");
  }, []);

  // Submit Follow-up
  const handleFollowUpSubmit = useCallback(async () => {
    if (!followUpDateTime || !reviewDateTime || !currentRequest) return;

    try {
      const followNo = generateUniqueNumber("FOL");
      const now = new Date().toISOString();

      const followupAppointmentISO = new Date(followUpDateTime).toISOString();
      const reviewDateTimeISO = new Date(reviewDateTime).toISOString();

      const followupInput = {
        follow_no: followNo,
        request_no: currentRequest.request_no,
        accepted_no: currentRequest.accepted_no,
        clinic_no: currentRequest.clinic_no,
        doctor_no: currentRequest.doctor_no,
        followup_appointment_date_time: followupAppointmentISO,
        followup_date_time: now,
        followup_status: true,
        review: followUpReview || "",
        review_date_time: reviewDateTimeISO,
        followups_clinic_status: true,
        followups_doctor_status: false,
        ttl: getTTL(90), // 90 days TTL
      };

      await client.graphql({
        query: createFollowup,
        variables: { input: followupInput },
        authMode: "userPool",
      } as any);

      setProcessedRequests((prev) => new Set(prev).add(currentRequest.id));

      setSnackbar({
        open: true,
        message: "Follow-up scheduled successfully!",
        severity: "success",
      });

      setFollowUpDialogOpen(false);
      setCurrentRequest(null);
      setFollowUpDateTime("");
      setReviewDateTime("");
      setFollowUpReview("");

      setTimeout(() => fetchRequests(), 500);
    } catch (error) {
      console.error("Follow-up failed:", error);
      setSnackbar({
        open: true,
        message: "Failed to schedule follow-up.",
        severity: "error",
      });
    }
  }, [followUpDateTime, reviewDateTime, followUpReview, currentRequest, fetchRequests]);

  const handleFollowUpClose = useCallback(() => {
    setFollowUpDialogOpen(false);
    setCurrentRequest(null);
    setFollowUpDateTime("");
    setReviewDateTime("");
    setFollowUpReview("");
  }, []);

  // Filter out processed
  const displayedRequests = requests
  .filter((r) => !processedRequests.has(r.id))
  .filter((r) =>
    r.patient_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.clinic_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.request_no?.toLowerCase().includes(search.toLowerCase())
  );

  // Data table columns
  const columns = [
    { field: "id", headerName: "ID", minWidth: 50, flex: 1 },
    { field: "request_no", headerName: "Request No", minWidth: 150, flex: 2 },
    { field: "accepted_no", headerName: "Accepted No", minWidth: 150, flex: 2 },
    { field: "patient_name", headerName: "Patient Name", minWidth: 200, flex: 2 },
    { field: "clinic_name", headerName: "Clinic Name", minWidth: 200, flex: 2 },
    { field: "pending_date", headerName: "Pending Since", minWidth: 150, flex: 2 },
    { field: "pending_status", headerName: "Status", minWidth: 100, flex: 1 },
  ];

  // Card component
  const PendingRequestCard = ({ request }: { request: PendingRequestItem }) => {
  const r = request;

  const formatDateTime = (dateTimeString?: string) => {
    if (!dateTimeString || dateTimeString === "N/A") {
      return { date: "N/A", time: "" };
    }
    try {
      const date = new Date(dateTimeString);
      const day = date.getDate();
      const month = date.toLocaleDateString("en-US", { month: "short" });
      const time = date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      return { date: `${day}-${month}`, time };
    } catch {
      return { date: "N/A", time: "" };
    }
  };

  const { date, time } = formatDateTime(r.appointment_date_time);

  const clamp = {
    display: "-webkit-box",
    WebkitLineClamp: 3,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  } as const;

  return (
    <Card
      variant="outlined"
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 2,
        border: "1px solid #e0e0e0",
        backgroundColor: "#fff",
        transition: "all 0.3s ease",
        "&:hover": {
          boxShadow: 4,
          transform: "translateY(-4px)",
          border: "1px solid #ff9800",
        },
      }}
    >
      {/* ---------- HEADER ---------- */}
      <CardHeader
        title={
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#ff9800" }}>
            {r.patient_name || "Unknown Patient"}
          </Typography>
        }
        subheader={
          <Stack direction="column" spacing={0.25}>
            <Typography variant="caption" sx={{ color: "#777" }}>
              Status: {r.pending_status ?? "Pending"} • Clinic:{" "}
              {r.clinic_name ?? "N/A"}
            </Typography>
          </Stack>
        }
        sx={{ pb: 0.5 }}
      />

      {/* ---------- BODY ---------- */}
      <CardContent sx={{ py: 0.5, flexGrow: 1, minHeight: 220 }}>
        <Box sx={{ display: "flex", gap: 2, height: "100%" }}>
          {/* LEFT DETAILS */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack spacing={0.5}>
              {r.specialist_in && r.specialist_in !== "N/A" && (
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#777" }}>
                    SPECIALIST IN
                  </Typography>
                  <Typography variant="body2" sx={clamp}>
                    {formatSpecialties(r.specialist_in)}
                  </Typography>
                </Box>
              )}

              {r.procedure_plan && r.procedure_plan !== "N/A" && (
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#777" }}>
                    PROCEDURE PLAN
                  </Typography>
                  <Typography variant="body2" sx={clamp}>
                    {formatSpecialties(r.procedure_plan)}
                  </Typography>
                </Box>
              )}

              {r.additional_procedure && r.additional_procedure !== "N/A" && (
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#777" }}>
                    ADDITIONAL PROCEDURE
                  </Typography>
                  <Typography variant="body2" sx={clamp}>
                    {r.additional_procedure}
                  </Typography>
                </Box>
              )}

              {r.medical_history && r.medical_history !== "N/A" && (
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#777" }}>
                    MEDICAL HISTORY
                  </Typography>
                  <Typography variant="body2" sx={clamp}>
                    {r.medical_history}
                  </Typography>
                </Box>
              )}
            </Stack>
          </Box>

          {/* RIGHT APPOINTMENT BOX */}
          <Box sx={{ width: 150 }}>
            {r.appointment_date_time && r.appointment_date_time !== "N/A" && (
              <Box
                sx={{
                  border: "2px solid #ff9800",
                  borderRadius: 1.5,
                  p: "12px 16px",
                  textAlign: "center",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 700, color: "#777", mb: 0.5 }}
                >
                  Appointment
                </Typography>
                <Typography sx={{ fontWeight: 600 }}>{date}</Typography>
                <Typography sx={{ fontWeight: 600 }}>{time}</Typography>
              </Box>
            )}
          </Box>
        </Box>

        {/* ---------- ACTIONS ---------- */}
        <Box sx={{ display: "flex", justifyContent: "center", mt: -3}}>
          <Stack direction="row" spacing={0.5}>
            <Button
              size="small"
              variant="contained"
              color="success"
              startIcon={<CheckCircleIcon fontSize="small" />}
              onClick={() => handleFinished(r)}
              sx={{
                fontSize: "0.75rem",
                px: 1,
                py: 0.5,
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Finished
            </Button>

            <Button
              size="small"
              variant="outlined"
              color="primary"
              startIcon={<EventRepeatIcon fontSize="small" />}
              onClick={() => handleFollowUpOpen(r)}
              sx={{
                fontSize: "0.75rem",
                px: 1,
                py: 0.5,
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Follow-up
            </Button>
            <Button
  size="small"
  variant="outlined"
  color="error"
  startIcon={<ErrorOutlineIcon fontSize="small" />}
  disabled={!canCancelRequest(r.appointment_date_time)}
  onClick={() => handleCancelOpen(r)}
  sx={{
    fontSize: "0.75rem",
    px: 1,
    py: 0.5,
    textTransform: "none",
    fontWeight: 600,
  }}
>
  Cancel
</Button>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
};


  // Error UI
  if (error) {
    return (
      <Container maxWidth="sm" style={{ marginTop: "50px" }}>
        <Paper elevation={3} style={{ padding: "20px", textAlign: "center", backgroundColor: "#ffeaea", borderRadius: "10px" }}>
          <ErrorOutlineIcon style={{ fontSize: "50px", color: "#f44336" }} />
          <Typography variant="h6" style={{ marginTop: "10px", color: "#d32f2f", fontWeight: "bold" }}>{error}</Typography>
          <Button variant="contained" color="primary" onClick={() => { setError(null); setLoading(true); fetchRequests(); }} style={{ marginTop: "20px", borderRadius: "8px", padding: "10px 20px" }}>
            Retry
          </Button>
        </Paper>
      </Container>
    );
  }

  // Main UI
  return (
    <>
      <CssBaseline />
      <Box
              sx={{
                pt: `${APPBAR}px`,
                minHeight: "100vh",
                backgroundImage: "url('/background.svg')",
                backgroundSize: "cover",
              }}
            >
       <Container maxWidth={false} sx={{ mt: 4 }}>
          <Box
  sx={{
    mb: 4,
    borderRadius: 3,
    p: 3,
    background: "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
    color: "#fff",
    position: "relative",
    overflow: "hidden",
  }}
>
  {/* Decorative blur */}
  <Box
    sx={{
      position: "absolute",
      top: -40,
      right: -40,
      width: 160,
      height: 160,
      bgcolor: "rgba(255,255,255,0.15)",
      borderRadius: "50%",
      filter: "blur(24px)",
    }}
  />
  <Box
    sx={{
      position: "absolute",
      bottom: -40,
      left: -40,
      width: 120,
      height: 120,
      bgcolor: "rgba(255,255,255,0.12)",
      borderRadius: "50%",
      filter: "blur(20px)",
    }}
  />

  <Stack
    direction={{ xs: "column", sm: "row" }}
    justifyContent="space-between"
    spacing={3}
    sx={{ position: "relative", zIndex: 1 }}
  >
    {/* Left */}
    <Box>
      <Typography variant="h4" fontWeight={700}>
        Ongoing Requests
      </Typography>
      <Typography sx={{ opacity: 0.9, mt: 1 }}>
        Accepted cases awaiting completion or follow-up
      </Typography>
    </Box>

    {/* Right */}
    <Stack direction="row" spacing={2} alignItems="center">
      <TextField
        size="small"
        placeholder="Search patient / clinic / request..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{
          minWidth: 260,
          "& .MuiOutlinedInput-root": {
            color: "#fff",
            backgroundColor: "rgba(255,255,255,0.15)",
            backdropFilter: "blur(6px)",
            borderRadius: 2,
            height: 40,
            "& fieldset": {
              borderColor: "rgba(255,255,255,0.35)",
            },
          },
          "& input::placeholder": {
            color: "rgba(255,255,255,0.75)",
          },
        }}
      />
    </Stack>
  </Stack>
</Box>


          {viewMode === "table" && (
  loading ? (
    <TableSkeleton />
  ) : displayedRequests.length > 0 ? (
    <DataTable rows={displayedRequests} columns={columns} requestType="accepted" />
  ) : (
    <EmptyPendingState />
  )
)}

{viewMode === "list" && (
  loading ? (
    <ListSkeleton />
  ) : displayedRequests.length > 0 ? (
    <Grid container spacing={2}>
      {displayedRequests.map((request) => (
        <Grid item xs={12} sm={6} md={4} key={request.id}>
          <PendingRequestCard request={request} />
        </Grid>
      ))}
    </Grid>
  ) : (
    <EmptyPendingState />
  )
)}

        </Container>

        {/* Follow-up Dialog */}
        <Dialog open={followUpDialogOpen} onClose={handleFollowUpClose} maxWidth="sm" fullWidth>
          <DialogTitle>Schedule Follow-up</DialogTitle>
          <DialogContent dividers>
            <DialogContentText sx={{ mb: 2 }}>Schedule a follow-up appointment and optionally add a review.</DialogContentText>
            <Stack spacing={2}>
              <TextField label="Follow-up Appointment Date & Time" type="datetime-local" value={followUpDateTime} onChange={(e) => setFollowUpDateTime(e.target.value)} InputLabelProps={{ shrink: true }} fullWidth required helperText="When should the patient come for follow-up?" />
              <TextField label="Review Date & Time" type="datetime-local" value={reviewDateTime} onChange={(e) => setReviewDateTime(e.target.value)} InputLabelProps={{ shrink: true }} fullWidth required helperText="When should this follow-up be reviewed?" />
              <TextField label="Review / Notes" multiline minRows={4} value={followUpReview} onChange={(e) => setFollowUpReview(e.target.value)} fullWidth placeholder="Add any notes or review for this follow-up..." helperText="Optional: Add treatment notes, observations, or instructions" />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleFollowUpClose}>Cancel</Button>
            <Button onClick={handleFollowUpSubmit} variant="contained" color="primary" disabled={!followUpDateTime || !reviewDateTime}>Schedule Follow-up</Button>
          </DialogActions>
        </Dialog>
        <Dialog
  open={cancelDialogOpen}
  onClose={() => setCancelDialogOpen(false)}
  maxWidth="sm"
  fullWidth
>
  <DialogTitle sx={{ color: "#d32f2f", fontWeight: 700 }}>
    Cancel Accepted Request
  </DialogTitle>

  <DialogContent>

    <DialogContentText sx={{ mb: 2, fontWeight: 600 }}>
      ⚠ Cancellation Warning
    </DialogContentText>

    <DialogContentText sx={{ mb: 2 }}>
      Cancelling this accepted request may negatively impact your doctor
      rating, feedback, and reliability score on the platform.
    </DialogContentText>

    <DialogContentText sx={{ mb: 2 }}>
      Frequent cancellations can reduce your visibility to clinics and may
      affect future case assignments.
    </DialogContentText>

    <DialogContentText sx={{ color: "#d32f2f", fontWeight: 600 }}>
      Please cancel only if absolutely necessary.
    </DialogContentText>

  </DialogContent>

  <DialogActions>

    <Button onClick={() => setCancelDialogOpen(false)}>
      Keep Request
    </Button>

    <Button
      variant="contained"
      color="error"
      onClick={handleCancelConfirm}
    >
      Confirm Cancellation
    </Button>

  </DialogActions>
</Dialog>
        {/* Snackbar */}
        <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
          <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: "100%" }}>{snackbar.message}</Alert>
        </Snackbar>
      </Box>
    </>
  );
}
