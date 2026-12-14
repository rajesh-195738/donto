import { useEffect, useState } from "react";
import {
  TableRow,
  TableCell,
  IconButton,
  TextField,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Container,
  CssBaseline,
} from "@mui/material";
import { generateClient } from "@aws-amplify/api";
import Skeleton from "@mui/material/Skeleton";

/* ---------------- TABLE SKELETON ---------------- */

const DoctorsTableSkeleton = () => (
  <>
    {Array.from({ length: 5 }).map((_, i) => (
      <TableRow key={i}>
        <TableCell colSpan={7} sx={{ py: 2 }}>
          <Skeleton
            variant="rectangular"
            height={36}
            sx={{ borderRadius: 1 }}
          />
        </TableCell>
      </TableRow>
    ))}
  </>
);

import {
  requestsByClinic,
  acceptedByClinic,
  declinedByClinic,
  finishedByClinic,
  followupsByClinic,
} from "../../../graphql/queries.js";
import { doctorByDoctorId } from "../../../graphql/customQueries.js";

import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";
import GlassCard from "../../../components/ui/GlassCard";
import GlassTable from "../../../components/ui/GlassTable";

import DeleteIcon from "@mui/icons-material/Delete";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import SearchIcon from "@mui/icons-material/Search";

const DoctorsList = () => {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
const APPBAR = 50;
  const client = generateClient();

  useEffect(() => {
    fetchDoctors();
  }, []);

  /* ================= FETCH DOCTORS ================= */
 const fetchDoctors = async () => {
  setLoading(true);
  const clinic_no = localStorage.getItem("clinicId");
  if (!clinic_no) {
    setLoading(false);
    return;
  }

  try {
    const doctorIds = new Set<string>();

    const sourceQueries = [
      requestsByClinic,
      acceptedByClinic,
      declinedByClinic,
      finishedByClinic,
      followupsByClinic,
    ];

    // 1️⃣ Collect doctor IDs (parallel)
    const results = await Promise.all(
      sourceQueries.map((q) =>
        client.graphql({
          query: q,
          variables: { clinic_no },
          authMode: "userPool",
        })
      )
    );

    results.forEach((res: any) => {
      Object.values(res?.data || {}).forEach((v: any) => {
        v?.items?.forEach((r: any) => {
          if (r.doctor_id) doctorIds.add(String(r.doctor_id));
          if (r.doctor_no) doctorIds.add(String(r.doctor_no));
        });
      });
    });

    if (doctorIds.size === 0) {
      setDoctors([]);
      setFilteredDoctors([]);
      return;
    }

    // 2️⃣ Fetch doctor details (parallel + safe decrypt)
    const doctorCache = new Map<string, any>();

    const doctorsList = (
      await Promise.all(
        Array.from(doctorIds).map(async (id) => {
          try {
            if (doctorCache.has(id)) {
              return doctorCache.get(id);
            }

            const res: any = await client.graphql({
              query: doctorByDoctorId,
              variables: { doctor_id: id },
              authMode: "userPool",
            });

            const doc = res?.data?.doctorById?.items?.[0];
            if (!doc) return null;

            let decrypted;
            try {
              decrypted = await decryptPayload(doc);
            } catch {
              decrypted = doc;
            }

            doctorCache.set(id, decrypted);
            return decrypted;
          } catch (e) {
            console.warn("Doctor fetch failed:", id, e);
            return null;
          }
        })
      )
    ).filter(Boolean);

    setDoctors(doctorsList);
    setFilteredDoctors(doctorsList);
  } catch (err) {
    console.error("Error fetching doctors:", err);
  } finally {
    setLoading(false);
  }
};


  /* ================= SEARCH ================= */
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    setFilteredDoctors(
      doctors.filter(
        (d) =>
          d.dr_name?.toLowerCase().includes(term) ||
          d.email?.toLowerCase().includes(term) ||
          d.specialization?.toLowerCase().includes(term)
      )
    );
  };

  /* ================= ACTIONS ================= */
  const handleCall = (phone: string) => (window.location.href = `tel:${phone}`);
  const handleEmail = (email: string) =>
    (window.location.href = `mailto:${email}`);

  const handleDeleteConfirm = () => {
    setDoctors(doctors.filter((d) => d.id !== selectedDoctor.id));
    setFilteredDoctors(filteredDoctors.filter((d) => d.id !== selectedDoctor.id));
    setOpenDeleteDialog(false);
    setSelectedDoctor(null);
  };

  /* ================= UI ================= */
  return (
    <>
    <CssBaseline />
    <Box sx={{ pt: `${APPBAR}px`,minHeight: "100vh",    backgroundImage: "url('/background.svg')",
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
        <Typography variant="h4" fontWeight={700}>
          Find the Right Doctor
        </Typography>
        <Typography sx={{ opacity: 0.9, mt: 1 }}>
          Discover talented doctors to join your team
        </Typography>
      </Box>

      {/* ================= SEARCH & FILTER CARD ================= */}
      <Box
        sx={{
          mb: 4,
          borderRadius: "20px",
          backdropFilter: "blur(16px)",
          backgroundColor: "rgba(255,255,255,0.75)",
          boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
        }}
      >
        <GlassCard>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <SearchIcon sx={{ color: "#2563eb" }} />
            <TextField
              placeholder="Search by name, specialization, email..."
              value={searchTerm}
              onChange={handleSearch}
              fullWidth
              size="medium"
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                  backgroundColor: "#fff",
                },
              }}
            />
          </Box>

          <Typography
            variant="body2"
            sx={{ mt: 2, color: "text.secondary" }}
          >
            Showing {filteredDoctors.length} of {doctors.length} doctors
          </Typography>
        </GlassCard>
      </Box>

      {/* ================= DOCTORS TABLE ================= */}
      <Box
        sx={{
          borderRadius: "20px",
          backdropFilter: "blur(14px)",
          backgroundColor: "rgba(255,255,255,0.85)",
        }}
      >
        <GlassCard>
          <GlassTable
            headers={[
              "Name",
              "Specialization",
              "Experience",
              "Email",
              "Phone",
              "Status",
              "Actions",
            ]}
          >
          {loading ? (
  <DoctorsTableSkeleton />
) : filteredDoctors.length === 0 ? (
  <TableRow>
    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
      No doctors found
    </TableCell>
  </TableRow>
) : (
  filteredDoctors.map((doctor) => (
    <TableRow
      key={doctor.id}
      sx={{
        transition: "all 0.2s ease",
        "&:hover": {
          backgroundColor: "rgba(59,130,246,0.06)",
        },
      }}
    >
      <TableCell sx={{ fontWeight: 600 }}>
        {doctor.dr_name}
      </TableCell>
      <TableCell>{doctor.specialization}</TableCell>
      <TableCell>{doctor.experience} yrs</TableCell>
      <TableCell>{doctor.email}</TableCell>
      <TableCell>{doctor.whatsapp_phone}</TableCell>

      <TableCell>
        <Box
          sx={{
            px: 1.5,
            py: 0.5,
            borderRadius: "999px",
            fontSize: "12px",
            fontWeight: 700,
            display: "inline-block",
            backgroundColor:
              doctor.status === "Active"
                ? "rgba(34,197,94,0.15)"
                : "rgba(239,68,68,0.15)",
            color:
              doctor.status === "Active"
                ? "#15803d"
                : "#b91c1c",
          }}
        >
          {doctor.status}
        </Box>
      </TableCell>

      <TableCell>
        <IconButton onClick={() => handleCall(doctor.phone)}>
          <PhoneIcon />
        </IconButton>
        <IconButton onClick={() => handleEmail(doctor.email)}>
          <EmailIcon />
        </IconButton>
        <IconButton
          sx={{ color: "#ef4444" }}
          onClick={() => {
            setSelectedDoctor(doctor);
            setOpenDeleteDialog(true);
          }}
        >
          <DeleteIcon />
        </IconButton>
      </TableCell>
    </TableRow>
  ))
)}

          </GlassTable>
        </GlassCard>
      </Box>

      {/* ================= DELETE DIALOG ================= */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        PaperProps={{
          sx: {
            borderRadius: "16px",
            backdropFilter: "blur(14px)",
            backgroundColor: "rgba(255,255,255,0.92)",
          },
        }}
      >
        <DialogTitle fontWeight={700}>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Delete <strong>{selectedDoctor?.dr_name}</strong>? This action cannot
            be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button
            onClick={handleDeleteConfirm}
            variant="contained"
            color="error"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
    </Box>
    </>
  );
};

export default DoctorsList;
