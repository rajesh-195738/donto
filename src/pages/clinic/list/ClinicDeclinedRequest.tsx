import {
  Container,
  Typography,
  Paper,
  Box,

  Card,
  CardContent,
  CardHeader,
  Grid,
  Stack,
  useMediaQuery,
  useTheme,
  CssBaseline,
  TextField,
} from "@mui/material";
import DataTable from "../../../components/dataTable/DataTable";
import { useState, useEffect,memo  } from "react";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

import { generateClient } from "@aws-amplify/api";
import dayjs from "dayjs";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";
import {
  declinedByClinic,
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
  text?.replace(/[{}"]/g, "").replace(/,/g, ", ");

export default function ClinicDeclinedRequest() {
  const client = generateClient();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const clinicId = localStorage.getItem("clinicId");

  const [requests, setRequests] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"table" | "list">("list");
const EmptyDeclinedState = () => (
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
        backgroundColor: "#fee2e2",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <ErrorOutlineIcon sx={{ fontSize: 36, color: "#f44336" }} />
    </Box>

    <Typography variant="h5" fontWeight={700} gutterBottom>
      No Declined Requests
    </Typography>

    <Typography variant="body2" color="text.secondary">
      Requests declined by doctors will appear here.
    </Typography>
  </Paper>
);

  useEffect(() => {
    if (isMobile) setViewMode("list");
  }, [isMobile]);

  /* ---------------- FETCH ---------------- */

  useEffect(() => {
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
        doctorData = maybe ? await decryptPayload(maybe).catch(() => maybe) : null;
      } catch {}
      doctorCache.set(doctorId, doctorData);
      return doctorData;
    };

    const fetchRequests = async () => {
      if (!clinicId) {
        setError("Clinic ID not found.");
        setLoading(false);
        return;
      }

      try {
        const res: any = await client.graphql({
          query: declinedByClinic,
          variables: { clinic_no: clinicId, limit: 50 },
          authMode: "userPool",
        });

        const items = res?.data?.declinedByClinic?.items || [];

        const mapped = await Promise.all(
  items.map(async (req: any) => {
    const declined = await decryptPayload(req);

    let reqRes: any = null;

    try {
      reqRes = await client.graphql({
        query: newRequestByRequestNo,
        variables: { request_no: declined.request_no },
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
      declined.doctor_id ||
      declined.doctor_no ||
      fullRequest.doctor_no;

    const doctorObj = await fetchDoctor(doctorId?.toString());

    return {
      id: declined.id,
      declined_no: declined.declined_no,
      request_no: fullRequest.request_no || declined.request_no,
      patient_name: fullRequest.patient_name || "N/A",
      specialist_in: fullRequest.specialist_in || "N/A",
      procedure_plan: fullRequest.procedure_plan || "N/A",
      additional_procedure: fullRequest.additional_procedure || "N/A",
      medical_history: fullRequest.medical_history || "N/A",
      appointment_date_time:
        fullRequest.appointment_date_time || "N/A",
      declined_date: dayjs(declined.declined_date_time).format(
        "DD-MM-YYYY hh:mm A"
      ),
      declined_status: declined.declined_status
        ? "Declined"
        : "Pending",
      dr_name: doctorObj?.dr_name || "N/A",
    };
  })
);


        setRequests(mapped);
        setFiltered(mapped);
        setError(null);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch declined requests.");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [clinicId]);

  /* ---------------- SEARCH ---------------- */

  useEffect(() => {
  if (loading) return;

  setFiltered(
    requests.filter(
      (r) =>
        r.patient_name?.toLowerCase().includes(search.toLowerCase()) ||
        r.dr_name?.toLowerCase().includes(search.toLowerCase()) ||
        r.request_no?.toLowerCase().includes(search.toLowerCase())
    )
  );
}, [search, requests, loading]);

  /* ---------------- TABLE ---------------- */

  const columns = [
    { field: "request_no", headerName: "Request No", flex: 1 },
    { field: "declined_no", headerName: "Declined No", flex: 1 },
    { field: "patient_name", headerName: "Patient", flex: 1 },
    { field: "dr_name", headerName: "Doctor", flex: 1 },
    { field: "declined_date", headerName: "Declined Date", flex: 1 },
    { field: "declined_status", headerName: "Status", flex: 1 },
  ];

  /* ---------------- CARD ---------------- */

  const DeclinedRequestCard = memo(
  ({ request }: { request: any }) => {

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
          borderRadius: 2,
          transition: "all 0.3s ease",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: 4,
            borderColor: "#f44336",
          },
        }}
      >
        <CardHeader
          title={
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#f44336" }}>
              {r.patient_name}
            </Typography>
          }
          subheader={
            <Typography variant="caption" sx={{ color: "#777" }}>
              Declined • Doctor: {r.dr_name}
            </Typography>
          }
        />
        <CardContent>
          <Stack spacing={0.5}>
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
            <Typography variant="caption" sx={{ mt: 1, color: "#777" }}>
              Declined on: {r.declined_date}
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  });

  /* ---------------- ERROR ---------------- */

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ mt: 6 }}>
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <ErrorOutlineIcon sx={{ fontSize: 48, color: "#f44336" }} />
          <Typography sx={{ mt: 2 }}>{error}</Typography>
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
          {/* HEADER */}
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
      Declined Requests
    </Typography>

    <Typography
      sx={{
        opacity: 0.9,
        mt: 1,
        maxWidth: 560,
      }}
    >
      Requests declined by doctors will appear here.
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
  ) : filtered.length > 0 ? (
    <DataTable
      rows={filtered}
      columns={columns}
      requestType="declined"
    />
  ) : (
    <EmptyDeclinedState />
  )
)}
{viewMode === "list" && (
  loading ? (
    <ListSkeleton />
  ) : filtered.length > 0 ? (
    <Grid container spacing={2}>
      {filtered.map((r) => (
        <Grid item xs={12} sm={6} md={4} key={r.id}>
          <DeclinedRequestCard request={r} />
        </Grid>
      ))}
    </Grid>
  ) : (
    <EmptyDeclinedState />
  )
)}


        </Container>
      </Box>
    </>
  );
}
