import { useEffect, useState,useMemo } from "react";
import {
  Container,
  Grid,
  Paper,
  Typography,
  CssBaseline,
  Box,
  Divider,
  Skeleton,
  Button,

} from "@mui/material";
import FeedbackIcon from "@mui/icons-material/Feedback";
import DeclinedRequestsIcon from "@mui/icons-material/Cancel";
import FinishedRequestsIcon from "@mui/icons-material/CheckCircle";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import NewspaperIcon from "@mui/icons-material/Newspaper";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import { jobByClinicId } from "../../../graphql/queries.js";
import { Dayjs } from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { useNavigate } from "react-router-dom";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import TaskList from "./TaskList";
import FollowUps from "./FollowUps";

import { generateClient } from "aws-amplify/api";
import {
  requestsByClinic,
  acceptedByRequest,
  declinedByRequest,
  finishedByRequest,
} from "../../../graphql/queries.js";


const APPBAR = 50;

/* ================= METRIC CARD ================= */
type JobRequirementCardProps = {
  count: number;
  title: string;
  type: string;
  onClick?: () => void;
};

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
        <Skeleton variant="rectangular" height={24} sx={{ mb: 1 }} />
        <Skeleton variant="rectangular" height={24} sx={{ mb: 1 }} />
        <Skeleton variant="rectangular" height={24} />
      </>
    ) : (
      children
    )}
  </Paper>
);
const JobRequirementCard = ({
  count,
  title,
  type,
  onClick,
}: JobRequirementCardProps) => (
   <Paper
    elevation={0}
    onClick={onClick}
    sx={{
      p: 3,
      borderRadius: 3,
      backgroundColor: "#f3f4f6",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      cursor: "pointer",
      transition: "all 0.25s ease",
      "&:hover": {
        transform: "translateY(-4px)",
        boxShadow: 6,
      },
    }}
  >
    <Typography variant="h3" fontWeight={800} color="primary">
      {count}
    </Typography>

    <Typography fontWeight={600} mt={1}>
      Job : {title}
    </Typography>

    <Box display="flex" alignItems="center" gap={1} mt={1}>
      <WorkOutlineIcon fontSize="small" />
      <Typography variant="body2">{type}</Typography>
    </Box>

    <Box textAlign="center" mt={2}>
      <Typography variant="h5">⌄</Typography>
    </Box>
  </Paper>
);

/* ================= MAIN COMPONENT ================= */

const ClinicDashboard = () => {
  const client = generateClient();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalRequests: 0,
    declinedRequests: 0,
    finishedRequests: 0,
    acceptedRequests: 0,
  });

  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
const [jobStats, setJobStats] = useState({
  MDS: { count: 0, type: "Full time" },
  BDS: { count: 0, type: "Part time" },
  INTERNSHIP: { count: 0, type: "Part time" },
});

  const clinic_no = useMemo(() => localStorage.getItem("clinicId"), []);

  useEffect(() => {
    fetchStats();
    fetchJobsCount();
  }, []);
const fetchJobsCount = async () => {
  const clinic_id = localStorage.getItem("clinicId");
  if (!clinic_id) return;

  const res: any = await client.graphql({
    query: jobByClinicId,
    variables: { clinic_id, limit: 1000 },
    authMode: "userPool",
  });

  const jobs = res.data.jobByClinicId.items || [];

  const grouped = {
    MDS: { count: 0, type: "" },
    BDS: { count: 0, type: "" },
    INTERNSHIP: { count: 0, type: "Part time" },
  };

  jobs.forEach((job: any) => {
    /* ---------- MDS ---------- */
    if (job.education === "MDS") {
      grouped.MDS.count++;
      grouped.MDS.type =
        job.type === "Full-time" ? "Full time" : "Part time";
    }

    /* ---------- BDS ---------- */
    if (job.education === "BDS") {
      grouped.BDS.count++;
      grouped.BDS.type =
        job.type === "Full-time" ? "Full time" : "Part time";
    }

    /* ---------- INTERNSHIP ---------- */
    if (job.type === "Internship") {
      grouped.INTERNSHIP.count++;
      grouped.INTERNSHIP.type = "Part time";
    }
  });

  setJobStats(grouped);
};


 const fetchStats = async () => {
  try {
    setLoading(true);

    // 1️⃣ Load all requests once
    const reqRes: any = await client.graphql({
      query: requestsByClinic,
      variables: { clinic_no, limit: 500 },
      authMode: "userPool",
    });

    const requests = reqRes?.data?.requestsByClinic?.items || [];

    // counters
    let declined = 0;
    let finished = 0;
    let accepted = 0;

    // 2️⃣ Process each request in parallel
    await Promise.all(
      requests.map(async (r: any) => {
        const requestNo = r.request_no;

        // ---- DECLINED ----
        try {
          const dec: any = await client.graphql({
            query: declinedByRequest,
            variables: { request_no: requestNo },
            authMode: "userPool",
          });
          declined += dec?.data?.declinedByRequest?.items?.length || 0;
        } catch {}

        // ---- FINISHED ----
        try {
          const fin: any = await client.graphql({
            query: finishedByRequest,
            variables: { request_no: requestNo },
            authMode: "userPool",
          });
          finished += fin?.data?.finishedByRequest?.items?.length || 0;
        } catch {}

        // ---- ACCEPTED ----
        try {
          const acc: any = await client.graphql({
            query: acceptedByRequest,
            variables: { request_no: requestNo },
            authMode: "userPool",
          });

          accepted +=
            acc?.data?.acceptedByRequest?.items?.filter(
              (a: any) => a.accepted_status === true
            )?.length || 0;
        } catch {}
      })
    );

    // 3️⃣ Update state once
    setStats({
      totalRequests: requests.length,
      declinedRequests: declined,
      finishedRequests: finished,
      acceptedRequests: accepted,
    });
  } catch (err) {
    console.error("Failed to fetch dashboard stats", err);
  } finally {
    setLoading(false);
  }
};


  const requirementsData = [
    { name: "Open", value: stats.totalRequests - stats.finishedRequests },
    { name: "Finished", value: stats.finishedRequests },
  ];

  const applicationData = [
    { name: "Accepted", value: stats.acceptedRequests },
    { name: "Declined", value: stats.declinedRequests },
  ];

  return (
    <>
      <CssBaseline />
      <Box sx={{ pt: `${APPBAR}px` ,minHeight: "100vh",   backgroundImage: "url('/background.svg')",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center top",
    backgroundSize: "cover",}}>
        <Container maxWidth={false} sx={{ mt: 4, mb: 4}}>
{/* DASHBOARD HERO HEADER */}
<Box
  sx={{
    mb: 4,
    borderRadius: 3,
    p: 3,
    background: "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
    color: "#fff",
   
    overflow: "hidden",
   display: "flex",
flexDirection: { xs: "column", md: "row" },
alignItems: { xs: "flex-start", md: "center" },
justifyContent: "space-between",
gap: 2,

  }}
>
<Box>
   <Typography variant="h4" fontWeight={700}>
    Welcome to Dashboard
  </Typography>

   <Typography
         sx={{
           opacity: 0.9,
           mt: 1,
           maxWidth: 520,
         }}
       >
    Here&apos;s what&apos;s happening with your healthcare facility today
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
          {/* KPI */}
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <MetricCard
                title="Accepted Requests"
                value={stats.acceptedRequests}
                subtitle="Doctors accepted cases"
                gradient="linear-gradient(135deg,#E0F2FE,#BAE6FD)"
                icon={<FinishedRequestsIcon />}
                loading={loading}
                route="/ClinicPendingRequest"
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <MetricCard
                title="Finished Treatments"
                value={stats.finishedRequests}
                subtitle="Successfully completed"
                gradient="linear-gradient(135deg,#ECFDF5,#A7F3D0)"
                icon={<FinishedRequestsIcon />}
                loading={loading}
                route="/ClinicFinishRequest"
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <MetricCard
                title="Declined Requests"
                value={stats.declinedRequests}
                subtitle="Doctor declined cases"
                gradient="linear-gradient(135deg,#FEF2F2,#FECACA)"
                icon={<DeclinedRequestsIcon />}
                loading={loading}
                route="/ClinicDeclinedRequest"
              />
            </Grid>
          </Grid>

         

          {/* CALENDAR + TASKS */}
          <Grid container spacing={2} mt={2}>
            <Grid item xs={12} md={3}>
              <SectionCard title="Schedule Calendar" icon={<WorkOutlineIcon />} loading={false}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateCalendar value={selectedDate} onChange={setSelectedDate} />
                </LocalizationProvider>
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={3}>
              <SectionCard title="Tasks" icon={<ChatBubbleOutlineIcon />} loading={loading}>
                <TaskList selectedDate={selectedDate?.toISOString() || ""} />
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6}>
              <SectionCard title="Follow Ups" icon={<ChatBubbleOutlineIcon />} loading={loading}>
                <FollowUps selectedDate={selectedDate?.toISOString() || ""} />
              </SectionCard>
            </Grid>
          </Grid>
 {/* JOB + CHARTS */}
          <Grid container spacing={2} mt={2}>
            <Grid item xs={12} md={4}>
              <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 3,
        border: "1px solid #e5e7eb",
      }}
    >
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <WorkOutlineIcon />
        <Typography fontWeight={700}>Job Requirements</Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <JobRequirementCard
            count={jobStats.MDS.count}
            title="MDS"
            type={jobStats.MDS.type}
             onClick={() =>
        navigate("/ClinicJobScreen", {
          state: { education: "MDS" },
        })
      }
    />
        </Grid>

        <Grid item xs={12} md={4}>
          <JobRequirementCard
            count={jobStats.BDS.count}
            title="BDS"
            type={jobStats.BDS.type}
           onClick={() =>
        navigate("/ClinicJobScreen", {
          state: { education: "BDS" },
        })
      }
    />
        </Grid>

        <Grid item xs={12} md={4}>
          <JobRequirementCard
            count={jobStats.INTERNSHIP.count}
            title="Intern"
            type={jobStats.INTERNSHIP.type}
            onClick={() =>
        navigate("/ClinicJobScreen", {
          state: { education: "INTERNSHIP" },
        })
      }
    />
        </Grid>
      </Grid>
    </Paper>

            </Grid>

            <Grid item xs={12} md={4}>
              <SectionCard
                title="Requirements Overview"
                icon={<WorkOutlineIcon />}
                loading={loading}
              >
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={requirementsData}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#6366f1" />
                  </BarChart>
                </ResponsiveContainer>
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={4}>
              <SectionCard
                title="Applications Status"
                icon={<PeopleAltIcon />}
                loading={loading}
              >
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={applicationData}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#22c55e" />
                  </BarChart>
                </ResponsiveContainer>
              </SectionCard>
            </Grid>
          </Grid>
          {/* ACTIVITY */}
          <Grid container spacing={2} mt={2}>
            <Grid item xs={12} md={4}>
              <SectionCard title="Patient Chats" icon={<ChatBubbleOutlineIcon />} loading={loading} />
            </Grid>

            <Grid item xs={12} md={4}>
              <SectionCard title="Recent Applications" icon={<PeopleAltIcon />} loading={loading} />
            </Grid>

            <Grid item xs={12} md={4}>
              <SectionCard title="Latest News" icon={<NewspaperIcon />} loading={loading} />
            </Grid>
          </Grid>

        </Container>
      </Box>
    </>
  );
};

export default ClinicDashboard;
