import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Alert, Box, Button, Chip, CircularProgress, Container, Dialog, DialogContent,
  DialogTitle, Divider, Grid, IconButton, InputAdornment, Paper, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TablePagination,
  TableRow, TextField, Typography,
} from "@mui/material";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import CloseIcon from "@mui/icons-material/Close";
import RefreshIcon from "@mui/icons-material/Refresh";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { generateClient } from "aws-amplify/api";
import { listJobs, listJobApplications } from "../../../graphql/queries.js";

const client = generateClient();
const PAGE_SIZE = 10;

type Job = {
  id: string; title: string; description: string; location: string;
  type: string; experience: string; salary?: string | null;
  clinic_id: string; posted_by: string; poster_type: string;
  created_at?: string | null; education?: string | null;
  specialist?: string | null; internship_duration?: string | null;
  updated_at?: string | null;
};
type JobApplication = {
  id: string; job_id: string; doctor_id: string; status: string;
  applied_at: string; ttl?: number | null;
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
};

function MetricCard({ title, value, subtitle, icon }: {
  title: string; value: number; subtitle: string; icon: ReactNode;
}) {
  return (
    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 1.5, border: "1px solid #e5e7eb", bgcolor: "#fff", height: "100%", boxShadow: "0 1px 3px rgba(15, 23, 42, 0.03)" }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography fontSize={13} fontWeight={600} color="#64748b">{title}</Typography>
          <Typography variant="h4" fontWeight={700} color="#1e293b" sx={{ mt: 0.5 }}>{value.toLocaleString("en-IN")}</Typography>
          <Typography variant="caption" color="#94a3b8">{subtitle}</Typography>
        </Box>
        <Box sx={{ width: 46, height: 46, borderRadius: 2, display: "grid", placeItems: "center", color: "#2563eb", bgcolor: "#eff6ff" }}>{icon}</Box>
      </Stack>
    </Paper>
  );
}

export default function AdminCareer() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const fetchAllPages = useCallback(async (query: any, resultKey: string) => {
    const records: any[] = [];
    let nextToken: string | null | undefined = null;
    do {
      const response: any = await client.graphql({
        query, variables: { limit: 1000, nextToken }, authMode: "userPool",
      });
      if (response?.errors?.length) throw new Error(response.errors[0]?.message || "GraphQL request failed.");
      const result = response?.data?.[resultKey];
      records.push(...(result?.items || []).filter(Boolean));
      nextToken = result?.nextToken;
    } while (nextToken);
    return records;
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [jobRecords, applicationRecords] = await Promise.all([
        fetchAllPages(listJobs, "listJobs"),
        fetchAllPages(listJobApplications, "listJobApplications"),
      ]);
      setJobs(jobRecords as Job[]);
      setApplications(applicationRecords as JobApplication[]);
    } catch (err: any) {
      console.error("AdminCareer loadData error:", err);
      setError(err?.message || "Unable to load careers data. Check Admin read permissions and try again.");
    } finally { setLoading(false); }
  }, [fetchAllPages]);

  useEffect(() => { void loadData(); }, [loadData]);

  const filteredJobs = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return jobs;
    return jobs.filter((job) => [job.title, job.location, job.type, job.experience,
      job.specialist, job.education, job.clinic_id, job.posted_by]
      .filter(Boolean).some((value) => String(value).toLowerCase().includes(term)));
  }, [jobs, search]);

  const applicationCountByJob = useMemo(() => {
    const counts = new Map<string, number>();
    applications.forEach((app) => counts.set(app.job_id, (counts.get(app.job_id) || 0) + 1));
    return counts;
  }, [applications]);
  const distinctClinics = useMemo(() => new Set(jobs.map((job) => job.clinic_id).filter(Boolean)).size, [jobs]);
  const selectedJobApplications = useMemo(() => selectedJob
    ? applications.filter((app) => app.job_id === selectedJob.id) : [], [applications, selectedJob]);
  const paginatedJobs = filteredJobs.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const handleSearch = (value: string) => { setSearch(value); setPage(0); };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f8fafc", pt: "28px", pb: "40px" }}>
      <Container maxWidth={false} sx={{ px: { xs: 2, md: 4 } }}>
      <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" }, flexDirection: { xs: "column", sm: "row" }, gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700} color="#1e293b">Careers & Jobs</Typography>
          <Typography variant="body2" color="#64748b" sx={{ mt: 0.5 }}>View clinic job postings and monitor doctor applications</Typography>
        </Box>
        <Button variant="outlined" startIcon={<RefreshIcon />} onClick={() => void loadData()} disabled={loading}
          sx={{ textTransform: "none", borderRadius: 2, borderColor: "#cbd5e1", color: "#334155", fontWeight: 600 }}>Refresh</Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} action={<Button color="inherit" size="small" onClick={() => void loadData()}>Retry</Button>}>{error}</Alert>}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}><MetricCard title="Total Jobs" value={jobs.length} subtitle="All published job records" icon={<WorkOutlineIcon />} /></Grid>
        <Grid item xs={12} sm={4}><MetricCard title="Applications" value={applications.length} subtitle="Applications received" icon={<PeopleAltOutlinedIcon />} /></Grid>
        <Grid item xs={12} sm={4}><MetricCard title="Clinics Posting" value={distinctClinics} subtitle="Unique clinic IDs with job posts" icon={<BusinessOutlinedIcon />} /></Grid>
      </Grid>

      <Paper elevation={0} sx={{ border: "1px solid #e5e7eb", borderRadius: 1.5, overflow: "hidden", bgcolor: "#fff", boxShadow: "none" }}>
        <Box sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" }, flexDirection: { xs: "column", sm: "row" }, gap: 2 }}>
          <Box><Typography fontWeight={700} color="#1e293b">Job Postings</Typography><Typography variant="caption" color="#64748b">Jobs created and managed by clinics</Typography></Box>
          <TextField size="small" value={search} onChange={(event) => handleSearch(event.target.value)} placeholder="Search title, location, clinic..." sx={{ width: { xs: "100%", sm: 310 } }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" sx={{ color: "#94a3b8" }} /></InputAdornment> }} />
        </Box>
        <Divider />
        {loading ? <Box sx={{ py: 7, display: "flex", justifyContent: "center" }}><CircularProgress size={30} /></Box>
          : filteredJobs.length === 0 ? <Box sx={{ py: 7, textAlign: "center", px: 2 }}>
            <WorkOutlineIcon sx={{ fontSize: 38, color: "#cbd5e1", mb: 1 }} />
            <Typography fontWeight={600} color="#475569">{search ? "No matching jobs found" : "No job postings yet"}</Typography>
            <Typography variant="body2" color="#94a3b8" sx={{ mt: 0.5 }}>{search ? "Try another search term." : "Job postings created by clinics will appear here."}</Typography>
          </Box> : <>
            <TableContainer><Table>
              <TableHead><TableRow sx={{ bgcolor: "#f8fafc" }}>
                {["Job", "Location", "Type", "Experience", "Clinic ID", "Applications", "Posted", ""].map((heading) =>
                  <TableCell key={heading} sx={{ color: "#64748b", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>{heading}</TableCell>)}
              </TableRow></TableHead>
              <TableBody>{paginatedJobs.map((job) => <TableRow key={job.id} hover sx={{ "&:last-child td": { borderBottom: 0 } }}>
                <TableCell sx={{ minWidth: 190 }}><Typography fontWeight={600} color="#1e293b">{job.title}</Typography>{job.specialist && <Typography variant="caption" color="#64748b">{job.specialist}</Typography>}</TableCell>
                <TableCell sx={{ minWidth: 140 }}><Stack direction="row" alignItems="center" spacing={0.5}><LocationOnOutlinedIcon sx={{ fontSize: 16, color: "#94a3b8" }} /><Typography variant="body2" color="#475569">{job.location || "—"}</Typography></Stack></TableCell>
                <TableCell><Chip label={job.type || "—"} size="small" sx={{ bgcolor: "#eff6ff", color: "#1d4ed8", fontWeight: 600 }} /></TableCell>
                <TableCell sx={{ whiteSpace: "nowrap" }}>{job.experience || "—"}</TableCell>
                <TableCell sx={{ maxWidth: 150 }}><Typography variant="body2" color="#475569" noWrap>{job.clinic_id || "—"}</Typography></TableCell>
                <TableCell><Typography fontWeight={700} color="#334155">{applicationCountByJob.get(job.id) || 0}</Typography></TableCell>
                <TableCell sx={{ whiteSpace: "nowrap" }}>{formatDate(job.created_at)}</TableCell>
                <TableCell align="right"><IconButton size="small" onClick={() => setSelectedJob(job)} aria-label={`View ${job.title}`} sx={{ color: "#2563eb" }}><VisibilityOutlinedIcon fontSize="small" /></IconButton></TableCell>
              </TableRow>)}</TableBody>
            </Table></TableContainer>
            <TablePagination component="div" count={filteredJobs.length} page={page} onPageChange={(_, nextPage) => setPage(nextPage)} rowsPerPage={PAGE_SIZE} rowsPerPageOptions={[PAGE_SIZE]} />
          </>}
      </Paper>
      </Container>

      <Dialog open={Boolean(selectedJob)} onClose={() => setSelectedJob(null)} fullWidth maxWidth="md">
        {selectedJob && <>
          <DialogTitle sx={{ pr: 6 }}>
            <Typography fontWeight={700} color="#1e293b">{selectedJob.title}</Typography>
            <Typography variant="body2" color="#64748b">Job details and applications</Typography>
            <IconButton onClick={() => setSelectedJob(null)} sx={{ position: "absolute", right: 12, top: 12 }}><CloseIcon /></IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              {[["Location", selectedJob.location], ["Job type", selectedJob.type], ["Experience", selectedJob.experience],
                ["Salary", selectedJob.salary || "Not specified"], ["Education", selectedJob.education || "Not specified"],
                ["Specialist", selectedJob.specialist || "Not specified"], ["Internship duration", selectedJob.internship_duration || "—"],
                ["Posted date", formatDate(selectedJob.created_at)], ["Clinic ID", selectedJob.clinic_id],
                ["Posted by", selectedJob.posted_by], ["Poster type", selectedJob.poster_type]].map(([label, value]) =>
                <Grid item xs={12} sm={6} md={4} key={label}><Typography variant="caption" color="#64748b">{label}</Typography><Typography fontWeight={600} color="#334155">{value || "—"}</Typography></Grid>)}
            </Grid>
            <Typography fontWeight={700} color="#1e293b" sx={{ mb: 1 }}>Job Description</Typography>
            <Paper variant="outlined" sx={{ p: 2, mb: 3, borderRadius: 2, bgcolor: "#f8fafc" }}>
              <Typography variant="body2" color="#475569" sx={{ whiteSpace: "pre-wrap" }}>{selectedJob.description || "No description provided."}</Typography>
            </Paper>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
              <Typography fontWeight={700} color="#1e293b">Applications</Typography>
              <Chip size="small" label={`${selectedJobApplications.length} received`} sx={{ bgcolor: "#eff6ff", color: "#1d4ed8", fontWeight: 600 }} />
            </Stack>
            {selectedJobApplications.length === 0 ? <Typography variant="body2" color="#94a3b8" sx={{ py: 2 }}>No applications have been received for this job.</Typography> :
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}><Table size="small">
                <TableHead><TableRow sx={{ bgcolor: "#f8fafc" }}><TableCell>Doctor ID</TableCell><TableCell>Status</TableCell><TableCell>Applied on</TableCell></TableRow></TableHead>
                <TableBody>{selectedJobApplications.map((app) => <TableRow key={app.id}><TableCell>{app.doctor_id}</TableCell><TableCell><Chip size="small" label={app.status || "—"} variant="outlined" /></TableCell><TableCell>{formatDate(app.applied_at)}</TableCell></TableRow>)}</TableBody>
              </Table></TableContainer>}
          </DialogContent>
        </>}
      </Dialog>
    </Box>
  );
}
