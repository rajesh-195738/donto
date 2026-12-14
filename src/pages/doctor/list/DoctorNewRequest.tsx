import { Box, Container, CssBaseline, Typography } from "@mui/material";
import MyLocation from "../../../components/map/mylocation";
import { useState } from "react";
const APPBAR = 50;

export default function DoctorNewRequest() {
   const MAX_ACCEPT_LIMIT = 20;
  const [acceptedCount, setAcceptedCount] = useState(0);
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
          {/* HEADER */}
<Box
  sx={{
    mb: 4,
    borderRadius: 3,
    p: 3,
    background:
      "linear-gradient(135deg, #2563eb, #7c3aed, #43407bff)",
    color: "#fff",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
  }}
>
  {/* LEFT SIDE */}
  <Box>
    <Typography variant="h4" fontWeight={700}>
      New Requests
    </Typography>

    <Typography sx={{ opacity: 0.9, mt: 1 }}>
      Nearby patient requests waiting for your response
    </Typography>
  </Box>

  {/* RIGHT SIDE */}
  <Box sx={{ textAlign: "right" }}>
    <Typography
      variant="caption"
      sx={{
        color: "rgba(255,255,255,0.9)",
        fontWeight: 600,
      }}
    >
      Monthly credits: {acceptedCount} / {MAX_ACCEPT_LIMIT}
    </Typography>
  </Box>
</Box>


          {/* CORE LOGIC */}
          <MyLocation 
          acceptedCount={acceptedCount}
  setAcceptedCount={setAcceptedCount}
  MAX_ACCEPT_LIMIT={MAX_ACCEPT_LIMIT}
  />
        </Container>
      </Box>
    </>
  );
}
