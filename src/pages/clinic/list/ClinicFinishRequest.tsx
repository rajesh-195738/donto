// ClinicFinishRequest.tsx
import { useState, useEffect, useCallback } from "react";
import {
  Container,
  Typography,
  Button,
  Box,
  Paper,
  Snackbar,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Stack,
  CssBaseline,
  useMediaQuery,
  useTheme,
  TextField,
  
} from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import DataTable from "../../../components/dataTable/DataTable";
import { generateClient } from "@aws-amplify/api";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";
import {
  listFinishedRequests,
  newRequestByRequestNo,
} from "../../../graphql/queries.js";
import { doctorByDoctorId } from "../../../graphql/customQueries.js";


const APPBAR = 50;
import Skeleton from "@mui/material/Skeleton";

/* ---------- SKELETONS ---------- */

const ListSkeleton = () => (
  <Grid container spacing={2}>
    {Array.from({ length: 6 }).map((_, i) => (
      <Grid item xs={12} sm={6} md={4} key={i}>
        <Skeleton
          variant="rectangular"
          height={220}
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

const formatSpecialties = (text: string) =>
  text?.toString().replace(/[{}"]/g, "").replace(/,/g, ", ");

const ClinicFinishRequest = () => {
  const client = generateClient();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const clinicId = localStorage.getItem("clinicId");

  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [viewMode, setViewMode] = useState<"table" | "list">("list");
  const [search, setSearch] = useState("");
const EmptyFinishedState = () => (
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
        backgroundColor: "#eef2ff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CheckCircleIcon sx={{ fontSize: 36, color: "#16a34a" }} />
    </Box>

    <Typography variant="h5" fontWeight={700} gutterBottom>
      No Finished Requests Yet
    </Typography>

    <Typography variant="body2" color="text.secondary">
      Completed treatments will appear here once doctors finish cases.
    </Typography>
  </Paper>
);

  useEffect(() => {
    if (isMobile) setViewMode("list");
  }, [isMobile]);

  /* ---------------- FETCH ---------------- */

  const fetchRequests = useCallback(async () => {
    if (!clinicId) {
      setError("Clinic ID not found.");
      return;
    }

    setLoading(true);
    try {
      const res: any = await client.graphql({
        query: listFinishedRequests,
        variables: {
          filter: { clinic_no: { eq: clinicId } },
          limit: 50,
        },
        authMode: "userPool",
      });

      const items = res?.data?.listFinishedRequests?.items || [];

      const decryptedFinished = await Promise.all(
        items.map(async (f: any) => decryptPayload(f).catch(() => f))
      );

      const doctorCache = new Map<string, any>();

      const fetchDoctor = async (doctorId?: string) => {
        if (!doctorId) return null;
        if (doctorCache.has(doctorId)) return doctorCache.get(doctorId);

        let doctorData = null;
        try {
          const drRes: any = await client.graphql({
            query: doctorByDoctorId,
            variables: { doctor_id: doctorId },
            authMode: "userPool",
          });
          const maybe = drRes?.data?.doctorById?.items?.[0];
          doctorData = maybe
            ? await decryptPayload(maybe).catch(() => maybe)
            : null;
        } catch {}
        doctorCache.set(doctorId, doctorData);
        return doctorData;
      };

      const merged = await Promise.all(
  decryptedFinished.map(async (f: any) => {
    let reqRes: any = null;

    try {
      reqRes = await client.graphql({
        query: newRequestByRequestNo,
        variables: { request_no: f.request_no },
        authMode: "userPool",
      });
    } catch {}

    const list =
      reqRes?.data?.newRequestByRequestNo?.items || [];

    let fullRequest: any = {};
    if (list[0]) {
      fullRequest = await decryptPayload(list[0]).catch(() => list[0]);
    }

    const doctorId =
      (f.doctor_no ||
        f.doctor_id ||
        fullRequest.doctor_id ||
        fullRequest.doctor_no)?.toString();

    const doctorObj = await fetchDoctor(doctorId);

    return {
      id: f.id,
      finished_no: f.finished_no,
      request_no: f.request_no,
      finished_date_time: f.finished_date_time,
      finished_status: f.finished_status ? "Finished" : "Pending",
      patient_name: fullRequest.patient_name || "N/A",
      specialist_in:
        fullRequest.specialist_in || fullRequest.specialty || "N/A",
      procedure_plan: fullRequest.procedure_plan || "N/A",
      additional_procedure: fullRequest.additional_procedure || "N/A",
      medical_history: fullRequest.medical_history || "N/A",
      dr_name:
        doctorObj?.dr_name ||
        fullRequest.doctor_name ||
        "N/A",
    };
  })
);


      setRequests(merged);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to load finished requests");
      setMessage("Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  }, [clinicId]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  /* ---------------- SEARCH FILTER ---------------- */

  const filteredRequests = requests.filter(
    (r) =>
      r.patient_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.dr_name?.toLowerCase().includes(search.toLowerCase())
  );

  /* ---------------- TABLE COLUMNS ---------------- */

  const columns = [
    { field: "finished_no", headerName: "Finish No", minWidth: 130, flex: 1 },
    { field: "request_no", headerName: "Request No", minWidth: 130, flex: 1 },
    { field: "patient_name", headerName: "Patient", minWidth: 150, flex: 1 },
    { field: "dr_name", headerName: "Doctor", minWidth: 150, flex: 1 },
    { field: "finished_status", headerName: "Status", minWidth: 120, flex: 1 },
  ];

  /* ---------------- CARD ---------------- */

  const FinishedRequestCard = ({ request }: { request: any }) => {
    const r = request;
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
          "&:hover": {
            boxShadow: 4,
            transform: "translateY(-4px)",
            border: "1px solid #4caf50",
          },
          transition: "all 0.3s ease",
        }}
      >
        <CardHeader
          title={
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#4caf50" }}>
              {r.patient_name}
            </Typography>
          }
          subheader={
            <Typography variant="caption" sx={{ color: "#777" }}>
              Status: {r.finished_status} • Doctor: {r.dr_name}
            </Typography>
          }
          sx={{ pb: 1 }}
        />

        <CardContent sx={{ flexGrow: 1 }}>
          <Stack spacing={1}>
            {r.specialist_in !== "N/A" && (
              <Typography variant="body2" sx={clamp}>
                <strong>Specialist:</strong>{" "}
                {formatSpecialties(r.specialist_in)}
              </Typography>
            )}
            {r.procedure_plan !== "N/A" && (
              <Typography variant="body2" sx={clamp}>
                <strong>Procedure:</strong>{" "}
                {formatSpecialties(r.procedure_plan)}
              </Typography>
            )}
          </Stack>

          <Box
  sx={{
    mt: "auto",
    pt: 2,
    display: "flex",
    justifyContent: "flex-end",
  }}
>
            <Button
              size="small"
              variant="contained"
              color="success"
              startIcon={<CheckCircleIcon fontSize="small" />}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Details
            </Button>
          </Box>
        </CardContent>
      </Card>
    );
  };



  /* ---------------- ERROR ---------------- */

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ mt: 6 }}>
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <ErrorOutlineIcon sx={{ fontSize: 48, color: "#f44336" }} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            {error}
          </Typography>
          <Button sx={{ mt: 2 }} variant="contained" onClick={fetchRequests}>
            Retry
          </Button>
        </Paper>
      </Container>
    );
  }

  /* ---------------- UI ---------------- */

  return (
    <>
      <CssBaseline />
      <Box sx={{ pt: `${APPBAR}px`,minHeight: "100vh",    backgroundImage: "url('/background.svg')",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center top",
          backgroundSize: "cover",}}>
        <Container maxWidth={false} sx={{ mt: 4 }}>
          {/* HEADER TOOLBAR */}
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
      Finished Requests
    </Typography>

    <Typography
      sx={{
        opacity: 0.9,
        mt: 1,
        maxWidth: 560,
      }}
    >
      Completed treatments will appear here once doctors finish cases.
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
  placeholder="Search patient / doctor..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  sx={{
    minWidth: 240,
    "& .MuiOutlinedInput-root": {
      height: 40,
      paddingRight: 1,
      color: "#fff",
      backgroundColor: "rgba(255,255,255,0.15)",
      backdropFilter: "blur(6px)",
      borderRadius: 2,
      "& fieldset": {
        borderColor: "rgba(255,255,255,0.35)",
      },
    },
    "& input": {
      padding: "8.5px 10px",
      fontSize: "0.9rem",
    },
  }}
/>
  </Stack>
</Stack>

</Box>

{viewMode === "table" && (
  loading ? (
      <Paper sx={{ p: 2, borderRadius: 3 }}>
    <TableSkeleton />
    </Paper>
  ) : filteredRequests.length > 0 ? (
    <DataTable
      rows={filteredRequests}
      columns={columns}
      requestType="finished"
    />
  ) : (
    <EmptyFinishedState />
  )
)}
{viewMode === "list" && (
  loading ? (
    <ListSkeleton />
  ) : filteredRequests.length > 0 ? (
    <Grid container spacing={2}>
      {filteredRequests.map((r) => (
        <Grid item xs={12} sm={6} md={4} key={r.id}>
          <FinishedRequestCard request={r} />
        </Grid>
      ))}
    </Grid>
  ) : (
    <EmptyFinishedState />
  )
)}


          {message && (
            <Snackbar
              open={!!message}
              autoHideDuration={3000}
              onClose={() => setMessage("")}
              message={message}
              anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            />
          )}
        </Container>
      </Box>
    </>
  );
};

export default ClinicFinishRequest;
