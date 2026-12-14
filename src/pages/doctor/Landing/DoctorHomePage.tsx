import React from "react";
import {
  Box,
  Container,
  Grid,
  Typography,
  Paper,
  CssBaseline,
} from "@mui/material";
import { useEffect, useState } from "react";
import { generateClient } from "aws-amplify/data";
import * as queries from "../../../graphql/queries.js";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";



import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";

import Banner from "../../home/webpage/Banner";
import DentalNews from "../../home/webpage/DentalNews";

const APPBAR = 50;

const DoctorHomePage: React.FC = () => {
  const client = generateClient();
  const [doctorName, setDoctorName] = useState<string>("");
  const [loadingName, setLoadingName] = useState(true);

  const authUserId = localStorage.getItem("authUserId");

  useEffect(() => {
  const fetchDoctorName = async () => {
    if (!authUserId) return;

    try {
      const res: any = await client.graphql({
        query: queries.doctorById,
        variables: { doctor_id: authUserId },
        authMode: "userPool",
      });

      const item = res?.data?.doctorById?.items?.[0];
      if (!item) return;

      const decrypted = await decryptPayload({
        dr_name: item.dr_name,
      });

      setDoctorName(decrypted.dr_name);
    } catch (err) {
      console.error("Failed to fetch doctor name", err);
    } finally {
      setLoadingName(false);
    }
  };

  fetchDoctorName();
}, [authUserId]);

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
    mb: 2,
    borderRadius: 3,
    p: 3,
    background:
      "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
    color: "#fff",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",          // vertical center
    justifyContent: "space-between", // left + right
  }}
>
  {/* LEFT SIDE – TEXT */}
  <Box>
   <Typography variant="h4" fontWeight={700}>
  Welcome Back{doctorName ? `, Dr. ${doctorName}` : ""}👋
</Typography>
  <Typography sx={{ opacity: 0.9, mt: 1 }}>
  {loadingName
    ? "Loading your dashboard..."
    : "Here’s your work overview for today"}
</Typography>
  </Box>
  
  {/* RIGHT SIDE – IMAGE */}
  <Box
    sx={{
      display: { xs: "none", md: "block" }, // hide on mobile
    }}
  >
  </Box>
</Box>
        {/* ================= HERO / BANNER ================= */}
         <Box
                 sx={{
                   position: "relative",
                   minHeight: "70vh",
                   alignItems: "center", 
                 }}>
                 <Container maxWidth={false}>
            <Grid container spacing={8} alignItems="center">
              {/* LEFT CONTENT */}
              <Grid item xs={12} md={5}>
                <Typography variant="h2" fontWeight={700} lineHeight={1.2}>
                  Stay Updated with <br />
                  <Box
                    component="span"
                    sx={{
                      background:
                        "linear-gradient(90deg,#2563eb,#7c3aed)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Dental Insights
                  </Box>
                </Typography>

                <Typography
                  sx={{ mt: 3, fontSize: 18, color: "text.secondary" }}
                >
                  Conferences, technology, research, and industry updates —
                  curated especially for dental professionals.
                </Typography>
              </Grid>

              {/* RIGHT BANNER */}
              <Grid item xs={12} md={7}>
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: 4,
                    overflow: "hidden",
                    border: "1px solid rgba(0,0,0,0.08)",
                  }}
                >
                  <Banner
                    role="doctor"
                    orientation="horizontal"
                    heightPx={380}
                    autoPlay
                    showDots
                    showArrows
                  />
                </Paper>
              </Grid>
            </Grid>
          </Container>

          {/* ===== SCROLL DOWN INDICATOR ===== */}
          <Box
            onClick={() =>
              document
                .getElementById("doctor-news")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            sx={{
              position: "absolute",
              bottom: 24,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              cursor: "pointer",
              opacity: 0.7,
              animation: "bounce 2s infinite",
              "@keyframes bounce": {
                "0%, 20%, 50%, 80%, 100%": {
                  transform: "translateX(-50%) translateY(0)",
                },
                "40%": {
                  transform: "translateX(-50%) translateY(6px)",
                },
                "60%": {
                  transform: "translateX(-50%) translateY(3px)",
                },
              },
            }}
          >
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              Scroll
            </Typography>
            <ArrowDownwardIcon />
          </Box>
        </Box>

        {/* ================= DENTAL NEWS (FULL WIDTH) ================= */}
        <Box
          id="doctor-news"
          sx={{
            backgroundColor: "#ffffff",
            borderTop: "1px solid rgba(0,0,0,0.06)",
          }}
        >
          <Container maxWidth={false} sx={{ py: 0 }}>
            <DentalNews />
          </Container>
        </Box>
        </Container>
      </Box>
    </>
  );
};

export default DoctorHomePage;
