import React from "react";
import { Box, Grid, Typography } from "@mui/material";

const DashboardFooter: React.FC = () => {
  return (
    <Box
      sx={{
        position: "fixed",
        bottom: 0,
        left: 0,
        width: "100%",
        zIndex: 1100,

        /* Glass Effect */
        backdropFilter: "blur(14px) saturate(160%)",
        WebkitBackdropFilter: "blur(14px) saturate(160%)",
        background:
          "linear-gradient(to top, rgba(255,255,255,0.9), rgba(255,255,255,0.7))",

        borderTop: "1px solid rgba(0,0,0,0.05)",
        boxShadow: "0 -4px 16px rgba(0,0,0,0.05)",
      }}
    >
      <Grid
        container
        alignItems="center"
        justifyContent="center"
        sx={{
          height: 56,
          px: { xs: 2, sm: 3, md: 4 },
        }}
      >
        <Typography
          variant="body2"
          sx={{
            color: "#1f2937",
            fontWeight: 500,
            fontSize: "0.85rem",
            opacity: 0.85,
            letterSpacing: "0.2px",
          }}
        >
          © 2025-26 White Square Medical Innovations. All rights reserved.
        </Typography>
      </Grid>
    </Box>
  );
};

export default DashboardFooter;
