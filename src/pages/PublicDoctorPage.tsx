import { useState } from "react";
import {
  Box,
  Container,
  Typography,
  Avatar,
  Grid,
} from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";

/* TEMP MOCKS (replace with API later) */
const MOCK_IMAGE =
  "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=800&q=80";

const PublicDoctorPage = () => {
  const [doctor, ] = useState<any>({
    dr_name: "Dr. Pallavi MDS",
    gender: "Female",
    location: "Chennai, Tamilnadu, India",
  });

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#ffffff" }}>
      {/* ===== HEADER ===== */}
      <Box
        sx={{
          py: 1.5,
          textAlign: "center",
          color: "#fff",
          fontWeight: 700,
          fontSize: 18,
          background: "linear-gradient(90deg,#2563eb,#7c3aed)",
        }}
      >
        My Profile
      </Box>

      <Container maxWidth="md">
        {/* ===== PROFILE ===== */}
        <Box textAlign="center" mt={4}>
          <Avatar
            src={MOCK_IMAGE}
            sx={{
              width: 110,
              height: 110,
              mx: "auto",
              border: "4px solid #bbf7d0",
            }}
          />

          <Typography fontWeight={700} mt={1.5}>
            {doctor.dr_name}
          </Typography>

          {/* DETAILS */}
          <Box mt={1.5}>
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              gap={0.5}
            >
              <PersonOutlineIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2">{doctor.gender}</Typography>
            </Box>

            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              gap={0.5}
              mt={0.5}
            >
              <LocationOnOutlinedIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2" color="text.secondary">
                {doctor.location}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* ===== STATS BAR ===== */}
        <Box
          sx={{
            mt: 3,
            px: 3,
            py: 2.5,
            borderRadius: 3,
            color: "#fff",
            display: "flex",
            justifyContent: "space-between",
            background: "linear-gradient(90deg,#7c3aed,#3b82f6,#22c1dc)",
          }}
        >
          {[
            { label: "Following", value: "1.5k" },
            { label: "Appreciations", value: "857" },
            { label: "Project Views", value: "2.6k" },
          ].map((item, i) => (
            <Box key={i} textAlign="center" sx={{ flex: 1 }}>
              <Typography fontWeight={800}>{item.value}</Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {item.label}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* ===== TOTAL PROJECT ===== */}
        <Box mt={3}>
          <Typography variant="caption" color="text.secondary">
            Total Uploading Project
          </Typography>
          <Typography fontWeight={800} fontSize={20}>
            256
          </Typography>
        </Box>

        {/* ===== PROJECT GRID ===== */}
        <Grid container spacing={2} mt={1}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Grid item xs={6} sm={4} key={i}>
              <Box
                sx={{
                  position: "relative",
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <Box
                  component="img"
                  src={MOCK_IMAGE}
                  sx={{
                    width: "100%",
                    height: 160,
                    objectFit: "cover",
                  }}
                />

                {/* OVERLAY */}
                <Box
                  sx={{
                    position: "absolute",
                    bottom: 6,
                    left: 6,
                    display: "flex",
                    gap: 1,
                    color: "#fff",
                    fontSize: 12,
                  }}
                >
                  <Box display="flex" alignItems="center" gap={0.3}>
                    <FavoriteIcon sx={{ fontSize: 14 }} /> 562
                  </Box>
                  <Box display="flex" alignItems="center" gap={0.3}>
                    <VisibilityIcon sx={{ fontSize: 14 }} /> 230
                  </Box>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default PublicDoctorPage;
