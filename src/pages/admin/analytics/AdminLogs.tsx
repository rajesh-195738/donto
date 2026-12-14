import {
  Alert,
  Box,
  Chip,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ManageSearchOutlinedIcon from "@mui/icons-material/ManageSearchOutlined";

const panelSx = {
  border: "1px solid #e5e7eb",
  borderRadius: 3,
  bgcolor: "#fff",
  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.03)",
};

function SummaryCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Paper elevation={0} sx={{ ...panelSx, p: 2.5, height: "100%" }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography sx={{ fontSize: 13, color: "#64748b", fontWeight: 600 }}>
            {title}
          </Typography>
          <Typography
            sx={{
              mt: 0.75,
              fontSize: 27,
              lineHeight: 1.2,
              fontWeight: 750,
              color: "#1e293b",
            }}
          >
            {value}
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 12, color: "#94a3b8" }}>
            {description}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2.5,
            display: "grid",
            placeItems: "center",
            bgcolor: "#eff6ff",
            color: "#2563eb",
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Paper>
  );
}

export default function AdminLogs() {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f8fafc", pt: "28px", pb: "40px" }}>
      <Container maxWidth={false} sx={{ px: { xs: 2, md: 4 } }}>
        <Box sx={{ mb: 3 }}>
          <Typography
            sx={{
              fontSize: 22,
              fontWeight: 750,
              color: "#1e293b",
              letterSpacing: "-0.3px",
            }}
          >
            System Logs & Audit Trail
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 13, color: "#64748b" }}>
            Monitor application activity, warnings, and system errors
          </Typography>
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4}>
            <SummaryCard
              title="Total Logs"
              value="—"
              description="Waiting for a log source"
              icon={<ListAltOutlinedIcon />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <SummaryCard
              title="Warnings"
              value="—"
              description="Warning events"
              icon={<WarningAmberOutlinedIcon />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <SummaryCard
              title="Errors"
              value="—"
              description="Error events"
              icon={<ErrorOutlineOutlinedIcon />}
            />
          </Grid>
        </Grid>

        <Paper elevation={0} sx={{ ...panelSx, p: { xs: 2, sm: 2.5 } }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1}
            sx={{ mb: 2 }}
          >
            <Box>
              <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>
                Recent Logs
              </Typography>
              <Typography sx={{ mt: 0.35, fontSize: 12, color: "#64748b" }}>
                Latest recorded system events will appear here
              </Typography>
            </Box>
            <Chip
              size="small"
              label="Not connected"
              sx={{ bgcolor: "#f1f5f9", color: "#64748b", fontWeight: 600 }}
            />
          </Stack>

          <Box
            sx={{
              minHeight: 260,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              px: 2,
              py: 5,
              border: "1px dashed #cbd5e1",
              borderRadius: 2.5,
              bgcolor: "#fbfdff",
            }}
          >
            <Box
              sx={{
                width: 58,
                height: 58,
                display: "grid",
                placeItems: "center",
                borderRadius: 3,
                bgcolor: "#eff6ff",
                color: "#2563eb",
                mb: 1.5,
              }}
            >
              <ManageSearchOutlinedIcon sx={{ fontSize: 30 }} />
            </Box>
            <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#334155" }}>
              Log source not configured
            </Typography>
            <Typography
              sx={{
                mt: 0.75,
                maxWidth: 520,
                fontSize: 13,
                lineHeight: 1.7,
                color: "#64748b",
              }}
            >
              This page currently has no connected log database or CloudWatch
              source. The sample statistics and sample log entries from the
              previous version have been removed so the Admin dashboard does
              not display invented system activity.
            </Typography>
          </Box>

          <Alert
            severity="info"
            icon={<InfoOutlinedIcon />}
            sx={{ mt: 2, borderRadius: 2, fontSize: 13 }}
          >
            To display real logs, connect this page to your chosen source, such
            as Amazon CloudWatch Logs or a database-backed audit log API.
          </Alert>
        </Paper>
      </Container>
    </Box>
  );
}
