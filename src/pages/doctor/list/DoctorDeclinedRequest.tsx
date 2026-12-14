import { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardHeader,
  CardContent,
  Stack,
  useMediaQuery,
  useTheme,
  CssBaseline,
  TextField,
  Paper,
} from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import Skeleton from "@mui/material/Skeleton";
import { format } from "date-fns";
import DataTable from "../../../components/dataTable/DataTable";
import { generateClient } from "aws-amplify/api";
import {
  declinedByDoctor,
  newRequestByRequestNo,
  clinicById,
} from "../../../graphql/queries.js";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";

const APPBAR = 50;

const doctor_no = localStorage.getItem("authUserId");

/* ------------------ SKELETONS ------------------ */

const ListSkeleton = () => (
  <Grid container spacing={2}>
    {Array.from({ length: 6 }).map((_, i) => (
      <Grid item xs={12} sm={6} md={4} key={i}>
        <Skeleton variant="rectangular" height={220} sx={{ borderRadius: 2 }} />
      </Grid>
    ))}
  </Grid>
);

const TableSkeleton = () => (
  <Box sx={{ p: 2 }}>
    {Array.from({ length: 6 }).map((_, i) => (
      <Skeleton key={i} height={52} sx={{ mb: 1, borderRadius: 1 }} />
    ))}
  </Box>
);

/* ------------------ EMPTY STATE ------------------ */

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

    <Typography variant="h5" fontWeight={700}>
      No Declined Requests
    </Typography>

    <Typography variant="body2" color="text.secondary">
      Requests declined by you will appear here.
    </Typography>
  </Paper>
);

/* ------------------ COMPONENT ------------------ */

const DoctorDeclinedRequest = () => {
  const client = generateClient();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [requests, setRequests] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "list">("list");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isMobile) setViewMode("list");
  }, [isMobile]);

  /* ---------------- FETCH ---------------- */

  useEffect(() => {
    const fetchDeclinedRequests = async () => {
      try {
        setLoading(true);

        const res: any = await client.graphql({
          query: declinedByDoctor,
          variables: { doctor_no },
          authMode: "userPool",
        });

        const items = res?.data?.declinedByDoctor?.items || [];

        const mapped = await Promise.all(
          items.map(async (item: any) => {
            const declined = await decryptPayload(item);

            let fullRequest: any = {};
            try {
              const reqRes: any = await client.graphql({
                query: newRequestByRequestNo,
                variables: { request_no: declined.request_no },
                authMode: "userPool",
              });
              const list = reqRes?.data?.newRequestByRequestNo?.items || [];
              if (list[0]) fullRequest = await decryptPayload(list[0]);
            } catch {}

            let clinicName = declined.clinic_no;
            try {
              const clinicRes: any = await client.graphql({
                query: clinicById,
                variables: { clinic_id: declined.clinic_no },
                authMode: "userPool",
              });
              const clinicItem = clinicRes?.data?.clinicById?.items?.[0];
              if (clinicItem) {
                const decClinic = await decryptPayload(clinicItem);
                clinicName = decClinic.clinic_name || clinicName;
              }
            } catch {}

            return {
              id: declined.id,
              request_no: declined.request_no,
              clinic_name: clinicName,
              patient_name: fullRequest?.patient_name || "N/A",
              specialist_in:
                fullRequest?.specialist_in
                  ?.replace(/[{}"]/g, "")
                  .replace(/,/g, ", ") || "N/A",
              procedure_plan:
                fullRequest?.procedure_plan
                  ?.replace(/[{}"]/g, "")
                  .replace(/,/g, ", ") || "N/A",
              declined_date_time: declined.declined_date_time
                ? format(
                    new Date(declined.declined_date_time),
                    "dd-MM-yyyy hh:mm a"
                  )
                : "N/A",
            };
          })
        );

        setRequests(mapped);
        setFiltered(mapped);
      } finally {
        setLoading(false);
      }
    };

    fetchDeclinedRequests();
  }, []);

  /* ---------------- SEARCH ---------------- */

  useEffect(() => {
    setFiltered(
      requests.filter(
        (r) =>
          r.patient_name.toLowerCase().includes(search.toLowerCase()) ||
          r.clinic_name.toLowerCase().includes(search.toLowerCase()) ||
          r.request_no.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, requests]);

  /* ---------------- TABLE ---------------- */

  const columns = [
    { field: "request_no", headerName: "Request No", flex: 1 },
    { field: "clinic_name", headerName: "Clinic", flex: 1 },
    { field: "patient_name", headerName: "Patient", flex: 1 },
    { field: "specialist_in", headerName: "Specialist", flex: 1 },
    { field: "declined_date_time", headerName: "Declined Date", flex: 1 },
  ];

  /* ---------------- CARD ---------------- */

  const DeclinedCard = ({ row }: any) => (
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
          <Typography fontWeight={700} color="#f44336">
            {row.patient_name}
          </Typography>
        }
        subheader={
          <Typography variant="caption">
            Clinic: {row.clinic_name}
          </Typography>
        }
      />
      <CardContent>
        <Stack spacing={0.5}>
          <Typography variant="body2">
            <strong>Specialist:</strong> {row.specialist_in}
          </Typography>
          <Typography variant="body2">
            <strong>Procedure:</strong> {row.procedure_plan}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Declined on {row.declined_date_time}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );

  /* ---------------- UI ---------------- */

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
          {/* HEADER */}
          <Box
            sx={{
              mb: 4,
              borderRadius: 3,
              p: 3,
              background:
                "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
              color: "#fff",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              spacing={3}
            >
              <Box>
                <Typography variant="h4" fontWeight={700}>
                  Declined Requests
                </Typography>
                <Typography sx={{ opacity: 0.9, mt: 1 }}>
                  Requests you have declined
                </Typography>
              </Box>

              <Stack direction="row" spacing={2} alignItems="center">
                <TextField
                  size="small"
                  placeholder="Search patient / clinic..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  sx={{
                    minWidth: 240,
                    "& .MuiOutlinedInput-root": {
                      height: 40,
                      color: "#fff",
                      backgroundColor: "rgba(255,255,255,0.15)",
                      borderRadius: 2,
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

          {/* CONTENT */}
          {viewMode === "table" &&
            (loading ? (
              <TableSkeleton />
            ) : filtered.length ? (
              <DataTable
  rows={filtered}
  columns={columns}
  requestType="declined"
/>

            ) : (
              <EmptyDeclinedState />
            ))}

          {viewMode === "list" &&
            (loading ? (
              <ListSkeleton />
            ) : filtered.length ? (
              <Grid container spacing={2}>
                {filtered.map((r) => (
                  <Grid item xs={12} sm={6} md={4} key={r.id}>
                    <DeclinedCard row={r} />
                  </Grid>
                ))}
              </Grid>
            ) : (
              <EmptyDeclinedState />
            ))}
        </Container>
      </Box>
    </>
  );
};

export default DoctorDeclinedRequest;
