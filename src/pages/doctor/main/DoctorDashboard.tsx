import { useEffect, useState, useMemo } from "react";
import {
  Container,
  Grid,
  Paper,
  Typography,
  CssBaseline,
  Box,
  Divider,
  Skeleton,
} from "@mui/material";
import { Button } from "@mui/material";
import FeedbackIcon from "@mui/icons-material/Feedback";
import PendingRequestsIcon from "@mui/icons-material/HourglassEmpty";
import DeclinedRequestsIcon from "@mui/icons-material/Cancel";
import FinishedRequestsIcon from "@mui/icons-material/CheckCircle";
import ClinicsVisitedIcon from "@mui/icons-material/People";
import { useNavigate } from "react-router-dom";
import { Dayjs } from "dayjs";
import {
  LocalizationProvider,
  DateCalendar
} from "@mui/x-date-pickers";

import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

import TaskList from "./TaskList";
import FollowUps from "./FollowUps";

import { generateClient } from "aws-amplify/api";
import * as queries from "../../../graphql/queries.js";

const APPBAR = 50;



/* ================= METRIC CARD ================= */

const MetricCard = ({
  title,
  value,
  subtitle,
  icon,
  gradient,
  loading,
  route,
}: any) => {
  const navigate = useNavigate();

  return (
    <Paper
      elevation={0}
      onClick={() => route && navigate(route)}
      sx={{
        p: 2,
        borderRadius: 2,
        background: gradient,
        cursor: "pointer",
        transition: "all 0.25s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
        },
      }}
    >
      <Box display="flex" justifyContent="space-between">
        <Box>
          <Typography variant="body2" fontWeight={600} sx={{ opacity: 0.7 }}>
            {title}
          </Typography>

          {loading ? (
            <Skeleton variant="text" width={60} height={40} />
          ) : (
            <Typography variant="h4" fontWeight={700}>
              {value}
            </Typography>
          )}
        </Box>

        <Box
          sx={{
            width: 46,
            height: 46,
            borderRadius: "50%",
            backgroundColor: "rgba(255,255,255,0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </Box>
      </Box>

      {loading ? (
        <Skeleton width="80%" />
      ) : (
        <Typography variant="caption" sx={{ opacity: 0.75 }}>
          {subtitle}
        </Typography>
      )}
    </Paper>
  );
};


/* ================= SECTION CARD ================= */

const SectionCard = ({ title, icon, loading, children }: any) => (
  <Paper
    elevation={0}
    sx={{
      p: 2,
      borderRadius: 2,
      border: "1px solid #e5e7eb",
      height: "100%",
    }}
  >
    <Box display="flex" alignItems="center" gap={1} mb={1}>
      {icon}
      <Typography fontWeight={600}>{title}</Typography>
    </Box>

    <Divider sx={{ mb: 2 }} />

    {loading ? (
      <>
        <Skeleton height={24} sx={{ mb: 1 }} />
        <Skeleton height={24} sx={{ mb: 1 }} />
        <Skeleton height={24} />
      </>
    ) : (
      children
    )}
  </Paper>
);

/* ================= MAIN COMPONENT ================= */

export default function DoctorDashboard() {
  const client = generateClient();
  const [stats, setStats] = useState({
    pendingRequests: 0,
    declinedRequests: 0,
    finishedRequests: 0,
    totalClinics: 0,
  });
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);

  const doctor_no = useMemo(() => localStorage.getItem("authUserId"), []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);

        const pendingRes: any = await client.graphql({
          query: queries.listAcceptedRequests,
          variables: { filter: { doctor_no: { eq: doctor_no } } },
          authMode: "userPool",
        });

        const pendingRequests =
          pendingRes.data.listAcceptedRequests.items.filter(
            (r: any) =>
              (!r.accepted || r.accepted.length === 0) &&
              (!r.declined || r.declined.length === 0) &&
              (!r.finished || r.finished.length === 0)
          ).length;

        const declinedRes: any = await client.graphql({
          query: queries.listDeclinedRequests,
          variables: { filter: { doctor_no: { eq: doctor_no } } },
          authMode: "userPool",
        });

        const finishedRes: any = await client.graphql({
          query: queries.listFinishedRequests,
          variables: { filter: { doctor_no: { eq: doctor_no } } },
          authMode: "userPool",
        });

        setStats({
          pendingRequests,
          declinedRequests: declinedRes.data.listDeclinedRequests.items.length,
          finishedRequests: finishedRes.data.listFinishedRequests.items.length,
          totalClinics: finishedRes.data.listFinishedRequests.items.length,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [doctor_no]);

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
        <Container maxWidth={false} sx={{ mt: 4 , mb: 4 }}>
          {/* HERO HEADER */}
          <Box
  sx={{
    mb: 4,
    borderRadius: 3,
    p: 3,
    background:
      "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
    color: "#fff",
    overflow: "hidden",
    display: "flex",
flexDirection: { xs: "column", md: "row" },
alignItems: { xs: "flex-start", md: "center" },
justifyContent: "space-between",
gap: 2,

  }}
>
  {/* LEFT SIDE – TEXT */}
  <Box>
    <Typography variant="h4" fontWeight={700}>
      Welcome to Dashboard
    </Typography>
   <Typography sx={{ opacity: 0.9, mt: 1 }}>
      Here’s your work overview for today
    </Typography>
  </Box>

  {/* RIGHT SIDE – FEEDBACK BUTTON */}
  <Button
    variant="contained"
    startIcon={<FeedbackIcon />}
    onClick={() => navigate("/feedback")}
    sx={{
      background: "rgba(255,255,255,0.15)",
      backdropFilter: "blur(6px)",
      color: "#fff",
      fontWeight: 600,
      borderRadius: 2,
      px: 3,
      whiteSpace: "nowrap",
      "&:hover": {
        background: "rgba(255,255,255,0.25)",
      },
    }}
  >
    Give Feedback
  </Button>
</Box>

        
          <Grid container spacing={2}>
  <Grid item xs={12} md={3}>
    <MetricCard
      title="Pending Requests"
      value={stats.pendingRequests}
      subtitle="Awaiting your response"
      gradient="linear-gradient(135deg,#FEF3C7,#FDE68A)"
      icon={<PendingRequestsIcon />}
      loading={loading}
      route="/DoctorPendingRequest"
    />
  </Grid>

  <Grid item xs={12} md={3}>
    <MetricCard
      title="Finished Treatments"
      value={stats.finishedRequests}
      subtitle="Successfully completed"
      gradient="linear-gradient(135deg,#ECFDF5,#A7F3D0)"
      icon={<FinishedRequestsIcon />}
      loading={loading}
      route="/DoctorFinishRequest"
    />
  </Grid>
<Grid item xs={12} md={3}>
    <MetricCard
      title="Declined Requests"
      value={stats.declinedRequests}
      subtitle="You declined cases"
      gradient="linear-gradient(135deg,#FEF2F2,#FECACA)"
      icon={<DeclinedRequestsIcon />}
      loading={loading}
      route="/DoctorDeclinedRequest"
    />
  </Grid>
  <Grid item xs={12} md={3}>
    <MetricCard
      title="Clinics Worked With"
      value={stats.totalClinics}
      subtitle="Partner clinics"
      gradient="linear-gradient(135deg,#EEF2FF,#C7D2FE)"
      icon={<ClinicsVisitedIcon />}
      loading={loading}
    />
  </Grid>
</Grid>


          {/* CALENDAR + TASKS */}
          <Grid container spacing={2} mt={2}>
            <Grid item xs={12} md={3}>
              <SectionCard
                title="Schedule Calendar"
                icon={<ClinicsVisitedIcon />}
                loading={false}
              >
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateCalendar value={selectedDate} onChange={setSelectedDate} />
                </LocalizationProvider>
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={3}>
              <SectionCard title="Tasks" icon={<ClinicsVisitedIcon />} loading={loading}>
                <TaskList selectedDate={selectedDate?.toISOString() || ""} />
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6}>
              <SectionCard title="Follow Ups" icon={<ClinicsVisitedIcon />} loading={loading}>
                <FollowUps selectedDate={selectedDate?.toISOString() || ""} />
              </SectionCard>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </>
  );
}
