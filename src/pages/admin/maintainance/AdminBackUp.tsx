import {
  Box,
  Button,
  Container,
  Divider,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import BackupOutlinedIcon from "@mui/icons-material/BackupOutlined";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import RestoreOutlinedIcon from "@mui/icons-material/RestoreOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";

/* ================= STYLES ================= */

const panelSx = {
  border: "1px solid #e5e7eb",
  borderRadius: 3,
  bgcolor: "#fff",
  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.03)",
};

const SummaryCard = ({
  title,
  value,
  description,
  icon,
  iconColor,
  iconBg,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  iconColor: string;
  iconBg: string;
}) => (
  <Paper
    elevation={0}
    sx={{
      ...panelSx,
      p: 2.5,
      height: "100%",
      minHeight: 132,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
    }}
  >
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ width: "100%" }}
      spacing={2}
    >
      <Box minWidth={0}>
        <Typography sx={{ fontSize: 13, color: "#64748b", fontWeight: 600 }}>
          {title}
        </Typography>
        <Typography
          sx={{
            mt: 0.75,
            fontSize: 25,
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
          flexShrink: 0,
          borderRadius: 2.5,
          display: "grid",
          placeItems: "center",
          bgcolor: iconBg,
          color: iconColor,
        }}
      >
        {icon}
      </Box>
    </Stack>
  </Paper>
);

const SectionCard = ({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <Paper
    elevation={0}
    sx={{
      ...panelSx,
      p: { xs: 2, sm: 2.5 },
      width: "100%",
      height: "100%",
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
    }}
  >
    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
      <Box sx={{ color: "#2563eb", display: "flex" }}>{icon}</Box>
      <Box>
        <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ mt: 0.25, fontSize: 12, color: "#64748b" }}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Stack>

    <Divider sx={{ mb: 2, borderColor: "#eef2f7" }} />

    <Box sx={{ flex: 1 }}>
      {children}
    </Box>
  </Paper>
);

/* ================= ADMIN BACKUP PAGE ================= */

export default function AdminBackUp() {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f8fafc", pt: "28px", pb: "40px" }}>
      <Container maxWidth={false} sx={{ px: { xs: 2, md: 4 } }}>
        {/* PAGE HEADER */}
        <Box sx={{ mb: 3 }}>
          <Typography
            sx={{
              fontSize: 22,
              fontWeight: 750,
              color: "#1e293b",
              letterSpacing: "-0.3px",
            }}
          >
            System Backup & Restore
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 13, color: "#64748b" }}>
            Monitor backup activity and manage system recovery
          </Typography>
        </Box>

        {/* SUMMARY CARDS */}
        <Grid container spacing={2} sx={{ mb: 3 }} alignItems="stretch">
          <Grid item xs={12} sm={6} lg={4}>
            <SummaryCard
              title="Last Successful Backup"
              value="—"
              description="Backup service not connected"
              icon={<ScheduleOutlinedIcon />}
              iconColor="#2563eb"
              iconBg="#eff6ff"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={4}>
            <SummaryCard
              title="Total Backups"
              value="—"
              description="No backup history source configured"
              icon={<BackupOutlinedIcon />}
              iconColor="#0f766e"
              iconBg="#f0fdfa"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={4}>
            <SummaryCard
              title="Failed Backups"
              value="—"
              description="No backup history source configured"
              icon={<ErrorOutlineIcon />}
              iconColor="#dc2626"
              iconBg="#fef2f2"
            />
          </Grid>
        </Grid>

        {/* ACTIONS + HISTORY */}
        <Grid container spacing={2.5} alignItems="stretch">
          <Grid item xs={12} lg={4} sx={{ display: "flex" }}>
            <SectionCard
              title="Backup Actions"
              subtitle="Backup and recovery controls"
              icon={<CloudUploadOutlinedIcon />}
            >
              <Stack spacing={2}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<CloudUploadOutlinedIcon />}
                  disabled
                  sx={{
                    py: 1.1,
                    borderRadius: 2,
                    bgcolor: "#2563eb",
                    textTransform: "none",
                    fontWeight: 700,
                    boxShadow: "none",
                    "&:hover": { bgcolor: "#1d4ed8", boxShadow: "none" },
                  }}
                >
                  Run Manual Backup
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<RestoreOutlinedIcon />}
                  disabled
                  sx={{
                    py: 1.1,
                    borderRadius: 2,
                    borderColor: "#cbd5e1",
                    color: "#64748b",
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                >
                  Restore from Backup
                </Button>
                <Typography sx={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>
                  Connect a secure backup and restore service before enabling these actions.
                </Typography>
              </Stack>
            </SectionCard>
          </Grid>

          <Grid item xs={12} lg={8} sx={{ display: "flex" }}>
            <SectionCard
              title="Recent Backups"
              subtitle="Latest backup operations and their status"
              icon={<BackupOutlinedIcon />}
            >
              <Box
                sx={{
                  minHeight: 220,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  px: 2,
                }}
              >
                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: 3,
                    bgcolor: "#f1f5f9",
                    color: "#94a3b8",
                    display: "grid",
                    placeItems: "center",
                    mb: 1.5,
                  }}
                >
                  <BackupOutlinedIcon sx={{ fontSize: 27 }} />
                </Box>
                <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#334155" }}>
                  Backup history is not connected
                </Typography>
                <Typography sx={{ mt: 0.5, fontSize: 12, color: "#94a3b8", maxWidth: 420 }}>
                  Connect a backend backup service or audit-log source to display real backup
                  dates, results, and restore points here.
                </Typography>
              </Box>
            </SectionCard>
          </Grid>
        </Grid>

        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{ mt: 2.5, color: "#94a3b8" }}
        >
          <CheckCircleOutlineIcon sx={{ fontSize: 16 }} />
          <Typography sx={{ fontSize: 11 }}>
            Backup metrics and actions will become available when the backup service is integrated.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
