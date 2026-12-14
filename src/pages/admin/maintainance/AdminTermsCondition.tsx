import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import { generateClient } from "aws-amplify/api";

import {
  createTermsCondition,
  updateTermsCondition,
  deleteTermsCondition,
} from "../../../graphql/mutations.js";
import { termsByTargetRole } from "../../../graphql/queries.js";

type TargetRole = "CLINIC" | "DOCTOR";

type TermsRow = {
  id: string;
  target_role: TargetRole;
  title: string;
  content: string;
  version: string;
  status: string;
  created_at?: string | null;
};

type TermsForm = {
  title: string;
  content: string;
  version: string;
};

const initialForm: TermsForm = {
  title: "",
  content: "",
  version: "v1.0",
};

const panelSx = {
  border: "1px solid #e5e7eb",
  borderRadius: 3,
  bgcolor: "#fff",
  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.03)",
};

/* Match the outlined dropdown and textbox controls used in AdminBannerManager. */
const controlFieldSx = {
  "& .MuiInputLabel-root": {
    color: "#64748b",
    fontSize: 13,
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#2563eb",
  },
  "& .MuiOutlinedInput-root": {
    borderRadius: 2,
    bgcolor: "#fff",
    color: "#334155",
    fontSize: 13,
    "& fieldset": {
      borderColor: "#cbd5e1",
    },
    "&:hover fieldset": {
      borderColor: "#94a3b8",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#2563eb",
      borderWidth: 1,
    },
    "&.Mui-disabled": {
      bgcolor: "#f8fafc",
    },
  },
  "& .MuiFormHelperText-root": {
    mx: 0,
    fontSize: 11,
    color: "#94a3b8",
  },
};

const client = generateClient({ authMode: "userPool" });

function RoleTermsPanel({
  role,
}: {
  role: TargetRole;
}) {
  const [items, setItems] = useState<TermsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [msg, setMsg] = useState("");
  const [msgSeverity, setMsgSeverity] = useState<"success" | "error">("success");
  const [form, setForm] = useState<TermsForm>(initialForm);

  const roleLabel = role === "DOCTOR" ? "Doctor" : "Clinic";

  const fetchTerms = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    else setRefreshing(true);

    try {
      const response: any = await client.graphql({
        query: termsByTargetRole,
        variables: { target_role: role, limit: 100 },
        authMode: "userPool",
      });

      const rows: TermsRow[] = response?.data?.termsByTargetRole?.items ?? [];
      const validRows = rows.filter((item) => Boolean(item?.id));

      validRows.sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateB - dateA;
      });

      setItems(validRows);
    } catch (error) {
      console.error(`${roleLabel} terms fetch error:`, error);
      setMsgSeverity("error");
      setMsg(`Failed to load ${roleLabel.toLowerCase()} terms. Check Admin read permissions.`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [role, roleLabel]);

  useEffect(() => {
    void fetchTerms();
  }, [fetchTerms]);

  const handleSave = async () => {
    if (!form.title.trim() || !form.content.trim() || !form.version.trim()) {
      setMsgSeverity("error");
      setMsg("Title, version and content are required.");
      return;
    }

    setSaving(true);
    try {
      // Deactivate any currently active terms for this role only.
      const response: any = await client.graphql({
        query: termsByTargetRole,
        variables: { target_role: role, limit: 100 },
        authMode: "userPool",
      });

      const existing: TermsRow[] =
        response?.data?.termsByTargetRole?.items ?? [];

      for (const term of existing) {
        if (term.status === "ACTIVE") {
          await client.graphql({
            query: updateTermsCondition,
            variables: { input: { id: term.id, status: "INACTIVE" } },
            authMode: "userPool",
          });
        }
      }

      await client.graphql({
        query: createTermsCondition,
        variables: {
          input: {
            target_role: role,
            title: form.title.trim(),
            content: form.content.trim(),
            version: form.version.trim(),
            status: "ACTIVE",
            created_at: new Date().toISOString(),
          },
        },
        authMode: "userPool",
      });

      setForm(initialForm);
      setMsgSeverity("success");
      setMsg(`${roleLabel} terms saved and activated successfully.`);
      await fetchTerms(false);
    } catch (error) {
      console.error(`${roleLabel} terms save error:`, error);
      setMsgSeverity("error");
      setMsg(`Failed to save ${roleLabel.toLowerCase()} terms. Please check permissions and try again.`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, version: string) => {
    if (!window.confirm(`Delete ${roleLabel.toLowerCase()} terms version ${version}? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(id);
    try {
      await client.graphql({
        query: deleteTermsCondition,
        variables: { input: { id } },
        authMode: "userPool",
      });

      setItems((current) => current.filter((item) => item.id !== id));
      setMsgSeverity("success");
      setMsg(`${roleLabel} terms version deleted successfully.`);
    } catch (error) {
      console.error(`${roleLabel} terms delete error:`, error);
      setMsgSeverity("error");
      setMsg(`Failed to delete ${roleLabel.toLowerCase()} terms version.`);
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = items.filter((item) => item.status === "ACTIVE").length;

  return (
    <Paper
      elevation={0}
      sx={{
        ...panelSx,
        p: { xs: 2, sm: 2.5 },
        width: "100%",
        height: "100%",
        minWidth: 0,
        boxSizing: "border-box",
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography sx={{ fontSize: 17, fontWeight: 750, color: "#1e293b" }}>
            {roleLabel} Terms & Conditions
          </Typography>
          <Typography sx={{ mt: 0.35, fontSize: 12, color: "#64748b" }}>
            Create and manage terms for {roleLabel.toLowerCase()} accounts
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={refreshing ? <CircularProgress size={15} /> : <RefreshIcon />}
          onClick={() => void fetchTerms(false)}
          disabled={loading || refreshing}
          sx={{
            textTransform: "none",
            borderColor: "#cbd5e1",
            color: "#475569",
            borderRadius: 2,
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          Refresh
        </Button>
      </Stack>

      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <Chip
          size="small"
          label={`${items.length} version${items.length === 1 ? "" : "s"}`}
          sx={{ bgcolor: "#f1f5f9", color: "#475569", fontWeight: 600 }}
        />
        <Chip
          size="small"
          label={`${activeCount} active`}
          color={activeCount > 0 ? "success" : "default"}
          sx={{ fontWeight: 600 }}
        />
      </Stack>

      <Divider sx={{ mb: 2, borderColor: "#eef2f7" }} />

      <Box
        component="form"
        onSubmit={(event) => {
          event.preventDefault();
          void handleSave();
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.75 }}>
          <GavelOutlinedIcon sx={{ color: "#2563eb" }} />
          <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#1e293b" }}>
            Create / Activate Terms
          </Typography>
        </Stack>

        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={6}>
            <TextField
              select
              fullWidth
              size="small"
              label="Target Role"
              sx={controlFieldSx}
              value={role}
              onChange={(event) => {
                // Each split panel is dedicated to its own role.
                // Keep the selector styled like Banner Settings without
                // allowing a panel to change its assigned role.
                if (event.target.value === role) return;
              }}
            >
              <MenuItem value={role}>{roleLabel}</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              variant="outlined"
              label="Version"
              sx={controlFieldSx}
              placeholder="e.g. v1.0"
              value={form.version}
              onChange={(event) =>
                setForm((current) => ({ ...current, version: event.target.value }))
              }
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              size="small"
              variant="outlined"
              label="Title"
              sx={controlFieldSx}
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              variant="outlined"
              multiline
              minRows={5}
              maxRows={12}
              label="Terms Content"
              sx={controlFieldSx}
              placeholder={`Enter the ${roleLabel.toLowerCase()} terms and conditions...`}
              value={form.content}
              onChange={(event) =>
                setForm((current) => ({ ...current, content: event.target.value }))
              }
            />
          </Grid>
          <Grid item xs={12}>
            <Alert severity="info" sx={{ borderRadius: 2, fontSize: 12 }}>
              Saving will deactivate the currently active {roleLabel.toLowerCase()} terms
              and activate this new version.
            </Alert>
          </Grid>
          <Grid item xs={12}>
            <Button
              fullWidth
              type="submit"
              variant="contained"
              startIcon={
                saving ? (
                  <CircularProgress size={17} color="inherit" />
                ) : (
                  <AddOutlinedIcon />
                )
              }
              disabled={saving || loading}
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
              {saving ? "Saving..." : `Save ${roleLabel} Terms`}
            </Button>
          </Grid>
        </Grid>
      </Box>

      <Divider sx={{ my: 2.5, borderColor: "#eef2f7" }} />

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{ mb: 1.5 }}
      >
        <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#1e293b" }}>
          Existing {roleLabel} Terms
        </Typography>
        <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>
          {items.length} saved
        </Typography>
      </Stack>

      {loading ? (
        <Stack spacing={1.5} sx={{ py: 1 }}>
          {[1, 2].map((item) => (
            <Paper
              key={item}
              elevation={0}
              sx={{
                p: 2,
                border: "1px solid #e5e7eb",
                borderRadius: 2,
                bgcolor: "#f8fafc",
              }}
            >
              <CircularProgress size={18} />
            </Paper>
          ))}
        </Stack>
      ) : items.length === 0 ? (
        <Box sx={{ py: 5, textAlign: "center" }}>
          <GavelOutlinedIcon sx={{ fontSize: 38, color: "#cbd5e1", mb: 1 }} />
          <Typography sx={{ fontWeight: 700, color: "#334155" }}>
            No {roleLabel.toLowerCase()} terms added yet
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 12, color: "#94a3b8" }}>
            Create the first version using the form above.
          </Typography>
        </Box>
      ) : (
        <Stack spacing={1.5}>
          {items.map((term) => (
            <Paper
              key={term.id}
              elevation={0}
              sx={{
                p: 1.75,
                borderRadius: 2.5,
                border: "1px solid #e5e7eb",
                bgcolor: "#fff",
              }}
            >
              <Stack
                direction="row"
                alignItems="flex-start"
                justifyContent="space-between"
                spacing={1}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#1e293b",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {term.title}
                  </Typography>
                  <Typography sx={{ mt: 0.35, fontSize: 11, color: "#64748b" }}>
                    {term.version}
                    {term.created_at
                      ? ` · ${new Date(term.created_at).toLocaleDateString()}`
                      : ""}
                  </Typography>
                </Box>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Chip
                    size="small"
                    label={term.status || "UNKNOWN"}
                    color={term.status === "ACTIVE" ? "success" : "default"}
                    sx={{ fontWeight: 600 }}
                  />
                  <IconButton
                    size="small"
                    color="error"
                    aria-label={`Delete ${term.version}`}
                    disabled={deletingId === term.id}
                    onClick={() => void handleDelete(term.id, term.version)}
                  >
                    {deletingId === term.id ? (
                      <CircularProgress size={17} />
                    ) : (
                      <DeleteOutlineIcon fontSize="small" />
                    )}
                  </IconButton>
                </Stack>
              </Stack>
              <Divider sx={{ my: 1.25, borderColor: "#eef2f7" }} />
              <Typography
                sx={{
                  fontSize: 12,
                  lineHeight: 1.65,
                  color: "#475569",
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  maxHeight: 180,
                  overflowY: "auto",
                }}
              >
                {term.content}
              </Typography>
            </Paper>
          ))}
        </Stack>
      )}

      <Snackbar
        open={Boolean(msg)}
        autoHideDuration={3500}
        onClose={() => setMsg("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={msgSeverity}
          onClose={() => setMsg("")}
          sx={{ width: "100%", borderRadius: 2 }}
        >
          {msg}
        </Alert>
      </Snackbar>
    </Paper>
  );
}

export default function AdminTermsCondition() {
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
            Terms & Conditions
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 13, color: "#64748b" }}>
            Manage separate terms and conditions for doctors and clinics
          </Typography>
        </Box>

        <Grid container spacing={2.5} alignItems="stretch">
          <Grid item xs={12} lg={6} sx={{ display: "flex", minWidth: 0 }}>
            <RoleTermsPanel role="DOCTOR" />
          </Grid>
          <Grid item xs={12} lg={6} sx={{ display: "flex", minWidth: 0 }}>
            <RoleTermsPanel role="CLINIC" />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
