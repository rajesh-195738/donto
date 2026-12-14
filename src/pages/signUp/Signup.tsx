import { useState } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Container,
  Grid,
} from "@mui/material";
import ClinicSignUp from "./ClinicSignUp";
import DoctorSignUp from "./DoctorSignUp";
import { Link as RouterLink } from "react-router-dom";
import { Link as MuiLink } from "@mui/material";

const APPBAR = 50;
const CARD_HEADER_HEIGHT = 40;
const TABS_HEIGHT = 40;

const Signup = () => {
  const [tab, setTab] = useState<"doctor" | "clinic">("doctor");

  return (
    <Box
      sx={{
        pt: `${APPBAR + 13}px`,
        minHeight: "100vh",
        backgroundImage: "url('/background.svg')",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center top",
        backgroundSize: "cover",
      }}
    >
      <Container maxWidth={"lg"}> 
        <Grid
          container
          minHeight="calc(100vh - 64px)"
          alignItems="center"
          spacing={6}
        >
          {/* ================= LEFT IMAGE ================= */}
          <Grid item xs={12} md={6} textAlign="center" sx={{ display: { xs: "none", md: "block" } }}>
           <Box
                       component="img"
                       src="/SignUpClinic.png"
                       alt="Doctors"
                       sx={{
                         maxWidth: "100%",
                         height: "auto",
                       }}
                     />
          </Grid>

          {/* ================= RIGHT SIGNUP CARD ================= */}
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                maxWidth: 480,
                mx: "auto",
                bgcolor: "#fff",
                borderRadius: 4,
                 p: 4,
                boxShadow: "0 20px 50px rgba(0,0,0,0.12)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                height: {
                  xs: "calc(100vh - 120px)",
                  md: "calc(100vh - 160px)",
                },
              }}
            >
              {/* ================= HEADER ================= */}
              <Box
                sx={{
                  height: CARD_HEADER_HEIGHT,
                  backgroundPosition: "center",
                  position: "relative",
                  flexShrink: 0,
                }}
              >
                
                 
                    <Typography
                                    fontSize={22}
                                    fontWeight={700}
                                    color="#2563eb"
                                    textAlign="center"
                                  >
                                   Create an Donto Account
                                  </Typography>
                  
               
              </Box>

              {/* ================= TABS ================= */}
              <Tabs
                value={tab}
                onChange={(_, v) => setTab(v)}
                variant="fullWidth"
                sx={{
                  minHeight: TABS_HEIGHT,
                  flexShrink: 0,
                  borderBottom: "1px solid #eee",

                  "& .MuiTab-root": {
                    minHeight: TABS_HEIGHT,
                    py: 0,
                    fontSize: 14,
                    fontWeight: 600,
                    textTransform: "none",
                  },
                }}
              >
                <Tab label="Doctor" value="doctor" />
                <Tab label="Clinic" value="clinic" />
              </Tabs>

              {/* ================= SCROLLABLE CONTENT ================= */}
              <Box
                sx={{
                  flex: 1,
                  overflowY: "auto",
                 
                  /* scrollbar */
                  "&::-webkit-scrollbar": {
                    width: 6,
                  },
                  "&::-webkit-scrollbar-thumb": {
                    backgroundColor: "#c1c1c1",
                    borderRadius: 4,
                  },
                }}
              >
                {tab === "doctor" ? (
                  <DoctorSignUp/>
                ) : (
                  <ClinicSignUp/>
                )}

                {/* FOOTER */}
                <Typography
                  textAlign="center"
                  fontSize={13}
                  color="text.secondary"
                  mt={2}
                >
                  Already have an account?{" "}
                  <MuiLink
                    component={RouterLink}
                    to="/login"
                    underline="hover"
                  >
                    Sign in
                  </MuiLink>
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Signup;
