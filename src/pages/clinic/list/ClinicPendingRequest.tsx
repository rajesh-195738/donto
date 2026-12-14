import { useCallback, useEffect, useState,memo } from "react";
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
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EventRepeatIcon from "@mui/icons-material/EventRepeat";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import DataTable from "../../../components/dataTable/DataTable";
import { generateClient } from "@aws-amplify/api";
import dayjs from "dayjs";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";
import {
  acceptedByClinic,
  newRequestByRequestNo,finishedByRequest,followupByRequest
} from "../../../graphql/queries.js";
import { createFinishedRequest, createFollowup,updateAcceptedRequest, createCancelledRequest,
  deleteAcceptedRequest,
  updateNewRequest } from "../../../graphql/mutations.js";
import { doctorByDoctorId } from "../../../graphql/customQueries.js";


import Skeleton from "@mui/material/Skeleton";
import { getTTL } from "../../../utils/ttl.js";

/* ---------- SKELETONS ---------- */

const ListSkeleton = () => (
  <Grid container spacing={2}>
    {Array.from({ length: 6 }).map((_, i) => (
      <Grid item xs={12} sm={6} md={4} key={i}>
        <Skeleton
          variant="rectangular"
          height={260}
          sx={{ borderRadius: 2 }}
        />
      </Grid>
    ))}
  </Grid>
);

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

const APPBAR = 50;
const doctorCache = new Map<string, any>();

const formatSpecialties = (text: string) => {
  return text?.toString().replace(/[{}"]/g, "").replace(/,/g, ", ");
};

const generateUniqueNumber = (prefix: string) => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `${prefix}${timestamp}${random}`;
};

export default function ClinicPendingRequest() {
  const client = generateClient();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
const [search, setSearch] = useState("");
  const clinicId = localStorage.getItem("clinicId");
  const [requests, setRequests] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<"table" | "list">("list");
  const [processedRequests, setProcessedRequests] = useState<Set<string>>(new Set());
const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
const [cancelRequest, setCancelRequest] = useState<any>(null);
  const [followUpDialogOpen, setFollowUpDialogOpen] = useState(false);
  const [currentRequest, setCurrentRequest] = useState<any>(null);
  const [followUpDateTime, setFollowUpDateTime] = useState<string>("");
  const [followUpReview, setFollowUpReview] = useState<string>("");
  const [reviewDateTime, setReviewDateTime] = useState<string>("");
const handleCancelOpen = (req: any) => {
  setCancelRequest(req);
  setCancelDialogOpen(true);
};
const canCancelRequest = (appointmentDateTime?: string) => {
  if (!appointmentDateTime || appointmentDateTime === "N/A") return false;

  const appointment = dayjs(appointmentDateTime);
  const now = dayjs();

  return appointment.diff(now, "hour", true) >= 3;
};
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({ open: false, message: "", severity: "info" });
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

    <Typography variant="h5" fontWeight={700} gutterBottom>
      No Pending Requests
    </Typography>

    <Typography variant="body2" color="text.secondary">
      Accepted requests awaiting completion or follow-up will appear here.
    </Typography>
  </Paper>
);
const handleCancelConfirm = async () => {
  
  if (!cancelRequest) return;

  try {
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

    // 1️⃣ Create cancellation record
    await client.graphql({
      query: createCancelledRequest,
      variables: {
        input: {
          cancel_no: cancelNo,
          request_no: cancelRequest.request_no,
          accepted_no: cancelRequest.accepted_no,
          doctor_no: cancelRequest.doctor_id || cancelRequest.doctor_no,
          clinic_no: cancelRequest.clinic_no,
          cancel_date_time: new Date().toISOString(),
          cancel_status: true,
          cancel_reason: "Clinic cancelled the accepted request",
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
          id: cancelRequest.id,
        },
      },
      authMode: "userPool",
    });

    // 3️⃣ Reopen request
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

    setProcessedRequests((prev) => new Set(prev).add(cancelRequest.id));

    setSnackbar({
      open: true,
      message: "Request cancelled successfully.",
      severity: "success",
    });

    setCancelDialogOpen(false);
    setCancelRequest(null);

    setTimeout(fetchRequests, 500);

  } catch (error) {
    console.error("Clinic cancel failed:", error);

    setSnackbar({
      open: true,
      message: "Failed to cancel request.",
      severity: "error",
    });
  }
};
  useEffect(() => {
    if (isMobile) setViewMode("list");
  }, [isMobile]);

  const fetchRequests = useCallback(async () => {
  if (!clinicId) {
    setError("Clinic ID not found.");
    setLoading(false);
    return;
  }

  try {
    const res = await client.graphql({
      query: acceptedByClinic,
      variables: { clinic_no: clinicId, limit:50 },authMode: "userPool",
    });

    let items: any[] = [];
    if ("data" in res && res.data && (res.data as any).acceptedByClinic) {
      items = (res.data as any).acceptedByClinic.items || [];
    }

   const updatedItems = (
  await Promise.all(
    items.map(async (req: any) => {
      // 🔓 decrypt accepted record
      const decryptedAccepted = await decryptPayload(req);
      const reqNo = decryptedAccepted.request_no;

      // ****************************************************
      // 1️⃣ CHECK FINISHED REQUEST → IF EXISTS, SKIP
      // ****************************************************
      let finishRes: any = null;

      try {
        finishRes = await client.graphql({
          query: finishedByRequest,
          variables: { request_no: reqNo },
          authMode: "userPool",
        });
      } catch (e) {
        console.warn("Finish check failed", e);
      }

      const finishedList =
        finishRes?.data?.finishedByRequest?.items?.filter(
          (x: any) => x?.finished_status === true
        ) || [];

      if (finishedList.length > 0) {
        return null; // ⛔ skip
      }

      // ****************************************************
      // 2️⃣ CHECK FOLLOWUP TABLE → IF EXISTS, SKIP
      // ****************************************************
      let followRes: any = null;

      try {
        followRes = await client.graphql({
          query: followupByRequest,
          variables: { request_no: reqNo },
          authMode: "userPool",
        });
      } catch (e) {
        console.warn("Followup check failed", e);
      }

      const followList =
        followRes?.data?.followupByRequest?.items || [];

      if (followList.length > 0) {
        return null; // ⛔ skip
      }

      // ****************************************************
      // 3️⃣ LOAD FULL REQUEST DETAILS
      // ****************************************************
      let fullRequest: any = {};

      try {
        const reqRes: any = await client.graphql({
          query: newRequestByRequestNo,
          variables: { request_no: reqNo },
          authMode: "userPool",
        });

        const list =
          reqRes?.data?.newRequestByRequestNo?.items || [];

        if (list[0]) {
          fullRequest = await decryptPayload(list[0]).catch(
            () => list[0]
          );
        }
      } catch (e) {
        console.error("Failed to load full NewRequest:", e);
      }

      // ****************************************************
      // 4️⃣ DOCTOR NAME (CACHED)
      // ****************************************************
      const doctorId = (
        fullRequest.doctor_id ||
        decryptedAccepted.doctor_id
      )?.toString();

      const doctorObj = await fetchDoctor(doctorId);
      const doctorName = doctorObj?.dr_name || "N/A";

      // ****************************************************
      // 5️⃣ FINAL OBJECT
      // ****************************************************
      return {
        id: decryptedAccepted.id,
        accepted_no: decryptedAccepted.accepted_no,
        clinic_no: decryptedAccepted.clinic_no,
        accepted_date_time: decryptedAccepted.accepted_date_time,
        doctor_no: decryptedAccepted.doctor_no,

        pending_date: dayjs(
          decryptedAccepted.accepted_date_time
        ).format("DD-MM-YYYY hh:mm A"),

        pending_status: decryptedAccepted.accepted_status
          ? "Pending"
          : "Closed",

        // Request details
        request_no: fullRequest.request_no || reqNo,
        patient_name: fullRequest.patient_name || "N/A",
        specialist_in: fullRequest.specialist_in || "N/A",
        procedure_plan: fullRequest.procedure_plan || "N/A",
        additional_procedure:
          fullRequest.additional_procedure || "N/A",
        equipment: fullRequest.equipment || "N/A",
        medical_history:
          fullRequest.medical_history || "N/A",
        appointment_date_time:
          fullRequest.appointment_date_time || "N/A",

        doctor_id:
          fullRequest.doctor_id || decryptedAccepted.doctor_no,
        dr_name: doctorName,
      };
    })
  )
).filter(Boolean);


    setRequests(updatedItems);
    setError(null);
  } catch (err) {
    console.error("Failed to fetch Pending requests", err);
    setError("Failed to fetch Pending requests. Please try again later.");
  } finally {
    setLoading(false);
  }
}, [clinicId]);


  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);
const fetchDoctor = async (doctorId?: string) => {
  if (!doctorId) return null;
  if (doctorCache.has(doctorId)) return doctorCache.get(doctorId);

  let doctorData = null;
  try {
    const drRes: any = await client.graphql({
      query: doctorByDoctorId, // your custom query
      variables: { doctor_id: doctorId },authMode: "userPool",
    });
    const maybe = drRes?.data?.doctorById?.items?.[0];
    doctorData = maybe ? await decryptPayload(maybe).catch(() => maybe) : null;
  } catch (e) {}
  doctorCache.set(doctorId, doctorData);
  return doctorData;
};

  const handleFinished = useCallback(
  async (req: any) => {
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
        doctor_no: req.doctor_id || req.doctor_no,
        ttl: getTTL(90), // 90 days TTL
      };

      // 1️⃣ Create finished record
      await client.graphql({
        query: createFinishedRequest,
        variables: { input: finishedInput },authMode: "userPool",
      });

      // 2️⃣ Update accepted_status = false
      await client.graphql({
        query: updateAcceptedRequest,
        variables: {
          input: {
            id: req.id, // accepted record ID
            accepted_status: false,
          },
        },authMode: "userPool",
      });

      setProcessedRequests((prev) => new Set(prev).add(req.id));

      setSnackbar({
        open: true,
        message: "Request marked as finished successfully!",
        severity: "success",
      });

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

  const handleFollowUpOpen = useCallback((req: any) => {
    setCurrentRequest(req);
    setFollowUpDialogOpen(true);
    const nextWeek = dayjs().add(7, "day").format("YYYY-MM-DDTHH:mm");
    setFollowUpDateTime(nextWeek);
    const now = dayjs().format("YYYY-MM-DDTHH:mm");
    setReviewDateTime(now);
    setFollowUpReview("");
  }, []);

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
        doctor_no: currentRequest.doctor_id || currentRequest.doctor_no,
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
        variables: { input: followupInput },authMode: "userPool",
      });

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

      setTimeout(() => {
        fetchRequests();
      }, 500);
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

 const displayedRequests = loading
  ? []
  : requests
      .filter((req) => !processedRequests.has(req.id))
      .filter(
        (req) =>
          req.patient_name?.toLowerCase().includes(search.toLowerCase()) ||
          req.dr_name?.toLowerCase().includes(search.toLowerCase()) ||
          req.request_no?.toLowerCase().includes(search.toLowerCase())
      );



  const columns = [
    { field: "id", headerName: "ID", minWidth: 50, flex: 1 },
    { field: "request_no", headerName: "Request No", minWidth: 150, flex: 2 },
    { field: "accepted_no", headerName: "Accepted No", minWidth: 150, flex: 2 },
    { field: "patient_name", headerName: "Patient Name", minWidth: 200, flex: 2 },
    { field: "dr_name", headerName: "Doctor Name", minWidth: 200, flex: 2 },
    { field: "pending_date", headerName: "Appointment Date", minWidth: 150, flex: 2 },
    { field: "pending_status", headerName: "Status", minWidth: 100, flex: 2 },
  ];

 const PendingRequestCard = memo(
  ({ request }: { request: any }) => {
    const r = request;

    const formatDateTime = (dateTimeString: string) => {
      if (!dateTimeString || dateTimeString === "N/A") return { date: "N/A", time: "" };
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
        return { date: dateTimeString, time: "" };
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
       style={{ borderRadius: '8px', height: '100%', backgroundColor: '#f5f5f5' }}
        variant="outlined"
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          mb: 2,
          borderRadius: 2,
          border: "1px solid #e0e0e0",
          backgroundColor: "#fff",
          "&:hover": {
            boxShadow: 4,
            transform: "translateY(-4px)",
            border: "1px solid #ff9800",
          },
          transition: "all 0.3s ease",
        }}
      >
        <CardHeader
          title={
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#ff9800" }}>
              {r.patient_name || "Unknown Patient"}
            </Typography>
          }
          subheader={
            <Stack direction="column" spacing={0.25} sx={{ mt: 0 }}>
              <Typography variant="caption" sx={{ color: "#777" }}>
                Status: {r.pending_status ?? "Pending"} • Doctor: {r.dr_name ?? "N/A"}
              </Typography>
            </Stack>
          }
          sx={{ pb: 0.1}}
        />

        <CardContent sx={{ py: 0.5, flexGrow: 1, minHeight: 220 }}>
          <Box sx={{ display: "flex", gap: 2, alignItems: "stretch", height: "100%" }}>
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

            <Box sx={{ width: 150, display: "flex", flexDirection: "column" }}>
              {r.appointment_date_time && r.appointment_date_time !== "N/A" && (
                <Box
                  sx={{
                    border: "2px solid #ff9800",
                    borderRadius: 1.5,
                    p: "12px 16px",
                    textAlign: "center",
                    flexShrink: 0,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 700, color: "#777", display: "block", mb: 0.5 }}
                  >
                    Appointment
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, color: "#333", fontSize: "0.95rem" }}
                  >
                    {date}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, color: "#333", fontSize: "0.95rem" }}
                  >
                    {time}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
          <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', mt: -3 }}>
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
                    minWidth: "auto",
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
                    minWidth: "auto",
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
  });

  if (error) {
    return (
      <Container maxWidth="sm" style={{ marginTop: "50px" }}>
        <Paper
          elevation={3}
          style={{
            padding: "20px",
            textAlign: "center",
            backgroundColor: "#ffeaea",
            borderRadius: "10px",
          }}
        >
          <ErrorOutlineIcon style={{ fontSize: "50px", color: "#f44336" }} />
          <Typography
            variant="h6"
            style={{ marginTop: "10px", color: "#d32f2f", fontWeight: "bold" }}
          >
            {error}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => {
              setError(null);
              setLoading(true);
              fetchRequests();
            }}
            style={{ marginTop: "20px", borderRadius: "8px", padding: "10px 20px" }}
          >
            Retry
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <>
      <CssBaseline />
      <Box sx={{ pt: `${APPBAR}px`,minHeight: "100vh",    backgroundImage: "url('/background.svg')",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center top",
    backgroundSize: "cover",}}>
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
  {/* Decorative blur circles */}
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
  alignItems={{ xs: "stretch", sm: "flex-start" }}
  justifyContent="space-between"
  spacing={3}
  sx={{ position: "relative", zIndex: 1 }}
>
  {/* LEFT: Title + Subtitle */}
  <Box>
    <Typography
      variant="h4"
      fontWeight={700}
      sx={{ lineHeight: 1.2 }}
    >
      Pending Requests
    </Typography>

    <Typography
      sx={{
        opacity: 0.9,
        mt: 1,
        maxWidth: 560,
      }}
    >
      Accepted requests awaiting completion or follow-up will appear here.
    </Typography>
  </Box>

  {/* RIGHT: Search + Toggle */}
  <Stack
    direction="row"
    spacing={2}
    alignItems="center"
    sx={{
      justifyContent: { xs: "flex-start", sm: "flex-end" },
      mt: { xs: 2, sm: 0 },
    }}
  >
    {/* 🔍 Search */}
    <TextField
      size="small"
      placeholder="Search patient / doctor / request..."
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
          "&:hover fieldset": {
            borderColor: "#fff",
          },
          "&.Mui-focused fieldset": {
            borderColor: "#fff",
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
    <DataTable
      rows={displayedRequests}
      columns={columns}
      requestType="accepted"
    />
  ) : (
    <EmptyPendingState />
  )
)}
{viewMode === "list" && (
  loading ? (
    <ListSkeleton />
  ) : displayedRequests.length > 0 ? (
    <Grid container spacing={2} alignItems="stretch">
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

        <Dialog open={followUpDialogOpen} onClose={handleFollowUpClose} maxWidth="sm" fullWidth>
          <DialogTitle>Schedule Follow-up</DialogTitle>
          <DialogContent dividers>
            <DialogContentText sx={{ mb: 2 }}>
              Schedule a follow-up appointment and optionally add a review.
            </DialogContentText>
            <Stack spacing={2}>
              <TextField
                label="Follow-up Appointment Date & Time"
                type="datetime-local"
                value={followUpDateTime}
                onChange={(e) => setFollowUpDateTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                required
                helperText="When should the patient come for follow-up?"
              />
              <TextField
                label="Review Date & Time"
                type="datetime-local"
                value={reviewDateTime}
                onChange={(e) => setReviewDateTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                required
                helperText="When should this follow-up be reviewed?"
              />
              <TextField
                label="Review / Notes"
                multiline
                minRows={4}
                value={followUpReview}
                onChange={(e) => setFollowUpReview(e.target.value)}
                fullWidth
                placeholder="Add any notes or review for this follow-up..."
                helperText="Optional: Add treatment notes, observations, or instructions"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleFollowUpClose}>Cancel</Button>
            <Button
              onClick={handleFollowUpSubmit}
              variant="contained"
              color="primary"
              disabled={!followUpDateTime || !reviewDateTime}
            >
              Schedule Follow-up
            </Button>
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
    <DialogContentText sx={{ mb: 2 }}>
      Cancelling this request will release the doctor and reopen the case for reassignment.
    </DialogContentText>

    <DialogContentText sx={{ color: "#d32f2f", fontWeight: 600 }}>
      Please confirm only if the case should be reassigned.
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
        <Snackbar 
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            sx={{ width: "100%" }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </>
  );
}
