import { useEffect, useMemo, useState, type ReactNode, type MouseEvent as ReactMouseEvent } from "react";
import {
  Avatar,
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
  IconButton,
} from "@mui/material";
import { styled } from "@mui/material/styles";

import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import FilterListIcon from "@mui/icons-material/FilterList";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";

import { generateClient } from "aws-amplify/api";
import { getUrl } from "aws-amplify/storage";
import { listDoctors } from "../../../graphql/queries.js";
import { updateDoctor } from "../../../graphql/mutations.js";
import { getCurrentUser } from "aws-amplify/auth";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";

/* ================= CLIENT ================= */

const client = generateClient({ authMode: "userPool" });

/* ================= TYPES ================= */

type VerificationStatus = "APPROVED" | "PENDING" | "REJECTED";

interface Doctor {
  id: string;
  doctor_id: string;
  dr_name: string;
  gender?: string | null;
  email: string;
  whatsapp_phone?: string | null;
  geo_location?: string | null;
  identity_id?: string | null;
  documents?: string | null;
  equipment?: string | null;
  work_status?: string | null;
  verification_status?: VerificationStatus;
  verified_at?: string | null;
  verified_by?: string | null;
  rejection_reason?: string | null;
  role?: string | null;
  specialty?: string | null;
  experience?: number | null;
  photo?: string | null;
  status?: string | null;
  created_at?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  consent_version?: string | null;
  consent_timestamp?: string | null;
}

/* ================= STYLES ================= */

const PageContainer = styled(Box)({
  minHeight: "100vh",
  backgroundColor: "#f8fafc",
  paddingTop: 28,
  paddingBottom: 40,
});

const SummaryCard = styled(Paper)({
  padding: "20px",
  borderRadius: 12,
  border: "1px solid #e5e7eb",
  background: "#ffffff",
  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.03)",
  height: "100%",
});

const DoctorCard = styled(Paper)({
  padding: 22,
  borderRadius: 13,
  border: "1px solid #e5e7eb",
  background: "#ffffff",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  transition: "border-color 180ms ease, box-shadow 180ms ease",
  "&:hover": {
    borderColor: "#bfdbfe",
    boxShadow: "0 6px 20px rgba(15, 23, 42, 0.06)",
  },
});

const SearchPanel = styled(Paper)({
  padding: 16,
  borderRadius: 12,
  border: "1px solid #e5e7eb",
  background: "#ffffff",
  boxShadow: "none",
});

const SectionLabel = styled(Typography)({
  color: "#64748b",
  fontSize: 12,
  fontWeight: 600,
  marginBottom: 5,
});

/* ================= HELPERS ================= */

const safeText = (value?: string | number | null) => {
  if (value === null || value === undefined || value === "") return "—";
  return String(value).trim() || "—";
};

// Build a WhatsApp Web chat URL. Numbers with 10 digits are treated as Indian
// mobile numbers; numbers already containing a country code are preserved.
const getWhatsAppUrl = (phone?: string | null, message = "") => {
  if (!phone) return "";

  let digits = phone.replace(/\\D/g, "");
  if (!digits) return "";

  if (digits.length === 10) digits = `91${digits}`;
  else if (digits.startsWith("0") && digits.length === 11) {
    digits = `91${digits.slice(1)}`;
  }

  const text = encodeURIComponent(message);
  return `https://wa.me/${digits}${text ? `?text=${text}` : ""}`;
};

const openWhatsAppChat = (phone?: string | null, doctorName?: string | null) => {
  const message = doctorName
    ? `Hello Dr. ${doctorName}, this is the Donto.in Admin Team. We are reaching out regarding your Donto.in account. Your Account is activated`
    : "";
  const url = getWhatsAppUrl(phone, message);
  if (!url) {
    window.alert("WhatsApp number is not available for this doctor.");
    return;
  }

  window.open(url, "_blank", "noopener,noreferrer");
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatJsonField = (value?: string | null) => {
  if (!value) return "—";
  try {
    const parsed = JSON.parse(value);
    return typeof parsed === "string"
      ? parsed
      : JSON.stringify(parsed, null, 2);
  } catch {
    return value;
  }
};

interface DoctorDocument {
  name: string;
  url?: string;
  type?: string;
  s3Key?: string;
}

// The Doctor.documents field stores JSON metadata, not public URLs.
// Example: [{ "s3Key": "doctors/.../MDS_Certificate.pdf", "type": "MDS Certificate" }]
const getDoctorDocuments = (value?: string | null): DoctorDocument[] => {
  if (!value) return [];

  try {
    const parsed = typeof value === "string" ? JSON.parse(value) : value;
    const entries = Array.isArray(parsed) ? parsed : Object.values(parsed ?? {});

    return entries.flatMap<DoctorDocument>((entry: any, index: number): DoctorDocument[] => {
      if (typeof entry === "string") {
        return entry.startsWith("http")
          ? [{ name: `Document ${index + 1}`, url: entry }]
          : [];
      }

      if (!entry || typeof entry !== "object") {
        return [];
      }

      const s3Key = entry.s3Key || entry.key;
      const rawUrl =
        entry.url ||
        entry.fileUrl ||
        entry.file_url ||
        entry.s3Url ||
        entry.s3_url ||
        entry.downloadUrl ||
        entry.location;

      const url = typeof rawUrl === "string" && rawUrl.trim()
        ? rawUrl
        : undefined;

      if (!s3Key && !url) {
        return [];
      }

      return [{
        name: String(
          entry.type ||
          entry.name ||
          entry.fileName ||
          entry.filename ||
          `Document ${index + 1}`
        ),
        type: entry.type || entry.mimeType || entry.contentType,
        s3Key: typeof s3Key === "string" ? s3Key : undefined,
        url,
      }];
    });
  } catch {
    return value.startsWith("http")
      ? [{ name: "Doctor Document", url: value }]
      : [];
  }
};

const getDocumentKind = (document: DoctorDocument) => {
  const value = `${document.type || ""} ${document.name} ${document.url}`.toLowerCase();
  if (value.includes("pdf") || value.split("?")[0].endsWith(".pdf")) return "pdf";
  if (/\.(png|jpe?g|gif|webp|bmp)(\?|$)/i.test(value) ||
      /image\//i.test(value)) return "image";
  return "other";
};

const getStatusConfig = (status?: string) => {
  switch (status) {
    case "APPROVED":
      return {
        label: "Verified",
        color: "#15803d",
        background: "#f0fdf4",
        border: "#bbf7d0",
      };
    case "REJECTED":
      return {
        label: "Rejected",
        color: "#dc2626",
        background: "#fef2f2",
        border: "#fecaca",
      };
    default:
      return {
        label: "Pending",
        color: "#b45309",
        background: "#fffbeb",
        border: "#fde68a",
      };
  }
};

/* ================= SUMMARY CARD ================= */

interface SummaryProps {
  title: string;
  count: number;
  icon: ReactNode;
  color: string;
  background: string;
}

const DoctorSummaryCard = ({
  title,
  count,
  icon,
  color,
  background,
}: SummaryProps) => (
  <SummaryCard elevation={0}>
    <Box display="flex" alignItems="center" justifyContent="space-between">
      <Box>
        <Typography sx={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>
          {title}
        </Typography>
        <Typography
          sx={{
            mt: 1,
            fontSize: 27,
            fontWeight: 750,
            color: "#1e293b",
            lineHeight: 1.2,
          }}
        >
          {count}
        </Typography>
      </Box>
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: 2,
          backgroundColor: background,
          color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </Box>
    </Box>
  </SummaryCard>
);

/* ================= STATUS BADGE ================= */

const StatusBadge = ({ status }: { status?: string }) => {
  const config = getStatusConfig(status);
  return (
    <Chip
      label={config.label}
      size="small"
      sx={{
        height: 25,
        fontSize: 11,
        fontWeight: 650,
        color: config.color,
        backgroundColor: config.background,
        border: `1px solid ${config.border}`,
        borderRadius: 1.5,
      }}
    />
  );
};

/* ================= COMPONENT ================= */

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedDocumentIndex, setSelectedDocumentIndex] = useState(0);
  const [resolvedDoctorDocuments, setResolvedDoctorDocuments] = useState<DoctorDocument[]>([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [documentsError, setDocumentsError] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewSaving, setReviewSaving] = useState(false);

  const handleViewDetails = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setResolvedDoctorDocuments([]);
    setDocumentsError("");
    setSelectedDocumentIndex(0);
    setReviewMessage("");
    setDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedDoctor(null);
    setResolvedDoctorDocuments([]);
    setDocumentsError("");
  };

  // Generate protected S3 URLs exactly as the Admin Dashboard does.
  useEffect(() => {
    let active = true;

    const loadDocuments = async () => {
      if (!selectedDoctor) {
        setResolvedDoctorDocuments([]);
        return;
      }

      const documents = getDoctorDocuments(selectedDoctor.documents);
      if (documents.length === 0) {
        setResolvedDoctorDocuments([]);
        setDocumentsError("No document metadata was found in this doctor record.");
        return;
      }

      setDocumentsLoading(true);
      setDocumentsError("");
      try {
        if (documents.some((document) => document.s3Key) && !selectedDoctor.identity_id) {
          throw new Error("Doctor identity_id is missing. Cannot access protected S3 documents.");
        }

        const withUrls = await Promise.all(documents.map(async (document) => {
          if (document.url) return document;
          if (!document.s3Key) return null;

          const { url } = await getUrl({
            key: document.s3Key,
            options: {
              accessLevel: "protected",
              targetIdentityId: selectedDoctor.identity_id!,
              expiresIn: 3600,
            },
          });

          return { ...document, url: url.toString() };
        }));

        if (active) {
          const validDocuments = withUrls.filter((document): document is DoctorDocument => Boolean(document?.url));
          setResolvedDoctorDocuments(validDocuments);
          if (validDocuments.length === 0) setDocumentsError("Could not generate a preview URL for the stored S3 document. Check the S3 key and protected access permissions.");
        }
      } catch (error) {
        console.error("Failed to load doctor documents from protected S3 storage:", error);
        if (active) {
          setResolvedDoctorDocuments([]);
          setDocumentsError(error instanceof Error ? error.message : "Failed to load documents from S3.");
        }
      } finally {
        if (active) setDocumentsLoading(false);
      }
    };

    loadDocuments();
    return () => { active = false; };
  }, [selectedDoctor]);

  const handleVerification = async (status: "APPROVED" | "REJECTED") => {
    if (!selectedDoctor) return;
    if (status === "REJECTED" && !reviewMessage.trim()) {
      window.alert("Please enter a rejection message before rejecting this doctor.");
      return;
    }

    try {
      setReviewSaving(true);
      let reviewer = "Admin";
      try {
        const user = await getCurrentUser();
        reviewer = user.username || user.userId || "Admin";
      } catch {
        // Keep the fallback reviewer label if the current user cannot be resolved.
      }

      const input: Record<string, any> = {
        id: selectedDoctor.id,
        verification_status: status,
        verified_at: new Date().toISOString(),
        verified_by: reviewer,
        rejection_reason: status === "REJECTED" ? reviewMessage.trim() : null,
      };

      const response: any = await client.graphql({
        query: updateDoctor,
        variables: { input },
        authMode: "userPool",
      });

      const updated = response?.data?.updateDoctor;
      if (!updated) throw new Error("The doctor verification update was not returned.");

      const updatedDoctor = {
        ...selectedDoctor,
        verification_status: status,
        verified_at: input.verified_at,
        verified_by: reviewer,
        rejection_reason: input.rejection_reason,
      } as Doctor;

      setDoctors((current) =>
        current.map((doctor) => doctor.id === selectedDoctor.id ? updatedDoctor : doctor)
      );
      setSelectedDoctor(updatedDoctor);
      setReviewMessage("");
      window.alert(status === "APPROVED" ? "Doctor approved successfully." : "Doctor rejected.");
    } catch (error) {
      console.error("Doctor verification update failed:", error);
      window.alert("Unable to update verification status. Please check the console and try again.");
    } finally {
      setReviewSaving(false);
    }
  };

  /* ================= FETCH DOCTORS ================= */

  useEffect(() => {
    let active = true;

    const fetchDoctors = async () => {
      try {
        setLoading(true);

        let nextToken: string | null = null;
        const allDoctors: any[] = [];

        do {
          const res: any = await client.graphql({
            query: listDoctors,
            variables: {
              limit: 1000,
              nextToken,
            },
            authMode: "userPool",
          });

          const result = res?.data?.listDoctors;
          const items = result?.items?.filter(Boolean) ?? [];
          allDoctors.push(...items);
          nextToken = result?.nextToken ?? null;
        } while (nextToken);

        const decrypted: Doctor[] = await Promise.all(
          allDoctors.map(async (doctor: any) => {
            return (await decryptPayload(doctor)) as Doctor;
          })
        );

        const validDoctors = decrypted.filter(
          (doctor) => doctor?.id && doctor?.doctor_id && doctor?.dr_name
        );

        if (active) {
          setDoctors(validDoctors);
        }
      } catch (error) {
        console.error("Error fetching doctors:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDoctors();

    return () => {
      active = false;
    };
  }, []);

  /* ================= SUMMARY ================= */

  const summary = useMemo(() => {
    return {
      total: doctors.length,
      approved: doctors.filter(
        (doctor) => doctor.verification_status === "APPROVED"
      ).length,
      pending: doctors.filter(
        (doctor) =>
          !doctor.verification_status ||
          doctor.verification_status === "PENDING"
      ).length,
      rejected: doctors.filter(
        (doctor) => doctor.verification_status === "REJECTED"
      ).length,
    };
  }, [doctors]);

  /* ================= FILTER ================= */

  const filteredDoctors = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return doctors
      .filter((doctor) => {
        const matchesSearch =
          !searchValue ||
          doctor.dr_name?.toLowerCase().includes(searchValue) ||
          doctor.doctor_id?.toLowerCase().includes(searchValue) ||
          doctor.email?.toLowerCase().includes(searchValue) ||
          doctor.whatsapp_phone?.toLowerCase().includes(searchValue) ||
          doctor.specialty?.toLowerCase().includes(searchValue) ||
          doctor.role?.toLowerCase().includes(searchValue);

        const matchesStatus =
          statusFilter === "ALL" ||
          (statusFilter === "PENDING" &&
            (!doctor.verification_status ||
              doctor.verification_status === "PENDING")) ||
          doctor.verification_status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateB - dateA;
      });
  }, [doctors, search, statusFilter]);

  /* ================= UI ================= */

  return (
    <PageContainer>
      <Container maxWidth={false} sx={{ px: { xs: 2, md: 4 } }}>
        {/* PAGE HEADER */}
        <Box
          display="flex"
          alignItems={{ xs: "flex-start", sm: "center" }}
          justifyContent="space-between"
          flexWrap="wrap"
          gap={2}
          mb={3}
        >
          <Box>
            <Typography variant="h5"
              sx={{ fontWeight: 750, color: "#1e293b" }}
            >
              Doctors
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: 13, color: "#64748b" }}>
              Manage and monitor all registered doctors
            </Typography>
          </Box>

          <Chip
            icon={<MedicalServicesIcon sx={{ fontSize: 17 }} />}
            label={`${summary.total} Registered Doctors`}
            sx={{
              height: 32,
              borderRadius: 2,
              fontWeight: 650,
              fontSize: 12,
              color: "#1e3a8a",
              backgroundColor: "#eff6ff",
              border: "1px solid #dbeafe",
            }}
          />
        </Box>

        {/* SUMMARY CARDS */}
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} sm={6} lg={3}>
            <DoctorSummaryCard
              title="Total Doctors"
              count={summary.total}
              icon={<MedicalServicesIcon />}
              color="#2563eb"
              background="#eff6ff"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <DoctorSummaryCard
              title="Verified Doctors"
              count={summary.approved}
              icon={<VerifiedUserIcon />}
              color="#15803d"
              background="#f0fdf4"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <DoctorSummaryCard
              title="Pending Verification"
              count={summary.pending}
              icon={<PendingActionsIcon />}
              color="#b45309"
              background="#fffbeb"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <DoctorSummaryCard
              title="Rejected Doctors"
              count={summary.rejected}
              icon={<CancelOutlinedIcon />}
              color="#dc2626"
              background="#fef2f2"
            />
          </Grid>
        </Grid>

        {/* SEARCH AND FILTER */}
        <SearchPanel elevation={0} sx={{ mb: 3 }}>
          <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
            <TextField
              size="small"
              fullWidth
              placeholder="Search doctor name, ID, specialty, email or phone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              sx={{
                flex: 1,
                minWidth: { xs: "100%", sm: 280 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  fontSize: 13,
                  backgroundColor: "#ffffff",
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#94a3b8", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />

            <Box
              display="flex"
              alignItems="center"
              gap={1}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              <FilterListIcon sx={{ color: "#64748b", fontSize: 20 }} />
              <Select
                size="small"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                sx={{
                  minWidth: { xs: "100%", sm: 175 },
                  borderRadius: 2,
                  fontSize: 13,
                  backgroundColor: "#ffffff",
                }}
              >
                <MenuItem value="ALL">All Status</MenuItem>
                <MenuItem value="APPROVED">Verified</MenuItem>
                <MenuItem value="PENDING">Pending</MenuItem>
                <MenuItem value="REJECTED">Rejected</MenuItem>
              </Select>
            </Box>
          </Box>
        </SearchPanel>

        {/* RESULTS HEADER */}
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          mb={2}
        >
          <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#334155" }}>
            Registered Doctors
          </Typography>
          <Typography sx={{ fontSize: 12, color: "#64748b" }}>
            {loading ? "Loading..." : `${filteredDoctors.length} results`}
          </Typography>
        </Box>

        {/* LOADING */}
        {loading ? (
          <Grid container spacing={2}>
            {Array.from({ length: 6 }).map((_, index) => (
              <Grid item xs={12} sm={6} lg={4} key={index}>
                <DoctorCard elevation={0}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Skeleton variant="circular" width={46} height={46} />
                    <Box flex={1}>
                      <Skeleton width="70%" height={24} />
                      <Skeleton width="45%" height={18} />
                    </Box>
                  </Box>
                  <Divider sx={{ my: 2 }} />
                  <Skeleton width="80%" height={22} />
                  <Skeleton width="90%" height={22} />
                  <Skeleton width="65%" height={22} />
                  <Skeleton width="50%" height={22} />
                  <Skeleton
                    variant="rounded"
                    height={36}
                    sx={{ mt: 2, borderRadius: 2 }}
                  />
                </DoctorCard>
              </Grid>
            ))}
          </Grid>
        ) : filteredDoctors.length === 0 ? (
          /* EMPTY STATE */
          <Paper
            elevation={0}
            sx={{
              textAlign: "center",
              py: 8,
              px: 3,
              borderRadius: 3,
              border: "1px solid #e5e7eb",
            }}
          >
            <MedicalServicesIcon
              sx={{ fontSize: 44, color: "#94a3b8", mb: 1 }}
            />
            <Typography fontSize={16} fontWeight={700} color="#334155">
              No doctors found
            </Typography>
            <Typography fontSize={13} color="#64748b" mt={1}>
              {search || statusFilter !== "ALL"
                ? "Try changing your search or status filter."
                : "No doctors have been registered yet."}
            </Typography>
            {(search || statusFilter !== "ALL") && (
              <Button
                size="small"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                }}
                sx={{ mt: 2, textTransform: "none", color: "#2563eb" }}
              >
                Clear Filters
              </Button>
            )}
          </Paper>
        ) : (
          /* DOCTOR CARDS */
          <Grid container spacing={2}>
            {filteredDoctors.map((doctor) => (
              <Grid item xs={12} sm={6} lg={4} key={doctor.id}>
                <DoctorCard elevation={0}>
                  {/* CARD HEADER */}
                  <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    gap={1}
                  >
                    <Box
                      display="flex"
                      alignItems="center"
                      gap={1.5}
                      minWidth={0}
                    >
                      <Avatar
                        src={doctor.photo || undefined}
                        sx={{
                          width: 46,
                          height: 46,
                          backgroundColor: "#eff6ff",
                          color: "#1e3a8a",
                          fontWeight: 750,
                          fontSize: 17,
                        }}
                      >
                        {doctor.dr_name?.[0]?.toUpperCase() || "D"}
                      </Avatar>
                      <Box minWidth={0}>
                        <Typography
                          fontSize={14}
                          fontWeight={700}
                          color="#1e293b"
                          noWrap
                          title={doctor.dr_name}
                        >
                          {safeText(doctor.dr_name)}
                        </Typography>
                        <Typography fontSize={11} color="#64748b" noWrap>
                          ID: {safeText(doctor.doctor_id)}
                        </Typography>
                      </Box>
                    </Box>
                    <StatusBadge status={doctor.verification_status} />
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  {/* DOCTOR INFORMATION */}
                  <Box flex={1} display="flex" flexDirection="column" gap={1.5}>
                    <Box display="flex" alignItems="center" gap={1.25}>
                      <WorkOutlineIcon sx={{ fontSize: 18, color: "#64748b" }} />
                      <Box minWidth={0}>
                        <SectionLabel>Specialty</SectionLabel>
                        <Typography
                          fontSize={12.5}
                          fontWeight={600}
                          color="#334155"
                          noWrap
                        >
                          {safeText(doctor.specialty)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1.25}>
                      <MailOutlineIcon sx={{ fontSize: 18, color: "#64748b" }} />
                      <Box minWidth={0}>
                        <SectionLabel>Email Address</SectionLabel>
                        <Typography
                          fontSize={12.5}
                          color="#334155"
                          sx={{ overflowWrap: "anywhere" }}
                        >
                          {safeText(doctor.email)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1.25}>
                      <PhoneOutlinedIcon sx={{ fontSize: 18, color: "#64748b" }} />
                      <Box minWidth={0}>
                        <SectionLabel>WhatsApp Number</SectionLabel>
                        <Typography
                          component={doctor.whatsapp_phone ? "a" : "span"}
                          href={getWhatsAppUrl(doctor.whatsapp_phone) || undefined}
                          target={doctor.whatsapp_phone ? "_blank" : undefined}
                          rel={doctor.whatsapp_phone ? "noopener noreferrer" : undefined}
                          onClick={!doctor.whatsapp_phone ? undefined : (event: ReactMouseEvent<HTMLElement>) => {
                            event.preventDefault();
                            openWhatsAppChat(doctor.whatsapp_phone, doctor.dr_name);
                          }}
                          fontSize={12.5}
                          color={doctor.whatsapp_phone ? "#16a34a" : "#334155"}
                          sx={{
                            textDecoration: doctor.whatsapp_phone ? "none" : "none",
                            cursor: doctor.whatsapp_phone ? "pointer" : "default",
                            fontWeight: doctor.whatsapp_phone ? 650 : 400,
                            "&:hover": { textDecoration: doctor.whatsapp_phone ? "underline" : "none" },
                          }}
                        >
                          {safeText(doctor.whatsapp_phone)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1.25}>
                      <CalendarTodayOutlinedIcon
                        sx={{ fontSize: 17, color: "#64748b" }}
                      />
                      <Box minWidth={0}>
                        <SectionLabel>Registration Date</SectionLabel>
                        <Typography fontSize={12.5} color="#334155">
                          {formatDate(doctor.created_at)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  <Divider sx={{ mt: 2, mb: 1.5 }} />

                  {/* CARD FOOTER */}
                  <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    gap={1.5}
                  >
                    <Typography fontSize={11} color="#64748b">
                      {doctor.verification_status === "APPROVED"
                        ? "Doctor verified"
                        : doctor.verification_status === "REJECTED"
                          ? "Verification rejected"
                          : "Awaiting verification"}
                    </Typography>
                    <Box display="flex" alignItems="center" gap={0.75}>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<WhatsAppIcon />}
                        disabled={!doctor.whatsapp_phone}
                        onClick={() => openWhatsAppChat(doctor.whatsapp_phone, doctor.dr_name)}
                        sx={{
                          borderRadius: 2,
                          textTransform: "none",
                          fontSize: 12,
                          fontWeight: 650,
                          borderColor: "#bbf7d0",
                          color: "#15803d",
                          px: 1.25,
                          "&:hover": {
                            borderColor: "#16a34a",
                            backgroundColor: "#f0fdf4",
                          },
                          "&.Mui-disabled": {
                            borderColor: "#e2e8f0",
                            color: "#94a3b8",
                          },
                        }}
                      >
                        Message
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<VisibilityOutlinedIcon />}
                        onClick={() => handleViewDetails(doctor)}
                        sx={{
                          borderRadius: 2,
                          textTransform: "none",
                          fontSize: 12,
                          fontWeight: 650,
                          borderColor: "#bfdbfe",
                          color: "#1e3a8a",
                          px: 1.5,
                          "&:hover": {
                            borderColor: "#2563eb",
                            backgroundColor: "#eff6ff",
                          },
                        }}
                      >
                        View Details
                      </Button>
                    </Box>
                  </Box>
                </DoctorCard>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      
<Dialog
  open={detailsOpen}
  onClose={handleCloseDetails}
  fullWidth
  maxWidth={false}
  PaperProps={{
    sx: {
      width: "96vw",
      maxWidth: "1700px",
      height: "92vh",
      maxHeight: "950px",
      borderRadius: 2.5,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      bgcolor: "#f8fafc",
    },
  }}
>
  {selectedDoctor && (
    <>
      {/* HEADER */}
      <DialogTitle
        sx={{
          px: 2.5,
          py: 1.25,
          bgcolor: "#fff",
          borderBottom: "1px solid #e2e8f0",
          flexShrink: 0,
        }}
      >
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
        >
          <Box display="flex" alignItems="center" gap={1.5}>
            <Avatar
              src={selectedDoctor.photo || undefined}
              sx={{
                width: 42,
                height: 42,
                bgcolor: "#eff6ff",
                color: "#1e40af",
                fontWeight: 750,
              }}
            >
              {selectedDoctor.dr_name?.[0]?.toUpperCase() || "D"}
            </Avatar>

            <Box>
              <Typography fontSize={16} fontWeight={750} color="#0f172a">
                {safeText(selectedDoctor.dr_name)}
              </Typography>

              <Typography fontSize={11.5} color="#64748b">
                Doctor ID: {safeText(selectedDoctor.doctor_id)}
                {"  "}•{"  "}
                Registered: {formatDate(selectedDoctor.created_at)}
              </Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" gap={1.5}>
            <StatusBadge status={selectedDoctor.verification_status} />

            <IconButton
              size="small"
              onClick={handleCloseDetails}
              sx={{
                bgcolor: "#f1f5f9",
                color: "#64748b",
                "&:hover": { bgcolor: "#e2e8f0" },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>

      {/* MAIN CONTENT */}
      <DialogContent
        sx={{
          p: 1.5,
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          "&:first-of-type": { pt: 1.5 },
        }}
      >
        <Grid
          container
          spacing={1.5}
          alignItems="stretch"
          sx={{
            height: "100%",
            minHeight: 0,
          }}
        >
          {/* =====================================================
              LEFT PANEL - DOCTOR INFORMATION
          ===================================================== */}
          <Grid
            item
            xs={12}
            md={5}
            sx={{
              height: "100%",
              minHeight: 0,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Paper
              elevation={0}
              sx={{
                height: "100%",
                width: "100%",
                minHeight: 0,
                minWidth: 0,
                boxSizing: "border-box",
                p: 2,
                border: "1px solid #e2e8f0",
                borderRadius: 2,
                bgcolor: "#fff",
                overflowY: "auto",
                overflowX: "hidden",
                "&::-webkit-scrollbar": {
                  width: 4,
                },
                "&::-webkit-scrollbar-thumb": {
                  bgcolor: "#cbd5e1",
                  borderRadius: 5,
                },
              }}
            >
              {/* PERSONAL & ACCOUNT DETAILS */}
              <Box mb={1.75}>
                <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                  <MedicalServicesIcon
                    sx={{ fontSize: 18, color: "#2563eb" }}
                  />

                  <Typography
                    fontSize={13}
                    fontWeight={750}
                    color="#1e293b"
                  >
                    Personal & Account Details
                  </Typography>
                </Box>

                <Grid container spacing={1.5}>
                  {[
                    ["Doctor Name", selectedDoctor.dr_name],
                    ["Doctor ID", selectedDoctor.doctor_id],
                    ["Gender", selectedDoctor.gender],
                    ["Email Address", selectedDoctor.email],
                    ["WhatsApp Number", selectedDoctor.whatsapp_phone],
                    ["Registration Date", formatDate(selectedDoctor.created_at)],
                    ["Role", selectedDoctor.role],
                    ["Account Status", selectedDoctor.status],
                  ].map(([label, value]) => (
                    <Grid item xs={6} sm={4} key={label}>
                      <SectionLabel>{label}</SectionLabel>

                      {label === "WhatsApp Number" && selectedDoctor.whatsapp_phone ? (
                        <Typography
                          component="a"
                          href={getWhatsAppUrl(selectedDoctor.whatsapp_phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event: ReactMouseEvent<HTMLElement>) => {
                            event.preventDefault();
                            openWhatsAppChat(selectedDoctor.whatsapp_phone, selectedDoctor.dr_name);
                          }}
                          fontSize={12}
                          fontWeight={650}
                          color="#16a34a"
                          sx={{
                            display: "inline-block",
                            overflowWrap: "anywhere",
                            lineHeight: 1.4,
                            textDecoration: "none",
                            cursor: "pointer",
                            "&:hover": { textDecoration: "underline" },
                          }}
                        >
                          {safeText(value)}
                        </Typography>
                      ) : (
                        <Typography
                          fontSize={12}
                          fontWeight={600}
                          color="#334155"
                          sx={{
                            overflowWrap: "anywhere",
                            lineHeight: 1.4,
                          }}
                        >
                          {safeText(value)}
                        </Typography>
                      )}
                    </Grid>
                  ))}
                </Grid>
              </Box>

              <Divider sx={{ borderColor: "#edf0f4", my: 1.5 }} />

              {/* PROFESSIONAL DETAILS */}
              <Box mb={1.75}>
                <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                  <WorkOutlineIcon
                    sx={{ fontSize: 18, color: "#2563eb" }}
                  />

                  <Typography
                    fontSize={13}
                    fontWeight={750}
                    color="#1e293b"
                  >
                    Professional Information
                  </Typography>
                </Box>

                <Grid container spacing={1.5}>
                  <Grid item xs={6} sm={4}>
                    <SectionLabel>Specialty</SectionLabel>

                    <Typography fontSize={12} fontWeight={600} color="#334155">
                      {safeText(selectedDoctor.specialty)}
                    </Typography>
                  </Grid>

                  <Grid item xs={6} sm={4}>
                    <SectionLabel>Experience</SectionLabel>

                    <Typography fontSize={12} fontWeight={600} color="#334155">
                      {selectedDoctor.experience == null
                        ? "—"
                        : `${selectedDoctor.experience} years`}
                    </Typography>
                  </Grid>

                  <Grid item xs={6} sm={4}>
                    <SectionLabel>Work Status</SectionLabel>

                    <Typography fontSize={12} fontWeight={600} color="#334155">
                      {safeText(selectedDoctor.work_status)}
                    </Typography>
                  </Grid>

                  <Grid item xs={12}>
                    <SectionLabel>Equipment</SectionLabel>

                    <Typography
                      title={formatJsonField(selectedDoctor.equipment)}
                      fontSize={11.5}
                      color="#475569"
                      sx={{
                        bgcolor: "#f8fafc",
                        border: "1px solid #edf0f4",
                        borderRadius: 1.5,
                        p: 1,
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                        lineHeight: 1.5,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {formatJsonField(selectedDoctor.equipment)}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <SectionLabel>Facebook</SectionLabel>

                    <Typography
                      fontSize={11.5}
                      color="#334155"
                      sx={{ overflowWrap: "anywhere" }}
                    >
                      {safeText(selectedDoctor.facebook)}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <SectionLabel>Instagram</SectionLabel>

                    <Typography
                      fontSize={11.5}
                      color="#334155"
                      sx={{ overflowWrap: "anywhere" }}
                    >
                      {safeText(selectedDoctor.instagram)}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ borderColor: "#edf0f4", my: 1.5 }} />

              {/* VERIFICATION DETAILS */}
              <Box mb={1.75}>
                <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                  <VerifiedUserIcon
                    sx={{ fontSize: 18, color: "#2563eb" }}
                  />

                  <Typography
                    fontSize={13}
                    fontWeight={750}
                    color="#1e293b"
                  >
                    Verification Information
                  </Typography>
                </Box>

                <Grid container spacing={1.5}>
                  <Grid item xs={6} sm={4}>
                    <SectionLabel>Verification Status</SectionLabel>

                    <StatusBadge
                      status={selectedDoctor.verification_status}
                    />
                  </Grid>

                  <Grid item xs={6} sm={4}>
                    <SectionLabel>Verified Date</SectionLabel>

                    <Typography fontSize={12} fontWeight={600} color="#334155">
                      {formatDate(selectedDoctor.verified_at)}
                    </Typography>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <SectionLabel>Verified By</SectionLabel>

                    <Typography fontSize={12} fontWeight={600} color="#334155">
                      {safeText(selectedDoctor.verified_by)}
                    </Typography>
                  </Grid>

                  <Grid item xs={12}>
                    <SectionLabel>Rejection Reason</SectionLabel>

                    <Typography
                      fontSize={11.5}
                      color="#475569"
                      sx={{ overflowWrap: "anywhere" }}
                    >
                      {safeText(selectedDoctor.rejection_reason)}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ borderColor: "#edf0f4", my: 1.5 }} />

              {/* CONSENT & IDENTITY */}
              <Box>
                <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                  <DescriptionOutlinedIcon
                    sx={{ fontSize: 18, color: "#2563eb" }}
                  />

                  <Typography
                    fontSize={13}
                    fontWeight={750}
                    color="#1e293b"
                  >
                    Consent & Identity
                  </Typography>
                </Box>

                <Grid container spacing={1.5}>
                  <Grid item xs={6}>
                    <SectionLabel>Consent Version</SectionLabel>

                    <Typography fontSize={12} fontWeight={600} color="#334155">
                      {safeText(selectedDoctor.consent_version)}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <SectionLabel>Consent Date</SectionLabel>

                    <Typography fontSize={12} fontWeight={600} color="#334155">
                      {formatDate(selectedDoctor.consent_timestamp)}
                    </Typography>
                  </Grid>

                  <Grid item xs={12}>
                    <SectionLabel>Identity ID</SectionLabel>

                    <Typography
                      fontSize={11}
                      color="#64748b"
                      sx={{ overflowWrap: "anywhere" }}
                    >
                      {safeText(selectedDoctor.identity_id)}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Grid>

          {/* =====================================================
              RIGHT PANEL - DOCUMENT PREVIEW & REVIEW
          ===================================================== */}
          <Grid
            item
            xs={12}
            md={7}
            sx={{
              height: "100%",
              minHeight: 0,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {(() => {
              const documents = resolvedDoctorDocuments;
              const activeDocument = documents[selectedDocumentIndex];

              const kind = activeDocument
                ? getDocumentKind(activeDocument)
                : "other";

              return (
                <Paper
                  elevation={0}
                  sx={{
                    height: "100%",
                    width: "100%",
                    minHeight: 0,
                    minWidth: 0,
                    boxSizing: "border-box",
                    display: "flex",
                    flexDirection: "column",
                    border: "1px solid #e2e8f0",
                    borderRadius: 2,
                    overflow: "hidden",
                    bgcolor: "#fff",
                  }}
                >
                  {/* DOCUMENT HEADER */}
                  <Box
                    px={2}
                    py={1.5}
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    borderBottom="1px solid #e2e8f0"
                    flexShrink={0}
                  >
                    <Box>
                      <Typography
                        fontSize={13.5}
                        fontWeight={750}
                        color="#1e293b"
                      >
                        Document Review
                      </Typography>

                      <Typography fontSize={11} color="#94a3b8">
                        Review identity and professional certificates
                      </Typography>
                    </Box>

                    <Chip
                      size="small"
                      icon={<DescriptionOutlinedIcon />}
                      label={`${documents.length} Documents`}
                      sx={{
                        height: 25,
                        bgcolor: "#eff6ff",
                        color: "#1e40af",
                        fontWeight: 650,
                        fontSize: 11,
                      }}
                    />
                  </Box>

                  {/* DOCUMENT SELECTOR */}
                  {documents.length > 0 && (
                    <Box
                      sx={{
                        display: "flex",
                        gap: 0.75,
                        p: 1,
                        overflowX: "auto",
                        borderBottom: "1px solid #e2e8f0",
                        flexShrink: 0,
                        "&::-webkit-scrollbar": { height: 4 },
                        "&::-webkit-scrollbar-thumb": {
                          bgcolor: "#cbd5e1",
                          borderRadius: 4,
                        },
                      }}
                    >
                      {documents.map((document, index) => (
                        <Button
                          key={`${document.url}-${index}`}
                          size="small"
                          variant={
                            selectedDocumentIndex === index
                              ? "contained"
                              : "outlined"
                          }
                          onClick={() => setSelectedDocumentIndex(index)}
                          startIcon={
                            getDocumentKind(document) === "pdf" ? (
                              <PictureAsPdfOutlinedIcon />
                            ) : (
                              <ImageOutlinedIcon />
                            )
                          }
                          sx={{
                            flexShrink: 0,
                            textTransform: "none",
                            fontSize: 11,
                            borderRadius: 1.5,
                            ...(selectedDocumentIndex === index
                              ? {
                                  bgcolor: "#1e3a8a",
                                  "&:hover": { bgcolor: "#1e40af" },
                                }
                              : {
                                  color: "#475569",
                                  borderColor: "#e2e8f0",
                                }),
                          }}
                        >
                          {document.name}
                        </Button>
                      ))}
                    </Box>
                  )}

                  {/* DOCUMENT PREVIEW */}
                  <Box
                    sx={{
                      flex: 1,
                      minHeight: 0,
                      minWidth: 0,
                      bgcolor: "#f1f5f9",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                  >
                    {documentsLoading ? (
                      <Box textAlign="center">
                        <Typography fontSize={12} color="#64748b">
                          Loading secure documents...
                        </Typography>
                      </Box>
                    ) : activeDocument?.url ? (
                      kind === "image" ? (
                        <Box
                          component="img"
                          src={activeDocument.url}
                          alt={activeDocument.name}
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                            p: 1.5,
                          }}
                        />
                      ) : kind === "pdf" ? (
                        <Box
                          component="iframe"
                          title={activeDocument.name}
                          src={activeDocument.url}
                          sx={{
                            width: "100%",
                            height: "100%",
                            border: 0,
                            bgcolor: "#fff",
                          }}
                        />
                      ) : (
                        <Box textAlign="center" p={3}>
                          <DescriptionOutlinedIcon
                            sx={{ fontSize: 45, color: "#94a3b8" }}
                          />

                          <Typography
                            fontSize={13}
                            color="#475569"
                            mt={1}
                          >
                            Preview unavailable for this file type.
                          </Typography>

                          <Button
                            size="small"
                            endIcon={<OpenInNewIcon />}
                            onClick={() =>
                              window.open(
                                activeDocument.url,
                                "_blank",
                                "noopener,noreferrer"
                              )
                            }
                            sx={{ textTransform: "none" }}
                          >
                            Open Document
                          </Button>
                        </Box>
                      )
                    ) : (
                      <Box textAlign="center" p={3}>
                        <DescriptionOutlinedIcon
                          sx={{ fontSize: 42, color: "#94a3b8", mb: 1 }}
                        />

                        <Typography
                          fontSize={13}
                          fontWeight={700}
                          color="#334155"
                        >
                          No documents available
                        </Typography>

                        <Typography
                          fontSize={11.5}
                          color="#64748b"
                          mt={0.5}
                          sx={{ overflowWrap: "anywhere" }}
                        >
                          {documentsError ||
                            "No document URL could be generated for this doctor."}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  {/* REVIEW FOOTER */}
                  <Box
                    sx={{
                      p: 1.5,
                      borderTop: "1px solid #e2e8f0",
                      bgcolor: "#fff",
                      flexShrink: 0,
                    }}
                  >
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      minRows={1}
                      maxRows={2}
                      label="Review Message"
                      placeholder="Enter feedback or rejection reason..."
                      value={reviewMessage}
                      onChange={(event) =>
                        setReviewMessage(event.target.value)
                      }
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 1.75,
                          fontSize: 12,
                        },
                        "& .MuiInputLabel-root": {
                          fontSize: 12,
                        },
                      }}
                    />

                    <Box
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                      gap={1}
                      mt={1.25}
                    >
                      <Typography
                        fontSize={10.5}
                        color="#94a3b8"
                        sx={{ flex: 1 }}
                      >
                        Review submitted documents before making a decision.
                      </Typography>

                      <Box display="flex" gap={1}>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<BlockOutlinedIcon />}
                          disabled={
                            reviewSaving ||
                            selectedDoctor.verification_status === "REJECTED" ||
                            !reviewMessage.trim()
                          }
                          onClick={() =>
                            handleVerification("REJECTED")
                          }
                          sx={{
                            textTransform: "none",
                            borderRadius: 1.5,
                            fontWeight: 650,
                            px: 1.75,
                          }}
                        >
                          Reject
                        </Button>

                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<CheckCircleOutlineIcon />}
                          disabled={
                            reviewSaving ||
                            selectedDoctor.verification_status === "APPROVED"
                          }
                          onClick={() =>
                            handleVerification("APPROVED")
                          }
                          sx={{
                            textTransform: "none",
                            borderRadius: 1.5,
                            fontWeight: 650,
                            px: 1.75,
                            bgcolor: "#15803d",
                            boxShadow: "none",
                            "&:hover": {
                              bgcolor: "#166534",
                              boxShadow: "none",
                            },
                          }}
                        >
                          {reviewSaving ? "Saving..." : "Accept"}
                        </Button>
                      </Box>
                    </Box>
                  </Box>
                </Paper>
              );
            })()}
          </Grid>
        </Grid>
      </DialogContent>
    </>
  )}
</Dialog>

    </PageContainer>
  );
}
