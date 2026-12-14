import React, { useState } from "react";
import {
  Box,
  Container,
  Grid,
  Typography,
  Button,
  Paper,
  Dialog,
  DialogContent,
  Tabs,
  Tab,
  IconButton,
} from "@mui/material";
import {
  Close,
  LocalHospital,
  PersonOutline,
  Security,
  AccessTime,
  CheckCircle,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import ClinicSignUp from "../../signUp/ClinicSignUp";
import DoctorSignUp from "../../signUp/DoctorSignUp";
import Login from "../../login/Login";
import { pushGTMEvent } from "../../../analytics/gtm";

const MainPage: React.FC = () => {
  const videos = [
  "9cdTW-7Kz48",
  "2tngXyR_wYQ",
];
  const [openRegister, setOpenRegister] = useState(false);
  const [openLogin, setOpenLogin] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [currentVideo, setCurrentVideo] = useState(0);
  const features = [
  {
    title: "Career Growth Opportunities",
    icon: <LocalHospital />,
    desc: "Expand your dental career with continuous learning and real-world exposure.",
  },
  {
    title: "Cutting-Edge Dental Updates",
    icon: <PersonOutline />,
    desc: "Stay ahead with the latest advancements, tools, and clinical practices.",
  },
  {
    title: "On-Demand Dental Consultations",
    icon: <Security />,
    desc: "Connect instantly with experts and provide consultations anytime, anywhere.",
  },
  {
    title: "Global Dental Networking Hub",
    icon: <AccessTime />,
    desc: "Collaborate with professionals worldwide and grow your network.",
  },
  {
    title: "Work-Life Balance",
    icon: <CheckCircle />,
    desc: "Manage your schedule efficiently and reduce burnout with flexible workflows.",
  },
  {
    title: "Freelance Opportunities",
    icon: <LocalHospital />,
    desc: "Take up freelance cases and increase your earning potential.",
  },
];
React.useEffect(() => {
  const timer = setTimeout(() => {
    setCurrentVideo((prev) => (prev + 1) % videos.length);
  }, 30000); // 30 seconds

  return () => clearTimeout(timer);
}, [currentVideo]);
const navigate = useNavigate();
  return (
    <Box minHeight="100vh" bgcolor="#fff">

      {/* ================= HERO SECTION ================= */}
      <Box
        sx={{
          minHeight: "90vh",
          display: "flex",
          alignItems: "center",
          background:
            "linear-gradient(135deg, #eff6ff 0%, #ffffff 50%, #f5f3ff 100%)",
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={8} alignItems="center">
            {/* LEFT */}
            <Grid item xs={12} md={6}>
              <Typography variant="h2" fontWeight={700} lineHeight={1.2}>
                Revolutionize your<br />
                <Box
                  component="span"
                  sx={{
                    background:
                      "linear-gradient(90deg,#2563eb,#7c3aed)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Dental Practice now...
                </Box>
              </Typography>

              <Typography
                sx={{ mt: 3, fontSize: 18, color: "text.secondary" }}
              >
                We understand your pain better than no one else. Our platform connects you with trusted specialists, so you can focus on what matters most.
              </Typography>

              <Box sx={{ mt: 4, display: "flex", gap: 2 }}>
                <Button
                  size="large"
                  variant="contained"
                  sx={{
                    px: 4,
                    height: 56,
                    background:
                      "linear-gradient(90deg,#2563eb,#7c3aed)",
                  }}
                  onClick={() => {
  pushGTMEvent("cta_click", {
    cta_name: "get_started_free",
    source_page: window.location.pathname,
  });

  navigate("/signup");
}}
                >
                  Get Started Free
                </Button>

                <Button
                  size="large"
                  variant="outlined"
                  sx={{ height: 56 }}
                  onClick={() => navigate("/login")}
                >
                  Sign In
                </Button>
              </Box>

              {/* TRUST INDICATORS */}
              <Box
                sx={{
                  mt: 5,
                  display: "flex",
                  gap: 4,
                  flexWrap: "wrap",
                }}
              >
                <Box display="flex" alignItems="center" gap={1}>
                  <CheckCircle color="success" />
                  <Typography>AWS KMS Security</Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={1}>
                  <Security color="primary" />
                  <Typography>Enterprise Security</Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={1}>
                  <AccessTime color="secondary" />
                  <Typography>24/7 Support</Typography>
                </Box>
              </Box>
            </Grid>
           {/* RIGHT CARD */}
{/* HERO YOUTUBE VIDEO */}
<Grid item xs={12} md={6}>
  <Box
    sx={{
      position: "relative",
      borderRadius: "28px",
      overflow: "hidden",
      boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
      transform: "rotate(2deg)",
      transition: "0.4s",
      backgroundColor: "#000",
      "&:hover": {
        transform: "rotate(0deg) scale(1.02)",
      },
    }}
  >
    <Box
      sx={{
        position: "relative",
        paddingTop: "56.25%", // 16:9 ratio
      }}
    >
      <iframe
  src={`https://www.youtube.com/embed/${videos[currentVideo]}?autoplay=1&mute=1&loop=1&playlist=${videos[currentVideo]}`}
  title="Donto Introduction"
  allow="autoplay; encrypted-media"
  allowFullScreen
  style={{
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    border: "none",
  }}
/>
    </Box>
  </Box>
</Grid>

          </Grid>
        </Container>
      </Box>

      {/* ================= FEATURES ================= */}
      <Container sx={{ py: 10 }}>
        <Typography variant="h4" fontWeight={700} textAlign="center">
          Everything You Need
        </Typography>
        <Typography
          textAlign="center"
          color="text.secondary"
          sx={{ mt: 2 }}
        >
          Powerful tools to streamline operations
        </Typography>

        <Grid container spacing={4} sx={{ mt: 6 }}>
  {features.map((item, index) => (
    <Grid item xs={12} md={4} key={index} sx={{ display: "flex" }}>
      <Paper
        elevation={3}
        sx={{
          p: 4,
          textAlign: "center",
          borderRadius: 3,
          transition: "0.3s",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          "&:hover": { transform: "scale(1.05)" },
        }}
      >
        <Box>
          <Box
            sx={{
              mb: 2,
              width: 64,
              height: 64,
              mx: "auto",
              borderRadius: 3,
              background: "linear-gradient(135deg,#2563eb,#7c3aed)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {item.icon}
          </Box>

          <Typography variant="h6" fontWeight={600}>
            {item.title}
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            {item.desc}
          </Typography>
        </Box>
      </Paper>
    </Grid>
  ))}
</Grid>
      </Container>

      {/* ================= STATS ================= */}
     <Box
  sx={{
    py: 10,
    background: "linear-gradient(90deg,#2563eb,#7c3aed)",
    color: "#fff",
  }}
>
  <Container>
    <Grid container justifyContent="center">
      <Typography
        variant="h3"
        sx={{
          fontWeight: 800,
          letterSpacing: "0.5px",
          lineHeight: 1.3,
          maxWidth: "800px",
          textAlign: "center",
          fontFamily: "'Inter', 'Roboto', sans-serif",
        }}
      >
        Donto helps reduce your workload and boost revenue at the same time
      </Typography>
    </Grid>
  </Container>
</Box>

      {/* ================= CTA ================= */}
      <Container sx={{ py: 12, textAlign: "center" }}>
        <Typography variant="h4" fontWeight={700}>
          Ready to Transform Your Dental Practice?
        </Typography>
        <Typography
          sx={{ mt: 2, fontSize: 18, color: "text.secondary" }}
        >
          Join thousands of professionals delivering better patient care.
        </Typography>

        <Button
          size="large"
          variant="contained"
          sx={{
            mt: 4,
            px: 6,
            height: 56,
            background:
              "linear-gradient(90deg,#2563eb,#7c3aed)",
          }}
          onClick={() => {
  pushGTMEvent("cta_click", {
    cta_name: "start_free_trial",
    source_page: window.location.pathname,
  });

  setOpenRegister(true);
}}
        >
          Start Free Trial
        </Button>
      </Container>

      {/* ================= REGISTER MODAL ================= */}
     <Dialog
  open={openRegister}
  onClose={() => setOpenRegister(false)}
  maxWidth="sm"
  fullWidth
>
  <DialogContent sx={{ p: 0 }}>
    {/* Close */}
    <IconButton
      onClick={() => setOpenRegister(false)}
      sx={{ position: "absolute", right: 12, top: 12 }}
    >
      <Close />
    </IconButton>

    {/* Header */}
    <Box sx={{ p: 3, borderBottom: "1px solid #eee" }}>
      <Typography fontSize={22} fontWeight={700} textAlign="center">
        Create your account
      </Typography>
      <Typography
        fontSize={14}
        color="text.secondary"
        textAlign="center"
      >
        Choose account type to continue
      </Typography>
    </Box>

    {/* Tabs */}
    <Tabs
      value={activeTab}
      onChange={(_, v) => setActiveTab(v)}
      variant="fullWidth"
      sx={{
        borderBottom: "1px solid #eee",
        "& .MuiTab-root": {
          textTransform: "none",
          fontWeight: 600,
        },
      }}
    >
      <Tab label="Clinic" />
      <Tab label="Doctor" />
    </Tabs>

    {/* Form */}
    <Box sx={{ p: 3 }}>
      {activeTab === 0 ? <ClinicSignUp /> : <DoctorSignUp />}
    </Box>
  </DialogContent>
</Dialog>


      {/* ================= LOGIN MODAL ================= */}
      <Dialog
        open={openLogin}
        onClose={() => setOpenLogin(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogContent>
          <IconButton
            onClick={() => setOpenLogin(false)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <Close />
          </IconButton>
          <Login />
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default MainPage;
