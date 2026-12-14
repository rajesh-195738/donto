import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Modal,
  TextField,
  IconButton,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  CssBaseline,
  Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SearchIcon from "@mui/icons-material/Search";
import { generateClient } from "@aws-amplify/api";
import * as queries from "../../../graphql/queries.js";
import * as mutations from "../../../graphql/mutations.js";
import { Container } from "@mui/system";
import Skeleton from "@mui/material/Skeleton";
import { useLocation } from "react-router-dom";
import { GraphQLResult } from "@aws-amplify/api";
import { getTTL } from "../../../utils/ttl.js";

/* ---------------- JOB SKELETON ---------------- */

const JobCardSkeleton = () => (
  <Box
    sx={{
      display: "grid",
      gridAutoFlow: "column",
      gridAutoColumns: "max-content",
      gap: 2,
      overflowX: "auto",
      pb: 2,
    }}
  >
    {Array.from({ length: 4 }).map((_, i) => (
      <Card
        key={i}
        sx={{
          width: 420,
          borderRadius: 2,
        }}
      >
        <CardContent>
          <Skeleton variant="text" height={28} width="60%" />
          <Skeleton variant="text" height={20} width="40%" />

          <Skeleton
            variant="rectangular"
            height={60}
            sx={{ my: 1, borderRadius: 1 }}
          />

          <Stack spacing={1}>
            <Skeleton variant="text" width="70%" />
            <Skeleton variant="text" width="65%" />
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="text" width="50%" />
          </Stack>
        </CardContent>
      </Card>
    ))}
  </Box>
);


const APPBAR = 50;
/* ---------------- GLASS MODAL STYLE ---------------- */

const modalStyle = {
  width: 480,
  maxWidth: "95vw",
  borderRadius: 3,
  background: "rgba(255,255,255,0.85)",
  backdropFilter: "blur(12px)",
  boxShadow: 24,
  p: 3,
  maxHeight: "90vh",
  overflowY: "auto",
} as const;

/* =================================================== */

const ClinicJobScreen: React.FC = () => {
  const client = generateClient();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
const location = useLocation();
const routeFilterEducation = location.state?.education || "";

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<any | null>(null);
  const [showSpecialistModal, setShowSpecialistModal] = useState(false);
  const [showInternshipModal, setShowInternshipModal] = useState(false);
  const [tempDuration, setTempDuration] = useState("");
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [applicantsOpen, setApplicantsOpen] = useState(false);
const [selectedJob, setSelectedJob] = useState<any>(null);
const [applicants, setApplicants] = useState<any[]>([]);
const [loadingApplicants, setLoadingApplicants] = useState(false);

  useEffect(() => {
  if (!routeFilterEducation) return;

  if (routeFilterEducation === "INTERNSHIP") {
    setSearch("internship");
  } else {
    setSearch(routeFilterEducation.toLowerCase());
  }
}, [routeFilterEducation]);

const EmptyJobsState = () => (
  <Paper
    elevation={0}
    sx={{
      mt: 6,
      p: 6,
      borderRadius: 3,
      textAlign: "center",
      backgroundColor: "#fff",
      border: "1px dashed #d0d7e2",
    }}
  >
    <Box
      sx={{
        width: 72,
        height: 72,
        mx: "auto",
        mb: 2,
        borderRadius: "50%",
        backgroundColor: "#e0e7ff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AddCircleOutlineIcon sx={{ fontSize: 36, color: "#4f46e5" }} />
    </Box>

    <Typography variant="h5" fontWeight={700} gutterBottom>
      No Job Listings
    </Typography>

    <Typography variant="body2" color="text.secondary">
      Create a job to start receiving doctor applications.
    </Typography>
  </Paper>
);

  const [form, setForm] = useState<any>({
    title: "",
    description: "",
    location: "",
    type: "",
    experience: "",
    salary: "",
    education: "",
    specialist: "",
    internship_duration: "",
  });

  /* ---------------- FETCH JOBS ---------------- */

 const fetchJobs = async () => {
  try {
    const clinicId = localStorage.getItem("clinicId");
    if (!clinicId) return setLoading(false);

    const result = await client.graphql({
      query: queries.jobByClinicId,
      variables: { clinic_id: clinicId },
      authMode: "userPool",
    });

    if ("data" in result) {
      const jobs = result.data?.jobByClinicId?.items || [];

      // 🔥 fetch counts per job
      const jobsWithCount = await Promise.all(
        jobs.map(async (job: any) => {
         const res = (await client.graphql({
  query: queries.applicationsByJob,
  variables: { job_id: job.id },
  authMode: "userPool",
})) as GraphQLResult<any>;


          return {
            ...job,
            applicantCount:
              res.data?.applicationsByJob?.items?.length || 0,
          };
        })
      );

      setJobs(jobsWithCount);
    }
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchJobs();
  }, []);

  /* ---------------- SEARCH FILTER ---------------- */

 const filteredJobs = useMemo(() => {
  return jobs.filter((j) =>
    `
      ${j.title}
      ${j.location}
      ${j.type}
      ${j.education}
      ${j.specialist}
    `
      .toLowerCase()
      .includes(search.toLowerCase())
  );
}, [jobs, search]);

  /* ---------------- MODAL HANDLERS ---------------- */

  const openCreateModal = () => {
    setEditingJob(null);
    setForm({
      title: "",
      description: "",
      location: "",
      type: "",
      experience: "",
      salary: "",
      education: "",
      specialist: "",
      internship_duration: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (job: any) => {
    setEditingJob(job);
    setForm(job);
    setModalOpen(true);
  };

  /* ---------------- SAVE JOB ---------------- */

  const saveJob = async () => {
    try {
      const clinicId = localStorage.getItem("clinicId");

      const payload = {
        ...form,
        clinic_id: clinicId,
        posted_by: clinicId,
        poster_type: "clinic",
        updated_at: new Date().toISOString(),
        ttl: getTTL(90), // 90 days TTL
      };

      if (editingJob) {
        await client.graphql({
          query: mutations.updateJob,
          variables: { input: { ...payload, id: editingJob.id } },
          authMode: "userPool",
        });
      } else {
        await client.graphql({
          query: mutations.createJob,
          variables: {
            input: {
              ...payload,
              created_at: new Date().toISOString(),
            },
          },
          authMode: "userPool",
        });
        await notifyAllDoctors(form.title, form.location);
      }

      setModalOpen(false);
      fetchJobs();
    } catch (err) {
      console.error(err);
    }
  };
const notifyAllDoctors = async (jobTitle: string, location: string) => {
  try {
    // 1️⃣ Get all doctors
    const res = (await client.graphql({
  query: queries.listDoctors,
  authMode: "userPool",
})) as GraphQLResult<any>;

    const doctors = res.data?.listDoctors?.items || [];

    // 2️⃣ Create notification for each doctor
    await Promise.all(
      doctors.map((doc: any) =>
        client.graphql({
          query: mutations.createDoctorNotification,
          variables: {
            input: {
              doctor_id: doc.doctor_id,
              message: `🆕 New job posted: ${jobTitle} at ${location}`,
              created_at: new Date().toISOString(),
            },
          },
          authMode: "userPool",
        })
      )
    );
  } catch (err) {
    console.error("Notify doctors error", err);
  }
};

  /* ---------------- DELETE JOB ---------------- */

  const confirmDelete = async () => {
    try {
      await client.graphql({
        query: mutations.deleteJob,
        variables: { input: { id: editingJob.id } },
        authMode: "userPool",
      });
      setDeleteDialog(false);
      setModalOpen(false);
      fetchJobs();
    } catch (err) {
      console.error(err);
    }
  };

  /* =================================================== */
const openApplicants = async (job: any) => {
  if (!job?.id) return;

  setSelectedJob(job);
  setApplicantsOpen(true);
  setLoadingApplicants(true);

  try {
    const res = await client.graphql({
      query: queries.applicationsByJob, // ✅ FIXED
      variables: {
        job_id: job.id,
      },
      authMode: "userPool",
    });

    if ("data" in res) {
      setApplicants(res.data?.applicationsByJob?.items || []);
    }
  } catch (err) {
    console.error("Fetch applicants error:", err);
  } finally {
    setLoadingApplicants(false);
  }
};


  return (
    <>
    <CssBaseline />
    <Box sx={{ pt: `${APPBAR}px` ,minHeight: "100vh", backgroundImage: "url('/background.svg')",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center top",
    backgroundSize: "cover",}}>

      {/* ================= HEADER ================= */}
    <Container maxWidth={false} sx={{ mt: 4 }}>
      <Box
        sx={{
          mb: 4,
          borderRadius: 3,
          p: 3,
          background:
            "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
          color: "#fff",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Stack
  direction={{ xs: "column", sm: "row" }}
  alignItems={{ xs: "stretch", sm: "flex-start" }}
  justifyContent="space-between"
  spacing={3}
  sx={{ position: "relative", zIndex: 1 }}
>
  {/* LEFT: Title + Subtitle */}
  <Box>
    <Typography
      variant="h4"
      fontWeight={700}
      sx={{ lineHeight: 1.2 }}
    >
      Clinic Job Listings
    </Typography>

    <Typography
      sx={{
        opacity: 0.9,
        mt: 1,
        maxWidth: 560,
      }}
    >
      Create and manage job openings to attract qualified doctors.
    </Typography>
  </Box>

  {/* RIGHT: Search + Add Job */}
  <Stack
    direction="row"
    spacing={2}
    alignItems="center"
    sx={{
      justifyContent: { xs: "flex-start", sm: "flex-end" },
      mt: { xs: 2, sm: 0 },
    }}
  >
    {/* 🔍 Search */}
    <TextField
      size="small"
      placeholder="Search jobs..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      InputProps={{
        startAdornment: <SearchIcon sx={{ mr: 1, color: "#fff" }} />,
      }}
      sx={{
        minWidth: 220,
        "& .MuiOutlinedInput-root": {
          color: "#fff",
          backgroundColor: "rgba(255,255,255,0.15)",
          backdropFilter: "blur(6px)",
          borderRadius: 2,
          height: 40,
          "& fieldset": {
            borderColor: "rgba(255,255,255,0.35)",
          },
          "&:hover fieldset": {
            borderColor: "#fff",
          },
          "&.Mui-focused fieldset": {
            borderColor: "#fff",
          },
        },
        "& input::placeholder": {
          color: "rgba(255,255,255,0.75)",
        },
      }}
    />

    {/* ➕ Add Job */}
    <Button
      startIcon={<AddCircleOutlineIcon />}
      onClick={openCreateModal}
      sx={{
        height: 40,
        color: "#fff",
        backgroundColor: "rgba(255,255,255,0.15)",
        backdropFilter: "blur(6px)",
        border: "1px solid rgba(255,255,255,0.35)",
        borderRadius: 2,
        fontWeight: 600,
        "&:hover": {
          backgroundColor: "#fff",
          color: "#4f46e5",
        },
      }}
    >
      Add Job
    </Button>
  </Stack>
</Stack>

      </Box>


     {/* ================= CONTENT ================= */}

{loading ? (
  <JobCardSkeleton />
) : filteredJobs.length === 0 ? (
  <EmptyJobsState />
) : (
  <Box
    sx={{
      display: "grid",
      gridAutoFlow: "column",
      gridAutoColumns: "max-content",
      gap: 2,
      overflowX: "auto",
      pb: 2,
    }}
  >
    {filteredJobs.map((job) => (
      <Card
  key={job.id}
  onClick={() => openEditModal(job)}
  sx={{
    width: 420,
    borderRadius: 3,
    cursor: "pointer",
    border: "1px solid #e5e7eb",
    transition: "all 0.25s ease",
    "&:hover": {
      transform: "translateY(-6px)",
      boxShadow: "0 12px 30px rgba(0,0,0,0.08)",
    },
  }}
>
  <CardContent sx={{ p: 3 }}>
    {/* ---------- HEADER ---------- */}
<Stack direction="row" justifyContent="space-between" alignItems="center">
  <Typography variant="h6" fontWeight={700}>
    {job.title}
  </Typography>

  <Stack direction="row" spacing={1} alignItems="center">
    {/* Applicants Count */}
    <Chip
      size="small"
      label={`${job.applicantCount ?? 0} Applied`}
      sx={{
        fontWeight: 600,
        backgroundColor: "#eef2ff",
        color: "#3730a3",
      }}
    />

    {/* Job Type */}
    <Box
      sx={{
        px: 1.5,
        py: 0.5,
        borderRadius: 2,
        fontSize: 12,
        fontWeight: 700,
        backgroundColor:
          job.type === "Full-time"
            ? "#dcfce7"
            : job.type === "Part-time"
            ? "#e0f2fe"
            : "#fef3c7",
        color:
          job.type === "Full-time"
            ? "#166534"
            : job.type === "Part-time"
            ? "#075985"
            : "#92400e",
      }}
    >
      {job.type}
    </Box>
  </Stack>
</Stack>


    {/* ---------- LOCATION ---------- */}
    <Typography
      variant="body2"
      color="text.secondary"
      sx={{ mt: 0.5 }}
    >
      📍 {job.location}
    </Typography>

    {/* ---------- DESCRIPTION ---------- */}
    <Typography
      variant="body2"
      sx={{
        mt: 1.5,
        color: "#374151",
        display: "-webkit-box",
        WebkitLineClamp: 3,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
      }}
    >
      {job.description}
    </Typography>

    {/* ---------- TAGS ---------- */}
    <Stack direction="row" spacing={1} mt={2} flexWrap="wrap">
      <Box
        sx={{
          px: 1.2,
          py: 0.4,
          borderRadius: 2,
          fontSize: 12,
          fontWeight: 600,
          backgroundColor: "#f3f4f6",
        }}
      >
        🎓 {job.education}
      </Box>

      {job.specialist && (
        <Box
          sx={{
            px: 1.2,
            py: 0.4,
            borderRadius: 2,
            fontSize: 12,
            fontWeight: 600,
            backgroundColor: "#f3f4f6",
          }}
        >
          🦷 {job.specialist}
        </Box>
      )}

      {job.internship_duration && (
        <Box
          sx={{
            px: 1.2,
            py: 0.4,
            borderRadius: 2,
            fontSize: 12,
            fontWeight: 600,
            backgroundColor: "#fef3c7",
          }}
        >
          ⏳ {job.internship_duration}
        </Box>
      )}
       <Box
          sx={{
            px: 1.2,
            py: 0.4,
            borderRadius: 2,
            fontSize: 12,
            fontWeight: 600,
            backgroundColor: "#fef3c7",
          }}
        >
        <Typography variant="body2" fontWeight={600}>
        💼 {job.experience || "Any experience"}
      </Typography>
      </Box>
    </Stack>

    {/* ---------- FOOTER ---------- */}
    <Stack
  direction="row"
  justifyContent="space-between"
  alignItems="flex-end"
  mt="auto"   // 🔥 THIS IS THE KEY
>
  {job.salary && (
    <Typography
      variant="body2"
      fontWeight={700}
      color="primary"
      sx={{ maxWidth: 260 }}
    >
      💰 {job.salary}
    </Typography>
  )}

  <Button
    size="small"
    variant="outlined"
    onClick={(e) => {
      e.stopPropagation();
      openApplicants(job);
    }}
  >
    Applicants
  </Button>
</Stack>

  </CardContent>
</Card>

    ))}
  </Box>
)}


      {/* ================= GLASS MODAL ================= */}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} sx={{
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }}>
        <Box sx={modalStyle}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Typography variant="h6" fontWeight={700}>
              {editingJob ? "Edit Job" : "Create Job"}
            </Typography>

            <IconButton onClick={() => setModalOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Stack>

          {/* ===== MOBILE-LIKE FORM (WEB) ===== */}

{/* BDS / MDS Toggle */}
<Stack direction="row" spacing={1} mb={2}>
  {["BDS", "MDS"].map((val) => (
    <Button
      key={val}
      variant={form.education === val ? "contained" : "outlined"}
      onClick={() => {
        setForm({ ...form, education: val, specialist: "" });
        if (val === "MDS") setShowSpecialistModal(true);
      }}
      sx={{ minWidth: 70, fontWeight: 700 }}
    >
      {val}
    </Button>
  ))}
</Stack>

{/* Auto Job Title */}
<TextField
  label="Job Title"
  fullWidth
  disabled
  margin="dense"
  value={
    form.education === "BDS"
      ? "BDS"
      : form.education === "MDS" && form.specialist
      ? `${form.specialist} [MDS]`
      : ""
  }
/>

<TextField
  label="Description"
  fullWidth
  multiline
  rows={3}
  margin="dense"
  value={form.description}
  onChange={(e) =>
    setForm({ ...form, description: e.target.value })
  }
/>

<TextField
  label="Clinic Name / Location"
  fullWidth
  margin="dense"
  value={form.location}
  onChange={(e) =>
    setForm({ ...form, location: e.target.value })
  }
/>

{/* Job Type */}
<Typography mt={2} fontWeight={600}>
  Job Type
</Typography>

<Stack direction="row" spacing={1} mt={1}>
  {["Full-time", "Part-time", "Internship"].map((type) => (
    <Button
      key={type}
      variant={form.type === type ? "contained" : "outlined"}
     onClick={() => {
  setForm({ ...form, type });
  if (type === "Internship") setShowInternshipModal(true);
}}
      sx={{ minWidth: 110,       // keeps equal width
        fontWeight: 600, }}
    >
      {type}
    </Button>
  ))}
</Stack>
{form.type === "Internship" && form.internship_duration && (
  <Typography mt={1}>
    Duration: {form.internship_duration}
  </Typography>
)}
<TextField
  label="Experience Required"
  fullWidth
  margin="dense"
  value={form.experience}
  onChange={(e) =>
    setForm({ ...form, experience: e.target.value })
  }
/>

<TextField
  label="Salary (Optional)"
  fullWidth
  margin="dense"
  value={form.salary}
  onChange={(e) =>
    setForm({ ...form, salary: e.target.value })
  }
/>


          <Button
            fullWidth
            variant="contained"
            sx={{ mt: 2 }}
            onClick={saveJob}
          >
            {editingJob ? "Update Job" : "Create Job"}
          </Button>

          {editingJob && (
            <Button
              fullWidth
              color="error"
              startIcon={<DeleteOutlineIcon />}
              sx={{ mt: 1 }}
              onClick={() => setDeleteDialog(true)}
            >
              Delete Job
            </Button>
          )}
        </Box>
      </Modal>
<Dialog
  open={showSpecialistModal}
  onClose={() => setShowSpecialistModal(false)}
>
  <DialogTitle>Select Specialist</DialogTitle>
  <DialogContent>
    {[
      "Prosthodontist",
      "Endodontist",
      "Restorative Dentist",
      "Pedodontist",
      "Periodontist",
      "Oral Surgery",
      "Implantologist",
    ].map((sp) => (
      <Button
        key={sp}
        fullWidth
        sx={{ justifyContent: "flex-start" }}
        onClick={() => {
          setForm({ ...form, specialist: sp });
          setShowSpecialistModal(false);
        }}
      >
        {sp}
      </Button>
    ))}
  </DialogContent>
</Dialog>
<Dialog
  open={showInternshipModal}
  onClose={() => setShowInternshipModal(false)}
>
  <DialogTitle>Enter Duration</DialogTitle>
  <DialogContent>
    <TextField
      label="No of Days"
      type="number"
      fullWidth
      value={tempDuration}
      onChange={(e) => setTempDuration(e.target.value)}
    />
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setShowInternshipModal(false)}>
      Cancel
    </Button>
    <Button
      onClick={() => {
        setForm({
          ...form,
          internship_duration: `${tempDuration} (No of Days)`,
        });
        setTempDuration("");
        setShowInternshipModal(false);
      }}
    >
      Confirm
    </Button>
  </DialogActions>
</Dialog>

      {/* ================= DELETE CONFIRM ================= */}

      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete Gives No Mercy 😄</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this job permanently?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
          <Button color="error" onClick={confirmDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
    </Box>
    <Dialog
  open={applicantsOpen}
  onClose={() => setApplicantsOpen(false)}
  fullWidth
  maxWidth="md"
>
  <DialogTitle>
    Applicants – {selectedJob?.title}
  </DialogTitle>

  <DialogContent dividers>
    {loadingApplicants ? (
      <Skeleton height={60} />
    ) : applicants.length === 0 ? (
      <Typography>No one has applied yet.</Typography>
    ) : (
      <Stack spacing={2}>
        {applicants.map((a) => (
          <Card key={a.id} variant="outlined">
            <CardContent>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>
                  <Typography fontWeight={700}>
                    {a.doctor_name}
                  </Typography>
                  <Typography variant="body2">
                    🎓 {a.education} {a.specialist && `• ${a.specialist}`}
                  </Typography>
                  <Typography variant="body2">
                    💼 {a.experience || "Fresher"}
                  </Typography>
                </Box>

                <Stack spacing={1}>
                  <Button
                    size="small"
                    variant="outlined"
                    href={a.resume_url}
                    target="_blank"
                  >
                    View Resume
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    )}
  </DialogContent>

  <DialogActions>
    <Button onClick={() => setApplicantsOpen(false)}>Close</Button>
  </DialogActions>
</Dialog>

    </>
  );
};

export default ClinicJobScreen;
