import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Grid,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from "@mui/material";

import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import DoneAllOutlinedIcon from "@mui/icons-material/DoneAllOutlined";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import CloseIcon from "@mui/icons-material/Close";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

import Swal from "sweetalert2";
import { generateClient } from "aws-amplify/api";
import { listContactMessages } from "../../../graphql/queries.js";
import { updateContactMessage } from "../../../graphql/mutations.js";

const client = generateClient({ authMode: "userPool" });

type ContactMessage = {
  id: string;
  name?: string | null;
  email?: string | null;
  message?: string | null;
  status?: string | null;
  createdAt?: string | null;
};

const PageContainer = ({ children }: { children: React.ReactNode }) => (
  <Box sx={{ minHeight: "100vh", bgcolor: "#f8fafc", pt: "28px", pb: "40px" }}>
    {children}
  </Box>
);

const SummaryCard = ({
  title,
  count,
  subtitle,
  icon,
  color,
  background,
}: {
  title: string;
  count: number;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  background: string;
}) => (
  <Paper
    elevation={0}
    sx={{
      p: "20px",
      borderRadius: "12px",
      border: "1px solid #e5e7eb",
      bgcolor: "#fff",
      boxShadow: "0 1px 3px rgba(15, 23, 42, 0.03)",
      height: "100%",
    }}
  >
    <Box display="flex" alignItems="center" justifyContent="space-between">
      <Box minWidth={0}>
        <Typography sx={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>
          {title}
        </Typography>
        <Typography sx={{ mt: 1, fontSize: 27, fontWeight: 750, color: "#1e293b", lineHeight: 1.2 }}>
          {count.toLocaleString("en-IN")}
        </Typography>
        <Typography sx={{ mt: 0.75, fontSize: 11, color: "#94a3b8" }}>
          {subtitle}
        </Typography>
      </Box>
      <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: background, color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {icon}
      </Box>
    </Box>
  </Paper>
);

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <Typography sx={{ color: "#64748b", fontSize: 11, fontWeight: 600, mb: 0.5 }}>
    {children}
  </Typography>
);

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const statusConfig = (status?: string | null) => {
  switch ((status || "new").toLowerCase()) {
    case "replied":
      return { label: "Replied", color: "#15803d", bg: "#f0fdf4", border: "#bbf7d0" };
    case "closed":
      return { label: "Closed", color: "#64748b", bg: "#f1f5f9", border: "#cbd5e1" };
    default:
      return { label: "New", color: "#b45309", bg: "#fffbeb", border: "#fde68a" };
  }
};

const StatusBadge = ({ status }: { status?: string | null }) => {
  const config = statusConfig(status);
  return (
    <Chip
      size="small"
      label={config.label}
      sx={{
        height: 25,
        borderRadius: 1.5,
        fontSize: 11,
        fontWeight: 650,
        color: config.color,
        bgcolor: config.bg,
        border: `1px solid ${config.border}`,
      }}
    />
  );
};

export default function AdminMessages() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [saving, setSaving] = useState(false);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError("");

      let nextToken: string | null = null;
      const allMessages: ContactMessage[] = [];

      do {
        const response: any = await client.graphql({
          query: listContactMessages,
          variables: { limit: 1000, nextToken },
          authMode: "userPool",
        });

        const result = response?.data?.listContactMessages;
        allMessages.push(...(result?.items?.filter(Boolean) ?? []));
        nextToken = result?.nextToken ?? null;
      } while (nextToken);

      allMessages.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
      setMessages(allMessages);
    } catch (err) {
      console.error("Failed to load contact messages:", err);
      setError("Unable to load contact messages. Please check the Admin read permissions and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const stats = useMemo(
    () => ({
      total: messages.length,
      new: messages.filter((message) => (message.status || "new").toLowerCase() === "new").length,
      replied: messages.filter((message) => (message.status || "").toLowerCase() === "replied").length,
      closed: messages.filter((message) => (message.status || "").toLowerCase() === "closed").length,
    }),
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const term = search.trim().toLowerCase();
    return messages.filter((message) => {
      const matchesSearch =
        !term ||
        message.name?.toLowerCase().includes(term) ||
        message.email?.toLowerCase().includes(term) ||
        message.message?.toLowerCase().includes(term);
      const normalizedStatus = (message.status || "new").toLowerCase();
      const matchesStatus = statusFilter === "ALL" || normalizedStatus === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [messages, search, statusFilter]);

  const updateStatus = async (status: "replied" | "closed") => {
    if (!selected) return;
    try {
      setSaving(true);
      const response: any = await client.graphql({
        query: updateContactMessage,
        authMode: "userPool",
        variables: { input: { id: selected.id, status } },
      });
      const updated = response?.data?.updateContactMessage;
      if (!updated) throw new Error("The message status update was not returned.");

      setMessages((current) =>
        current.map((message) =>
          message.id === selected.id ? { ...message, status } : message
        )
      );
      setSelected({ ...selected, status });
      await Swal.fire("Updated", `Message marked as ${status}.`, "success");
      setSelected(null);
    } catch (err) {
      console.error("Failed to update contact message:", err);
      Swal.fire("Error", "Unable to update the message status.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageContainer>
      <Container maxWidth={false} sx={{ px: { xs: 2, md: 4 } }}>
        {/* PAGE HEADER - aligned with Doctors page */}
        <Box display="flex" alignItems={{ xs: "flex-start", sm: "center" }} justifyContent="space-between" flexWrap="wrap" gap={2} mb={3}>
          <Box>
            <Typography sx={{ fontSize: 22, fontWeight: 750, color: "#1e293b" }}>
              Contact Messages
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: 13, color: "#64748b" }}>
              Review and manage messages submitted through the platform
            </Typography>
          </Box>
          <Chip
            icon={<EmailOutlinedIcon sx={{ fontSize: 17 }} />}
            label={`${stats.total} Total Messages`}
            sx={{ height: 32, borderRadius: 2, fontWeight: 650, fontSize: 12, color: "#1e3a8a", bgcolor: "#eff6ff", border: "1px solid #dbeafe" }}
          />
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
            <Button size="small" onClick={fetchMessages} sx={{ ml: 1, textTransform: "none" }}>
              Retry
            </Button>
          </Alert>
        )}

        {/* SUMMARY CARDS */}
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} sm={6} lg={3}>
            {loading ? <Paper sx={{ p: 2.5, border: "1px solid #e5e7eb", borderRadius: 1.5 }}><Skeleton height={72} /></Paper> : (
              <SummaryCard title="Total Messages" count={stats.total} subtitle="All submitted messages" icon={<EmailOutlinedIcon />} color="#2563eb" background="#eff6ff" />
            )}
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            {loading ? <Paper sx={{ p: 2.5, border: "1px solid #e5e7eb", borderRadius: 1.5 }}><Skeleton height={72} /></Paper> : (
              <SummaryCard title="New Messages" count={stats.new} subtitle="Awaiting review" icon={<EmailOutlinedIcon />} color="#b45309" background="#fffbeb" />
            )}
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            {loading ? <Paper sx={{ p: 2.5, border: "1px solid #e5e7eb", borderRadius: 1.5 }}><Skeleton height={72} /></Paper> : (
              <SummaryCard title="Replied" count={stats.replied} subtitle="Messages handled" icon={<MarkEmailReadOutlinedIcon />} color="#15803d" background="#f0fdf4" />
            )}
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            {loading ? <Paper sx={{ p: 2.5, border: "1px solid #e5e7eb", borderRadius: 1.5 }}><Skeleton height={72} /></Paper> : (
              <SummaryCard title="Closed" count={stats.closed} subtitle="Completed conversations" icon={<DoneAllOutlinedIcon />} color="#64748b" background="#f1f5f9" />
            )}
          </Grid>
        </Grid>

        {/* SEARCH & FILTER */}
        <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 1.5, border: "1px solid #e5e7eb", bgcolor: "#fff", boxShadow: "none" }}>
          <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
            <TextField
              size="small"
              fullWidth
              placeholder="Search name, email or message..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              sx={{
                flex: 1,
                minWidth: { xs: "100%", sm: 280 },
                "& .MuiOutlinedInput-root": { borderRadius: 2, fontSize: 13, bgcolor: "#fff" },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#94a3b8", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />
            <Box display="flex" alignItems="center" gap={1} sx={{ width: { xs: "100%", sm: "auto" } }}>
              <FilterListIcon sx={{ color: "#64748b", fontSize: 20 }} />
              <Select
                size="small"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                sx={{ minWidth: { xs: "100%", sm: 165 }, borderRadius: 2, fontSize: 13, bgcolor: "#fff" }}
              >
                <MenuItem value="ALL">All Messages</MenuItem>
                <MenuItem value="new">New</MenuItem>
                <MenuItem value="replied">Replied</MenuItem>
                <MenuItem value="closed">Closed</MenuItem>
              </Select>
            </Box>
          </Box>
        </Paper>

        {/* RESULTS HEADER */}
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#334155" }}>
            Contact Messages
          </Typography>
          <Typography sx={{ fontSize: 12, color: "#64748b" }}>
            {loading ? "Loading..." : `${filteredMessages.length} results`}
          </Typography>
        </Box>

        {/* MESSAGE CARDS */}
        {loading ? (
          <Grid container spacing={2}>
            {Array.from({ length: 6 }).map((_, index) => (
              <Grid item xs={12} sm={6} lg={4} key={index}>
                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 1.5, border: "1px solid #e5e7eb", bgcolor: "#fff" }}>
                  <Skeleton width="55%" height={24} />
                  <Skeleton width="75%" height={18} />
                  <Divider sx={{ my: 2 }} />
                  <Skeleton height={18} />
                  <Skeleton height={18} />
                  <Skeleton variant="rounded" height={34} sx={{ mt: 2 }} />
                </Paper>
              </Grid>
            ))}
          </Grid>
        ) : filteredMessages.length === 0 ? (
          <Paper elevation={0} sx={{ textAlign: "center", py: 8, px: 3, borderRadius: 3, border: "1px solid #e5e7eb", bgcolor: "#fff" }}>
            <EmailOutlinedIcon sx={{ fontSize: 44, color: "#94a3b8", mb: 1 }} />
            <Typography fontSize={16} fontWeight={700} color="#334155">
              No messages found
            </Typography>
            <Typography fontSize={13} color="#64748b" mt={1}>
              {search || statusFilter !== "ALL" ? "Try changing your search or status filter." : "No contact messages have been submitted yet."}
            </Typography>
            {(search || statusFilter !== "ALL") && (
              <Button size="small" onClick={() => { setSearch(""); setStatusFilter("ALL"); }} sx={{ mt: 2, textTransform: "none", color: "#2563eb" }}>
                Clear Filters
              </Button>
            )}
          </Paper>
        ) : (
          <Grid container spacing={2}>
            {filteredMessages.map((message) => (
              <Grid item xs={12} sm={6} lg={4} key={message.id}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: 1.5,
                    border: "1px solid #e5e7eb",
                    bgcolor: "#fff",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    transition: "border-color 180ms ease, box-shadow 180ms ease",
                    "&:hover": { borderColor: "#bfdbfe", boxShadow: "0 6px 20px rgba(15, 23, 42, 0.06)" },
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
                    <Box minWidth={0}>
                      <Typography fontSize={14} fontWeight={700} color="#1e293b" noWrap title={message.name || ""}>
                        {message.name || "Unknown sender"}
                      </Typography>
                      <Typography fontSize={11.5} color="#64748b" sx={{ overflowWrap: "anywhere", mt: 0.35 }}>
                        {message.email || "No email provided"}
                      </Typography>
                    </Box>
                    <StatusBadge status={message.status} />
                  </Box>

                  <Divider sx={{ my: 1.75, borderColor: "#edf0f4" }} />

                  <Box flex={1}>
                    <SectionLabel>Message</SectionLabel>
                    <Typography
                      fontSize={12.5}
                      color="#475569"
                      sx={{
                        lineHeight: 1.6,
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        overflowWrap: "anywhere",
                        minHeight: 60,
                      }}
                    >
                      {message.message || "No message content"}
                    </Typography>
                  </Box>

                  <Box display="flex" alignItems="center" justifyContent="space-between" gap={1} mt={2}>
                    <Box display="flex" alignItems="center" gap={0.75} minWidth={0}>
                      <CalendarTodayOutlinedIcon sx={{ fontSize: 14, color: "#94a3b8" }} />
                      <Typography fontSize={10.5} color="#64748b" noWrap>
                        {formatDate(message.createdAt)}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<VisibilityOutlinedIcon />}
                      onClick={() => setSelected(message)}
                      sx={{ borderRadius: 2, textTransform: "none", fontSize: 12, fontWeight: 650, borderColor: "#bfdbfe", color: "#1e3a8a", px: 1.5, flexShrink: 0, "&:hover": { borderColor: "#2563eb", bgcolor: "#eff6ff" } }}
                    >
                      View Details
                    </Button>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* MESSAGE DETAILS */}
      <Dialog
        open={Boolean(selected)}
        onClose={() => !saving && setSelected(null)}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 2.5, overflow: "hidden" } }}
      >
        {selected && (
          <>
            <DialogTitle sx={{ px: 2.5, py: 1.75, bgcolor: "#fff", borderBottom: "1px solid #e2e8f0" }}>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography fontSize={16} fontWeight={750} color="#0f172a">
                    Message Details
                  </Typography>
                  <Typography fontSize={11.5} color="#64748b">
                    Review the submitted contact message
                  </Typography>
                </Box>
                <IconButton size="small" onClick={() => setSelected(null)} disabled={saving} sx={{ bgcolor: "#f1f5f9", color: "#64748b" }}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            </DialogTitle>
            <DialogContent sx={{ p: 2.5, bgcolor: "#f8fafc", "&:first-of-type": { pt: 2.5 } }}>
              <Paper elevation={0} sx={{ p: 2, border: "1px solid #e2e8f0", borderRadius: 2, bgcolor: "#fff" }}>
                <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                  <PersonOutlineIcon sx={{ color: "#2563eb", fontSize: 19 }} />
                  <Typography fontSize={13} fontWeight={750} color="#1e293b">
                    Sender Information
                  </Typography>
                </Box>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <SectionLabel>Name</SectionLabel>
                    <Typography fontSize={12.5} fontWeight={600} color="#334155">{selected.name || "—"}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <SectionLabel>Email Address</SectionLabel>
                    <Typography fontSize={12.5} fontWeight={600} color="#334155" sx={{ overflowWrap: "anywhere" }}>{selected.email || "—"}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <SectionLabel>Submitted</SectionLabel>
                    <Typography fontSize={12.5} fontWeight={600} color="#334155">{formatDate(selected.createdAt)}</Typography>
                  </Grid>
                </Grid>
                <Divider sx={{ my: 2, borderColor: "#edf0f4" }} />
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                  <Typography fontSize={13} fontWeight={750} color="#1e293b">Message</Typography>
                  <StatusBadge status={selected.status} />
                </Box>
                <Typography fontSize={13} color="#475569" sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.7 }}>
                  {selected.message || "No message content"}
                </Typography>
              </Paper>
            </DialogContent>
            <DialogActions sx={{ px: 2.5, py: 1.75, borderTop: "1px solid #e2e8f0", bgcolor: "#fff", gap: 1 }}>
              <Button onClick={() => setSelected(null)} disabled={saving} sx={{ textTransform: "none", color: "#64748b" }}>
                Close
              </Button>
              {(selected.status || "new").toLowerCase() === "new" && (
                <Button variant="contained" disabled={saving} onClick={() => updateStatus("replied")} startIcon={<MarkEmailReadOutlinedIcon />} sx={{ textTransform: "none", borderRadius: 1.5, bgcolor: "#15803d", boxShadow: "none", "&:hover": { bgcolor: "#166534", boxShadow: "none" } }}>
                  {saving ? "Saving..." : "Mark Replied"}
                </Button>
              )}
              {(selected.status || "").toLowerCase() !== "closed" && (
                <Button color="error" variant="outlined" disabled={saving} onClick={() => updateStatus("closed")} sx={{ textTransform: "none", borderRadius: 1.5 }}>
                  Close Message
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </PageContainer>
  );
}
