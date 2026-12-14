import React from "react";
import {
  Box,
  Container,
  Grid,
  Typography,
  Paper,
  CssBaseline,
} from "@mui/material";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { useEffect, useState } from "react";
import { generateClient } from "@aws-amplify/api";
import { clinicById } from "../../../graphql/queries.js";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";
import Banner from "../../home/webpage/Banner";
import DentalNews from "../../home/webpage/DentalNews";


const APPBAR = 50;

const ClinicHomePage: React.FC = () => {
  const client = generateClient();
  const [clinicName, setClinicName] = useState<string>("");
const clinicId = localStorage.getItem("clinicId");
useEffect(() => {
  if (!clinicId) return;

  const fetchClinicName = async () => {
    try {
      const res: any = await client.graphql({
        query: clinicById,
        variables: { clinic_id: clinicId },
        authMode: "userPool",
      });

      const item = res?.data?.clinicById?.items?.[0];
      if (!item) return;

      const decrypted = await decryptPayload(item);
      setClinicName(decrypted.clinic_name);
    } catch (err) {
      console.error("Failed to load clinic name", err);
    }
  };

  fetchClinicName();
}, [clinicId]);

  return (
    <>
      <CssBaseline />
      <Box sx={{ pt: `${APPBAR}px` ,minHeight: "100vh",   backgroundImage: "url('/background.svg')",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center top",
          backgroundSize: "cover",}}>
             <Container maxWidth={false} sx={{ mt: 4, mb: 4}}>
<Box
  sx={{
    mb: 2,
    borderRadius: 3,
    p: 3,
    background: "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
    color: "#fff",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",          // vertical center
    justifyContent: "space-between", // left + right
  }}
>
<Box sx={{ zIndex: 1 }}>
   {clinicName && (<Typography variant="h4" fontWeight={700}  sx={{ lineHeight: 1.2 }}>
    Welcome {clinicName}
  </Typography>)}

   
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
                <Typography
                  variant="h2"
                  fontWeight={700}
                  lineHeight={1.2}
                >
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
                    Dental Innovations
                  </Box>
                </Typography>

                <Typography
                  sx={{ mt: 3, fontSize: 18, color: "text.secondary" }}
                >
                  Conferences, technology, research, and industry updates —
                  curated for modern dental clinics.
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
                  />
                </Paper>
              </Grid>
            </Grid>
          </Container>

          {/* ===== SCROLL DOWN INDICATOR ===== */}
          <Box
            onClick={() =>
              document
                .getElementById("dental-news")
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
            <Typography
              variant="caption"
              sx={{ color: "text.secondary" }}
            >
              Scroll
            </Typography>
            <ArrowDownwardIcon />
          </Box>
        </Box>

        {/* ================= DENTAL NEWS SECTION ================= */}
        <Box
          id="dental-news"
          sx={{
           
            
            borderTop: "1px solid rgba(0,0,0,0.06)",
          }}
        >
          <Container maxWidth={false}>
            <DentalNews />
          </Container>
        </Box>
        </Container>
      </Box>
      
    </>
  );
};

export default ClinicHomePage;
