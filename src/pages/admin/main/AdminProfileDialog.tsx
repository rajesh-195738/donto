import { useEffect, useState, type ReactNode } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Switch,
  Typography,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import SecurityIcon from "@mui/icons-material/Security";
import SettingsIcon from "@mui/icons-material/Settings";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StorageIcon from "@mui/icons-material/Storage";
import SaveIcon from "@mui/icons-material/Save";

import {
  fetchAuthSession,
  fetchUserAttributes,
} from "aws-amplify/auth";

/* ================= TYPES ================= */

interface AdminProfileDialogProps {
  open: boolean;
  onClose: () => void;
}

interface AdminProfileData {
  name: string;
  email: string;
  phone: string;
  role: string;
}

interface AdminSettingsData {
  maintenanceMode: boolean;
  emailNotifications: boolean;
  auditLogs: boolean;
  autoBackup: boolean;
}

const DEFAULT_SETTINGS: AdminSettingsData = {
  maintenanceMode: false,
  emailNotifications: true,
  auditLogs: true,
  autoBackup: true,
};

const SETTINGS_STORAGE_KEY = "dontoAdminSettings";

const panelSx = {
  p: 2.5,
  height: "100%",
  borderRadius: 2,
  border: "1px solid #e5e7eb",
  backgroundColor: "#ffffff",
  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.03)",
};

/* ================= SECTION CARD ================= */

interface SectionCardProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}

const SectionCard = ({ title, icon, children }: SectionCardProps) => (
  <Paper elevation={0} sx={panelSx}>
    <Box display="flex" alignItems="center" gap={1} mb={1.5}>
      <Box sx={{ color: "#2563eb", display: "flex" }}>{icon}</Box>
      <Typography fontSize={15} fontWeight={650} color="#1e3a8a">
        {title}
      </Typography>
    </Box>
    <Divider sx={{ mb: 2 }} />
    {children}
  </Paper>
);

/* ================= SETTINGS ROW ================= */

interface SettingRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const SettingRow = ({
  label,
  description,
  checked,
  onChange,
}: SettingRowProps) => (
  <Box
    display="flex"
    alignItems="center"
    justifyContent="space-between"
    gap={2}
    py={1}
  >
    <Box flex={1}>
      <Typography fontSize={13} fontWeight={600} color="#334155">
        {label}
      </Typography>
      <Typography fontSize={12} color="#64748b" mt={0.3}>
        {description}
      </Typography>
    </Box>
    <Switch
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      color="primary"
    />
  </Box>
);

/* ================= SETTINGS STORAGE ================= */

const getInitialSettings = (): AdminSettingsData => {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (saved) {
      return {
        ...DEFAULT_SETTINGS,
        ...JSON.parse(saved),
      };
    }
  } catch (error) {
    console.error("Unable to load admin settings:", error);
  }
  return DEFAULT_SETTINGS;
};

/* ================= ADMIN PROFILE DIALOG ================= */

export default function AdminProfileDialog({
  open,
  onClose,
}: AdminProfileDialogProps) {
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState<AdminProfileData>({
    name: "System Administrator",
    email: "",
    phone: "",
    role: "Admin",
  });

  const [settings, setSettings] =
    useState<AdminSettingsData>(getInitialSettings);

  const [savedSettings, setSavedSettings] =
    useState<AdminSettingsData>(getInitialSettings);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  /* ================= LOAD COGNITO PROFILE ================= */

  useEffect(() => {
    if (!open) return;

    let mounted = true;

    const loadProfile = async () => {
      setLoading(true);

      try {
        const [attributes, session] = await Promise.all([
          fetchUserAttributes(),
          fetchAuthSession(),
        ]);

        if (!mounted) return;

        const groups =
          session.tokens?.accessToken.payload["cognito:groups"];
        const groupList = Array.isArray(groups) ? groups : [];

        const fullName =
          attributes.name ||
          [attributes.given_name, attributes.family_name]
            .filter(Boolean)
            .join(" ") ||
          localStorage.getItem("userName") ||
          "System Administrator";

        const email =
          attributes.email || localStorage.getItem("email") || "";
        const phone =
          attributes.phone_number || localStorage.getItem("phone") || "";

        setProfile({
          name: fullName,
          email,
          phone,
          role: groupList.includes("Admin") ? "Admin" : "Administrator",
        });

        if (email) localStorage.setItem("email", email);
        if (phone) localStorage.setItem("phone", phone);
      } catch (error) {
        console.error("Unable to load admin profile:", error);

        if (mounted) {
          setProfile((prev) => ({
            ...prev,
            name: localStorage.getItem("userName") || "System Administrator",
            email: localStorage.getItem("email") || "",
            phone: localStorage.getItem("phone") || "",
          }));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      mounted = false;
    };
  }, [open]);

  /* ================= SETTINGS HANDLERS ================= */

  const handleToggle = (
    key: keyof AdminSettingsData,
    value: boolean
  ) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSaveSettings = () => {
    try {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
      );

      setSavedSettings({ ...settings });

      setSnackbar({
        open: true,
        message: "Settings saved in this browser successfully.",
        severity: "success",
      });
    } catch (error) {
      console.error("Unable to save admin settings:", error);

      setSnackbar({
        open: true,
        message: "Unable to save settings.",
        severity: "error",
      });
    }
  };

  const hasChanges =
    JSON.stringify(settings) !== JSON.stringify(savedSettings);

  /* ================= UI ================= */

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="lg"
        scroll="paper"
        PaperProps={{
          sx: {
            width: "100%",
            maxHeight: "92vh",
            borderRadius: 2.5,
            border: "1px solid #e2e8f0",
            boxShadow: "0 20px 60px rgba(15, 23, 42, 0.18)",
          },
        }}
      >
        <DialogTitle
          sx={{
            px: { xs: 2, md: 3 },
            py: 2,
            borderBottom: "1px solid #e5e7eb",
            bgcolor: "#fff",
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            gap={2}
          >
            <Box>
              <Typography fontSize={21} fontWeight={750} color="#1e293b">
                Admin Profile
              </Typography>
              <Typography fontSize={12} color="#64748b" mt={0.4}>
                Manage your administrator information and platform preferences
              </Typography>
            </Box>
            <IconButton onClick={onClose} aria-label="Close profile">
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent
          sx={{
            p: { xs: 2, md: 3 },
            bgcolor: "#f8fafc",
          }}
        >
          {/* PROFILE OVERVIEW */}
          <Paper
            elevation={0}
            sx={{
              ...panelSx,
              p: 2.5,
              mb: 2,
              display: "flex",
              alignItems: "center",
              gap: 2,
              mt:2
            }}
          >
            {loading ? (
              <Skeleton variant="circular" width={72} height={72} />
            ) : (
              <Avatar
                sx={{
                  width: 72,
                  height: 72,
                  bgcolor: "#1e3a8a",
                  flexShrink: 0,
                }}
              >
                <AdminPanelSettingsIcon fontSize="large" />
              </Avatar>
            )}
            <Box sx={{ minWidth: 0 }}>
              {loading ? (
                <Skeleton width={180} />
              ) : (
                <Typography fontSize={17} fontWeight={700} color="#1e293b">
                  {profile.name}
                </Typography>
              )}
              <Chip
                label={profile.role}
                size="small"
                sx={{
                  mt: 0.7,
                  backgroundColor: "#eff6ff",
                  color: "#2563eb",
                  fontWeight: 600,
                }}
              />
              <Typography fontSize={12} color="#64748b" mt={0.6}>
                Donto Platform Administrator
              </Typography>
            </Box>
          </Paper>

          {/* BASIC, CONTACT AND SECURITY - ONE GRID */}
          <Grid container spacing={2} alignItems="stretch">
            <Grid item xs={12} md={4}>
              <SectionCard
                title="Basic Information"
                icon={<AdminPanelSettingsIcon />}
              >
                {loading ? (
                  <>
                    <Skeleton height={30} />
                    <Skeleton height={30} />
                  </>
                ) : (
                  <Stack spacing={1.8}>
                    <Box>
                      <Typography fontSize={12} color="#64748b">
                        Full Name
                      </Typography>
                      <Typography fontSize={14} fontWeight={600} color="#334155">
                        {profile.name}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography fontSize={12} color="#64748b">
                        Role
                      </Typography>
                      <Typography fontSize={14} fontWeight={600} color="#334155">
                        {profile.role}
                      </Typography>
                    </Box>
                  </Stack>
                )}
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={4}>
              <SectionCard title="Contact Details" icon={<EmailIcon />}>
                {loading ? (
                  <Skeleton height={70} />
                ) : (
                  <Stack spacing={2}>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <EmailIcon sx={{ color: "#64748b", fontSize: 19 }} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography fontSize={11} color="#64748b">
                          Email Address
                        </Typography>
                        <Typography
                          fontSize={13}
                          fontWeight={500}
                          color="#334155"
                          sx={{ overflowWrap: "anywhere" }}
                        >
                          {profile.email || "Not provided"}
                        </Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <PhoneIcon sx={{ color: "#64748b", fontSize: 19 }} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography fontSize={11} color="#64748b">
                          Phone Number
                        </Typography>
                        <Typography fontSize={13} fontWeight={500} color="#334155">
                          {profile.phone || "Not provided"}
                        </Typography>
                      </Box>
                    </Box>
                  </Stack>
                )}
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={4}>
              <SectionCard title="Security & Access" icon={<SecurityIcon />}>
                <Stack spacing={1.5}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Chip
                      label="Active"
                      size="small"
                      color="success"
                      variant="outlined"
                    />
                    <Typography fontSize={13} color="#334155">
                      Cognito authentication
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Chip
                      label="Enabled"
                      size="small"
                      color="success"
                      variant="outlined"
                    />
                    <Typography fontSize={13} color="#334155">
                      Role-based access control
                    </Typography>
                  </Box>
                </Stack>
              </SectionCard>
            </Grid>
          </Grid>

          {/* SYSTEM SETTINGS HEADER */}
          <Box mt={4} mb={2}>
            <Typography fontSize={18} fontWeight={700} color="#1e3a8a">
              System Settings
            </Typography>
            <Typography fontSize={12} color="#64748b" mt={0.5}>
              Configure your platform preferences
            </Typography>
          </Box>

          {/* SETTINGS GRID */}
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <SectionCard title="General Settings" icon={<SettingsIcon />}>
                <SettingRow
                  label="Maintenance Mode"
                  description="Preference for temporarily restricting platform access"
                  checked={settings.maintenanceMode}
                  onChange={(value) => handleToggle("maintenanceMode", value)}
                />
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6}>
              <SectionCard title="Notifications" icon={<NotificationsIcon />}>
                <SettingRow
                  label="Email Notifications"
                  description="Preference for receiving system alerts via email"
                  checked={settings.emailNotifications}
                  onChange={(value) => handleToggle("emailNotifications", value)}
                />
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6}>
              <SectionCard title="Security & Compliance" icon={<SecurityIcon />}>
                <SettingRow
                  label="Enable Audit Logs"
                  description="Preference for tracking sensitive system activities"
                  checked={settings.auditLogs}
                  onChange={(value) => handleToggle("auditLogs", value)}
                />
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6}>
              <SectionCard title="Data & Backup" icon={<StorageIcon />}>
                <SettingRow
                  label="Automatic Backups"
                  description="Preference for scheduled automatic backups"
                  checked={settings.autoBackup}
                  onChange={(value) => handleToggle("autoBackup", value)}
                />
                <Typography fontSize={11} color="#64748b" mt={1}>
                  Manage backup schedules and restore operations in the
                  separate Backup & Restore page.
                </Typography>
              </SectionCard>
            </Grid>
          </Grid>

          {/* SAVE SETTINGS */}
          <Box display="flex" justifyContent="flex-end" mt={3} mb={1}>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSaveSettings}
              disabled={!hasChanges}
              sx={{
                backgroundColor: "#2563eb",
                textTransform: "none",
                fontWeight: 600,
                fontSize: 13,
                px: 3,
                py: 1,
                borderRadius: 1.5,
                "&:hover": { backgroundColor: "#1e3a8a" },
              }}
            >
              Save Changes
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
