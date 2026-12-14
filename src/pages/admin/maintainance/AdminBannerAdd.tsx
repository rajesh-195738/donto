import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import { getUrl, list, remove, uploadData } from "@aws-amplify/storage";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import Banner from "../../home/webpage/Banner";

type Orientation = "horizontal" | "vertical";
type OverlayPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "center";

type BannerMetaItem = {
  key: string;
  order?: number;
  title?: string;
  subtitle?: string;
  link?: string;
  button?: { label: string; url: string };
  overlayPosition?: OverlayPosition;
};

type MetaFile = {
  defaultDurationMs?: number;
  banners?: BannerMetaItem[];
};

type BannerEntry = {
  key: string;
  url: string;
  meta: BannerMetaItem;
};

type NewBannerState = {
  file?: File;
  title: string;
  subtitle: string;
  overlayPosition: OverlayPosition;
  link: string;
};

const overlayOptions: OverlayPosition[] = [
  "center",
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
];

const emptyNewBanner: NewBannerState = {
  title: "",
  subtitle: "",
  overlayPosition: "center",
  link: "",
};

const panelSx = {
  border: "1px solid #e5e7eb",
  borderRadius: 3,
  bgcolor: "#fff",
  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.03)",
};

/* Consistent form-control styling across the admin portal */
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

const BannerRolePanel: React.FC<{ role: "doctor" | "clinic" }> = ({ role }) => {
  const [orientation, setOrientation] = useState<Orientation>("horizontal");
  const [defaultDurationMs, setDefaultDurationMs] = useState(4000);
  const [entries, setEntries] = useState<BannerEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [newBanner, setNewBanner] = useState<NewBannerState>(emptyNewBanner);

  const folderPath = useMemo(
    () => `banners/${role}/${orientation}/`,
    [role, orientation]
  );

  const loadFromS3 = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const result = await list({ path: folderPath });
      const items = result.items ?? [];

      const metaObject = items.find(
        (item: any) => item.path === `${folderPath}meta.json`
      );

      let meta: MetaFile = { banners: [] };

      if (metaObject?.path) {
        const { url } = await getUrl({ path: metaObject.path });
        const response = await fetch(url.toString());

        if (!response.ok) {
          throw new Error(`Unable to read meta.json (${response.status})`);
        }

        meta = (await response.json()) as MetaFile;
      }

      setDefaultDurationMs(meta.defaultDurationMs ?? 4000);

      const imageItems = items.filter(
        (item: any) =>
          item.path &&
          !item.path.endsWith("/") &&
          !item.path.endsWith("meta.json")
      );

      const resolvedEntries = await Promise.all(
        imageItems.map(async (item: any) => {
          const { url } = await getUrl({ path: item.path });
          const key = item.path.replace(folderPath, "");
          const savedMeta =
            meta.banners?.find((banner) => banner.key === key) ?? { key };

          return {
            key,
            url: url.toString(),
            meta: { ...savedMeta, key },
          } as BannerEntry;
        })
      );

      resolvedEntries.sort(
        (a, b) => (a.meta.order ?? 9999) - (b.meta.order ?? 9999)
      );

      setEntries(resolvedEntries);
    } catch (err) {
      console.error("Admin banner load error:", err);
      setError(
        "Unable to load banners from storage. Check the S3 access permissions and try again."
      );
    } finally {
      setLoading(false);
    }
  }, [folderPath]);

  useEffect(() => {
    void loadFromS3();
  }, [loadFromS3]);

  const updateMeta = (index: number, patch: Partial<BannerMetaItem>) => {
    setEntries((current) =>
      current.map((entry, entryIndex) =>
        entryIndex === index
          ? {
              ...entry,
              meta: {
                ...entry.meta,
                ...patch,
                key: entry.key,
              },
            }
          : entry
      )
    );
  };

  const onDragEnd = (result: any) => {
    if (!result.destination) return;

    setEntries((current) => {
      const reordered = Array.from(current);
      const [moved] = reordered.splice(result.source.index, 1);
      if (!moved) return current;

      reordered.splice(result.destination.index, 0, moved);

      return reordered.map((entry, index) => ({
        ...entry,
        meta: {
          ...entry.meta,
          key: entry.key,
          order: index + 1,
        },
      }));
    });
  };

  const deleteBanner = async (entry: BannerEntry) => {
    const confirmed = window.confirm(`Delete banner "${entry.key}"?`);
    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await remove({ path: `${folderPath}${entry.key}` });
      setEntries((current) => current.filter((item) => item.key !== entry.key));
      setSuccess(`"${entry.key}" was deleted. Save settings to update meta.json.`);
    } catch (err) {
      console.error("Banner delete error:", err);
      setError(`Unable to delete "${entry.key}". Please try again.`);
    }
  };

  const saveMetaJson = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const meta: MetaFile = {
        defaultDurationMs,
        banners: entries.map((entry, index) => ({
          ...entry.meta,
          key: entry.key,
          order: index + 1,
        })),
      };

      await uploadData({
        path: `${folderPath}meta.json`,
        data: JSON.stringify(meta, null, 2),
        options: { contentType: "application/json" },
      }).result;

      setSuccess("Banner settings saved successfully.");
    } catch (err) {
      console.error("Banner metadata save error:", err);
      setError("Unable to save meta.json. Please check your S3 write permissions.");
    } finally {
      setSaving(false);
    }
  };

  const addNewBanner = async () => {
    const file = newBanner.file;
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const safeName = file.name.replace(/[^\w.-]/g, "_");
      const filename = `${Date.now()}_${safeName}`;

      await uploadData({
        path: `${folderPath}${filename}`,
        data: file,
        options: { contentType: file.type },
      }).result;

      setNewBanner(emptyNewBanner);
      setSuccess("Banner image uploaded. Save settings to publish its metadata.");
      await loadFromS3();

      // Apply the entered metadata to the newly uploaded image in the editor.
      setEntries((current) => {
        const uploaded = current.find((entry) => entry.key === filename);
        if (!uploaded) return current;

        return current.map((entry) =>
          entry.key === filename
            ? {
                ...entry,
                meta: {
                  ...entry.meta,
                  title: newBanner.title.trim() || undefined,
                  subtitle: newBanner.subtitle.trim() || undefined,
                  link: newBanner.link.trim() || undefined,
                  overlayPosition: newBanner.overlayPosition,
                  order: current.length,
                },
              }
            : entry
        );
      });
    } catch (err) {
      console.error("Banner upload error:", err);
      setError("Unable to upload the banner image. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        ...panelSx,
        p: { xs: 2, sm: 2.5 },
        height: "100%",
        minWidth: 0,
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
            {role === "doctor" ? "Doctor Banners" : "Clinic Banners"}
          </Typography>
          <Typography sx={{ mt: 0.35, fontSize: 12, color: "#64748b" }}>
            Manage {role} promotional banners
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<RefreshIcon />}
          onClick={() => void loadFromS3()}
          disabled={loading}
          sx={{
            textTransform: "none",
            borderColor: "#cbd5e1",
            color: "#475569",
            borderRadius: 2,
            fontWeight: 700,
            fontSize: 12,
            minHeight: 36,
            px: 1.75,
            flexShrink: 0,
            "&:hover": {
              borderColor: "#2563eb",
              bgcolor: "#eff6ff",
            },
          }}
        >
          Refresh
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>{success}</Alert>}

      <Paper elevation={0} sx={{ ...panelSx, p: { xs: 2, sm: 2.5 }, mb: 3 }}>
        <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#1e293b", mb: 2 }}>
          Banner Settings
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              select
              label="Orientation"
              fullWidth
              size="small"
              sx={controlFieldSx}
              value={orientation}
              onChange={(event) =>
                setOrientation(event.target.value as Orientation)
              }
            >
              <MenuItem value="horizontal">Horizontal</MenuItem>
              <MenuItem value="vertical">Vertical</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              type="number"
              label="Default Duration (ms)"
              fullWidth
              size="small"
              sx={controlFieldSx}
              value={defaultDurationMs}
              inputProps={{ min: 1000, step: 500 }}
              onChange={(event) =>
                setDefaultDurationMs(Math.max(1000, Number(event.target.value) || 1000))
              }
            />
          </Grid>
        </Grid>
        <Typography sx={{ mt: 1.25, fontSize: 12, color: "#94a3b8" }}>
          Storage location: {folderPath}
        </Typography>
      </Paper>

      <Paper elevation={0} sx={{ ...panelSx, p: { xs: 2, sm: 2.5 }, mb: 3 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "flex-start", sm: "center" }}
          justifyContent="space-between"
          spacing={1}
          sx={{ mb: 1.5 }}
        >
          <Box>
            <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>
              Live Preview
            </Typography>
            <Typography sx={{ mt: 0.35, fontSize: 12, color: "#64748b" }}>
              Preview for the selected role and orientation
            </Typography>
          </Box>
          <Chip
            size="small"
            label={`${role} · ${orientation}`}
            sx={{ bgcolor: "#eff6ff", color: "#1d4ed8", fontWeight: 700, borderRadius: 2, fontSize: 11 }}
          />
        </Stack>
        <Box
          sx={{
            overflow: "hidden",
            borderRadius: 2,
            border: "1px solid #e5e7eb",
            bgcolor: "#f8fafc",
            minHeight: orientation === "horizontal" ? 150 : 220,
          }}
        >
          <Banner role={role} orientation={orientation} />
        </Box>
      </Paper>

      <Paper elevation={0} sx={{ ...panelSx, p: { xs: 2, sm: 2.5 }, mb: 3 }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
          <AddPhotoAlternateOutlinedIcon sx={{ color: "#2563eb" }} />
          <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>
            Add New Banner
          </Typography>
        </Stack>

        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <Button
              component="label"
              variant="outlined"
              fullWidth
              startIcon={<ImageOutlinedIcon />}
              sx={{
                minHeight: 132,
                borderRadius: 2,
                borderStyle: "dashed",
                borderColor: "#cbd5e1",
                color: "#475569",
                textTransform: "none",
                flexDirection: "column",
                gap: 1,
                "& .MuiButton-startIcon": { m: 0 },
              }}
            >
              {newBanner.file ? "Change selected image" : "Select banner image"}
              <input
                hidden
                type="file"
                accept="image/*"
                onChange={(event) =>
                  setNewBanner((current) => ({
                    ...current,
                    file: event.target.files?.[0],
                  }))
                }
              />
            </Button>
            {newBanner.file && (
              <Typography
                sx={{
                  mt: 1,
                  fontSize: 12,
                  color: "#64748b",
                  overflowWrap: "anywhere",
                }}
              >
                Selected: {newBanner.file.name}
              </Typography>
            )}
          </Grid>

          <Grid item xs={12} md={8}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Title"
                  fullWidth
                  size="small"
                  sx={controlFieldSx}
                  value={newBanner.title}
                  onChange={(event) =>
                    setNewBanner((current) => ({ ...current, title: event.target.value }))
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Subtitle"
                  fullWidth
                  size="small"
                  sx={controlFieldSx}
                  value={newBanner.subtitle}
                  onChange={(event) =>
                    setNewBanner((current) => ({ ...current, subtitle: event.target.value }))
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  label="Overlay Position"
                  fullWidth
                  size="small"
                  sx={controlFieldSx}
                  value={newBanner.overlayPosition}
                  onChange={(event) =>
                    setNewBanner((current) => ({
                      ...current,
                      overlayPosition: event.target.value as OverlayPosition,
                    }))
                  }
                >
                  {overlayOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Link"
                  fullWidth
                  size="small"
                  sx={controlFieldSx}
                  value={newBanner.link}
                  onChange={(event) =>
                    setNewBanner((current) => ({ ...current, link: event.target.value }))
                  }
                />
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />
        <Button
          variant="contained"
          startIcon={uploading ? <CircularProgress size={17} color="inherit" /> : <AddPhotoAlternateOutlinedIcon />}
          disabled={!newBanner.file || uploading || loading}
          onClick={() => void addNewBanner()}
          sx={{
            px: 2.5,
            py: 1,
            minHeight: 40,
            borderRadius: 2,
            bgcolor: "#2563eb",
            textTransform: "none",
            fontWeight: 700,
            boxShadow: "none",
            "&:hover": { bgcolor: "#1d4ed8", boxShadow: "none" },
          }}
        >
          {uploading ? "Uploading..." : "Upload Banner"}
        </Button>
      </Paper>

      <Box sx={{ mb: 2 }}>
        <Typography sx={{ fontSize: 16, fontWeight: 700, color: "#1e293b" }}>
          Uploaded Banners
        </Typography>
        <Typography sx={{ mt: 0.35, fontSize: 12, color: "#64748b" }}>
          Drag banners to change their display order. Edit the text and save your settings.
        </Typography>
      </Box>

      {loading ? (
        <Stack spacing={2}>
          {[1, 2].map((item) => (
            <Skeleton key={item} variant="rounded" height={190} />
          ))}
        </Stack>
      ) : entries.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            ...panelSx,
            py: 6,
            px: 3,
            textAlign: "center",
          }}
        >
          <ImageOutlinedIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
          <Typography sx={{ fontWeight: 700, color: "#334155" }}>
            No banners found
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 13, color: "#94a3b8" }}>
            Upload a banner for the selected role and orientation.
          </Typography>
        </Paper>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="admin-banners">
            {(provided) => (
              <Stack
                spacing={2}
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                {entries.map((entry, index) => (
                  <Draggable
                    key={entry.key}
                    draggableId={entry.key}
                    index={index}
                  >
                    {(draggableProvided, snapshot) => (
                      <Card
                        ref={draggableProvided.innerRef}
                        {...draggableProvided.draggableProps}
                        elevation={0}
                        sx={{
                          ...panelSx,
                          overflow: "hidden",
                          borderColor: snapshot.isDragging ? "#93c5fd" : "#e5e7eb",
                        }}
                      >
                        <CardContent sx={{ p: { xs: 2, sm: 2.5 }, "&:last-child": { pb: { xs: 2, sm: 2.5 } } }}>
                          <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={4} md={3}>
                              <Box
                                sx={{
                                  position: "relative",
                                  height: { xs: 170, sm: 145 },
                                  borderRadius: 2,
                                  overflow: "hidden",
                                  bgcolor: "#f1f5f9",
                                  border: "1px solid #e2e8f0",
                                }}
                              >
                                <Box
                                  component="img"
                                  src={entry.url}
                                  alt={entry.meta.title || entry.key}
                                  sx={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    display: "block",
                                  }}
                                />
                                <Chip
                                  size="small"
                                  label={`#${index + 1}`}
                                  sx={{
                                    position: "absolute",
                                    top: 8,
                                    left: 8,
                                    bgcolor: "rgba(15,23,42,0.78)",
                                    color: "#fff",
                                    fontWeight: 700,
                                  }}
                                />
                              </Box>
                            </Grid>

                            <Grid item xs={12} sm={8} md={9}>
                              <Stack
                                direction="row"
                                alignItems="center"
                                justifyContent="space-between"
                                spacing={1}
                                sx={{ mb: 1.5 }}
                              >
                                <Box sx={{ minWidth: 0 }}>
                                  <Typography
                                    sx={{
                                      fontSize: 13,
                                      fontWeight: 700,
                                      color: "#334155",
                                      overflowWrap: "anywhere",
                                    }}
                                  >
                                    {entry.key}
                                  </Typography>
                                  <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>
                                    Banner {index + 1}
                                  </Typography>
                                </Box>
                                <Stack direction="row" alignItems="center" spacing={0.5}>
                                  <IconButton
                                    size="small"
                                    aria-label="Drag to reorder banner"
                                    {...draggableProvided.dragHandleProps}
                                    sx={{ color: "#64748b" }}
                                  >
                                    <DragIndicatorIcon />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    color="error"
                                    aria-label={`Delete ${entry.key}`}
                                    onClick={() => void deleteBanner(entry)}
                                  >
                                    <DeleteOutlineIcon />
                                  </IconButton>
                                </Stack>
                              </Stack>

                              <Grid container spacing={1.5}>
                                <Grid item xs={12} sm={6}>
                                  <TextField
                                    label="Title"
                                    fullWidth
                                    size="small"
                  sx={controlFieldSx}
                                    value={entry.meta.title || ""}
                                    onChange={(event) =>
                                      updateMeta(index, { title: event.target.value })
                                    }
                                  />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <TextField
                                    label="Subtitle"
                                    fullWidth
                                    size="small"
                  sx={controlFieldSx}
                                    value={entry.meta.subtitle || ""}
                                    onChange={(event) =>
                                      updateMeta(index, { subtitle: event.target.value })
                                    }
                                  />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <TextField
                                    select
                                    label="Overlay Position"
                                    fullWidth
                                    size="small"
                  sx={controlFieldSx}
                                    value={entry.meta.overlayPosition || "center"}
                                    onChange={(event) =>
                                      updateMeta(index, {
                                        overlayPosition: event.target.value as OverlayPosition,
                                      })
                                    }
                                  >
                                    {overlayOptions.map((option) => (
                                      <MenuItem key={option} value={option}>
                                        {option}
                                      </MenuItem>
                                    ))}
                                  </TextField>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <TextField
                                    label="Link"
                                    fullWidth
                                    size="small"
                  sx={controlFieldSx}
                                    value={entry.meta.link || ""}
                                    onChange={(event) =>
                                      updateMeta(index, { link: event.target.value })
                                    }
                                  />
                                </Grid>
                              </Grid>
                            </Grid>
                          </Grid>
                        </CardContent>
                      </Card>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </Stack>
            )}
          </Droppable>
        </DragDropContext>
      )}

      <Divider sx={{ my: 3, borderColor: "#e5e7eb" }} />
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={1.5}
      >
        <Typography sx={{ fontSize: 12, color: "#64748b" }}>
          {entries.length} banner{entries.length === 1 ? "" : "s"} · Changes are saved to this role and orientation only
        </Typography>
        <Button
          variant="contained"
          size="large"
          startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveOutlinedIcon />}
          onClick={() => void saveMetaJson()}
          disabled={saving || loading}
          sx={{
            px: 3,
            py: 1.1,
            borderRadius: 2,
            bgcolor: "#2563eb",
            textTransform: "none",
            fontWeight: 700,
            boxShadow: "none",
            "&:hover": { bgcolor: "#1d4ed8", boxShadow: "none" },
          }}
        >
          {saving ? "Saving..." : "Save Banner Settings"}
        </Button>
      </Stack>
    </Paper>
  );
};

const AdminBannerManager: React.FC = () => (
  <Box sx={{ minHeight: "100vh", bgcolor: "#f8fafc", pt: "28px", pb: "40px" }}>
    <Container maxWidth={false} sx={{ px: { xs: 2, md: 4 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography sx={{ fontSize: 22, fontWeight: 750, color: "#1e293b", letterSpacing: "-0.3px" }}>
          Banner Ads
        </Typography>
        <Typography sx={{ mt: 0.5, fontSize: 13, color: "#64748b" }}>
          Manage promotional banners for doctors and clinics
        </Typography>
      </Box>

      <Grid container spacing={2.5} alignItems="stretch">
        <Grid item xs={12} lg={6} sx={{ display: "flex", minWidth: 0 }}>
          <BannerRolePanel role="doctor" />
        </Grid>
        <Grid item xs={12} lg={6} sx={{ display: "flex", minWidth: 0 }}>
          <BannerRolePanel role="clinic" />
        </Grid>
      </Grid>
    </Container>
  </Box>
);

export default AdminBannerManager;