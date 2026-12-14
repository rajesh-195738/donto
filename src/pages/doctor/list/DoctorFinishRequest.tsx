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
  useTheme,
  useMediaQuery,
  CssBaseline,
  TextField,
  Paper,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import Skeleton from "@mui/material/Skeleton";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";
import DataTable from "../../../components/dataTable/DataTable";
import { generateClient } from "aws-amplify/api";
import dayjs from "dayjs";
import {
  finishedByDoctor,
  newRequestByRequestNo,
  clinicById,
} from "../../../graphql/queries.js";


const APPBAR = 50;

const doctor_no = localStorage.getItem("authUserId");

/* -------------------- SKELETONS -------------------- */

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
      <Skeleton
        key={i}
        variant="rectangular"
        height={52}
        sx={{ mb: 1, borderRadius: 1 }}
      />
    ))}
  </Box>
);

/* -------------------- EMPTY STATE -------------------- */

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
      Completed treatments will appear here once you finish cases.
    </Typography>
  </Paper>
);

/* -------------------- MAIN COMPONENT -------------------- */

const DoctorFinishRequest = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
const client = generateClient();
  const [requests, setRequests] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "table">("list");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (isMobile) setViewMode("list");
  }, [isMobile]);

  /* -------------------- FETCH -------------------- */

  useEffect(() => {
    const fetchFinishRequest = async () => {
      try {
        setLoading(true);

        const res: any = await client.graphql({
          query: finishedByDoctor,
          variables: { doctor_no },
          authMode: "userPool",
        });

        const items = res?.data?.finishedByDoctor?.items || [];

        const enriched = await Promise.all(
          items.map(async (raw: any) => {
            try {
              const decFinished = await decryptPayload(raw);

              let fullRequest: any = {};
              try {
                const reqRes: any = await client.graphql({
                  query: newRequestByRequestNo,
                  variables: { request_no: decFinished.request_no },
                  authMode: "userPool",
                });
                const list = reqRes?.data?.newRequestByRequestNo?.items || [];
                if (list[0]) fullRequest = await decryptPayload(list[0]);
              } catch {}

              let clinicName = decFinished.clinic_no;
              try {
                const clinicRes: any = await client.graphql({
                  query: clinicById,
                  variables: { clinic_id: decFinished.clinic_no },
                  authMode: "userPool",
                });
                const clinicItems = clinicRes?.data?.clinicById?.items || [];
                if (clinicItems[0]) {
                  const decClinic = await decryptPayload(clinicItems[0]);
                  clinicName = decClinic.clinic_name || clinicName;
                }
              } catch {}

              const clean = (v: string) =>
                v?.replace(/[{}"]/g, "").replace(/,/g, ", ") || "N/A";

              return {
                id: decFinished.id,
                request_no: decFinished.request_no,
                finished_no: decFinished.finished_no,
                finished_date_time: decFinished.finished_date_time
                  ? dayjs(decFinished.finished_date_time).format(
                      "DD-MM-YYYY hh:mm A"
                    )
                  : "",
                finished_status: "Finished",

                patient_name: fullRequest?.patient_name || "N/A",
                specialist_in: clean(fullRequest?.specialist_in),
                procedure_plan: clean(fullRequest?.procedure_plan),

                clinic_name: clinicName,
              };
            } catch {
              return null;
            }
          })
        );

        const finalData = enriched.filter(Boolean);
        setRequests(finalData);
        setFiltered(finalData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchFinishRequest();
  }, []);

  /* -------------------- SEARCH -------------------- */

  useEffect(() => {
    setFiltered(
      requests.filter(
        (r) =>
          r.patient_name?.toLowerCase().includes(search.toLowerCase()) ||
          r.clinic_name?.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, requests]);

  /* -------------------- TABLE COLUMNS -------------------- */

  const columns = [
    { field: "request_no", headerName: "Request No", minWidth: 150, flex: 1 },
    { field: "patient_name", headerName: "Patient", minWidth: 180, flex: 1 },
    { field: "clinic_name", headerName: "Clinic", minWidth: 180, flex: 1 },
    { field: "finished_date_time", headerName: "Date", minWidth: 180, flex: 1 },
  ];

  /* -------------------- CARD -------------------- */

  const FinishedCard = ({ r }: { r: any }) => (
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
          borderColor: "#4caf50",
        },
      }}
    >
      <CardHeader
        title={
          <Typography variant="h6" fontWeight={700} color="#4caf50">
            {r.patient_name}
          </Typography>
        }
        subheader={
          <Typography variant="caption" color="text.secondary">
            Clinic: {r.clinic_name}
          </Typography>
        }
      />

      <CardContent sx={{ flexGrow: 1 }}>
        <Stack spacing={1}>
          <Typography variant="body2">
            <strong>Specialist:</strong> {r.specialist_in}
          </Typography>
          <Typography variant="body2">
            <strong>Procedure:</strong> {r.procedure_plan}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );

  /* -------------------- UI -------------------- */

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
              position: "relative",
              overflow: "hidden",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              spacing={3}
            >
              <Box>
                <Typography variant="h4" fontWeight={700}>
                  Finished Requests
                </Typography>
                <Typography sx={{ opacity: 0.9, mt: 1 }}>
                  Review all completed treatments you’ve handled.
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
              <Paper sx={{ p: 2, borderRadius: 3 }}>
                <DataTable
                  rows={filtered}
                  columns={columns}
                  requestType="finished"
                />
              </Paper>
            ) : (
              <EmptyFinishedState />
            ))}

          {viewMode === "list" &&
            (loading ? (
              <ListSkeleton />
            ) : filtered.length ? (
              <Grid container spacing={2}>
                {filtered.map((r) => (
                  <Grid item xs={12} sm={6} md={4} key={r.id}>
                    <FinishedCard r={r} />
                  </Grid>
                ))}
              </Grid>
            ) : (
              <EmptyFinishedState />
            ))}
        </Container>
      </Box>
    </>
  );
};

export default DoctorFinishRequest;
