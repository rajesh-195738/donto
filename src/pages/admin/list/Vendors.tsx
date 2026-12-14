import {
  Box,
  Container,
  Paper,
  Typography,
} from "@mui/material";

import StorefrontIcon from "@mui/icons-material/Storefront";
import ConstructionOutlinedIcon from "@mui/icons-material/ConstructionOutlined";

export default function Vendors() {
  return (
     <Box sx={{ minHeight: "100vh", bgcolor: "#f8fafc", pt: "28px", pb: "40px" }}>
      <Container maxWidth={false} sx={{ px: { xs: 2, md: 4 } }}>
        {/* PAGE HEADER */}
        <Box mb={3}>
          <Typography
          variant="h5"
            sx={{
              fontWeight: 750,
              color: "#1e293b",
            }}
          >
            Vendors
          </Typography>

          <Typography sx={{ mt: 0.5, fontSize: 13, color: "#64748b" }}>
            Manage and monitor registered vendors
          </Typography>
        </Box>

        {/* UNDER CONSTRUCTION */}
        <Paper
          elevation={0}
          sx={{
            minHeight: 420,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            border: "1px solid #e5e7eb",
            borderRadius: 3,
            backgroundColor: "#ffffff",
            px: 3,
            py: 6,
          }}
        >
          <Box
            sx={{
              width: 76,
              height: 76,
              borderRadius: 3,
              backgroundColor: "#eff6ff",
              color: "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 3,
            }}
          >
            <StorefrontIcon sx={{ fontSize: 38 }} />
          </Box>

          <Typography
            sx={{
              fontSize: 21,
              fontWeight: 750,
              color: "#1e293b",
              mb: 1,
            }}
          >
            Vendor Management
          </Typography>

          <Typography
            sx={{
              fontSize: 14,
              color: "#64748b",
              maxWidth: 430,
              lineHeight: 1.8,
            }}
          >
            We are working on the Vendor Management module.
            This section will soon allow administrators to manage
            vendor registrations, profiles, and approvals.
          </Typography>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              mt: 3,
              px: 2,
              py: 1,
              borderRadius: 2,
              backgroundColor: "#fffbeb",
              border: "1px solid #fde68a",
            }}
          >
            <ConstructionOutlinedIcon
              sx={{ fontSize: 18, color: "#b45309" }}
            />

            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 700,
                color: "#b45309",
              }}
            >
              Under Construction
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}