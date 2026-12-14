import { useEffect, useMemo, useState } from "react";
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
} from "@mui/material";
import { styled } from "@mui/material/styles";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import BusinessIcon from "@mui/icons-material/Business";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import FilterListIcon from "@mui/icons-material/FilterList";

import { generateClient } from "aws-amplify/api";
import { listClinics } from "../../../graphql/queries.js";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";

/* ================= CLIENT ================= */

const client = generateClient({ authMode: "userPool" });

/* ================= TYPES ================= */

type VerificationStatus = "APPROVED" | "PENDING" | "REJECTED";

interface Clinic {
  id: string;
  clinic_id: string;
  clinic_name: string;
  admin_name: string;
  email: string;
  phone_number?: string | null;

  verification_status?: VerificationStatus;

  created_at?: string | null;
  verified_at?: string | null;
  verified_by?: string | null;
  rejection_reason?: string | null;

  website_url?: string | null;
  social_link?: string | null;
  photo?: string | null;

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

const ClinicCard = styled(Paper)({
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

const safeText = (value?: string | null) => {
  return value?.trim() || "—";
};

// Build a WhatsApp chat URL. Ten-digit numbers are treated as Indian numbers.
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

const openWhatsAppChat = (phone?: string | null, clinicName?: string | null) => {
  if (!phone) {
    window.alert("Clinic phone number is not available.");
    return;
  }

  const message = clinicName
    ? `Hello ${clinicName}, this is the Donto.in Admin Team. We are reaching out regarding your Donto.in clinic account. Your Account is activated?`
    : "";
  const url = getWhatsAppUrl(phone, message);

  if (!url) {
    window.alert("The clinic phone number is invalid.");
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
  icon: React.ReactNode;
  color: string;
  background: string;
}

const ClinicSummaryCard = ({
  title,
  count,
  icon,
  color,
  background,
}: SummaryProps) => (
  <SummaryCard elevation={0}>
    <Box display="flex" alignItems="center" justifyContent="space-between">
      <Box>
        <Typography
          sx={{
            fontSize: 12,
            color: "#64748b",
            fontWeight: 600,
          }}
        >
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

export default function Clinics() {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
const [detailsOpen, setDetailsOpen] = useState(false);

const handleViewDetails = (clinic: Clinic) => {
  setSelectedClinic(clinic);
  setDetailsOpen(true);
};

const handleCloseDetails = () => {
  setDetailsOpen(false);
  setSelectedClinic(null);
};
  /* ================= FETCH CLINICS ================= */

  useEffect(() => {
    let active = true;

    const fetchClinics = async () => {
      try {
        setLoading(true);

        let nextToken: string | null = null;
        const allClinics: any[] = [];

        do {
          const res: any = await client.graphql({
            query: listClinics,
            variables: {
              limit: 1000,
              nextToken,
            },
            authMode: "userPool",
          });

          const result = res?.data?.listClinics;

          const items = result?.items?.filter(Boolean) ?? [];

          allClinics.push(...items);

          nextToken = result?.nextToken ?? null;
        } while (nextToken);

        const decrypted: Clinic[] = await Promise.all(
  allClinics.map(async (clinic: any) => {
    return (await decryptPayload(clinic)) as Clinic;
  })
);

const validClinics = decrypted.filter(
  (clinic) =>
    clinic?.id &&
    clinic?.clinic_id &&
    clinic?.clinic_name
);

if (active) {
  setClinics(validClinics);
}
      } catch (error) {
        console.error("Error fetching clinics:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchClinics();

    return () => {
      active = false;
    };
  }, []);

  /* ================= SUMMARY ================= */

  const summary = useMemo(() => {
    return {
      total: clinics.length,
      approved: clinics.filter(
        (clinic) => clinic.verification_status === "APPROVED"
      ).length,
      pending: clinics.filter(
        (clinic) =>
          !clinic.verification_status ||
          clinic.verification_status === "PENDING"
      ).length,
      rejected: clinics.filter(
        (clinic) => clinic.verification_status === "REJECTED"
      ).length,
    };
  }, [clinics]);

  /* ================= FILTER ================= */

  const filteredClinics = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return clinics
      .filter((clinic) => {
        const matchesSearch =
          !searchValue ||
          clinic.clinic_name?.toLowerCase().includes(searchValue) ||
          clinic.clinic_id?.toLowerCase().includes(searchValue) ||
          clinic.admin_name?.toLowerCase().includes(searchValue) ||
          clinic.email?.toLowerCase().includes(searchValue) ||
          clinic.phone_number?.toLowerCase().includes(searchValue);

        const matchesStatus =
          statusFilter === "ALL" ||
          (statusFilter === "PENDING" &&
            (!clinic.verification_status ||
              clinic.verification_status === "PENDING")) ||
          clinic.verification_status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateB - dateA;
      });
  }, [clinics, search, statusFilter]);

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
            <Typography
              variant="h5"
              sx={{
                fontWeight: 750,
                color: "#1e293b",
              }}
            >
              Clinics
            </Typography>

            <Typography
              sx={{
                mt: 0.5,
                fontSize: 13,
                color: "#64748b",
              }}
            >
              Manage and monitor all registered clinics
            </Typography>
          </Box>

          <Chip
            icon={<BusinessIcon sx={{ fontSize: 17 }} />}
            label={`${summary.total} Registered Clinics`}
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
            <ClinicSummaryCard
              title="Total Clinics"
              count={summary.total}
              icon={<BusinessIcon />}
              color="#2563eb"
              background="#eff6ff"
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <ClinicSummaryCard
              title="Verified Clinics"
              count={summary.approved}
              icon={<VerifiedUserIcon />}
              color="#15803d"
              background="#f0fdf4"
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <ClinicSummaryCard
              title="Pending Verification"
              count={summary.pending}
              icon={<PendingActionsIcon />}
              color="#b45309"
              background="#fffbeb"
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <ClinicSummaryCard
              title="Rejected Clinics"
              count={summary.rejected}
              icon={<CancelOutlinedIcon />}
              color="#dc2626"
              background="#fef2f2"
            />
          </Grid>
        </Grid>

        {/* SEARCH AND FILTER */}

        <SearchPanel elevation={0} sx={{ mb: 3 }}>
          <Box
            display="flex"
            alignItems="center"
            gap={1}
            flexWrap="wrap"
          >
            <TextField
              size="small"
              fullWidth
              placeholder="Search clinic name, ID, admin, email or phone..."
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
          <Typography
            sx={{
              fontSize: 14,
              fontWeight: 700,
              color: "#334155",
            }}
          >
            Registered Clinics
          </Typography>

          <Typography sx={{ fontSize: 12, color: "#64748b" }}>
            {loading ? "Loading..." : `${filteredClinics.length} results`}
          </Typography>
        </Box>

        {/* LOADING */}

        {loading ? (
          <Grid container spacing={2}>
            {Array.from({ length: 6 }).map((_, index) => (
              <Grid item xs={12} sm={6} lg={4} key={index}>
                <ClinicCard elevation={0}>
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
                </ClinicCard>
              </Grid>
            ))}
          </Grid>
        ) : filteredClinics.length === 0 ? (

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
            <BusinessIcon sx={{ fontSize: 44, color: "#94a3b8", mb: 1 }} />

            <Typography fontSize={16} fontWeight={700} color="#334155">
              No clinics found
            </Typography>

            <Typography fontSize={13} color="#64748b" mt={1}>
              {search || statusFilter !== "ALL"
                ? "Try changing your search or status filter."
                : "No clinics have been registered yet."}
            </Typography>

            {(search || statusFilter !== "ALL") && (
              <Button
                size="small"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                }}
                sx={{
                  mt: 2,
                  textTransform: "none",
                  color: "#2563eb",
                }}
              >
                Clear Filters
              </Button>
            )}
          </Paper>

        ) : (

          /* CLINIC CARDS */

          <Grid container spacing={2}>
            {filteredClinics.map((clinic) => (
              <Grid item xs={12} sm={6} lg={4} key={clinic.id}>
                <ClinicCard elevation={0}>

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
                        src={clinic.photo || undefined}
                        sx={{
                          width: 46,
                          height: 46,
                          backgroundColor: "#eff6ff",
                          color: "#1e3a8a",
                          fontWeight: 750,
                          fontSize: 17,
                        }}
                      >
                        {clinic.clinic_name?.[0]?.toUpperCase() || "C"}
                      </Avatar>

                      <Box minWidth={0}>
                        <Typography
                          fontSize={14}
                          fontWeight={700}
                          color="#1e293b"
                          noWrap
                          title={clinic.clinic_name}
                        >
                          {safeText(clinic.clinic_name)}
                        </Typography>

                        <Typography
                          fontSize={11}
                          color="#64748b"
                          noWrap
                        >
                          ID: {safeText(clinic.clinic_id)}
                        </Typography>
                      </Box>
                    </Box>

                    <StatusBadge status={clinic.verification_status} />
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  {/* CLINIC INFORMATION */}

                  <Box flex={1} display="flex" flexDirection="column" gap={1.5}>

                    <Box display="flex" alignItems="center" gap={1.25}>
                      <PersonOutlineIcon
                        sx={{ fontSize: 18, color: "#64748b" }}
                      />

                      <Box minWidth={0}>
                        <SectionLabel>Administrator</SectionLabel>

                        <Typography
                          fontSize={12.5}
                          fontWeight={600}
                          color="#334155"
                          noWrap
                        >
                          {safeText(clinic.admin_name)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1.25}>
                      <MailOutlineIcon
                        sx={{ fontSize: 18, color: "#64748b" }}
                      />

                      <Box minWidth={0}>
                        <SectionLabel>Email Address</SectionLabel>

                        <Typography
                          fontSize={12.5}
                          color="#334155"
                          sx={{ overflowWrap: "anywhere" }}
                        >
                          {safeText(clinic.email)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1.25}>
                      <PhoneOutlinedIcon
                        sx={{ fontSize: 18, color: "#64748b" }}
                      />

                      <Box minWidth={0}>
                        <SectionLabel>Phone Number</SectionLabel>

                        <Typography
                          component={clinic.phone_number ? "a" : "span"}
                          href={getWhatsAppUrl(
                            clinic.phone_number,
                            `Hello ${clinic.clinic_name}, this is the Donto.in Admin Team. We are reaching out regarding your Donto.in clinic account. How can we assist you?`
                          ) || undefined}
                          target={clinic.phone_number ? "_blank" : undefined}
                          rel={clinic.phone_number ? "noopener noreferrer" : undefined}
                          onClick={clinic.phone_number ? (event: React.MouseEvent<HTMLElement>) => {
                            event.preventDefault();
                            openWhatsAppChat(clinic.phone_number, clinic.clinic_name);
                          } : undefined}
                          fontSize={12.5}
                          color={clinic.phone_number ? "#16a34a" : "#334155"}
                          sx={{
                            textDecoration: "none",
                            cursor: clinic.phone_number ? "pointer" : "default",
                            fontWeight: clinic.phone_number ? 650 : 400,
                            "&:hover": {
                              textDecoration: clinic.phone_number ? "underline" : "none",
                            },
                          }}
                        >
                          {safeText(clinic.phone_number)}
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
                          {formatDate(clinic.created_at)}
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
                    gap={1}
                  >
                    <Typography fontSize={11} color="#64748b">
                      {clinic.verification_status === "APPROVED"
                        ? "Clinic verified"
                        : clinic.verification_status === "REJECTED"
                          ? "Verification rejected"
                          : "Awaiting verification"}
                    </Typography>

                    <Box display="flex" alignItems="center" gap={0.75}>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<WhatsAppIcon />}
                        disabled={!clinic.phone_number}
                        onClick={() => openWhatsAppChat(clinic.phone_number, clinic.clinic_name)}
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
                        onClick={() => handleViewDetails(clinic)}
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

                </ClinicCard>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

{/* ================= CLINIC DETAILS MODAL ================= */}

<Dialog
  open={detailsOpen}
  onClose={handleCloseDetails}
  fullWidth
  maxWidth="md"
  PaperProps={{
    sx: {
      borderRadius: 3,
      overflow: "hidden",
    },
  }}
>
  {selectedClinic && (
    <>
      <DialogTitle
        sx={{
          px: 3,
          py: 2.5,
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar
              src={selectedClinic.photo || undefined}
              sx={{
                width: 48,
                height: 48,
                bgcolor: "#eff6ff",
                color: "#1e3a8a",
                fontWeight: 700,
              }}
            >
              {selectedClinic.clinic_name?.[0]?.toUpperCase() || "C"}
            </Avatar>

            <Box>
              <Typography fontSize={17} fontWeight={750} color="#1e293b">
                {selectedClinic.clinic_name}
              </Typography>

              <Typography fontSize={12} color="#64748b">
                Clinic ID: {selectedClinic.clinic_id}
              </Typography>
            </Box>
          </Box>

          <IconButton onClick={handleCloseDetails}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        <Box mb={3} mt={1}>
          <StatusBadge status={selectedClinic.verification_status} />
        </Box>

        <Typography fontSize={14} fontWeight={700} mb={2} color="#1e293b">
          Clinic Information
        </Typography>

        <Grid container spacing={2}>
          {[
            ["Clinic Name", selectedClinic.clinic_name],
            ["Clinic ID", selectedClinic.clinic_id],
            ["Registration Date", formatDate(selectedClinic.created_at)],
            ["Administrator", selectedClinic.admin_name],
            ["Email Address", selectedClinic.email],
            ["Phone Number", selectedClinic.phone_number],
            ["Website", selectedClinic.website_url],
            ["Social Link", selectedClinic.social_link],
          ].map(([label, value]) => (
            <Grid item xs={12} sm={6} key={label}>
              <SectionLabel>{label}</SectionLabel>
              {label === "Phone Number" && selectedClinic.phone_number ? (
                <Typography
                  component="a"
                  href={getWhatsAppUrl(
                    selectedClinic.phone_number,
                    `Hello ${selectedClinic.clinic_name}, this is the Donto.in Admin Team. We are reaching out regarding your Donto.in clinic account. How can we assist you?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event: React.MouseEvent<HTMLElement>) => {
                    event.preventDefault();
                    openWhatsAppChat(selectedClinic.phone_number, selectedClinic.clinic_name);
                  }}
                  fontSize={13}
                  fontWeight={650}
                  color="#16a34a"
                  sx={{
                    display: "inline-block",
                    overflowWrap: "anywhere",
                    textDecoration: "none",
                    cursor: "pointer",
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  {safeText(value)}
                </Typography>
              ) : (
                <Typography
                  fontSize={13}
                  fontWeight={600}
                  color="#334155"
                  sx={{ overflowWrap: "anywhere" }}
                >
                  {safeText(value)}
                </Typography>
              )}
            </Grid>
          ))}
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Typography fontSize={14} fontWeight={700} mb={2} color="#1e293b">
          Verification Information
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <SectionLabel>Verification Status</SectionLabel>
            <StatusBadge status={selectedClinic.verification_status} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <SectionLabel>Verified Date</SectionLabel>
            <Typography fontSize={13} color="#334155">
              {formatDate(selectedClinic.verified_at)}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <SectionLabel>Verified By</SectionLabel>
            <Typography fontSize={13} color="#334155">
              {safeText(selectedClinic.verified_by)}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <SectionLabel>Rejection Reason</SectionLabel>
            <Typography fontSize={13} color="#334155">
              {safeText(selectedClinic.rejection_reason)}
            </Typography>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Typography fontSize={14} fontWeight={700} mb={2} color="#1e293b">
          Consent Information
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <SectionLabel>Consent Version</SectionLabel>
            <Typography fontSize={13} color="#334155">
              {safeText(selectedClinic.consent_version)}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <SectionLabel>Consent Date</SectionLabel>
            <Typography fontSize={13} color="#334155">
              {formatDate(selectedClinic.consent_timestamp)}
            </Typography>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: "1px solid #e5e7eb",
        }}
      >
        <Button
          variant="outlined"
          onClick={handleCloseDetails}
          sx={{
            textTransform: "none",
            borderRadius: 2,
            color: "#1e3a8a",
            borderColor: "#cbd5e1",
          }}
        >
          Close
        </Button>
      </DialogActions>
    </>
  )}
</Dialog>

    </PageContainer>
  );
}
