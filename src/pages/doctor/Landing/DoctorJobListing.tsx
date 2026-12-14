import React, { useEffect, useMemo, useState} from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Modal,
  TextField,
  IconButton,
  Stack,
  Paper,
  CssBaseline,
  Snackbar,
  Alert,
  Grid,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import { Container } from "@mui/system";
import Skeleton from "@mui/material/Skeleton";
import { generateClient } from "@aws-amplify/api";

import * as queries from "../../../graphql/queries.js";
import * as mutations from "../../../graphql/mutations.js";
import { getTTL } from "../../../utils/ttl.js";


const APPBAR = 50;

/* ================= COMPONENT ================= */

const DoctorJobListing: React.FC = () => {
  const client = generateClient();
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewJob, setViewJob] = useState<any | null>(null);

  const doctorId = localStorage.getItem("authUserId") || "";

  const [snack, setSnack] = useState({
    open: false,
    severity: "success" as "success" | "error",
    message: "",
  });

  /* ================= FETCH ================= */

  const fetchJobs = async () => {
    try {
      const res: any = await client.graphql({
        query: queries.listJobs,
        authMode: "userPool",
      });
      setJobs(res?.data?.listJobs?.items || []);
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    if (!doctorId) return;
    const res: any = await client.graphql({
      query: queries.applicationsByDoctor,
      variables: { doctor_id: doctorId },
      authMode: "userPool",
    });
    setApplications(res?.data?.applicationsByDoctor?.items || []);
  };

  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, []);

  /* ================= FILTER ================= */

  const filteredJobs = useMemo(() => {
    return jobs.filter((j) =>
      `${j.title} ${j.location} ${j.type} ${j.education} ${j.specialist}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [jobs, search]);

  /* ================= APPLY ================= */

const applyToJob = async (job: any) => {
  if (applications.find((a) => a.job_id === job.id)) {
    return setSnack({
      open: true,
      severity: "error",
      message: "Already applied",
    });
  }

  try {
    // 1️⃣ Create Job Application
    await client.graphql({
      query: mutations.createJobApplication,
      variables: {
        input: {
          job_id: job.id,
          doctor_id: doctorId,
          status: "APPLIED",
          applied_at: new Date().toISOString(),
          ttl: getTTL(90), // 90 days TTL
        },
      },
      authMode: "userPool",
    });

    // 2️⃣ Create Clinic Notification
    await client.graphql({
      query: mutations.createClinicNotification,
      variables: {
        input: {
          clinic_id: job.clinic_id,
          message: `👨‍⚕️ A doctor has applied for "${job.title}"`,
          created_at: new Date().toISOString(),
          ttl: getTTL(90), // 90 days TTL
        },
      },
      authMode: "userPool",
    });

    setSnack({
      open: true,
      severity: "success",
      message: "Applied successfully",
    });

    fetchApplications();
  } catch (err) {
    console.error("Apply job error", err);
    setSnack({
      open: true,
      severity: "error",
      message: "Something went wrong",
    });
  }
};
  /* ================= RENDER ================= */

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
          {/* ===== HEADER (CLONE) ===== */}
          <Box
            sx={{
              mb: 4,
              borderRadius: 3,
              p: 3,
              background: "linear-gradient(135deg,#2563eb,#7c3aed,#4f46e5)",
              color: "#fff",
            }}
          >
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={3}>
              <Box>
                <Typography variant="h4" fontWeight={700}>
                  Doctor Job Listings
                </Typography>
                <Typography sx={{ opacity: 0.9, mt: 1 }}>
                  Browse and apply for suitable clinic opportunities.
                </Typography>
              </Box>

              <TextField
                size="small"
                placeholder="Search jobs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: "#fff" }} /> }}
                sx={{
                  minWidth: 220,
                  "& .MuiOutlinedInput-root": {
                    color: "#fff",
                    backgroundColor: "rgba(255,255,255,0.15)",
                    borderRadius: 2,
                  },
                }}
              />
            </Stack>
          </Box>

        {/* ===== CONTENT (SAME DESIGN AS DECLINED) ===== */}
{loading ? (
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
) : filteredJobs.length === 0 ? (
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
      backgroundColor: "#dbeafe",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <SearchIcon sx={{ fontSize: 36, color: "#2563eb" }} />
  </Box>

  <Typography variant="h5" fontWeight={700}>
    No Jobs Found
  </Typography>

  <Typography variant="body2" color="text.secondary">
    There are currently no job opportunities available.
  </Typography>
</Paper>

) : (
  <Grid container spacing={2}>
    {filteredJobs.map((job) => (
      <Grid item xs={12} sm={6} md={4} key={job.id}>
        <Card
          variant="outlined"
          sx={{
            height: "100%",
            borderRadius: 2,
            transition: "all 0.3s ease",
            cursor: "pointer",
            "&:hover": {
              transform: "translateY(-4px)",
              boxShadow: 4,
              borderColor: "#2563eb",
            },
          }}
          onClick={() => setViewJob(job)}
        >
          <CardContent>
            <Stack spacing={1}>
              <Stack direction="row" justifyContent="space-between">
                <Typography fontWeight={700}>
                  {job.title}
                </Typography>

                <Box
                  sx={{
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 2,
                    fontSize: 12,
                    fontWeight: 700,
                    background: "#dbeafe",
                    color: "#1e40af",
                  }}
                >
                  {job.type}
                </Box>
              </Stack>

              <Typography variant="body2" color="text.secondary">
                📍 {job.location}
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  display: "-webkit-box",
                  overflow: "hidden",
                  WebkitBoxOrient: "vertical",
                  WebkitLineClamp: 3,
                }}
              >
                {job.description}
              </Typography>

              <Stack direction="row" justifyContent="space-between">
                <Typography variant="caption">
                  💼 {job.experience || "Any experience"}
                </Typography>

                {job.salary && (
                  <Typography fontWeight={700}>
                    💰 {job.salary}
                  </Typography>
                )}
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Grid>
    ))}
  </Grid>
)}

        </Container>

      {/* ===== PREMIUM VIEW MODAL ===== */}
<Modal
  open={!!viewJob}
  onClose={() => setViewJob(null)}
  sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
>
  <Box
    sx={{
      width: 560,
      maxWidth: "95vw",
      borderRadius: 4,
      background: "rgba(255,255,255,0.92)",
      backdropFilter: "blur(16px)",
      boxShadow: "0 30px 80px rgba(0,0,0,0.18)",
      maxHeight: "90vh",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
    }}
  >
    {viewJob && (
      <>
        {/* ================= HEADER ================= */}
        <Box
          sx={{
            px: 3,
            py: 2.5,
            borderBottom: "1px solid #e5e7eb",
            background:
              "linear-gradient(135deg, #eef2ff, #f5f3ff)",
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h6" fontWeight={800}>
                {viewJob.title}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                📍 {viewJob.location} • {viewJob.type}
                  </Typography>
            </Box>

            <IconButton onClick={() => setViewJob(null)}>
              <CloseIcon />
            </IconButton>
          </Stack>
        </Box>

        {/* ================= CONTENT ================= */}
        <Box sx={{ p: 3, overflowY: "auto" }}>
          {/* Description */}
          <Box mb={3}>
            <Typography fontWeight={700} mb={1}>
              Job Description
            </Typography>
            <Typography variant="body2" color="#374151" lineHeight={1.7}>
              {viewJob.description || "No description provided."}
            </Typography>
          </Box>

          {/* Info Grid */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 2,
            }}
          >
            {viewJob.education && (
              <InfoBox label="Education" value={`🎓 ${viewJob.education}`} />
            )}
            {viewJob.specialist && (
              <InfoBox label="Specialist" value={`🦷 ${viewJob.specialist}`} />
            )}
            <InfoBox
              label="Experience"
              value={`💼 ${viewJob.experience || "Any"}`}
            />
            {viewJob.internship_duration && (
              <InfoBox
                label="Internship Duration"
                value={`⏳ ${viewJob.internship_duration}`}
              />
            )}
          </Box>
        </Box>

        {/* ================= FOOTER ================= */}
        <Box
          sx={{
            px: 3,
            py: 2,
            borderTop: "1px solid #e5e7eb",
            backgroundColor: "#fafafa",
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography fontWeight={800} fontSize={18}>
              {viewJob.salary ? `💰 ${viewJob.salary}` : "Salary not disclosed"}
            </Typography>

            <Button
              variant="contained"
              size="large"
              disabled={applications.some(a => a.job_id === viewJob.id)}
              onClick={() => applyToJob(viewJob)}
              sx={{
                px: 4,
                borderRadius: 2,
                fontWeight: 700,
              }}
            >
              {applications.some(a => a.job_id === viewJob.id)
                ? "Already Applied"
                : "Apply Now"}
            </Button>
          </Stack>
        </Box>
      </>
    )}
  </Box>
</Modal>


        <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack({ ...snack, open: false })}>
          <Alert severity={snack.severity}>{snack.message}</Alert>
        </Snackbar>
      </Box>
    </>
  );
};

export default DoctorJobListing;
const InfoBox = ({ label, value }: { label: string; value: string }) => (
  <Box
    sx={{
      p: 2,
      borderRadius: 2,
      backgroundColor: "#f9fafb",
      border: "1px solid #e5e7eb",
    }}
  >
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography fontWeight={700} mt={0.5}>
      {value}
    </Typography>
  </Box>
);
